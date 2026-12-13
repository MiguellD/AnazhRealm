// AnazhRealm — vehicle-core.js: DER FAHRZEUG-STUDIO-KERN (Studio-Vertrag Phase 1, W7a).
// Die generative Substanz des Garage-Labors (worlds/garage/garage.js — ANATOMIE ·
// FAHRZEUG): Lehren · Rahmen/Hardpoints · Gelenk-Räder · Karosserie-Haut ·
// Baukörper · Presets/Params/Kulturen. Byte-treu aus dem Schöpfer-Werk extrahiert
// (Zeilen-Slices, Paritäts-Hash-bewiesen) — die Shell UND AnazhRealm lesen DIESE
// eine Quelle (G2.1), ein Nachbau ist verboten.
//
// FORM (Entscheid E-A, Vertrag v1.1 §7): namespaced IIFE __vehicleCore — der
// ZWEIT-Kern einer Laufzeit darf keine Top-Level-Globals tragen (const-Kollision
// mit foundry-core.js:94/96/2248 STUDIO_VERTRAG/PORTAL_RENDER_CONFIG/PRESETS im
// selben Worker). Die Manifest-Blöcke (B1 PRESETS · B2 buildInstance+kindStages ·
// B4 PARAMS · B5 LEHREN+messen · STUDIO_VERTRAG) leben unter dem Namensraum,
// namens- und formgleich; der Validator (gate:studio-vertrag) mappt per CORES-ns.
//
// DETERMINISMUS (G2.3): der Bau ist eine reine Funktion der Parameter — das
// Garage-Studio trägt KEINEN stochastischen Term (Math.random lebt nur in der
// Shell-Deko: Reifenrauch/Pylonen). Die GEOMETRIE ist seed-invariant; seit W5
// (05.10.) wählt der Same den Lack der Gestalt aus dem LACK_GESETZ (`lackIndex`) —
// der bewusste Golden-Re-Mint von spec/asset-contract/v3 (cv:3), kein Drift.
//
// THREE ist zur Laufzeit global (Garage und Foundry-Faden: die Engine der Welt, three r184 aus ihrer Import-Karte;
// Node-Gate: global.THREE vor require, welt-boot `ENGINE_THREE`). Der Manifest-Teil
// (Daten + Funktions-Definitionen) läuft THREE-frei (Validator-vm mit Stub).
(function (root) {
    "use strict";

    const VERSION = "1.0.0";
    const STUDIO_VERTRAG = 1; // G4.3 — EINE Versions-Semantik (v1.1 ist Adressierungs-Norm, kein Block-Bruch)

    // ── B2-Daten: die Stufen-Wahrheit der Domäne (kindStages-Vertrag) ──
    // Fahrzeuge tragen NUR Stufe 0 (fein); L1=L0-Grade + L2-Auto-Impostor sind
    // Sache des Wirts (docs/studio-vertrag.md B2 / W7b-Merge am EINEN Ingest).
    // B2c-Daten (W8, rein additiv): DAS BUDGET der einen Stufe (docs/studio-vertrag.md B2c) — tris = die gebaute
    // Hülle über alle Fahrzeuge × ihre Gestalten (gate:asset-contract, die Ratsche fällt nur), band = das Profi-Band-
    // Ziel (Haushalt, offen solange tris darüber liegt), draws = Draws je Fahrzeug und Pass nach der Wirts-Regel: das
    // Budget-Gesetz am Studio-Ausgang (phyto-core budgetErzwingen) faltet die Stoffe darauf (Lack · Glas · Chrom ·
    // Gummi · …; Glut — die Lichter — faltet nie). gestalten = Individuen je Fahrzeug (GESTALTEN_JE_REZEPT, eine je
    // Lack — beim LACK_GESETZ; gefüllt je Rezept unten bei PRESETS).
    const PORTAL_RENDER_CONFIG = {
        lod: {
            kindStages: { vehicle: [0, 1] },
            budget: {
                // fernform (B2c, Pflicht je Budget-Art): jenseits der Nah-Grenze trägt der Box-Satz im Welt-March (_archBoxFit)
                // K43-2 (DIE STUFE 1, Kosten ins Asset): derselbe Bau unter FAHRZEUG_DETAIL_1 (jede Teilung × 0,4) — der Wirt
                // serviert sie in seiner mittleren Distanz (vorher die L0 bis zur Karte: der GT der Genesis-Vorschau in 19 m
                // trug 25 384 Dreiecke je Pass); sie wirft selbst. tris/draws = die gemessene Hülle über alle Rezepte (die Faltung
                // erreicht 10 von 23 Stoffen: vier Lichter falten nie, das Glas, Metall und Stoff je in zwei Bindungs-Klassen).
                vehicle: {
                    0: { tris: 32000, band: 20000, draws: 12, schatten: 0 },
                    1: { tris: 10600, draws: 10, schatten: 1 },
                    fernform: "gesetz",
                },
                gestalten: {},
            },
        },
    };

    // DAS DETAIL-GESETZ DER STUFE (K43-2): jede Teilung des Baus (Blech-Gitter, Röhren, Reifen, Felgen, Ringe) läuft durch
    // `teil` — die Stufe 0 trägt ihre Zahl unverändert (byte-gleich), die Stufe 1 ihr k-faches, nie unter dem Minimum der
    // Form. `buildInstance` setzt das Gesetz je Stufe synchron und setzt es zurück.
    const FAHRZEUG_DETAIL = Object.freeze({ k: 1 });
    const FAHRZEUG_DETAIL_1 = Object.freeze({ k: 0.4 });
    let _vd = FAHRZEUG_DETAIL;
    function teil(n, min) {
        return _vd === FAHRZEUG_DETAIL ? n : Math.max(min, Math.round(n * _vd.k));
    }

    // ── Materialien (geteilt, nie disposen) ── — lazy (der Validator-vm lädt ohne THREE; erst der erste Bau ruft sie)
    let M = null;
    function materials() {
        if (M) return M;
        M = {
            hard: new THREE.MeshBasicMaterial({ color: 0x6fd0e8 }),
            joint: new THREE.MeshBasicMaterial({ color: 0xffb24a }),
            clay: new THREE.MeshStandardMaterial({
                color: 0x8d9499,
                roughness: 0.88,
                metalness: 0.02,
                envMapIntensity: 0.7,
            }),
            paint: new THREE.MeshPhysicalMaterial({
                color: 0x26384a,
                metalness: 0.85,
                roughness: 0.22,
                clearcoat: 1.0,
                clearcoatRoughness: 0.04,
                envMapIntensity: 2.6,
            }),
            // DIE SCHEIBE (fahrzeug-gestalt): Körper (die Tönung), Rauheit und Deckkraft — ihren Glanz trägt das Gesetz der
            // Scheibe der Welt (welt-licht `scheibe`, F₀ aus der Zeile glas), dasselbe wie am Fenster des Hauses. Bis hier glich das
            // Glas die Mischung mit eigenen Zahlen aus (Umgebung × 3, ein Klarlack auf dem Glas): ein zweiter Glanz neben dem der Welt.
            // gestalt4 (OMEN 5.12.: „Scheiben dunkel getönt, das Innere nur als Dunkel zu ahnen“): Deckkraft 0,42 → 0,92 — bei 0,42
            // stand die Kabine als offener Raum hinter fast unsichtbarem Glas, das Gerippe davor las sich als Käfig (0,8 und 0,88 ließen es im Licht der Bühne noch sehen)
            glass: new THREE.MeshStandardMaterial({
                color: 0x0a0f18,
                metalness: 0,
                roughness: 0.02,
                transparent: true,
                opacity: 0.92,
                side: THREE.DoubleSide,
            }),
            // Die Paletten-Hex sind sRGB-Absichten (DAS FARB-GESETZ unten); die dunklen Stoffe liegen im Band der Natur
            // (Gummi, schwarzer Kunststoff, Polster ≥ 0,02 linear — darunter ist nur noch Ruß), die Metalle tragen F0 ≥ 0,1.
            tire: new THREE.MeshStandardMaterial({
                color: 0x2a2c2f,
                roughness: 0.85,
                metalness: 0,
                side: THREE.DoubleSide,
            }),
            // die Flanke (fahrzeug-gestalt): derselbe Gummi, glatt aus der Form gepresst — seidig statt rau wie die Lauffläche
            flanke: new THREE.MeshStandardMaterial({
                color: 0x2d2f32,
                roughness: 0.6,
                metalness: 0,
                side: THREE.DoubleSide,
            }),
            rimM: new THREE.MeshStandardMaterial({
                color: 0xb4c0cc,
                roughness: 0.3,
                metalness: 0.85,
                envMapIntensity: 1.6,
            }),
            rimD: new THREE.MeshStandardMaterial({
                color: 0x788494,
                roughness: 0.4,
                metalness: 0.8,
                envMapIntensity: 1.2,
            }),
            cal: new THREE.MeshStandardMaterial({ color: 0x962e22, roughness: 0.5, metalness: 0.3 }),
            alu: new THREE.MeshStandardMaterial({ color: 0x9aa4ae, roughness: 0.35, metalness: 0.85, envMapIntensity: 1.4 }),
            pillar: new THREE.MeshStandardMaterial({ color: 0x26292d, roughness: 0.4, metalness: 0.4 }),
            steel: new THREE.MeshStandardMaterial({
                color: 0x55677a,
                roughness: 0.45,
                metalness: 0.85,
                envMapIntensity: 1.2,
            }),
            batt: new THREE.MeshStandardMaterial({
                color: 0x4a6080,
                roughness: 0.5,
                metalness: 0.6,
                envMapIntensity: 0.8,
            }),
            motor: new THREE.MeshStandardMaterial({
                color: 0x4d6a85,
                roughness: 0.35,
                metalness: 0.9,
                envMapIntensity: 1.4,
            }),
            seat: new THREE.MeshStandardMaterial({
                color: 0x302a3a,
                roughness: 0.7,
                metalness: 0.05,
                envMapIntensity: 0.5,
            }),
            trim: new THREE.MeshStandardMaterial({ color: 0x26282e, roughness: 0.6, metalness: 0.2 }),
            brake: new THREE.MeshStandardMaterial({ color: 0x5e5a56, roughness: 0.45, metalness: 0.7 }), // Grauguss (vorher 0x9a948f: die Scheibe las als helle Platte hinter den Speichen)
            door: new THREE.MeshStandardMaterial({
                color: 0x969da3,
                roughness: 0.85,
                metalness: 0.05,
                envMapIntensity: 0.7,
            }),
            liner: new THREE.MeshStandardMaterial({ color: 0x2e323a, roughness: 0.9, metalness: 0.05 }),
            neg: new THREE.MeshBasicMaterial({
                color: 0xff5a7a,
                transparent: true,
                opacity: 0.13,
                side: THREE.DoubleSide,
                depthWrite: false,
            }),
            // ── Lichtsignatur (emissiv → glüht im WebGL; Basisfarbe trägt auch ungelitt) ──
            drl: new THREE.MeshStandardMaterial({
                color: 0xe6f0ff,
                emissive: 0xbcd8ff,
                emissiveIntensity: 0.9,
                roughness: 0.3,
                metalness: 0.1,
            }),
            lensW: new THREE.MeshStandardMaterial({
                color: 0xeef5ff,
                emissive: 0xcfe6ff,
                emissiveIntensity: 1.1,
                roughness: 0.25,
                metalness: 0.0,
            }),
            lensR: new THREE.MeshStandardMaterial({
                color: 0xd0271a,
                emissive: 0xff2616,
                emissiveIntensity: 0.85,
                roughness: 0.32,
                metalness: 0.0,
            }),
            lensA: new THREE.MeshStandardMaterial({
                color: 0xff9a1f,
                emissive: 0xff7400,
                emissiveIntensity: 0.8,
                roughness: 0.32,
                metalness: 0.0,
            }),
            housing: new THREE.MeshStandardMaterial({
                color: 0x272a2e,
                roughness: 0.42,
                metalness: 0.4,
                envMapIntensity: 1.3,
            }),
            grille: new THREE.MeshStandardMaterial({
                color: 0x25272c,
                roughness: 0.55,
                metalness: 0.45,
                envMapIntensity: 1.1,
            }),
        };
        // DIE SEH-KLASSE je Stoff (Integration W8, rein additiv — docs/studio-vertrag.md B2c): was der Stoff dem AUGE
        // ist (phyto-core BUDGET_GESETZ.seh); das Budget-Gesetz am Studio-Ausgang faltet nur innerhalb EINER Klasse.
        // Metallizität ≥ 0,5 ist metall (Lack, Felge, Stahl, Motor), die Lichter glühen, Scheibe und Negativ-Raum sind Glas.
        // Ein Stoff ohne Zeile reist ohne Klasse — das Gesetz meldet den BRUCH (die Wand wird rot), nie still.
        const SEH = {
            hard: "stoff",
            joint: "stoff",
            clay: "stoff",
            paint: "metall",
            glass: "glas",
            tire: "stoff",
            flanke: "stoff",
            rimM: "metall",
            rimD: "metall",
            alu: "metall",
            cal: "stoff",
            pillar: "stoff",
            steel: "metall",
            batt: "metall",
            motor: "metall",
            seat: "stoff",
            trim: "stoff",
            brake: "metall",
            door: "stoff",
            liner: "stoff",
            neg: "glas",
            drl: "glut",
            lensW: "glut",
            lensR: "glut",
            lensA: "glut",
            housing: "stoff",
            grille: "stoff",
        };
        for (const k in M) if (SEH[k]) M[k].userData.__seh = SEH[k];
        // DER STOFF je Material (W5 Gegenstände, rein additiv): was das Material PHYSISCH ist — die Linse
        // (gate:gegenstand-stoff) urteilt jede Albedo gegen das Band ihres Stoffs; Lehre = Lab-Überlage (nie in der Welt).
        const STOFF = {
            hard: "lehre",
            joint: "lehre",
            neg: "lehre",
            clay: "ton",
            door: "ton",
            paint: "lack",
            glass: "glas",
            tire: "gummi",
            flanke: "gummi",
            rimM: "blank",
            rimD: "metall",
            alu: "blank",
            steel: "metall",
            batt: "metall",
            motor: "metall",
            brake: "metall",
            cal: "lack",
            pillar: "kunststoff",
            trim: "kunststoff",
            liner: "kunststoff",
            housing: "kunststoff",
            grille: "kunststoff",
            seat: "polster",
            drl: "licht",
            lensW: "licht",
            lensR: "licht",
            lensA: "licht",
        };
        for (const k in M) {
            if (STOFF[k]) M[k].userData.__stoff = STOFF[k];
            stoffFarbe(M[k]);
        }
        return M;
    }

    // DAS FARB-GESETZ DER GEGENSTÄNDE (W5, 05.10.): ein Paletten-Hex ist eine sRGB-ABSICHT (Farbwähler — wie im Kreatur-
    // Bäcker und in der Vegetation, foundry-core `vegFarbe`), die Albedo ist sein LINEARER Wert. r128 schrieb das Hex
    // roh, die Welt (r184, sRGB-Ausgabe) nahm die Komponenten als linear: der Reifen lag bei 0,08 (Natur 0,02–0,04),
    // der Lack „Azurblau" 0x1c5190 leuchtete himmelblau neben seinem eigenen dunkelblauen Farbfeld in der Lack-Leiste.
    // Gerechnet wird SELBST (die sRGB-Kurve, gesetzt per setRGB), einmal je Material beim Bau unter r128 (Labor, Worker,
    // Gate): Labor, Welt und Karte tragen dieselbe Albedo, die Paletten bleiben die Absicht.
    function linKanal(v) {
        return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    }
    function farbeLinear(c, hex) {
        c.setRGB(linKanal(((hex >> 16) & 255) / 255), linKanal(((hex >> 8) & 255) / 255), linKanal((hex & 255) / 255));
        return c;
    }
    // r128 legte das Hex roh ab (Komponente = Byte / 255): das Gesetz liest die Komponente selbst, kein Hex-Umweg.
    // Unter r184 (ColorManagement an — die Garage auf der Engine der Welt) rechnet die Engine dieselbe sRGB-Kurve beim
    // Bau: die Komponente IST schon linear, ein zweiter Zug verdunkelte jeden Stoff (r128 kennt kein ColorManagement).
    function stoffFarbe(m) {
        if (THREE.ColorManagement && THREE.ColorManagement.enabled) return;
        for (const c of [m.color, m.emissive]) if (c) c.setRGB(linKanal(c.r), linKanal(c.g), linKanal(c.b));
    }
    // DER LACK DER WELT (W5): das Labor zeigt das Ton-Modell (Clay, die Anatomie-Ansicht) und den Lack der Leiste; die
    // Welt fuhr bisher das Ton-Modell — jeder Wagen weiß-grau (Albedo 0,55 am Mittag). Jede Gestalt trägt ihren Lack aus
    // dem LACK_GESETZ: der Same (die Gestalt 1..V des Wirts, V = GESTALTEN_JE_REZEPT) wählt reihum einen der acht Lacke (Clay ausgenommen), je
    // Lack EIN geteiltes Material (der Lack-Stoff mit Farbe und Lack-Art — Klarlack, Seh-Klasse metall), dasselbe, das
    // die Lack-Leiste des Labors setzt.
    const LACK_STOFFE = {};
    function lackIndex(seed) {
        const n = LACK_GESETZ.length - 1;
        const s = Math.floor(Number(seed) || 0);
        return 1 + (((s % n) + n) % n);
    }
    // DIE LACK-ART (W5): ein Autolack ist ein Schichten-Stoff — der Basislack trägt die Farbe, der Klarlack den Spiegel.
    // UNI (Signalrot, Solargelb, Tiefschwarz …) ist pigmentiert: ein Dielektrikum, die Farbe streut diffus; METALLIC
    // (Silber, Azurblau, Kupfer) trägt Flocken: die Farbe spiegelt, gestreut über die Flocken-Rauheit. Bis W5 war jeder
    // Lack ein Metall mit 0,85 und Rauheit 0,22 — ein gefärbter Spiegel, der im Wald den offenen Horizont der Himmels-
    // Umgebung zurückwarf und ab ~9 m glasig las. Der Klarlack (1,0 / 0,03) trägt beide (die Referenz: three.js-Autolack).
    const LACK_ART = {
        uni: { metalness: 0, roughness: 0.4, clearcoatRoughness: 0.03 },
        metallic: { metalness: 0.7, roughness: 0.35, clearcoatRoughness: 0.03 },
    };
    function lackStoff(i) {
        if (LACK_STOFFE[i]) return LACK_STOFFE[i];
        const m = materials().paint.clone();
        const z = LACK_GESETZ[i];
        const art = LACK_ART[z[3]] || LACK_ART.uni;
        farbeLinear(m.color, z[1]);
        m.metalness = art.metalness;
        m.roughness = art.roughness;
        m.clearcoat = 1;
        m.clearcoatRoughness = art.clearcoatRoughness;
        m.userData.__lack = z[0];
        LACK_STOFFE[i] = m;
        return m;
    }

    // DIE STOFFE DER EPOCHE (die Zeit-Achse, EPOCHE_GESETZ unten): je Stufe EINE Tafel, die Stoffe der heutigen Tafel durch die
    // Stoffe ihrer Zeit ersetzt — Holz, Leder, Bronze und Messing, ein Eisen-Band statt des Gummis, die Laterne statt der LED,
    // im Verbund das Licht als Kante. Jeder Stoff trägt sein Band (gate:gegenstand-stoff: holz · leder · buntmetall · metall ·
    // licht) und seine Seh-Klasse; die Paletten-Hex sind sRGB-Absichten wie in der heutigen Tafel. Die Stufe „heute" trägt
    // keine Tafel: der Bau liest `materials()` selbst (byte-gleich).
    const EPOCHE_STOFF_ART = {
        // DIE HÖLZER DES STELLMACHERS (baukasten-holz K1): Art und Behandlung des Holz-Gesetzes (schmiede-core `holzBild`), Farbe und
        // Rauheit aus der Zeile der Art — Eiche geölt (Kasten, Rad), Eiche in Umbra (Leisten, Rahmen), der Kasten der Kutsche in
        // Ochsenblut unter dem Lack (seine Rauheit 0,3 ist die des Lacks, nicht des Holzes). Bis K1 drei Brauntöne ohne Art.
        holz: { holz: "eiche:geoelt", metalness: 0, stoff: "holz", seh: "stoff" },
        holzDunkel: { holz: "eiche:umbra", metalness: 0, stoff: "holz", seh: "stoff" },
        // DAS ROHE HOLZ DER KUPFERZEIT: der Scheibenkarren trägt keinen Anstrich — das Rad aus dem Laibacher Moor ist rohe Esche mit Keilen
        // aus Eiche (dLib „Kolo z osjo“), kein Fund der Zeit zeigt Pigment am Wagen (GEWÄHLT: Eiche roh für Kasten und Gestell; vorher
        // Eiche in Umbra, L* 31, im Studio fast schwarz neben der Referenz)
        holzRoh: { holz: "eiche:roh", metalness: 0, stoff: "holz", seh: "stoff" },
        // DAS HOLZ DES WAGNERS (baukasten-holz K3): Felge, Speiche, Nabe, Kasten und Gestell tragen die Art ihrer Verwendung
        // (schmiede-core `holzWahl`: Felge Esche · Speiche Eiche · Nabe Ulme, bis die Ulme eine Zeile trägt Buche · Kasten Fichte ·
        // Gestell Eiche) — bis K3 war das ganze Rad EIN Holz (`holz`, Eiche geölt)
        felge: { verwendung: "felge", metalness: 0, stoff: "holz", seh: "stoff" },
        speiche: { verwendung: "speiche", metalness: 0, stoff: "holz", seh: "stoff" },
        nabe: { verwendung: "nabe", metalness: 0, stoff: "holz", seh: "stoff" },
        kasten: { verwendung: "kasten", metalness: 0, stoff: "holz", seh: "stoff" },
        gestell: { verwendung: "gestell", metalness: 0, stoff: "holz", seh: "stoff" },
        lackholz: { holz: "eiche:ochsenblut", roughness: 0.3, metalness: 0, stoff: "holz", seh: "stoff" }, // geölt und lackiert: der Kasten der Kutsche (die Rauheit des Lacks: die Tafel trägt keine Zeile Lack — als Fund an schmiede-core benannt, 6.12.)
        // EINE ZEILE JE STOFF (Fund 131e623ba9, einheit 6): Leder, Bronze und Eisen tragen Rauheit und Metall der Zeile der
        // Stoff-Tafel (`zeile`: schmiede-core STOFF_GESETZ.stoffBild) — dieselbe Zeile, aus der `teilKg` ihre Dichte liest. Bis hier
        // trugen sie eigene Zahlen daneben (Leder r 0,58 ↔ Zeile 0,4; Bronze 0,38 / 0,9 ↔ 0,25 / 1; Eisen 0,62 / 0,8 ↔ 0,54 / 1).
        // Ihre Farbe bleibt die Absicht der Palette (die Zeile trägt kein Bild der Farbe für Metall und Leder).
        leder: { color: 0x5c3420, zeile: "leder", stoff: "leder", seh: "stoff" },
        bronze: { color: 0xb58a4a, zeile: "bronze", stoff: "buntmetall", seh: "metall" },
        messing: { color: 0xc9a45a, roughness: 0.3, metalness: 0.92, stoff: "buntmetall", seh: "metall" },
        eisen: { color: 0x5c5f63, zeile: "eisen", stoff: "metall", seh: "metall" },
        verbund: { color: 0x24282e, roughness: 0.3, metalness: 0.1, stoff: "kunststoff", seh: "stoff" },
        laterne: { color: 0xffe0a8, emissive: 0xffb45a, ei: 1.0, roughness: 0.3, metalness: 0, stoff: "licht", seh: "glut" },
        lichtKante: { color: 0xe6fbff, emissive: 0x9fe8ff, ei: 1.6, roughness: 0.25, metalness: 0, stoff: "licht", seh: "glut" },
        kanzel: { color: 0x1d3440, roughness: 0.05, metalness: 0.55, durch: 0.62, stoff: "glas", seh: "glas" }, // das Glas der Kanzel: getönt, spiegelnd
        // das lohgegerbte Segeltuch (Eichenlohe färbt das Leinen rotbraun, das Segel der Ewer und Zillen); die Stoff-Tafel kennt
        // kein Tuch — es trägt die Faser-Zeile leder, bis sie eins kennt (offen benannt, same.physik.flug#3)
        segeltuch: { color: 0x8e5236, roughness: 0.92, metalness: 0, stoff: "leder", seh: "stoff" },
        // das Reisstroh der Tawara (米俵, die Last des Daihachiguruma): strohgelb, matt; die Stoff-Tafel kennt kein Stroh — es trägt die
        // Faser-Zeile leder wie das Segeltuch, bis sie eins kennt (offen benannt)
        stroh: { color: 0xc9ad6a, roughness: 0.96, metalness: 0, stoff: "leder", seh: "stoff" },
        // DIE LAST DER WAGEN (`LADUNG`, Auftrag 6/7): das Heu hell grau-gold (das Bild aus Eichstetten; Rauheit und Metall der
        // Zeile gras, bis die Tafel eine Zeile heu trägt — Fund an schmiede-core 500d65dd14), die Jute des Sacks (das Rohgarn, hell
        // graubraun, ohne Zeile wie das Stroh, offen benannt); das Scheitholz roh aus Buche, die Daube des
        // Fasses aus Eiche (schmiede-core HOLZ.verwendung `daube`)
        heu: { color: 0xbcb08a, zeile: "gras", stoff: "leder", seh: "stoff" },
        jute: { color: 0xb09a72, roughness: 0.95, metalness: 0, stoff: "leder", seh: "stoff" },
        scheit: { holz: "buche:roh", metalness: 0, stoff: "holz", seh: "stoff" },
        daube: { verwendung: "daube", metalness: 0, stoff: "holz", seh: "stoff" },
        // DER KÖRPER JEDER ZEIT (EPOCHE_GESETZ `koerper`): nur „heute" trägt den Lack des Samens — die Stufen davor und danach
        // tragen den Stoff ihrer Zeit, damit die Achse sich auf einen Blick liest (am 02.11. waren heute und Zukunft im selben
        // Azurblau kaum zu trennen): der Motorwagen das Wagengrün der Karosseriebauer (Uni, kein Metallic), die Zukunft eine
        // perlgraue Keramik, die das Bernstein des Hauptlichts warm färbt (die Wärme der Antike über dem Graphit des Unterbaus und dem Licht der Kanten)
        // DIE LASUR (w11-fahrzeug, 04.11.): der Lack der Leiste (bzw. des Samens) färbt den Körper JEDER Zeit — über den Stoff der
        // Zeit gelegt mit ihrem Gewicht `lasur` (linear gemischt, Rauheit und Glanz bleiben die der Zeit): das Holz nimmt die
        // Beize (0,45), das Lackholz der Kutsche und das Wagengrün tragen die Farbe des Stellmachers, die Keramik der Zukunft
        // ihre Tönung. Vorher ersetzte `koerper` die Wahl: in der Zukunft (und jeder Stufe vor heute) war die Farbe nicht änderbar.
        wagengruen: { color: 0x1f3d2e, roughness: 0.28, metalness: 0, stoff: "lack", seh: "stoff", lasur: 0.9 },
        keramik: { color: 0xbcbfbe, roughness: 0.24, metalness: 0, stoff: "lack", seh: "stoff", lasur: 0.75 },
    };
    EPOCHE_STOFF_ART.holz.lasur = EPOCHE_STOFF_ART.kasten.lasur = 0.45;
    EPOCHE_STOFF_ART.lackholz.lasur = 0.85;
    // JEDER LAUF LIEST SEIN HOLZ (gate:fluss W9b): das Holz einer Zeit fragt die Schmiede bei jedem Ruf (`holzBild`, ein Tafel-
    // Zugriff) — das Gedächtnis des Stoffs hängt am Bild, das sie gibt, nie an der Art allein. Bis hier schrieb der erste Lauf
    // die Farbe in die Zeile der Art und merkte den Stoff je Art: jeder spätere Bau im selben Faden lebte von dem, was der erste
    // las (seine Spur ohne schmiede, die Spur des ersten mit ihr), und ein getauschtes Holz-Gesetz erreichte den Wagen nie.
    function epocheHolz(a) {
        if (!(a.holz || a.verwendung) || a.color != null) return null;
        const S = globalThis.__schmiedeCore;
        if (!S || !S.STOFF_GESETZ || !S.STOFF_GESETZ.holzBild)
            throw new Error("vehicle: das Holz des Stellmachers liest die Zeile seiner Art (schmiede-core STOFF_GESETZ.holzBild) — der Kern ist nicht geladen");
        return S.STOFF_GESETZ.holzBild(a.verwendung ? S.STOFF_GESETZ.holzWahl(a.verwendung) : a.holz);
    }
    // das Bild der Zeile eines Stoffs der Zeit (`zeile`): Rauheit und Metall aus der Stoff-Tafel, je Ruf gelesen wie das Holz
    function epocheZeile(a) {
        if (!a.zeile) return null;
        const S = globalThis.__schmiedeCore;
        if (!S || !S.STOFF_GESETZ || !S.STOFF_GESETZ.stoffBild) throw new Error("vehicle: der Stoff der Zeile „" + a.zeile + "“ liest die Stoff-Tafel (schmiede-core STOFF_GESETZ.stoffBild) — der Kern ist nicht geladen");
        return S.STOFF_GESETZ.stoffBild(a.zeile);
    }
    const EPOCHE_STOFF_GEBAUT = {};
    function epocheStoff(art) {
        const a = EPOCHE_STOFF_ART[art];
        const b = epocheHolz(a),
            z = epocheZeile(a);
        const k = b ? art + "|" + b.hex + "|" + b.rauheit : z ? art + "|" + z.hex + "|" + z.rauheit + "|" + z.metall : art;
        if (EPOCHE_STOFF_GEBAUT[k]) return EPOCHE_STOFF_GEBAUT[k];
        // die Farbe der Zeile, wo die Tafel sie gemessen trägt (Holz; einheit 7: Eisen, Bronze — Fund ac3f45908c), sonst die der Palette
        const color = b ? b.hex : z && z.hex != null ? z.hex : a.color,
            roughness = a.roughness != null ? a.roughness : b ? b.rauheit : z ? z.rauheit : undefined;
        const m = new THREE.MeshStandardMaterial({ color, roughness, metalness: z ? z.metall : a.metalness });
        if (a.emissive != null) {
            m.emissive.setHex(a.emissive);
            m.emissiveIntensity = a.ei;
        }
        if (a.durch != null) [m.transparent, m.opacity] = [true, a.durch];
        m.userData.__stoff = a.stoff;
        m.userData.__seh = a.seh;
        m.userData.__epoche = art;
        stoffFarbe(m);
        EPOCHE_STOFF_GEBAUT[k] = m;
        return m;
    }
    // Der Körper der Zeit im Lack `lack` (ein Stoff des LACK_GESETZ): je Paar EIN geteilter Stoff. Ein Lack der Zeit (Wagengrün,
    // Keramik) trägt die Lackschicht des Lacks (Klarlack, gate:gegenstand-stoff), Rauheit und Metall der Zeit; Holz bleibt Holz.
    const EPOCHE_KOERPER = {};
    function epocheKoerper(art, lack) {
        const a = EPOCHE_STOFF_ART[art],
            basis = epocheStoff(art);
        const k = basis.uuid + "|" + lack.uuid;
        if (EPOCHE_KOERPER[k]) return EPOCHE_KOERPER[k];
        const m = a.stoff === "lack" ? lack.clone() : basis.clone();
        m.color.copy(basis.color).lerp(lack.color, a.lasur || 0);
        m.roughness = a.roughness != null ? a.roughness : basis.roughness;
        m.metalness = a.metalness != null ? a.metalness : basis.metalness;
        m.userData = Object.assign({}, basis.userData, { __lack: lack.userData.__lack });
        return (EPOCHE_KOERPER[k] = m);
    }
    // DER BEMALTE KASTEN (FUHRWERK `bemalt`, der Carretto): er zeigt den Lack der Gestalt selbst, wiegt aber als das Holz seiner
    // Zeit (`art`: der Körper der Stufe) — bis hier trug er keinen Stoff der Zeit, und `teilKg` warf („trägt keinen Stoff“).
    function epocheBemalt(art, lack) {
        const k = "bemalt|" + art + "|" + lack.uuid;
        if (EPOCHE_KOERPER[k]) return EPOCHE_KOERPER[k];
        const m = lack.clone();
        m.userData = Object.assign({}, lack.userData, { __epoche: art });
        return (EPOCHE_KOERPER[k] = m);
    }
    const EPOCHE_TAFELN = new Map(); // je Stufe (das Objekt der Tafel, nie ihr Name) EINE Tafel
    function epocheTafel(E) {
        if (!E || !E.stoffe) return materials();
        // jeder Ruf fragt die Stoffe der Stufe (ihr Holz liest die Schmiede, `epocheStoff`); die Tafel bleibt, solange jeder derselbe ist
        const alt = EPOCHE_TAFELN.get(E.stoffe);
        let gleich = !!alt;
        const neu = {};
        for (const k in E.stoffe) if ((neu[k] = epocheStoff(E.stoffe[k])) !== (alt && alt[k])) gleich = false;
        if (gleich) return alt;
        const T = Object.assign({}, materials(), neu);
        EPOCHE_TAFELN.set(E.stoffe, T);
        return T;
    }

    // ── Geometrie-Helfer (wie s/c/b in der Körperbasis) ──
    function box(w, h, d, m) {
        const me = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
        me.castShadow = true;
        me.receiveShadow = true;
        return me;
    }
    function cyl(rt, rb, h, m, seg) {
        const me = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, teil(seg || 28, 8)), m);
        me.castShadow = true;
        me.receiveShadow = true;
        return me;
    }
    // Baukörper-Helfer: Box über Mittelpunkt+Halbmaß (wie im Audit), Zylinder mit Achse
    function B(cx, cy, cz, hw, hh, hd, m, rotZ) {
        const me = box(hw * 2, hh * 2, hd * 2, m);
        me.position.set(cx, cy, cz);
        if (rotZ) me.rotation.z = rotZ;
        return me;
    }
    function C(cx, cy, cz, axis, r, len, m, seg) {
        const me = cyl(r, r, len, m, seg || 20);
        if (axis === "z") me.rotation.x = Math.PI / 2;
        else if (axis === "x") me.rotation.z = Math.PI / 2;
        me.position.set(cx, cy, cz);
        return me;
    }
    // Ellipsoid (skaliert am Mesh) · Ellipsoid mit der Skalierung IN der Geometrie (sculpt arbeitet in Weltmaßen) · freie
    // Formgebung (x, y, z, tx, ty, tz) → [x, y, z], t ∈ [−1, 1] je Achse · Glied von a nach b (Rohr, unten r · 0,88) — die
    // Helfer des Entwurfs (artifacts/entwurf/motorrad), die Haut und Paket des Einspurs lesen.
    function ell(r, sc, m) {
        const me = new THREE.Mesh(new THREE.SphereGeometry(r, teil(36, 12), teil(26, 9)), m);
        if (sc) me.scale.set(sc[0], sc[1], sc[2]);
        me.castShadow = me.receiveShadow = true;
        return me;
    }
    function ellG(r, sc, m) {
        const g = new THREE.SphereGeometry(r, teil(36, 12), teil(26, 9));
        g.scale(sc[0], sc[1], sc[2]);
        const me = new THREE.Mesh(g, m);
        me.castShadow = me.receiveShadow = true;
        return me;
    }
    function sculpt(mesh, fn) {
        const pos = mesh.geometry.attributes.position;
        const l = [1e9, 1e9, 1e9],
            h = [-1e9, -1e9, -1e9];
        for (let i = 0; i < pos.count; i++) {
            const p = [pos.getX(i), pos.getY(i), pos.getZ(i)];
            for (let k = 0; k < 3; k++) {
                if (p[k] < l[k]) l[k] = p[k];
                if (p[k] > h[k]) h[k] = p[k];
            }
        }
        const c = [0, 1, 2].map((k) => (l[k] + h[k]) / 2),
            e = [0, 1, 2].map((k) => (h[k] - l[k]) / 2 || 1);
        for (let i = 0; i < pos.count; i++) {
            const p = [pos.getX(i), pos.getY(i), pos.getZ(i)];
            const q = fn(p[0], p[1], p[2], (p[0] - c[0]) / e[0], (p[1] - c[1]) / e[1], (p[2] - c[2]) / e[2]);
            pos.setXYZ(i, q[0], q[1], q[2]);
        }
        mesh.geometry.computeVertexNormals();
    }
    function limb(a, b, r, m) {
        const A = new THREE.Vector3(a[0], a[1], a[2]),
            E = new THREE.Vector3(b[0], b[1], b[2]);
        const d = E.clone().sub(A),
            L = d.length() || 0.001;
        const me = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.88, L, teil(12, 6)), m);
        me.position.copy(A).addScaledVector(d, 0.5);
        me.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
        me.castShadow = me.receiveShadow = true;
        return me;
    }
    function dot(p, m, r) {
        const me = new THREE.Mesh(new THREE.SphereGeometry(r || 0.022, teil(16, 6), teil(12, 4)), m);
        me.position.set(p[0], p[1], p[2]);
        return me;
    }
    function seg(a, b, m) {
        const g = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(...a), new THREE.Vector3(...b)]);
        return new THREE.Line(g, m);
    }
    function polyline(pts, m) {
        const g = new THREE.BufferGeometry().setFromPoints(pts.map((p) => new THREE.Vector3(...p)));
        return new THREE.Line(g, m);
    }
    function ring(rad, m) {
        const me = new THREE.Mesh(new THREE.TorusGeometry(rad, 0.006, teil(8, 3), teil(32, 10)), m);
        return me;
    }

    // ════════════════════════════════════════════════════════════════════
    // 1 · DIE LEHREN — Soll-Proportionen, die urteilen
    //   Jede Lehre: misst aus P, vergleicht mit Toleranzband, gibt Zustand.
    // ════════════════════════════════════════════════════════════════════
    function derive(P) {
        const fAx = P.radstand / 2,
            rAx = -P.radstand / 2;
        const noseX = fAx + P.ueberhangV,
            tailX = rAx - P.ueberhangH;
        const roofF = P.kabineMitte + P.kabineLaenge / 2;
        let roofR = P.kabineMitte - P.kabineLaenge / 2;
        const cowlX = roofF + (P.dach - P.guertel) * (P.windshieldRake != null ? P.windshieldRake : 0.5); // Windschutz-Fuß
        const dRk = P.dach - P.guertel;
        const heck = P.heck || "stufe";
        let backX;
        if (heck === "steil") {
            // `heckAbsatz`: wie weit der Fuß der Heckscheibe vor dem Heck steht (m) — am Schrägheck trägt die Klappe unter der
            // Scheibe eine Schulter (Leuchten, Griffleiste), am Kasten keine
            backX = tailX + (P.heckAbsatz != null ? P.heckAbsatz : 0.06);
            roofR = backX + dRk * (P.backlightRake != null ? P.backlightRake : 0.2);
        } // 2-BOX: Dach bis nahe Heck, steile Klappe, KEIN Kofferraum
        else if (heck === "fliess") {
            backX = roofR - dRk * (P.backlightRake != null ? P.backlightRake : 0.62);
        } // FASTBACK
        else {
            backX = roofR - dRk * (P.backlightRake != null ? P.backlightRake : 0.45);
        } // STUFENHECK (Kofferraum)
        // die Heckscheibe endet nie hinter dem Heck: am hohen Dach einer frühen Zeit (Epoche 3,5–3,8 des GT: Dach 1,57 m bei
        // backlightRake 2,75) lief ihr Fuß 0,38 m hinter tailX — Kofferraum, Boden und Glas standen über das Blech hinaus.
        // Das Deck behält 0,12 m; die Scheibe wird dort steiler.
        if (heck !== "steil") backX = Math.max(backX, tailX + 0.12);
        const Ltot = P.radstand + P.ueberhangV + P.ueberhangH;
        const dta = fAx - cowlX; // Dash-to-Axle (Vorderachse→A-Säule)
        return { fAx, rAx, noseX, tailX, roofF, roofR, cowlX, backX, Ltot, dta };
    }
    const LEHREN = [
        {
            id: "rl",
            lab: "Radstand / Länge",
            unit: "",
            dom: [0.5, 0.7],
            pass: [0.585, 0.645],
            hint: "Langer Radstand bei kurzem Auto = satter Stand. Kurz = nervös, billig.",
        },
        {
            id: "dta",
            lab: "Dash-to-Axle",
            unit: "",
            dom: [-0.04, 0.4],
            pass: [0.16, 0.3],
            hint: "Vorderachse→A-Säule. Lang = Längsmotor/Heck­antrieb-Eleganz. Kurz/negativ = Fronttriebler.",
        },
        {
            id: "ueb",
            lab: "Überhang-Balance V/H",
            unit: "",
            dom: [0.4, 1.7],
            pass: [0.72, 1.04],
            hint: "Vorn etwas kürzer als hinten wirkt sportlich-ausgewogen. >1 = Front­triebler-Nase.",
        },
        {
            id: "bf",
            lab: "Bodenfreiheit / Rad-Ø",
            unit: "",
            dom: [0.1, 0.8],
            pass: [0.28, 0.46],
            hint: "Tief = sportlich, aber unter ~0.28 schrammt es. Hoch = SUV / robust.",
        },
        {
            id: "dlo",
            lab: "Greenhouse-Anteil (DLO)",
            unit: "",
            dom: [0.2, 0.6],
            pass: [0.3, 0.42],
            hint: "Glasband ÷ Gesamthöhe. Niedrig = Coupé-aggressiv. Hoch = Van, praktisch.",
        },
        {
            id: "cab",
            lab: "Kabinen-Rücklage",
            unit: "",
            dom: [-0.2, 0.4],
            pass: [0.05, 0.24],
            hint: "Kabine nach hinten = lange Haube, Premium. Nach vorn = Raumwunder / FWD.",
        },
        {
            id: "tum",
            lab: "Tumblehome",
            unit: "",
            dom: [0.0, 0.35],
            pass: [0.08, 0.2],
            hint: "Dachflanken-Einzug. Etwas = muskulöse Schulter. Zuviel = wackelig, Spielzeug.",
        },
    ];
    for (const Lh of LEHREN) {
        const bw = Lh.pass[1] - Lh.pass[0];
        Lh.warn = [Lh.pass[0] - bw * 0.18, Lh.pass[1] + bw * 0.18];
    }
    const MESS = {
        rl: (P, D) => P.radstand / D.Ltot,
        dta: (P, D) => D.dta / P.radstand,
        ueb: (P) => P.ueberhangV / P.ueberhangH,
        bf: (P) => P.fahrhoehe / P.radR,
        dlo: (P) => (P.dach - P.guertel) / P.dach,
        cab: (P) => -P.kabineMitte / (P.radstand / 2),
        tum: (P) => P.tumblehome / (P.spur / 2),
    };
    function messen(P) {
        const D = derive(P);
        const out = {};
        for (const Lh of LEHREN) out[Lh.id] = MESS[Lh.id](P, D);
        return out;
    }
    function evalLehren(P) {
        // das Einspur misst seine eigenen Lehren (EINSPUR_LEHREN, Cossalter 2006) — nie die des Wagens auf zwei Spuren
        if (P && P.topo === "einspur") {
            const DE = einspurAbleiten(P);
            return EINSPUR_LEHREN.map((L, i) => ({ L: { id: L.id, lab: L.lab, pass: L.band, dom: "Einspur", unit: L.einheit || "", hint: "Cossalter 2006" }, v: L.fn(P, DE), st: einspurLehren(P, DE)[i].st })); // prettier-ignore
        }
        const D = derive(P);
        return LEHREN.map((L) => {
            const v = MESS[L.id](P, D);
            const [lo, hi] = L.pass;
            const bw = hi - lo;
            let st = "pass";
            if (v < lo - bw * 0.18 || v > hi + bw * 0.18) st = "fail";
            else if (v < lo || v > hi) st = "warn";
            return { L, v, st };
        });
    }

    // ════════════════════════════════════════════════════════════════════
    // 2 · DER RAHMEN — Skelett aus benannten Hardpoints + Gliedern
    // ════════════════════════════════════════════════════════════════════
    function hardpoints(P) {
        if (P && P.topo === "einspur") return einspurHardpoints(einspurAbleiten(P), P); // der Rahmen des Einspurs in der Seitenebene z = 0
        const D = derive(P);
        const hz = P.spur / 2;
        const rk = P.fahrhoehe;
        // DAS FREIE RAD (die Zeit-Achse, EPOCHE_GESETZ): Speichen- und Vollrad stehen NEBEN dem Kasten (Karren, Kutsche, früher
        // Motorwagen) — die Nabe rückt um die Kasten-Wange + die halbe Lauffläche nach außen; das Rad im Radhaus (heute) bleibt hz.
        // das verborgene Rad (die Kanzel, radInnen) rückt unter die Haut
        // das Scheibenrad der Urzeit sitzt fest am Ende seiner Achse (Ljubljana, `bauScheibenkarren`): die Spur ist die Achse
        // der Wagen einer Kultur nennt, wie weit sein Rad außen vom Kasten läuft (`radAussen`: der Wagen der Zhou trägt den Kasten
        // von 0,8 m auf einer Achse von 3 m, FUHRWERK)
        const aussen = P.radAussen != null ? P.radAussen : RAD_FREI_AUSSEN;
        const hzR = P.radFrei && P.rad !== "kufe" && P.rad !== "voll" ? hz + aussen : P.radInnen ? hz - P.radInnen : hz;
        const rF = P.radVorn != null ? P.radR * P.radVorn : P.radR; // das kleinere Vorderrad (Kutsche: radVorn < 1)
        return {
            // Achs- & Radmitten (Radmitte = Gelenk)
            A_F: [D.fAx, 0, 0],
            A_R: [D.rAx, 0, 0],
            HUB_FL: [D.fAx, rF, -hzR],
            HUB_FR: [D.fAx, rF, hzR],
            HUB_RL: [D.rAx, P.radR, -hzR],
            HUB_RR: [D.rAx, P.radR, hzR],
            // Längs-Enden
            NOSE: [D.noseX, rk + 0.06, 0],
            TAIL: [D.tailX, rk + 0.04, 0],
            // Schweller / Boden
            ROCK_F: [D.fAx + 0.1, rk, hz * 0.92],
            ROCK_R: [D.rAx - 0.1, rk, hz * 0.92],
            // Greenhouse-Knochen
            COWL: [D.cowlX, P.guertel, 0], // A-Säulen-Fuß
            HDR_F: [D.roofF, P.dach, 0], // Dachvorderkante
            HDR_R: [D.roofR, P.dach, 0], // Dachhinterkante
            BACK: [D.backX, P.guertel, 0], // C-Säulen-Fuß
            // Schulter / Haube / Deckel
            SHO_F: [D.fAx, P.guertel, 0],
            SHO_R: [D.rAx, P.guertel, 0],
            HOOD: [(D.fAx + D.cowlX) / 2, P.guertel - 0.02, 0],
            DECK: [(D.rAx + D.backX) / 2, P.guertel - 0.01, 0],
        };
    }
    function buildFrame(H, P, ctx) {
        const M = (ctx && ctx.M) || materials();
        const g = new THREE.Group();
        if (P && P.topo === "einspur") {
            // DAS SKELETT DES EINSPURS (Cossalter 2006, Brückenrahmen): Lenkachse SK_T–SK_B, Gabel SK_B–A_F, Hauptträger
            // SK_T–TANK_R–PIVOT, Unterzug SK_B–MOT–PIVOT, Schwinge PIVOT–A_R, Heck TANK_R–HECK
            const lm = new THREE.LineBasicMaterial({ color: 0x4f8fa6, transparent: true, opacity: 0.85 });
            for (const k in H) g.add(dot(H[k], M.hard));
            for (const [a, b] of [["SK_T", "SK_B"], ["SK_B", "A_F"], ["SK_T", "TANK_R"], ["TANK_R", "PIVOT"], ["SK_B", "MOT"], ["MOT", "PIVOT"], ["PIVOT", "A_R"], ["TANK_R", "HECK"], ["SITZ", "HECK"]]) g.add(seg(H[a], H[b], lm)); // prettier-ignore
            return g;
        }
        const hz = P.spur / 2;
        const lineM = new THREE.LineBasicMaterial({ color: 0x4f8fa6, transparent: true, opacity: 0.75 });
        const ghM = new THREE.LineBasicMaterial({ color: 0x7aa0c0, transparent: true, opacity: 0.85 });
        // Hardpoint-Kugeln
        for (const k in H) {
            if (k.startsWith("HUB")) continue;
            g.add(dot(H[k], M.hard));
        }
        // Längsträger (beide Seiten) + Quertraversen — das tragende Skelett
        for (const s of [-1, 1]) {
            g.add(
                seg([H.A_F[0], P.fahrhoehe + 0.04, s * hz * 0.78], [H.A_R[0], P.fahrhoehe + 0.04, s * hz * 0.78], lineM)
            );
            g.add(seg([H.NOSE[0], H.NOSE[1], s * hz * 0.5], [H.A_F[0], P.fahrhoehe + 0.04, s * hz * 0.78], lineM));
            g.add(seg([H.A_R[0], P.fahrhoehe + 0.04, s * hz * 0.78], [H.TAIL[0], H.TAIL[1], s * hz * 0.5], lineM));
        }
        for (const x of [H.A_F[0], H.A_R[0], 0])
            g.add(seg([x, P.fahrhoehe + 0.04, -hz * 0.78], [x, P.fahrhoehe + 0.04, hz * 0.78], lineM));
        // Greenhouse-Rahmen (A-Säule, Dach, C-Säule) — die „Schädel"-Knochen
        g.add(polyline([H.COWL, H.HDR_F, H.HDR_R, H.BACK], ghM));
        for (const s of [-1, 1]) {
            g.add(seg([H.COWL[0], H.COWL[1], s * hz * 0.62], [H.HDR_F[0], H.HDR_F[1], s * hz * 0.5], ghM));
            g.add(seg([H.HDR_R[0], H.HDR_R[1], s * hz * 0.5], [H.BACK[0], H.BACK[1], s * hz * 0.62], ghM));
            g.add(seg([H.HDR_F[0], H.HDR_F[1], s * hz * 0.5], [H.HDR_R[0], H.HDR_R[1], s * hz * 0.5], ghM));
        }
        // Schulterlinie (Hüftlinie des Autos)
        for (const s of [-1, 1])
            g.add(seg([H.NOSE[0], P.guertel, s * hz * 0.9], [H.TAIL[0], P.guertel, s * hz * 0.9], lineM));
        return g;
    }
    // DIE RÄDER DER ZEIT (EPOCHE_GESETZ `rad`): das Vollrad (zwei Bohlen, vier Leisten, der Vierkant der Achse — der Scheibenkarren), das Speichenrad
    // (Nabe, Speichen, Felgen-Kranz, Reifen-Band — Kutsche und früher Motorwagen) und die Kufe (der Schlitten, ohne Rad). Ihre
    // Stoffe liest jedes aus der Tafel der Stufe: rimM das Holz der Scheibe/Speichen, rimD die Nabe, tire das Band.
    const RAD_FREI_AUSSEN = 0.26;
    // die Dicke des Eisenreifens am Holzrad (m): das Flacheisen des Stellmachers, ½ Zoll × die Breite des Rads (GEWÄHLT nach den
    // Wagnerbüchern: ⅜–⅝ Zoll für Last- und Bauernwagen)
    const REIFEN_EISEN = 0.0127;
    // DIE BREITE DES RADS (fahrzeug-medium): die Lauffläche, auf der es steht — der Bau (makeWheel, zeitRad, kufen) und das Rad im
    // Boden (`radImBoden` über exportDrive.rad) lesen dieselbe Zahl: der Gummi 0,22 m, die Bohlen-Scheibe 0,05 (das Laibacher Rad ist
    // 5 cm dick, Wikipedia „Ljubljana Marshes Wheel“ und Stadt Ljubljana „The wheel – 5.200 years“; vorher 0,16), das Speichenrad mit
    // seinem Band 0,09, der Läufer der Kufe 2 × 0,035.
    // Der Läufer der Kufe: 7,3–17 cm breit, im Mittel 11,1 (Kuokkanen 2000, 25 Kufen der Steinzeit) — vorher 7 cm.
    const RAD_BREITE = Object.freeze({ gummi: 0.22, voll: 0.05, speiche: 0.09, kufeHalb: 0.055 });
    function radBreite(P) {
        if (P.rad === "kufe") return 2 * RAD_BREITE.kufeHalb;
        return P.rad === "voll" ? RAD_BREITE.voll : P.rad === "speiche" ? RAD_BREITE.speiche : RAD_BREITE.gummi;
    }
    // DER REIFEN UNTER SEINER LAST (fahrzeug-gestalt, FAHR.reifen.kz): die Last W je Rad (`radLast` der Masse der Form —
    // carPhys, dieselbe, die fahrGesetz dem Boden reicht), die Steifigkeit kz des Reifens (b, D), die Einfederung dz = W / kz und
    // der freie Halbmesser rFrei = radR + dz (radR ist der statische: die Nabe steht ihn über dem Aufstand). Das starre Rad der
    // Zeit, die Kufe und das Boot federn nicht (dz 0). REIN + THREE-frei; Kosten: eine Formel je Bau.
    function reifenGestalt(P) {
        if (P.rad === "voll" || P.rad === "speiche" || P.rad === "kufe" || P.rad === "keins")
            return { W: 0, kz: Infinity, dz: 0, rFrei: P.radR };
        const R = FAHR.reifen,
            W = radLast(carPhys(P).kg, false),
            kz = R.kz * Math.sqrt((radBreite(P) * 2 * P.radR) / (R.bezug.b * R.bezug.D)),
            dz = W / kz;
        return { W, kz, dz, rFrei: P.radR + dz };
    }
    function zeitRad(P, os, M, rEcke) {
        const g = new THREE.Group();
        const r = rEcke || P.radR,
            w = radBreite(P),
            band = Math.max(0.018, r * 0.05);
        // DAS RAD AUS DEM LAIBACHER MOOR (fahrzeug.gestalt#2; dLib „Kolo z osjo“: „sestavljeno iz dveh jesenovih plošč, ki sta spojeni
        // s štirimi hrastovimi zagozdami“, die Achse „pravokotne oblike“ am Ende): zwei Bohlen aus Esche, vier Leisten aus Eiche quer
        // über die Fuge, der Vierkant der Achse durch die Mitte — das Rad dreht mit ihr. Kein Band, keine Nabe, kein Metall.
        if (P.rad === "voll") {
            for (const [t0, sd] of [
                [0, 1],
                [Math.PI, -1],
            ]) {
                const bohle = new THREE.Mesh(new THREE.CylinderGeometry(r, r, w, teil(18, 8), 1, false, t0, Math.PI), M.rimM);
                bohle.rotation.x = Math.PI / 2;
                bohle.position.x = sd * 0.0015; // die Fuge 3 mm zwischen den Bohlen (die Halbscheibe θ 0 … π liegt bei x ≥ 0; vorher ±4 mm in y, ein Versatz statt Fuge)
                g.add(bohle);
            }
            for (const dy of [-0.62, -0.22, 0.22, 0.62]) {
                // der Keil liegt in seiner geschnitzten Nut (dLib: „zagozde“ in Schwalbenschwanz-Nuten), bündig: er steht nur 6 mm vor —
                // QUER über die Fuge x = 0, die er schließt (im Museum laufen die vier hellen Keile rechtwinklig zur Fuge; vorher parallel)
                const leiste = box(2 * r * Math.sqrt(1 - dy * dy) * 0.92, r * 0.11, 0.012, M.rimD);
                leiste.position.set(0, dy * r, os * (w / 2));
                g.add(leiste); // die Leiste quer über die Fuge
            }
            const vierkant = box(r * 0.2, r * 0.2, w + 0.1, M.rimD);
            vierkant.position.z = os * 0.04; // die Achse steht 9 cm aus der dünnen Scheibe (das Ende im Museum, dLib „Kolo z osjo“)
            g.add(vierkant); // das Ende der Achse im Rad
            return baugruppe("rad", [g]);
        }
        // DER EISENREIFEN IST EIN BAND (Auftrag 5, die Masse aus den Teilen): das Eisen des Stellmachers ist ½ Zoll dick
        // (`REIFEN_EISEN`), auf der Felge aus Holz, die bis unter ihn reicht — bis hier lag ein Ring aus vollem Eisen 3 × 9 cm
        // (Ø 1,2 m: 61 kg je Rad, der Daihachiguruma wog 216 statt 153 kg leer). Gummi und Holz bleiben das dicke Band.
        const eisen = M.tire && M.tire.userData && M.tire.userData.__epoche === "eisen",
            dick = eisen ? Math.min(band, REIFEN_EISEN) : band;
        const tyre = new THREE.Mesh(new THREE.TorusGeometry(r - dick / 2, dick / 2, teil(6, 3), teil(36, 12)), M.tire);
        tyre.scale.z = w / dick;
        g.add(tyre); // das Band (Eisen am Holzrad, Gummi am Motorwagen) — der Scheitel IST der Rad-Radius
        const kranz = new THREE.Mesh(new THREE.TorusGeometry(r - band * 1.9 + (band - dick), band * 0.9, teil(6, 3), teil(36, 12)), M.rimM);
        g.add(kranz); // der Felgen-Kranz (Holz)
        const nSp = P.speichen || (r > 0.48 ? 14 : 12), // die Speichen der Kultur (FUHRWERK `speichen`: Hochdorf 10, Shang 18, Zhou 26)
            rin = r * 0.16,
            rout = r - band * 2.4;
        for (let i = 0; i < nSp; i++) {
            const a = (i / nSp) * Math.PI * 2;
            if (!M.speiche) throw new Error("vehicle: das Speichenrad trägt keine Speiche in der Tafel seiner Zeit (stoffe.speiche)");
            const sp = box(rout - rin, r * 0.045, w * 0.42, M.speiche);
            sp.position.set((Math.cos(a) * (rin + rout)) / 2, (Math.sin(a) * (rin + rout)) / 2, os * w * 0.12);
            sp.rotation.z = a;
            g.add(sp); // die Speiche (leicht gestürzt nach außen: das Rad trägt seinen Teller)
        }
        // die breite Nabe der Kultur (FUHRWERK `nabeL`, ihre Länge in m): ihr inneres Ende bleibt, wo es war (am Kasten), sie wächst
        // nach außen — das lange Rad-Lager des Einachsers, der seine Last auf einer kurzen Achse trägt (der Daihachiguruma)
        const nabeL = P.nabeL || w * 1.5;
        const nabe = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.15, r * 0.19, nabeL, teil(14, 6)), M.rimD);
        nabe.rotation.x = Math.PI / 2;
        nabe.position.z = os * (w * 0.3 + (nabeL - w * 1.5) / 2);
        g.add(nabe); // die Nabe (Bronze, Messing)
        return baugruppe("rad", [g]); // je Stoff EIN Mesh (die Speichen ein Zug)
    }
    // Die Kufe: zwei Läufer unter dem Kasten, vorn hochgebogen, die Pfosten paarweise alle 0,5 m zum Boden (ySill). Der Läufer liegt
    // bis `flach` seiner Länge auf (dahinter biegt er auf) — die Auflage, die der Boden trägt (exportDrive.huelle.kufeL).
    const KUFE_FLACH = 0.55;
    // der flache Anteil des Läufers der Kultur (FUHRWERK `kufeFlach`: der Kasten-Schlitten von Oseberg trägt fast über die ganze
    // Kufe), sonst der der Steinzeit
    const kufeFlach = (P) => (P.kufeFlach != null ? P.kufeFlach : KUFE_FLACH);
    function kufeLauf(S) {
        const x0 = S.tailX + 0.08,
            x1 = S.noseX + 0.05;
        return { x0, x1, len: x1 - x0 };
    }
    function kufen(H, P, M) {
        const g = new THREE.Group();
        const S = scal(H, P),
            hz = P.spur / 2;
        const { x0, x1, len } = kufeLauf(S);
        // die Kufe der Kultur (FUHRWERK, ohne ihre Wörter byte-gleich): `kufeFlach` der flache Anteil, `kufeVorn` wie hoch die
        // Spitze aufbiegt
        const fl = kufeFlach(P),
            bog = P.kufeFlach != null ? 1 - fl : 0.45,
            kv = P.kufeVorn != null ? P.kufeVorn : 0.32;
        for (const sd of [-1, 1]) {
            const lauf = Bsub((x0 + x1) / 2, 0.025, sd * hz, len / 2, 0.025, RAD_BREITE.kufeHalb, M.rimM, teil(16, 6), 1);
            bend(lauf, "x", "y", (u) => (u > fl ? Math.pow((u - fl) / bog, 2) * kv : 0));
            g.add(lauf); // der Läufer, vorn aufgebogen
            // die Pfosten paarweise, „the distance between pairs of post-holes has been around 50 cm“ (Kuokkanen 2000), über
            // das flache Stück des Läufers
            const n = Math.max(2, Math.floor((len * fl) / 0.5));
            for (let i = 0; i <= n; i++) {
                const x = x0 + 0.12 + ((len * fl - 0.12) * i) / n;
                g.add(B(x, (0.05 + S.ySill) / 2, sd * hz, 0.025, (S.ySill - 0.05) / 2, 0.025, M.rimD));
            }
        }
        g.name = "kufe";
        return g;
    }
    // Das Rad zweier Teile: `dreht` rollt (die Felge mit Speichen, Bett, Scheibe, Nabe), `steht` hängt an der Nabe (lenkt und
    // federt, rollt nie) — der Luft-Reifen ist um die Achse rund, sein Aufstand liegt immer unten. Das starre Rad der Zeit
    // dreht ganz (`steht` null).
    // DIE BREMSSCHEIBE füllt die Felge bis 2,5 cm unter dem Horn-Innenrand (992: 410 mm Scheibe in 20 Zoll; vorher 0,55 · r —
    // die kleine Felge trug eine kleine Scheibe, die große zeigte dahinter Leere). Der Sattel liest denselben Halbmesser.
    const bremsR = (P) => P.radR * (P.felge || 0.66) * 0.8;
    function makeWheel(P, os, ctx, rEcke) {
        const M = (ctx && ctx.M) || materials();
        if (P.rad === "voll" || P.rad === "speiche") return { dreht: zeitRad(P, os, M, rEcke), steht: null };
        const g = new THREE.Group();
        const w = radBreite(P),
            r = P.radR;
        // `felge`: der Halbmesser des Felgenhorns als Anteil am Rad — 17 Zoll auf 0,68 m sind 0,66, die 20/21 Zoll des 992 auf
        // Flachquerschnitt 35/30 sind 0,74 (ANGABE 255/35 R20 · 315/30 R21); die Speichen reichen bis ans Horn
        const rimLip = r * (P.felge || 0.66),
            hubR = r * 0.18,
            Rin = r * 0.2,
            Rout = rimLip - 0.012, // die Speiche reicht bis an den Felgenring (vorher 0,6 · r: ein Spalt von 2 cm am Horn)
            rotR = bremsR(P);
        // DER REIFEN UNTER SEINER LAST (fahrzeug-gestalt): drei Stoffe — die Lauffläche (tire, rauer Gummi), die Flanke
        // (flanke, der glatt gepresste Gummi) und die Felge (rimM, unten). Die getonnte Lauffläche wölbt bis zum FREIEN
        // Halbmesser rFrei = radR + dz (`reifenGestalt`: dz = W / kz, W die Last je Rad, mit der das Rad im Boden einsinkt) und
        // liegt unter der Nabe auf der Sehne radR flach: der Aufstand, auf dem der Wagen steht (die Nabe radR darüber, die Rolle
        // Weg/radR). Die Schulter liegt um die Tonne unter dem Scheitel, die Flanke endet an ihr. Bis hier wölbte der Reifen
        // kreisrund bis radR und rollte mit der Felge: kein Aufstand, der Wagen stand auf einer Linie.
        const tonne = 0.12;
        const RG = reifenGestalt(P);
        const reifen = new THREE.Group();
        reifen.add(crownedTread(RG.rFrei, w, tonne, M.tire, r));
        for (const s of [-1, 1]) {
            const sw = new THREE.Mesh(new THREE.RingGeometry(rimLip, RG.rFrei / (1 + tonne), teil(36, 12)), M.flanke);
            sw.position.z = (s * w) / 2;
            reifen.add(sw);
        }
        // Felgenbett + Bremsscheibe (dreht mit)
        const barrel = new THREE.Mesh(new THREE.CylinderGeometry(rimLip, rimLip, w * 0.84, teil(36, 12), 1, true), M.rimM);
        barrel.rotation.x = Math.PI / 2;
        g.add(barrel);
        const rotor = new THREE.Mesh(new THREE.CylinderGeometry(rotR, rotR, w * 0.18, teil(28, 10)), M.brake);
        rotor.rotation.x = Math.PI / 2;
        rotor.position.z = -os * w * 0.1;
        g.add(rotor);
        // 5 Speichen + Nabendeckel + Radbolzen, auf der Aussenseite
        const fz = os * w * 0.3;
        // KULTUR-FELGE: Stil je Marke — oval/Ferrari 5 schlank · hex/Lambo Y-Speiche · wide/Merc 10 Multi · single/Audi 5 Doppel · upright/Rolls Scheibe
        {
            const cg = P.cGrille,
                nSp = cg === "wide" ? 10 : cg === "hex" ? 5 : 5,
                spW = cg === "wide" ? r * 0.05 : r * 0.13;
            if (cg === "hex") {
                for (let i = 0; i < 5; i++) {
                    const a = (i / 5) * Math.PI * 2;
                    for (const off of [-0.2, 0.2]) {
                        const sp = box(Rout - Rin, r * 0.06, w * 0.15, M.rimM);
                        sp.position.set(
                            (Math.cos(a + off) * (Rin + Rout)) / 2,
                            (Math.sin(a + off) * (Rin + Rout)) / 2,
                            fz
                        );
                        sp.rotation.z = a + off;
                        g.add(sp);
                    }
                }
            } // Y-Speiche
            else if (cg === "single") {
                for (let i = 0; i < 5; i++) {
                    const a = (i / 5) * Math.PI * 2;
                    for (const off of [-0.1, 0.1]) {
                        const sp = box(Rout - Rin, r * 0.055, w * 0.15, M.rimM);
                        sp.position.set(
                            (Math.cos(a + off) * (Rin + Rout)) / 2,
                            (Math.sin(a + off) * (Rin + Rout)) / 2,
                            fz
                        );
                        sp.rotation.z = a + off;
                        g.add(sp);
                    }
                }
            } // Doppelspeiche
            else if (cg === "upright") {
                const disc = new THREE.Mesh(new THREE.CylinderGeometry(Rout * 0.94, Rout * 0.94, w * 0.1, teil(28, 10)), M.rimM);
                disc.rotation.x = Math.PI / 2;
                disc.position.z = fz;
                g.add(disc);
                for (let i = 0; i < 12; i++) {
                    const a = (i / 12) * Math.PI * 2;
                    const sl = box(Rout * 0.3, r * 0.02, w * 0.04, M.rimD);
                    sl.position.set(Math.cos(a) * Rout * 0.6, Math.sin(a) * Rout * 0.6, fz + w * 0.05);
                    sl.rotation.z = a;
                    g.add(sl);
                }
            } // Vollscheibe
            else {
                // DIE SPEICHE einer geschmiedeten Felge: an der Nabe breit, am Horn schmal (Fuß 1,5 ×, Kopf 0,6 × der Breite),
                // und die Schüssel: die Nabe sitzt um `schuessel` · Breite tiefer als das Horn — vorher eine gerade Leiste in einer Ebene
                const dish = os * w * (P.schuessel != null ? P.schuessel : 0.08);
                for (let i = 0; i < nSp; i++) {
                    const a = (i / nSp) * Math.PI * 2;
                    const L = Rout - Rin,
                        sp = box(L, spW, w * 0.16, M.rimM),
                        q = sp.geometry.attributes.position;
                    for (let k = 0; k < q.count; k++) {
                        const t = q.getX(k) / L + 0.5; // 0 an der Nabe, 1 am Horn
                        q.setY(k, q.getY(k) * (1.5 - 0.9 * t));
                        q.setZ(k, q.getZ(k) - dish * (1 - t));
                    }
                    sp.geometry.computeVertexNormals();
                    sp.position.set((Math.cos(a) * (Rin + Rout)) / 2, (Math.sin(a) * (Rin + Rout)) / 2, fz);
                    sp.rotation.z = a;
                    g.add(sp);
                }
            }
        }
        // Felgenring (verbindet die Speichen außen) + Bremsabnutzungs-Ring auf der Scheibe
        const rimRing = new THREE.Mesh(new THREE.TorusGeometry(rimLip, 0.016, teil(8, 3), teil(36, 12)), M.rimM);
        rimRing.position.z = fz;
        g.add(rimRing);
        // Der Abnutzungs-Ring und die Radbolzen sind Nah-Teile: Stufe 1 (ab ≈ 15 m) trägt sie nicht — je Rad 6 Meshes und ≈ 200
        // Dreiecke, die dort kein Pixel tragen (der SUV stand in Stufe 1 auf 10 600 von 10 600)
        const nah = _vd === FAHRZEUG_DETAIL;
        if (nah) {
            const wear = new THREE.Mesh(new THREE.TorusGeometry(rotR * 0.8, 0.006, teil(6, 3), teil(28, 10)), M.rimD);
            wear.position.z = -os * w * 0.1;
            g.add(wear);
        }
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(hubR, hubR, w * 0.3, teil(18, 8)), M.rimM);
        cap.rotation.x = Math.PI / 2;
        cap.position.z = os * w * (0.34 - (P.schuessel != null ? P.schuessel : 0.08));
        g.add(cap);
        for (let i = 0; nah && i < 5; i++) {
            const a = (i / 5) * Math.PI * 2 + 0.3;
            const lb = cyl(r * 0.025, r * 0.025, w * 0.12, M.rimD, 8);
            lb.rotation.x = Math.PI / 2;
            lb.position.set(Math.cos(a) * r * 0.1, Math.sin(a) * r * 0.1, os * w * (0.4 - (P.schuessel != null ? P.schuessel : 0.08)));
            g.add(lb);
        }
        if (P.rad === "aero") {
            // DAS GESCHLOSSENE RAD (die Zukunft): eine bündige Scheibe über der Felge, an ihrem Rand die blanke Kante (kein
            // Licht im drehenden Rad: Glut faltet nie, ein Licht-Ring kostete je Rad-Klasse einen Befehl über der Zeile)
            const deck = new THREE.Mesh(new THREE.CylinderGeometry(rimLip * 0.98, rimLip * 0.98, w * 0.05, teil(36, 12)), M.rimD);
            deck.rotation.x = Math.PI / 2;
            deck.position.z = os * w * 0.44;
            g.add(deck);
            const kante = new THREE.Mesh(new THREE.TorusGeometry(rimLip * 0.9, 0.006, teil(6, 3), teil(36, 12)), M.rimM);
            kante.position.z = os * w * 0.47;
            g.add(kante);
        }
        return { dreht: g, steht: reifen };
    }
    function buildWheels(H, P, ctx) {
        const M = (ctx && ctx.M) || materials();
        const corners = (ctx && ctx.corners) || [];
        const g = new THREE.Group();
        corners.length = 0;
        if (P.rad === "keins") return g; // das Boot trägt sein Wasser, kein Rad (fahrzeug-gattung)
        if (P.rad === "kufe") {
            // der Schlitten gleitet: keine Ecke dreht, keine lenkt; was getragen wird (FUHRWERK `getragen`: der Saumsattel auf dem
            // Tier, die Sänfte auf den Schultern), trägt keine Kufe — der Schritt des Trägers ist sein Lauf
            if (!P.getragen) g.add(kufen(H, P, M));
            return g;
        }
        // das Einspur trägt zwei Räder auf der Mittel-Ebene (einspurRaeder: vorn an der Gabel, hinten an der Schwinge)
        if (P.topo === "einspur") {
            for (const r of einspurRaeder(P, M)) {
                const hub = new THREE.Group();
                hub.position.set(r.pos[0], r.pos[1], r.pos[2]);
                hub.userData.rad = { ecke: corners.length, front: r.front, os: 1, r: r.pos[1] };
                const spin = new THREE.Group();
                spin.userData.radDreht = true;
                hub.add(spin);
                spin.add(baugruppe("rad", [r.rad]));
                g.add(hub);
                corners.push({ grp: hub, wheelSpin: spin, front: r.front, phase: 0, baseY: r.pos[1] });
            }
            return g;
        }
        const zeit = P.rad === "voll" || P.rad === "speiche";
        const defs = [
            ["HUB_FL", true],
            ["HUB_FR", true],
            ["HUB_RL", false],
            ["HUB_RR", false],
        ];
        for (const [k, front] of defs) {
            const p = H[k];
            const hub = new THREE.Group();
            hub.position.set(p[0], p[1], p[2]);
            // WELLE L (06.10., rein additive DATEN am Knoten — Geometrie byte-gleich, gate:vehicle-contract): das Rad
            // trägt seine Ecke, ob es lenkt, und seine Seite (os = Vorzeichen von z) — die Welt-Instanz liest daraus die
            // Rad-Blätter (Rolle, Lenk-Einschlag, ungefedert), wie die Probefahrt corners[] liest.
            // `r` der Halbmesser des Rads der Ecke (die Nabe steht ihn über dem Aufstand): das Rad reist EINMAL (foundry-bruecke),
            // die Ecke mit anderem Rad (das kleinere Vorderrad der Kutsche) trägt ihr Maß r / r0 in die Instanz
            hub.userData.rad = { ecke: corners.length, front: front, os: Math.sign(p[2]) || 1, r: p[1] };
            const spin = new THREE.Group();
            spin.userData.radDreht = true;
            hub.add(spin);
            // DER EINACHSER (FUHRWERK `achsen: 1`): die vordere Ecke trägt das Zugtier (oder den Menschen) an der Deichsel — sie
            // bleibt Ecke des Fahr-Satzes (der Stand ruht auf ihr), sie trägt kein Rad
            if (front && P.achsen === 1) {
                g.add(hub);
                corners.push({ grp: hub, wheelSpin: spin, front, phase: k.endsWith("L") ? 0 : Math.PI * 0.5, baseY: p[1] });
                continue;
            }
            const rad = makeWheel(P, Math.sign(p[2]), ctx, p[1]);
            spin.add(TOPO[P.topo] && !zeit ? baugruppe("rad", [rad.dreht]) : rad.dreht); // die Gestalt der Zeit: je Stoff EIN Mesh
            if (rad.steht) hub.add(TOPO[P.topo] ? baugruppe("reifen", [rad.steht]) : rad.steht); // der Reifen rollt nicht (fahrzeug-gestalt)
            if (!zeit) {
                // der Bremssattel greift ÜBER die Scheibe (ihre Mitte bei −0,1 · Breite) und steht zwischen den Speichen im Bild —
                // vorher lag er 7 cm innen hinter der Scheibe und war von außen nie zu sehen
                const rb = bremsR(P),
                    cal = box(rb * 0.55, rb * 0.26, 0.07, M.cal);
                cal.position.set(-rb * 0.32, rb * 0.72, -Math.sign(p[2]) * radBreite(P) * 0.1);
                cal.rotation.z = 0.42;
                hub.add(cal); // Bremssattel (über der Scheibe, hinten oben am Rad)
            }
            g.add(hub);
            corners.push({ grp: hub, wheelSpin: spin, front, phase: k.endsWith("L") ? 0 : Math.PI * 0.5, baseY: p[1] });
        }
        return g;
    }

    // ════════════════════════════════════════════════════════════════════
    // 4 · KAROSSERIE = HAUT (Aussenpaneele, scharf) + BAUKÖRPER (Organe)
    //   Beides aus denselben Hardpoints. Greenhouse sitzt auf dem Gürtel
    //   (kein Schweben), Räder an den Ecken, alles koaxial.
    // ════════════════════════════════════════════════════════════════════
    // DER SCHWELLER (die Unterkante der Flanke über dem Boden des Wagens): 0,18 m für den Wagen mit Sitzkiste; der flache Wagen
    // nennt seinen Hub im Rezept (`schweller`) — am GT stand die Flanke sonst 0,31 m über der Straße, auf Höhe der Radmitte
    const schwellerHub = (P) => (P.schweller != null ? P.schweller : 0.18);
    function scal(H, P) {
        return {
            fAx: H.A_F[0],
            rAx: H.A_R[0],
            noseX: H.NOSE[0],
            tailX: H.TAIL[0],
            cowlX: H.COWL[0],
            backX: H.BACK[0],
            roofF: H.HDR_F[0],
            roofR: H.HDR_R[0],
            hz: P.spur / 2,
            bw: P.spur / 2 + 0.13,
            bugPfeil: P.bugPfeil || 0,
            bugStirn: P.bugStirn || 0,
            heckStirn: P.heckStirn || 0,
            heckSturz: P.heckSturz || 0,
            bugSturz: P.bugSturz || 0,
            cw: P.spur / 2 - 0.06,
            yFloor: P.fahrhoehe,
            yBatt: P.fahrhoehe + 0.12,
            ySill: P.fahrhoehe + schwellerHub(P),
            yBelt: P.guertel,
            yRoof: P.dach,
            Awin: Math.atan2(P.dach - P.guertel, H.HDR_F[0] - H.COWL[0]),
            Cwin: Math.atan2(P.dach - P.guertel, H.HDR_R[0] - H.BACK[0]),
        };
    }
    // leanende Glasscheibe (Tumblehome): unten cwBelt, oben cwRoof → koplanar überm Türblatt
    function glassPane(xF, xB, sd, yB, yT, cwB, cwR) {
        const M = materials();
        const len = Math.abs(xB - xF),
            h = yT - yB;
        const ax = Math.asin(Math.max(-1, Math.min(1, (sd * (cwR - cwB)) / h)));
        const m = box(len, h / Math.cos(ax), 0.004, M.glass);
        m.position.set((xF + xB) / 2, (yB + yT) / 2, (sd * (cwB + cwR)) / 2);
        m.rotation.x = ax;
        return m;
    }
    // Trapez-Quad (Front/Heck): unten breit, oben schmal → kein Dreieck-Überstand
    function quad4(p0, p1, p2, p3, mat) {
        const geo = new THREE.BufferGeometry();
        geo.setAttribute(
            "position",
            new THREE.BufferAttribute(new Float32Array([...p0, ...p1, ...p2, ...p0, ...p2, ...p3]), 3)
        );
        geo.computeVertexNormals();
        return new THREE.Mesh(geo, mat);
    }

    // ── QUERSCHNITT: aus dem flachen Kasten eine echte Karosserie-Sektion ──
    //   Breitester Punkt an der Gürtellinie (Schulter). Darunter Einzug (Taille),
    //   darüber Dach-Einzug der Seitenscheibe (Tumblehome). Quadratisch → volle Schulter, Verjüngung erst zu den Enden.
    function crossSection(y, x, S, P) {
        const { ySill, yRoof, bw, noseX, tailX, fAx, rAx } = S;
        // die offene Haut (Schlitten, Karren) trägt kein Glashaus: ihr Bord teilt sich — unten die Taille, oben das Tumblehome
        const yBelt = P.haut === "offen" ? (ySill + S.yBelt) / 2 : S.yBelt;
        // ── VERTIKAL zy ── Schulter am Gürtel = breitester Punkt; darunter Unterschnitt (Tuck), darüber Tumblehome.
        let zy;
        if (y >= yBelt) {
            const f = Math.min(1, (y - yBelt) / Math.max(0.02, yRoof - yBelt));
            zy = 1 - (P.tumblehome / bw) * f * f;
        } else {
            const g = Math.min(1, (yBelt - y) / Math.max(0.02, yBelt - ySill));
            const sig = Math.max(0.05, (fAx - rAx) / 2) * 0.42,
                hip = Math.max(
                    0,
                    1 - Math.exp(-Math.pow((x - fAx) / sig, 2)) - Math.exp(-Math.pow((x - rAx) / sig, 2))
                ); // Taille NUR an der Tür, →0 über den Achsen: Hüfte umschliesst das Rad (sonst zieht der Einzug die Flanke ins Reifen-Profil)
            zy = 1 - (P.taille / bw) * Math.pow(g, 0.85) * hip;
        } // g^0.85: zieht direkt unter dem Gürtel ein → Schulter liest als Kante
        // ── GRUNDRISS zx ── Coke-Bottle: schmale Nase → volle Achse → Taille an der Tür → volle Achse → schmales Heck.
        const coke = P.coke || 0;
        let zx = 1;
        if (coke > 0) {
            const rFrei = reifenGestalt(P).rFrei; // die Taille beginnt hinter dem freien Reifen (fahrzeug-gestalt)
            const xF0 = fAx + rFrei + 0.05,
                xR0 = rAx - rFrei - 0.05;
            if (x > xF0) {
                const f = Math.min(1, (x - xF0) / Math.max(0.05, noseX - xF0));
                zx = 1 - coke * f * f;
            } // Nase verjüngt
            else if (x < xR0) {
                const f = Math.min(1, (xR0 - x) / Math.max(0.05, xR0 - tailX));
                zx = 1 - coke * 0.7 * f * f;
            } // Heck verjüngt
            else {
                const half = Math.max(0.05, (fAx - rAx) / 2);
                const waistAmp = P.waist != null ? P.waist : coke * 0.8; // Taillen-Pinch an der Tür → echter Hourglass (nicht 6 %)
                const haunchAmp = P.haunch != null ? P.haunch : 0; // optionale Hüfte über den Achsen (default 0 → kein Stance-Verlust)
                // `haunchH`: die Hüfte über der Hinterachse eigen — der Heckmotor-Wagen trägt sie breiter als vorn (992: die Karosserie
                // hinten 1,852 m gegen vorn ≈ 1,80 m)
                const haunchR = P.haunchH != null ? P.haunchH : haunchAmp;
                const sig = half * 0.42,
                    bl = haunchAmp * Math.exp(-Math.pow((x - fAx) / sig, 2)) + haunchR * Math.exp(-Math.pow((x - rAx) / sig, 2));
                // die Taille endet am Radlauf (wie der Einzug zy oben: NUR an der Tür) — bis zur Achse gezogen stand die Flanke am
                // Rand des Radlaufs 5 cm innen vom Reifen, das Rad klebte außen am Wagen (GT: Haut 0,87 m, Reifen 0,92 m)
                const tuer = Math.max(0.05, half - rFrei - 0.05);
                zx = 1 + bl - waistAmp * Math.max(0, 1 - Math.pow(x / tuer, 2));
            }
        } // Taille mittig maximal, voll an den Achsen
        return zy * zx;
    }
    // Verjüngt eine Aufbau-Gruppe: skaliert jeden Vertex in z nach seiner Höhe (im Gruppen-Frame, egal wo das Fahrzeug steht).
    // Greift Meshes UND Linien (der Frame ist aus Liniensegmenten).
    function taperBody(group, S, P) {
        if (!P.taille && !P.tumblehome && !(P.coke > 0)) return; // eine Ausstellung (< 0) ist auch ein Schnitt
        group.updateMatrixWorld(true);
        const gInv = new THREE.Matrix4().copy(group.matrixWorld).invert();
        const v = new THREE.Vector3(),
            toL = new THREE.Matrix4(),
            mInv = new THREE.Matrix4();
        group.traverse((o) => {
            const geo = o.geometry;
            if (o.userData.blechFest) return; // die Fläche IST die Form (blechFlaeche)
            if (!geo || !geo.attributes || !geo.attributes.position) return;
            const pos = geo.attributes.position;
            toL.multiplyMatrices(gInv, o.matrixWorld);
            mInv.copy(toL).invert();
            for (let i = 0; i < pos.count; i++) {
                v.set(pos.getX(i), pos.getY(i), pos.getZ(i)).applyMatrix4(toL);
                v.z *= crossSection(v.y, v.x, S, P);
                v.applyMatrix4(mInv);
                pos.setXYZ(i, v.x, v.y, v.z);
            }
            pos.needsUpdate = true;
            if (o.isMesh) geo.computeVertexNormals();
        });
    }

    // schneidet [x0,x1] an den Radhaus-Lücken aus → saubere Wand-Segmente
    function clipSegs(x0, x1, gaps) {
        let segs = [[Math.min(x0, x1), Math.max(x0, x1)]];
        for (const [g0, g1] of gaps) {
            const ng = [];
            for (const [a, b] of segs) {
                if (g1 <= a || g0 >= b) {
                    ng.push([a, b]);
                    continue;
                }
                if (g0 > a) ng.push([a, g0]);
                if (g1 < b) ng.push([g1, b]);
            }
            segs = ng;
        }
        return segs.filter(([a, b]) => b - a > 0.02);
    }

    // Gewölbtes Blech: unterteilte Box, Scheitel in der Mitte hochgezogen (Parabel über die Breite z), Normalen neu → liest sich rund statt flach.
    function dome(cx, cy, cz, hw, hh, hd, m, crown, rotZ, xTaper) {
        const segD = teil(Math.max(14, Math.round(hd * 30)), 4),
            segW = teil(Math.max(10, Math.round(hw * 16)), 3);
        const geo = new THREE.BoxGeometry(hw * 2, hh * 2, hd * 2, segW, 1, segD);
        const p = geo.attributes.position;
        for (let i = 0; i < p.count; i++) {
            const X = p.getX(i),
                Z = p.getZ(i);
            const fx = xTaper ? 1 - Math.pow(Math.min(1, Math.abs(X) / hw), 3) : 1; // Scheitel läuft an den x-Enden auf 0 → trifft Scheibe/Kante sauber (kein Spalt)
            p.setY(i, p.getY(i) + crown * (1 - Math.pow(Z / hd, 2)) * fx);
        } // Mitte rauf, Ränder bleiben
        geo.computeVertexNormals();
        const me = new THREE.Mesh(geo, m);
        me.position.set(cx, cy, cz);
        if (rotZ) me.rotation.z = rotZ;
        me.castShadow = true;
        me.receiveShadow = true;
        return me;
    }

    // gewölbtes Glas-Quad: 3x3-Gitter, Mitte entlang Flächennormale nach aussen (konvex in der Draufsicht)
    // unterteilte Box: viele Stützpunkte → taperBody/crossSection rendert die Schnitt-Form GLATT (Hüfte/Taille/Tuck) statt facettiert.
    function Bsub(cx, cy, cz, hw, hh, hd, m, sx, sy) {
        const me = new THREE.Mesh(new THREE.BoxGeometry(hw * 2, hh * 2, hd * 2, teil(sx || 1, 1), teil(sy || 1, 1), 1), m);
        me.position.set(cx, cy, cz);
        me.castShadow = me.receiveShadow = true;
        return me;
    }
    // getonnte Lauffläche: Radius wölbt zur Mitte (Tonnenprofil), Schultern runden ab — echter Reifen statt gerader Zylinder;
    // der Scheitel trägt den Radius r, die Schulter r / (1 + crown). `flach` (fahrzeug-gestalt): unter der Nabe liegt die
    // Lauffläche auf der Sehne in diesem Abstand auf (der Aufstand unter Last; die Geometrie-z ist nach der Drehung −y des Rads).
    function crownedTread(r, w, crown, m, flach) {
        const g = new THREE.CylinderGeometry(r, r, w, teil(40, 14), teil(8, 2), true);
        const pos = g.attributes.position;
        for (let i = 0; i < pos.count; i++) {
            const x = pos.getX(i),
                y = pos.getY(i),
                z = pos.getZ(i);
            const f = (1 + crown * (1 - Math.pow((2 * y) / w, 2))) / (1 + crown);
            pos.setX(i, x * f);
            pos.setZ(i, flach > 0 ? Math.min(z * f, flach) : z * f);
        }
        g.computeVertexNormals();
        const me = new THREE.Mesh(g, m);
        me.rotation.x = Math.PI / 2;
        me.castShadow = true;
        return me;
    }
    // ── KULTUR: Grill-Signatur-Geometrie (Marken-DNA als Form). Rahmen aus Segment-Boxen entlang Polygon → Hexagon/Oval/aufrecht/Singleframe/breit. ──
    function polyFill(cx, yc, pts, mat) {
        const v = [cx, yc, 0];
        const idx = [];
        for (const q of pts) v.push(cx, q[0], q[1]);
        for (let i = 0; i < pts.length; i++) idx.push(0, 1 + i, 1 + ((i + 1) % pts.length));
        const ge = new THREE.BufferGeometry();
        ge.setAttribute("position", new THREE.Float32BufferAttribute(v, 3));
        ge.setIndex(idx);
        ge.computeVertexNormals();
        return new THREE.Mesh(ge, mat);
    }
    function ringEdges(gr, cx, yc, sides, rw, rh, rot, th, mat) {
        const pts = [];
        for (let i = 0; i < sides; i++) {
            const a = rot + (i / sides) * Math.PI * 2;
            pts.push([yc + Math.cos(a) * rh, Math.sin(a) * rw]);
        }
        for (let i = 0; i < sides; i++) {
            const A = pts[i],
                Q = pts[(i + 1) % sides];
            const my = (A[0] + Q[0]) / 2,
                mz = (A[1] + Q[1]) / 2,
                len = Math.hypot(Q[0] - A[0], Q[1] - A[1]) / 2,
                ang = Math.atan2(Q[1] - A[1], Q[0] - A[0]);
            const m = new THREE.Mesh(new THREE.BoxGeometry(th * 2, len * 2 + th * 1.6, th * 1.6), mat);
            m.position.set(cx, my, mz);
            m.rotation.x = ang;
            m.castShadow = true;
            gr.add(m);
        }
        return pts;
    }
    // ── KULTUR: geformte Scheinwerfer/Rückleuchten-Blende — maskiert die Rechteck-Öffnung in eine Markenform (Ring aus Segment-Boxen an (cx,yc,zc)). ──
    // ── KULTUR: geformte LEUCHTFLÄCHE (gefüllte Markenform) — die Linse selbst ist oval/winklig/breit/hoch, parametrisch wie Türen/Sitze. ──
    function shapedLens(g, type, cx, yc, zc, hw, hh, mat) {
        let sides, rw, rh, rot;
        if (type === "l_rund") {
            sides = teil(24, 10);
            rw = rh = Math.min(hw, hh) * 0.86;
            rot = 0;
        } else if (type === "l_oval") {
            sides = 22;
            rw = hw;
            rh = hh * 0.82;
            rot = 0;
        } else if (type === "l_hex") {
            sides = 6;
            rw = hw;
            rh = hh;
            rot = 0;
        } else if (type === "l_upright") {
            sides = 4;
            rw = hw * 0.62;
            rh = hh;
            rot = Math.PI / 4;
        } else if (type === "l_single" || type === "l_wide") {
            sides = 4;
            rw = hw;
            rh = hh * 0.6;
            rot = Math.PI / 4;
        } else {
            sides = 4;
            rw = hw;
            rh = hh;
            rot = Math.PI / 4;
        }
        const v = [cx, yc, zc];
        const idx = [];
        for (let i = 0; i < sides; i++) {
            const a = rot + (i / sides) * Math.PI * 2;
            v.push(cx, yc + Math.cos(a) * rh, zc + Math.sin(a) * rw);
        }
        for (let i = 0; i < sides; i++) idx.push(0, 1 + i, 1 + ((i + 1) % sides));
        const ge = new THREE.BufferGeometry();
        ge.setAttribute("position", new THREE.Float32BufferAttribute(v, 3));
        ge.setIndex(idx);
        ge.computeVertexNormals();
        g.add(new THREE.Mesh(ge, mat));
    }
    function headlightShape(g, type, cx, yc, zc, hw, hh, M) {
        let sides, rw, rh, rot;
        if (type === "l_rund") {
            sides = teil(24, 10);
            rw = rh = Math.min(hw, hh);
            rot = 0;
        } // der runde Scheinwerfer: ein Kreis im kleineren Halbmaß der Öffnung
        else if (type === "l_oval") {
            sides = 22;
            rw = hw;
            rh = hh * 0.82;
            rot = 0;
        } // Ferrari: oval
        else if (type === "l_hex") {
            sides = 6;
            rw = hw;
            rh = hh;
            rot = 0;
        } // Lambo: winklig (Hexagon)
        else if (type === "l_upright") {
            sides = 4;
            rw = hw * 0.62;
            rh = hh;
            rot = Math.PI / 4;
        } // Rolls: hoch/schmal
        else if (type === "l_single" || type === "l_wide") {
            sides = 4;
            rw = hw;
            rh = hh * 0.6;
            rot = Math.PI / 4;
        } // Audi/Merc: breit/flach
        else {
            sides = 4;
            rw = hw;
            rh = hh;
            rot = Math.PI / 4;
        } // Standard: gerundet-rechteckig
        for (let i = 0; i < sides; i++) {
            const a0 = rot + (i / sides) * Math.PI * 2,
                a1 = rot + ((i + 1) / sides) * Math.PI * 2;
            const y0 = yc + Math.cos(a0) * rh,
                z0 = zc + Math.sin(a0) * rw,
                y1 = yc + Math.cos(a1) * rh,
                z1 = zc + Math.sin(a1) * rw;
            const my = (y0 + y1) / 2,
                mz = (z0 + z1) / 2,
                len = Math.hypot(y1 - y0, z1 - z0) / 2,
                ang = Math.atan2(z1 - z0, y1 - y0);
            const m = new THREE.Mesh(new THREE.BoxGeometry(0.02, len * 2 + 0.012, 0.013), M.steel);
            m.position.set(cx, my, mz);
            m.rotation.x = ang;
            m.castShadow = true;
            g.add(m);
        }
    }
    function grilleShape(gr, type, cx, yc, hw, hh, M) {
        if (type === "hex") {
            const p = ringEdges(gr, cx + 0.006, yc, 6, hw, hh, Math.PI / 6, 0.013, M.steel);
            gr.add(polyFill(cx - 0.05, yc, p, M.grille));
            for (let i = 0; i < 2; i++) {
                const yy = yc - hh * 0.33 + hh * 0.66 * i;
                gr.add(B(cx - 0.02, yy, 0, 0.01, 0.005, hw * 0.72, M.steel));
            }
        } else if (type === "oval") {
            const p = ringEdges(gr, cx + 0.006, yc, 28, hw, hh * 0.94, 0, 0.012, M.steel);
            gr.add(polyFill(cx - 0.05, yc, p, M.grille));
            for (let i = 0; i < 5; i++) {
                const f = Math.sqrt(Math.max(0.1, 1 - Math.pow((i - 2) / 2.6, 2)));
                const yy = yc - hh * 0.6 + (hh * 1.2 * i) / 4;
                gr.add(B(cx - 0.02, yy, 0, 0.011, 0.004, hw * 0.78 * f, M.steel));
            }
        } else if (type === "upright") {
            const rw = hw * 0.62,
                rh = hh * 1.16;
            gr.add(B(cx - 0.05, yc, 0, 0.03, rh, rw, M.grille));
            gr.add(B(cx - 0.004, yc, 0, 0.012, rh + 0.012, rw + 0.012, M.steel));
            for (let i = 0; i < 7; i++) {
                const zz = -rw * 0.82 + (rw * 1.64 * i) / 6;
                gr.add(B(cx - 0.02, yc, zz, 0.015, rh * 0.94, 0.005, M.steel));
            }
        } else if (type === "single") {
            const rh = hh * 1.45,
                cyy = yc + hh * 0.3;
            const p = ringEdges(gr, cx + 0.006, cyy, 6, hw, rh, Math.PI / 6, 0.013, M.steel);
            gr.add(polyFill(cx - 0.05, cyy, p, M.grille));
            for (let i = 0; i < 8; i++) {
                const zz = -hw * 0.82 + (hw * 1.64 * i) / 7;
                gr.add(B(cx - 0.02, cyy, zz, 0.013, rh * 0.82, 0.004, M.steel));
            }
        } else if (type === "wide") {
            const rw = hw * 1.1,
                rh = hh * 0.72;
            gr.add(B(cx - 0.05, yc, 0, 0.03, rh, rw, M.grille));
            gr.add(B(cx - 0.004, yc, 0, 0.012, rh + 0.01, rw + 0.012, M.steel));
            for (let i = 0; i < 3; i++) {
                const yy = yc + (i - 1) * rh * 0.5;
                gr.add(B(cx - 0.018, yy, 0, 0.012, 0.01, rw * 0.9, M.steel));
            }
            gr.add(B(cx + 0.03, yc, 0, 0.035, rh * 0.3, rh * 0.3, M.steel));
        } else {
            gr.add(B(cx - 0.06, yc, 0, 0.03, hh, hw - 0.005, M.grille));
            for (let i = 0; i < 4; i++) {
                const yy = yc - hh + 0.015 + ((2 * hh - 0.03) * i) / 3;
                gr.add(B(cx - 0.025, yy, 0, 0.018, 0.006, hw - 0.015, M.steel));
            }
            gr.add(B(cx - 0.004, yc, 0, 0.012, hh + 0.008, hw + 0.008, M.housing));
        }
    }
    // BIEGUNG: krümmt EINE Komponente entlang Achse u, versetzt Achse d — überlagerbar mit Wölbung (Deformer-Stack).
    //   fn(t), t∈[-1,1] über die Mesh-Ausdehnung in u. Parabel (1-t²)=weich; (1-t⁴)/Tangenten-Tuck=Tension/progressiver Rand.
    function bend(mesh, u, d, fn) {
        const pos = mesh.geometry.attributes.position;
        const U = u.toUpperCase(),
            D = d.toUpperCase();
        let lo = Infinity,
            hi = -Infinity;
        for (let i = 0; i < pos.count; i++) {
            const uu = pos["get" + U](i);
            if (uu < lo) lo = uu;
            if (uu > hi) hi = uu;
        }
        const c = (lo + hi) / 2,
            h = (hi - lo) / 2 || 1;
        for (let i = 0; i < pos.count; i++) {
            const t = (pos["get" + U](i) - c) / h;
            pos["set" + D](i, pos["get" + D](i) + fn(t));
        }
        if (mesh.geometry.computeVertexNormals) mesh.geometry.computeVertexNormals();
    }
    // ════════════════════════════════════════════════════════════════════
    // DAS BLECH IST EINE FLÄCHE (Auge des Schöpfers 5.12.: „die Hüften und der Bereich um die Räder sind nicht detailliert und
    // korrekt“ — das Muster des Gesichts ff5b4987): der untere Wagenkörper JEDER Gattung von heute ist EIN Netz über Landmarken
    // statt ~60 Kästen. Je Station x ein Schnitt (Superellipse): Schweller → Einzug → Schulter (der breiteste Punkt) → Krone
    // (Kotflügel bzw. Rand unter dem Glas) → Haube/Deck (bzw. die Wanne der Kabine). Der Radlauf ist aus der Fläche geschnitten:
    // je Station im Bogen endet der Schnitt unten am Kreis um den freien Reifen (Spalt `radlaufV`/`radlaufH`); ein Ring (Lippe,
    // dunkles Radhaus) schließt ihn. Grundriss, Seitenriss und Einzug sind Kurven durch Landmarken, und JEDE Landmarke kommt aus
    // dem Rezept (`blechRiss`: Achsen, Überhänge, Gürtel, Schweller, Heck, Haube, Stirn und Sturz an beiden Enden, Hüften, Taille,
    // Radlauf) — eine Gattung mit eigener Form trägt ein eigenes Feld, nie eine eigene Zeile. Die Teile auf der Fläche (Lampen,
    // Grill, Leuchten, Einlässe, Endrohre, Türblatt, Fugen) folgen ihr (`pflaster`); Fläche und Teile tragen `blechFest`:
    // taperBody formt sie nicht nach (sie IST die Form).
    // ════════════════════════════════════════════════════════════════════
    // monotone kubische Kurve durch Landmarken [x, y] (Fritsch–Carlson: kein Überschwingen zwischen den Marken)
    function kurve(pts) {
        const p = pts.slice().sort((a, b) => a[0] - b[0]),
            n = p.length,
            d = [],
            m = new Array(n).fill(0);
        for (let i = 0; i + 1 < n; i++) d.push((p[i + 1][1] - p[i][1]) / Math.max(1e-6, p[i + 1][0] - p[i][0]));
        m[0] = d[0];
        m[n - 1] = d[n - 2];
        for (let i = 1; i + 1 < n; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
        for (let i = 0; i + 1 < n; i++) {
            if (d[i] === 0) {
                m[i] = m[i + 1] = 0;
                continue;
            }
            const a = m[i] / d[i],
                b = m[i + 1] / d[i],
                s = a * a + b * b;
            if (s > 9) {
                const t = 3 / Math.sqrt(s);
                m[i] = t * a * d[i];
                m[i + 1] = t * b * d[i];
            }
        }
        return (x) => {
            if (x <= p[0][0]) return p[0][1];
            if (x >= p[n - 1][0]) return p[n - 1][1];
            let i = 0;
            while (x > p[i + 1][0]) i++;
            const h = p[i + 1][0] - p[i][0],
                t = (x - p[i][0]) / h,
                t2 = t * t,
                t3 = t2 * t;
            return (
                (2 * t3 - 3 * t2 + 1) * p[i][1] +
                (t3 - 2 * t2 + t) * h * m[i] +
                (-2 * t3 + 3 * t2) * p[i + 1][1] +
                (t3 - t2) * h * m[i + 1]
            );
        };
    }
    // die Marken nach Rang: eine Marke, die näher als 5 cm an einer früheren steht, fällt (kurze Wagen, gemischte Zeiten)
    function marken(pts) {
        const kept = [];
        for (const p of pts) if (Number.isFinite(p[0]) && Number.isFinite(p[1]) && kept.every((q) => Math.abs(q[0] - p[0]) > 0.05)) kept.push(p);
        return kurve(kept);
    }
    // (1 − s^n)^(1/n), am Rand (s = 1) genau 0: ohne die Schwelle machte ein letztes Bit von pow dort 1e-7 (Plattform-Probe v3)
    const superWurzel = (s, n) => {
        const a = 1 - Math.pow(s, n);
        return a > 1e-9 ? Math.pow(a, 1 / n) : 0;
    };
    const glatt = (a, b, x) => {
        const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
        return t * t * (3 - 2 * t);
    };
    const zahlOder = (v, d) => (Number.isFinite(v) ? v : d);
    // die Orte, an denen die Fläche das Glashaus trifft (Tür, Füße der Scheiben) — EINE Rechnung für den Bau (buildSkin) und
    // das Maß (blechMass). `schulterY`: die Hüllkurve des Radlaufs (sein Scheitel mit dem Weg der Fahrphysik, „Bogen ist Master“)
    function blechOrte(S, P) {
        const rFrei = reifenGestalt(P).rFrei,
            archHalf = rFrei * 1.18;
        const schulterY = (xx) => {
            let y = S.yBelt;
            for (const ax of [S.fAx, S.rAx]) {
                const d = Math.abs(xx - ax);
                if (d < archHalf) {
                    const top = Math.max(S.yBelt + 0.015, P.radR + rFrei + wheelClearance(P, ax, ax === S.fAx).gap);
                    y = Math.max(y, S.yBelt + (top - S.yBelt) * (1 - Math.pow(d / archHalf, 2)));
                }
            }
            return y;
        };
        return {
            rFrei,
            archHalf,
            schulterY,
            dFx: Math.min(S.cowlX - 0.02, S.fAx - archHalf - 0.04), // Türvorderkante: nie in der Radaussparung
            dBx: P.bSaeule != null ? P.bSaeule : P.kabineMitte, // `bSaeule`: die B-Säule hat ihren eigenen Ort
            footF: schulterY(S.cowlX),
            footR: schulterY(S.backX),
        };
    }
    // DAS GLASHAUS ALS RISS (gestalt4, OMEN 5.12.: „das Glashaus als EINE Fläche wie das Blech“): die Kabine über dem Gürtel als
    // Funktionen von x — ihre Breite `glasBreite` (m, halb, am Fuß der Scheiben; ohne Feld 5 cm innen vom Blech: die Schulter
    // steht vor dem Glas), im Grundriss `kabineEinzug` (die Kabine zieht zum Heck ein, von oben ein Tropfen; 0,06), im Schnitt das
    // Tumblehome; im Seitenriss oben Windschutz, Dach (`roofArc`) und Heckscheibe, gerundet ineinander, und die Oberkante der
    // Seite (die Linie der Fenster) um die Wölbung des Dachs darunter. Blech (Rand der Fläche), Haut und Gerippe lesen dasselbe.
    function kabineHalb(S, P) {
        return P.glasBreite > 0 ? Math.min(P.glasBreite, S.bw - 0.015) : S.bw - 0.05;
    }
    function glasRiss(S, P, O) {
        const { cowlX, backX, roofF, roofR, yBelt, yRoof, bw } = S,
            klemm = (v, a, b) => Math.min(b, Math.max(a, v)),
            smin = (a, b, r) => (a + b - Math.sqrt((a - b) * (a - b) + r * r)) / 2,
            kab = kabineHalb(S, P),
            tb = P.tumblehome || 0,
            kE = zahlOder(P.kabineEinzug, 0.06),
            dB = O.dBx;
        const zy = (y) => {
            const f = klemm((y - yBelt) / Math.max(0.02, yRoof - yBelt), 0, 1);
            return 1 - (tb / bw) * f * f;
        };
        const plan = (x) => {
            const u = klemm((dB - x) / Math.max(0.1, dB - backX), 0, 1),
                w = klemm((x - dB) / Math.max(0.1, cowlX - dB), 0, 1);
            return 1 - kE * u * u - 0.03 * w * w;
        };
        const z = (x, y) => kab * plan(x) * zy(y);
        const fussF = O.footF + 0.012,
            fussR = O.footR + 0.012,
            arc = P.roofArc != null ? P.roofArc : 0.022,
            rM = (roofF + roofR) / 2,
            rH = Math.max(0.05, (roofF - roofR) / 2);
        const dach = (x) => yRoof + arc * (1 - Math.pow(Math.min(1, Math.abs(x - rM) / rH), 4));
        const scheibe = (x) => fussF + ((yRoof - fussF) * (cowlX - x)) / Math.max(0.05, cowlX - roofF);
        const heck = (x) => fussR + ((yRoof - fussR) * (x - backX)) / Math.max(0.05, roofR - backX);
        // die Mitte oben (Seitenriss) und die Wölbung quer: am Fuß der Scheiben 2,5 cm, auf dem Dach ≈ 8,5 % der halben Breite
        const oben = (x) => smin(smin(dach(x), scheibe(x), 0.04), heck(x), 0.04);
        // (die KULTUR-Achsen Kante ↔ Fläche × Spannung: die Kante wölbt flacher, die Spannung voller)
        const cMul = (1 - zahlOder(P.cEdge, 0.3) * 0.4) * (0.82 + zahlOder(P.cTension, 0.5) * 0.4),
            cR = Math.min(0.065, z(rM, yRoof) * 0.085) * cMul,
            c0 = 0.025;
        const wolbe = (x) =>
            x > roofF
                ? c0 + (cR - c0) * klemm((cowlX - x) / Math.max(0.05, cowlX - roofF), 0, 1)
                : x < roofR
                  ? c0 + (cR - c0) * klemm((x - backX) / Math.max(0.05, roofR - backX), 0, 1)
                  : cR;
        // die Oberkante der Seite über ihrem Fuß yu (am Fuß der Scheiben fällt sie auf ihn: dort endet das Seitenglas spitz)
        const seite = (x, yu) => Math.max(yu, oben(x) - wolbe(x));
        return { kab, z, zy, plan, oben, wolbe, seite, gB: yBelt + 0.02, fussF, fussR };
    }
    // DER RISS: die Landmarken des Wagens als Funktionen von x, der Schnitt je Station (halb, z ≥ 0). Die Felder des Rezepts
    // (m über der Straße, wo nicht anders genannt; ohne Feld gilt der Grund in Klammern):
    //   Grundriss  `coke` (Nase und Heck schmal, Taille an der Tür), `haunch` / `haunchH` (die Hüfte über Vorder-/Hinterachse),
    //              `bugPfeil` / `heckPfeil` (wie weit die Ecke der Schürze hinter der Nase bzw. vor dem Heck steht; 0,1 / 0,2)
    //   Schnitt    `taille` (der Einzug unter der Schulter), `flanke` (Exponent der Flanke; 2,2 rund, 4 senkrecht),
    //              `schulterRund` (Exponent der Krone; 2,6), `schulter` (die Schulter m unter dem Gürtel; 0,04),
    //              `schulterKante` (rad: die Krone steigt schräg aus der Schulter — eine harte Kante; 0 = rund),
    //              `schulterFallH` (so weit fällt die Schulter von der Tür zum Heck; 0), `kroneIn` (Anteil der Breite, um den die
    //              Krone innen von der Schulter liegt; 0,12), `kotfluegel` (die Kotflügel über der Haube; 0,02),
    //              `kotfluegelH` (die Hüfte hinten über dem Deck, am höchsten über dem Hinterrad; 0)
    //   vorn       `haube` (die Haubenkante; Gürtel − 0,12), `haubeBogen` (< 1 fällt die Haube gleich hinter der Scheibe, > 1 erst
    //              vor der Kante; 1), `bugStirn` / `bugSturz` (Oberkante des Stoßfängers, darüber die Neigung m je m), `bugRund`
    //              (Radius der Haubenkante; 0,03 — 0 hart)
    //   hinten     `heck` (steil: das Deck ist der Fuß der Heckscheibe; stufe/fliess: `deck` m über dem Gürtel; 0), `heckStirn` /
    //              `heckSturz`, `heckRund` (Radius der Abrisskante; 0,02 — 0 hart), `heckHub` (so weit hebt sich die Unterkante
    //              am Heck über den Schweller; 0,12)
    function blechRiss(S, P, o) {
        const { fAx, rAx, noseX, tailX, cowlX, backX, ySill, yBelt, bw } = S;
        const zahl = zahlOder,
            klemm = (v, a, b) => Math.min(b, Math.max(a, v)),
            LF = noseX - fAx,
            LH = rAx - tailX,
            xF = (u) => fAx + u * LF,
            xR = (u) => rAx - u * LH,
            yb = (d) => yBelt - d,
            cwK = bw - 0.015,
            gB = yBelt + 0.02,
            xMid = (cowlX + backX) / 2,
            smax = (a, b, r) => (a + b + Math.sqrt((a - b) * (a - b) + r * r)) / 2,
            smin = (a, b, r) => (a + b - Math.sqrt((a - b) * (a - b) + r * r)) / 2;
        // der Radlauf: Kreis um den freien Reifen, Spalt am Scheitel aus dem Rezept
        const lauf = [
            { ax: fAx, Ra: o.rFrei + zahl(P.radlaufV, 0.025), vorn: true },
            { ax: rAx, Ra: o.rFrei + zahl(P.radlaufH, 0.025), vorn: false },
        ];
        // DER GRUNDRISS (Anteil von bw): die Marken nach Rang — Enden und Achsen zuerst
        // `blechBreite` (m, halb): der Grund des Grundrisses, wo die Spur ihn nicht trägt (992: Karosserie 1,852 m bei Spur 1,557 —
        // die Hüften stehen um die Räder, nicht um die Spur + 0,13); ohne Feld bw
        const bB = P.blechBreite > 0 ? P.blechBreite : bw,
            coke = Math.max(0, P.coke || 0),
            fV = 1.3 * zahl(P.haunch, 0),
            fH = 1.07 * zahl(P.haunchH, zahl(P.haunch, 0)),
            tuerMitte = (o.dBx + o.dFx) / 2;
        const plan = marken(
            [
                [noseX, 1 - 0.67 * coke],
                [tailX, 1 - 0.44 * coke],
                [fAx, 1 + fV],
                [rAx, 1 + fH],
                [tuerMitte, 1 - 0.39 * coke],
                [xF(0.8), 1 - 0.39 * coke],
                [xF(0.5), 1 + 0.3 * fV - 0.08 * coke],
                [xR(0.35), 1 + 0.8 * fH],
                [xR(0.7), 1 + 0.55 * fH - 0.25 * coke],
                [rAx + 0.45, 1 + 0.4 * fH],
                [o.dBx, 1 - 0.22 * coke],
                [cowlX, 1 + 0.9 * fV],
                [cowlX - 0.15, 1 + 0.1 * fV],
            ].map(([x, f]) => [x, f * bB])
        );
        // die Enden runden im Grundriss (Superellipse über den Pfeil der Schürze): die Ecke weicht zurück, die Mitte bleibt
        const rPF = Math.max(0.12, zahl(P.bugPfeil, 0.1) + 0.06),
            rPH = Math.max(0.12, zahl(P.heckPfeil, 0.2) + 0.06),
            nE = 2.4;
        const ende = (x) => {
            const sF = (x - (noseX - rPF)) / rPF,
                sH = (tailX + rPH - x) / rPH,
                s = Math.min(1, Math.max(0, sF, sH));
            return s > 0 ? superWurzel(s, nE) : 1;
        };
        // das Glashaus (wie es ist): die Unterkante der Scheiben auf dem Gürtel, z = cwK · Schnitt — der Rand der Fläche liegt darunter
        // (geschlossen: der Riss des Glashauses `glasRiss` — die Scheibe steht innen von der Schulter; die offene Haut wie bisher)
        const GR = P.haut === "offen" ? null : glasRiss(S, P, o);
        const zG = (x) => (GR ? GR.z(x, gB) : cwK * crossSection(gB, x, S, P));
        // (hinten an der Klappe `steil` endet der Rand am Fuß der Heckscheibe: über 0,12 m hielt er die Seiten auf dem Gürtel, während
        // die Mitte mit der Klappe fiel — von hinten eine V-Falte in der Klappe, gestalt4)
        const wlH = P.heck === "steil" ? 0.02 : 0.12;
        const wRim = (x) => (x > cowlX ? 1 - glatt(cowlX + 0.005, cowlX + 0.12, x) : glatt(backX - wlH, backX - 0.005, x));
        const wTub = (x) => (x > xMid ? 1 - glatt(cowlX - 0.12, cowlX - 0.02, x) : glatt(backX + 0.03, backX + 0.14, x));
        const Wsh = (x) => ende(x) * smax(plan(x), (zG(x) + 0.035) * wRim(x), 0.03);
        // DER SEITENRISS vorn: die Haube fällt vom Fuß der Scheibe zur Haubenkante, darunter die Stirn mit `bugSturz` bis zum
        // Stoßfänger; `bugRund` rundet die Kante zwischen beiden
        const bS = klemm(zahl(P.bugStirn, ySill + 0.3), ySill + 0.08, yBelt - 0.06),
            hK = klemm(zahl(P.haube, yb(0.12)), bS + 0.02, o.footF),
            sV = Math.max(0, zahl(P.bugSturz, 0)),
            xHK = Math.max((cowlX + noseX) / 2, noseX - (hK - bS) * sV),
            fussF = o.footF + 0.012,
            hp = zahl(P.haubeBogen, 1),
            rF = Math.max(0, zahl(P.bugRund, 0.03));
        // der Lauf der Haube u → [0, 1]: u^p (p ≥ 1, fällt erst vor der Kante) bzw. 1 − (1 − u)^(1/p) (p < 1, fällt gleich hinter dem
        // Fuß — mit endlicher Neigung: kein Knick an der Scheibe)
        const haube = (x) => {
            const u = klemm((x - cowlX) / Math.max(0.05, xHK - cowlX), 0, 1);
            return fussF + (hK - fussF) * (hp >= 1 ? Math.pow(u, hp) : 1 - Math.pow(1 - u, 1 / hp));
        };
        const topF = (x) => (sV > 0 ? smin(haube(x), bS + (noseX - x) / sV, rF) : haube(x));
        // hinten: das Deck bis zur Abrisskante, darunter die Heckwand mit `heckSturz` bis zum Stoßfänger; `heckRund` rundet sie
        const steil = P.heck === "steil",
            fussR = o.footR + 0.012,
            yD = steil ? fussR : Math.max(ySill + 0.2, yBelt + zahl(P.deck, 0)),
            hS = klemm(zahl(P.heckStirn, yD), ySill + 0.08, yD),
            // an der Klappe (`steil`) trifft die Wand den Fuß der Heckscheibe: lag ihre Linie vor ihm, stand unter der Scheibe eine
            // Stufe (Kompakt: 12 cm offen über der Klappe) — die Neigung ist höchstens die, die zwischen Scheibe und Heck Platz hat
            sH = Math.min(
                Math.max(0, zahl(P.heckSturz, 0)),
                steil ? Math.max(0, backX - 0.005 - tailX) / Math.max(0.01, yD - hS) : Infinity
            ),
            xKH = klemm(tailX + (yD - hS) * sH, tailX, steil ? backX - 0.005 : Math.max(tailX, backX - 0.05)),
            rH = Math.max(0, zahl(P.heckRund, 0.02));
        const deckR = (x) => fussR + (yD - fussR) * glatt(backX, xKH, x);
        const topR0 = (x) => (sH > 0 ? smin(deckR(x), hS + (x - tailX) / sH, rH) : deckR(x));
        // das Deck beginnt am Fuß der Heckscheibe: die Rundung der Abrisskante (`heckRund`) zog es dort hinab (GT: 5 cm unter dem
        // Fuß — von schräg hinten eine Mulde zwischen den Hüften); was ihr fehlt, trägt das Deck auf 0,2 m nach hinten aus
        const dR = fussR - topR0(backX);
        const topR = (x) => topR0(x) + dR * (1 - glatt(backX, backX - 0.2, x));
        // die Mitte oben: Haube vorn, Deck hinten, dazwischen die Kabine (dort trägt die Wanne)
        const mitte = (x) => (x >= cowlX ? topF(x) : x <= backX ? topR(x) : fussR + ((fussF - fussR) * (x - backX)) / (cowlX - backX));
        // die Krone: über der Haube die Kotflügel (`kotfluegel`, am höchsten über dem Vorderrad), hinten knapp über dem Deck
        const K = zahl(P.kotfluegel, 0.02),
            buckel = marken([
                [noseX, 0.2],
                [cowlX, 0.35],
                [fAx, 0.9],
                [xF(0.5), 1],
                [xF(0.85), 0.55],
            ]);
        // hinten die Hüfte (`kotfluegelH`, m über dem Deck; 0): die Krone schwingt über dem Hinterrad hoch, zwischen den Hüften
        // bleibt das Deck tief (GT40: die Kotflügel hinten über der Motorhaube)
        const KH = zahl(P.kotfluegelH, 0),
            buckelH = marken([
                [tailX, 0.3],
                [xR(0.5), 0.8],
                [rAx, 1],
                [rAx + 0.4, 0.8],
                [backX, 0.35],
            ]);
        // die Hüfte steigt hinter der Tür an (null an ihrer Hinterkante, voll am Fuß der Heckscheibe)
        const huefte = (x) => (KH > 0 ? KH * buckelH(Math.min(x, backX)) * (x > backX ? 1 - glatt(backX, Math.max(backX + 0.1, o.dBx), x) : 1) : 0);
        const kroneRoh = (x) => (x >= cowlX ? topF(x) + K * buckel(x) : x <= backX ? topR(x) + 0.005 + huefte(x) : yb(-0.02));
        // die Schulter (der breiteste Punkt): `schulter` unter dem Gürtel, hinter der Tür um `schulterFallH` fallend, an den Enden
        // unter der Krone; über dem Radlauf steht sie immer 5 cm über seinem Scheitel (der Kotflügel wölbt sich über das Rad)
        const sch = zahl(P.schulter, 0.04),
            ds = Math.max(sch, 0.03),
            fallH = zahl(P.schulterFallH, 0);
        const huegel = (x) => {
            let y = -Infinity;
            for (const L of lauf) {
                const d = Math.abs(x - L.ax);
                y = Math.max(y, P.radR + (d < L.Ra ? Math.sqrt(L.Ra * L.Ra - d * d) : L.Ra - d));
            }
            return y;
        };
        const ySh = (x) => {
            const y0 = yBelt - sch - (x < o.dBx ? fallH * glatt(o.dBx, tailX, x) : 0) + 0 * huefte(x),
                y = Math.min(y0, kroneRoh(x) - ds - (x >= cowlX ? 0.6 * K * buckel(x) : 0));
            return smax(y, huegel(x) + 0.05, 0.05);
        };
        const krone = (x) => smax(kroneRoh(x), ySh(x) + 0.03, 0.03);
        // die Unterkante: der Schweller, vorn die Lippe, am Heck um `heckHub` gehoben
        const hub = zahl(P.heckHub, 0.12);
        const yLo = marken([
            [tailX, ySill + hub],
            [noseX, ySill + 0.03],
            [xR(0.45), ySill],
            [xF(0.5), ySill],
            [xF(0.85), ySill - 0.015],
            [xR(0.92), ySill + hub * 0.58],
            [xR(0.8), ySill + hub * 0.26],
            [xR(0.6), ySill + hub * 0.05],
        ]);
        // der Einzug unter der Schulter (Anteil von Wsh): an den Achsen kaum (die Hüfte umschließt das Rad), an der Tür `taille`,
        // am Heck `heckEinzug` (ohne Feld wie an der Nase: das Heck zieht unter der Hüfte ein wie an der C8, deren Stoßfänger
        // unter den Leuchten weit innen von den Hüften liegt)
        const tE = 0.05 + 0.4 * coke,
            tT = 0.7 * Math.max(0, P.taille || 0);
        const tuck = marken([
            [tailX, zahl(P.heckEinzug, tE)],
            [noseX, tE],
            [rAx, 0.012],
            [fAx, 0.012],
            [tuerMitte, tT],
            [o.dFx, 0.57 * tT],
            [rAx + 0.45, 0.43 * tT],
            [xR(0.6), 0.05],
            [xF(0.5), 0.05],
        ]);
        const kIn0 = zahl(P.kroneIn, 0.12);
        // die Wanne der Kabine (durch das Glas gesehen): tief bis hinter die letzte Sitzreihe, dahinter die Ablage
        const xSitz = (P.tueren || 2) >= 4 ? Math.max(backX + 0.58, rAx + 0.42) - 0.4 : cowlX - 0.72 - 0.6,
            xAbl = Math.max(backX + 0.05, xSitz - 0.3);
        const yIn = marken([
            [backX, yb(0.1)],
            [cowlX, ySill + 0.07],
            [xAbl, yb(0.12)],
            [Math.max(xSitz, xAbl + 0.06), ySill + 0.07],
        ]);
        // DIE LADEFLÄCHE (`ladeflaeche`, die Gattung Pickup): hinter der Kabine eine zweite Wanne, offen — vom Rand der Krone (die
        // Brüstung der Bordwand) innen `bordwand` m breit fast senkrecht hinab auf den Boden `ladeBoden` (m über der Straße); vorn
        // die Stirnwand (`stirnwand` m vor dem Fuß der Heckscheibe), hinten die Heckklappe (`klappe` m dick). Die Kanten stehen
        // als eigene Stationen der Fläche (`ladeX`), der Boden und die Innenseiten tragen den Stoff der Wanne (dunkel: die Beschichtung)
        const lade = P.ladeflaeche
            ? { x0: tailX + zahl(P.klappe, 0.1), x1: backX - zahl(P.stirnwand, 0.1), y: zahl(P.ladeBoden, ySill + 0.3), w: zahl(P.bordwand, 0.04) }
            : null;
        const wLade = (x) => glatt(lade.x0 - 0.03, lade.x0 + 0.01, x) * (1 - glatt(lade.x1 - 0.01, lade.x1 + 0.03, x));
        const nS = zahl(P.flanke, 2.2),
            eA = zahl(P.schulterRund, 2.6),
            th0 = klemm(zahl(P.schulterKante, 0), 0, 1.2),
            c0 = Math.pow(Math.cos(th0), 2 / eA),
            s0 = Math.pow(Math.sin(th0), 2 / eA);
        const seiteZ = (x, y, W, ysh, ylo, tk) => {
            const gg = Math.min(1, Math.max(0, (ysh - y) / Math.max(0.02, ysh - ylo)));
            return W - tk * W * (1 - superWurzel(gg, nS));
        };
        // die Krone vom Schulterpunkt (t = 0) zum Rand (t = 1): eine Superellipse; mit `schulterKante` beginnt sie in ihrem Lauf
        // (die Fläche steigt schräg aus der Schulter, ihr Punkt steht doppelt — die Kante bricht)
        const kroneZY = (t, W, ysh, Rz, Ry) => {
            const th = th0 + (Math.PI / 2 - th0) * t;
            return [
                Rz + ((W - Rz) * Math.pow(Math.cos(th), 2 / eA)) / c0,
                ysh + ((Ry - ysh) * (Math.pow(Math.sin(th), 2 / eA) - s0)) / (1 - s0),
            ];
        };
        // die Größen des Schnitts an der Station x
        const schnitt = (x) => {
            const W = Wsh(x),
                ysh = ySh(x),
                wr = wRim(x),
                wt = wTub(x),
                zg = zG(x),
                kIn = x > xMid ? kIn0 : 0.72 * kIn0,
                yM = mitte(x),
                yI = yIn(x);
            const q = {
                W,
                ysh,
                ylo: Math.min(yLo(x), ysh - 0.05),
                tk: tuck(x),
                Rz: (1 - wr) * W * (1 - kIn) + wr * Math.min(W - 0.012, zg - 0.004),
                Ry: (1 - wr) * krone(x) + wr * Math.max(yBelt + 0.026, ysh + 0.02),
                Iz: (1 - wt) * W * 0.55 + wt * (zg - 0.05),
                Iy: (1 - wt) * (yM - (x > xMid ? 0.012 : 0.008)) + wt * yI,
                Cy: (1 - wt) * yM + wt * yI,
            };
            // die Ladefläche: innen von der Brüstung die Bordwand hinab, die Mitte auf dem Boden
            const wl = lade ? wLade(x) : 0;
            if (wl > 0) {
                q.Iz += (q.Rz - lade.w - q.Iz) * wl;
                q.Iy += (lade.y - q.Iy) * wl;
                q.Cy += (lade.y - q.Cy) * wl;
            }
            return q;
        };
        // die Teilung (Detail-Gesetz `teil`): dicht an Schweller und Schulter (die Kanten), locker dazwischen
        const nB = teil(3, 1),
            nSd = teil(9, 4),
            nA = teil(6, 3),
            nBB = teil(4, 2),
            nC = teil(3, 2);
        // DER SCHNITT an der Station x (halb, von der Mitte unten über Schweller, Flanke, Schulter, Krone bis zur Mitte oben)
        const halb = (x, bogen) => {
            const q = schnitt(x),
                { W, ysh, ylo, tk } = q,
                zBot = W * (1 - tk),
                pts = [];
            let yE = -Infinity;
            if (bogen) {
                const dx = x - bogen.ax;
                yE = P.radR + Math.sqrt(Math.max(0, bogen.Ra * bogen.Ra - dx * dx));
            }
            const zE = seiteZ(x, yE, W, ysh, ylo, tk);
            const auf = (z, y) => (y < yE ? pts.push([zE, yE]) : pts.push([z, y]));
            for (let k = 0; k < nB; k++) auf(zBot * (1 - Math.pow(1 - k / nB, 2)), ylo);
            // die Kante des Schwellers ist hart: ihr Punkt steht doppelt (das Dreieck dazwischen hat keine Fläche, die Normale
            // der Flanke mittelt nicht mit der des Unterzugs)
            auf(zBot, ylo);
            for (let k = 0; k < nSd; k++) {
                const g = (1 - Math.cos((Math.PI * k) / nSd)) / 2,
                    y = ylo + (ysh - ylo) * g;
                auf(seiteZ(x, y, W, ysh, ylo, tk), y);
            }
            if (th0 > 0) auf(W, ysh); // die harte Schulter
            for (let k = 0; k < nA; k++) pts.push(kroneZY(k / nA, W, ysh, q.Rz, q.Ry));
            for (let k = 0; k < nBB; k++) {
                const s = k / nBB;
                pts.push([q.Rz + (q.Iz - q.Rz) * s, q.Ry + ((q.Iy - q.Ry) * (1 - Math.cos(Math.PI * s))) / 2]);
            }
            for (let k = 0; k <= nC; k++) {
                const s = k / nC;
                pts.push([q.Iz * (1 - s), q.Iy + ((q.Cy - q.Iy) * (1 - Math.cos(Math.PI * s))) / 2]);
            }
            return pts;
        };
        // die Breite der Fläche auf der Höhe y an der Station x (geschlossen: Flanke bzw. Krone), −1 außerhalb; der Schnitt auf dem
        // Raster 0,5 mm gemerkt (die Suche nach der Stirn fragt dieselben Stationen viele Male)
        const merk = new Map();
        const zAn = (x, y) => {
            const k = Math.round(x * 2000);
            let q = merk.get(k);
            if (!q) merk.set(k, (q = schnitt(k / 2000)));
            if (y < q.ylo || y > q.Ry) return -1;
            if (y <= q.ysh) return seiteZ(x, y, q.W, q.ysh, q.ylo, q.tk);
            const s = s0 + ((y - q.ysh) / Math.max(1e-6, q.Ry - q.ysh)) * (1 - s0),
                th = Math.asin(Math.min(1, Math.pow(s, eA / 2)));
            return q.Rz + ((q.W - q.Rz) * Math.pow(Math.cos(th), 2 / eA)) / c0;
        };
        // die Stirn an Nase (vorn) bzw. Heck: das x der Fläche über (y, z), und ihre Normale
        const xAn = (y, z, vorn) => {
            let a = vorn ? xF(0.2) : xR(0.2),
                b = vorn ? noseX + 0.01 : tailX - 0.01;
            for (let i = 0; i < 20; i++) {
                const m = (a + b) / 2;
                if (zAn(m, y) >= Math.abs(z)) a = m;
                else b = m;
            }
            return (a + b) / 2;
        };
        const stirn = (y, z, vorn) => {
            const e = 0.01,
                x = xAn(y, z, vorn),
                dy = (xAn(y + e, z, vorn) - xAn(y - e, z, vorn)) / (2 * e),
                dz = (xAn(y, z + e, vorn) - xAn(y, z - e, vorn)) / (2 * e),
                s = vorn ? 1 : -1,
                n = new THREE.Vector3(s, -s * dy, -s * dz).normalize();
            return { p: new THREE.Vector3(x, y, z), n };
        };
        // die Breite der Stirn auf der Höhe y (dort, wo die Rundung der Ecke beginnt)
        const stirnBreite = (y, vorn) => Math.max(0.05, zAn(vorn ? noseX - rPF : tailX + rPH, y));
        // ein Punkt der Krone (Türblatt): t ∈ [0, 1] von der Schulter zum Rand
        const kronePunkt = (x, t) => {
            const q = schnitt(x);
            return kroneZY(t, q.W, q.ysh, q.Rz, q.Ry);
        };
        // ein Punkt der Mitte oben (die Fugen von Haube und Deckel): s ∈ [0, 1] vom Rand der Krone über die Wanne, (1, 2] zur Mitte
        const obenPunkt = (x, s) => {
            const q = schnitt(x);
            if (s <= 1) return [q.Rz + (q.Iz - q.Rz) * s, q.Ry + ((q.Iy - q.Ry) * (1 - Math.cos(Math.PI * s))) / 2];
            const u = Math.min(1, s - 1);
            return [q.Iz * (1 - u), q.Iy + ((q.Cy - q.Iy) * (1 - Math.cos(Math.PI * u))) / 2];
        };
        // der Rand der Fläche an der Kabine [z, y] (dort steht der Fuß des Glashauses)
        const rand = (x) => {
            const q = schnitt(x);
            return [q.Rz, q.Ry];
        };
        return {
            halb,
            rand,
            GR,
            zAn,
            xAn,
            stirn,
            stirnBreite,
            kronePunkt,
            obenPunkt,
            lauf,
            Wsh,
            ySh,
            yLo,
            tuck,
            krone,
            mitte,
            zG,
            seiteZ,
            xF,
            xR,
            nB,
            nSd,
            nA,
            nBB,
            nC,
            wanne: lade ? (x) => Math.max(wTub(x), wLade(x)) : wTub,
            // die Ladefläche (Pickup): ihr Maß und die Stationen ihrer Kanten (Heckklappe innen, Stirnwand)
            lade,
            ladeX: lade ? [lade.x0 - 0.03, lade.x0 - 0.01, lade.x0 + 0.01, lade.x1 - 0.01, lade.x1 + 0.01, lade.x1 + 0.03] : null,
            kante: th0 > 0,
            // die Kanten quer (Haubenkante, Abrisskante): ihr Ort, die Höhen der Stirn, und ob sie hart brechen
            xHK,
            xKH,
            bS,
            hK,
            hS,
            yD,
            hartV: sV > 0 && rF < 0.005,
            hartH: sH > 0 && rH < 0.005,
        };
    }
    // DAS MASS DER FLÄCHE (exportDrive.huelle, gattungBand): Breite und Länge, wie die Fläche sie zeichnet — aus dem Riss gelesen,
    // ohne ein Netz zu bauen (vorher nannte die Hülle die Station bw = Spur/2 + 0,13; die Hüfte des GT steht 7,5 % darüber)
    function blechMass(P) {
        const S = scal(hardpoints(P), P),
            R = blechRiss(S, P, blechOrte(S, P));
        let bw = 0;
        for (let i = 0; i <= 240; i++) bw = Math.max(bw, R.Wsh(S.tailX + ((S.noseX - S.tailX) * i) / 240));
        return { bw, L: S.noseX - S.tailX, noseX: S.noseX, tailX: S.tailX };
    }
    // die Fläche aus Reihen von Punkten (je Reihe gleich viele), je Dreieck zur Seite `zu(p)` gewandt (Ringe, Fugen, Pflaster)
    function bahnen(rows, m, zu) {
        const pos = [],
            idx = [],
            n = rows[0].length,
            u = new THREE.Vector3(),
            w = new THREE.Vector3(),
            c = new THREE.Vector3(),
            pa = new THREE.Vector3(),
            pb = new THREE.Vector3(),
            pd = new THREE.Vector3();
        for (const r of rows) for (const p of r) pos.push(p[0], p[1], p[2]);
        const tri = (a, b, d) => {
            pa.fromArray(pos, a * 3);
            pb.fromArray(pos, b * 3);
            pd.fromArray(pos, d * 3);
            c.crossVectors(u.subVectors(pb, pa), w.subVectors(pd, pa));
            if (c.lengthSq() < 1e-14) return;
            const r = zu(pa.add(pb).add(pd).multiplyScalar(1 / 3));
            if (c.dot(r) >= 0) idx.push(a, b, d);
            else idx.push(a, d, b);
        };
        for (let k = 0; k + 1 < rows.length; k++)
            for (let i = 0; i + 1 < n; i++) {
                const a = k * n + i,
                    b = (k + 1) * n + i;
                tri(a, a + 1, b);
                tri(b, a + 1, b + 1);
            }
        return netz(pos, idx, m);
    }
    function streifen(A, B, m, zu) {
        return bahnen([A, B], m, zu);
    }
    // DAS PFLASTER (Lampe, Leuchte, Grill, Einlass): ein Teil, das der Fläche folgt — eine Superellipse (Halbachsen hw quer, hh
    // hoch, Exponent n; groß = Rechteck) um (yc, zc) auf der Stirn (vorn) bzw. dem Heck, `ab` vor der Fläche, in Ringen so dicht,
    // dass keine Sehne unter die Fläche taucht. → { m: das Netz, rand(t, ab): ein Punkt seines Rands (t ∈ [0, 1), ab +z gegen
    // den Uhrzeigersinn von vorn), n: die Normale der Mitte }; `dreh` neigt die Form in ihrer Ebene (rad, + hebt die Seite +z);
    // `keil` macht sie zum Trapez (die Breite oben × (1 + keil), unten × (1 − keil); − = unten breiter)
    function pflaster(R, vorn, yc, zc, hw, hh, n, ab, mat, dreh, keil) {
        // (ein großes Pflaster trägt mehr Ringe: über 0,24 m halber Breite tauchte die Sehne der zwei Ringe in die gewölbte Stirn — der
        // Grill des Lichtbands lag fleckig unter dem Lack)
        const nr = Math.max(teil(2, 1), Math.ceil(Math.max(hw, hh) / 0.12) * teil(2, 1)),
            // (ein langes, schmales Pflaster — das Lichtband — trägt mehr Punkte im Umlauf: seine Längsseiten folgen sonst der Rundung
            // der Ecke nicht)
            nt = teil(20, 10) * Math.max(1, Math.ceil(Math.max(hw, hh) / Math.max(1e-3, Math.min(hw, hh)) / 6)),
            e = 2 / Math.max(0.5, n);
        const form = (t, f) => {
            const a = 2 * Math.PI * t,
                c = Math.cos(a),
                s = Math.sin(a);
            const dy = f * hh * Math.sign(s) * Math.pow(Math.abs(s), e),
                dz = f * hw * Math.sign(c) * Math.pow(Math.abs(c), e) * (1 + (keil || 0) * Math.sign(s) * Math.pow(Math.abs(s), e)),
                cd = Math.cos(dreh || 0),
                sn = Math.sin(dreh || 0);
            return [yc + dy * cd + dz * sn, zc + dz * cd - dy * sn];
        };
        const nM = R.stirn(yc, zc, vorn).n;
        const auf = (t, f) => {
            const [y, z] = form(t, f);
            return new THREE.Vector3(R.xAn(y, z, vorn), y, z);
        };
        const roh = [];
        for (let i = 0; i <= nr; i++) {
            const row = [];
            for (let j = 0; j < nt; j++) row.push(i ? auf(j / nt, i / nr) : auf(0, 0));
            roh.push(row);
        }
        const t1 = new THREE.Vector3(),
            t2 = new THREE.Vector3();
        const normale = (i, j) => {
            if (!i) return nM;
            t1.subVectors(roh[i][(j + 1) % nt], roh[i][(j + nt - 1) % nt]);
            t2.subVectors(roh[Math.min(nr, i + 1)][j], roh[i - 1][j]);
            const q = new THREE.Vector3().crossVectors(t1, t2);
            if (q.lengthSq() < 1e-12) return nM;
            q.normalize();
            return q.dot(nM) < 0 ? q.negate() : q;
        };
        const rows = roh.map((row, i) => {
            const r = row.map((p, j) => p.clone().addScaledVector(normale(i, j), ab).toArray());
            r.push(r[0]);
            return r;
        });
        const m = bahnen(rows, mat, () => nM);
        const rand = (t, ab2) => {
            const p = auf(t, 1),
                a = auf(t + 0.01, 1),
                b = auf(t - 0.01, 1),
                c = auf(t, 0.9),
                q = new THREE.Vector3().crossVectors(new THREE.Vector3().subVectors(a, b), new THREE.Vector3().subVectors(p, c));
            if (q.lengthSq() < 1e-12) q.copy(nM);
            q.normalize();
            if (q.dot(nM) < 0) q.negate();
            return p.addScaledVector(q, ab2).toArray();
        };
        return { m, rand, n: nM };
    }
    // ein Strich auf dem Rand eines Pflasters (Tagfahrlicht, Rahmen, Leiste): von t0 bis t1 im Umlauf, b breit, d dick
    function randStrich(pf, t0, t1, ab, b, d, mat) {
        const nP = Math.max(3, Math.round(Math.abs(t1 - t0) * teil(40, 16))),
            pts = [];
        for (let i = 0; i <= nP; i++) pts.push(pf.rand(t0 + ((t1 - t0) * i) / nP, ab));
        return strang(pts, pf.n.toArray(), d, b, mat);
    }
    // DIE FLÄCHE und ihre Teile (eine Gruppe, im Rahmen des Wagens)
    function blechFlaeche(S, P, M, bodyMat, R) {
        const g = new THREE.Group();
        g.name = "blechFlaeche";
        const { noseX, tailX, yBelt, ySill, hz, bw } = S;
        // die Stationen: gleichmäßig mit Dichte an den Enden, im Radlauf auf dem Kreis (Ringe), an seinen Rändern doppelt; an den
        // Kanten quer (Haubenkante, Abrisskante) dicht, die harte Kante doppelt
        const N0 = teil(50, 20),
            NA = teil(16, 7),
            st = [],
            imLauf = (x) => R.lauf.some((L) => Math.abs(x - L.ax) < L.Ra + 0.03);
        for (let i = 0; i <= N0; i++) {
            const s = i / N0,
                f = s - (0.85 / (2 * Math.PI)) * Math.sin(2 * Math.PI * s),
                x = tailX + (noseX - tailX) * f;
            if (imLauf(x)) continue;
            st.push({ x, b: null });
        }
        for (const [xk, hart] of [
            [R.xHK, R.hartV],
            [R.xKH, R.hartH],
        ]) {
            if (!(xk > tailX + 0.01 && xk < noseX - 0.01) || imLauf(xk)) continue;
            for (const d of [-0.035, 0.035]) if (xk + d > tailX && xk + d < noseX && !imLauf(xk + d)) st.push({ x: xk + d, b: null });
            st.push({ x: xk, b: null, k: 0 });
            if (hart) st.push({ x: xk, b: null, k: 1 });
        }
        for (const x of R.ladeX || []) if (x > tailX && x < noseX && !imLauf(x)) st.push({ x, b: null }); // die Kanten der Ladefläche
        for (const L of R.lauf) {
            st.push({ x: L.ax - L.Ra, b: null, k: 0 });
            for (let k = NA; k >= 0; k--) st.push({ x: L.ax + L.Ra * Math.cos((Math.PI * k) / NA), b: L, k: 1 + NA - k });
            st.push({ x: L.ax + L.Ra, b: null, k: NA + 2 });
        }
        st.sort((a, b) => a.x - b.x || (a.k || 0) - (b.k || 0));
        // das Netz: je Station der volle Schnitt (links unten → Mitte oben → rechts unten)
        const pos = [],
            idx = [];
        let nv = 0;
        for (const s of st) {
            const h = R.halb(s.x, s.b),
                row = [];
            for (let j = 0; j < h.length - 1; j++) row.push([s.x, h[j][1], -h[j][0]]);
            for (let j = h.length - 1; j >= 0; j--) row.push([s.x, h[j][1], h[j][0]]);
            nv = row.length;
            for (const p of row) pos.push(...p);
        }
        // DIE WANNE DER KABINE dunkel (gestalt4-Rest, OMEN 5.12.): die Mitte des Schnitts vom Rand der Krone über die Wanne
        // (die letzten nBB + nC + 1 Punkte je Hälfte), wo die Station in der Kabine liegt (`wanne` > ½) — das Innere scheint so
        // nicht mehr als Lack durch das Glas; Haube und Deck bleiben Lack
        const kT = (nv + 1) / 2 - 1 - R.nBB - R.nC,
            kE = nv - 1 - kT,
            innen = [];
        for (let i = 0; i + 1 < st.length; i++) {
            const tief = Math.max(R.wanne(st[i].x), R.wanne(st[i + 1].x)) > 0.5;
            for (let j = 0; j + 1 < nv; j++) {
                const a = i * nv + j,
                    b = a + 1,
                    c = a + nv,
                    d = c + 1;
                (tief && j >= kT && j < kE ? innen : idx).push(a, b, c, b, d, c);
            }
        }
        // die Normalen aus der ganzen Fläche (die Grenze von Lack und Wanne zeigt keine Kante), dann je Stoff sein Teil
        const voll = netz(pos, idx.concat(innen), bodyMat);
        g.add(voll);
        if (innen.length) {
            const geo = voll.geometry.clone();
            geo.setIndex(innen);
            voll.geometry.setIndex(idx);
            const w = new THREE.Mesh(geo, M.liner);
            w.castShadow = w.receiveShadow = true;
            g.add(w);
        }
        // DER RADLAUF-RING: die Lippe (nach innen gerollt; `radlaufLippe: "dunkel"` — Kunststoff, mit einem Kranz auf der Fläche)
        // und das Radhaus (dunkel) bis an die innere Wand, die den Blick in den Wagen schließt — je Rad und Seite ein Ring
        const dunkel = P.radlaufLippe === "dunkel";
        for (const L of R.lauf) {
            const WC = wheelClearance(P, L.ax, L.vorn),
                spalt = L.Ra - reifenGestalt(P).rFrei,
                Rl = Math.min(L.Ra + Math.max(0.02, WC.gap - spalt), R.ySh(L.ax) + 0.01 - P.radR),
                zIn = L.vorn ? hz - 0.32 : hz - 0.16,
                ylo = (x) => Math.min(R.yLo(x), R.ySh(x) - 0.05),
                weg = [];
            const nV = teil(3, 1);
            for (let k = 0; k <= nV; k++) weg.push([L.ax + L.Ra, ylo(L.ax + L.Ra) + ((P.radR - ylo(L.ax + L.Ra)) * k) / nV, 0]);
            for (let k = 1; k < NA; k++) {
                const a = (Math.PI * k) / NA;
                weg.push([L.ax + L.Ra * Math.cos(a), P.radR + L.Ra * Math.sin(a), a]);
            }
            for (let k = nV; k >= 0; k--) weg.push([L.ax - L.Ra, ylo(L.ax - L.Ra) + ((P.radR - ylo(L.ax - L.Ra)) * k) / nV, Math.PI]);
            const zAuf = (x, y) => {
                const ysh = R.ySh(x);
                return R.seiteZ(x, Math.min(y, ysh), R.Wsh(x), ysh, ylo(x), R.tuck(x));
            };
            for (const sd of [-1, 1]) {
                // gestalt4 (OMEN 5.12.: „die Radläufe bekommen eine Kante bzw. Lippe und einen dunklen Spalt zwischen Reifen und
                // Lauf“): die Lippe rollt nur 1,2 cm um die Kante (sie fängt das Licht als Linie), dahinter steht das Radhaus dunkel —
                // vorher lief der Lack 3,5 cm tief bis an die Wand, und von der Seite stand ein Ring Blech am Reifen
                const aus = [],
                    rolle = [],
                    lip = [],
                    tief = [],
                    kranz = [],
                    kranzAus = [];
                for (const [x, y, a] of weg) {
                    const z = zAuf(x, y),
                        oben = y > P.radR + 1e-6,
                        dxr = oben ? Math.cos(a) : Math.sign(x - L.ax),
                        dyr = oben ? Math.sin(a) : 0,
                        d = Rl - L.Ra;
                    aus.push([x, y, sd * z]);
                    rolle.push([x + dxr * 0.012, y + dyr * 0.012, sd * (z - 0.016)]);
                    lip.push([x + dxr * d, y + dyr * d, sd * (z - 0.035)]);
                    tief.push([x + dxr * d, y + dyr * d, sd * zIn]);
                    if (dunkel) {
                        const xa = x - dxr * 0.045,
                            ya = y - dyr * 0.045;
                        kranz.push([x, y, sd * (z + 0.006)]);
                        kranzAus.push([xa, ya, sd * (zAuf(xa, ya) + 0.004)]);
                    }
                }
                const zuRad = (p) => new THREE.Vector3(L.ax - p.x, P.radR - p.y, 0);
                g.add(streifen(aus, rolle, dunkel ? M.trim : bodyMat, zuRad));
                g.add(streifen(rolle, lip, M.liner, zuRad));
                g.add(streifen(lip, tief, M.liner, zuRad));
                const mitte = tief.map(() => [L.ax, P.radR, sd * zIn]);
                g.add(streifen(tief, mitte, M.liner, () => new THREE.Vector3(0, 0, sd)));
                if (dunkel) g.add(streifen(kranz, kranzAus, M.trim, () => new THREE.Vector3(0, 0, sd)));
            }
        }
        // ── die Teile auf der Fläche ──
        const setze = (teile, at, n) => {
            const q = new THREE.Group();
            for (const t of teile) q.add(t);
            q.position.copy(at);
            q.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), n);
            g.add(q);
            return q;
        };
        // die Form der Lampen und des Grills (Kultur `cLight` / `cGrille`) als Exponent der Superellipse des Pflasters
        const FORM = { l_rund: 2, l_oval: 2.2, l_hex: 3, l_upright: 6, l_single: 7, l_wide: 6, rect: 5, oval: 2, hex: 2.6, single: 3, wide: 7, upright: 8 };
        const formN = (k, d) => FORM[k] || d;
        const yLoN = R.yLo(noseX - 0.05);
        if (P.lampe === "kotfluegel") {
            // DIE LAMPE AUF DEM KOTFLÜGEL (992: die Lampe sitzt auf der Krone, 0,63 m hinter der Nase, Oberkante 0,81 m): ihr Glas
            // blickt nach vorn und oben, so geneigt wie der Kotflügel unter ihr
            // Das Glas ist ein OVAL in der Kuppe, kein Topf: ein Pflaster auf der Stirn des Kotflügels (die Fläche über der Haube,
            // von vorn gesehen), geneigt (`lampeNeig`, rad — die Außenseite fällt), darin der Ring des Tagfahrlichts.
            // GELESEN am 992 GT3 Touring (Seite, 545 px/m): das Glas 0,27 × 0,19 m, Mitte 0,70 m über der Straße
            const xl = R.xF(0.6),
                hwL = zahlOder(P.lampeB, 0.11),
                hhL = zahlOder(P.lampeH, 0.085),
                neig = zahlOder(P.lampeNeig, 0.2),
                zL = R.Wsh(xl) * 0.8,
                yL = Math.max(R.hK + hhL * 0.4, R.krone(xl) - hhL - 0.03);
            for (const sd of [-1, 1]) {
                const zc = sd * zL,
                    dr = -sd * neig;
                g.add(pflaster(R, true, yL, zc, hwL + 0.014, hhL + 0.012, 2.4, 0.0015, M.trim, dr).m);
                const lp = pflaster(R, true, yL, zc, hwL, hhL, 2.4, 0.003, M.housing, dr);
                g.add(lp.m);
                g.add(randStrich(lp, 0, 1, 0.006, 0.012, 0.005, M.drl));
                g.add(pflaster(R, true, yL, zc, hwL * 0.42, hhL * 0.5, 2, 0.005, M.lensW, dr).m);
            }
            // die Stirn trägt die Einlässe: der mittlere in der Form des Grills, zwei seitliche, darüber die Blinker
            const yG = yLoN + 0.11,
                zB = R.stirnBreite(yG, true);
            g.add(pflaster(R, true, yG, 0, 0.28 * zB, 0.065, formN(P.cGrille, 2), 0.004, M.grille).m);
            for (const sd of [-1, 1]) {
                g.add(pflaster(R, true, yG + 0.02, sd * 0.62 * zB, 0.12, 0.075, 2.2, 0.004, M.grille).m);
                g.add(pflaster(R, true, yG + 0.12, sd * 0.68 * zB, 0.06, 0.012, 6, 0.004, M.lensA).m);
            }
        } else {
            // DIE LAMPEN IN DER STIRN: unter der Haubenkante, auf der Neigung des Sturzes, von der Seite des Grills bis in die
            // Rundung der Ecke; der Rahmen dunkel, das Glas, das Tagfahrlicht nach der Signatur (`sig`) auf seinem Rand, der Blinker
            // DAS LICHTBAND (`lampe: "band"`, der GT der Gegenwart — Roma, Vantage, C8): ein schmales Band unter der Haubenkante, das
            // nach außen zur Kante des Kotflügels steigt (`lampeH` halb hoch, `lampeNeig` rad), ohne runden Projektor; der Grill
            // sitzt dann unten als breites Trapez (`grillB` der Breite der Stirn, `grillH` hoch, `grillKeil`), kein Einlass darunter
            const band = P.lampe === "band",
                neigB = band ? zahlOder(P.lampeNeig, 0.18) : 0;
            const lh = band
                    ? zahlOder(P.lampeH, 0.022)
                    : Math.max(0.03, Math.min(P.lightH || 0.055, (R.hK - R.bS) / 2 - 0.01)),
                yLc0 = Math.max(R.bS + lh * 0.6, R.hK - lh - 0.025),
                yGT = Math.min(yBelt - (P.grilleDrop != null ? P.grilleDrop : 0.18), R.hK - 0.035),
                gH = Math.min(zahlOder(P.grillH, 0.2), yGT - yLoN - 0.1) / 2,
                zB = Math.min(R.stirnBreite(yLc0 + lh + 0.012, true), R.stirnBreite(yLc0 - lh - 0.012, true)),
                gW = Math.min(bw * (P.grilleW || 0.33) * 0.75, 0.5 * R.stirnBreite(yGT - gH, true)),
                zI = band ? 0.45 * zB : Math.max(gW + 0.05, 0.42 * zB),
                zO = (band ? 0.92 : 0.9) * zB,
                hw = Math.max(0.05, (zO - zI) / 2),
                // (das Band steigt nach außen: seine Mitte liegt so tief, dass die äußere Ecke unter der Haubenkante bleibt)
                yLc = band ? yLc0 - hw * Math.sin(neigB) : yLc0,
                nL = band ? 6 : formN(P.cLight, 5);
            const sig = P.sig || "blade",
                STRICH = {
                    blade: [[0.12, 0.42]],
                    brow: [[0.03, 0.47]],
                    c: [[-0.22, 0.2]],
                    hook: [[-0.2, 0.38]],
                    split: [
                        [0.06, 0.18],
                        [0.3, 0.42],
                    ],
                };
            for (const sd of [-1, 1]) {
                const zc = sd * (zI + hw);
                // bündig in der Fläche: der Rahmen 1,5 mm, der dunkle Körper unter dem Glas 3 mm vor ihr; das Licht ist der
                // Projektor im Körper (außen) und der Strich auf seinem Rand — kein weißes Feld
                const dr = sd * neigB;
                g.add(pflaster(R, true, yLc, zc, hw + 0.014, lh + 0.012, nL, 0.0015, M.trim, dr).m);
                const lp = pflaster(R, true, yLc, zc, hw, lh, nL, 0.003, M.housing, dr);
                g.add(lp.m);
                const rP = Math.min(lh * 0.62, hw * 0.32);
                if (!band) g.add(pflaster(R, true, yLc + lh * 0.08, sd * (zI + hw * 1.45), rP, rP, 2, 0.005, M.lensW).m);
                // die Striche laufen von der äußeren Seite (t 0 bei +z) — links gespiegelt; das Band trägt den Strich über seine
                // ganze Oberkante
                for (const [a, b] of band ? [[0.03, 0.47]] : STRICH[sig] || STRICH.blade) {
                    const t0 = sd > 0 ? a : 0.5 - b,
                        t1 = sd > 0 ? b : 0.5 - a;
                    g.add(randStrich(lp, t0, t1, 0.006, 0.012, 0.005, M.drl));
                }
                if (!band) g.add(pflaster(R, true, yLc - lh * 0.5, sd * (zI + hw * 0.35), hw * 0.28, lh * 0.2, 6, 0.005, M.lensA).m);
            }
            // der Grill zwischen den Lampen (Form `cGrille`), sein Rahmen und die Stäbe; darunter der Einlass im Stoßfänger — am
            // Lichtband unten als breites Trapez
            const gHb = zahlOder(P.grillH, 0.17) / 2,
                yGb = yLoN + 0.06 + gHb,
                yGc = band ? yGb : yGT - gH,
                gWc = band ? zahlOder(P.grillB, 0.62) * R.stirnBreite(yGb, true) : gW,
                gHc = band ? gHb : gH,
                gr = pflaster(R, true, yGc, 0, gWc, gHc, band ? 8 : formN(P.cGrille, 5), 0.004, M.grille, 0, band ? zahlOder(P.grillKeil, -0.12) : 0); // prettier-ignore
            g.add(gr.m);
            g.add(randStrich(gr, 0, 1, 0.008, 0.016, 0.008, M.steel));
            const stab = !band && (P.cGrille === "upright" || P.cGrille === "single") ? "hoch" : "quer",
                nStab = stab === "hoch" ? 7 : 3,
                kG = band ? zahlOder(P.grillKeil, -0.12) : 0;
            for (let i = 1; i <= nStab; i++) {
                const f = -1 + (2 * i) / (nStab + 1),
                    pts = [];
                for (let k = 0; k <= 8; k++) {
                    const u = -0.92 + (1.84 * k) / 8,
                        y = stab === "hoch" ? yGc + u * gHc : yGc + f * gHc * 0.8,
                        z = stab === "hoch" ? f * gWc * 0.85 : u * gWc * (1 + kG * f * 0.8);
                    pts.push([R.xAn(y, z, true) + 0.008, y, z]);
                }
                g.add(strang(pts, gr.n.toArray(), 0.006, 0.01, M.steel));
            }
            const yI = Math.min(R.bS - 0.07, yLoN + 0.1),
                zI2 = R.stirnBreite(yI, true);
            if (!band && yI > yLoN + 0.04) g.add(pflaster(R, true, yI, 0, 0.42 * zI2, Math.min(0.055, (yI - yLoN) * 0.6), 6, 0.004, M.grille).m);
        }
        // die Lippe unter der Nase
        {
            const xS = R.xAn(yLoN + 0.01, 0, true);
            g.add(B(xS - 0.05, yLoN - 0.006, 0, 0.07, 0.007, R.Wsh(xS - 0.05) * 0.62, M.housing));
        }
        // DAS HECK: die Leuchten (`leuchte: "band"` quer über die Rundung unter der Abrisskante; sonst in den Ecken, `leuchteH`
        // halb hoch, über `leuchteB` der Breite bis in die Rundung), der Einsatz unten, die Endrohre
        let leuchteInnen = null; // die Innenkante der Eckleuchten: dort läuft die Fuge der Klappe
        if (P.leuchte === "band") {
            const yT = R.krone(R.xR(0.95)) - 0.02,
                band = [],
                nL = teil(14, 6),
                zMax = R.zAn(R.xR(0.6), yT) * 0.9;
            for (let i = 0; i <= nL; i++) {
                const z = -zMax + (2 * zMax * i) / nL;
                const a = R.stirn(yT, z, false);
                band.push(a.p.addScaledVector(a.n, 0.005).toArray());
            }
            g.add(strang(band, [0, 1, 0], 0.032, 0.012, M.lensR));
        } else {
            // die Leuchte ist ein EINSATZ in der Fläche: ganz unter der Schulter (darüber zieht die Krone ein — dort trug die Ecke
            // keine Fläche, und das Pflaster brach nach vorn: der Klumpen), ihre Breite die schmalste ihrer Höhe
            const lhR = zahlOder(P.leuchteH, 0.06),
                yOb = Math.min(R.yD - 0.02, R.ySh(R.xR(0.9)) - 0.004),
                yRc = yOb - lhR - 0.012,
                zB = Math.min(R.stirnBreite(yOb, false), R.stirnBreite(yRc - lhR - 0.012, false)),
                zO = 0.86 * zB,
                hwR = Math.max(0.04, (zahlOder(P.leuchteB, 0.35) * zB) / 2);
            // DAS SCHRÄGE BAND (`leuchteNeig`, rad; Koordinator 6.12., „bei der C8 ein schmales, schräges Band“): die Leuchte steigt
            // nach außen zur Kante des Kotflügels wie das Lichtband vorn (`lampe: "band"`), ohne den Blinker als eigenes Glas
            const neigR = zahlOder(P.leuchteNeig, 0),
                um = zahlOder(P.leuchteUm, 0);
            leuchteInnen = zO - 2 * hwR - 0.025;
            // UM DIE ECKE (`leuchteUm`, m in die Flanke; Koordinator 6.12. nach der C8 von hinten: „die Leuchte läuft um die Ecke
            // in die Flanke“): das Band als Strang über die Stirn bis an den Beginn der Rundung (z → Breite der Stirn) und von dort
            // `um` m nach vorn auf der Flanke, steigend wie auf der Stirn; darunter der Rahmen (Zierteil) um 6 mm größer
            if (um > 0)
                for (const sd of [-1, 1]) {
                    const zI = zO - 2 * hwR,
                        nS = teil(12, 6),
                        nF = teil(4, 2),
                        pts = [];
                    // (das äußere Ende auf `yRc`, nach innen fallend wie das gedrehte Pflaster: stieg es von innen an, lief es über
                    // die Abrisskante hinaus — Bild nach Kopf c2d2c51a; auf der Flanke läuft es waagrecht, und wo die Fläche dort endet
                    // (`zAn` < 0), endet es — ein Punkt mit z = −1 zog das Band quer durch den Wagen)
                    const zE = 0.995 * R.stirnBreite(yRc, false);
                    for (let i = 0; i <= nS; i++) {
                        const t = 1 - (1 - i / nS) * (1 - i / nS), // (zur Ecke dichter: dort dreht die Stirn)
                            z = zI + (zE - zI) * t,
                            y = yRc - (zE - z) * Math.tan(neigR),
                            a = R.stirn(y, sd * z, false);
                        pts.push(a.p.addScaledVector(a.n, 0.004).toArray());
                    }
                    const [x1, y1] = pts[pts.length - 1];
                    for (let i = 1; i <= nF; i++) {
                        const x = x1 + (um * i) / nF,
                            zA = R.zAn(x, y1);
                        if (!(zA > 0)) break;
                        pts.push([x, y1, sd * (zA + 0.004)]);
                    }
                    g.add(strang(pts, [0, 1, 0], 2 * lhR + 0.012, 0.008, M.trim));
                    g.add(strang(pts.map(([x, y, z]) => [x, y, z * 1.002]), [0, 1, 0], 2 * lhR, 0.012, M.lensR));
                }
            else
            for (const sd of [-1, 1]) {
                const zc = sd * (zO - hwR),
                    dr = sd * neigR,
                    yR = yRc - hwR * Math.sin(neigR);
                g.add(pflaster(R, false, yR, zc, hwR + 0.012, lhR + 0.01, 6, 0.0015, M.trim, dr).m);
                const lp = pflaster(R, false, yR, zc, hwR, lhR, 6, 0.003, M.lensR, dr);
                g.add(lp.m);
                if (!neigR) g.add(pflaster(R, false, yRc - lhR * 0.45, sd * (zO - hwR * 1.5), hwR * 0.3, lhR * 0.25, 6, 0.005, M.lensA).m);
            }
        }
        {
            const yU = R.yLo(tailX) + 0.02,
                zB = R.stirnBreite(yU + 0.05, false),
                // DER DIFFUSOR (`diffusor`, m hoch; Koordinator 6.12. nach der C8 von hinten: „unten sitzt ein dunkler Diffusor
                // statt der weißen Schürze“): das dunkle Feld über die Breite des Hecks, die Endrohre darin; ohne Feld der schmale Einsatz
                dif = zahlOder(P.diffusor, 0);
            // (seine Breite die schmalste seiner Höhe: unten zieht das Heck ein, und ein Punkt neben der Fläche fiele nach vorn)
            // (über 80 % der Breite, die Ecken fast rechtwinklig: über 92 % lief es in die Rundung der Ecke und sein Rand wellte sich)
            if (dif > 0) g.add(pflaster(R, false, yU - 0.01 + dif / 2, 0, 0.8 * Math.min(R.stirnBreite(yU - 0.01, false), R.stirnBreite(yU - 0.01 + dif, false)), dif / 2, 10, 0.004, M.grille).m);
            else g.add(pflaster(R, false, yU + 0.045, 0, 0.5 * zB, 0.04, 6, 0.004, M.grille).m);
            if (P.antrieb == null || P.antrieb === "motor")
                for (const zz of P.cGrille === "oval" ? [-0.32, -0.245, 0.245, 0.32] : [-0.28, 0.28]) {
                    const x = R.xAn(yU, zz, false);
                    g.add(C(x - 0.005, yU, zz, "x", 0.03, 0.09, M.steel));
                    g.add(C(x - 0.045, yU, zz, "x", 0.022, 0.012, M.housing));
                }
        }
        // DIE KIEME IN DER FLANKE (`flankeEinlass`: der Mittelmotor atmet vor dem Hinterrad — Koordinator 6.12., „bei der C8 ist sie
        // eine Klinge“): ein schräger Schlitz, der oben hinten an der Schulter vor dem Hinterrad beginnt und nach vorn-unten in die
        // Tür läuft (`kiemeLang` m lang, die Spitze auf `kiemeFuss` der Flanke). Vor ihm steht die Klinge im Lack: eine Rampe, die
        // von der Flanke (`kiemeRampe` m vor dem Schlitz) zur Vorderkante des Schlitzes aus dem Blech steigt (`kiemeTief` m oben,
        // zur Spitze null), dort fällt eine Wand im Lack nach hinten auf den Grund. Der Grund (dunkel) öffnet sich nach hinten in
        // die Flanke: er liegt an der Wand auf dem Blech und läuft an der Hinterkante des Schlitzes (`kiemeOffen` m breit oben, zur
        // Spitze null) in die Fläche aus. Wer von hinten schaut, sieht in die Öffnung; von vorn deckt sie die Klinge.
        // Bis hier (Kopf 4b96d4d0) lag die Mulde waagrecht unter einer Lippe an der Schulter, ihr offener Teil als dunkles Feld
        // auf dem Blech — „ein aufgeklebtes schwarzes Rechteck“.
        if (P.flankeEinlass) {
            const L = R.lauf[1],
                x0 = L.ax + L.Ra + 0.04,
                lang = zahlOder(P.kiemeLang, 1.0),
                offen = zahlOder(P.kiemeOffen, 0.16),
                tief = zahlOder(P.kiemeTief, 0.04),
                rampe = zahlOder(P.kiemeRampe, 0.22),
                fuss = zahlOder(P.kiemeFuss, 0.35),
                nU = teil(16, 6),
                nW = teil(5, 2);
            // u: 0 die Spitze (vorn unten in der Tür), 1 das obere Ende (hinten an der Schulter); die Vorderkante des Schlitzes bei xK(u)
            const xK = (u) => x0 + offen + (lang - offen) * (1 - u);
            const hoehe = (u) => {
                const x = xK(u),
                    ysh = R.ySh(x),
                    ylo = Math.min(R.yLo(x), ysh - 0.05),
                    yO = ysh - 0.05,
                    yS = ylo + (ysh - ylo) * fuss;
                return yS + (yO - yS) * Math.sin((u * Math.PI) / 2);
            };
            const auf = (x, y, sd, hub) => {
                const ysh = R.ySh(x),
                    ylo = Math.min(R.yLo(x), ysh - 0.05);
                return [x, y, sd * (R.seiteZ(x, y, R.Wsh(x), ysh, ylo, R.tuck(x)) + 0.004 + hub)];
            };
            const hubK = (u) => tief * Math.pow(u, 0.8);
            const breitK = (u) => offen * Math.pow(u, 0.7);
            for (const sd of [-1, 1]) {
                const aussen = () => new THREE.Vector3(0, 0, sd);
                // die Rampe (Lack): je Höhe von der Flanke vor dem Schlitz zur Vorderkante, dort um hubK erhoben
                const rampeRows = [],
                    grundRows = [];
                for (let j = 0; j <= nW; j++) {
                    const k = j / nW,
                        rr = [],
                        gr = [];
                    for (let i = 0; i <= nU; i++) {
                        const u = i / nU,
                            y = hoehe(u),
                            xv = xK(u);
                        rr.push(auf(xv + rampe * (1 - k), y, sd, hubK(u) * k * k));
                        gr.push(auf(xv - breitK(u) * k, y, sd, 0));
                    }
                    rampeRows.push(rr);
                    grundRows.push(gr);
                }
                g.add(bahnen(rampeRows, bodyMat, aussen));
                g.add(bahnen(grundRows, M.grille, aussen));
                // die Wand der Klinge (Lack, sieht nach hinten) von der erhobenen Vorderkante auf den Grund
                const A = [],
                    B2 = [];
                for (let i = 0; i <= nU; i++) {
                    const u = i / nU;
                    A.push(auf(xK(u), hoehe(u), sd, hubK(u)));
                    B2.push(auf(xK(u), hoehe(u), sd, 0));
                }
                g.add(streifen(A, B2, bodyMat, () => new THREE.Vector3(-1, 0, 0)));
                // der Deckel oben: die Klinge schließt am oberen Ende an die Fläche darüber (sieht nach oben)
                const D1 = [],
                    D2 = [];
                for (let j = 0; j <= nW; j++) {
                    const k = j / nW,
                        y = hoehe(1);
                    D1.push(auf(xK(1) + rampe * (1 - k), y, sd, hubK(1) * k * k));
                    D2.push(auf(xK(1) + rampe * (1 - k), y + 0.002, sd, 0));
                }
                g.add(streifen(D1, D2, bodyMat, () => new THREE.Vector3(0, 1, 0)));
                // die Hinterkante des Grunds als Fuge (dort läuft die Öffnung in die Flanke aus)
                const F = [];
                for (let i = 0; i <= nU; i++) {
                    const u = i / nU;
                    F.push(auf(xK(u) - breitK(u), hoehe(u), sd, 0.0015));
                }
                g.add(strang(F, [0, 0, 1], 0.002, 0.005, M.trim));
            }
        }
        // DIE FUGEN von Haube, Deckel und Klappe: feine dunkle Linien in der Fläche wie die der Tür (7 mm breit, 2 mm über ihr).
        // `obenWeg`: ein Weg über die Mitte oben (x, s — s der Lauf von der Krone zur Mitte, `obenPunkt`), `stirnWeg`: ein Weg über
        // Stirn bzw. Heck (y, z); die Ränder des Bands liegen beide auf der Fläche
        {
            const breit = 0.0035,
                hoch = 0.002,
                ds = 0.016;
            const oben = (x, s, sd) => {
                const [z, y] = R.obenPunkt(x, s);
                return [x, y + hoch, sd * z];
            };
            // längs: x von x0 nach x1 auf dem Lauf s (die Ränder s ± ds)
            const obenLaengs = (x0, x1, s, sd, n) => {
                const A = [],
                    B2 = [];
                for (let i = 0; i <= n; i++) {
                    const x = x0 + ((x1 - x0) * i) / n;
                    A.push(oben(x, s - ds, sd));
                    B2.push(oben(x, s + ds, sd));
                }
                g.add(streifen(A, B2, M.trim, () => new THREE.Vector3(0, 1, 0)));
            };
            // quer über die Mitte an der Station x: von s0 links über die Mitte bis s0 rechts (die Ränder x ± breit)
            const obenQuer = (x, s0, n) => {
                const A = [],
                    B2 = [];
                for (let i = 0; i <= 2 * n; i++) {
                    const sd = i < n ? -1 : 1,
                        s = i < n ? s0 + ((2 - s0) * i) / n : 2 - ((2 - s0) * (i - n)) / n;
                    A.push(oben(x - breit, s, sd));
                    B2.push(oben(x + breit, s, sd));
                }
                g.add(streifen(A, B2, M.trim, () => new THREE.Vector3(0, 1, 0)));
            };
            const stirnWeg = (pfad, vorn) => {
                const A = [],
                    B2 = [],
                    s = vorn ? 1 : -1;
                for (let i = 0; i < pfad.length; i++) {
                    const [y2, z2] = pfad[Math.min(pfad.length - 1, i + 1)],
                        [y1, z1] = pfad[Math.max(0, i - 1)],
                        l = Math.hypot(y2 - y1, z2 - z1) || 1,
                        qy = (-(z2 - z1) / l) * breit,
                        qz = ((y2 - y1) / l) * breit,
                        [y, z] = pfad[i];
                    A.push([R.xAn(y + qy, z + qz, vorn) + s * hoch, y + qy, z + qz]);
                    B2.push([R.xAn(y - qy, z - qz, vorn) + s * hoch, y - qy, z - qz]);
                }
                g.add(streifen(A, B2, M.trim, () => new THREE.Vector3(s, 0, 0)));
            };
            const nL = teil(12, 5),
                nQ = teil(8, 4),
                sF = 0.12;
            // die Haube: längs über die Kotflügel-Kante vom Fuß der Scheibe bis vor die Haubenkante, quer unter der Kante
            {
                const x0 = S.cowlX - 0.05,
                    x1 = R.xHK - 0.02,
                    yQ = R.hK - 0.012,
                    zQ = Math.min(R.obenPunkt(x1, sF)[0], R.stirnBreite(yQ, true) * 0.98);
                for (const sd of [-1, 1]) obenLaengs(x0, x1, sF, sd, nL);
                obenQuer(x0, sF, nQ);
                const pfad = [];
                for (let i = 0; i <= 2 * nQ; i++) pfad.push([yQ, -zQ + (2 * zQ * i) / (2 * nQ)]);
                stirnWeg(pfad, true);
            }
            if (P.heck === "steil" || R.lade) {
                // die Klappe unter der Heckscheibe: zwei Kanten hinab, quer über dem Stoßfänger (die Heckklappe der Ladefläche: dieselbe
                // Fuge, von der Brüstung bis über den Stoßfänger)
                const yO = R.yD - 0.01,
                    yU = R.yLo(tailX) + 0.38 * (R.yD - R.yLo(tailX)),
                    zK = leuchteInnen > 0.2 ? leuchteInnen : R.stirnBreite((yO + yU) / 2, false) * 0.86,
                    pfad = [];
                for (let i = 0; i <= nQ; i++) pfad.push([yO + ((yU - yO) * i) / nQ, -zK]);
                for (let i = 1; i < 2 * nQ; i++) pfad.push([yU, -zK + (2 * zK * i) / (2 * nQ)]);
                for (let i = 0; i <= nQ; i++) pfad.push([yU + ((yO - yU) * i) / nQ, zK]);
                stirnWeg(pfad, false);
            } else {
                // der Deckel: quer hinter der Scheibe, längs über die Kanten bis zur Abrisskante, hinab und quer über das Heck
                const x0 = S.backX - 0.04,
                    x1 = R.xKH + 0.02,
                    zK = R.obenPunkt(x1, sF)[0],
                    yO = R.yD - 0.03,
                    yU = Math.max(R.yLo(tailX) + 0.12, R.hS - 0.1);
                if (x0 - x1 > 0.12) {
                    for (const sd of [-1, 1]) obenLaengs(x0, x1, sF, sd, nL);
                    obenQuer(x0, sF, nQ);
                    if (yO - yU > 0.04) {
                        const pfad = [];
                        for (let i = 0; i <= nQ; i++) pfad.push([yO + ((yU - yO) * i) / nQ, -zK]);
                        for (let i = 1; i < 2 * nQ; i++) pfad.push([yU, -zK + (2 * zK * i) / (2 * nQ)]);
                        for (let i = 0; i <= nQ; i++) pfad.push([yU + ((yO - yU) * i) / nQ, zK]);
                        stirnWeg(pfad, false);
                    }
                }
            }
        }
        // (die Fugen der Tür und das Türblatt: `tuerBlatt` in buildSkin — das Blatt fährt mit der Tür)
        g.traverse((o) => (o.userData.blechFest = true));
        return g;
    }
    // der Umriss der Tür auf der Fläche (Vorderkante, Unterkante, Hinterkante — `tuerZug`: so weit zieht die Hinterkante unten
    // nach vorn, die 992-Tür 0,2 m)
    function tuerRiss(S, dFx, dBx, zug) {
        const y0 = S.ySill + 0.05,
            y1 = S.yBelt,
            gy = (y) => Math.min(1, Math.max(0, (y - y0) / (y1 - y0)));
        return {
            y0,
            y1,
            vorn: (y) => dFx - 0.01 - 0.05 * Math.pow(1 - gy(y), 2),
            hinten: (y) => dBx + 0.01 + zug * Math.pow(1 - gy(y), 2.2),
        };
    }
    // DIE LADEFLÄCHE ALS TEIL (die Gattung Pickup): was die Wanne der Fläche (`blechRiss` → lade) trägt — auf dem Boden die Riefen
    // längs, über dem Hinterrad die Radkästen (zwischen ihnen 50,6 in, ANGABE Ford F-150; ihre Höhe über dem Boden GEWÄHLT 0,25 m),
    // auf den Bordwänden die Kappen, auf der Heckklappe ihre Kappe, die Fuge zwischen Kabine und Kasten (zwei Bauteile auf einem
    // Rahmen), hinten der Trittstoßfänger mit der Anhängerkupplung. Alles fest auf der Fläche (`blechFest`: die Verjüngung formt
    // es nicht nach) — EINE Gruppe „ladeflaeche“, die Linse liest sie beim Namen.
    function bauLadeflaeche(S, P, R, M) {
        const g = new THREE.Group();
        g.name = "ladeflaeche";
        const L = R.lade,
            { tailX, backX } = S,
            fest = (m) => ((m.userData.blechFest = true), g.add(m), m),
            wand = (x) => R.rand(x)[0] - L.w, // die Innenseite der Bordwand (halb)
            xm = (L.x0 + L.x1) / 2,
            zI = Math.min(wand(L.x0 + 0.15), wand(L.x1 - 0.15), wand(xm));
        // eine Fläche aus fn(u, v), ihre Außenseite zu `zu` gewandt
        const flaeche = (nu, nv, fn, m, zu) => {
            const a = new THREE.Vector3(...fn(0, 0)),
                b = new THREE.Vector3(...fn(0, 1)).sub(a),
                c = new THREE.Vector3(...fn(1, 0)).sub(a);
            return fest(gitter(nu, nv, fn, m, b.cross(c).dot(zu) < 0));
        };
        // die Riefen des Bodens: längs von der Klappe zur Stirnwand
        const nR = 7;
        for (let i = 0; i < nR; i++) {
            const z = zI * 0.82 * (-1 + (2 * i) / (nR - 1));
            fest(B(xm, L.y + 0.007, z, (L.x1 - L.x0) / 2 - 0.04, 0.007, 0.016, M.trim));
        }
        // die Radkästen: ein Bogen über dem Hinterrad, innen bis an die Bordwand
        const La = R.lauf[1],
            zRk = Math.min(zahlOder(P.radkasten, 0.643), zI - 0.05),
            hRk = 0.25,
            lRk = La.Ra + 0.03,
            rRk = (lRk * lRk + hRk * hRk) / (2 * hRk),
            yc = L.y + hRk - rRk,
            a0 = Math.asin(Math.min(1, lRk / rRk)),
            nA = teil(10, 5),
            punkt = (u) => {
                const a = -a0 + 2 * a0 * u;
                return [La.ax + rRk * Math.sin(a), yc + rRk * Math.cos(a)];
            };
        for (const sd of [-1, 1]) {
            flaeche(nA, 1, (u, v) => { const [x, y] = punkt(u); return [x, y, sd * (zRk + (zI + 0.01 - zRk) * v)]; }, M.liner, new THREE.Vector3(0, 1, 0)); // prettier-ignore
            flaeche(nA, 1, (u, v) => { const [x, y] = punkt(u); return [x, L.y + (y - L.y) * v, sd * zRk]; }, M.liner, new THREE.Vector3(0, 0, -sd)); // prettier-ignore
        }
        // die Kappen der Bordwände (auf der Brüstung, dunkel) und der Heckklappe
        for (const sd of [-1, 1]) {
            const weg = [],
                n = teil(10, 4);
            for (let i = 0; i <= n; i++) {
                const x = tailX + 0.03 + ((backX - 0.03 - tailX - 0.03) * i) / n,
                    [rz, ry] = R.rand(x);
                weg.push([x, ry + 0.004, sd * (rz - L.w * 0.35)]);
            }
            fest(strang(weg, [0, 0, 1], L.w * 0.9, 0.008, M.trim));
        }
        {
            const xk = (tailX + 0.02 + L.x0 - 0.01) / 2;
            fest(B(xk, R.mitte(xk) + 0.006, 0, (L.x0 - 0.01 - tailX - 0.02) / 2, 0.006, zI, M.trim));
        }
        // die Fuge zwischen Kabine und Kasten: an der Seite vom Schweller über die Krone bis zur Mitte oben, dunkel auf der Fläche
        {
            const x = backX - 0.045,
                ysh = R.ySh(x),
                ylo = Math.min(R.yLo(x), ysh - 0.05),
                pfad = [],
                nS = teil(10, 4);
            for (let i = 0; i <= nS; i++) {
                const y = ylo + ((ysh - ylo) * i) / nS;
                pfad.push([R.seiteZ(x, y, R.Wsh(x), ysh, ylo, R.tuck(x)), y]);
            }
            for (let i = 1; i <= 6; i++) pfad.push(R.kronePunkt(x, i / 6));
            for (let i = 1; i <= 8; i++) pfad.push(R.obenPunkt(x, (2 * i) / 8));
            for (const sd of [-1, 1]) {
                const A = [],
                    Bb = [];
                for (let i = 0; i < pfad.length; i++) {
                    const [z1, y1] = pfad[Math.max(0, i - 1)],
                        [z2, y2] = pfad[Math.min(pfad.length - 1, i + 1)],
                        l = Math.hypot(z2 - z1, y2 - y1) || 1,
                        [z, y] = pfad[i],
                        nz = ((y2 - y1) / l) * 0.002,
                        ny = (-(z2 - z1) / l) * 0.002;
                    A.push([x - 0.005, y + ny, sd * (z + nz)]);
                    Bb.push([x + 0.005, y + ny, sd * (z + nz)]);
                }
                fest(streifen(A, Bb, M.trim, () => new THREE.Vector3(0, 0.5, sd)));
            }
        }
        // der Trittstoßfänger: quer unter der Heckklappe, in der Mitte die Trittfläche, darunter die Aufnahme der Kupplung
        {
            const yU = Math.max(P.fahrhoehe + 0.2, R.yLo(tailX) - 0.07),
                yO = yU + 0.2,
                zB = R.Wsh(tailX + 0.2) * 0.97;
            fest(B(tailX - 0.03, (yU + yO) / 2, 0, 0.07, (yO - yU) / 2, zB, M.steel));
            fest(B(tailX - 0.04, yO + 0.004, 0, 0.06, 0.006, zB * 0.42, M.trim));
            fest(B(tailX - 0.06, yU - 0.035, 0, 0.04, 0.035, 0.035, M.housing));
        }
        return g;
    }
    function buildSkin(H, P, ctx) {
        const M = (ctx && ctx.M) || materials();
        const bodyMat = (ctx && ctx.bodyMat) || materials().clay;
        const doors = (ctx && ctx.doors) || [];
        const g = new THREE.Group();
        const S = scal(H, P);
        const cSta = P.cStance != null ? P.cStance : 0.5; // KULTUR-Achse Haltung
        const { fAx, rAx, cowlX, backX, roofF, roofR, bw, ySill, yBelt, yRoof } = S;
        // die offene Haut trägt kein Glashaus (Dach, Säulen, Scheiben)
        const offen = P.haut === "offen";
        // die Orte der Fläche am Glashaus (EINE Rechnung mit dem Maß `blechMass`): der Radlauf umschließt den FREIEN Reifen
        // (fahrzeug-gestalt: rFrei = radR + dz, `reifenGestalt`), die Füße der Scheiben stehen über seiner Hüllkurve
        const O = blechOrte(S, P),
            { archHalf, dFx, dBx } = O;
        const t = 0.025;
        const gaps = [
            [fAx - archHalf, fAx + archHalf],
            [rAx - archHalf, rAx + archHalf],
        ];
        // Eckfenster vorn (Vent) nur, wo die Kabine weit vor der Tür steht (SUV, Kasten, Mittelmotor): ein Streifen unter 0,12 m
        // mit eigener Führung liest sich als Käfig — dort reicht das Türglas bis an das Spiegeldreieck
        const ventB = cowlX - 0.02 - dFx,
            hasVent = ventB > 0.12;
        const tueren = P.tueren || 2, // 2- oder 4-Türer
            vier = tueren >= 4,
            kasten = !!P.kasten;
        const dRx = vier ? Math.max(backX, rAx + archHalf + 0.04) : backX; // Hintertür-Hinterkante: nie ins Hinterrad
        const hasRearQ = vier && dRx - backX > 0.05; // dann festes hinteres Eckfenster (Sail)
        // DAS BLECH IST EINE FLÄCHE: EIN Netz über Landmarken (`blechRiss` / `blechFlaeche`) trägt den unteren Wagenkörper —
        // Schweller, Flanken, Radläufe, Schürzen, Haube und Deck; das Glashaus steht darüber
        const BR = blechRiss(S, P, O);
        g.add(blechFlaeche(S, P, M, bodyMat, BR));
        if (BR.lade) g.add(bauLadeflaeche(S, P, BR, M)); // die Ladefläche des Pickups: ihr eigenes Teil auf der Wanne der Fläche
        // DIE SEITE DES GLASHAUSES (`glasRiss`): ihr Fuß auf dem Rand der Fläche, oben die Linie der Fenster; die Hinterkante des
        // letzten Glases (`cSaeule` am Gürtel vor der Heckscheibe, `cBogen` oben weiter vorn — der Bogen des Fensters am Heck)
        const GR = BR.GR,
            fest = (m) => ((m.userData.blechFest = true), m),
            yU = (x) => Math.max(GR.gB, BR.rand(x)[1]) - 0.006,
            yS = (x) => GR.seite(x, yU(x));
        const xGl = (v) => backX + (P.cSaeule > 0 ? P.cSaeule : 0.06) + zahlOder(P.cBogen, 0.1) * Math.pow(v, 1.5),
            qGlas = hasRearQ && xGl(0) < dRx - 0.06,
            xE = (v) => Math.min(Math.max(xGl(v), backX + 0.01), vier ? (hasRearQ ? dRx - 0.012 : dBx - 0.06) : dBx - 0.04);
        // EIN FELD der Seite zwischen xa(v) und xb(v), v ∈ [0, 1] vom Fuß zur Linie der Fenster — auf der Fläche des Glashauses;
        // mit `pv` im Gelenk der Tür (fährt mit)
        const feld = (xa, xb, mat, sd, n, pv) => {
            const nv = teil(3, 1),
                o = pv ? pv.position : { x: 0, y: 0, z: 0 },
                pos = [],
                idx = [];
            for (let i = 0; i <= n; i++)
                for (let j = 0; j <= nv; j++) {
                    const v = j / nv,
                        a = xa(v),
                        b = Math.max(a, xb(v)),
                        x = a + ((b - a) * i) / n,
                        u = yU(x),
                        y = u + v * (yS(x) - u);
                    pos.push(x - o.x, y - o.y, sd * GR.z(x, y) - o.z);
                }
            for (let i = 0; i < n; i++)
                for (let j = 0; j < nv; j++) {
                    const a = i * (nv + 1) + j,
                        b = a + 1,
                        c = a + nv + 1,
                        d = c + 1;
                    if (sd > 0) idx.push(a, c, b, b, c, d);
                    else idx.push(a, b, c, b, d, c);
                }
            const me = fest(netz(pos, idx, mat));
            me.name = "glashaus";
            (pv || g).add(me);
        };
        // ── KULTUR Haltung: Heckflügel (aggressiv) + Seitenschweller ──
        {
            if ((P.heck || "stufe") !== "steil" && P.cGrille === "hex" && cSta > 0.7) {
                // auf der Fläche steht der Flügel über dem Deck vor der Rundung des Hecks (dort endet das Deck nicht am Gürtel)
                const wx = BR.xR(0.72),
                    yFuss = BR.mitte(wx) - 0.015,
                    wy = yFuss + 0.135,
                    sp = bw * 0.76,
                    ch = 0.085; // TORO/Lambo: hoher Heckflügel auf Stützen
                const bl = Bsub(wx, wy, 0, ch, 0.009, sp, M.housing, 10, 1);
                bend(bl, "x", "y", (u) => -0.014 * (1 - u * u));
                g.add(bl); //   Airfoil-Wölbung (Mitte höher → Profil statt Brett)
                g.add(B(wx, wy + 0.009, 0, ch * 0.7, 0.004, sp * 0.99, M.steel)); //   Oberkante (Glanzkante)
                for (const sd of [-1, 1])
                    g.add(
                        B(
                            wx - 0.005,
                            (yFuss + 0.015 + wy) / 2,
                            sd * sp * 0.8,
                            0.01,
                            (wy - 0.015 - yFuss) / 2,
                            0.012,
                            M.steel,
                            -0.16
                        )
                    );
            } //   geneigte schlanke Stützen
            else if ((P.heck || "stufe") !== "steil" && P.cGrille === "oval" && cSta > 0.65) {
                const dx2 = BR.xR(0.7),
                    dy = BR.mitte(dx2) + 0.012; // CAVALLO/Ferrari: dezenter Ducktail (Abrisskante statt Flügel)
                const dt = Bsub(dx2, dy, 0, 0.07, 0.012, bw * 0.8, M.housing, 8, 1);
                bend(dt, "x", "y", (u) => 0.026 * Math.max(0, -u));
                g.add(dt); //   Hinterkante kickt hoch
                g.add(B(dx2 - 0.01, dy + 0.012, 0, 0.05, 0.004, bw * 0.79, M.steel));
            } //   Glanzkante
            if (cSta > 0.62) {
                const xc = (fAx + rAx) / 2,
                    xh = Math.abs(fAx - rAx) / 2 - archHalf - 0.02; // Seitenschweller: NUR zwischen den Radhäusern, am Schweller
                // auf der Fläche: ein Strang an ihrer Unterkante (die Fläche formt nichts nach)
                for (const sd of [-1, 1]) {
                    const weg = [];
                    for (let k = 0; k <= 8; k++) {
                        const x = xc - xh + (2 * xh * k) / 8;
                        weg.push([x, ySill + 0.012, sd * (BR.Wsh(x) * (1 - BR.tuck(x)) + 0.012)]);
                    }
                    const sk = strang(weg, [0, 1, 0], 0.04, 0.03, M.housing);
                    sk.userData.blechFest = true;
                    g.add(sk);
                }
            }
        }
        // ── G · DAS GLASHAUS IST EINE FLÄCHE (gestalt4, OMEN 5.12.: „ein Käfig aus dünnen Stangen um fast unsichtbares Glas — das
        // Dach sieht aus wie ein Gitter“): über dem Gürtel EIN Netz wie das Blech (`glasRiss`), je Station ein Schnitt — die Seite
        // vom Rand der Fläche bis zur Linie der Fenster (Tumblehome), darüber ein Bogen (Superellipse) bis zur Mitte oben. Der Bogen
        // trägt am Rand die Säulen und Holme (`saeuleA`, m Bogenlänge; die A-Säule ≈ 8,5 cm sichtbar), dann ein schwarzes Band
        // (der Siebdruck am Rand der Scheibe), in der Mitte Windschutz, Dach und Heckscheibe. Die Seite tragen Felder auf derselben
        // Fläche: das Türglas (im Gelenk der Tür), die B-Säule schwarz im Glas, das Eckfenster, die C/D-Säule als Lack (`cSaeule` m
        // vor der Heckscheibe am Gürtel, `cBogen` m weiter vorn oben); um die Fenster ein Rahmen (`dlo: "chrom"` blank, sonst schwarz)
        let dachTuer = null;
        if (!offen) {
            const eR = 2.6,
                wA = zahlOder(P.saeuleA, 0.085),
                wF = 0.03,
                nK = teil(3, 2),
                nT = teil(5, 3);
            // die Stationen: Windschutz (0), Dach (1), Heckscheibe (2) — die Kanten der Scheiben liegen genau auf einer Station
            const st = [],
                zo = [];
            const zone = (a, b, n, k) => {
                for (let i = 0; i < n; i++) {
                    st.push(a + ((b - a) * i) / n);
                    zo.push(k);
                }
            };
            const eF = Math.min(0.06, (cowlX - roofF) / 3),
                eD = Math.min(0.06, (roofF - roofR) / 4),
                eH = Math.min(0.06, (roofR - backX) / 3);
            zone(cowlX, roofF + eF, teil(6, 3), 0);
            zone(roofF + eF, roofF, 1, 0);
            zone(roofF, roofF - eD, 1, 1);
            zone(roofF - eD, roofR + eD, teil(Math.max(3, Math.round((roofF - roofR) * 5)), 2), 1);
            zone(roofR + eD, roofR, 1, 1);
            zone(roofR, roofR - eH, 1, 2);
            zone(roofR - eH, backX, teil(Math.max(4, Math.round((roofR - backX) * 6)), 3), 2);
            st.push(backX);
            zo.push(2);
            // DIE TÜR IM DACH (`tuerDach`, m Bogenlänge über der Linie der Fenster; 0): die Tür schneidet in das Dach (der GT40,
            // „gull-cut“) — über dem Dach (von der B-Säule bzw. der Hinterkante des Dachs bis an seine Vorderkante) trägt sie
            // das Stück des Bogens bis `tuerDach` mit (im Gelenk, `dachTuer`); dort fehlt es dem festen Glashaus, und die Fuge
            // läuft vorn und hinten über den Bogen und längs über die Kanzel. Die B-Säule wird eine Station.
            const tD = zahlOder(P.tuerDach, 0),
                xDa = Math.max(dBx + 0.004, roofR),
                xDb = roofF,
                schnitt = tD > 0 && !vier && !kasten && xDb <= cowlX - 0.07 && xDb - xDa > 0.1;
            if (schnitt && st.every((x) => Math.abs(x - xDa) > 0.01)) {
                const i = st.findIndex((x) => x < xDa);
                st.splice(i, 0, xDa);
                zo.splice(i, 0, 1);
            }
            // der Bogen an der Station x: von der Linie der Fenster (Seite) zur Mitte oben; geteilt nach seiner Länge — Säule/Holm,
            // das schwarze Band, die Mitte
            const bogen = (x) => {
                const ys = yS(x),
                    yt = Math.max(GR.oben(x), ys + 0.006),
                    zs = GR.z(x, ys);
                const pt = (th) =>
                    th >= Math.PI / 2 - 1e-9
                        ? [0, yt]
                        : [zs * Math.pow(Math.cos(th), 2 / eR), ys + (yt - ys) * Math.pow(Math.sin(th), 2 / eR)];
                const N = 40,
                    tab = [0];
                let L = 0,
                    q = pt(0);
                for (let k = 1; k <= N; k++) {
                    const p = pt(((Math.PI / 2) * k) / N);
                    L += Math.hypot(p[0] - q[0], p[1] - q[1]);
                    tab.push(L);
                    q = p;
                }
                const thAn = (l) => {
                    for (let k = 1; k <= N; k++)
                        if (tab[k] >= l)
                            return ((Math.PI / 2) * (k - 1 + (l - tab[k - 1]) / Math.max(1e-9, tab[k] - tab[k - 1]))) / N;
                    return Math.PI / 2;
                };
                return { pt, thAn, L };
            };
            const bogenPunkte = (x) => {
                const { pt, thAn, L } = bogen(x);
                const tS = thAn(Math.min(wA, L * 0.4)),
                    tF = thAn(Math.min(wA + wF, L * 0.5)),
                    aus = [];
                for (let k = 0; k <= nK; k++) aus.push(pt((tS * k) / nK));
                if (schnitt) {
                    // die Mitte geteilt am Schnitt (sein Punkt steht in jeder Reihe an derselben Stelle `jD`)
                    const tC = thAn(Math.min(Math.max(tD, wA + wF + 0.02), 0.45 * L));
                    for (let k = 0; k <= 2; k++) aus.push(pt(tF + ((tC - tF) * k) / 2));
                    for (let k = 1; k < nT; k++) aus.push(pt(tC + ((Math.PI / 2 - tC) * k) / (nT - 1)));
                } else for (let k = 0; k <= nT; k++) aus.push(pt(tF + ((Math.PI / 2 - tF) * k) / nT));
                return aus;
            };
            const jD = nK + 3;
            const reihen = st.map(bogenPunkte),
                nc = reihen[0].length;
            for (const sd of [-1, 1]) {
                const pos = [],
                    E = { k: [], f: [], t: [], h: [] };
                for (let i = 0; i < st.length; i++) for (const [z, y] of reihen[i]) pos.push(st[i], y, sd * z);
                for (let i = 0; i + 1 < st.length; i++)
                    for (let j = 0; j + 1 < nc; j++) {
                        const a = i * nc + j,
                            b = a + 1,
                            c = a + nc,
                            d = c + 1,
                            tri = sd > 0 ? [a, b, c, b, d, c] : [a, c, b, b, c, d],
                            zn = zo[i],
                            blech = j < nK || zn === 1 || (kasten && zn === 2);
                        if (schnitt && j < jD && st[i] <= xDb + 1e-6 && st[i + 1] >= xDa - 1e-6) continue; // das Stück trägt die Tür
                        E[blech ? "k" : j === nK ? "f" : "t"].push(...tri);
                        // DER HIMMEL: unter dem Dach dieselbe Fläche gewendet, dunkel — durch die Scheibe stand sonst der Himmel
                        if (zn === 1) E.h.push(tri[0], tri[2], tri[1], tri[3], tri[5], tri[4]);
                    }
                for (const m of teilNetz(pos, [
                    [bodyMat, E.k],
                    [M.trim, E.f],
                    [M.glass, E.t],
                    [M.liner, E.h, true],
                ]))
                    g.add(m);
            }
            if (schnitt) {
                const tDc = Math.max(tD, wA + wF + 0.02);
                const an = (x, l, ab) => {
                    const B = bogen(x),
                        lk = Math.min(l, 0.45 * B.L),
                        p = B.pt(B.thAn(lk)),
                        q = B.pt(B.thAn(Math.min(lk + 0.005, 0.5 * B.L))),
                        tz = q[0] - p[0],
                        ty = q[1] - p[1],
                        tl = Math.hypot(tz, ty) || 1;
                    return [x, p[1] - (tz / tl) * ab, p[0] + (ty / tl) * ab];
                };
                const nX = teil(8, 3),
                    nL = teil(4, 2),
                    zu = (sd) => () => new THREE.Vector3(0, 1, sd);
                dachTuer = (pv, sd, mat) => {
                    const o = pv.position,
                        rows = [];
                    for (let j = 0; j <= nL; j++) {
                        const r = [];
                        for (let i = 0; i <= nX; i++) {
                            const p = an(xDa + ((xDb - xDa) * i) / nX, (tDc * j) / nL, 0.003);
                            r.push([p[0] - o.x, p[1] - o.y, sd * p[2] - o.z]);
                        }
                        rows.push(r);
                    }
                    pv.add(fest(bahnen(rows, mat, zu(sd))));
                };
                // die Fuge (bleibt am Wagen): hinten über den Bogen hinauf, längs über das Dach, vorn wieder hinab
                const weg = [];
                for (let j = 0; j <= nL; j++) weg.push([xDa, (tDc * j) / nL]);
                for (let i = 1; i < nX; i++) weg.push([xDa + ((xDb - xDa) * i) / nX, tDc]);
                for (let j = nL; j >= 0; j--) weg.push([xDb, (tDc * j) / nL]);
                for (const sd of [-1, 1]) {
                    const A = [],
                        Bb = [];
                    for (let k = 0; k < weg.length; k++) {
                        const [x2, l2] = weg[Math.min(weg.length - 1, k + 1)],
                            [x1, l1] = weg[Math.max(0, k - 1)],
                            tl = Math.hypot(x2 - x1, l2 - l1) || 1,
                            ax = -(l2 - l1) / tl,
                            al = (x2 - x1) / tl,
                            pk = (x, l) => {
                                const p = an(x, Math.max(0, l), 0.0015);
                                return [p[0], p[1], sd * p[2]];
                            };
                        A.push(pk(weg[k][0] + ax * 0.005, weg[k][1] + al * 0.005));
                        Bb.push(pk(weg[k][0] - ax * 0.005, weg[k][1] - al * 0.005));
                    }
                    g.add(fest(streifen(A, Bb, M.trim, zu(sd))));
                }
            }
            // die Seite: vorn das schwarze Spiegeldreieck bzw. das Eckfenster mit seiner Führung, die B-Säule, das Eckfenster hinten,
            // die C/D-Säule als Lack — das Türglas trägt die Tür (`makeDoor`)
            for (const sd of [-1, 1]) {
                const k = (x) => () => x;
                if (hasVent) {
                    feld(k(dFx + 0.012), k(cowlX), M.glass, sd, teil(3, 1));
                    feld(k(dFx - 0.012), k(dFx + 0.012), M.trim, sd, 1);
                } else feld(k(cowlX - 0.07), k(cowlX), M.trim, sd, 1);
                if (vier) {
                    feld(k(dBx - 0.045), k(dBx + 0.045), kasten ? bodyMat : M.trim, sd, 1);
                    if (hasRearQ) {
                        feld(k(dRx - 0.012), k(dRx + 0.012), M.trim, sd, 1);
                        if (qGlas) feld(xE, k(dRx - 0.012), M.glass, sd, teil(3, 1));
                        feld(k(backX), qGlas ? xE : k(dRx - 0.012), bodyMat, sd, teil(4, 2));
                    } else feld(k(backX), xE, bodyMat, sd, teil(4, 2));
                } else {
                    feld(k(dBx - 0.022), k(dBx + 0.004), kasten ? bodyMat : M.trim, sd, 1);
                    if (!kasten) feld(xE, k(dBx - 0.022), M.glass, sd, teil(4, 2));
                    feld(k(backX), kasten ? k(dBx - 0.022) : xE, bodyMat, sd, teil(5, 2));
                }
                // DER RAHMEN um die Fenster (DLO): unten der Gürtel, oben die Linie der Fenster, hinten die Kante des letzten Glases
                const xHi = kasten ? k(dBx - 0.022) : vier && hasRearQ && !qGlas ? k(dRx - 0.012) : xE,
                    auf = (x, y) => [x, y, sd * (GR.z(x, y) + 0.003)],
                    weg = [],
                    nU = teil(8, 3),
                    nO = teil(12, 4),
                    nR = teil(4, 2),
                    x0 = xHi(0),
                    x1 = xHi(1);
                for (let i = 0; i <= nU; i++) {
                    const x = x0 + ((cowlX - x0) * i) / nU;
                    weg.push(auf(x, yU(x)));
                }
                for (let i = 1; i <= nO; i++) {
                    const x = cowlX + ((x1 - cowlX) * i) / nO;
                    weg.push(auf(x, yS(x)));
                }
                for (let i = 1; i <= nR; i++) {
                    const v = 1 - i / nR,
                        x = xHi(v),
                        u = yU(x);
                    weg.push(auf(x, u + v * (yS(x) - u)));
                }
                g.add(fest(strang(weg, [0, 0, 1], 0.006, 0.016, P.dlo === "chrom" ? M.rimM : M.trim)));
            }
            // DER DACHSPOILER (`dachSpoiler`, m): das Dach läuft über die Heckscheibe hinaus und fällt leicht, darunter ein dunkler
            // Schlitz — die Klappe liest sich geneigt, nicht als Wand eines Kombis
            if (P.dachSpoiler > 0) {
                const sL = P.dachSpoiler,
                    xs = roofR - sL / 2 + 0.015,
                    ys = GR.oben(roofR + 0.03),
                    zs = GR.z(xs, yRoof);
                g.add(fest(B(xs, ys - 0.004, 0, sL / 2 + 0.02, 0.014, zs * 0.97, bodyMat, 0.12)));
                g.add(fest(B(xs - 0.01, ys - 0.024, 0, sL / 2, 0.005, zs * 0.92, M.trim, 0.12)));
            }
            // DIE HUTABLAGE der Klappe: eine dunkle Tafel knapp unter dem Fuß der Heckscheibe deckt den Laderaum
            if (P.heck === "steil" && !kasten) {
                const xa = backX + 0.03,
                    xb = Math.min(backX + 0.62, roofR + 0.25);
                if (xb - xa > 0.1)
                    g.add(fest(B((xa + xb) / 2, O.footR - 0.02, 0, (xb - xa) / 2, 0.006, GR.z(xa, GR.gB) - 0.05, M.trim)));
            }
            // der Wasserkasten vor dem Windschutz (dunkel), das Blech unter den Füßen der Scheiben, wo die Schulter über dem Rad steigt
            g.add(fest(B(cowlX - 0.012, GR.fussF - 0.002, 0, 0.03, 0.008, GR.z(cowlX, GR.gB) - 0.012, M.trim)));
            if (O.footF > yBelt + 0.003)
                g.add(fest(B(cowlX, (yBelt + O.footF) / 2, 0, 0.024, (O.footF - yBelt) / 2, GR.z(cowlX, yBelt), bodyMat)));
            if (O.footR > yBelt + 0.003)
                g.add(fest(B(backX, (yBelt + O.footR) / 2, 0, 0.024, (O.footR - yBelt) / 2, GR.z(backX, yBelt), bodyMat)));
        }
        // ── UNTERBODEN-BODENBLECH: schliesst die Kabinen-Unterseite (Package nicht mehr von schräg unten sichtbar). z=±bw → taperBody tuckt es auf die eingezogene Karosseriebreite. ──
        // (mit `blechBreite` nie breiter als der Fuß der Fläche: die Verjüngung (`taperBody`) kennt den Grundriss des Blechs nicht —
        // an der schmalen Tür des GT40 stand es 0,2 m neben dem Wagen; ohne das Feld verjüngt sie es wie bisher)
        for (const [a, b] of clipSegs(Math.min(backX, cowlX), Math.max(backX, cowlX), gaps)) {
            let zB = bw;
            for (let k = 0; P.blechBreite > 0 && k <= 8; k++) {
                const x = a + ((b - a) * k) / 8;
                zB = Math.min(zB, BR.Wsh(x) * (1 - BR.tuck(x)) - 0.01);
            }
            g.add(B((a + b) / 2, ySill - 0.004, 0, (b - a) / 2, t, Math.max(0.2, zB), M.trim));
        }
        // ── G2 · TÜREN — das Türglas ein Feld der Seite des Glashauses zwischen xa(v) und xb(v), im Gelenk der Tür ──
        const ySillTop = ySill + 0.1,
            pvY = (ySillTop + yBelt) / 2;
        function makeDoor(xHinge, xLatch, xa, xb, mirror) {
            for (const sd of [-1, 1]) {
                const pv = new THREE.Group();
                pv.position.set(xHinge, pvY, sd * bw);
                if (!offen) feld(xa, xb, M.glass, sd, teil(6, 2), pv);
                // das Türblatt ist ein Stück der Fläche (`tuerBlatt`): im Ton-Modell sein eigener Ton (die Tür liest sich als
                // Bauteil), im Lack der Lack
                tuerBlatt(pv, sd, xHinge, xLatch, mirror, bodyMat === M.clay ? M.door : bodyMat);
                if (dachTuer && mirror) dachTuer(pv, sd, bodyMat === M.clay ? M.door : bodyMat); // die Vordertür trägt das Dach
                g.add(pv);
                doors.push({ pv, sd });
            }
        }
        // DAS TÜRBLATT AUF DER FLÄCHE: ein Stück derselben Fläche, 3 mm vor ihr, im Gelenk der Tür (fährt mit);
        // die Fuge ist eine dünne dunkle Linie auf der Fläche darunter; Griff und Spiegel sitzen auf ihr
        function tuerBlatt(pv, sd, xHinge, xLatch, mirror, mat) {
            const T = tuerRiss(S, xHinge, xLatch, zahlOder(P.tuerZug, 0.04)),
                o = pv.position,
                nu = teil(12, 4),
                nvS = teil(8, 3),
                nvA = teil(4, 2),
                ein = 0.004,
                fest = (m) => ((m.userData.blechFest = true), m);
            const seiteAn = (x, y) => {
                const ysh = BR.ySh(x);
                return BR.seiteZ(x, Math.min(y, ysh), BR.Wsh(x), ysh, Math.min(BR.yLo(x), ysh - 0.05), BR.tuck(x));
            };
            // der Punkt der Fläche an (x, v): v ∈ [0, 1] Flanke vom Türfuß bis zur Schulter, v ∈ (1, 2] über die Schulter zum Rand
            const flaeche = (x, v) => {
                if (v <= 1) {
                    const ysh = BR.ySh(x),
                        y = T.y0 + ein + (ysh - T.y0 - ein) * v;
                    return [seiteAn(x, y), y];
                }
                return BR.kronePunkt(x, 0.8 * (v - 1));
            };
            const pos = [],
                idx = [],
                vs = [];
            for (let j = 0; j <= nvS; j++) vs.push(j / nvS);
            if (BR.kante) vs.push(1); // die harte Schulter bricht auch auf der Tür (ihr Punkt doppelt)
            for (let j = 1; j <= nvA; j++) vs.push(1 + j / nvA);
            for (let i = 0; i <= nu; i++)
                for (const v of vs) {
                    const yR = T.y0 + (yBelt - T.y0) * Math.min(1, v),
                        a = T.hinten(yR) + ein,
                        b = T.vorn(yR) - ein,
                        x = a + ((b - a) * i) / nu,
                        p = flaeche(x, v),
                        q = flaeche(x, v + 0.01),
                        tz = q[0] - p[0],
                        ty = q[1] - p[1],
                        tl = Math.hypot(tz, ty) || 1;
                    pos.push(x - o.x, p[1] - (tz / tl) * 0.003 - o.y, sd * (p[0] + (ty / tl) * 0.003) - o.z);
                }
            const nv = vs.length;
            for (let i = 0; i < nu; i++)
                for (let j = 0; j + 1 < nv; j++) {
                    const a = i * nv + j,
                        b = a + 1,
                        c = a + nv,
                        d = c + 1;
                    if (sd > 0) idx.push(a, c, b, b, c, d);
                    else idx.push(a, b, c, b, d, c);
                }
            pv.add(fest(netz(pos, idx, mat)));
            // die Fuge: Vorderkante, Unterkante, Hinterkante als dunkles Band auf der Fläche (bleibt am Wagen)
            const weg = [],
                nF = teil(10, 4),
                yAt = (k) => T.y0 + ((yBelt - T.y0) * k) / nF;
            for (let k = nF; k >= 0; k--) weg.push([T.vorn(yAt(k)), yAt(k)]);
            for (let k = 1; k < nF; k++) weg.push([T.vorn(T.y0) + ((T.hinten(T.y0) - T.vorn(T.y0)) * k) / nF, T.y0]);
            for (let k = 0; k <= nF; k++) weg.push([T.hinten(yAt(k)), yAt(k)]);
            const A = [],
                Bb = [];
            for (let k = 0; k < weg.length; k++) {
                const [x2, y2] = weg[Math.min(weg.length - 1, k + 1)],
                    [x1, y1] = weg[Math.max(0, k - 1)],
                    tl = Math.hypot(x2 - x1, y2 - y1) || 1,
                    ax = -(y2 - y1) / tl,
                    ay = (x2 - x1) / tl,
                    pk = (xx, yy) => [xx, yy, sd * (seiteAn(xx, yy) + 0.0015)];
                A.push(pk(weg[k][0] + ax * 0.005, weg[k][1] + ay * 0.005));
                Bb.push(pk(weg[k][0] - ax * 0.005, weg[k][1] - ay * 0.005));
            }
            g.add(fest(streifen(A, Bb, M.trim, () => new THREE.Vector3(0, 0, sd))));
            // Griff (bündig) und Spiegel (auf dem Rand vor dem Türglas)
            const auf = (m, x, y, z) => {
                m.position.set(x - o.x, y - o.y, z - o.z);
                pv.add(fest(m));
            };
            {
                const xg = xLatch + 0.24,
                    yg = yBelt - 0.13;
                auf(box(0.13, 0.024, 0.01, M.pillar), xg, yg, sd * (seiteAn(xg, yg) + 0.003));
            }
            if (mirror) {
                // DER SPIEGEL: ein Fuß auf dem Türblatt (vor dem Glas, auf der Brüstung), ein schlanker Arm hinaus und das Gehäuse als
                // Tropfen — vorn gewölbt (eine halbe Kugel), innen schmal, außen voll; das Glas schaut nach hinten
                const xm = xHinge - 0.09,
                    zm = BR.zG(xm),
                    yF = yBelt + 0.012,
                    yK = yBelt + 0.1,
                    zK = Math.max(zm + 0.17, BR.Wsh(xm) + 0.11), // das Gehäuse steht vor der Schulter (die Scheibe steht innen)
                    rx = 0.055,
                    ry = 0.052,
                    rz = 0.1,
                    fuss = [],
                    nF = teil(4, 2);
                for (let k = 0; k <= nF; k++) {
                    const u = k / nF;
                    fuss.push([xm - 0.02 * u - o.x, yF + (yK - 0.02 - yF) * u * u - o.y, sd * (zm + 0.004 + (zK - rz * 0.7 - zm) * u) - o.z]);
                }
                pv.add(fest(strang(fuss, [1, 0, 0], 0.035, 0.022, mat)));
                const ku = new THREE.SphereGeometry(1, teil(12, 6), teil(8, 4), Math.PI / 2, Math.PI),
                    pK = ku.attributes.position;
                for (let i = 0; i < pK.count; i++) {
                    const z = pK.getZ(i),
                        t = (sd * z + 1) / 2; // 0 innen, 1 außen (nie gespiegelt: die Außenseite bleibt außen)
                    pK.setXYZ(i, pK.getX(i) * rx, pK.getY(i) * ry * (0.55 + 0.45 * Math.sqrt(t)), z * rz);
                }
                ku.computeVertexNormals();
                const kopf = new THREE.Mesh(ku, mat);
                kopf.rotation.y = sd * 0.08;
                auf(kopf, xm - 0.035, yK, sd * zK);
                const gl = new THREE.CircleGeometry(1, teil(12, 6)),
                    pG = gl.attributes.position;
                for (let i = 0; i < pG.count; i++) {
                    const z = pG.getX(i),
                        t = (sd * z + 1) / 2;
                    pG.setXYZ(i, 0, pG.getY(i) * (ry - 0.006) * (0.55 + 0.45 * Math.sqrt(t)), z * (rz - 0.006));
                }
                gl.computeVertexNormals();
                const glas = new THREE.Mesh(gl, M.steel);
                glas.rotation.y = sd * 0.08;
                auf(glas, xm - 0.037, yK, sd * zK);
            }
        }
        // die Vordertür: ihr Glas von der B-Säule (2-Türer: rahmenlos, eine schwarze Fuge) bis an das Spiegeldreieck bzw. die
        // Führung des Eckfensters; die Hintertür bis an die Fuge vor dem Eckfenster bzw. bis an die C/D-Säule
        makeDoor(dFx, dBx, () => dBx + (vier ? 0.045 : 0.004), () => (hasVent ? dFx - 0.012 : cowlX - 0.07), true);
        if (vier) makeDoor(dBx, dRx, hasRearQ ? () => dRx + 0.012 : xE, () => dBx - 0.045, false);
        // DAS EINE DUNKLE MESH (OMEN 5.12., Zeichen-Aufrufe): jedes Dreieck im Stoff `liner` — die Wanne der Kabine, die Radhäuser
        // je Rad und Seite, der Himmel unter dem Dach — liegt in EINEM Mesh je Wagen (vorher 15). Die Normalen trägt jedes Teil
        // aus seiner ganzen Fläche mit; alle sind fest (`blechFest`, keine Verjüngung), die Lage zur Haut bleibt
        const dunkel = [];
        g.updateMatrixWorld(true);
        const zuHaut = new THREE.Matrix4().copy(g.matrixWorld).invert();
        g.traverse((o) => {
            if (o.isMesh && o.material === M.liner) dunkel.push(o);
        });
        if (dunkel.length > 1) {
            for (const o of dunkel) {
                const m = new THREE.Matrix4().multiplyMatrices(zuHaut, o.matrixWorld);
                o.parent.remove(o);
                m.decompose(o.position, o.quaternion, o.scale);
            }
            const b = baugruppe("radhaus", dunkel);
            b.traverse((o) => (o.userData.blechFest = true));
            g.add(b);
        }
        return g;
    }

    function buildPackage(H, P, ctx) {
        const M = (ctx && ctx.M) || materials();
        const bodyMat = (ctx && ctx.bodyMat) || materials().clay;
        const g = new THREE.Group();
        const S = scal(H, P);
        const { fAx, rAx, noseX, tailX, cowlX, backX, hz, bw, cw, yFloor, yBatt, ySill, yBelt } =
            S;
        // die Zeit-Achse (EPOCHE_GESETZ): das freie Rad braucht kein Radhaus, das Zugtier keinen Antrieb im Wagen (kein Akku,
        // kein Motor, keine Welle, kein Lenkrad — es zieht an der Deichsel), die offene Haut kein Glashaus-Gerippe
        const radFrei = !!P.radFrei,
            zugtier = P.antrieb === "zugtier",
            offen = P.haut === "offen";
        const archHalf = radFrei ? 0 : reifenGestalt(P).rFrei * 1.18, // der Radlauf um den freien Reifen (buildSkin)
            gaps = radFrei
                ? []
                : [
                      [fAx - archHalf, fAx + archHalf],
                      [rAx - archHalf, rAx + archHalf],
                  ];
        const cellY = (ySill + yBelt) / 2 + 0.05;
        // Plattform — alle Querbauteile schmaler als die Reifen-Innenkante (hz-0.11≈0.70), damit nichts durch die Räder geht
        if (!zugtier) {
            const bBot = Math.max(yFloor, ySill),
                bTop = Math.max(yBatt, bBot + 0.06);
            g.add(B(0, (bBot + bTop) / 2, 0, P.radstand / 2 - 0.05, (bTop - bBot) / 2, hz - 0.18, M.batt));
        } // Akku-Paket: Boden auf Schwellerlinie geklemmt (ragt NICHT unter die Türkante), schmal (frei von Rädern)
        // die Fläche rundet die Enden: Träger enden innen von ihr
        const xN = noseX - 0.32,
            xT = tailX + 0.36;
        g.add(B(fAx, 0.2, 0, 0.22, 0.06, hz - 0.16, M.steel));
        g.add(B(rAx, 0.2, 0, 0.24, 0.06, hz - 0.16, M.steel)); // Hilfsrahmen (schmal)
        for (const sd of [-1, 1]) {
            g.add(B((fAx + xN) / 2, 0.32, sd * 0.34, (xN - fAx) / 2, 0.05, 0.05, M.steel));
            g.add(B((rAx + xT) / 2, 0.3, sd * 0.34, Math.abs(xT - rAx) / 2, 0.05, 0.05, M.steel));
        } // Längsträger
        g.add(B(xN - 0.05, 0.34, 0, 0.04, 0.06, hz * 0.9, M.steel));
        g.add(B(xT + 0.05, 0.32, 0, 0.04, 0.06, hz * 0.9, M.steel)); // Crashträger (vor/hinter Rädern)
        // Antrieb (Wellen liegen auf der Nabenlinie → koaxial)
        if (!zugtier) g.add(C(fAx, 0.27, 0, "z", 0.13, 0.34, M.motor, 18));
        if (!zugtier) g.add(C(rAx, 0.27, 0, "z", 0.14, 0.4, M.motor, 18));
        for (const sd of zugtier ? [] : [-1, 1]) {
            g.add(C(fAx, P.radR, sd * 0.49, "z", 0.026, 0.62, M.rimM, 12));
            g.add(C(rAx, P.radR, sd * 0.49, "z", 0.028, 0.62, M.rimM, 12));
        }
        // Zelle (Ring bindet das Greenhouse an)
        g.add(B((cowlX + backX) / 2, ySill + 0.04, 0, (cowlX - backX) / 2, 0.02, hz - 0.16, M.trim)); // Bodenplatte (frei von Rädern)
        {
            const fwF = Math.abs(cowlX - fAx) < archHalf + 0.1 ? hz - 0.17 : bw - 0.05,
                fwR = Math.abs(backX + 0.05 - rAx) < archHalf + 0.1 ? hz - 0.17 : bw - 0.05;
            g.add(B(cowlX, cellY, 0, 0.03, 0.22, fwF, M.steel));
            g.add(B(backX + 0.05, cellY, 0, 0.03, 0.2, fwR, M.steel));
        } // Schott: vollbreit wenn frei, schmal (innen vom Radhaus) nahe Achse → kein Durchblick UND kein Radkasten-Durchstoss
        for (const sd of [-1, 1]) {
            {
                const wT = Math.min(cellY + 0.19, yBelt - 0.02);
                g.add(
                    B(
                        (cowlX + fAx) / 2,
                        (cellY - 0.19 + wT) / 2,
                        sd * (hz - 0.17),
                        Math.abs(fAx - cowlX) / 2,
                        (wT - (cellY - 0.19)) / 2,
                        0.02,
                        M.steel
                    )
                );
            } // vordere Radhauswand: schliesst Kabinenseite vom Vorderrad/Motor (inboard → kein Durchstoss)
            {
                // (unter der Ladefläche des Pickups endet die Wand unter ihrem Boden: sie stach sonst in den Kasten)
                const wT = Math.min(cellY + 0.17, yBelt - 0.02, P.ladeflaeche ? zahlOder(P.ladeBoden, yBelt) - 0.03 : Infinity);
                g.add(
                    B(
                        (backX + rAx) / 2,
                        (cellY - 0.17 + wT) / 2,
                        sd * (hz - 0.17),
                        Math.abs(backX - rAx) / 2,
                        (wT - (cellY - 0.17)) / 2,
                        0.02,
                        M.steel
                    )
                );
            } // hintere Radhauswand
            for (const [a, b] of clipSegs(
                (cowlX + backX) / 2 - ((fAx - rAx) / 2 - 0.1),
                (cowlX + backX) / 2 + ((fAx - rAx) / 2 - 0.1),
                gaps
            ))
                g.add(Bsub((a + b) / 2, ySill + 0.075, sd * (bw - 0.17), (b - a) / 2, 0.035, 0.03, M.trim, 6)); // in sechs Feldern: er folgt der Taille (als EIN Feld stach seine Sehne in Türmitte durch die Haut) · Schweller höher+WEIT innen (innerhalb der eingezogenen Tuck-Flanke → ragt nicht raus/unter Tür)
            if (!offen) {
                // DAS GERIPPE innen vom Glashaus (`glasRiss`, dieselbe Linie der Fenster): A-Säule, Holm und C-Säule als EIN Strang,
                // die B-Säule — 5 cm innen von der Haut, unter Säule und Holm (als Kästen auf der alten Breite stachen sie durch die
                // schmalere Kabine; auf der Linie der Fenster standen sie hinter dem Glas als Käfig)
                const GR = glasRiss(S, P, blechOrte(S, P)),
                    yL = (x) => GR.seite(x, GR.gB) + 0.012,
                    weg = [],
                    nW = teil(14, 6);
                for (let i = 0; i <= nW; i++) {
                    const x = cowlX + ((backX - cowlX) * i) / nW;
                    weg.push([x, yL(x), sd * (GR.z(x, yL(x)) - 0.05)]);
                }
                const sp = strang(weg, [0, 0, 1], 0.035, 0.035, M.steel);
                sp.userData.blechFest = true;
                g.add(sp);
                const xb = P.bSaeule != null ? P.bSaeule : P.kabineMitte,
                    bs = strang(
                        [
                            [xb, GR.gB, sd * (GR.z(xb, GR.gB) - 0.04)],
                            [xb, yL(xb), sd * (GR.z(xb, yL(xb)) - 0.04)],
                        ],
                        [1, 0, 0],
                        0.035,
                        0.035,
                        M.steel
                    );
                bs.userData.blechFest = true;
                g.add(bs);
            }
        } // das Gerippe folgt der Haut
        // Sitze — Reihen an der Kabine verankert (vorn an Cowl, hinten vorm Schott); Lenkrad fix am Brett
        const tueren = P.tueren || 2;
        function seatRow(cx) {
            for (const z of [-0.4, 0.4]) {
                g.add(B(cx, ySill + 0.11, z, 0.27, 0.055, 0.24, M.seat)); // Sitzfläche
                g.add(B(cx - 0.28, ySill + 0.37, z, 0.055, 0.26, 0.23, M.seat, FAHR.sitzLehneRad)); // Lehne (lehnt nach hinten)
                g.add(B(cx - 0.35, ySill + 0.62, z, 0.07, 0.075, 0.11, M.seat));
            }
        } // Kopfstütze
        const frontCx = cowlX - 0.72;
        seatRow(frontCx); // vordere Reihe
        // hintere Reihe (nur 4-Türer): vor der Heckscheibe, aber nie hinter der Hinterachse — am Schrägheck liegt dort der Laderaum
        if (tueren >= 4) seatRow(Math.max(backX + 0.58, rAx + 0.42));
        {
            const tBot = Math.max(yFloor + 0.1, ySill + 0.01);
            g.add(B(frontCx + 0.1, (tBot + yFloor + 0.3) / 2, 0, 0.32, (yFloor + 0.3 - tBot) / 2, 0.06, M.trim));
        } // Mitteltunnel: Boden auf Schwellerlinie (ragt nicht unter die Karosserie)
        // Cockpit — Brett an Cowl, Säule verbindet Brett→Lenkrad (kein Schweben mehr)
        g.add(B(cowlX - 0.12, yBelt - 0.06, 0, 0.1, 0.06, hz - 0.14, M.trim)); // Armaturenbrett
        if (!zugtier) {
            g.add(B(cowlX - 0.23, yBelt - 0.05, -0.38, 0.11, 0.018, 0.018, M.trim)); // Lenksäule (Brett → Lenkrad)
            g.add(C(cowlX - 0.34, yBelt - 0.02, -0.38, "x", 0.15, 0.025, M.trim, 16)); // Lenkrad (am Säulenende)
        }
        return g;
    }

    // DIE DEICHSEL (die Zeit-Achse, Antrieb Zugtier): das Zugtier zieht, der Wagen trägt die Deichsel — der Baum von der
    // Vorderachse nach vorn, am Kopf das Ortscheit (das Querholz der Stränge), dazu der Bock des Lenkers über der Nase.
    // Sie entsteht NACH der Verjüngung (taperBody formt nur den Kasten). Der Leib des Tiers ist ein Wesen des
    // Kreatur-Gesetzes, nicht dieses Buchs.
    function buildDeichsel(H, P, ctx) {
        const M = (ctx && ctx.M) || materials();
        const g = new THREE.Group();
        const S = scal(H, P);
        g.userData.gespann = true; // die Silhouette der Epoche misst den Wagen ohne sie (die Quellen nennen den Wagen, nie das Gespann)
        // DER ZUG DER KULTUR (FUHRWERK, ohne seine Wörter byte-gleich): der Einachser trägt den Baum von seiner Achse an (`achsen: 1`
        // — die Deichsel IST sein Vorderwagen), das eine Tier zwischen zwei Bäumen (`gabel`: die halbe Weite der Schere), der Mensch
        // zieht am Querholz der Gabel (`zieher: "mensch"`); `deichselL` die Länge vor der Nase, `deichselY`/`deichselZug` die Höhe
        // am Wagen und am Kopf (der Rücken des Tiers, die Hand des Menschen)
        // DAS GESPANN VOR DER KANTE (`gespannLage`): rückt es vor, wird die Deichsel bzw. Schere um dasselbe länger
        const GL = gespannLage(P);
        // DAS LEITERBETT (`bett: "leiter"`): die Schere sind die Holme des Betts — sie beginnt an der Nase, wo der Holm endet, auf
        // seiner Höhe und in seinem Querschnitt (`LEITER_BETT.holm`), und steigt zur Hand des Ziehers
        const leiter = P.achsen === 1 && P.bett === "leiter",
            hD = leiter ? LEITER_BETT.holm / 2 : 0.045;
        // DAS JOCH IN DER SCHERE (Kopf „Joch“, Ref Yubu Island 2021 und Elstner Hilton 1914): das Rind und der Büffel ziehen mit dem
        // Schulterbuckel — die Kraft geht vom Widerrist in das Querholz auf dem Nacken, die Bäume laufen seitlich am Leib zu ihm und
        // enden dort. Bis hier liefen sie auf der Höhe der Brust bis vor den Kopf (`deichselL` ab der Nase des Wagens) und kreuzten
        // den gesenkten Kopf. Das Joch liegt wie am 牛車 (`bauScheibenkarren`, ushiguruma: 0,53 Rumpf vor der Mitte des Tiers, die
        // Höhe des Widerrists + 0,05 m, `ZUGTIER`); die Equiden (Kummet) und der Mensch bleiben byte-gleich.
        // DAS DOPPELJOCH (Kopf „Gespann nach der Form“): ging das Gespann der Schere an die Deichsel (`schereVon` 0, zwei Tiere
        // nebeneinander), endet der EINE Baum am Querholz auf beiden Nacken, je Tier ein Bogen um den Hals — dieselbe Lage und Höhe wie
        // das Joch in der Schere
        const gab = schereVon(P), // (die Schere des Baus: 0, wenn das Gespann an die Deichsel ging)
            jT = P.gabel && P.zieher !== "mensch" && GL && GL.gs.anspannung === "joch" ? ZUGTIER[GL.gs.art] : null,
            xJ = jT ? GL.gs.plaetze[0].x + jT.rumpf * 0.53 : 0;
        const y0 = P.deichselY != null ? P.deichselY : Math.max(0.3, P.radR * 0.85),
            x0 = leiter ? S.noseX : P.achsen === 1 ? S.rAx : S.fAx - 0.1,
            lang = jT ? xJ + 0.1 - x0 : S.noseX - x0 + (P.deichselL != null ? P.deichselL : 2.4) + gespannVor(P), // (das Gespann bzw. der Mensch zwischen den Holmen, `traegerVor`)
            yK = jT ? jT.widerrist + 0.05 : P.deichselZug != null ? P.deichselZug : y0 + 0.28;
        if (jT) {
            const zs = gab ? [0] : GL.gs.plaetze.filter((q) => Math.abs(q.x - GL.gs.plaetze[0].x) < 1e-6).map((q) => q.z);
            g.add(B(xJ, yK + 0.06, 0, 0.06, 0.05, gab ? gab + 0.1 : Math.max(...zs.map(Math.abs)) + 0.25, M.rimM)); // das Querholz auf dem Nacken
            const rB = 0.2 * (jT.breit / ZUGTIER.japanrind.breit);
            for (const zb of zs) {
                const bogen = new THREE.Mesh(new THREE.TorusGeometry(rB, 0.022, teil(6, 3), teil(14, 6), Math.PI), M.rimM);
                bogen.rotation.set(Math.PI, Math.PI / 2, 0);
                bogen.position.set(xJ, yK + 0.04, zb);
                g.add(bogen); // der Bogen um den Hals
            }
        }
        for (const z of gab ? [-gab, gab] : [0]) {
            const baum = Bsub(x0 + lang / 2, y0, z, lang / 2, hD, hD, M.rimM, teil(12, 4), 1);
            bend(baum, "x", "y", (u) => Math.max(0, (u + 1) / 2) * (yK - y0));
            g.add(baum); // der Deichsel-Baum, zum Kopf leicht steigend (auf Brusthöhe des Tiers)
        }
        if ((!gab && !jT) || P.zieher === "mensch") {
            const qb = gab ? gab + 0.05 : Math.max(0.45, S.hz * 0.85);
            // DIE WAAGE IM KUMMET (Kopf „Gespanne zu Ende“): die Stränge laufen vom Kummet nach hinten zum Ortscheit vor dem Kasten —
            // 0,15 m hinter dem Hinterteil des hintersten Tiers, auf der Höhe der Deichsel dort; am Joch liegt das Querholz am Kopf
            // auf dem Hals. Bis hier lag es im Kummet am Kopf: quer durch Brust und Hals der Pferde (Biga, Zhou, Qin, Phaeton:
            // bis 0,11 m tief im Leib)
            const xQ = GL && GL.gs.anspannung === "kummet" ? GL.heckX - 0.15 : x0 + lang - 0.15,
                yQ = GL && GL.gs.anspannung === "kummet" ? y0 + ((xQ - x0) / lang) * (yK - y0) : yK;
            g.add(B(xQ, yQ, 0, 0.05, 0.04, qb, M.rimM)); // das Ortscheit (am Menschen: das Querholz seiner Hände)
            for (const sd of gab ? [] : [-1, 1]) g.add(C(xQ, yQ, sd * qb, "z", 0.03, 0.05, M.rimD, 8));
        }
        if (P.rad !== "kufe" && !TOPO[P.topo]) {
            const yB = S.yBelt + 0.32,
                xB = S.noseX - 0.22;
            g.add(B(xB, yB, 0, 0.22, 0.045, S.bw * 0.82, M.seat)); // der Bock (Sitz des Lenkers)
            g.add(B(xB + 0.24, (S.yBelt + yB) / 2, 0, 0.02, (yB - S.yBelt) / 2, S.bw * 0.8, M.steel)); // sein Fußbrett
            for (const sd of [-1, 1]) g.add(B(xB - 0.12, (S.yBelt + yB) / 2, sd * S.bw * 0.75, 0.025, (yB - S.yBelt) / 2, 0.025, M.steel));
        }
        return g;
    }

    // ════════════════════════════════════════════════════════════════════
    // DIE GESTALTEN DER ZEIT (EPOCHE_GESETZ `topo`): je Stufe ihr eigener Bau statt der Haut von heute auf alten Rädern —
    //   die Kutsche (Kasten über den Rädern, Bock, Bänke, Faltdach, Blattfedern, Laternen), der Motorwagen (Leiterrahmen,
    //   Messing-Kühler, lange Haube, freie Kotflügel mit Trittbrett, aufrechte Scheibe, steiles Lenkrad) und die Kanzel der
    //   Zukunft (EIN Rumpf ohne Spalt über verborgenen Rädern, durchgehendes Glas, das Licht als Linie). Jede liest dieselben
    //   Rezept-Parameter (scal/hardpoints) — die Achse bleibt stetig, die Topologie springt mit der Stufe. Jede Baugruppe ist
    //   EIN benannter Knoten (die Explosion der Ansicht zieht Baugruppen, nicht Splitter; die Linse E liest die Namen),
    //   je Stoff EIN Mesh (verschmolzen). Die Stoffe stammen aus der Tafel der Zeit (EPOCHE_STOFF_ART) und der Tafel von heute.
    // ════════════════════════════════════════════════════════════════════
    // Die Baugruppe: ihre Teile (beliebig verschachtelt) je Stoff zu EINEM Mesh verschmolzen, im Rahmen der Gruppe.
    function baugruppe(name, teile) {
        const wurzel = new THREE.Group();
        for (const t of teile) if (t) wurzel.add(t);
        wurzel.updateMatrixWorld(true);
        const je = new Map();
        wurzel.traverse((o) => {
            if (!o.isMesh) return;
            if (!je.has(o.material)) je.set(o.material, []);
            je.get(o.material).push(o);
        });
        const g = new THREE.Group();
        g.name = name;
        const v = new THREE.Vector3(),
            nm = new THREE.Matrix3();
        let kg = 0; // die Masse der Teile, nur während der Messung (`TEIL_MESSUNG`, `teilKg`)
        for (const [mat, ms] of je) {
            const pos = [],
                nor = [],
                uv = [],
                idx = [];
            for (const o of ms) {
                const geo = o.geometry,
                    p = geo.attributes.position,
                    n = geo.attributes.normal,
                    t = geo.attributes.uv,
                    b = pos.length / 3;
                nm.getNormalMatrix(o.matrixWorld);
                for (let i = 0; i < p.count; i++) {
                    v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld);
                    pos.push(v.x, v.y, v.z);
                    v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize();
                    nor.push(v.x, v.y, v.z);
                    uv.push(t ? t.getX(i) : 0, t ? t.getY(i) : 0);
                }
                const i0 = idx.length;
                if (geo.index) for (let i = 0; i < geo.index.count; i++) idx.push(b + geo.index.getX(i));
                else for (let i = 0; i < p.count; i++) idx.push(b + i);
                if (TEIL_MESSUNG && !TEIL_OHNE.has(name)) kg += stueckKg(pos, idx, i0, idx.length, mat);
                geo.dispose();
            }
            const geo = new THREE.BufferGeometry();
            geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
            geo.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
            geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
            geo.setIndex(idx);
            const me = new THREE.Mesh(geo, mat);
            me.castShadow = me.receiveShadow = true;
            g.add(me);
        }
        if (TEIL_MESSUNG) g.userData.__teilKg = kg;
        return g;
    }
    // ── DIE MASSE AUS DEN TEILEN (Koordinator 6.12., Auftrag 5: „EINE Quelle“ — die Welt wiegt den Wagen, wie seine Form ihn baut).
    // Während `teilKg` misst (`TEIL_MESSUNG`), wiegt jede Baugruppe ihre Teile, bevor sie verschmelzen: je Stück das Volumen seiner
    // geschlossenen Gestalt (Divergenz-Satz, Σ a · (b × c) / 6 je Dreieck — derselbe Satz wie `_teilVolumen` des Wirts) × ρ seines
    // Stoffs (`stoffRho`); ein offenes Stück (die Plane, der Schirm: eine Fläche, kein Körper) wiegt seine Fläche × `dicke`. Die
    // Last (`TEIL_OHNE`: die Tawara) wiegt die Zeile (`lastKg`), nie ihre Gestalt — ihr Inneres (der Reis) ist nicht gebaut.
    let TEIL_MESSUNG = false;
    const TEIL_OHNE = new Set(["last"]);
    // die Dicke einer Fläche aus Tuch oder Leder (GEWÄHLT: das Leinen der Plane, geteert, ≈ 2 mm)
    const TEIL_FLAECHE_DICKE = 0.002;
    // die Zeile der Stoff-Tafel (schmiede-core STOFF_GESETZ) je Stoff der Zeit ohne eigene `zeile` (Eisen, Bronze, Leder tragen sie selbst) und ohne Holz: Messing hat keine Zeile (es wiegt wie die
    // Bronze, wie `arenaRho` der Schmiede es wiegt — Fund ac3f45908c), das Tuch keine (es trägt die Faser-Zeile leder wie in `EPOCHE_STOFF_ART`), das Stroh wiegt wie Gras
    const TEIL_STOFF_ZEILE = { messing: "bronze", segeltuch: "leder", stroh: "gras", jute: "leder" };
    function stoffRho(mat) {
        const art = mat && mat.userData && mat.userData.__epoche;
        if (!(art && EPOCHE_STOFF_ART[art])) throw new Error("vehicle: das Teil aus „" + (mat && mat.name) + "“ trägt keinen Stoff der Zeit (EPOCHE_STOFF_ART) — es wiegt nichts");
        return stoffRhoArt(art);
    }
    // die Dichte des Stoffs der Zeit `art` ohne seinen Stoff der Engine (der Plan im Ort-Faden: `ladungEinheitKg`)
    function stoffRhoArt(art) {
        const a = EPOCHE_STOFF_ART[art],
            S = globalThis.__schmiedeCore;
        if (!a) throw new Error("vehicle: der Stoff „" + art + "“ steht nicht in EPOCHE_STOFF_ART — er wiegt nichts");
        const zeile = a.holz || a.verwendung ? (a.verwendung ? S.STOFF_GESETZ.holzWahl(a.verwendung) : a.holz).split(":")[0] : a.zeile || TEIL_STOFF_ZEILE[art];
        const z = zeile && S.STOFF_GESETZ.zeile(zeile);
        if (!z || !(z.rho > 0)) throw new Error("vehicle: der Stoff „" + art + "“ hat keine Dichte in der Stoff-Tafel (" + zeile + ")");
        return z.rho;
    }
    // EIN Stück (die Dreiecke idx[i0, i1) über pos): geschlossen sein Volumen × ρ, offen seine Fläche × Dicke × ρ. Geschlossen ist,
    // wessen Flächen-Vektoren sich aufheben (Σ n·A = 0 für jede geschlossene Fläche; die Plane, der Schirm behalten ihren Rest)
    function stueckKg(pos, idx, i0, i1, mat) {
        let vol = 0,
            fl = 0,
            nx = 0,
            ny = 0,
            nz = 0;
        for (let t = i0; t + 2 < i1; t += 3) {
            const i = 3 * idx[t],
                j = 3 * idx[t + 1],
                k = 3 * idx[t + 2];
            const ax = pos[i],
                ay = pos[i + 1],
                az = pos[i + 2],
                bx = pos[j],
                by = pos[j + 1],
                bz = pos[j + 2],
                cx = pos[k],
                cy = pos[k + 1],
                cz = pos[k + 2];
            vol += (ax * (by * cz - bz * cy) - ay * (bx * cz - bz * cx) + az * (bx * cy - by * cx)) / 6;
            const ux = bx - ax,
                uy = by - ay,
                uz = bz - az,
                wx = cx - ax,
                wy = cy - ay,
                wz = cz - az;
            const qx = uy * wz - uz * wy,
                qy = uz * wx - ux * wz,
                qz = ux * wy - uy * wx;
            nx += qx;
            ny += qy;
            nz += qz;
            fl += Math.hypot(qx, qy, qz) / 2;
        }
        const offen = Math.hypot(nx, ny, nz) / 2 > TEIL_OFFEN * fl;
        return (offen ? fl * TEIL_FLAECHE_DICKE : Math.abs(vol)) * stoffRho(mat);
    }
    // über diesem Anteil der Fläche bleibt ein Flächen-Vektor stehen: das Stück ist offen (GEWÄHLT; geschlossene Stücke 0 bis auf
    // das Runden, die Plane als Halbzylinder 2/π ≈ 0,64)
    const TEIL_OFFEN = 0.05;
    // DIE MASSE DES WAGENS AUS SEINEN TEILEN (kg) samt seiner Last (`lastKg`): der Wagen der Zeit aus Holz und Eisen
    // (`TEIL_GESTALT`) wird einmal gebaut und gewogen (je P EINE Zahl, gemerkt); das Boot wiegt seine Bretter (`bootRumpf`:
    // masse + last). null: der Wagen trägt keine Teile (die Hülle aus Blech von heute, die Kutsche mit ihrem Kasten) — dort gilt
    // sein Volumen (`carPhys`). Leser: carPhys (die EINE Masse → exportDrive masseKg → der Wirt), gespannLage, traegerLage.
    const TEIL_GESTALT = new Set(["karren", "scheibenkarren", "schleife", "saum", "saenfte"]);
    const TEIL_KG = new Map();
    // DIE TAFEL DER TEILE (Koordinator 6.12., „EINE Masse ohne THREE“): der Plan der Siedlung rechnet im Ort-Faden ohne Engine
    // (fachwerk ortPlan → wendeRVon → exportDrive → carPhys, gespannLage, traegerLage, ladungForm) — dort kann der Wagen nicht
    // gebaut und gewogen werden. Die Tafel trägt je Wagen, den der Plan fahren kann (`teilKgFaelle`: die Zeilen der Zeit und
    // des Raums aus `wagenFuer`), die Zahl, die `teilKg` mit Engine wiegt — geprägt von diag-vehicle-contract (MINT_FORCE,
    // `werkbank kopf vehicle`), dort auch geprüft: dieselbe Zahl mit und ohne THREE, je Fall. Schlüssel: `teilKgSchluessel`
    // (FNV-1a über JSON(P) ohne die Anspannung und den Huf — sie tragen keine Teile des Wagens; die Wand prüft auch das).
    // Ohne Engine und ohne Zeile (ein Labor-Wagen, den kein Plan fährt): null, dort gilt der Umriss.
    // prettier-ignore
    const TEIL_KG_TAFEL = Object.freeze({"03006e3292a2fb1f":126.213,"05f8d2d3a68577b2":36.933,"0ac8ebebe2e6e226":458.537,"0ec2c20370706cd8":141.8,"177d1fb7af970ac8":179.076,"1cbda0788e88370b":189.159,"22c3c52b01da4b8a":150.549,"26305ad66e2fdc5d":196.442,"28ee37979d09a49e":298.793,"2931ec445bc74589":209.973,"2cd3fb390629acfe":234.376,"36a404e6233a8547":80.845,"36aa90bf565d482e":182.391,"3c9fe1668bb6d5a3":15.392,"47cefcbbe817b8de":245.382,"501399940e4960e5":35.35,"572829f26139622f":82.582,"57a143dc634272ed":37.058,"5f036f2f404500cc":36.612,"63f3d765899926f4":313.356,"6445dd8dc3b2d51a":344.875,"796a18a4e9df1f67":345.42,"7b5f1f214d6ee40e":231.113,"7caf6838dd127e25":109.227,"7d9e65b5658188fe":1238.172,"7ecb1410afc3f3ab":42.17,"83a295341069ff45":245.121,"869bf614a5d3b6d9":296.651,"8a191af49c815893":51.202,"8affbb8d1fedcd6e":183.298,"8b4c26ac226386a9":128.215,"8ca1c048b08c5edf":366.935,"92d6530041f27d6d":197.395,"95c4a3877c3f4ffa":21.617,"962aac0bd83dc87e":212.728,"a9074ef02082dac3":457.747,"aa4bcf90ab8a87f5":166.134,"b51116b3e0082612":207.619,"b9b49e02ebffa7b7":225.657,"c1874a29815e11fc":15.392,"c203c1ec5b2ac1dd":248.624,"c45bd50f7db117c2":496.611,"c5e7c7b80a21ae17":306.26,"c9272f8966f91a84":227.911,"cfee739d811f8ee4":35.609,"d50ad1e2ffe4e171":34.514,"db061ab17f8360b6":331.878,"db756181c73c5010":72.282,"dbfe1a5e04de87b3":161.327,"dcdb96681b0ba5b3":192.316,"de4915de9d09cf27":135.867,"e9ccc2e00fb357cd":36.018,"eb2bb90d6cbe5e8a":247.087,"ee927984fcb5347d":36.242,"f307f5f8f1c8d377":229.539,"f60c4b6ca429ac2b":224.394,"fad92b818217c92c":270.849,"fd6f85a272abe3cf":160.278});
    const TEIL_KG_OHNE = new Set(["anspannung", "huf", "steig"]);
    function teilKgSchluessel(P) {
        const j = JSON.stringify(P, (k, v) => (TEIL_KG_OHNE.has(k) ? undefined : v));
        let a = 0x811c9dc5,
            b = 0x01000193 ^ 0x5bd1e995;
        for (let i = 0; i < j.length; i++) {
            const c = j.charCodeAt(i);
            a = Math.imul(a ^ c, 0x01000193) >>> 0;
            b = Math.imul(b ^ c, 0x5bd1e995) >>> 0;
        }
        return a.toString(16).padStart(8, "0") + b.toString(16).padStart(8, "0");
    }
    // das Buch der Prägung: offen (`teilKgBuch(true)`) schreibt `teilKg` je gewogenen Wagen seinen Schlüssel und seine Zahl
    let TEIL_KG_BUCH = null;
    function teilKgBuch(an) {
        const b = TEIL_KG_BUCH;
        TEIL_KG_BUCH = an ? {} : null;
        return b;
    }
    // DIE WAGEN, DIE DER PLAN FAHREN KANN (`wagenFuer`): je Rezept der Gattung der Schlitten der Frühzeit ({ epoche: 0 }), je
    // Zeile der Zeit und des Raums (`WAGEN_KULTUR`, dazu der Handkarren vor der Rikscha) der Karren — das Equid mit und ohne
    // Jochsattel und Hornhuf. Je Fall { rezept, ov } wie `wagenFuer` ihn gibt; der Leser baut Object.assign({}, s, fx, ov).
    function teilKgFaelle() {
        const ids = new Set(["leiterwagen", "handkarren"]);
        for (const band of Object.values(WAGEN_KULTUR)) for (const raum of Object.values(band)) for (const id of Object.values(raum)) ids.add(id);
        const out = GATTUNGEN.map((g) => ({ rezept: g, ov: { epoche: 0 } }));
        for (const id of ids) {
            const zt = id === "leiterwagen" ? "pferd" : FUHRWERK[id].zieher,
                eq = ZUGTIER[zt] && ZUGTIER[zt].equid,
                je = eq ? [null, { anspannung: "jochsattel" }, { huf: "horn" }, { anspannung: "jochsattel", huf: "horn" }] : [null];
            for (const w of je) out.push({ rezept: "karren", ov: id === "leiterwagen" ? w : Object.assign({ fuhrwerk: id }, w) });
        }
        return out;
    }
    function teilKg(P) {
        if (!P) return null;
        if (P.topo === "boot") {
            const R = P.rumpf || bootRumpf(P);
            return R.masse + R.last;
        }
        if (!TEIL_GESTALT.has(P.topo) || TEIL_MESSUNG) return null; // (während der Messung: die Zahl der Tiere aus dem Umriss — ein Schritt)
        // DER BELADENE WAGEN WIEGT SEINEN LEEREN + DIE LAST (`ladungForm`): die Last trägt ihre Zahl (`lastKg`), nie ihren Bau — so
        // hängt die Zahl der Teile nie an der Fuhre (am Hang des Orts eine andere, `steig`) und die Tafel trägt den leeren Wagen
        // einmal. Der leere ist der, den `ladungForm` wog: dieselben Felder in derselben Folge, das Dach ohne die Last
        if (P.ladung && P.lastKg != null && P.dachLeer != null) {
            const L = Object.assign({}, P, { ladung: null, dach: P.dachLeer });
            for (const k of ["lastKg", "ladungN", "gespannZahl", "dachLeer"]) delete L[k];
            const leer = teilKg(L);
            return leer == null ? null : Math.round((leer + P.lastKg) * 1000) / 1000;
        }
        // ohne Engine (der Ort-Faden): die Zahl der Tafel, nie ein Bau (`TEIL_KG_TAFEL`)
        if (typeof THREE === "undefined") {
            const t = TEIL_KG_TAFEL[teilKgSchluessel(P)];
            return t == null ? null : t;
        }
        const key = JSON.stringify(P);
        if (TEIL_KG.has(key)) {
            if (TEIL_KG_BUCH) TEIL_KG_BUCH[teilKgSchluessel(P)] = TEIL_KG.get(key);
            return TEIL_KG.get(key);
        }
        TEIL_MESSUNG = true;
        const vd = _vd;
        _vd = FAHRZEUG_DETAIL; // gewogen wird die volle Gestalt, nie die gesparte Stufe
        let kg = 0;
        try {
            const g = baueFahrzeug("teilKg", 0, P, 0);
            g.updateMatrixWorld(true);
            const det = (o) => Math.abs(o.matrixWorld.determinant());
            const wiege = (o) => {
                if (o.userData && o.userData.__teilKg != null) return void (kg += o.userData.__teilKg * det(o));
                if (o.isMesh && !TEIL_OHNE.has(o.name)) {
                    const geo = o.geometry.index ? o.geometry : null,
                        p = o.geometry.attributes.position,
                        pos = [],
                        v = new THREE.Vector3();
                    for (let i = 0; i < p.count; i++) v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld), pos.push(v.x, v.y, v.z);
                    const idx = geo ? Array.from(geo.index.array) : Array.from({ length: p.count }, (_, i) => i);
                    kg += stueckKg(pos, idx, 0, idx.length, o.material);
                }
                for (const c of o.children) wiege(c);
            };
            wiege(g);
        } finally {
            TEIL_MESSUNG = false;
            _vd = vd;
        }
        // auf das Gramm (die Zahl der Tafel und die des Baus sind dieselbe; die Folge der Teile kippt sonst ihr letztes Bit)
        kg = Math.round((kg + (P.lastKg || 0)) * 1000) / 1000;
        if (TEIL_KG.size > 64) TEIL_KG.clear();
        TEIL_KG.set(key, kg);
        if (TEIL_KG_BUCH) TEIL_KG_BUCH[teilKgSchluessel(P)] = kg;
        return kg;
    }
    function netz(pos, idx, m) {
        const geo = new THREE.BufferGeometry();
        geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
        geo.setAttribute("uv", new THREE.Float32BufferAttribute(new Array((pos.length / 3) * 2).fill(0), 2));
        geo.setIndex(idx);
        geo.computeVertexNormals();
        const me = new THREE.Mesh(geo, m);
        me.castShadow = me.receiveShadow = true;
        return me;
    }
    // DAS GETEILTE NETZ: EINE Fläche, ihre Dreiecke nach Stoff in Teile (je ein Mesh) — die Normalen aus der ganzen Fläche, damit
    // die Grenze zweier Stoffe keine Kante zeigt; ein Teil mit `wende` trägt die gewendeten Normalen (die Innenseite)
    function teilNetz(pos, teile) {
        const ganz = new THREE.BufferGeometry();
        ganz.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
        ganz.setIndex(teile.filter((t) => !t[2]).flatMap((t) => t[1]));
        ganz.computeVertexNormals();
        const uv = new THREE.Float32BufferAttribute(new Array((pos.length / 3) * 2).fill(0), 2);
        return teile
            .filter((t) => t[1].length)
            .map(([m, idx, wende]) => {
                const geo = new THREE.BufferGeometry(),
                    n = ganz.attributes.normal.clone();
                if (wende) for (let i = 0; i < n.array.length; i++) n.array[i] = -n.array[i];
                geo.setAttribute("position", ganz.attributes.position.clone());
                geo.setAttribute("normal", n);
                geo.setAttribute("uv", uv.clone());
                geo.setIndex(idx);
                const me = new THREE.Mesh(geo, m);
                me.castShadow = me.receiveShadow = true;
                me.userData.blechFest = true;
                me.name = "glashaus";
                return me;
            });
    }
    // DER STRANG: ein Rechteck-Profil (b quer, d in der Ebene senkrecht zum Pfad) entlang eines Pfads — Leiste, Feder-Blatt,
    // Kotflügel, Spriegel, Licht-Linie. `quer` steht senkrecht auf dem Pfad; die Enden sind gedeckelt.
    function strang(pts, quer, b, d, m) {
        const n = pts.length,
            Q = new THREE.Vector3(...quer).normalize(),
            V = pts.map((p) => new THREE.Vector3(...p)),
            t = new THREE.Vector3(),
            nn = new THREE.Vector3(),
            w = new THREE.Vector3(),
            pos = [],
            idx = [];
        for (let i = 0; i < n; i++) {
            t.subVectors(V[Math.min(n - 1, i + 1)], V[Math.max(0, i - 1)]).normalize();
            nn.crossVectors(t, Q).normalize();
            for (const [a, c] of [
                [1, -1],
                [1, 1],
                [-1, 1],
                [-1, -1],
            ]) {
                w.copy(V[i]).addScaledVector(Q, (a * b) / 2).addScaledVector(nn, (c * d) / 2);
                pos.push(w.x, w.y, w.z);
            }
        }
        for (let i = 0; i < n - 1; i++)
            for (let k = 0; k < 4; k++) {
                const a = i * 4 + k,
                    e = i * 4 + ((k + 1) % 4);
                idx.push(a, e, e + 4, a, e + 4, a + 4);
            }
        const s = (n - 1) * 4;
        idx.push(0, 2, 1, 0, 3, 2, s, s + 1, s + 2, s, s + 2, s + 3);
        return netz(pos, idx, m);
    }
    // DAS GITTER: eine Fläche (u längs, v quer) aus fn(u, v) → [x, y, z]; `wende` dreht die Außenseite.
    function gitter(nu, nv, fn, m, wende) {
        const pos = [],
            idx = [];
        for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) pos.push(...fn(i / nu, j / nv));
        for (let i = 0; i < nu; i++)
            for (let j = 0; j < nv; j++) {
                const a = i * (nv + 1) + j,
                    b = a + 1,
                    c = a + nv + 1,
                    d = c + 1;
                if (wende) idx.push(a, c, b, b, c, d);
                else idx.push(a, b, c, b, d, c);
            }
        return netz(pos, idx, m);
    }
    const bogen = (cx, cy, r, a0, a1, n) =>
        Array.from({ length: n + 1 }, (_, i) => {
            const a = a0 + ((a1 - a0) * i) / n;
            return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
        });
    // Die Blattfeder: drei Blätter je Paket, je kürzer; das untere Paket lächelt (Mitte auf der Achse yU, Enden auf yU + h),
    // das obere (elliptisch) runzelt die Stirn bis yU + 2h — halb trägt nur das untere (die Feder des Motorwagens).
    function blattfeder(x, yU, z, len, h, halb, m) {
        const teile = [],
            n = teil(8, 4);
        for (const oben of halb ? [false] : [false, true])
            for (let k = 0; k < 3; k++) {
                const L = (len / 2) * (1 - k * 0.24),
                    pts = [];
                for (let i = 0; i <= n; i++) {
                    const u = -1 + (2 * i) / n;
                    pts.push([x + u * L, oben ? yU + 2 * h - h * u * u + k * 0.014 : yU + h * u * u - k * 0.014, z]);
                }
                teile.push(strang(pts, [0, 0, 1], 0.05, 0.012, m));
            }
        return teile;
    }
    // DAS FALTDACH (Kutsche und Motorwagen): Leder über n Spriegeln, die um EIN Scharnier je Seite (px, py) schwenken — zu
    // (zu = 1) reicht der vorderste Spriegel bis (xVorn, yTop), offen (0) liegen alle gefaltet hinter dem Scharnier; zwischen
    // zwei Spriegeln hängt das Leder durch (die Falten). Der Bogen eines Spriegels ist eine Superellipse vom Fuß (z = ±hw) zum
    // Scheitel; die Rückwand füllt den hintersten.
    function faltdach(px, py, hw, yTop, xVorn, zu, M) {
        const n = 4,
            q = teil(4, 2),
            nv = teil(16, 8),
            th0 = -0.22,
            L0 = (yTop - py) / Math.cos(th0),
            Lf = Math.hypot(xVorn - px, yTop - py),
            thf = Math.atan2(xVorn - px, yTop - py);
        const spr = (u) => {
            const i = Math.min(n - 2, Math.floor(u)),
                f = u - i;
            const at = (k) => {
                const o = k / (n - 1);
                // zu liegt der Scheitel jedes Spriegels auf der Linie des Dachs (yTop: das Leder spannt flach von der Scheibe bis
                // über die Rückbank, Ford Model T 1914) — vorher wuchs die Länge mit dem Winkel, und die mittleren standen als Kuppel
                // bis 0,3 m über dem Dach
                const th = th0 + (thf - th0) * o;
                return [-1.5 + 0.09 * k + (th + 1.5 - 0.09 * k) * zu, L0 + ((yTop - py) / Math.cos(th) - L0) * zu];
            };
            const [a, b] = [at(i), at(i + 1)];
            return [a[0] + (b[0] - a[0]) * f, (a[1] + (b[1] - a[1]) * f) * (1 - 0.05 * Math.sin(Math.PI * f) * zu)];
        };
        const punkt = (u, v, s) => {
            const [th, L] = spr(u),
                phi = Math.PI * v,
                c = Math.cos(phi),
                si = Math.sin(phi);
            const z = hw * s * Math.sign(c) * Math.sqrt(Math.abs(c)),
                y = L * s * Math.sqrt(si);
            return [px + y * Math.sin(th), py + y * Math.cos(th), z];
        };
        const teile = [];
        for (const [s, w] of [
            [1, true],
            [0.985, false],
        ]) {
            teile.push(gitter((n - 1) * q, nv, (u, v) => punkt(u * (n - 1), v, s), M.leder, w));
            teile.push(gitter(1, nv, (r, v) => punkt(0, v, s * (1 - r * zu) + 0.001), M.leder, !w)); // die Rückwand (faltet mit)
        }
        for (let k = 0; k < n; k++) {
            const [th] = spr(k),
                pts = Array.from({ length: nv + 1 }, (_, j) => punkt(k, j / nv, 1.012));
            teile.push(strang(pts, [Math.cos(th), -Math.sin(th), 0], 0.035, 0.022, M.holzDunkel)); // der Spriegel
        }
        for (const sd of [-1, 1]) teile.push(C(px, py, sd * (hw + 0.02), "z", 0.045, 0.02, M.messing, 14)); // das Scharnier
        // DIE PERSENNING (offen, zu < 0,25): gefaltet liegt das Leder nie als Fächer aus Spriegeln, sondern als gerollter Balg
        // über dem Stapel — ein Schlauch entlang des mittleren Spriegels, eine Rolle, die den Stapel deckt (am Scharnier
        // knapp, am Scheitel um die Hälfte dicker — nie ein Horn), im Stoff des Leders (dasselbe Mesh, kein Befehl mehr)
        if (zu < 0.25) {
            const um = (n - 1) / 2,
                [thm] = spr(um),
                Qn = new THREE.Vector3(Math.cos(thm), -Math.sin(thm), 0),
                spreiz = L0 * Math.abs(spr(n - 1)[0] - spr(0)[0]),
                mitte = (v) => new THREE.Vector3(...punkt(um, Math.max(0, Math.min(1, v)), 1)),
                T = new THREE.Vector3(),
                N = new THREE.Vector3(),
                pv = new THREE.Vector3();
            teile.push(
                gitter(
                    nv,
                    teil(10, 6),
                    (v, w) => {
                        T.subVectors(mitte(v + 0.01), mitte(v - 0.01)).normalize();
                        N.crossVectors(T, Qn).normalize();
                        const a = 0.045 + 0.3 * spreiz * (0.5 + 0.5 * Math.sqrt(Math.sin(Math.PI * v))),
                            ph = 2 * Math.PI * w;
                        pv.copy(mitte(v))
                            .addScaledVector(Qn, a * Math.cos(ph))
                            .addScaledVector(N, 0.075 * Math.sin(ph));
                        return [pv.x, pv.y, pv.z];
                    },
                    M.leder,
                    false
                )
            );
        }
        return baugruppe("verdeck", teile);
    }

    // ── DIE KUTSCHE (Stufe 2) — DIE BERLINE (omen-d zeit1; Vorbild KHM Wien Wagenburg W 7, Rokoko-Berline um 1740, L. 600 cm,
    // H. 270 cm): der geschlossene Kasten mit Fenstern in Tür und Seiten hängt zwischen dem hohen Hinterrad und dem kleinen
    // Vorderrad über dem Langbaum, auf dem Dach der Aufsatz mit der Krone; vorn über der Vorderachse der Bock mit Behang und dem
    // langen Fußbrett samt Spritzleder, hinten das Brett der Bedienten über dem Koffer und den C-Federn. Offen (Verdeck < 0,5)
    // trägt der Kasten das Faltdach wie zuvor.
    function bauKutsche(H, P, ctx) {
        const S = scal(H, P),
            Q = epocheStoff,
            M = { leder: Q("leder"), holz: Q("holz"), holzDunkel: Q("holzDunkel"), messing: Q("messing"), eisen: Q("eisen") };
        const lack = ctx.bodyMat,
            rR = H.HUB_RL[1],
            rF = H.HUB_FL[1],
            hzR = Math.abs(H.HUB_FL[2]),
            { fAx, rAx } = S;
        const kb = Math.min(hzR - 0.2, S.bw - 0.05),
            x0 = P.kabineMitte - P.kabineLaenge / 2,
            x1 = P.kabineMitte + P.kabineLaenge / 2,
            yK = S.ySill,
            yF = yK + 0.17,
            yG = S.yBelt,
            fl = 0.08,
            zu = P.verdeck != null ? Math.max(0, Math.min(1, P.verdeck)) : 1,
            berline = zu >= 0.5,
            yD = Math.max(S.yRoof, yG + 0.5);
        const nb = teil(14, 6),
            bauch = Array.from({ length: nb + 1 }, (_, i) => {
                const t = i / nb;
                return [x0 + (x1 - x0) * t, yF - (yF - yK) * Math.pow(Math.sin(Math.PI * t), 0.6)];
            });
        // der Kasten: der Bauch massiv bis zum Boden, darüber die Wände (Seiten, Stirn, Rücken), Leisten und Beschläge
        const form = new THREE.Shape();
        form.moveTo(bauch[0][0], bauch[0][1]);
        for (const [x, y] of bauch.slice(1)) form.lineTo(x, y);
        const unten = new THREE.Mesh(new THREE.ExtrudeGeometry(form, { depth: 2 * kb, bevelEnabled: false, curveSegments: 1 }), lack);
        unten.position.z = -kb;
        const wand = new THREE.Shape();
        wand.moveTo(x0, yF);
        wand.lineTo(x1, yF);
        wand.lineTo(x1 + fl * 0.5, yG);
        wand.lineTo(x0 - fl, yG);
        const xd = P.kabineMitte,
            dw = Math.min(0.34, (x1 - x0) * 0.22),
            yTop = berline ? yD - 0.05 : yG - 0.05;
        // DIE OBERE WAND DER BERLINE: von der Gürtelleiste bis unter das Dach, je Seite drei Fenster (die Tür und die zwei
        // Seitenfenster), die Stirn vorn und der Rücken voll
        const fenster = [
            [xd - dw + 0.06, xd + dw - 0.06],
            [x0 + 0.1, xd - dw - 0.08],
            [xd + dw + 0.08, x1 - 0.08],
        ].filter(([a, b]) => b - a > 0.12);
        const oben = new THREE.Shape();
        oben.moveTo(x0 - fl, yG);
        oben.lineTo(x1 + fl * 0.5, yG);
        oben.lineTo(x1 + fl * 0.3, yD);
        oben.lineTo(x0 - fl * 0.6, yD);
        for (const [a, b] of fenster) {
            const loch = new THREE.Path();
            loch.moveTo(a, yG + 0.1);
            loch.lineTo(b, yG + 0.1);
            loch.lineTo(b, yD - 0.1);
            loch.lineTo(a, yD - 0.1);
            oben.holes.push(loch);
        }
        const kasten = [unten];
        for (const sd of [-1, 1]) {
            const w = new THREE.Mesh(new THREE.ExtrudeGeometry(wand, { depth: 0.04, bevelEnabled: false }), lack);
            w.position.z = sd > 0 ? kb - 0.04 : -kb;
            kasten.push(w);
            if (berline) {
                const o = new THREE.Mesh(new THREE.ExtrudeGeometry(oben, { depth: 0.04, bevelEnabled: false }), lack);
                o.position.z = sd > 0 ? kb - 0.04 : -kb;
                kasten.push(o);
                for (const [a, b] of fenster) kasten.push(B((a + b) / 2, (yG + yD) / 2, sd * (kb - 0.02), (b - a) / 2, (yD - yG) / 2 - 0.1, 0.004, ctx.M.glass));
            }
            const zO = sd * (kb + 0.006);
            kasten.push(strang(bauch.map(([x, y]) => [x, y + 0.05, zO]), [0, 0, sd], 0.012, 0.035, M.holzDunkel)); // die Leiste des Bauchs
            kasten.push(
                strang(
                    [
                        [xd - dw, yK + 0.07, zO],
                        [xd - dw, yTop, zO],
                        [xd + dw, yTop, zO],
                        [xd + dw, yK + 0.07, zO],
                    ],
                    [0, 0, sd],
                    0.012,
                    0.03,
                    M.holzDunkel
                )
            ); // der Rahmen der Tür
            kasten.push(B(xd + dw - 0.08, yG - 0.2, sd * (kb + 0.02), 0.035, 0.012, 0.012, M.messing)); // der Griff
            for (const y of [yK + 0.2, yG - 0.15]) kasten.push(B(xd - dw + 0.06, y, sd * (kb + 0.012), 0.08, 0.012, 0.006, M.messing)); // die Bänder
            kasten.push(B((x0 + x1) / 2 - fl * 0.25, yG, sd * (kb - 0.02), (x1 - x0) / 2 + fl * 0.75, 0.014, 0.03, M.messing)); // die Gürtelleiste
            for (const x of [x0 - fl, x1 + fl * 0.5]) kasten.push(B(x, yG, sd * kb, 0.03, 0.03, 0.03, M.messing)); // die Eckbeschläge
            kasten.push(strang([[xd, yK + 0.04, sd * kb], [xd, yK - 0.16, sd * (kb + 0.1)]], [0, 0, 1], 0.03, 0.02, M.eisen));
            kasten.push(B(xd, yK - 0.17, sd * (kb + 0.12), 0.1, 0.012, 0.07, M.eisen)); // der Tritt
        }
        for (const [xa, xb] of [
            [x1, x1 + fl * 0.5],
            [x0, x0 - fl],
        ])
            kasten.push(B((xa + xb) / 2, (yF + yG) / 2, 0, 0.02, Math.hypot(xb - xa, yG - yF) / 2, kb, lack, Math.atan2(xa - xb, yG - yF)));
        // die Stirn und der Rücken oben, das Dach mit Gesims, der Aufsatz mit der Krone
        const dach = [];
        if (berline) {
            kasten.push(B(x1 + fl * 0.4, (yG + yD) / 2, 0, 0.02, (yD - yG) / 2, kb - 0.02, lack));
            kasten.push(B(x0 - fl * 0.8, (yG + yD) / 2, 0, 0.02, (yD - yG) / 2, kb - 0.02, lack));
            const xm = (x0 + x1) / 2 - fl * 0.2,
                hl = (x1 - x0) / 2 + fl;
            dach.push(B(xm, yD + 0.025, 0, hl + 0.04, 0.025, kb + 0.05, lack));
            dach.push(dome(xm, yD + 0.05, 0, hl, 0.06, kb, lack, 0.04));
            dach.push(B(xm, yD + 0.05, 0, hl + 0.045, 0.012, kb + 0.055, M.messing)); // das Gesims
            // der Wagen der Stadt (FUHRWERK `krone: false`: die Stadtkutsche, der Brougham) trägt keinen Aufsatz mit Krone
            if (P.krone !== false) {
                dach.push(B(xm, yD + 0.15, 0, Math.min(0.42, hl * 0.4), 0.05, kb * 0.6, lack)); // der Aufsatz
                dach.push(C(xm, yD + 0.24, 0, "y", 0.2, 0.08, M.messing, teil(14, 8))); // der Reif der Krone
                for (let i = 0; i < 5; i++) {
                    const a = (Math.PI * 2 * i) / 5;
                    dach.push(dot([xm + 0.18 * Math.cos(a), yD + 0.31, 0.18 * Math.sin(a)], M.messing, 0.035));
                }
                dach.push(dot([xm, yD + 0.36, 0], M.messing, 0.05));
            }
        }
        // der Bock über der Vorderachse: der Kasten mit dem Behang, Polster, Lehne, das lange Fußbrett mit dem Spritzleder,
        // die Stützen zum Langbaum
        const yS = yG + 0.3,
            xBa = x1 + fl,
            xBe = fAx + 0.4,
            xB = (xBa + xBe) / 2,
            yBh = Math.max(rF + 0.35, yS - 0.62),
            bb = kb * 0.82;
        const bock = [
            B(xB, (yBh + yS) / 2, 0, (xBe - xBa) / 2, (yS - yBh) / 2, bb, lack), // der Kasten unter dem Behang
            B(xB, yBh + 0.02, 0, (xBe - xBa) / 2 + 0.01, 0.02, bb + 0.01, M.messing), // die Fransen
            B(xB + 0.05, yS + 0.03, 0, (xBe - xBa) / 2 - 0.05, 0.05, bb + 0.02, M.leder),
            B(xBa + 0.06, yS + 0.2, 0, 0.03, 0.16, bb, M.leder, -0.18),
            strang(
                [
                    [xBe - 0.05, yBh + 0.08, 0],
                    [xBe + 0.7, yBh + 0.12, 0],
                    [xBe + 0.92, yBh + 0.3, 0],
                    [xBe + 0.97, yBh + 0.5, 0],
                ],
                [0, 0, 1],
                bb * 2,
                0.03,
                M.leder
            ),
            B(xBe + 0.4, yBh + 0.11, 0, 0.36, 0.012, bb * 0.95, M.holzDunkel),
        ];
        for (const sd of [-1, 1]) {
            const z = sd * bb * 0.8;
            bock.push(strang([[x1 + fl * 0.3, yF + 0.05, z], [xBa + 0.1, yBh, z]], [0, 0, 1], 0.04, 0.035, M.eisen));
            bock.push(strang([[xBe - 0.1, yBh, z], [fAx + 0.05, (yBh + rF) / 2, z], [fAx - 0.02, rF + 0.2, z]], [0, 0, 1], 0.04, 0.035, M.eisen));
            bock.push(strang([[xBe, yBh + 0.05, z], [xBe + 0.55, yBh + 0.1, z]], [0, 0, 1], 0.03, 0.03, M.eisen)); // der Träger des Fußbretts
        }
        // die Laternen am Bock: Messing-Gehäuse, Glut-Scheibe, Dach und Arm
        const laternen = [-1, 1].map((sd) => {
            const z = sd * (bb + 0.12),
                y = yS - 0.05;
            return baugruppe("laterne", [
                B(xBe + 0.02, y, z, 0.055, 0.09, 0.055, M.messing),
                B(xBe + 0.07, y, z, 0.008, 0.07, 0.04, Q("laterne")),
                C(xBe + 0.02, y + 0.12, z, "y", 0.045, 0.05, M.messing, 10),
                B(xBe - 0.04, y - 0.05, sd * (bb + 0.04), 0.012, 0.012, 0.08, M.eisen),
            ]);
        });
        // der Unterwagen: Achsen, Blattfedern, der Langbaum tief zwischen den Rädern, der Drehschemel vorn, hinten die C-Federn,
        // der Koffer und das Brett der Bedienten. DAS BRETT STEHT ÜBER DEM RAD (Kutsche 1700, das Hinterrad Ø 1,6 m der Berline
        // KHM W 7): die Bedienten stehen hinten auf den Stützen der C-Federn über dem Scheitel des Hinterrads, der Koffer sitzt auf
        // dem Brett am Rücken des Kastens — bis hier hing beides 0,32 m über dem Boden des Kastens (1,04 m) quer durch die Scheibe
        // des Rads (Ø 1,6 m, Scheitel 1,6 m): von der Seite liefen Koffer und Brett mitten durch die Speichen
        const hF = 0.08,
            yL = Math.max(0.62, rF + 0.18),
            xH = rAx - Math.max(0.6, rR * 1.15),
            yBr = Math.max(yF + 0.32, 2 * rR + 0.04),
            unter = [
                C(rAx, rR, 0, "z", 0.035, 2 * hzR - 0.1, M.eisen, 10),
                C(fAx, rF, 0, "z", 0.035, 2 * hzR - 0.1, M.eisen, 10),
                B(rAx, rR + 0.03 + 2 * hF, 0, 0.045, 0.03, kb * 0.9, M.holzDunkel),
                new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.02, teil(6, 3), teil(24, 10)), M.eisen),
                strang(
                    [
                        [xH + 0.1, rR + 0.02, 0],
                        [rAx + 0.2, rR - 0.02, 0],
                        [x0 + 0.3, yL, 0],
                        [x1 - 0.2, yL, 0],
                        [fAx + 0.3, rF + 0.2, 0],
                    ],
                    [0, 0, 1],
                    0.08,
                    0.09,
                    M.holzDunkel
                ),
                B(x0 - 0.2, yBr + 0.145, 0, 0.17, 0.12, kb * 0.7, M.holzDunkel), // der Koffer auf dem Brett am Rücken des Kastens, schmaler als die Riemen (0,8 kb)
                B((xH + x0) / 2, yBr, 0, (x0 - xH) / 2, 0.025, kb * 0.9, M.holz), // das Brett der Bedienten
            ];
        unter[3].rotation.x = Math.PI / 2;
        unter[3].position.set(fAx, rF + 0.03 + 2 * hF + 0.02, 0);
        for (const sd of [-1, 1]) {
            const z = sd * kb * 0.8;
            unter.push(...blattfeder(rAx, rR + 0.03, z, 0.8, hF, false, M.eisen));
            unter.push(...blattfeder(fAx, rF + 0.03, sd * kb * 0.7, 0.7, hF, false, M.eisen));
            // die C-Feder: vom Langbaum hinter der Achse hoch und nach vorn, ein Riemen trägt den Kasten
            unter.push(strang([[rAx - 0.15, rR + 0.05, z], [xH + 0.15, rR + 0.15, z], [xH + 0.05, yBr + 0.05, z], [xH + 0.25, yBr + 0.3, z], [x0 - 0.15, yBr + 0.28, z]], [0, 0, 1], 0.05, 0.05, M.eisen)); // prettier-ignore
            unter.push(strang([[x0 - 0.15, yBr + 0.28, z], [x0 + 0.1, yF + 0.05, z]], [0, 0, 1], 0.06, 0.012, M.leder)); // der Riemen
            unter.push(B(xH + 0.06, yBr + 0.25, z, 0.02, 0.25, 0.02, M.messing)); // der Griff der Bedienten
        }
        const innen = new THREE.Group();
        // die Bänke im Kasten, gegeneinander (vis-à-vis): Sockel, Polster, Lehne an der Wand
        for (const [x, sd] of [
            [x0 + 0.28, -1],
            [x1 - 0.24, 1],
        ])
            innen.add(
                baugruppe("bank", [
                    B(x, yF + 0.17, 0, 0.2, 0.17, kb - 0.06, M.holzDunkel),
                    B(x, yF + 0.37, 0, 0.21, 0.04, kb - 0.07, M.leder),
                    B(x + sd * 0.19, yF + 0.6, 0, 0.04, 0.2, kb - 0.07, M.leder, sd * 0.12),
                ])
            );
        innen.add(baugruppe("boden", [B((x0 + x1) / 2, yF + 0.005, 0, (x1 - x0) / 2, 0.005, kb - 0.04, M.holzDunkel)]));
        const aussen = new THREE.Group();
        aussen.add(baugruppe("kasten", kasten));
        aussen.add(baugruppe("bock", bock));
        for (const l of laternen) aussen.add(l);
        aussen.add(baugruppe("unterwagen", unter));
        // das Verdeck: die Berline trägt ihr festes Dach mit dem Aufsatz, die offene Kutsche das Faltdach
        aussen.add(berline ? baugruppe("verdeck", dach) : faltdach(x0 + 0.2, yG - 0.1, kb + 0.03, S.yRoof, P.kabineMitte + 0.1, zu, M));
        return { innen, aussen };
    }

    // ── DER MOTORWAGEN (Stufe 3, ~1905–1925): Leiterrahmen über halbelliptischen Federn, vorn hoch der Messing-Kühler mit
    // senkrechtem Grill, die lange schmale Haube bis zur Spritzwand, die aufrechte Scheibe, die offene Wanne mit zwei hohen
    // Bänken, das steile Lenkrad, freie Kotflügel über den Rädern mit dem Trittbrett dazwischen, die Scheinwerfer-Töpfe.
    function bauMotorwagen(H, P, ctx) {
        const S = scal(H, P),
            Q = epocheStoff,
            M = { leder: Q("leder"), holz: Q("holz"), holzDunkel: Q("holzDunkel"), messing: Q("messing"), eisen: Q("eisen") };
        const lack = ctx.bodyMat,
            T = ctx.M,
            rR = H.HUB_RL[1],
            rF = H.HUB_FL[1],
            hzR = Math.abs(H.HUB_FL[2]),
            { fAx, rAx, noseX, tailX } = S;
        const kb = Math.min(hzR - 0.24, S.bw - 0.04),
            yG = S.yBelt,
            yR = Math.max(P.fahrhoehe + 0.08, Math.max(rF, rR) + 0.16),
            yFl = yR + 0.16,
            xS = P.kabineMitte + P.kabineLaenge / 2,
            xT = P.kabineMitte - P.kabineLaenge / 2,
            hwH = Math.max(0.22, kb * 0.38),
            xK = fAx - 0.02,
            hwK = hwH + 0.03,
            yK = yG + (P.ahn === "renner" ? 0.03 : 0.1); // der Kühler des Renners steht nur knapp über seiner niedrigen Haube
        // DER AHN (`ahn`, im Rezept; die Zeit trägt ihn unverändert): der Sportwagen stammt vom RENNER ab (Mercer Raceabout
        // 1911, Stutz Bearcat 1912: „no doors, no windshield, a monocle glass, two bucket seats and a round fuel tank behind
        // them“) — die anderen Gattungen vom Tourenwagen mit Wanne
        const renner = P.ahn === "renner",
            liefer = P.ahn === "liefer",
            pritsche = P.ahn === "pritsche",
            zFahrer = -kb * 0.45;
        const rahmen = [];
        for (const sd of [-1, 1]) {
            rahmen.push(B((noseX + tailX) / 2, yR, sd * (kb - 0.14), (noseX - tailX) / 2 - 0.05, 0.055, 0.03, M.eisen));
            rahmen.push(...blattfeder(fAx, rF + 0.03, sd * (kb - 0.14), 0.75, yR - 0.055 - rF - 0.03, true, M.eisen));
            rahmen.push(...blattfeder(rAx, rR + 0.03, sd * (kb - 0.14), 0.9, yR - 0.055 - rR - 0.03, true, M.eisen));
        }
        for (const x of [noseX - 0.08, xS, rAx, tailX + 0.08]) rahmen.push(B(x, yR, 0, 0.03, 0.045, kb - 0.14, M.eisen));
        rahmen.push(B(fAx, rF, 0, 0.03, 0.04, hzR - 0.05, M.eisen), C(rAx, rR, 0, "z", 0.035, 2 * hzR - 0.1, M.eisen, 10));
        rahmen.push(dot([rAx, rR, 0], M.eisen, 0.12));
        // der Kühler: Messing-Schale, dunkler Block, senkrechte Stäbe, Verschluss
        const yk0 = yR + 0.04,
            hk = (yK - yk0) / 2,
            kuehler = [
                B(xK, yk0 + hk, hwK - 0.025, 0.06, hk, 0.025, M.messing),
                B(xK, yk0 + hk, -hwK + 0.025, 0.06, hk, 0.025, M.messing),
                B(xK, yK - 0.03, 0, 0.06, 0.03, hwK, M.messing),
                B(xK, yk0 + 0.03, 0, 0.06, 0.03, hwK, M.messing),
                B(xK, yk0 + hk, 0, 0.045, hk - 0.05, hwK - 0.05, T.grille),
                C(xK, yK + 0.035, 0, "y", 0.035, 0.05, M.messing, 12),
            ];
        const nG = teil(9, 5);
        for (let i = 0; i < nG; i++)
            kuehler.push(B(xK + 0.05, yk0 + hk, -hwK + 0.06 + ((2 * hwK - 0.12) * i) / (nG - 1), 0.006, hk - 0.06, 0.006, M.messing));
        // die Haube: gewölbter Deckel, Seiten mit Luftschlitzen
        const hl = (xK - 0.06 - xS) / 2,
            hx = xS + hl,
            hy0 = yR + 0.05,
            hy1 = yG - 0.06;
        const haube = [dome(hx, hy1, 0, hl, 0.02, hwH, lack, 0.05)];
        for (const sd of [-1, 1]) {
            haube.push(B(hx, (hy0 + hy1) / 2, sd * hwH, hl, (hy1 - hy0) / 2, 0.012, lack));
            for (let i = 0; i < 7; i++) haube.push(B(hx - hl * 0.6 + (hl * 1.2 * i) / 6, (hy0 + hy1) / 2 + 0.04, sd * (hwH + 0.012), 0.008, (hy1 - hy0) * 0.28, 0.004, T.grille));
        }
        // Spritzwand, Scheibe, Wanne, Rücken, Gepäckkasten
        const monokel = () => {
            const ring = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.012, teil(6, 3), teil(20, 8)), M.messing);
            ring.rotation.y = Math.PI / 2;
            ring.position.set(xS + 0.1, yG + 0.12, zFahrer);
            return [C(xS + 0.1, yG + 0.12, zFahrer, "x", 0.125, 0.006, T.glass, teil(20, 8)), ring, B(xS + 0.1, yG - 0.01, zFahrer, 0.012, 0.07, 0.012, M.messing)];
        };
        // die Scheibe: unter dem geschlossenen Verdeck reicht ihr Rahmen bis an das Dach (das Leder ist an ihm festgeschnallt)
        const zu = P.verdeck != null ? Math.max(0, Math.min(1, P.verdeck)) : 0,
            hS = zu >= 0.5 && !renner && !liefer ? Math.max(0.6, S.yRoof - yG - 0.012) : 0.6;
        const ws = renner ? monokel() : [
            B(xS + 0.012, yG + hS / 2, 0, 0.004, hS / 2 - 0.03, kb - 0.08, T.glass),
            B(xS + 0.012, yG + hS, 0, 0.014, 0.014, kb - 0.06, M.messing),
            B(xS + 0.012, yG + hS / 2, 0, 0.012, 0.01, kb - 0.06, M.messing),
        ];
        for (const sd of [-1, 1]) if (!renner) ws.push(B(xS + 0.012, yG + hS / 2, sd * (kb - 0.06), 0.014, hS / 2 + 0.01, 0.014, M.messing));
        // der Renner: der Boden auf dem Rahmen, die Spritzwand bis zur Haube, der runde Tank quer hinter den Sitzen (Messing-
        // Bänder, der Deckel oben), das Reserverad stehend am Ende des Rahmens
        // (omen-d zeit1) der Tank dicht hinter den Lehnen, das Reserverad stehend in der Länge dahinter auf dem Ende des Rahmens —
        // in der Seitenansicht der Kreis hinter dem Tank (Stutz Bearcat, Mercer Raceabout); vorher stand es quer
        const rTank = 0.22,
            yTank = yR + 0.3,
            xTank = xS - 0.87 - rTank,
            rRes = Math.min(rR, 0.42), // das Reserverad trägt das Maß des Renners, nie das des Kutschenrads (Zwischen-Epoche 2,5)
            xRes = xTank - rTank - 0.03 - rRes;
        const reserve = () => {
            const t = new THREE.Mesh(new THREE.TorusGeometry(rRes - 0.05, 0.05, teil(8, 4), teil(24, 10)), T.tire);
            t.position.set(xRes, yR + rRes - 0.06, 0);
            return [t, B((xRes + xTank) / 2, yR + 0.07, 0, (xTank - xRes) / 2 + 0.05, 0.03, 0.06, M.eisen), C(xRes, yR + rRes - 0.06, 0, "z", 0.06, 0.14, M.messing, 10)];
        };
        const wanne = renner
            ? [
                  B((xS + xTank) / 2, yR + 0.07, 0, (xS - xTank) / 2, 0.015, kb - 0.08, M.holzDunkel),
                  B(xS, (yR + yG) / 2, 0, 0.02, (yG - yR) / 2, kb - 0.06, lack),
                  C(xTank, yTank, 0, "z", rTank, 2 * kb * 0.86, lack, teil(18, 8)),
                  C(xTank, yTank, kb * 0.5, "z", rTank + 0.008, 0.03, M.messing, teil(18, 8)),
                  C(xTank, yTank, -kb * 0.5, "z", rTank + 0.008, 0.03, M.messing, teil(18, 8)),
                  C(xTank, yTank + rTank + 0.02, kb * 0.3, "y", 0.045, 0.05, M.messing, 10),
                  ...reserve(),
              ]
            : [
            B(xS, (yR + yG) / 2 + 0.03, 0, 0.02, (yG - yR) / 2 + 0.03, kb, M.holz),
            B(xS + 0.01, yG + 0.03, 0, 0.03, 0.012, kb, M.messing),
            B((xS + xT) / 2, (yR + yFl) / 2, 0, (xS - xT) / 2, (yFl - yR) / 2, kb - 0.02, lack),
            B(xT - 0.02, (yR + yG) / 2 + 0.06, 0, 0.03, (yG - yR) / 2 + 0.06, kb, lack, 0.12),
            B((xT + tailX) / 2 + 0.03, yR + 0.2, 0, (xT - tailX) / 2 - 0.06, 0.15, kb * 0.8, M.holzDunkel),
        ];
        // der Lieferwagen (Ford Model T Delivery 1912, der Kastenwagen der Post): vorn der Fahrer offen unter dem Dach, die Wand
        // halbhoch; dahinter der geschlossene Kasten bis zum Ende des Rahmens, sein Dach reicht über den Fahrer, zwei Pfosten
        // tragen es an der Spritzwand; Leisten auf den Seiten, die Fuge der Hecktür
        if (liefer) {
            const xK1 = tailX + 0.04,
                xK0 = Math.max(xK1 + 0.6, xS - 0.85),
                yK0 = yR + 0.06,
                yK1 = Math.max(S.yRoof, yG + 0.75),
                teile = [
                    B((xS + xK0) / 2, yR + 0.07, 0, (xS - xK0) / 2, 0.015, kb - 0.04, M.holzDunkel),
                    B(xS, (yR + yG) / 2, 0, 0.02, (yG - yR) / 2, kb - 0.04, lack),
                    B((xK0 + xK1) / 2, (yK0 + yK1) / 2, 0, (xK0 - xK1) / 2, (yK1 - yK0) / 2, kb + 0.02, lack),
                    B((xS - 0.05 + xK1) / 2, yK1 + 0.02, 0, (xS - 0.05 - xK1) / 2, 0.02, kb + 0.06, M.holzDunkel),
                    B(xK1 - 0.005, (yK0 + yK1) / 2, 0, 0.006, (yK1 - yK0) / 2 - 0.04, 0.006, M.holzDunkel),
                ];
            for (const sd of [-1, 1]) {
                teile.push(B((xS + xK0) / 2, (yR + yFl) / 2 + 0.1, sd * (kb - 0.02), (xS - xK0) / 2, (yFl - yR) / 2 + 0.1, 0.02, lack));
                teile.push(B(xS - 0.02, (yG + yK1) / 2, sd * (kb + 0.02), 0.025, (yK1 - yG) / 2 + 0.01, 0.02, M.holzDunkel)); // der Pfosten auf der Spritzwand
                for (const h of [0.3, 0.62]) teile.push(B((xK0 + xK1) / 2, yK0 + (yK1 - yK0) * h, sd * (kb + 0.025), (xK0 - xK1) / 2 - 0.03, 0.012, 0.006, M.holzDunkel));
            }
            wanne.splice(0, wanne.length, ...teile);
        }
        // der Pick-up (Ford Model T Runabout mit Pick-up-Kasten 1925 — The Henry Ford: der Kasten aus Stahl „56 inches long by 40-3/4
        // inches wide", ab Werk, die Klappe verstellbar, vier Rungentaschen): vorn der Runabout mit EINEM Sitz unter dem Verdeck,
        // dahinter von der Lehne bis ans Heck der Kasten auf dem Rahmen — seine Wände 0,36 m hoch (GEWÄHLT), oben ein Eisenband
        if (pritsche) {
            const xK0 = xT - 0.03,
                xK1 = tailX,
                kw = Math.min(kb, 0.5175 + 0.012),
                yB0 = yR + 0.075,
                yB1 = yB0 + 0.36;
            wanne.splice(
                0,
                wanne.length,
                B((xS + xT) / 2, yR + 0.07, 0, (xS - xT) / 2, 0.015, kb - 0.04, M.holzDunkel),
                B(xS, (yR + yG) / 2, 0, 0.02, (yG - yR) / 2, kb - 0.04, lack),
                B(xT - 0.01, (yR + yG) / 2 + 0.06, 0, 0.025, (yG - yR) / 2 + 0.06, kb, lack),
                B((xK0 + xK1) / 2, yB0, 0, (xK0 - xK1) / 2, 0.018, kw, M.holzDunkel),
                B(xK0 - 0.012, (yB0 + yB1) / 2, 0, 0.012, (yB1 - yB0) / 2, kw, lack),
                B(xK1 + 0.012, (yB0 + yB1) / 2, 0, 0.012, (yB1 - yB0) / 2, kw, lack)
            );
            for (const sd of [-1, 1]) {
                wanne.push(B((xK0 + xK1) / 2, (yB0 + yB1) / 2, sd * kw, (xK0 - xK1) / 2, (yB1 - yB0) / 2, 0.012, lack));
                wanne.push(B((xK0 + xK1) / 2, yB1, sd * (kw + 0.01), (xK0 - xK1) / 2 + 0.01, 0.014, 0.02, M.eisen)); // das Band oben
                for (const x of [xK0 - 0.08, xK1 + 0.08]) wanne.push(B(x, yB1 - 0.06, sd * (kw + 0.028), 0.03, 0.06, 0.016, M.eisen)); // die Rungentaschen
            }
        }
        for (const sd of renner || liefer ? [] : [-1, 1]) {
            const z = sd * (kb - 0.02);
            wanne.push(B((xS + xT) / 2, (yR + yG) / 2 + 0.03, z, (xS - xT) / 2, (yG - yR) / 2 + 0.03, 0.02, lack));
            wanne.push(C((xS + xT) / 2, yG + 0.06, z, "x", 0.03, xS - xT, M.leder, 10)); // der Wulst
            for (const [a, b] of [
                [xS - 0.15, xS - 0.75],
                [xT + 0.12, xT + 0.7],
            ])
                wanne.push(strang([[a, yR + 0.1, sd * (kb + 0.006)], [a, yG - 0.04, sd * (kb + 0.006)], [b, yG - 0.04, sd * (kb + 0.006)], [b, yR + 0.1, sd * (kb + 0.006)]], [0, 0, sd], 0.008, 0.02, T.grille));
        }
        const innen = new THREE.Group();
        // der Renner: zwei Schalensitze nebeneinander, niedrig auf dem Boden, die Lehne als halbe Schale
        const lederSchale = renner ? M.leder.clone() : null; // die offene Schale zeigt beide Seiten — eigener Stoff, das Leder der Zeit bleibt einseitig
        if (lederSchale) lederSchale.side = THREE.DoubleSide;
        for (const sd of renner ? [-1, 1] : []) {
            const z = sd * kb * 0.45,
                schale = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.2, 0.42, teil(14, 6), 1, true, Math.PI * 0.5, Math.PI), lederSchale);
            schale.position.set(xS - 0.62, yR + 0.33, z);
            innen.add(baugruppe("bank", [B(xS - 0.5, yR + 0.13, z, 0.2, 0.05, 0.19, M.leder), schale]));
        }
        for (const [x, hoch] of renner ? [] : liefer || pritsche ? [[xS - 0.5, 0.3]] : [
            [xS - 0.5, 0.3],
            [xT + 0.42, 0.4],
        ])
            innen.add(
                baugruppe("bank", [
                    B(x, yFl + 0.2, 0, 0.22, 0.07, kb - 0.08, M.leder),
                    B(x - 0.22, yFl + 0.27 + hoch / 2, 0, 0.05, hoch / 2 + 0.06, kb - 0.08, M.leder, -0.1),
                ])
            );
        // das Lenkrad: steile Säule vom Boden an der Spritzwand, das Rad senkrecht auf ihr
        const zL = zFahrer,
            a = new THREE.Vector3(xS - 0.06, yFl, zL),
            e = new THREE.Vector3(xS - 0.4, yG + 0.16, zL),
            dir = e.clone().sub(a).normalize();
        const rad = new THREE.Group();
        rad.add(new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.016, teil(6, 3), teil(24, 10)), M.holz));
        for (let i = 0; i < 3; i++) {
            const sp = box(0.17, 0.02, 0.012, M.messing);
            sp.rotation.z = (i * Math.PI * 2) / 3;
            sp.position.set(Math.cos(sp.rotation.z) * 0.085, Math.sin(sp.rotation.z) * 0.085, 0);
            rad.add(sp);
        }
        rad.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir);
        rad.position.copy(e);
        innen.add(baugruppe("lenkrad", [strang([a.toArray(), e.toArray()], [0, 0, 1], 0.035, 0.035, M.eisen), rad]));
        // die Kotflügel je Seite (frei über dem Rad, vorn und hinten bis zum Trittbrett) und das Trittbrett
        const yRB = yR - 0.03,
            xRB1 = fAx - rF - 0.18,
            xRB0 = rAx + rR + 0.12,
            nk = teil(12, 6);
        const fluegel = [-1, 1].map((sd) => {
            const z = sd * hzR,
                vorn = renner ? bogen(fAx, rF, rF + 0.06, 0.45, Math.PI - 0.15, nk).map(([x, y]) => [x, y, z]) : bogen(fAx, rF, rF + 0.08, 0.2, Math.PI - 0.55, nk).map(([x, y]) => [x, y, z]),
                hinten = renner ? bogen(rAx, rR, rR + 0.06, Math.PI - 0.3, 0.6, nk).map(([x, y]) => [x, y, z]) : bogen(rAx, rR, rR + 0.08, Math.PI - 0.5, 0.25, nk).map(([x, y]) => [x, y, z]);
            if (!renner) {
                vorn.push([xRB1, yRB + 0.01, z]);
                hinten.unshift([xRB0, yRB + 0.01, z]);
            }
            return baugruppe("kotfluegel", [strang(vorn, [0, 0, 1], 0.22, 0.014, lack), strang(hinten, [0, 0, 1], 0.24, 0.014, lack)]);
        });
        const zTB = (kb + hzR) / 2 + 0.02,
            tritt = baugruppe(
                "trittbrett",
                [-1, 1].map((sd) =>
                    renner
                        ? strang([[xS - 0.2, yRB, sd * zTB], [xS - 0.62, yRB, sd * zTB]], [0, 0, 1], hzR - kb + 0.04, 0.025, M.eisen)
                        : strang([[xRB1, yRB, sd * zTB], [xRB0, yRB, sd * zTB]], [0, 0, 1], hzR - kb + 0.1, 0.03, M.holzDunkel)
                )
            );
        // die Scheinwerfer-Töpfe: Messing-Trommel, Glut-Scheibe, Arm zum Rahmen
        const lampen = [-1, 1].map((sd) => {
            const z = sd * (hwK + 0.17),
                y = yR + 0.36,
                x = xK + 0.1;
            return baugruppe("scheinwerfer", [
                C(x, y, z, "x", 0.1, 0.18, M.messing, 16),
                C(x + 0.092, y, z, "x", 0.085, 0.012, Q("laterne"), 16),
                B(x - 0.02, (y + yR) / 2, z, 0.015, (y - yR) / 2, 0.015, M.eisen),
                B(x - 0.02, yR + 0.02, (z + sd * (kb - 0.14)) / 2, 0.015, 0.015, Math.abs(z - sd * (kb - 0.14)) / 2, M.eisen),
            ]);
        });
        const aussen = new THREE.Group();
        aussen.add(baugruppe("rahmen", rahmen));
        aussen.add(baugruppe("kuehler", kuehler));
        aussen.add(baugruppe("haube", haube));
        aussen.add(baugruppe("windschutz", ws));
        aussen.add(baugruppe("wanne", wanne));
        for (const f of fluegel) aussen.add(f);
        aussen.add(tritt);
        for (const l of lampen) aussen.add(l);
        if (!renner && !liefer) aussen.add(faltdach(pritsche ? xT + 0.08 : xT + 0.14, yG - 0.04, kb + 0.03, S.yRoof, xS + 0.01, zu, M));
        return { innen, aussen };
    }

    // ── DIE KANZEL DER ZUKUNFT (Stufe 5): EIN Rumpf aus einer Haut (kein Spalt, keine Haube, kein Grill, kein Spiegel) über
    // verborgenen Rädern, die Kabine weit vorn unter durchgehendem Glas, das Heck ein langer Tropfen; das Licht zeichnet die
    // Linie — die Taille als Leuchtband um den ganzen Wagen (hinten rot), der Saum des Glases, ein Bogen um jedes verborgene Rad.
    // Der Querschnitt je Station ist eine Superellipse um die Taille yw (unten kantiger, oben runder mit Einzug); die Enden
    // schließen in einer Kappe (Nase, Tropfen). Die Oberlinie liegt über jedem Rad (das Rad bleibt verborgen).
    function bauKanzel(H, P, ctx) {
        const S = scal(H, P),
            Q = epocheStoff,
            lack = ctx.bodyMat,
            T = ctx.M;
        const { fAx, rAx, noseX, tailX, hz } = S,
            r = P.radR,
            yG = S.yBelt,
            yD = S.yRoof,
            kM = P.kabineMitte,
            kL = P.kabineLaenge,
            yb0 = P.fahrhoehe + 0.08,
            Wm = hz + 0.17,
            nL = 6,
            nU = 3;
        const sst = (a, b, x) => {
            const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
            return t * t * (3 - 2 * t);
        };
        // die Oberlinie: Schlüsselpunkte (Tropfen, Hinterrad, Scheitel, Glas-Fuß vorn, Nase), monoton kubisch verbunden
        const yBo = (x) => yb0 + 0.08 * sst(noseX - 0.4, noseX, x) + 0.16 * sst(tailX + 0.5, tailX, x);
        const K = [
            [tailX, Math.max(yG - 0.04, 2 * r - 0.02)],
            [rAx, Math.max(yG + 0.08, 2 * r + 0.14)],
            [kM + 0.1 * kL, yD],
            [Math.min(fAx - 0.05, kM + 0.5 * kL), yG + 0.03],
            [noseX, yb0 + 0.7 * (yG - yb0)],
        ].sort((p, q) => p[0] - q[0]);
        for (let i = 1; i < K.length; i++) K[i][0] = Math.max(K[i][0], K[i - 1][0] + 0.05);
        const m = K.map((p, i) => {
            if (i === 0 || i === K.length - 1) return 0;
            const d0 = (p[1] - K[i - 1][1]) / (p[0] - K[i - 1][0]),
                d1 = (K[i + 1][1] - p[1]) / (K[i + 1][0] - p[0]);
            return d0 * d1 <= 0 ? 0 : (2 * d0 * d1) / (d0 + d1);
        });
        const radOben = (x) => {
            let y = 0;
            for (const ax of [fAx, rAx]) {
                const d = Math.abs(x - ax);
                if (d < r + 0.06) y = Math.max(y, r + Math.sqrt((r + 0.06) ** 2 - d * d) + 0.1);
            }
            return y;
        };
        const yTo = (x) => {
            let i = 0;
            while (i < K.length - 2 && x > K[i + 1][0]) i++;
            const [x0, y0] = K[i],
                [x1, y1] = K[i + 1],
                h = x1 - x0,
                t = Math.max(0, Math.min(1, (x - x0) / h));
            const h00 = 2 * t ** 3 - 3 * t * t + 1,
                h10 = t ** 3 - 2 * t * t + t,
                h01 = -2 * t ** 3 + 3 * t * t,
                h11 = t ** 3 - t * t;
            return Math.max(radOben(x), h00 * y0 + h10 * h * m[i] + h01 * y1 + h11 * h * m[i + 1]);
        };
        // die Station x: Boden, Taille, Scheitel, Breite, Kappe, Glas-Grenze sb (Anteil der oberen Hälfte)
        const station = (x) => {
            const yb = yBo(x),
                yt = yTo(x),
                yGl = yG + 0.16 * sst(kM - 0.3 * kL, rAx, x),
            yw = yb + 0.45 * (Math.min(yt, yG) - yb),
                W = Wm * (1 - 0.36 * sst(rAx, tailX, x) - 0.1 * sst(fAx, noseX, x));
            const kap = (a, b) => (x > a === b > a ? Math.pow(1 - Math.min(1, Math.abs(x - a) / Math.abs(b - a)) ** 2.2, 1 / 2.2) : 1);
            const c = Math.min(kap(noseX - 0.45, noseX), kap(tailX + 0.32, tailX));
            const sb = yt > yGl + 0.006 ? Math.max(0, Math.min(1, (yGl - yw) / (yt - yw))) : 1;
            return { yb, yt, yw, W, c, sb, tum: Math.min(0.3, P.tumblehome / Wm) * 0.5 };
        };
        const quer = (Z, s, oben, sd) => {
            const y = oben ? Z.yw + (Z.yt - Z.yw) * s : Z.yw - (Z.yw - Z.yb) * s,
                n = oben ? nU : nL,
                z = Z.W * Math.pow(Math.max(0, 1 - s ** n), 1 / n) * (oben ? 1 - Z.tum * s : 1);
            return [Z.yw + (y - Z.yw) * Z.c, sd * z * Z.c];
        };
        const L = noseX - tailX,
            nu = teil(56, 18),
            X = (u) => tailX + L * u;
        const Zs = new Map(),
            st = (u) => {
                if (!Zs.has(u)) Zs.set(u, station(X(u)));
                return Zs.get(u);
            };
        const pt = (u, s, oben, sd) => {
            const [y, z] = quer(st(u), s, oben, sd);
            return [X(u), y, z];
        };
        const nS = teil(6, 3);
        const rumpf = [
            gitter(nu, 2 * nS, (u, v) => (v <= 0.5 ? pt(u, Math.sin((v * 2 * Math.PI) / 2), false, 1) : pt(u, Math.sin(((1 - v) * 2 * Math.PI) / 2), false, -1)), Q("verbund"), false),
        ];
        for (const sd of [-1, 1]) rumpf.push(gitter(nu, nS, (u, v) => pt(u, v * st(u).sb, true, sd), lack, sd > 0));
        const nG = teil(14, 6),
            glas = gitter(
                nu,
                nG,
                (u, v) => {
                    const sb = st(u).sb,
                        w = v <= 0.5 ? v * 2 : (1 - v) * 2;
                    return pt(u, sb + (1 - sb) * Math.sin((w * Math.PI) / 2), true, v <= 0.5 ? 1 : -1);
                },
                Q("kanzel"),
                true
            );
        // die Licht-Linien: die Taille (vorn weiß, hinten rot), der Saum des Glases, die Bögen um die Räder
        const aus = 0.005,
            taille = (u, sd) => {
                const Z = st(u);
                return [X(u), Z.yw, sd * (Z.W * Z.c + aus)];
            },
            xRot = tailX + 0.45;
        const us = Array.from({ length: nu + 1 }, (_, i) => i / nu),
            weiss = [...us.filter((u) => X(u) >= xRot).map((u) => taille(u, 1)), ...us.filter((u) => X(u) >= xRot).reverse().map((u) => taille(u, -1)).slice(1)],
            rot = [...us.filter((u) => X(u) <= xRot).reverse().map((u) => taille(u, 1)), ...us.filter((u) => X(u) <= xRot).map((u) => taille(u, -1)).slice(1)];
        const saumU = us.filter((u) => st(u).sb < 1),
            saum = [...saumU.map((u) => pt(u, st(u).sb, true, 1)), ...saumU.reverse().map((u) => pt(u, st(u).sb, true, -1))].map(([x, y, z]) => [x, y + 0.004, z * 1.004]);
        const licht = [strang(weiss, [0, 1, 0], 0.016, 0.01, Q("lichtKante")), strang(rot, [0, 1, 0], 0.016, 0.01, T.lensR)];
        if (saum.length > 3) licht.push(strang(saum, [0, 1, 0], 0.01, 0.008, Q("lichtKante")));
        // je Rad: der Bogen auf der Flanke über dem verborgenen Rad (Radius r + 0,08), von Boden zu Boden
        const flanke = (x, y) => {
            const Z = station(x),
                yy = Z.yw + (y - Z.yw) / Math.max(1e-3, Z.c),
                oben = yy >= Z.yw,
                s = oben ? (yy - Z.yw) / Math.max(1e-3, Z.yt - Z.yw) : (Z.yw - yy) / Math.max(1e-3, Z.yw - Z.yb);
            return quer(Z, Math.max(0, Math.min(1, s)), oben, 1)[1];
        };
        const verkleidung = [];
        for (const ax of [fAx, rAx])
            for (const sd of [-1, 1]) {
                const R = r + 0.08,
                    a0 = Math.asin(Math.max(-0.9, Math.min(0.9, (yBo(ax) + 0.05 - r) / R)));
                const pts = bogen(ax, r, R, a0, Math.PI - a0, teil(16, 8)).map(([x, y]) => [x, y, sd * (flanke(x, y) + aus)]);
                verkleidung.push(baugruppe("radVerkleidung", [strang(pts, [0, 0, 1], 0.01, 0.014, Q("lichtKante"))]));
            }
        // innen: zwei Sitzschalen unter dem Glas, das Licht-Band des Bretts
        const yI = yb0 + 0.14,
            innen = new THREE.Group();
        innen.add(
            baugruppe(
                "sitze",
                [-1, 1].flatMap((sd) => [
                    B(kM - 0.15, yI + 0.08, sd * 0.36, 0.26, 0.06, 0.22, T.seat),
                    B(kM - 0.42, yI + 0.34, sd * 0.36, 0.05, 0.28, 0.21, T.seat, -0.35),
                ])
            )
        );
        innen.add(baugruppe("brett", [B(kM + 0.42, yG - 0.02, 0, 0.12, 0.05, Wm * 0.62, Q("verbund")), B(kM + 0.32, yG + 0.03, 0, 0.006, 0.006, Wm * 0.55, Q("lichtKante"))]));
        const aussen = new THREE.Group();
        const haut = baugruppe("monocoque", rumpf);
        haut.add(baugruppe("lichtKante", licht));
        for (const v of verkleidung) haut.add(v);
        aussen.add(haut);
        aussen.add(baugruppe("kanzel", [glas]));
        return { innen, aussen };
    }
    // ════════════════════════════════════════════════════════════════════
    // DIE GATTUNGEN OHNE MOTOR UND AUF DEM WASSER (fahrzeug-gattung, rein additiv — Karte 2 mensch.fahrzeug.gestalt#1): das Boot
    //   und der Leiterwagen fallen aus DEMSELBEN Gesetz wie jeder Wagen — ein Rezept (PRESETS), ein P durch den EINEN Durchgang
    //   (`epocheForm` → `gattungForm`), ein Bau (`baueFahrzeug` → TOPO), dieselben Hardpoints, dieselbe Hülle für den Wirt. Was
    //   das Boot vom Wagen trennt, ist der Träger: kein Rad (`rad: "keins"`), der Auftrieb des Rumpfs (`bootRumpf`); was den
    //   Leiterwagen trennt, der Antrieb: der Muskel des Zugtiers (`muskel`), Speichenräder mit Nabe, Felge und Reifen.
    // ════════════════════════════════════════════════════════════════════
    // DAS GESETZ DES RUMPFS: die Gestalt ist eine FUNKTION ihrer Eingänge, nie eine Liste von Kästen. Eingänge: `welle` (die
    // signifikante Wellenhöhe Hs des Gewässers, m — der Wirt rechnet sie aus der Streichlänge am Ort, `bootWelle`), `last`
    // (Zuladung, kg) und `brett` (die breiteste Planke, die der Stamm am Ort hergibt, m). Daraus fällt die FORM:
    //   ruhiges Wasser (Hs ≤ spitzAb)  der KAHN — Plattboden aus breiten Brettern, ein Brett je Seite im Winkel 110° zum Boden,
    //                                  die Enden als „Heb“ aufgebogen (läuft auf das flache Ufer auf), Kopfbrett statt Steven,
    //                                  Bodenwrangen, Raum zwischen den Duchten (Fischerschelch vom Main, Keweloh DSA 18/19)
    //   welliges Wasser (Hs > spitzAb) das SPITZBOOT — Kiel und Steven an beiden Enden, schmale Planken in Klinker (der gebogene
    //                                  Rumpf verlangt sie), Spanten, Riemen in Dollen (Imsumer Boot, Sahr DSA 2; Hardangerboot)
    // und ihr MASS:
    //   Länge     Kahn 2 · hebM + n · raumM, Spitzboot endM + n · sitzM (n = ⌈last / person⌉ Duchten)
    //   Tiefgang  T = Δ / (ρ_Wasser · L_wl · B_boden · Cb) — Archimedes; der Boden ist so breit, wie die Bretter ihn legen
    //   Seite     Gänge = ⌈(T + max(fMin, Hs)) / (w · cos flare)⌉ — der Bord steht über der Welle; die Seitenhöhe IST die Zahl
    //             der Gänge × ihre Breite (w = brett am Kahn, klinkerM am Spitzboot); der Freibord f = D − T fällt heraus
    //   Masse     die Bretter selbst (Fläche × Dicke × ρ_Holz) × beiwerk — zwei Runden fixieren T
    // Das Band (gemessen): Schelch 8,17–8,36 m lang, 1,04–1,16 m breit, Boden 0,66 m, Seite EIN Brett 0,43 m × 25 mm im Winkel
    // 110°, Seitenhöhe 0,39 m, an den Enden 7–8 cm, Heb 1,85–2,3 m lang und 0,49–0,55 m aufgebogen, Kopf 0,22–0,34 m breit,
    // Duchten 0,2 × 0,03 m 0,1 m unter dem Bord, Wrangen 0,2 × 0,03 m (Keweloh 1995/1996); Imsum: Spantabstand 0,75–0,9 m,
    // Planken 1–2 cm in 5–6 Gängen; Hardanger 5,6 m mit 2 Ruderern, Sunnfjord 6,6 m mit 4 (Sahr 1978); Riemen = (halbe
    // Dollen-Spannweite) · 25/7 (Leather, Glen-L). ANNAHMEN (unbelegt, beim Namen): fMin, beiwerk, spitzAb, sitzM, cb.
    const BOOT_GESETZ = Object.freeze({
        rhoWasser: 1000, // kg/m³
        rhoHolz: 700, // kg/m³, Eiche lufttrocken (der Schelch: alle Teile Eiche)
        brettM: 0.43, // m, das Seitenbrett des Schelchs (EIN Brett je Seite)
        bodenK: 1.55, // der Boden ÷ ein Brett (0,66 ÷ 0,43: der Boden aus anderthalb Breiten)
        klinkerM: 0.15, // m, die Planke des gebogenen Rumpfs (Imsum: 0,65–0,9 m in 5–6 Gängen)
        kahnT: 0.025, // m, das Brett des Kahns
        klinkerT: 0.016, // m, die Planke des Klinkers
        person: 80, // kg je Sitzendem
        raumM: 1.43, // m Raum je Ducht im Kahn ((8,27 − 2 · 2,0) ÷ 3)
        hebM: 2.0, // m, die Länge der aufgebogenen Enden
        aufM: 0.52, // m, wie weit der Boden an den Enden aufbiegt
        kopfM: 0.28, // m, die Breite des Kopfs
        endeM: 0.08, // m, die Seitenhöhe an den Enden
        sitzM: 1.0, // m je Ducht im Spitzboot (Hardanger 5,6 m / 2, Sunnfjord 6,6 m)
        endM: 3.6, // m Bug und Heck des Spitzboots zusammen
        cb: 0.65, // Völligkeit des Plattbodens (ANNAHME)
        lwl: 0.85, // Länge der Wasserlinie ÷ L (ANNAHME)
        flareKahn: 0.35, // rad: 110° zum Boden
        flareSpitz: 0.6, // rad: die ausfallende Seite des Klinkers (Hardanger 1,5 m breit über 0,5 m Höhe)
        fMin: 0.2, // m kleinster Freibord über ruhigem Wasser (ANNAHME)
        spitzAb: 0.3, // m Hs: darüber das Spitzboot (Kategorie D der EU 2013/53: Hs ≤ 0,3 m ist geschütztes Wasser)
        beiwerk: 1.3, // Spanten, Duchten, Dollbord, Steven je Brett (ANNAHME)
        spantM: 0.8, // m Spantabstand des Klinkers (Imsum 0,75–0,9)
        wrangeM: 1.2, // m Abstand der Bodenwrangen des Kahns (Zahl 2–6, Keweloh)
        dolleM: 0.28, // m, die Dolle hinter der Hinterkante der Ruderducht
        kielM: 0.05, // m, der Kiel des Spitzboots unter dem Boden
        wind: 8, // m/s Bemessungswind (Bft 4 an seiner Obergrenze, Kategorie D)
    });
    // DIE WELLE DES GEWÄSSERS (JONSWAP, Hasselmann 1973 — die Wind-See bei begrenzter Streichlänge): g·Hs/U² = 0,0016 · (g·F/U²)^½,
    // gedeckelt bei der ausgereiften See g·Hs/U² = 0,243. F = die Streichlänge über dem Wasser (m), U = der Wind (m/s). Leser: der
    // Wirt am Anleger (die Weite des Wassers vor dem Steg: Boot und Steg lesen dieselbe Welle), die Linse.
    function bootWelle(F, U) {
        const u = U > 0 ? U : BOOT_GESETZ.wind,
            g = FAHR.G;
        const hs = 0.0016 * u * Math.sqrt(Math.max(0, F) / g);
        return Math.min(hs, (0.243 * u * u) / g);
    }
    function bootRumpf(P) {
        const K = BOOT_GESETZ;
        const hs = Number.isFinite(P && P.welle) ? Math.max(0, P.welle) : 0.1;
        const last = Number.isFinite(P && P.last) ? Math.max(0, P.last) : 200;
        const brett = Number.isFinite(P && P.brett) && P.brett > 0.1 ? P.brett : K.brettM;
        const spitz = hs > K.spitzAb;
        const duchten = Math.max(1, Math.min(5, Math.ceil(last / K.person - 1e-9)));
        const L = spitz ? K.endM + duchten * K.sitzM : 2 * K.hebM + duchten * K.raumM;
        const flare = spitz ? K.flareSpitz : K.flareKahn,
            w = spitz ? Math.min(brett, K.klinkerM) : brett,
            t = spitz ? K.klinkerT : K.kahnT,
            Bb = K.bodenK * brett,
            lwl = L * K.lwl,
            f0 = Math.max(K.fMin, hs);
        let masse = 100,
            T = 0.1,
            gaenge = 1,
            D = 0.4;
        for (let k = 0; k < 3; k++) {
            T = (masse + last) / (K.rhoWasser * lwl * Bb * K.cb);
            gaenge = Math.max(1, Math.ceil((T + f0) / (w * Math.cos(flare)) - 1e-9));
            D = gaenge * w * Math.cos(flare) * (spitz ? 0.85 : 1); // der Klinker verliert die Überlappung
            if (spitz && D < T + f0) D = T + f0;
            masse = L * 0.85 * (Bb + (2 * D) / Math.cos(flare)) * t * K.rhoHolz * K.beiwerk;
        }
        const B = Bb + 2 * Math.tan(flare) * D;
        const Tleer = masse / (K.rhoWasser * lwl * Bb * K.cb); // leer am Steg taucht er nur so tief, wie seine Masse verlangt
        return {
            form: spitz ? "spitz" : "kahn",
            L, B, Bb, D, T, f: D - T, hs, last, brett, masse, Tleer, duchten, gaenge, flare, t, w,
            sprung: spitz ? 0.14 + 0.4 * f0 : 0,
            kiel: spitz ? K.kielM : 0,
        };
    }
    // DIE FORM DER GATTUNG im EINEN Durchgang (nach der Zeit, vor der Kabine): das Boot schreibt sein Maß in die Felder, die jeder
    // Leser des Wagens liest (Länge über radstand und Überhänge, die halbe Breite des Bords als bw, der Bord als Gürtel, die
    // Enden als Dach) — die Hülle des Wirts (`exportDrive.huelle`) und der Bau stehen auf DEMSELBEN Rumpf. Ohne Gattung
    // geht DASSELBE Objekt durch (byte-gleich).
    function gattungForm(P) {
        if (!P || P.topo !== "boot") return P;
        const R = bootRumpf(P),
            ende = R.form === "kahn" ? BOOT_GESETZ.aufM + BOOT_GESETZ.endeM : R.D + R.sprung;
        return Object.assign({}, P, {
            radstand: R.L * 0.6,
            ueberhangV: R.L * 0.2,
            ueberhangH: R.L * 0.2,
            spur: R.B - 0.26,
            fahrhoehe: R.kiel,
            guertel: R.kiel + R.D,
            dach: R.kiel + Math.max(R.D + 0.1, ende),
            kabineMitte: 0,
            kabineLaenge: R.L * 0.5,
            rumpf: R,
        });
    }
    // ── DER RUMPF IM WASSER UND DAS SEGEL (same.physik.flug#3 „Schwimmen und Segeln: Auftrieb und Widerstand in Wasser und Wind“,
    // rein additiv — ohne `rumpf` im Fahr-Satz byte-gleich). Schwimmt der Rumpf (die Tiefe des Wirts e.tiefe > 0), trägt ihn das
    // Wasser, nie ein Reifen: längs der Reib-Widerstand der benetzten Haut (ITTC 1957: C_F = 0,075 / (log Re − 2)², × die
    // Formzahl 1 + k), quer der Lateralplan als Flügel kleiner Streckung (Jones 1946: C_L = π/2 · Λ · λ, Λ = 2 T / L — der Spiegel
    // der Wasserfläche verdoppelt die Tiefe) und sein Querstrom (C_D 1), dazu das Seitenschwert als Flügel (C_L = 2π Λ / (Λ + 2)
    // · λ, sein induzierter Widerstand C_L² / (π Λ e) zieht längs). Das Wellen-Tal begrenzt die Verdränger-Fahrt bei der Froude-
    // Zahl 0,4 (die Rumpfgeschwindigkeit 0,4 · √(g L_wl): die Welle des Rumpfs ist so lang wie er). Das Segel (Spritsegel, das
    // Segel des Kahns auf Elbe und Havel, mit Seitenschwertern — Ewer, Zille): Fläche aus der Verdrängung (SA/D = A / V^⅔ = 16,
    // das Fahrtenboot nach Brewer, Understanding Boat Design, 16–18), Höhe aus der Streckung h² / A = 2; seine Beiwerte nach
    // Marchaj (Aero-Hydrodynamics of Sailing, 1979: das Una-Segel C_L max ≈ 1,4 bei α ≈ 25°, vor dem Wind C_D ≈ 1,3): angelegt
    // C_L = 2π α / (1 + 2 / Λ) bis C_L max, C_D = C_D0 + C_L² / (π Λ e); abgerissen die Platte C_N = 1,3 sin α. Der Segler trimmt
    // die Schot auf den größten Vortrieb, den sein Aufrichten trägt: das Krängen F_quer · h_DP bleibt unter dem Moment, bei dem
    // der Bord das Wasser schöpft (Form: Δ g BM sin φ, die Mannschaft auf der hohen Kante: Last · g · B/2 · cos φ, φ_max =
    // atan(Freibord / (B/2))). Daraus wächst die Polare: gegen den Wind kein Vortrieb (der Winkel der Widerstände von Segel und
    // Rumpf, Lanchester), am Wind und raum die Fahrt. ANNAHMEN (unbelegt, beim Namen): formK, schwertAnteil (Laser 0,25 m² auf
    // 7,06 m² Segel: 3,5 %), ceHoch, ruderTau, ruderDreh. Offen: die Krängung im Bild, das Wellen-Spektrum statt des Tals.
    const SEGEL_GESETZ = Object.freeze({
        sad: 16, // Segelfläche ÷ Verdrängung^⅔ (Brewer 16–18)
        streckung: 2, // h² / A des Spritsegels
        clMax: 1.4, // Marchaj: Una-Segel
        alphaAb: 0.44, // rad: der Abriss bei α ≈ 25°
        cd0: 0.05, // Profil und Mast
        oswald: 0.8, // e des induzierten Widerstands
        cnPlatte: 1.3, // die abgerissene Platte, vor dem Wind C_D ≈ 1,3
        schotMax: 1.48, // rad: der Baum bis 85° aus der Mitte
        trimmSchritte: 24, // die Stufen der Schot, über die der Segler sucht
        ceHoch: 0.42, // der Druckpunkt über dem Hals ÷ Vorliek (ANNAHME)
        schwertAnteil: 0.04, // Seitenschwert ÷ Segelfläche (ANNAHME, Laser 3,5 %)
        schwertStreckung: 2.5, // Tiefe ÷ Sehne des Schwerts
        nu: 1.14e-6, // m²/s: das Süßwasser bei 15 °C (ITTC)
        formK: 0.25, // 1 + k des Plattbodens (ANNAHME)
        cdQuer: 1.0, // der Querstrom am Lateralplan
        fnRumpf: 0.4, // die Froude-Zahl der Rumpfgeschwindigkeit
        ruderTau: 0.6, // s: die Gier folgt dem Ruder (ANNAHME)
        ruderDreh: 0.3, // rad/s: der Ruderer dreht das stehende Boot mit einem Riemen (ANNAHME)
    });
    // DAS SEGEL EINES RUMPFS (`P.segel` > 0 trägt eins): Fläche, Vorliek, Hals über dem Wasser, Höhe des Druckpunkts über der Mitte
    // des Lateralplans und das Seitenschwert — EINE Quelle für den Bau (`bauBoot`) und die Fahrt (`bootFahrt`). Ohne Segel null.
    function bootSegel(R, P) {
        if (!(P && P.segel > 0)) return null;
        const S = SEGEL_GESETZ;
        const V = (R.masse + R.last) / BOOT_GESETZ.rhoWasser;
        const A = S.sad * Math.pow(V, 2 / 3),
            h = Math.sqrt(S.streckung * A);
        const schwert = S.schwertAnteil * A;
        return { A, h, hals: R.kiel + R.D, ceY: R.kiel + R.D + S.ceHoch * h, schwert, schwertTief: Math.sqrt(S.schwertStreckung * schwert) };
    }
    // DIE FAHRT DES RUMPFS (Leser: `exportDrive.rumpf` → `fahrGesetz.rumpf` → der Fahr-Schritt): je Masse die Beiwerte des Wassers
    // und des Winds, die das Gesetz oben nennt. m = Rumpf + Last (die Mannschaft, für die er gebaut ist).
    function bootFahrt(P) {
        const R = P.rumpf || bootRumpf(P),
            S = SEGEL_GESETZ,
            rho = BOOT_GESETZ.rhoWasser,
            g = FAHR.G;
        const m = R.masse + R.last,
            lwl = R.L * BOOT_GESETZ.lwl,
            T = R.T + R.kiel;
        const haut = lwl * (R.Bb + 2 * T); // die benetzte Haut des Plattbodens
        const lp = lwl * T,
            lamH = (2 * T) / lwl; // der Lateralplan und seine gespiegelte Streckung
        const Sg = bootSegel(R, P);
        const lamS = 2 * S.schwertStreckung; // das Schwert am Spiegel der Wasserfläche
        const aS = Sg ? (2 * Math.PI * lamS) / (lamS + 2) : 0;
        // das Aufrichten am Kipp-Winkel (der Bord am Wasser): Form + Mannschaft auf der hohen Kante
        const phi = Math.atan(Math.max(0.01, R.D - R.T) / (R.B / 2));
        const bm = (R.Bb * R.Bb) / (12 * Math.max(0.01, R.T));
        const aufrichten = m * g * bm * Math.sin(phi) + R.last * g * (R.B / 2) * Math.cos(phi);
        const Z = muskel(P.antrieb); // der Ruderer: seine Kraft und Leistung auf DIESE Masse (carPhys rechnet sie aufs Gleiten)
        return {
            m,
            // die Wasserlinie über der Unterkante des Kiels (Archimedes des Rumpfs mit seiner Last, `bootRumpf` T) und der Anteil
            // der Seitenhöhe, den sie taucht — der Wirt legt den Rumpf daran ins Wasser (`_fahrzeugGestalt`), nie an eine Hülle aus Blech
            linie: R.kiel + R.T,
            anteil: R.T / R.D,
            ruder: Z && Z.zug ? { a: (Z.zug.tiere * Z.zug.kraftN) / m, p: (Z.zug.tiere * Z.zug.leistungW) / m } : null,
            lwl,
            kHaut: (0.5 * rho * haut * (1 + S.formK)) / m, // × C_F(Re) · v²
            kLift: (0.5 * rho * (lp * (Math.PI / 2) * lamH + (Sg ? Sg.schwert * aS : 0))) / m, // × |v| · v_quer
            kQuer: (0.5 * rho * lp * S.cdQuer) / m, // × |v_quer| · v_quer
            kInd: Sg ? (0.5 * rho * Sg.schwert * aS * aS) / (Math.PI * lamS * SEGEL_GESETZ.oswald) / m : 0, // × v_quer² längs
            vmax: S.fnRumpf * Math.sqrt(g * lwl),
            // der Hebel des Krängens: vom Druckpunkt des Segels über der Wasserlinie (y = 0 ist die Unterkante des Kiels, die
            // Wasserlinie liegt bei T) zum Druckpunkt des Schwerts darunter (0,45 seiner Tiefe)
            segel: Sg ? { A: Sg.A, fMax: aufrichten / (Sg.ceY - T + 0.45 * Sg.schwertTief) } : null,
            // DIE KRÄNGUNG (Leser: `fahrRumpf` → z.krang → die Wank-Feder in `fahrStand` → das Bild): das Aufrichten der Form
            // (m · g · BM, × sin φ) und der Mannschaft auf der hohen Kante (× cos φ), der Kipp-Winkel (der Bord am Wasser) und der
            // Hebel des Segels — dieselben Größen, aus denen `segel.fMax` steht
            kraeng: { form: m * g * bm, mann: R.last * g * (R.B / 2), kipp: phi, arm: Sg ? Sg.ceY - T + 0.45 * Sg.schwertTief : 0 },
            // die Form, aus der die Welle steht (`rumpfWelleGesetz` rechnet ihre Beiwerte in `fahrGesetz` — die Potenzen der
            // Regression stehen nie im Rezept: Browser und node rechnen Math.pow nicht bit-gleich, der Umschlag ist eingefroren)
            welleForm: { L: lwl, B: R.Bb + 2 * Math.tan(R.flare) * R.T, Bb: R.Bb, T: R.T, V: m / rho },
        };
    }
    // DER WELLEN-WIDERSTAND DES RUMPFS (Holtrop & Mennen 1982, „An approximate power prediction method“, ISP 29; Holtrop 1984,
    // „A statistical re-analysis of resistance and propulsion data“, ISP 31 — die Regression über 334 Modelle): unter Fn 0,40
    // R_W = c1·c2·c5·∇·ρ·g·exp(m1·Fn^d + m4·cos(λ·Fn⁻²)) mit m4 = c15·0,4·exp(−0,034·Fn^−3,29), über Fn 0,55 dieselbe Form mit c17 und
    // m3, dazwischen die Gerade der beiden (Holtrop 1984). Der Rumpf liefert L (Wasserlinie), B (Breite in ihr: Boden + Ausfall), T, ∇;
    // C_M ist das Trapez seines Spants, C_B = ∇ ÷ (L·B·T), C_P = C_B ÷ C_M. ANNAHMEN: C_WP = (1 + 2·C_B) ÷ 3 (Schneekluth), lcb 0
    // (der Rumpf ist vorn wie hinten), kein Wulst (c2 = 1), kein getauchter Spiegel (c5 = 1: die Enden des Kahns biegen auf, das
    // Spitzboot hat Steven). Gültig nach der Regression für L/B 3,9–15 und C_P 0,55–0,85 — der Kahn 9,1 / 0,60, das Spitzboot
    // 6,4 / 0,56. F = `bootFahrt.welleForm` → die Beiwerte je Masse (∇·ρ·g ÷ m = g; Leser: `rumpfWelle` im Fahr-Schritt).
    function rumpfWelleGesetz(F) {
        const g = FAHR.G,
            { L, B, T, V } = F;
        const CM = (F.Bb + B) / (2 * B),
            CB = V / (L * B * T),
            CP = CB / CM,
            CWP = (1 + 2 * CB) / 3,
            LR = L * (1 - CP),
            BL = B / L,
            LV = (L * L * L) / V;
        const iE =
            1 +
            89 *
                Math.exp(
                    -Math.pow(L / B, 0.80856) *
                        Math.pow(1 - CWP, 0.30484) *
                        Math.pow(1 - CP, 0.6367) *
                        Math.pow(LR / B, 0.34574) *
                        Math.pow((100 * V) / (L * L * L), 0.16302)
                );
        const c7 = BL < 0.11 ? 0.229577 * Math.pow(BL, 0.33333) : BL < 0.25 ? BL : 0.5 - 0.0625 / BL;
        const c16 = CP < 0.8 ? 8.07981 * CP - 13.8673 * CP * CP + 6.984388 * CP * CP * CP : 1.73014 - 0.7067 * CP;
        return {
            gL: g * L,
            a1: g * 2223105 * Math.pow(c7, 3.78613) * Math.pow(T / B, 1.07961) * Math.pow(90 - iE, -1.37565), // c1 · g
            m1: (0.0140407 * L) / T - (1.75254 * Math.cbrt(V)) / L - 4.79323 * BL - c16,
            a17: g * 6919.3 * Math.pow(CM, -1.3346) * Math.pow(V / (L * L * L), 2.00977) * Math.pow(Math.max(0, L / B - 2), 1.40692),
            m3: -7.2035 * Math.pow(BL, 0.326869) * Math.pow(T / B, 0.605375),
            c15: LV < 512 ? -1.69385 : LV < 1726.91 ? -1.69385 + (L / Math.cbrt(V) - 8) / 2.36 : 0,
            lam: L / B < 12 ? 1.446 * CP - 0.03 * (L / B) : 1.446 * CP - 0.36,
        };
    }
    // die Verzögerung der Welle [m/s²] bei der Fahrt v (Betrag) — der Fahr-Schritt nimmt sie halb-implizit in den Widerstand längs
    function rumpfWelle(W, v) {
        if (!W || !(v > 0.05)) return 0;
        const Fn = v / Math.sqrt(W.gL);
        const form = (a, m, f) => a * Math.exp(m * Math.pow(f, -0.9) + W.c15 * 0.4 * Math.exp(-0.034 * Math.pow(f, -3.29)) * Math.cos(W.lam / (f * f)));
        if (Fn <= 0.4) return form(W.a1, W.m1, Fn);
        if (Fn >= 0.55) return form(W.a17, W.m3, Fn);
        const A = form(W.a1, W.m1, 0.4);
        return A + ((Fn - 0.4) / 0.15) * (form(W.a17, W.m3, 0.55) - A);
    }
    // DIE BEIWERTE DES SEGELS bei Anstellwinkel α (rad, 0 … π; sa = sin α, ca = cos α): angelegt bis zum Abriss, sonst die
    // Platte — das größere Heben. Schreibt [cl, cd] in `aus` (der Löser ruft sie bis 25× je Schritt: kein Array, kein Winkel je Ruf).
    function segelBeiwert(a, aus, sa, ca) {
        const S = SEGEL_GESETZ;
        if (sa === undefined) {
            sa = Math.sin(a);
            ca = Math.cos(a);
        }
        const cn = S.cnPlatte * sa;
        let cl = cn * ca,
            cd = S.cd0 + cn * sa;
        if (a <= S.alphaAb) {
            const c = Math.min((2 * Math.PI * a) / (1 + 2 / S.streckung), S.clMax);
            if (c > cl) {
                cl = c;
                cd = S.cd0 + (c * c) / (Math.PI * S.streckung * S.oswald);
            }
        }
        const o = aus || [0, 0];
        o[0] = cl;
        o[1] = cd;
        return o;
    }
    const _segelCl = [0, 0];
    // das Gitter der Schot (fest je Gesetz): je Stellung d_i sein cos und sin — α = β − d_i über die Additionstheoreme
    const _schotGitter = (() => {
        const S = SEGEL_GESETZ,
            n = S.trimmSchritte,
            G = new Float64Array(3 * (n + 1));
        for (let i = 0; i <= n; i++) {
            const d = (S.schotMax * i) / n;
            G[3 * i] = d;
            G[3 * i + 1] = Math.cos(d);
            G[3 * i + 2] = Math.sin(d);
        }
        return G;
    })();
    // DER SEGLER AN DER SCHOT: zum scheinbaren Wind aus β (rad vom Bug, 0 … π) mit dem Staudruck × Fläche qA [N] die Stellung des
    // Baums, die den größten Vortrieb gibt, solange die Querkraft das Aufrichten fMax [N] nicht übersteigt (kann keine es, die
    // kleinste Querkraft: er fiert). → [Vortrieb, Querkraft, Schot-Winkel] in N, N, rad. Fällt der Anstellwinkel auf 0 (das Tuch
    // killt), sind alle weiteren Stellungen dieselbe: die Suche endet dort, das Ergebnis ist byte-gleich dem ganzen Gitter.
    function segelTrimm(beta, qA, fMax) {
        const S = SEGEL_GESETZ,
            n = S.trimmSchritte,
            B = _segelCl;
        const cb = Math.cos(beta),
            sb = Math.sin(beta);
        let bX = 0,
            bY = 0,
            bD = -1,
            mX = 0,
            mY = 0,
            mD = -1;
        for (let i = 0; i <= n; i++) {
            const d = _schotGitter[3 * i],
                a = Math.max(0, beta - d);
            if (a > 0) segelBeiwert(a, B, sb * _schotGitter[3 * i + 1] - cb * _schotGitter[3 * i + 2], cb * _schotGitter[3 * i + 1] + sb * _schotGitter[3 * i + 2]);
            else segelBeiwert(0, B, 0, 1);
            const X = qA * (B[0] * sb - B[1] * cb),
                Y = qA * (B[0] * cb + B[1] * sb);
            if (Math.abs(Y) <= fMax && (bD < 0 || X > bX)) {
                bX = X;
                bY = Y;
                bD = d;
            }
            if (mD < 0 || Math.abs(Y) < Math.abs(mY)) {
                mX = X;
                mY = Y;
                mD = d;
            }
            if (a === 0) break;
        }
        return bD >= 0 ? [bX, bY, bD] : [mX, mY, mD];
    }
    // DER ANTRIEB DES MUSKELS (fahrzeug-gattung): ein Rezept ohne Zeit-Stufe, das ein Tier zieht oder ein Mensch rudert, trägt
    // seinen Antrieb hier (dieselbe Form wie `EPOCHE_GESETZ.antrieb`, gelesen von carPhys). Der Leiterwagen ist das Fuhrwerk der
    // Kutschen-Zeile mit EINEM Pferd im Schritt: die Zugkraft je Tier und das Speichenrad mit Eisenreif (seine Rollreibung) liest er
    // aus ihr (FAO-INNS: Dauerzug 12–14 % des Leibs, 600 kg → 706–824 N), dazu 750 W Dauerleistung (Watt 1782: 33 000 ft·lbf/min)
    // und 1,6 m/s Schritt. Der Ruderer: 100 W Dauer, 200 N am Griff, 2 m/s; an Land rollt das Boot nie, es gleitet auf seinem Boden
    // wie die Schleife auf ihren Kufen (deren Gleitreibung).
    function muskel(art) {
        const zeile = (id) => EPOCHE_GESETZ.find((E) => E.id === id).antrieb;
        if (art === "zugtier") {
            const K = zeile("kutsche");
            return { zug: { tiere: 1, kraftN: K.zug.kraftN, leistungW: 750, vGang: 1.6 }, cw: 1.1, reibung: K.reibung };
        }
        return art === "ruder" ? { zug: { tiere: 1, kraftN: 200, leistungW: 100, vGang: 2 }, cw: 0.9, reibung: zeile("schlitten").reibung } : null;
    }
    // DIE STOFFE DER GATTUNG (ohne Zeit-Stufe): das Holz des Bootsbauers und des Stellmachers statt der Tafel von heute — Rad,
    // Nabe und Reifen des Leiterwagens sind Esche, Ulme und Eisen, nie Alu und Gummi.
    const GATTUNG_STOFF = {
        karren: { stoffe: { rimM: "felge", rimD: "nabe", speiche: "speiche", tire: "eisen", steel: "eisen" }, koerper: "kasten" },
        boot: { stoffe: { rimM: "holz", rimD: "holzDunkel", tire: "eisen", steel: "eisen" }, koerper: "holz" },
    };

    // ── DAS BOOT (`topo: "boot"`): der Rumpf als Spantenriss. Je Station u (0 Heck → 1 Bug) die Linie des Bords und die Kimm (die
    // Kante des Bodens), dazwischen die Gänge; die FORM des Gesetzes (`bootRumpf`) wählt die Linien: der Kahn mit flacher Mitte,
    // aufgebogenen Enden und Kopfbrettern, Bodenwrangen; das Spitzboot mit Kiel, zwei Steven, Klinker-Gängen (jeder obere liegt
    // außen über dem unteren), Spanten, Dollen und zwei Riemen. Beide: Boden, Dollbord, Duchten auf ihren Weger-Leisten.
    // DIE LINIEN DES RUMPFS (fahrzeug-gattung): Bord (ys, bs) und Kimm (yc, bc) als Funktion der Station u, ihr Ort längs (xs, xc),
    // die Stationen der Duchten (`uD`: eine je Sitzendem, im Kahn über den Raum verteilt, im Spitzboot die Länge des Ruderplatzes
    // auseinander) und die Ruderducht (`uR`, die der Mitte nächste). EINE Quelle für den Bau (`bauBoot`) und den Sitz des Gesetzes
    // (`gattungSitz` → `exportDrive.sitz`): der Ruderer sitzt auf der Ducht, die der Bau zeichnet.
    function bootLinien(P) {
        const H = hardpoints(P),
            R = P.rumpf || bootRumpf(P),
            K = BOOT_GESETZ;
        const S = scal(H, P),
            xT = S.tailX,
            L = R.L,
            t = R.t,
            y0 = R.kiel,
            kahn = R.form === "kahn",
            rake = kahn ? 0 : 0.25 * R.D + 0.5 * R.sprung,
            tf = Math.tan(R.flare);
        // die Linien als Funktion der Station u: Bord (ys, bs) und Kimm (yc, bc), dazu ihr Ort längs (xs, xc)
        const ende = (u) => Math.min(u, 1 - u) * L;
        const sm = (u) => (ende(u) < K.hebM ? 1 - Math.pow(1 - ende(u) / K.hebM, 2) : 1);
        const rr = (u) => 1 - ende(u) / (L / 2);
        const hoch = (u) => K.endeM + (R.D - K.endeM) * sm(u);
        const yc = (u) => (kahn ? K.aufM * Math.pow(1 - sm(u), 1.5) : y0 + 0.1 * Math.pow(rr(u), 2.2));
        const ys = (u) => (kahn ? yc(u) + hoch(u) : y0 + R.D + R.sprung * rr(u) * rr(u));
        const bs = (u) => (kahn ? K.kopfM / 2 + (R.B / 2 - K.kopfM / 2) * sm(u) : (R.B / 2) * Math.pow(Math.max(0, 1 - rr(u) * rr(u)), 0.75));
        const bc = (u) => (kahn ? Math.max(0.04, bs(u) - tf * hoch(u)) : (bs(u) * R.Bb) / R.B);
        const xs = (u) => xT + u * L,
            xc = (u) => xT + rake + u * (L - 2 * rake);
        const punkt = (u, q, sd) => [xc(u) + (xs(u) - xc(u)) * q, yc(u) + (ys(u) - yc(u)) * q, sd * (bc(u) + (bs(u) - bc(u)) * q)];
        const normale = (u, sd) => {
            const dz = bs(u) - bc(u),
                dy = ys(u) - yc(u),
                l = Math.hypot(dz, dy) || 1;
            return [0, -dz / l, (sd * dy) / l]; // hinaus und etwas hinunter
        };
        const breiteBei = (u, y) => bc(u) + (bs(u) - bc(u)) * Math.max(0, Math.min(1, (y - yc(u)) / Math.max(0.01, ys(u) - yc(u))));
        const raum = kahn ? K.raumM : K.sitzM,
            vor = kahn ? K.hebM : K.endM / 2,
            uD = Array.from({ length: R.duchten }, (_, j) => (vor + (j + 0.5) * raum) / L);
        const uR = uD.reduce((a, u) => (Math.abs(u - 0.5) < Math.abs(a - 0.5) ? u : a), uD[0]);
        return { R, K, S, xT, L, t, y0, kahn, rake, tf, ende, sm, rr, hoch, yc, ys, bs, bc, xs, xc, punkt, normale, breiteBei, uD, uR };
    }
    function bauBoot(H, P, ctx) {
        const Q = epocheStoff,
            holz = ctx.bodyMat, // die Bretter unter der Lasur der Gestalt (`baueFahrzeug`)
            dunkel = Q("holzDunkel"),
            eisen = Q("eisen");
        const { R, K, xT, L, t, y0, kahn, rake, yc, ys, bs, bc, xs, xc, punkt, normale, breiteBei, uD, uR } = bootLinien(P);
        // EIN Brett als geschlossener Strang über die Stationen: je Station vier Ecken (außen unten, außen oben, innen oben, innen
        // unten); `ecke(i)` liefert [aussenUnten, aussenOben, normale], die Dicke geht nach innen
        const brett = (n, ecke, m, sd) => {
            const pos = [],
                idx = [];
            for (let i = 0; i <= n; i++) {
                const [a, b, nn] = ecke(i);
                pos.push(...a, ...b, b[0] - nn[0] * t, b[1] - nn[1] * t, b[2] - nn[2] * t, a[0] - nn[0] * t, a[1] - nn[1] * t, a[2] - nn[2] * t);
            }
            const quad = (p, q, r, s) => (sd < 0 ? idx.push(p, r, q, p, s, r) : idx.push(p, q, r, p, r, s));
            for (let i = 0; i < n; i++)
                for (let k = 0; k < 4; k++) {
                    const a = i * 4 + k,
                        e = i * 4 + ((k + 1) % 4);
                    quad(a, a + 4, e + 4, e);
                }
            const s = n * 4;
            quad(0, 1, 2, 3);
            quad(s + 3, s + 2, s + 1, s);
            return netz(pos, idx, m);
        };
        const nS = teil(32, 12),
            stat = (i) => 0.004 + (0.992 * i) / nS,
            rumpf = [],
            boden = [],
            gerippe = [],
            ausbau = [];
        // DIE GÄNGE: Gang k reicht von q = k/n bis (k+1)/n; im Klinker überlappt er den nächsten und liegt um seine Dicke weiter
        // außen (die Kante jedes Gangs zeichnet eine Linie über den Rumpf), im Kahn stoßen die Bretter stumpf
        const lap = kahn ? 0 : 0.22 / R.gaenge;
        for (const sd of [-1, 1])
            for (let k = 0; k < R.gaenge; k++) {
                const q0 = k / R.gaenge,
                    q1 = Math.min(1, (k + 1) / R.gaenge + (k + 1 < R.gaenge ? lap : 0)),
                    off = kahn ? 0 : (k + 1) * t * 0.9;
                rumpf.push(
                    brett(
                        nS,
                        (i) => {
                            const u = stat(i),
                                nn = normale(u, sd),
                                a = punkt(u, q0, sd),
                                b = punkt(u, q1, sd);
                            return [a.map((v, j) => v + nn[j] * off), b.map((v, j) => v + nn[j] * off * 0.6), nn];
                        },
                        holz,
                        sd
                    )
                );
            }
        // DER BODEN: das Brett von Kimm zu Kimm (die Dicke nach oben)
        boden.push(
            brett(
                nS,
                (i) => {
                    const u = stat(i);
                    return [
                        [xc(u), yc(u), -bc(u)],
                        [xc(u), yc(u), bc(u)],
                        [0, -1, 0],
                    ];
                },
                holz,
                1
            )
        );
        if (kahn) {
            // DIE KOPFBRETTER: an beiden Enden quer zwischen Kimm und Bord (der Kahn hat keinen Steven)
            for (const u of [0.004, 0.996]) {
                const x = xs(u),
                    dx = u < 0.5 ? 0.03 : -0.03,
                    pos = [],
                    idx = [];
                for (const d of [0, dx]) pos.push(x + d, yc(u), -bc(u), x + d, yc(u), bc(u), x + d, ys(u) + 0.02, bs(u), x + d, ys(u) + 0.02, -bs(u));
                idx.push(0, 2, 1, 0, 3, 2, 4, 5, 6, 4, 6, 7, 0, 1, 5, 0, 5, 4, 1, 2, 6, 1, 6, 5, 2, 3, 7, 2, 7, 6, 3, 0, 4, 3, 4, 7);
                rumpf.push(netz(pos, idx, dunkel));
            }
            // DIE BODENWRANGEN: quer über den Boden im flachen Teil (2–6, je nach Länge)
            const x0 = xT + K.hebM,
                x1 = xT + L - K.hebM,
                n = Math.max(2, Math.min(6, Math.round((x1 - x0) / K.wrangeM) + 1));
            for (let j = 0; j < n; j++) {
                const u = (x0 + ((x1 - x0) * j) / (n - 1) - xT) / L;
                gerippe.push(B(xs(u), yc(u) + t + 0.015, 0, 0.1, 0.015, bc(u) - 0.01, dunkel));
            }
        } else {
            // DER KIEL unter dem Boden und die zwei STEVEN vom Ende des Bodens zum Bord
            gerippe.push(
                strang(
                    Array.from({ length: nS + 1 }, (_, i) => {
                        const u = 0.02 + (0.96 * i) / nS;
                        return [xc(u), yc(u) - y0 / 2, 0];
                    }),
                    [0, 0, 1],
                    0.06,
                    y0,
                    dunkel
                )
            );
            for (const [u, sg] of [
                [0.004, -1],
                [0.996, 1],
            ])
                gerippe.push(
                    strang(
                        [
                            [xc(u) - sg * 0.05, yc(u) - y0 / 2, 0],
                            [(xc(u) + xs(u)) / 2 + sg * rake * 0.25, (yc(u) + ys(u)) / 2, 0],
                            [xs(u) + sg * 0.03, ys(u) + 0.06, 0],
                        ],
                        [0, 0, 1],
                        0.06,
                        0.08,
                        dunkel
                    )
                );
            // DIE SPANTEN: alle spantM, je Seite von der Mitte über die Kimm zum Bord
            const n = Math.max(3, Math.round((L - 1.2) / K.spantM));
            for (let j = 0; j <= n; j++) {
                const u = (0.6 + ((L - 1.2) * j) / n) / L;
                for (const sd of [-1, 1])
                    gerippe.push(
                        strang(
                            [
                                [xc(u), yc(u) + t + 0.02, 0],
                                [xc(u), yc(u) + t + 0.02, sd * (bc(u) - t - 0.02)],
                                [xs(u), ys(u) - 0.04, sd * (bs(u) - t - 0.02)],
                            ],
                            [1, 0, 0],
                            0.035,
                            0.04,
                            dunkel
                        )
                    );
            }
        }
        // DAS DOLLBORD: die Leiste über dem obersten Gang, beidseits von Ende zu Ende
        for (const sd of [-1, 1])
            gerippe.push(
                strang(
                    Array.from({ length: nS + 1 }, (_, i) => {
                        const u = stat(i);
                        return [xs(u), ys(u), sd * (bs(u) + (kahn ? t : R.gaenge * t * 0.6))];
                    }),
                    [0, 1, 0],
                    0.045,
                    0.035,
                    dunkel
                )
            );
        // DIE DUCHTEN: eine je Sitzendem (0,2 m breit, 3 cm stark, 0,1 m unter dem Bord), im Kahn über den Raum verteilt, im Spitzboot
        // die Länge des Ruderplatzes auseinander; darunter je Seite die Weger-Leiste, auf der sie liegen
        for (const u of uD) {
            const yD = ys(u) - 0.1 - 0.015;
            ausbau.push(B(xs(u), yD, 0, 0.1, 0.015, breiteBei(u, yD) - t - 0.005, holz));
        }
        const nW = teil(8, 4); // die Teilung der Weger-Leiste folgt dem Detail-Gesetz der Stufe
        for (const sd of [-1, 1]) {
            const u0 = uD[0] - 0.25 / L,
                u1 = uD[uD.length - 1] + 0.25 / L;
            gerippe.push(
                strang(
                    Array.from({ length: nW + 1 }, (_, i) => {
                        const u = u0 + ((u1 - u0) * i) / nW,
                            y = ys(u) - 0.1 - 0.045;
                        return [xs(u), y, sd * (breiteBei(u, y) - t - 0.012)];
                    }),
                    [0, 1, 0],
                    0.03,
                    0.022,
                    dunkel
                )
            );
        }
        if (!kahn) {
            // DIE DOLLEN: an der Ruderducht (die der Mitte nächste), dolleM hinter ihrer Hinterkante — der Ruderer sitzt mit dem
            // Rücken zum Bug —, auf einem Klotz im Dollbord; dazu zwei Riemen im Boot (Leather: (halbe Spannweite) · 25/7)
            const uDo = uR - (0.1 + K.dolleM) / L,
                xDo = xs(uDo),
                yDo = ys(uDo),
                bDo = bs(uDo) + R.gaenge * t * 0.6;
            for (const sd of [-1, 1]) {
                ausbau.push(B(xDo, yDo + 0.03, sd * bDo, 0.07, 0.02, 0.03, dunkel));
                ausbau.push(C(xDo, yDo + 0.09, sd * bDo, "y", 0.011, 0.1, eisen, teil(8, 4)));
                ausbau.push(B(xDo, yDo + 0.14, sd * (bDo - 0.035), 0.012, 0.035, 0.008, eisen));
                ausbau.push(B(xDo, yDo + 0.14, sd * (bDo + 0.035), 0.012, 0.035, 0.008, eisen));
            }
            const lR = bDo * (25 / 7),
                yR = ys(uR) - 0.1 + 0.03;
            for (const sd of [-1, 1]) {
                const xa = xs(uR) - lR * 0.45;
                ausbau.push(C(xa + lR * 0.4, yR, sd * 0.18, "x", 0.02, lR * 0.8, holz, teil(8, 4)));
                ausbau.push(B(xa + lR * 0.88, yR, sd * 0.18, lR * 0.11, 0.006, 0.075, holz));
            }
        }
        const innen = new THREE.Group();
        innen.add(baugruppe("duchten", ausbau));
        const aussenG = new THREE.Group();
        aussenG.add(baugruppe("rumpf", rumpf));
        aussenG.add(baugruppe("boden", boden));
        aussenG.add(baugruppe("gerippe", gerippe));
        // DAS RIGG (same.physik.flug#3, nur mit Segel — `bootSegel`, dieselbe Quelle wie die Fahrt): der Mast in der Mastducht
        // (das vordere Drittel), das Spritsegel als Viereck am Mast — Hals (über dem Bord), Klau (0,8 des Vorlieks), Piek (vom
        // Spriet getragen, 0,75 der Breite achteraus), Schothorn (die volle Breite) — mit der Fläche des Gesetzes: das Viereck
        // hat 0,8 · Breite · Vorliek; je Seite ein Seitenschwert mittschiffs, so tief wie das Gesetz es trägt. Die Baugruppe
        // „segel“ steht im Fuß des Masts: um seine Achse dreht der Wirt sie mit der Schot (`z.schot` des Fahr-Schritts).
        const Sg = bootSegel(R, P);
        if (Sg) {
            const uM = 0.68,
                xM = xs(uM),
                h = Sg.h,
                yH = Sg.hals,
                w = Sg.A / (0.8 * h),
                tuch = Q("segeltuch");
            const ecken = [
                [0, yH],
                [0, yH + 0.8 * h],
                [-0.75 * w, yH + h],
                [-w, yH],
            ];
            const pos = [],
                idx = [];
            for (const sd of [1, -1]) {
                const o = pos.length / 3;
                for (const [x, y] of ecken) pos.push(x - 0.06, y, sd * 0.004);
                if (sd > 0) idx.push(o, o + 3, o + 2, o, o + 2, o + 1);
                else idx.push(o, o + 1, o + 2, o, o + 2, o + 3);
            }
            const [px, py] = ecken[2],
                sx = 0,
                sy = yH + 0.12 * h,
                lS = Math.hypot(px - sx, py - sy);
            const segelG = baugruppe("segel", [
                netz(pos, idx, tuch),
                B((sx + px) / 2 - 0.06, (sy + py) / 2, 0.03, 0.022, lS / 2, 0.022, holz, Math.atan2(sx - px, py - sy)), // das Spriet
            ]);
            segelG.position.x = xM;
            aussenG.add(segelG);
            const yF = yc(uM),
                yT = yH + h + 0.15,
                uS = 0.5,
                yWL = R.kiel + R.T,
                yU = yWL - Sg.schwertTief,
                yO = ys(uS) + 0.05,
                sehne = Sg.schwert / Sg.schwertTief;
            const rigg = [C(xM, (yF + yT) / 2, 0, "y", 0.055, yT - yF, holz, teil(12, 6))]; // der Mast
            for (const sd of [-1, 1]) rigg.push(B(xs(uS), (yO + yU) / 2, sd * (bs(uS) + 0.04), sehne / 2, (yO - yU) / 2, 0.02, dunkel)); // die Seitenschwerter
            aussenG.add(baugruppe("rigg", rigg));
        }
        return { innen, aussen: aussenG };
    }

    // ── DER LEITERWAGEN (`topo: "karren"`): zwei Achsen mit Schemeln, vorn der Drehschemel, dazwischen der Langbaum; auf den
    // Schemeln die Bodenbretter, über ihnen je Seite die Leiter — Leiterbaum unten und oben, die Sprossen dazwischen nach außen
    // geneigt (die Ladung trägt über den Rädern) —, die Rungen von den Schemel-Enden zum oberen Baum, vorn das Schoßbrett. Die
    // Räder (Nabe, Speichen, Felge, Eisenreif) baut `buildWheels` aus der Zeit-Tafel des Rads; die Deichsel `buildDeichsel`.
    // Das Band: Hinterrad Ø 1,22–1,37 m, Vorderrad Ø 1,07–1,12 m, Spur 1,42–1,52 m, Kasten 0,97–1,07 m breit, 3,2 m lang
    // (Henry Ford Museum, Farm Wagon c. 1900 / Hay Wagon 1890 und 1911); die Sprossen der Leiter 0,3 m.
    // DAS MASS DES LEITERWAGENS (fahrzeug-gattung): Achsen, Schemel, Boden, Leitern und das Sitzbrett als EINE Funktion der Form —
    // die Quelle für den Bau (`bauKarren`) und den Sitz des Gesetzes (`gattungSitz`). Das Sitzbrett liegt quer über den Leitern,
    // `KARREN_GESETZ.sitzM` über dem Boden (die Kniekehlenhöhe des Sitzenden: der Fuß steht auf den Bodenbrettern) und
    // `KARREN_GESETZ.tiefeM` hinter dem Schoßbrett (der Raum der Beine: Knie und Füße des Sitzenden bleiben im Kasten).
    // Quelle: Pheasant (britische Männer) Kniekehlenhöhe 395/440/490 mm (5./50./95. Perzentil), ANSUR II 2012 (Gordon 2014)
    // 390/430/471 mm — Band 0,39–0,49 m, Gesetz 0,45 m. Der Raum der Beine: Gesäß-Knie-Länge 595/645 mm (Pheasant, 50./95. Perzentil)
    // und der Unterschenkel nach vorn (der Reiter sitzt mit dem Knöchel 0,78 m vor der Hüfte, gemessen L9) — Gesetz 0,85 m.
    const KARREN_GESETZ = Object.freeze({ sitzM: 0.45, tiefeM: 0.85, brettM: 0.025, brettTiefeM: 0.26 });
    // DAS LEITERBETT (FUHRWERK `bett: "leiter"`, der Daihachiguruma): kein Boden aus Brettern — zwei Holme längs am Rand der Breite,
    // Sprossen quer zwischen ihnen, und die Holme laufen vorn als die Schere weiter (`buildDeichsel`: ihr Querholz ist der Griff des
    // Ziehers). Die Holme liegen auf der Achse (der Boden: die Nabe + die halbe Achse + der halbe Holm), die Last (die Tawara, Säcke)
    // liegt auf den Sprossen. `holm` die Kante des Holms (m, quadratisch), `sprosseB` × `sprosseH` der Querschnitt der Sprosse,
    // `sprosseM` ihr größter Abstand (eine Tawara, Ø ≈ 0,45 m, liegt immer auf zwei), `achseH` die halbe Höhe der Achse unter
    // ihnen (die Achse des Einachsers in `bauKarren`). GEWÄHLT nach Fureai kantaku-kan (die Holme ≈ eine Handbreit, sechs Sprossen
    // im Bett). Was es wiegt, wiegen seine Teile (`teilKg`).
    const LEITER_BETT = Object.freeze({ holm: 0.09, sprosseB: 0.07, sprosseH: 0.05, sprosseM: 0.55, achseH: 0.06 });
    // DIE TAWARA (米俵) auf dem Leiterbett (FUHRWERK `lastKg`): 1 俵 = 4 斗 ≈ 60 kg Reis (ja.wikipedia 俵 GELESEN); bei ρ ≈ 800 kg/m³
    // (geschälter Reis, GEWÄHLT) und Ø 0,4 m füllt er 0,6 m, mit den Deckeln aus Stroh (sandawara) 0,7 m (GEWÄHLT) — quer über das
    // Bett (0,9 m) gelegt, in Reihen 3 · 2 · 1 gestapelt um die Mitte des Betts (die Last, aus der `achseAusLast` die Achse legt).
    const TAWARA = Object.freeze({ kg: 60, r: 0.2, len: 0.7 });
    function tawaraLagen(n) {
        const lagen = [];
        for (let m = 3; n > 0 && m > 0; m--) lagen.push(Math.min(m, n)), (n -= Math.min(m, n));
        return lagen;
    }
    // die Sprossen des Leiterbetts zwischen x0 und x1: an beiden Enden eine, dazwischen höchstens `sprosseM` auseinander
    function leiterSprossen(x0, x1) {
        const n = Math.max(1, Math.ceil((x1 - x0 - LEITER_BETT.sprosseB) / LEITER_BETT.sprosseM));
        return Array.from({ length: n + 1 }, (_, i) => x0 + LEITER_BETT.sprosseB / 2 + ((x1 - x0 - LEITER_BETT.sprosseB) * i) / n);
    }
    // ── DIE LAST DES WAGENS (Auftrag 6, Koordinator 6.12.: „Jeder Wagen trägt seine Last sichtbar, und daraus folgen Masse und
    // Gespann“; Auftrag 7: „ein Haufen über dem Bord, und das Gespann wird zu zwei Pferden, wenn das Gesetz es so ergibt“). Die
    // Zeile nennt, WAS der Wagen nach Kultur und Zweck fährt (`ladung`), nie wie viel. DER FUHRMANN LÄDT VOLL (`ladungStapel`:
    // Lagen im Kasten, unter der Plane, als Haufen über dem Bord; das Fuder bis zu seiner Höhe), und vor die Fuhre gehen so viele
    // Tiere, wie sie am steilsten Stück SEINER Fahrt brauchen (`steig`, der Hang des Orts unten; ohne Weg die Ebene,
    // `LAST_HANG.steig` — und 0,03 weicher Weg über der Rollreibung des Rads), je Tier mit dem Zug, mit dem es in der Welt zieht (`gespannAntrieb`:
    // der Dauerzug): n = ⌈(leer + Last) · g · (Steigung + μ + weich) ÷ F⌉ — mindestens die Zahl der Form, höchstens, was ihre
    // Anspannung trägt (`GESPANN_HOECHST`). Reicht auch das nicht, lädt er, was dieses Gespann dort zieht: m = n · F ÷ (g · (…)),
    // davon ab der leere Wagen (`teilKg`). Wo Menschen ziehen (der Daihachiguruma), ist die Zahl die ihre, die Last die, die sie
    // dort mit ihrer Spitze ziehen. Was der Wagen dann wiegt, ist Teile + Last (`teilKg` liest `lastKg`).
    // (Koordinator 6.12., „Form folgt Funktion“: die Fuhre bemisst sich an der steilsten Strecke, die DIESER Wagen fährt, nicht an
    // einem allgemeinen schlimmsten Fall — bis hier galt für jeden Wagen höchstens 5,6 %, der Hang des Daihachiguruma in Nami, und
    // das Fuder der Ebene stand niedriger als in Eichstetten. Ohne Weg — das Rezept, die Garage — fährt der Wagen in der Ebene.)
    const LAST_HANG = Object.freeze({ steig: 0, weich: 0.03 });
    // DER HANG DES ORTS (Koordinator 6.12., „Hang je Ort“): die Fuhre richtet sich nach dem steilsten Stück IHRER Fahrt — die
    // Gassen des Orts und der Weg vom Hof zum Feld (fachwerk `plan.verkehr.steig`, der Wirt reicht ihn als Stempel `steig`).
    // In der Ebene lädt der Wagen, was das Gespann dort zieht, bis der Platz voll ist (Eichstetten ist flach, das Fuder wie im
    // Foto); am Hang wird die Fuhre von selbst kleiner, oder es geht ein Tier mehr davor, wo die Anspannung es trägt
    // (`GESPANN_HOECHST`). Gerastert auf `schritt` (aufgerundet: die Fuhre bleibt unter dem Zug) — wenige Stempel, wenige Güsse;
    // die Ebene trägt keinen Stempel (ohne ihn gilt sie). → die Steigung des Stempels | null
    const LAST_STEIG = Object.freeze({ schritt: 0.005 });
    function lastSteig(s) {
        if (!Number.isFinite(s)) return null;
        const q = Math.ceil(Math.max(0, s) / LAST_STEIG.schritt - 1e-9) * LAST_STEIG.schritt;
        return q > LAST_HANG.steig ? Math.round(q * 1000) / 1000 : null;
    }
    // je Art die Einheit und ihre Form (Länge, Breite, Höhe in m, liegend) — das Gewicht der Einheit aus ihrer Form × dem Gut:
    //   sack    der Zentner (50 kg; in China 1 担 = 100 斤 = 50 kg): Korn ρ ≈ 750 kg/m³ füllt den Sack als liegenden Zylinder
    //           Ø 0,4 m, 0,24 m flach getreten, 0,9 m lang (π · 0,2 · 0,12 · 0,9 = 0,068 m³ → 51 kg) — quer gelegt, die Enden
    //           nach außen (Referenz fahrzeug/002, Moser vor 1906: ≈ 0,9 m)
    //   fass    das Mehlfass (196 lb = 88,9 kg Mehl, en.wikipedia „Barrel (unit)“ GELESEN) samt Dauben ≈ 9 kg (GEWÄHLT): 0,74 m
    //           lang, Bauch Ø 0,5 m, Kopf Ø 0,43 m (GEWÄHLT um das Mehl, ρ ≈ 700) — liegend (Referenz fahrzeug/003, Picton)
    //   holz    das halbe Meterscheit (0,5 m: der Raummeter halbiert, das Maß der Fuhre zum Ofen — Referenz fahrzeug/001,
    //           Fortepan 1945: kurze Scheite, gehäuft) aus Buche, Ø 0,16 m — sein Gewicht aus Form × ρ der Buche (schmiede-core
    //           STOFF_GESETZ, 710 kg/m³): 7 kg
    //   heu     das lose geladene Heu, ρ = 64 kg/m³ (GELESEN: „Non-legume hay, loose 4 lbs/ft³“, University of Maryland
    //           Extension, „Density of Bedding Materials“ nach USDA-NRCS Agricultural Waste Management Field Handbook) — als
    //           Fuder (`ladungHeu`): `ueber` je Seite über die Spur hinaus, bis `hoch` über das Bett (Referenz
    //           handwerk-historisch/009, Eichstetten 1956: weit über die Leitern, der Scheitel ≈ 3,0 m über der Straße, die Frauen davor
    //           ≈ 1,6 m als Maß — 2,1 m über dem Bett GELESEN am Bild)
    //   tawara  der Reisballen (`TAWARA`) auf dem Leiterbett
    const LADUNG = Object.freeze({
        sack: { kg: 50, lang: 0.9, breit: 0.4, hoch: 0.24, stoff: "jute" },
        fass: { kg: 98, lang: 0.74, breit: 0.5, hoch: 0.5, kopf: 0.215, stoff: "daube" },
        holz: { lang: 0.5, breit: 0.16, hoch: 0.16, stoff: "scheit" },
        heu: { rho: 64, ueber: 0.75, hoch: 2.1, stoff: "heu" },
        tawara: { kg: TAWARA.kg },
    });
    function ladungEinheitKg(art) {
        const U = LADUNG[art];
        return art === "holz" ? Math.PI * (U.breit / 2) ** 2 * U.lang * stoffRhoArt(U.stoff) : U.kg;
    }
    // DER PLATZ DER LAST (die Stücke einer Art, höchstens nMax): Lage um Lage vom Boden auf, jede so breit, wie der Wagen auf der
    // Höhe ihrer Oberkante Raum hat — im Kasten seine Wand, unter der Plane ihr Bogen, über dem offenen Bord der Haufen (je Lage
    // um die halbe Höhe schmaler: 45°, bis 0,6 m über das Bord), zwischen den Leitern ihre Schräge; vor dem Sitzbrett endet sie.
    // Die Stücke liegen quer (die Enden nach außen wie auf den Bildern), längs nur, wo quer die Menge nicht fasst; jede Lage füllt sich von der
    // Mitte her (die Last mittig über der Achse, `achseAusLast`). Im tiefen Kasten (die Wand höher als zwei liegende Säcke) steht
    // der Sack aufrecht in einer Reihe (so lädt und greift man ihn; der Kopf über dem Bord). Gibt die Mitten [{ x, y, z, quer,
    // steh, top }].
    function ladungStapel(P, M, U, nMax) {
        const plane = P.plane > 0 ? P.plane : 0,
            leiter = !P.wand || P.wand === "leiter",
            sitzX = P.sitz === "keiner" ? Infinity : M.xSitz - KARREN_GESETZ.brettTiefeM / 2 - 0.02,
            xa = M.x0 + 0.04,
            xb = Math.min(M.x1 - 0.06, sitzX),
            xm = (xa + xb) / 2,
            y0 = M.yB + 0.018,
            innen = (leiter ? M.hb : M.hb - 0.03) + 0.02, // (die Wand: ihre halbe Dicke; der Sack gibt 2 cm nach)
            oben = leiter ? M.weit : innen,
            hMax = plane ? M.hoch + plane : M.hoch + 0.6;
        const frei = (h) => {
            if (h <= M.hoch) return leiter ? innen + ((M.weit - innen) * h) / M.hoch : innen;
            if (plane) return (M.weit + 0.01) * Math.sqrt(Math.max(0, 1 - ((h - M.hoch) / plane) ** 2));
            return oben - (h - M.hoch);
        };
        const lagen = (quer, steh) => {
            const dx = quer || steh ? U.breit : U.lang,
                dz = steh ? U.hoch : quer ? U.lang : U.breit,
                dy = steh ? U.lang : U.hoch,
                out = [];
            for (let j = 0; !(steh && j > 0); j++) {
                const h1 = (j + 1) * dy,
                    // (der Haufen über dem offenen Bord zieht auch längs ein: 45° von beiden Enden)
                    ein = !plane && !steh ? Math.max(0, h1 - M.hoch) : 0,
                    nX = Math.floor((xb - xa - 2 * ein) / dx + 1e-9),
                    nZ = Math.floor((2 * frei(steh ? Math.min(h1, M.hoch) : h1)) / dz + 1e-9);
                if (nX < 1) break;
                if (nZ < 1 || h1 > hMax + 1e-9) break;
                const lage = [];
                for (let i = 0; i < nX; i++) for (let k = 0; k < nZ; k++) lage.push({ x: xm + (i - (nX - 1) / 2) * dx, y: y0 + (j + 0.5) * dy, z: (k - (nZ - 1) / 2) * dz, quer, steh, top: y0 + h1 });
                lage.sort((a, b) => Math.abs(a.x - xm) + Math.abs(a.z) - (Math.abs(b.x - xm) + Math.abs(b.z)) || a.x - b.x || a.z - b.z);
                out.push(...lage);
            }
            return out;
        };
        const q = lagen(true, false),
            l = lagen(false, false),
            best = (q.length >= Math.min(nMax, l.length) ? q : l).slice(0, Math.max(0, nMax)); // (quer, solange es fasst)
        if (P.ladung === "sack" && !leiter && !plane && M.hoch >= 2 * U.hoch) {
            const st = lagen(false, true).slice(0, Math.max(0, nMax));
            if (st.length >= best.length) return st;
        }
        return best;
    }
    // DAS HEU (`ladung: "heu"`): EIN Fuder, wie es geladen wird (Referenz Eichstetten 1956). Gabel um Gabel in Lagen: zwischen den
    // Leitern vom Boden an ihrer Schräge folgend, über dem oberen Baum nach außen geschichtet bis `ueber` je Seite über die Spur
    // (`hzR`: die Mitte des Rads, nicht der Kasten), darüber steil und oben gewölbt, wo der Wiesbaum es presst; die Enden 0,5 m
    // über den Kasten hinaus und rund eingezogen (`heuEnde`). Die Höhe des Scheitels folgt aus der Masse (das Volumen des Fuders,
    // Σ Querschnitt × Länge = kg ÷ ρ); voll ist es bei `hoch` über dem Bett. Die Kurven rechnen ohne Math.pow (Ellipse und
    // Superellipse 4 über Math.sqrt, das jede V8 gleich rundet — PLATTFORM-PROBE v3: pow ±1 ULP kippt kein Byte).
    // GELESEN am Bild (Eichstetten 1956, die Frauen vor dem Fuder ≈ 1,6 m als Maß): das Fuder ragt vorn über die Menschen, die an
    // der Deichsel stehen — `ende` 1,0 m über den Kasten hinaus; und es hängt außen über den Leitern hinab, die Räder verschwinden
    // bis unter die Nabe: der MANTEL (`mantel` dick, GEWÄHLT) fällt vom Ausladen senkrecht bis auf die Höhe der Nabe, sein Saum
    // zottig (± `saum`/2, je Gabel ein anderer), zu den Enden hin gerafft (`heuSaum`); er hängt in Falten (`falte`, je Gabel
    // eine), die Halme hängen aus ihm herab (`halm` lang, im Mantel das 1,5-Fache).
    // EIN HAUFEN (Koordinator 6.12. am Bild hang-34 gegen Ref 009: „zwischen Mantel und Haube läuft eine waagrechte Naht wie ein
    // Gürtel“, „die Silhouette ist ein glatter Brotlaib“): der Scheitel trägt die Gabelladungen (je `fuhre` m längs eine Kuppe,
    // ± `kuppe` der Höhe über dem Ausladen, `heuKuppe` — Form folgt dem Laden), die Enden fallen weich (`heuKopf`: der
    // Scheitel sinkt zum Ende wie eine Ellipse, die Breite bleibt voll — das Heu hängt dort herab), und Lagen, Falten und
    // Halme gehen über `fuge` m ineinander über, ohne Kante am Ausladen.
    const HEU_FORM = Object.freeze({ ende: 1.0, ausladen: 0.25, haengt: 0.35, lage: 0.38, gabel: 0.7, kraus: 0.1, halm: 0.24, mantel: 0.2, saum: 0.3, falte: 0.07, fuhre: 1.0, kuppe: 0.14, fuge: 0.9 });
    function heuEnde(u) {
        const t2 = (2 * u - 1) * (2 * u - 1);
        return Math.sqrt(Math.sqrt(Math.max(0, 1 - t2 * t2)));
    }
    // die Höhe am Ort u (Anteil über `yD`): zum Ende sinkt der Scheitel wie eine Ellipse — weicher als die Breite (`heuEnde`)
    function heuKopf(u) {
        const t = 2 * u - 1;
        return Math.sqrt(Math.max(0, 1 - t * t));
    }
    // die Gabelladungen im Scheitel am Ort x: je `fuhre` m eine Kuppe, ihre Höhe aus dem Wurf (zwischen den Ladungen weich
    // übergeblendet) und eine Welle — der Faktor auf die Höhe über dem Ausladen
    function heuKuppe(x) {
        const L = HEU_FORM.fuhre,
            j = Math.floor(x / L),
            f = x / L - j,
            r = heuWurf(j, 3.3) + (heuWurf(j + 1, 3.3) - heuWurf(j, 3.3)) * 0.5 * (1 - Math.cos(Math.PI * f));
        return 1 + HEU_FORM.kuppe * (0.6 * Math.sin((2 * Math.PI * x) / L + 0.6) + 0.8 * (r - 0.5));
    }
    // die Höhe y eines Punkts der Haut am Ort u (x) auf der Höhe Y des Profils: über dem Ausladen mit der Kuppe, über `yD` zum
    // Ende gesenkt (`heuKopf`)
    function heuY(h, u, x, Y) {
        const Ys = Y > h.yS ? h.yS + (Y - h.yS) * heuKuppe(x) : Y;
        return Ys <= h.yD ? Ys : h.yD + (Ys - h.yD) * heuKopf(u);
    }
    // die halbe Breite des Fuders auf der Höhe y (ohne das Ende)
    function heuBreite(h, y) {
        const leiter = h.hb + ((h.weit - h.hb) * Math.max(0, Math.min(y, h.yW) - h.y0)) / (h.yW - h.y0);
        // (bis zum Ausladen der Kern zwischen den Leitern; was außen über sie hinab hängt, ist der Mantel — `heuVolumen` zählt ihn
        // eigens, `heuHaut` zeigt ihn: die Leitern verschwinden unter ihm wie auf dem Bild)
        if (y <= h.yS) return leiter;
        const t = Math.min(1, (y - h.yS) / Math.max(1e-6, h.top - h.yS));
        return h.a * Math.sqrt(Math.max(0, 1 - t * t)); // (oben gewölbt: die Ellipse)
    }
    // am Ort u längs: der Scheitel und die Breite auf der Höhe y (das Ende zieht beide ein)
    function heuRing(h, u, y) {
        return heuEnde(u) * heuBreite(h, y <= h.yD ? y : h.yD + (y - h.yD) / Math.max(heuKopf(u), 1e-6));
    }
    // der Saum des Mantels am Ort u (ohne Zotteln): in der Mitte auf der Nabe (`yU`), zu den Enden gerafft bis `yD`
    function heuSaum(h, u) {
        const e = heuEnde(u);
        return h.yD - (h.yD - h.yU) * e * e;
    }
    // die sichtbare Haut am Ort u auf der Höhe Y des Profils (ohne Ende; `lo` der Saum dieses Rings): unter dem Ausladen der
    // Mantel (senkrecht, zum Saum um 12 % eingezogen), darüber die Ellipse (`heuBreite`)
    function heuHaut(h, u, Y, lo) {
        const e = heuEnde(u);
        // (genau auf dem Ausladen gilt der Mantel: `heuBreite` gibt dort noch den Kern zwischen den Leitern — jeder Ring auf yS zog sich
        // auf die Leiter ein, rings um das Fuder eine Kerbe: der Gürtel der Bilder hang-34, haufen-34)
        if (Y > h.yS) return e * heuBreite(h, Y);
        const s = Math.max(0, (Y - lo) / Math.max(1e-6, h.yS - lo));
        return e * h.a * (1 - 0.12 * (1 - s) * (1 - s));
    }
    function heuVolumen(h) {
        let v = 0;
        const nu = 24,
            ny = 28;
        for (let i = 0; i < nu; i++) {
            const u = (i + 0.5) / nu,
                e = heuEnde(u),
                top = h.yD + (h.top - h.yD) * heuKopf(u); // (die Kuppen gleichen sich längs aus: das Volumen ohne sie)
            let A = 0;
            for (let j = 0; j < ny; j++) A += 2 * heuRing(h, u, h.y0 + ((top - h.y0) * (j + 0.5)) / ny) * ((top - h.y0) / ny);
            // (der Mantel je Seite: `mantel` dick vom Ausladen bis zum Saum — innen, zwischen ihm und den Rädern, ist Luft)
            A += 2 * HEU_FORM.mantel * e * Math.max(0, h.yD + (h.yS - h.yD) * heuKopf(u) - heuSaum(h, u));
            v += (A * (h.xb - h.xa)) / nu;
        }
        return v;
    }
    // kg: das Fuder dieser Masse; ohne kg das volle (`hoch` über dem Bett) — mit seinem Volumen `vol`
    function ladungHeu(M, kg) {
        const U = LADUNG.heu,
            yS = M.yB + M.hoch + HEU_FORM.ausladen,
            h = { xa: M.x0 - HEU_FORM.ende, xb: M.x1 + HEU_FORM.ende, y0: M.yB + 0.02, yD: M.yB + HEU_FORM.haengt * M.hoch, yW: M.yB + M.hoch, yS, hb: M.hb, weit: M.weit, a: M.hzR + U.ueber, top: M.yB + U.hoch };
        h.yU = Math.min(h.yD - 0.1, M.rR != null ? M.rR : M.yB); // (der Saum des Mantels: die Nabe des Hinterrads)
        if (kg != null) {
            let lo = yS + 0.05,
                hi = M.yB + 4;
            for (let k = 0; k < 40; k++) {
                h.top = (lo + hi) / 2;
                if (heuVolumen(h) < kg / U.rho) lo = h.top;
                else hi = h.top;
            }
            h.top = (lo + hi) / 2;
        }
        h.vol = heuVolumen(h);
        // der Wiesbaum: seine Unterkante in der Mitte `druck` unter dem Scheitel, zu den Enden im Bogen (`heuBaumY`) — so tief, wie
        // das Fuder bei u = 0,5 ± `bogenU` unter ihm eingedrückt läge
        const e = heuKopf(0.5 - WIESBAUM.bogenU);
        h.pY = h.top - WIESBAUM.druck;
        h.bogen = Math.max(0, h.pY - (h.yD + (h.top - h.yD - WIESBAUM.druck) * e));
        return h;
    }
    // der Wurf aus dem Ort (kein Zufall: dasselbe Fuder, dasselbe Heu) — ein Hash auf ganzen Zahlen (der Ort auf den Millimeter):
    // jede V8 rechnet ihn gleich (der Sinus-Hash trug ein Bit des Sinus × 43 758 in die Bytes, PLATTFORM-PROBE v3)
    function heuWurf(a, b) {
        let h = Math.imul(Math.round(a * 1000) | 0, 0x27d4eb2d) ^ Math.imul(Math.round(b * 1000) | 0, 0x165667b1);
        h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
        h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
        return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
    }
    // DER DRUCK DES WIESBAUMS: unter ihm liegt das Heu auf seiner Unterkante (`heuBaumY`), beidseits quillt es bis `rinne` neben
    // ihm hoch — nur im oberen `tief` des Fuders (das Heu darunter trägt). Gepresst, nicht verdrängt: die Masse bleibt, das Heu
    // unter dem Baum ist dichter.
    function heuBaumY(h, u) {
        const s = (u - 0.5) / WIESBAUM.bogenU;
        return h.pY - h.bogen * s * s;
    }
    function heuDruck(h, u, z, y) {
        const c = Math.abs(z) / WIESBAUM.rinne;
        if (c >= 1) return 0;
        const scheitel = heuY(h, u, h.xa + (h.xb - h.xa) * u, h.top),
            d = scheitel - heuBaumY(h, u);
        if (!(d > 0)) return 0;
        const g = Math.min(1, Math.max(0, (y - (scheitel - WIESBAUM.tief)) / WIESBAUM.tief));
        return -d * (1 - c * c) * (1 - c * c) * g;
    }
    // die Höhe des Rings k von nk im Profil ohne Ende (Y): vom Saum `lo` bis zum Ausladen gleich verteilt, darüber gleich im
    // Winkel der Ellipse — die Ringe drängen sich zum Scheitel, wo der Wiesbaum seine Rinne drückt
    function heuProfilY(h, k, nk, lo) {
        const n2 = Math.round(nk * 0.55),
            n1 = nk - n2;
        if (k <= n1) return lo + ((h.yS - lo) * k) / n1;
        return h.yS + (h.top - h.yS) * Math.sin((Math.PI / 2) * ((k - n1) / n2));
    }
    // die Haut des Fuders (Ringe längs, je Ring der Umriss vom Saum links über den Scheitel zum Saum rechts): über dem
    // oberen Baum die Lagen (je `lage` ein Wulst) und in jeder Lage die Gabelladungen (je `gabel` längs ein Bausch, Lage um
    // Lage versetzt); der Mantel darunter hängt in Falten (je Gabel eine, `falte`) und geht über `fuge` m in die Lagen über; alles kraus
    function heuLage(h, x, y, sd) {
        const j = Math.floor((y - h.yD) / HEU_FORM.lage),
            // (der Wulst rund: √|sin| trug zwischen zwei Lagen eine scharfe Kerbe — am Ausladen las sie sich als Naht, Bild haufen-seite)
            sw = Math.sin((Math.PI * (y - h.yD)) / HEU_FORM.lage),
            wulst = sw * sw - 0.6, // (ohne Math.pow: PLATTFORM-PROBE v3)
            bausch = Math.sin((2 * Math.PI * x) / HEU_FORM.gabel + j * 1.9 + (sd > 0 ? 0.7 : 0)),
            falte = Math.sin((2 * Math.PI * x) / HEU_FORM.gabel + (sd > 0 ? 0.7 : 0) + 0.8 * heuWurf(x * 0.7, sd)),
            g0 = Math.min(1, Math.max(0, (y - (h.yS - 0.2)) / HEU_FORM.fuge)),
            g = g0 * g0 * (3 - 2 * g0); // (weich: über `fuge` m ohne Kante — vorher 0,5 m, der Gürtel)
        return 1 + (1 - g) * HEU_FORM.falte * falte + g * (0.06 * wulst + 0.05 * bausch * (0.6 + 0.4 * wulst)) + HEU_FORM.kraus * (heuWurf(x * 3.1, y * 2.7 + sd) - 0.5);
    }
    // der zottige Saum des Rings am Ort x, je Seite ein anderer (am Ende gerafft: e)
    function heuSaumZ(h, u, x, sd) {
        return heuSaum(h, u) + HEU_FORM.saum * heuEnde(u) * (heuWurf(x, sd * 0.37) - 0.5);
    }
    function heuNetz(h, m) {
        const nu = teil(28, 12),
            nk = teil(22, 9),
            pos = [],
            idx = [],
            ring = 2 * nk + 2;
        for (let i = 0; i <= nu; i++) {
            const u = i / nu,
                x = h.xa + (h.xb - h.xa) * u,
                top = heuY(h, u, x, h.top);
            const seite = (sd, k) => {
                const lo = heuSaumZ(h, u, x, sd),
                    Y = heuProfilY(h, k, nk, lo),
                    y = k === nk ? top : heuY(h, u, x, Y),
                    w = k === nk ? 0 : heuHaut(h, u, Y, lo) * heuLage(h, x, y, sd);
                pos.push(x, y + heuDruck(h, u, w, y), sd * w);
            };
            for (let k = 0; k <= nk; k++) seite(-1, k);
            for (let k = nk; k >= 0; k--) seite(1, k);
        }
        for (let i = 0; i < nu; i++)
            for (let k = 0; k < ring - 1; k++) {
                const a = i * ring + k,
                    b = a + ring;
                idx.push(a, a + 1, b, a + 1, b + 1, b);
            }
        for (let i = 0; i < nu; i++) {
            const a = i * ring + ring - 1,
                b = a + ring;
            idx.push(a, i * ring, b, i * ring, (i + 1) * ring, b);
        }
        return netz(pos, idx, m);
    }
    // DER ZOTTIGE RAND: Halmbüschel (je ein schmales Dreieck, beidseitig) stehen aus der Haut, gebogen nach unten — über dem
    // Ausladen schräg hinaus, aus dem Mantel hängen sie herab (das 1,5-Fache lang, kaum nach außen); längs gleich dicht, quer zum
    // Scheitel gedrängt (der Wurf q → 1 − (1 − q)²)
    function heuHalme(h, m) {
        const pos = [],
            nu = teil(56, 18),
            nk = teil(30, 9),
            L = HEU_FORM.halm;
        for (let i = 0; i < nu; i++)
            for (let k = 0; k < nk; k++)
                for (const sd of [-1, 1]) {
                    const u = (i + heuWurf(i, k + sd)) / nu,
                        x = h.xa + (h.xb - h.xa) * u,
                        lo = heuSaumZ(h, u, x, sd),
                        q = (k + heuWurf(k, i - sd)) / nk,
                        Y = lo + (h.top - lo) * (1 - (1 - q) * (1 - q)),
                        y = heuY(h, u, x, Y),
                        // (wie weit der Halm hängt: im Mantel ganz, über dem Ausladen bis `fuge` darüber übergehend — kein Saum)
                        hg = Math.min(1, Math.max(0, (h.yS + 0.5 - Y) / HEU_FORM.fuge)),
                        w = heuHaut(h, u, Y, lo) * heuLage(h, x, y, sd),
                        ny = Math.max(0, Y - h.yS) / Math.max(0.3, h.top - h.yS),
                        n = Math.hypot(1, ny),
                        len = L * (0.5 + heuWurf(x, y)) * (1 + 0.5 * hg),
                        bx = x,
                        bz = sd * w * 0.98,
                        by = y + heuDruck(h, u, bz, y),
                        tx = bx + (heuWurf(y, x) - 0.5) * len,
                        ty = by + (1 - hg) * ((0.5 * len * ny) / n - len * 0.4) - hg * 0.9 * len,
                        tz = bz + sd * len * ((1 - hg) / n + 0.3 * hg),
                        b2 = 0.02;
                    pos.push(bx - b2, by, bz, tx, ty, tz, bx + b2, by, bz);
                    pos.push(bx + b2, by, bz, tx, ty, tz, bx - b2, by, bz);
                }
        const idx = Array.from({ length: pos.length / 3 }, (_, i) => i);
        return netz(pos, idx, m);
    }
    // DER WIESBAUM (der Heubaum): die Stange längs über dem Scheitel, die das Fuder presst, vorn und hinten mit dem Seil an den
    // Wagen gebunden — Fichte, Ø 0,14 m, 0,15 m über die Enden des Fuders (GEWÄHLT); er gehört zur Fuhre (`lastKg`)
    // druck: so tief presst er die Mitte des Scheitels ein (Koordinator 6.12. nach Eichstetten: „etwa 0,2 m“); rinne: so weit quer
    // reicht seine Rinne; tief: so weit hinab gibt das Heu nach; bogenU: bis hier liegt er am eingedrückten Fuder an (u ab der Mitte)
    const WIESBAUM = Object.freeze({ r: 0.07, ueber: 0.15, seil: 0.012, druck: 0.2, rinne: 0.55, tief: 0.6, bogenU: 0.35 });
    function wiesbaumKg(M) {
        return Math.PI * WIESBAUM.r ** 2 * (M.x1 - M.x0 + 2 * HEU_FORM.ende + 2 * WIESBAUM.ueber) * stoffRhoArt("kasten");
    }
    function wiesbaum(h, M, holz, seil) {
        const teile = [],
            xa = h.xa - WIESBAUM.ueber,
            xb = h.xb + WIESBAUM.ueber,
            // die Mitte der Stange über der Unterkante, die im Heu liegt (`heuBaumY`): die Seile ziehen die Enden im Bogen hinab
            y = (x) => heuBaumY(h, (x - h.xa) / (h.xb - h.xa)) + WIESBAUM.r;
        const stab = (p, q, r, m, n) => {
            const d = new THREE.Vector3(q[0] - p[0], q[1] - p[1], q[2] - p[2]),
                me = walze(0, 0, 0, "y", r, d.length(), m, n);
            me.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
            me.position.set((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2);
            teile.push(me);
        };
        // die Stange in Stücken längs ihres Bogens (je Stück um den Radius verlängert: die Fugen schließen)
        const ns = teil(6, 3);
        for (let i = 0; i < ns; i++) {
            const x0 = xa + ((xb - xa) * i) / ns - (i > 0 ? WIESBAUM.r : 0),
                x1 = xa + ((xb - xa) * (i + 1)) / ns + (i < ns - 1 ? WIESBAUM.r : 0);
            stab([x0, y(x0), 0], [x1, y(x1), 0], WIESBAUM.r, holz, teil(10, 6));
        }
        // je Ende das Seil straff zum Wagen hinab (hinten an den Langbaum, vorn an den Schemel) und ein Bund um die Stange
        for (const [xe, xw] of [[xa + 0.06, M.x0 - 0.02], [xb - 0.06, M.x1 + 0.02]]) {
            stab([xe, y(xe), 0], [xw, M.yB - 0.08, 0], WIESBAUM.seil, seil, teil(6, 4));
            const bund = new THREE.Mesh(new THREE.TorusGeometry(WIESBAUM.r + 0.01, 0.015, teil(5, 3), teil(12, 6)), seil);
            bund.rotation.y = Math.PI / 2;
            bund.position.set(xe, y(xe), 0);
            teile.push(bund);
        }
        return teile;
    }
    // DER SACK: der Umriss gedreht (der Boden rund, der Bauch voll, oben der gebundene Hals mit seinem Zipfel), liegend bzw. stehend
    // wie `ladungStapel` ihn legt; flach getreten macht ihn `hoch` (die Achse quer zur Last)
    const SACK_UMRISS = [[0, 0], [0.62, 0.0], [0.92, 0.08], [1, 0.2], [1, 0.62], [0.86, 0.8], [0.4, 0.9], [0.22, 0.93], [0.34, 0.98], [0, 1]];
    function sackNetz(p, U, m) {
        const r = U.breit / 2,
            pts = SACK_UMRISS.map(([a, t]) => new THREE.Vector2(a * r, (t - 0.5) * U.lang)),
            me = new THREE.Mesh(new THREE.LatheGeometry(pts, teil(14, 7)), m);
        me.castShadow = me.receiveShadow = true;
        if (p.quer) me.rotation.x = Math.PI / 2;
        else if (!p.steh) me.rotation.z = Math.PI / 2;
        me.position.set(p.x, p.y, p.z);
        return me;
    }
    // DIE WALZE DER LAST mit genau `n` Kanten (`n` kommt schon durch `teil`): `C` teilt über `cyl` ein zweites Mal, mit dem
    // Minimum 8 — auf der Stufe 1 trug das Scheit (6 → 5 Kanten gewollt) 8, das Seil des Wiesbaums (6 → 4) 8, mehr als auf der
    // Stufe 0 (Kastenkarren: Dreiecke der Last L0 2 856, L1 3 808). Die Stufe 0 bleibt byte-gleich (`teil` gibt dort `n` zurück)
    function walze(cx, cy, cz, axis, r, len, m, n) {
        const me = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, n), m);
        me.castShadow = me.receiveShadow = true;
        if (axis === "z") me.rotation.x = Math.PI / 2;
        else if (axis === "x") me.rotation.z = Math.PI / 2;
        me.position.set(cx, cy, cz);
        return me;
    }
    // DIE GESTALT DER LAST (Baugruppe `last`: `teilKg` wiegt sie nie — ihr Gewicht ist `lastKg`)
    function ladungTeile(P, M, Q) {
        const U = LADUNG[P.ladung],
            m = Q(U.stoff),
            teile = [];
        if (P.ladung === "heu") {
            const h = ladungHeu(M, P.lastKg - Math.round(wiesbaumKg(M)));
            return [heuNetz(h, m), heuHalme(h, m), ...wiesbaum(h, M, Q("kasten"), Q("jute"))];
        }
        const st = ladungStapel(P, M, U, P.ladungN || 0),
            eisen = Q("eisen");
        st.forEach((p, i) => {
            const achse = p.steh ? "y" : p.quer ? "z" : "x";
            if (P.ladung === "sack" || P.ladung === "holz") {
                const r = U.breit / 2,
                    me = P.ladung === "holz" ? walze(p.x, p.y, p.z, achse, r, U.lang, m, teil(6, 5)) : sackNetz(p, U, m);
                // der Sack liegt flach (seine Höhe), das Scheit gespalten (sechs Kanten, je Stück gedreht)
                if (P.ladung === "sack") (p.quer || p.steh ? me.scale.setZ : me.scale.setX).call(me.scale, U.hoch / U.breit);
                else {
                    // das Scheit liegt, wie es geworfen ist: um seine Achse gedreht, ein wenig quer und gekippt
                    me.rotateY(i * 1.3);
                    me.rotateX((heuWurf(i, 1) - 0.5) * 0.3);
                    me.rotateZ((heuWurf(i, 2) - 0.5) * 0.25);
                    me.position.x += (heuWurf(i, 3) - 0.5) * 0.04;
                }
                teile.push(me);
                return;
            }
            // das Fass: der Bauch aus der Drehung seines Umrisses, zwei Reifen
            const L = U.lang,
                rB = U.breit / 2,
                pts = [new THREE.Vector2(0, -L / 2)];
            for (let k = 0; k <= 8; k++) pts.push(new THREE.Vector2(U.kopf + (rB - U.kopf) * Math.sin((Math.PI * k) / 8), -L / 2 + (L * k) / 8));
            pts.push(new THREE.Vector2(0, L / 2));
            const fass = new THREE.Mesh(new THREE.LatheGeometry(pts, teil(16, 8)), m);
            if (p.quer) fass.rotation.x = Math.PI / 2;
            else fass.rotation.z = Math.PI / 2;
            fass.position.set(p.x, p.y, p.z);
            teile.push(fass);
            for (const t of [-0.32, 0.32]) {
                const reif = new THREE.Mesh(new THREE.TorusGeometry(U.kopf + (rB - U.kopf) * Math.sin(Math.PI * (0.5 + t)) + 0.004, 0.008, teil(5, 3), teil(18, 8)), eisen);
                if (p.quer) reif.position.set(p.x, p.y, p.z + t * L);
                else (reif.rotation.y = Math.PI / 2), reif.position.set(p.x + t * L, p.y, p.z);
                teile.push(reif);
            }
        });
        return teile;
    }
    // DER BODEN DES KARRENS über der Straße: auf zwei Achsen liegt er über dem Schemel (Achse + 0,12 + 0,12), auf EINER (der Karren,
    // das Gig, der Streitwagen) auf den Bäumen über der Achse (+ 0,06 + 0,12); die Kultur nennt ihn, wo ihr Wagen tiefer oder höher
    // trägt (FUHRWERK `boden`: der Streitwagen steht auf der Achse). EINE Zahl für das Maß (`karrenMass`) und die Form (`fuhrwerkForm`).
    function karrenBoden(P) {
        if (P.boden != null) return P.boden;
        return P.radR + (P.achsen === 1 ? 0.06 : 0.12) + 0.12;
    }
    function karrenMass(H, P) {
        const S = scal(H, P),
            rR = H.HUB_RL[1],
            rF = H.HUB_FL[1],
            hzR = Math.abs(H.HUB_RL[2]),
            yS = P.boden != null ? P.boden - 0.12 : rR + (P.achsen === 1 ? 0.06 : 0.12),
            yB = karrenBoden(P),
            hoch = P.guertel - yB,
            // die Leiter steht schräg über das Rad (`wand: "leiter"`); jede andere Wand steht senkrecht auf dem Rand des Bodens
            weit = !P.wand || P.wand === "leiter" ? hzR + 0.12 : S.hz,
            hb = S.hz,
            sitzM = P.sitzH != null ? P.sitzH : KARREN_GESETZ.sitzM,
            ySitz = yB + sitzM;
        // die Leiter steht schräg: ihre halbe Breite auf der Höhe des Sitzbretts
        const sitzBreit = hb + ((weit - hb) * Math.min(sitzM, Math.max(0.05, hoch))) / Math.max(0.05, hoch);
        // der Sitz der Kultur (`sitzLage`: sein Ort längs, 0 am Heck, 1 an der Nase — der Einachser trägt ihn über der Achse);
        // sonst hinter dem Schoßbrett
        const xSitz = P.sitzLage != null ? S.tailX + (S.noseX - S.tailX) * P.sitzLage : S.noseX - KARREN_GESETZ.tiefeM;
        return {
            S,
            rR,
            rF,
            hzR,
            fAx: S.fAx,
            rAx: S.rAx,
            hb,
            x0: S.tailX,
            x1: S.noseX,
            yS,
            yB,
            hoch,
            weit,
            ySitz,
            sitzBreit,
            xSitz,
        };
    }
    function bauKarren(H, P, ctx) {
        const Q = epocheStoff,
            holz = ctx.bodyMat, // Kasten und Leitern unter der Lasur der Gestalt (`baueFahrzeug`)
            dunkel = Q("gestell"),
            eisen = Q("eisen");
        const { rR, rF, hzR, fAx, rAx, hb, x0, x1, yS, yB, hoch, weit, ySitz, sitzBreit, xSitz } = karrenMass(H, P);
        const einachs = P.achsen === 1,
            wand = P.wand || "leiter";
        const unter = [],
            kasten = [],
            leitern = [];
        // die Achsen (Holz, die Schenkel in der Nabe), die Schemel über ihnen, der Drehschemel-Kranz vorn, der Langbaum
        unter.push(B(rAx, rR, 0, 0.06, 0.06, hzR - 0.05, dunkel));
        if (einachs && P.bett === "leiter") {
            // DAS LEITERBETT (`LEITER_BETT`): die zwei Holme liegen auf der Achse am Rand der Breite (ihre Mitte auf yB), je ein Eisen
            // bindet sie über der Achse (ein Band, kein Block: es wiegt, `teilKg`); die Sprossen quer zwischen ihnen tragen die Last. Vorn laufen die Holme als Schere weiter
            // (`buildDeichsel`), kein Polster, kein Boden aus Brettern
            // (die Holme im Holz der Schere, die sie vorn sind: der Stoff ihrer Bäume, `buildDeichsel` M.rimM — die Sprossen ebenso)
            const K = LEITER_BETT,
                holm = ctx.M.rimM;
            for (const sd of [-1, 1]) {
                kasten.push(B((x0 + x1) / 2, yB, sd * hb, (x1 - x0) / 2, K.holm / 2, K.holm / 2, holm));
                unter.push(B(rAx, yB + K.holm / 2 + 0.004, sd * hb, 0.04, 0.004, K.holm / 2 + 0.008, eisen)); // das Band über dem Holm (8 mm)
            }
            for (const x of leiterSprossen(x0, x1)) kasten.push(B(x, yB + K.holm / 2 - K.sprosseH / 2, 0, K.sprosseB / 2, K.sprosseH / 2, hb - K.holm / 2, holm));
        } else if (einachs) {
            // DER EINACHSER: der Kasten ruht mit dem Polster auf der einen Achse, zwei Bäume tragen ihn längs (sie laufen vorn in
            // die Deichsel oder die Schere)
            unter.push(B(rAx, (rR + yS) / 2 + 0.03, 0, 0.06, (yS - rR) / 2, hb + 0.05, holz));
            for (const sd of [-1, 1]) unter.push(B((x0 + x1) / 2, yS + 0.02, sd * hb * 0.8, (x1 - x0) / 2, 0.04, 0.04, dunkel));
        } else {
            unter.push(B(fAx, rF, 0, 0.06, 0.06, hzR - 0.05, dunkel));
            unter.push(B(rAx, (rR + yS) / 2 + 0.03, 0, 0.06, (yS - rR) / 2, hb + 0.05, holz));
            unter.push(B(fAx, (rF + yS) / 2 + 0.03, 0, 0.06, (yS - rF) / 2, hb + 0.05, holz));
            if (P.wiege) {
                // DIE WIEGE (Oseberg): der Korb ruht lose in den gebogenen Böcken über den festen Achsen — „Oppå de ovenfor beskrevne
                // tverstykker er anbragt bukker hvorpå vognens karm hviler“ (KHM C55000/224) —, kein Drehschemel
                const kb = hb + ((P.korb || hb) - hb) * 0.6;
                for (const xa of [rAx, fAx]) unter.push(strang([[xa, yB + hoch * 0.6, -kb], [xa, yB - 0.03, -hb], [xa, yB - 0.03, hb], [xa, yB + hoch * 0.6, kb]], [1, 0, 0], 0.08, 0.07, holz));
            } else {
                const kranz = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.018, teil(6, 3), teil(24, 10)), eisen);
                kranz.rotation.x = Math.PI / 2;
                kranz.position.set(fAx, (rF + yS) / 2 + 0.02, 0);
                unter.push(kranz);
            }
            unter.push(strang([[x0 + 0.15, rR + 0.05, 0], [rAx, rR + 0.08, 0], [fAx, rF + 0.1, 0]], [0, 0, 1], 0.09, 0.08, dunkel));
        }
        // die Bodenbretter längs (5 cm Fuge zum Nachbarn wäre Schüttgut-fern: 1 cm)
        const nBrett = P.bett === "leiter" ? 0 : Math.max(3, Math.round((2 * hb) / 0.2));
        for (let i = 0; i < nBrett; i++) {
            const w = (2 * hb - (nBrett - 1) * 0.01) / nBrett;
            kasten.push(B((x0 + x1) / 2, yB, -hb + w / 2 + i * (w + 0.01), (x1 - x0) / 2, 0.018, w / 2, holz));
        }
        if (wand === "leiter" || wand === "brett") kasten.push(B(x1 - 0.02, yB + hoch * 0.35, 0, 0.02, hoch * 0.35, hb, holz)); // das Schoßbrett vorn
        // das Spritzbrett (`spritz`, das Gig, die Karjol): vor den Füßen schräg aufwärts, es fängt den Kot der Hufe
        if (P.spritz) kasten.push(B(x1 + 0.12, yB + P.spritz / 2, 0, 0.015, P.spritz / 2, hb * 0.9, Q("leder"), -0.35));
        // das Sitzbrett quer über den Leitern (`KARREN_GESETZ`): seine Oberkante ist der Sitz des Gesetzes; die Bank (`sitz: "bank"`,
        // der Wagen der Leute) steht auf ihrem Kasten mit Polster und Lehne
        const KG = KARREN_GESETZ;
        if (!P.sitz || P.sitz === "brett") kasten.push(B(xSitz, ySitz - KG.brettM / 2, 0, KG.brettTiefeM / 2, KG.brettM / 2, sitzBreit, holz));
        else if (P.sitz === "bank") {
            const sb = Math.min(sitzBreit, hb) * 0.95;
            kasten.push(B(xSitz, (yB + ySitz) / 2 - 0.03, 0, 0.2, (ySitz - yB) / 2 - 0.03, sb, holz));
            kasten.push(B(xSitz, ySitz - 0.03, 0, 0.22, 0.04, sb, Q("leder")));
            kasten.push(B(xSitz - 0.21, ySitz + 0.24, 0, 0.03, 0.26, sb, holz, -0.18));
        }
        const wandG = wand === "leiter" ? null : karrenWand(P, { x0, x1, yB, hoch, hb, holz, dunkel, eisen });
        // DIE LEITERN: je Seite der untere Baum am Rand des Bodens, der obere über dem Rad, die Sprossen alle 0,3 m dazwischen
        for (const sd of wand === "leiter" ? [-1, 1] : []) {
            const unten = [
                    [x0, yB + 0.03, sd * hb],
                    [x1, yB + 0.03, sd * hb],
                ],
                oben = [
                    [x0 - 0.12, yB + hoch, sd * weit],
                    [x1 + 0.12, yB + hoch, sd * weit],
                ];
            leitern.push(strang(unten, [0, 1, 0], 0.08, 0.06, dunkel));
            leitern.push(strang(oben, [0, 1, 0], 0.07, 0.06, dunkel));
            const n = Math.max(4, Math.round((x1 - x0) / 0.3));
            for (let i = 0; i <= n; i++) {
                const x = x0 + 0.05 + ((x1 - x0 - 0.1) * i) / n;
                leitern.push(strang([[x, yB + 0.03, sd * hb], [x, yB + hoch, sd * weit]], [1, 0, 0], 0.035, 0.035, holz));
            }
            // die Rungen: von den Enden der Schemel zum oberen Baum, mit Eisen gebunden
            for (const xa of einachs ? [rAx] : [rAx, fAx]) {
                leitern.push(strang([[xa, yS - 0.05, sd * (hb + 0.03)], [xa, yB + hoch, sd * weit]], [1, 0, 0], 0.05, 0.05, dunkel));
                leitern.push(B(xa, yS + 0.02, sd * (hb + 0.03), 0.035, 0.03, 0.035, eisen));
            }
        }
        const innen = new THREE.Group();
        innen.add(baugruppe("boden", kasten));
        const aussenG = new THREE.Group();
        aussenG.add(baugruppe("unterwagen", unter));
        // DIE LAST AUF DEM LEITERBETT (`lastKg`, `TAWARA`): die Ballen liegen quer auf den Sprossen, jede Reihe in den Mulden der
        // unteren, je Ballen die Deckel an den Enden und drei Bänder aus Strohseil
        if (P.bett === "leiter" && P.lastKg > 0) {
            const T = TAWARA,
                stroh = Q("stroh"),
                xm = (x0 + x1) / 2,
                yT = yB + LEITER_BETT.holm / 2,
                d = 2 * T.r + 0.02,
                ballen = [];
            tawaraLagen(Math.round(P.lastKg / T.kg)).forEach((m, j) => {
                for (let i = 0; i < m; i++) {
                    const x = xm + (i - (m - 1) / 2) * d,
                        y = yT + T.r + j * d * 0.87;
                    ballen.push(C(x, y, 0, "z", T.r, T.len, stroh, teil(16, 8)));
                    for (const sd of [-1, 1]) ballen.push(C(x, y, (sd * T.len) / 2, "z", T.r * 0.8, 0.04, dunkel, teil(12, 6)));
                    for (const z of [-T.len * 0.3, 0, T.len * 0.3]) {
                        const band = new THREE.Mesh(new THREE.TorusGeometry(T.r * 1.01, 0.012, teil(5, 3), teil(18, 8)), stroh);
                        band.position.set(x, y, z);
                        ballen.push(band);
                    }
                }
            });
            aussenG.add(baugruppe("last", ballen));
        }
        // DIE LAST DER ZEILE (`ladung`, `ladungForm`): Heu, Säcke, Fässer, Scheitholz
        if (P.ladung && P.ladung !== "tawara" && P.lastKg > 0) aussenG.add(baugruppe("last", ladungTeile(P, { x0, x1, yB, hoch, hb, weit, hzR, xSitz, rR }, Q)));
        if (wand === "leiter") aussenG.add(baugruppe("leiter", leitern));
        else if (wandG.length) aussenG.add(baugruppe("wand", wandG));
        // DAS DACH DER KULTUR über dem Kasten: die Plane auf Spriegeln (`plane`: der Scheitel über der Wand — Kobelwagen, Planwagen,
        // Carpentum, der Pekinger Karren, das Gissha), der Schirm auf seinem Stab (`schirm`: [Höhe über dem Boden, Halbmesser] —
        // die Wagen des Ersten Kaisers), das Faltdach hinter dem Sitz (`verdeck`: die Karjol, die Rikscha)
        const yW = yB + hoch;
        if (P.plane > 0) {
            const ue = P.planeUeber || 0,
                pa = x0 - ue,
                pb = x1 + ue,
                pw = weit + 0.03,
                tuch = Q("segeltuch"),
                bg = [],
                punkt = (u, v, s) => [pa + (pb - pa) * u, yW + P.plane * Math.sin(Math.PI * v) * s, pw * s * Math.cos(Math.PI * v)];
            bg.push(gitter(teil(8, 2), teil(14, 6), (u, v) => punkt(u, v, 1), tuch, false));
            bg.push(gitter(teil(8, 2), teil(14, 6), (u, v) => punkt(u, v, 0.985), tuch, true));
            const nS = Math.max(2, Math.round((pb - pa) / 0.6));
            for (let i = 0; i <= nS; i++) {
                const u = 0.02 + (0.96 * i) / nS;
                bg.push(strang(Array.from({ length: teil(10, 5) + 1 }, (_, j) => punkt(u, j / teil(10, 5), 1.01)), [1, 0, 0], 0.03, 0.03, dunkel)); // der Spriegel
            }
            aussenG.add(baugruppe("plane", bg));
        }
        if (P.schirm) {
            const [hS, rS] = P.schirm,
                xs = (x0 + x1) / 2,
                tuch = Q("segeltuch"),
                dach = new THREE.Mesh(new THREE.ConeGeometry(rS, rS * 0.22, teil(16, 8), 1, true), tuch);
            dach.position.set(xs, yB + hS + rS * 0.11, 0);
            dach.castShadow = dach.receiveShadow = true;
            aussenG.add(baugruppe("schirm", [C(xs, yB + hS / 2, 0, "y", 0.025, hS, dunkel, 8), dach, C(xs, yB + hS, 0, "y", rS * 0.97, 0.02, tuch, teil(16, 8))]));
        }
        if (P.verdeck > 0) {
            const M2 = { leder: Q("leder"), holzDunkel: Q("holzDunkel"), messing: Q("messing") };
            aussenG.add(faltdach(xSitz - 0.28, ySitz + 0.05, Math.min(sitzBreit, hb) + 0.04, ySitz + 1.0, xSitz + 0.2, P.verdeck, M2));
        }
        return { innen, aussen: aussenG };
    }
    // DIE WAND DES KASTENS (FUHRWERK `wand`, außer der Leiter): `brett` — die Bohlenwand je Seite mit ihrem Rahmen, hinten das
    // Rückbrett (der Kasten der Lasten, der Wagen der Leute); `brust` — die Brustwehr des Streitwagens: vorn auf voller Höhe, die
    // Seiten fallen nach hinten auf 0,45 der Höhe, das Heck offen (der Lenker steigt von hinten auf); `bogen` — die Seiten des
    // keltischen Wagens aus zwei Bögen je Seite (die Rekonstruktion von Newbridge); `keine` — der Boden allein (der Sitz trägt).
    function karrenWand(P, K) {
        const { x0, x1, yB, hoch, hb, holz, dunkel } = K,
            w = [];
        if (P.wand === "brett") {
            for (const sd of [-1, 1]) {
                w.push(B((x0 + x1) / 2, yB + hoch / 2, sd * hb, (x1 - x0) / 2, hoch / 2, 0.02, holz));
                w.push(strang([[x0, yB + hoch, sd * (hb + 0.01)], [x1, yB + hoch, sd * (hb + 0.01)]], [0, 1, 0], 0.05, 0.04, dunkel)); // der Rahmen
            }
            w.push(B(x0 + 0.02, yB + hoch / 2, 0, 0.02, hoch / 2, hb, holz)); // das Rückbrett
        } else if (P.wand === "brust") {
            const seite = new THREE.Shape();
            seite.moveTo(x0, yB);
            seite.lineTo(x1, yB);
            seite.lineTo(x1, yB + hoch);
            seite.lineTo(x0 + (x1 - x0) * 0.25, yB + hoch * 0.45);
            seite.lineTo(x0, yB + hoch * 0.45);
            for (const sd of [-1, 1]) {
                const m = new THREE.Mesh(new THREE.ExtrudeGeometry(seite, { depth: 0.03, bevelEnabled: false }), holz);
                m.position.z = sd > 0 ? hb - 0.03 : -hb;
                w.push(m);
                w.push(strang([[x0, yB + hoch * 0.45, sd * hb], [x0 + (x1 - x0) * 0.25, yB + hoch * 0.45, sd * hb], [x1, yB + hoch, sd * hb]], [0, 0, 1], 0.04, 0.04, dunkel)); // der Handlauf
            }
            w.push(B(x1 - 0.015, yB + hoch / 2, 0, 0.015, hoch / 2, hb, holz)); // die Brust
        } else if (P.wand === "bogen") {
            const r = (x1 - x0) / 4;
            for (const sd of [-1, 1])
                for (const xm of [x0 + r, x1 - r]) {
                    const pts = bogen(xm, yB, r * 0.98, 0, Math.PI, teil(12, 6)).map(([x, y]) => [x, Math.min(yB + hoch, yB + ((y - yB) * hoch) / r), sd * hb]);
                    w.push(strang(pts, [0, 0, 1], 0.03, 0.05, dunkel)); // der Bogen
                    w.push(B(xm, yB + hoch * 0.3, sd * hb, r * 0.8, hoch * 0.3, 0.01, holz)); // das Geflecht im Bogen
                }
            w.push(B(x1 - 0.02, yB + hoch * 0.3, 0, 0.02, hoch * 0.3, hb, holz));
        } else if (P.wand === "korb") {
            // der Korb von Oseberg: drei geklinkerte Planken je Seite, unten so weit wie der Boden, oben `korb` (die halbe Breite der
            // Oberkante: „bredde ved overkanten er 1,69 m“, der Boden 70 cm — KHM C55000/224), die Giebel als Trapez
            const nP = 3,
                ko = P.korb || hb;
            for (const sd of [-1, 1])
                for (let i = 0; i < nP; i++) {
                    const za = hb + ((ko - hb) * i) / nP,
                        zb = hb + ((ko - hb) * (i + 1)) / nP,
                        pl = B((x0 + x1) / 2, yB + (hoch * (i + 0.5)) / nP, sd * (za + zb) / 2, (x1 - x0) / 2, hoch / nP / 2 + 0.012, 0.015, holz);
                    pl.rotation.x = sd * Math.atan2(zb - za, hoch / nP);
                    w.push(pl);
                }
            const giebel = new THREE.Shape();
            giebel.moveTo(-hb, yB);
            giebel.lineTo(hb, yB);
            giebel.lineTo(ko, yB + hoch);
            giebel.lineTo(-ko, yB + hoch);
            for (const x of [x0, x1 - 0.03]) {
                const m = new THREE.Mesh(new THREE.ExtrudeGeometry(giebel, { depth: 0.03, bevelEnabled: false }), holz);
                m.rotation.y = Math.PI / 2;
                m.position.x = x;
                w.push(m);
            }
        }
        return w;
    }
    // ── DIE SCHLEIFE (`topo: "schleife"`, −5000; fahrzeug.gestalt#2): zwei Kufen (`kufen`, Läufer und Pfosten), auf den Pfosten
    // die Querhölzer und darüber die Ladefläche aus Leisten; vorn verbindet ein Querholz die aufgebogenen Spitzen („the horizontal
    // holes in the tips of the runners are connected with a cross-bar“, Itkonen 1932 nach Kuokkanen 2000), daran das Zugseil des
    // Menschen. Kein Kasten, kein Sitz, kein Polster, kein Geschirr eines Tiers: für Ochsenzug um 5000 v. Chr. trägt keine
    // Quelle. Die Leisten der Ladefläche: 87–108 × 3,5–3,8 × 1,0–1,2 cm (die Leisten bei den Kufen von Alajärvi, Kuokkanen 2000);
    // GEWÄHLT: die Zahl der Leisten (5), das Querholz 4 × 3 cm, das Seil aus gedrehter Wiede (Ø 2,4 cm, 1,6 m).
    function bauSchleife(H, P, ctx) {
        const Q = epocheStoff,
            holz = ctx.bodyMat,
            dunkel = Q("holzDunkel");
        const S = scal(H, P),
            hz = S.hz;
        const { x0, x1, len } = kufeLauf(S);
        const yQ = S.ySill;
        const flach = [];
        const fl = kufeFlach(P);
        const n = Math.max(2, Math.floor((len * fl) / 0.5));
        for (let i = 0; i <= n; i++) {
            const x = x0 + 0.12 + ((len * fl - 0.12) * i) / n;
            flach.push(B(x, yQ + 0.015, 0, 0.02, 0.015, hz + 0.04, dunkel)); // das Querholz auf dem Pfosten-Paar
        }
        // die Ladefläche folgt den Reglern der Kabine (GEWÄHLT: die Last ist der Raum der Urzeit): Mitte ± Länge/2 über dem
        // flachen Lauf, der Einzug (tumblehome) zieht die äußeren Leisten zur Mitte
        const fa = x0 + 0.05,
            fb = x0 + len * fl + 0.05,
            lL = Math.min(fb - fa, P.kabineLaenge),
            xm = Math.min(fb - lL / 2, Math.max(fa + lL / 2, (fa + fb) / 2 + P.kabineMitte)),
            xa = xm - lL / 2,
            xb = xm + lL / 2,
            zw = Math.max(0.2, hz * 0.8 - P.tumblehome * 0.5);
        for (let k = 0; k < 5; k++) {
            const z = -zw + (k * 2 * zw) / 4;
            flach.push(B((xa + xb) / 2, yQ + 0.036, z, (xb - xa) / 2, 0.0055, 0.0185, holz)); // die Leiste der Ladefläche
        }
        // DIE SCHLITTEN DER KULTUR (FUHRWERK, ohne ihre Wörter byte-gleich): `bord` der Kasten über der Ladefläche (die Schlitten von
        // Oseberg), `stirn` sein Stirnbrett, `kopf` die zwei Pfosten am Heck (Sheteligs Schlitten: 42,5 cm, die Tierköpfe), `fuder`
        // die Last über dem Kasten (Heu, Holz: der Hornschlitten), `hoerner` die Spitzen der Läufer bis zur Hand des Lenkers (der
        // Hornschlitten), `gabel` die Schere des Pferds statt des Seils
        const wand = [];
        const yW = yQ + 0.042;
        if (P.bord) {
            const st = P.stirn != null ? P.stirn : P.bord;
            for (const sd of [-1, 1]) wand.push(B((xa + xb) / 2, yW + P.bord / 2, sd * zw, (xb - xa) / 2, P.bord / 2, 0.015, holz));
            wand.push(B(xa + 0.015, yW + P.bord / 2, 0, 0.015, P.bord / 2, zw, holz)); // das Rückbrett
            wand.push(B(xb - 0.015, yW + st / 2, 0, 0.015, st / 2, zw, holz)); // das Stirnbrett
            for (const sd of [-1, 1]) wand.push(strang([[xa, yW + P.bord, sd * (zw + 0.01)], [xb, yW + P.bord, sd * (zw + 0.01)]], [0, 1, 0], 0.035, 0.03, dunkel));
        }
        if (P.kopf) for (const sd of [-1, 1]) wand.push(C(xa + 0.03, yW + P.kopf / 2, sd * zw, "y", 0.035, P.kopf, dunkel, 8));
        if (P.fuder) wand.push(B((xa + xb) / 2, yW + (P.bord || 0) + P.fuder / 2, 0, (xb - xa) / 2 + 0.05, P.fuder / 2, zw + 0.08, Q("segeltuch")));
        const zug = [];
        const kv = P.kufeVorn != null ? P.kufeVorn : 0.32,
            yS = 0.025 + kv; // die Spitze des Läufers (`kufen`: aufgebogen um 0,32 m)
        zug.push(B(x1 - 0.04, yS, 0, 0.02, 0.015, hz + 0.05, dunkel)); // das Querholz der Spitzen
        if (P.hoerner) for (const sd of [-1, 1]) wand.push(strang([[x1 - 0.01, yS, sd * hz], [x1 + 0.02, (yS + P.hoerner) / 2, sd * hz], [x1 - 0.2, P.hoerner, sd * hz]], [0, 0, 1], 0.035, 0.035, dunkel));
        const schere = [];
        if (schereVon(P)) {
            // die Schere: zwei Bäume von der Ladefläche zum Rücken des Tiers (`deichselZug`), am Kopf das Querholz
            const yK = P.deichselZug != null ? P.deichselZug : 1.1,
                xk = x1 + (P.deichselL != null ? P.deichselL : 2.0) + gespannVor(P); // (rückt das Gespann vor die Kante, `gespannLage`)
            for (const sd of [-1, 1]) schere.push(strang([[xa + 0.2, yW, sd * P.gabel], [x1, (yW + yK) / 2, sd * P.gabel], [xk, yK, sd * P.gabel]], [0, 0, 1], 0.04, 0.04, dunkel));
        } else if (!P.hoerner && (traegerVon(P) || {}).griff !== "seil") zug.push(strang([[x1 - 0.02, yS, 0], [x1 + 0.7, 0.18, 0], [x1 + 1.55, 0.03, 0]], [0, 0, 1], 0.024, 0.024, dunkel)); // das Zugseil (am Hornschlitten führt die Hand)
        const lose = !P.gabel && !P.hoerner ? seilLose(traegerVon(P), dunkel) : null; // das Seil der Menschen, lose, solange keiner zieht
        const innen = new THREE.Group();
        innen.add(baugruppe("ladeflaeche", flach));
        const aussen = new THREE.Group();
        aussen.add(baugruppe("zug", zug));
        if (wand.length) aussen.add(baugruppe("kasten", wand));
        if (schere.length) aussen.add(baugruppe("deichsel", schere));
        if (lose) aussen.add(lose);
        return { innen, aussen };
    }
    // DAS LOSE SEIL (Kopf „Das Seil zeichnet der Wirt“, Folge): ein Schlitten, den Menschen am Seil ziehen (`traeger` griff seil), trägt
    // sein Seil auch ohne Zieher — es hängt an der Spitze der Kufe (`seilAnker`), fällt vor ihr auf den Boden und liegt dort als Bogen
    // nach vorn, so lang wie der Zug (vom Anker bis zur vordersten Hand bzw. zum Brustgurt, `reihe`/`gurt` der Plätze). Auf dem Boden
    // reicht es 80 % des Wegs nach vorn, der Bogen trägt den Rest (die Sinus-Welle der Länge L über D: Ausschlag A = (2D/π)·√(L/D − 1),
    // GEWÄHLT). Zieht der Wirt Menschen vor den Wagen, spannt er das Seil selbst (`_verkehrGespannSeil`) und blendet dieses aus: das Teil
    // der Maschine `seilLose` (`__schwenk.welle` → `welle` am Leaf, die Instanz außerhalb von Satz und Bündel; der Wirt nullt seine
    // Matrix, `_archBlattMatrix`). Ohne Seil der Menschen null.
    function seilLose(T, m) {
        if (!T || T.griff !== "seil" || !T.seilAnker) return null;
        const [ax, ay] = T.seilAnker,
            fern = Math.max(...T.plaetze.filter((q) => q.lose === "seil").map((q) => (q.gurt ? q.gurt[0] : q.haende[0][0])));
        const x0 = ax + 0.3,
            y = 0.015,
            L = Math.max(0.5, fern - x0),
            D = 0.8 * L,
            A = ((2 * D) / Math.PI) * Math.sqrt(L / D - 1),
            pts = [[ax, ay, 0]];
        for (let k = 0; k <= 12; k++) pts.push([x0 + (D * k) / 12, y, A * Math.sin((Math.PI * k) / 12)]);
        const g = baugruppe("seilLose", [strang(pts, [0, 1, 0], 0.024, 0.024, m)]);
        g.userData.__schwenk = { welle: "seilLose" };
        return g;
    }
    // ── DER SAUMSATTEL (`topo: "saum"`, FUHRWERK): wo kein Wagen fährt, trägt das Tier die Last — der Säumer über die Pässe der
    // Alpen (bis die Fahrstraßen kamen: Simplon 1806, Splügen 1822, Gotthard 1830 — de.wikipedia „Saumpfad“), das Kløvpferd des
    // Nordens im Sommer. Der Sattel: zwei Bretter längs je Seite des Rückgrats, vorn und hinten gehalten von je einem Bogen (snl
    // „kløv“: „to bonger (trefjøler) som i for- og bak-kant holdes sammen med bueformede brugder“), darunter das Polster; je Seite
    // eine Last, beide gleich schwer (dieselbe Quelle). Der Saum, die Last des Tiers: 120–130 kg (de.wikipedia „Saumtier“) — je
    // Seite ein Lägel (das Fässchen der Säumer) oder ein Sack (`last`: [Länge, Höhe, Breite]; GEWÄHLT aus 62 kg). Das Tier selbst ist
    // ein Wesen des Kreatur-Gesetzes (wie das Zugtier jedes Fuhrwerks): hier stehen sein Rücken (`ruecken`) und die Last.
    function bauSaum(H, P, ctx) {
        const Q = epocheStoff,
            holz = ctx.bodyMat,
            dunkel = Q("holzDunkel"),
            leder = Q("leder");
        const S = scal(H, P),
            xm = (S.fAx + S.rAx) / 2,
            yR = P.ruecken,
            [lL, lH, lB] = P.last,
            sL = 0.62; // die Länge des Sattels (GEWÄHLT: der Rücken zwischen Widerrist und Kruppe)
        const sattel = [B(xm, yR + 0.015, 0, sL / 2 + 0.06, 0.015, 0.26, leder)]; // das Polster
        for (const sd of [-1, 1]) {
            const bong = B(xm, yR + 0.06, sd * 0.13, sL / 2, 0.02, 0.07, holz);
            bong.rotation.x = sd * 0.5; // das Brett (bong) liegt schräg am Rücken
            sattel.push(bong);
        }
        for (const dx of [-sL / 2 + 0.05, sL / 2 - 0.05])
            sattel.push(strang([[xm + dx, yR + 0.05, -0.2], [xm + dx, yR + 0.2, -0.08], [xm + dx, yR + 0.24, 0], [xm + dx, yR + 0.2, 0.08], [xm + dx, yR + 0.05, 0.2]], [1, 0, 0], 0.035, 0.03, dunkel)); // der Bogen (brugd)
        const last = [];
        for (const sd of [-1, 1]) {
            const z = sd * (0.32 + lB / 2), // neben der Flanke des Tiers (halbe Breite des Pferds ≈ 0,31 m)
                y = yR - lH / 2 + 0.06;
            if (P.lastArt === "fass") last.push(C(xm, y, z, "x", lH / 2, lL, holz, teil(14, 8))); // das Lägel
            else last.push(B(xm, y, z, lL / 2, lH / 2, lB / 2, Q("segeltuch"))); // der Sack
            last.push(strang([[xm, yR + 0.22, sd * 0.06], [xm, y + lH / 2, z - sd * lB * 0.3]], [1, 0, 0], 0.012, 0.012, leder)); // der Strick zum Bogen
        }
        const innen = new THREE.Group();
        innen.add(baugruppe("sattel", sattel));
        const aussen = new THREE.Group();
        aussen.add(baugruppe("last", last));
        return { innen, aussen };
    }
    // ── DIE SÄNFTE (`topo: "saenfte"`, FUHRWERK): der Kasten auf zwei Tragstangen, Menschen tragen ihn auf den Schultern (die Sänfte
    // Chinas — das „Bu yu“ der Sui „方四尺“, vier Chi im Geviert, zh.wikipedia 轎子 —, die Lettiga Italiens). `stange` die Höhe der
    // Stangen (die Schulter, GEWÄHLT 1,3 m), `boden` der Boden des Kastens, `h` seine Wand, `dachArt` spitz (das Zeltdach) oder
    // bogen (das Tuch auf Bögen).
    function bauSaenfte(H, P, ctx) {
        const Q = epocheStoff,
            holz = ctx.bodyMat,
            dunkel = Q("holzDunkel");
        const S = scal(H, P),
            hb = S.hz,
            xm = (S.fAx + S.rAx) / 2,
            kL = P.kabineLaenge,
            xa = xm - kL / 2,
            xb = xm + kL / 2,
            yB = P.boden,
            yW = yB + P.kastenH;
        const kasten = [B(xm, yB, 0, kL / 2, 0.025, hb, dunkel)]; // der Boden
        for (const sd of [-1, 1]) kasten.push(B(xm, (yB + yW) / 2, sd * hb, kL / 2, (yW - yB) / 2, 0.02, holz)); // die Seite
        for (const x of [xa, xb]) kasten.push(B(x, (yB + yW) / 2, 0, 0.02, (yW - yB) / 2, hb, holz)); // Stirn und Rücken
        for (const [x, z] of [[xa, -hb], [xa, hb], [xb, -hb], [xb, hb]]) kasten.push(C(x, (yB + yW) / 2, z, "y", 0.035, yW - yB + 0.04, dunkel, 8)); // der Eckpfosten
        const dach = [];
        if (P.dachArt === "bogen") {
            const tuch = Q("segeltuch"),
                hoch = 0.3,
                punkt = (u, v, s) => [xa + kL * u, yW + hoch * Math.sin(Math.PI * v) * s, (hb + 0.03) * s * Math.cos(Math.PI * v)];
            dach.push(gitter(teil(6, 2), teil(10, 5), (u, v) => punkt(u, v, 1), tuch, false));
            dach.push(gitter(teil(6, 2), teil(10, 5), (u, v) => punkt(u, v, 0.985), tuch, true));
        } else {
            const r = Math.max(kL, 2 * hb) * 0.74,
                zelt = new THREE.Mesh(new THREE.ConeGeometry(r, 0.38, 4, 1), holz);
            zelt.rotation.y = Math.PI / 4;
            zelt.scale.set(kL / (r * 1.38), 1, (2 * hb) / (r * 1.38));
            zelt.position.set(xm, yW + 0.19, 0);
            dach.push(zelt, C(xm, yW + 0.42, 0, "y", 0.05, 0.1, Q("messing"), 8));
        }
        const stangen = [];
        for (const sd of [-1, 1]) stangen.push(B(xm, P.stange, sd * (hb + 0.06), (S.noseX - S.tailX) / 2, 0.04, 0.035, dunkel)); // die Tragstange
        const innen = new THREE.Group();
        innen.add(baugruppe("kasten", kasten));
        const aussen = new THREE.Group();
        aussen.add(baugruppe("dach", dach));
        aussen.add(baugruppe("stangen", stangen));
        return { innen, aussen };
    }
    // ── DER SCHEIBENKARREN (`topo: "scheibenkarren"`, −3000; fahrzeug.gestalt#2): vier Scheibenräder (`zeitRad`, das Rad aus dem
    // Laibacher Moor) fest auf zwei Achsen aus Eiche mit Vierkant (die Achse dreht mit), auf den Achsen zwei Langbäume, darauf der
    // Boden aus Bohlen und niedrige Seitenbretter; vorn die Deichsel, an ihrem Kopf das Joch für zwei Ochsen. Vier Räder: der
    // Wagen des Bronocice-Gefäßes (um 3500 v. Chr.); Achse 125 cm (dLib „Kolo z osjo“). Kein Bock, kein Sitz, kein Metall, keine
    // Speiche (das Speichenrad kommt „2000 Jahre später“, Schweizerisches Nationalmuseum, „Who invented the wheel“, 2020).
    // GEWÄHLT: der Achs-Vierkant 9 cm, die Langbäume 10 × 8 cm, die Bohlen 3 cm, die Seitenbretter 0,25 m hoch, das Joch 1,3 m
    // breit mit zwei Bögen (keine Quelle mit Maß gelesen).
    function bauScheibenkarren(H, P, ctx) {
        const Q = epocheStoff,
            holz = ctx.bodyMat,
            eiche = Q("gestell");
        const S = scal(H, P),
            rR = H.HUB_RL[1],
            rF = H.HUB_FL[1],
            hzR = Math.abs(H.HUB_RL[2]),
            { fAx, rAx } = S;
        // DIE FORMEN DER KULTUR (FUHRWERK, ohne ihre Wörter byte-gleich): `achsen: 1` der Karren auf EINER Achse (das Plaustrum, der
        // iberische Ochsenkarren, die Zweiräder von Ur), `bord` die Höhe der Seitenbretter, `schirm` die Brustwehr vorn (der Wagen der
        // Standarte von Ur: die Seiten steigen zu ihr auf), `sattel` der Grat, auf dem der Lenker reitet (das Kupfermodell von Tell
        // Agrab), `joch: false` der Mensch statt der Ochsen am Querholz
        const einachs = P.achsen === 1;
        const w = radBreite(P),
            hb = hzR - w / 2 - 0.04, // der Boden zwischen den Rädern
            yL = (einachs ? rR : Math.max(rR, rF)) + 0.045 + 0.04,
            yB = yL + 0.04 + 0.015,
            hoch = P.bord != null ? P.bord : 0.25,
            x0 = S.tailX,
            x1 = S.noseX;
        const achse = einachs
            ? [B(rAx, rR, 0, 0.045, 0.045, hzR + w / 2, eiche)]
            : [B(rAx, rR, 0, 0.045, 0.045, hzR + w / 2, eiche), B(fAx, rF, 0, 0.045, 0.045, hzR + w / 2, eiche)];
        const boden = [];
        // DER RAHMEN DER SCHERE (`gabel`, der 牛車 — Koordinator 6.12.: „in der Ref laufen die Holme als Längsbalken des Betts
        // durch“): die Holme SIND die Langbäume des Betts (sie laufen vom Heck bis zum Widerrist, unten bei der Deichsel), drei
        // Querriegel an Heck, Mitte und Stirn tragen die Bohlen, und das Bett ist dunkles Holz der Zeit (`holzDunkel`) statt der
        // Lasur der Gestalt — der Lastkarren des Fuhrmanns, kein Kasten in den Farben des Samens
        const schere = !!schereVon(P), // (zwei Tiere gehen an der Deichsel, nie in der Schere: `schereVon`)
            bohle = schere ? Q("holzDunkel") : holz;
        if (!schere) for (const sd of [-1, 1]) boden.push(B((x0 + x1) / 2, yL, sd * hb * 0.7, (x1 - x0) / 2, 0.04, 0.05, eiche)); // der Langbaum
        else for (const x of [x0 + 0.06, (x0 + x1) / 2, x1 - 0.06]) boden.push(B(x, yL, 0, 0.06, 0.04, P.gabel + 0.06, eiche)); // der Querriegel
        const nB = Math.max(3, Math.round((2 * hb) / 0.25));
        for (let i = 0; i < nB; i++) {
            const bw = (2 * hb - (nB - 1) * 0.01) / nB;
            boden.push(B((x0 + x1) / 2, yB, -hb + bw / 2 + i * (bw + 0.01), (x1 - x0) / 2, 0.015, bw / 2, bohle)); // die Bohle
        }
        // die Seitenbretter fassen die Last vom Heck bis zum Stirnbrett; das Stirnbrett steht nach den Reglern der Kabine
        // (GEWÄHLT): Mitte + Länge/2 + 0,3 m, davor bleibt der Boden frei an der Deichsel; der
        // Leiterrahmen fasst den ganzen Boden (065: Holm und Pfosten von Heck bis Stirn)
        const xf = P.rahmen === "leiter" ? x1 : Math.min(x1, Math.max(x0 + 0.6, (x0 + x1) / 2 + P.kabineMitte + P.kabineLaenge / 2 + 0.3)),
            kM = (x0 + xf) / 2,
            kL = xf - x0;
        if (P.rahmen === "leiter") {
            // DER LEITERRAHMEN (`rahmen: "leiter"`, das Kupfermodell aus Anatolien, Neues Museum, Seitenansicht — am Bild in Rad-Ø D
            // des Hinterrads gemessen, über der Achse: der Oberholm `holmD` 0,42 D — die Scheiben überragen ihn um 0,05 D —, drei
            // Pfosten je Seite, vorn der Bügel bis `buegelD` 0,85 D, sein Rücken fällt 0,67 D zurück über das Vorderrad): offen
            // zwischen Boden und Holm, kein Seitenbrett, kein Stirnbrett. Die Maße stehen in D, nie in Metern — das Modell liefert
            // Proportionen, das Laibacher Rad (Ø 0,72 m) den Maßstab (vorher Holm und Bügel in Metern über dem Boden)
            const D = 2 * rR,
                yH = rR + P.holmD * D,
                hP = yH - yB,
                zS = hb - 0.025;
            for (const sd of [-1, 1]) {
                boden.push(B(kM, yH, sd * zS, kL / 2, 0.025, 0.025, holz)); // der Oberholm
                for (const x of [x0 + 0.025, kM, xf - 0.025]) boden.push(B(x, yB + hP / 2, sd * zS, 0.025, hP / 2, 0.025, holz)); // der Pfosten
            }
            boden.push(B(x0 + 0.025, yH, 0, 0.025, 0.025, zS, holz)); // der Querholm am Heck
            if (P.buegelD) {
                // der Bügel: über der Stirn steil aus dem Holm auf seinen Scheitel, sein Rücken fällt schräg nach hinten auf den Holm
                // 0,67 D hinter der Stirn (065 am Bild: der Scheitel 0,22 D vor der Vorderachse, der Rücken landet 0,45 D hinter ihr,
                // über der hinteren Hälfte des Vorderrads; vorher 0,65 D), oben quer der Stab, der beide Seiten fasst
                const yS = rR + P.buegelD * D,
                    xR = xf - Math.min(kL * 0.45, 0.67 * D);
                for (const sd of [-1, 1]) {
                    const z = sd * zS;
                    boden.push(strang([[xf - 0.025, yH, z], [xf + 0.02, yS - 0.12, z], [xf - 0.02, yS, z], [xf - 0.14, yS - 0.03, z], [xR, yH, z]], [0, 0, 1], 0.045, 0.04, holz)); // prettier-ignore
                }
                boden.push(B(xf - 0.02, yS, 0, 0.022, 0.022, zS, holz)); // der Querstab am Scheitel
            }
        } else if (P.schirm) {
            // die Brustwehr: vorn auf `schirm`, die Seiten steigen vom Bord am Heck über das letzte Drittel zu ihr auf
            const seite = new THREE.Shape();
            seite.moveTo(x0, yB);
            seite.lineTo(xf, yB);
            seite.lineTo(xf, yB + P.schirm);
            seite.lineTo(xf - kL / 3, yB + hoch);
            seite.lineTo(x0, yB + hoch);
            for (const sd of [-1, 1]) {
                const m = new THREE.Mesh(new THREE.ExtrudeGeometry(seite, { depth: 0.03, bevelEnabled: false }), holz);
                m.position.z = sd > 0 ? hb - 0.03 : -hb;
                boden.push(m);
            }
            boden.push(B(xf - 0.015, yB + P.schirm / 2, 0, 0.015, P.schirm / 2, hb, holz));
        } else if (hoch > 0) {
            for (const sd of [-1, 1]) boden.push(B(kM, yB + hoch / 2, sd * (hb - 0.015), kL / 2, hoch / 2, 0.015, holz));
            for (const x of [x0 + 0.015, xf - 0.015]) boden.push(B(x, yB + hoch / 2, 0, 0.015, hoch / 2, hb, holz));
        }
        if (P.sattel) {
            // der Grat längs über der Mitte des Bodens, vorn der Schild über den Knien des Reiters
            boden.push(B((x0 + xf) / 2, yB + P.sattel / 2, 0, kL * 0.4, P.sattel / 2, 0.09, holz));
            boden.push(B((x0 + xf) / 2, yB + P.sattel + 0.03, 0, kL * 0.32, 0.03, 0.15, Q("leder")));
            boden.push(B(xf - 0.02, yB + P.sattel * 0.75, 0, 0.02, P.sattel * 0.75, Math.min(hb, 0.3), holz));
        }
        // die Deichsel von der Vorderachse nach vorn (wie `buildDeichsel`), an ihrem Kopf das Joch quer über den Nacken der Ochsen —
        // am Einachser von seiner Achse an, unter dem Boden
        const y0 = einachs ? yL : rF,
            xD = einachs ? rAx : fAx - 0.1,
            lang = x1 - xD + (P.deichselL != null ? P.deichselL : 2.4) + gespannVor(P), // (rückt das Gespann vor die Kante, `gespannLage`)
            yK = P.joch === false ? 0.9 : P.jochY != null ? P.jochY : Math.max(1.0, y0 + 0.5); // `jochY`: der Hals des Zugtiers (das Gespann)
        // DIE SCHERE (`gabel`, der 牛車 Japans): EIN Tier zwischen zwei Holmen statt des Paars an der Deichsel — die Holme laufen
        // auf der halben Weite der Schere vom Heck als die Langbäume des Betts gerade bis zu seiner Stirn und steigen erst davor
        // zum Widerrist (`kB`: der Anteil unter dem Bett), ein kräftiger Balken (0,12 m); das Querholz liegt über ihnen quer auf ihm
        const baeume = [];
        if (schere) {
            const xA = x0,
                langS = xD + lang - xA,
                kB = (x1 - xA) / langS;
            for (const z of [-P.gabel, P.gabel]) {
                const baum = Bsub(xA + langS / 2, y0, z, langS / 2, 0.06, 0.06, eiche, teil(20, 6), 1);
                bend(baum, "x", "y", (u) => Math.max(0, ((u + 1) / 2 - kB) / (1 - kB)) * (yK - y0));
                baeume.push(baum);
            }
        } else {
            const baum = Bsub(xD + lang / 2, y0, 0, lang / 2, 0.05, 0.05, eiche, teil(12, 4), 1);
            bend(baum, "x", "y", (u) => Math.max(0, (u + 1) / 2) * (yK - y0));
            baeume.push(baum);
        }
        const halse = P.joch === false ? [] : P.jochZ || [-1, 1];
        const joch = [B(xD + lang - 0.1, yK + 0.06, 0, 0.06, 0.05, P.joch === false ? 0.3 : schere ? P.gabel + 0.1 : P.jochZ ? Math.max(...P.jochZ) + 0.25 : 0.65, eiche)];
        for (const sd of halse) {
            const bogen = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.022, teil(6, 3), teil(14, 6), Math.PI), eiche);
            bogen.rotation.set(Math.PI, Math.PI / 2, 0);
            bogen.position.set(xD + lang - 0.1, yK + 0.04, P.jochZ ? sd : sd * 0.38);
            joch.push(bogen); // der Bogen um den Hals des Ochsen
        }
        const innen = new THREE.Group();
        innen.add(baugruppe("boden", boden));
        const aussen = new THREE.Group();
        aussen.add(baugruppe("achse", achse));
        aussen.add(baugruppe("deichsel", baeume));
        aussen.add(baugruppe("joch", joch));
        return { innen, aussen };
    }
    // ══ DAS EINSPUR-GESETZ (w28-motorrad-kern, rein additiv) — das Motorrad als Gattung DIESES Kerns ══
    // Aus dem Entwurf „ANATOMIE · MOTORRAD" des Schöpfers ziehen seine GESETZE ein, nie sein Look: EIN Bauplan, die Gattung
    // (Supersport · Naked · Café · Cruiser · Adventure — die Rezepte `motorrad_*` unten bei PRESETS) und die Kultur (Rahmen-
    // bauart · Felge · Topf-Lauf · Licht · Einarm, EINSPUR_KULTUR) sind seine Parameter. Die Geometrie leitet sich EINMAL ab
    // (`einspurAbleiten`: Nachlauf = (R·sin ε − Offset)/cos ε, der Steuerkopf folgt dem Tankkamm, das Schwingenlager dem
    // Radstand), jede Quer-Lage am Heck aus Reifenbreite, Kette und Freiraum (`einspurBahnen`, nie eine Konstante), und
    // der Federweg (federwegV vorn entlang der Lenkachse, federwegH hinten um das Lager) ist ein Parameter desselben Baus —
    // die Linse `gate:vehicle-einspur` baut jede Gattung × Kultur in Ruhe, Bremsnick, Squat und Ausfedern und zählt die
    // Schnitte der verbotenen Paare (der Entwurf: 154 Schnitte / 26 Kontakte vor den Bahnen, danach 0).
    // Die Kultur eines Wagens (CULTURES: cGrille) nennt die Kultur des Motorrads, sonst trägt das Rezept seine (`moKultur`).
    const EINSPUR_KULTUR = {
        rosso: { lab: "Rosso", rahmen: "trellis", rahmenFarbe: 0xb01f24, rad: "y5", topf: "unterheck", licht: "doppel", einarm: true },
        klinge: { lab: "Klinge", rahmen: "beam", rahmenFarbe: 0x8d97a2, rad: "stern", topf: "tief", licht: "split", einarm: false, felge: 0xe9ebee, zange: 0xe8651c },
        kante: { lab: "Kante", rahmen: "trellis", rahmenFarbe: 0xe2661a, rad: "y5", topf: "hoch", licht: "vertikal", einarm: false },
        legende: { lab: "Legende", rahmen: "cradle", rahmenFarbe: 0x1b1e24, rad: "draht", topf: "chrom", licht: "rund", einarm: false },
        eisen: { lab: "Eisen", rahmen: "cradle", rahmenFarbe: 0x15171c, rad: "draht", topf: "fett", licht: "rund-gross", einarm: false },
    };
    // Die Mindestluft zwischen zwei Teilen (m) und der Federweg, den jedes Einspur hält (m, eingefedert > 0: vorn entlang der
    // Lenkachse, hinten an der Achse; aus = Ausfedern beider) — Bau, Bahnen und die Linse lesen DIESE Zahlen.
    const EINSPUR_LUFT = 0.006;
    const EINSPUR_FEDERWEG = { vorn: 0.075, hinten: 0.06, aus: 0.045 };
    const EINSPUR_AUS_GRILL ={ oval: "rosso", hex: "kante", wide: "klinge", single: "legende", upright: "eisen" };
    function einspurKultur(P) {
        return EINSPUR_KULTUR[EINSPUR_AUS_GRILL[P.cGrille]] || EINSPUR_KULTUR[P.moKultur] || EINSPUR_KULTUR.klinge;
    }
    // DAS GESETZ DER FEDERBEINE (EIN Satz): Stereo-Holme tragen nur Café und Cruiser mit Zweiarm-Schwinge — am Einarm ist
    // links die Quer-Achse restlos belegt (Reifen → Kette → Arm), dort fährt immer das Zentralfederbein.
    function einspurStereo(P, K) {
        return (P.verk === "cruiser" || P.verk === "cafe") && !K.einarm;
    }
    // Die Geometrie EINMAL (deriveM des Entwurfs, ohne die Fahrer-Kinematik) — Bau, Linse und Fahrt lesen dieselbe Zahl.
    function einspurAbleiten(P) {
        const eps = (P.lenkkopf * Math.PI) / 180,
            sE = Math.sin(eps),
            cE = Math.cos(eps);
        const fAx = P.radstand / 2,
            rAx = -P.radstand / 2;
        const trail = (P.radRv * sE - P.gabelOffset) / cE; // Nachlauf
        const A0x = fAx + trail; // Fußpunkt der Lenkachse am Boden
        const sitz = P.sitzhoehe,
            tankTop = Math.max(P.tankH, sitz + 0.1);
        const ySKb = Math.max(P.radRv + 0.25, tankTop - 0.14),
            ySKt = ySKb + 0.13; // der Steuerkopf folgt dem Tankkamm
        const sB = ySKb / cE,
            sT = ySKt / cE;
        const g2w = (u, v) => [A0x + u * cE - v * sE, u * sE + v * cE]; // Gabel-Ebene (u quer, v entlang der Achse) → Welt
        const fV = P.federwegV || 0,
            fH = P.federwegH || 0;
        const sA = (P.radRv - P.gabelOffset * sE) / cE; // die Achse entlang der Lenkachse in Ruhe
        const axF = g2w(P.gabelOffset, sA + fV); // eingefedert: höher entlang der Achse
        const skB = [A0x - sB * sE, ySKb],
            skT = [A0x - sT * sE, ySKt];
        const xPiv = rAx + Math.max(0.46, P.radstand * 0.355),
            yPiv = P.radRh + 0.05; // Schwingenlager
        const Ls = Math.hypot(rAx - xPiv, P.radRh - yPiv),
            dyH = P.radRh + fH - yPiv;
        const aufBogen = (f) => [xPiv - Math.sqrt(Math.max(0, Ls * Ls - (P.radRh + f - yPiv) ** 2)), P.radRh + f];
        const axR = aufBogen(fH); // die Achse auf dem Bogen der Schwinge
        const xTankF = skB[0] - 0.05,
            xTankR = xTankF - P.tankL;
        const hipX = xTankR - 0.16,
            xSitzR = hipX + 0.17;
        const xTail = rAx - (0.06 + P.radstand * 0.045);
        const LT = Math.max(0.15, xSitzR - xTail);
        // das Heck-Blech folgt dem Rad (an der Schwinge): der Cruiser trägt es tief und lang, sonst der Hugger, nach vorn versetzt
        const deep = P.verk === "cruiser";
        const blech = { rr: P.radRh + (deep ? 0.032 : 0.028), rhw: P.radRh * (deep ? 0.92 : 0.48), fcx: deep ? 0 : 0.14 * P.radRh, dicke: 0.012 };
        // DER HECKRAHMEN ÜBER DEM FEDERWEG: beide Schienen (Lager-Kopf bzw. Sitz-Knoten → Heck-Knoten, Rohr 0,011) laufen mit
        // der Mindestluft über dem voll eingefederten Blech — fehlt der Raum, hebt sich das Heck (das Freiraum-Gesetz in der Höhe).
        const yTail = sitz + Math.tan((P.heckKick * Math.PI) / 180) * LT * 0.55; // der Heck-Kick des Entwurfs
        let yTailFrei = yTail;
        const axV = aufBogen(EINSPUR_FEDERWEG.hinten),
            xT = xTail + 0.06;
        // (die Luft steht senkrecht zur geneigten Schiene: ihr Lot wächst mit 1/cos der Neigung — drei Schritte reichen)
        for (let it = 0; it < 3; it++) {
            let y = yTailFrei;
            for (const k of [
                [xPiv + 0.02, yPiv + 0.13],
                [xSitzR - 0.02, sitz - 0.045],
            ]) {
                const lot = Math.hypot(1, (yTailFrei - 0.035 - k[1]) / (xT - k[0]));
                for (let i = 0; i <= 32; i++) {
                    const dx = blech.fcx + blech.rhw * (1 - i / 16);
                    const yF = axV[1] + Math.sqrt(Math.max(0, blech.rr * blech.rr - dx * dx)) + blech.dicke + (0.011 + EINSPUR_LUFT) * lot + 0.001;
                    const t = (axV[0] + dx - k[0]) / (xT - k[0]);
                    if (t > 0) y = Math.max(y, k[1] + (yF - k[1]) / t + 0.035);
                }
            }
            yTailFrei = y;
        }
        const barHalf = 0.26 + P.lenkerX * 0.25;
        const clip = P.lenkerH <= ySKt - 0.02; // Stummel statt Rohrlenker
        const gx = skT[0] - P.lenkerX,
            gy = P.lenkerH;
        // DER FAHRER (Seitenansicht des Entwurfs): die Hüfte fest, das Knie aus dem Schnitt zweier Kreise (Ober- 0,43 m,
        // Unterschenkel 0,45 m), der Rumpf zielt über den Griff — Hüft- und Kniewinkel lesen die Lehren
        const hip = [hipX, sitz + 0.1],
            foot = [P.rastenX, P.rastenH];
        const knee = einspurKreis(hip, 0.43, foot, 0.45, "x+");
        const aim = [gx - 0.06, gy + 0.3 + Math.max(0, gy - 1.0) * 0.8];
        const tvx = aim[0] - hip[0],
            tvy = aim[1] - hip[1],
            tl = Math.hypot(tvx, tvy) || 1;
        const shoulder = [hip[0] + (tvx / tl) * 0.56, hip[1] + (tvy / tl) * 0.56];
        const ang = (u, v) => {
            const dd = (u[0] * v[0] + u[1] * v[1]) / (Math.hypot(u[0], u[1]) * Math.hypot(v[0], v[1]) || 1);
            return (Math.acos(Math.max(-1, Math.min(1, dd))) * 180) / Math.PI;
        };
        const hipAng = ang([shoulder[0] - hip[0], shoulder[1] - hip[1]], [knee[0] - hip[0], knee[1] - hip[1]]);
        const kneeAng = ang([hip[0] - knee[0], hip[1] - knee[1]], [foot[0] - knee[0], foot[1] - knee[1]]);
        const mx = (skB[0] + xPiv) / 2 - 0.05,
            motorY = P.bodenfrei + 0.17;
        return { eps, sE, cE, fAx, rAx, trail, A0x, ySKb, ySKt, sB, sT, sA, sAF: sA + fV, axF, axR, skB, skT, xPiv, yPiv, xTankF, xTankR, tankTop, sitz, hipX, xSitzR, xTail, yTail, yTailFrei, barHalf, clip, gx, gy, hip, foot, knee, shoulder, hipAng, kneeAng, mx, motorY, g2w, deep, blech };
    }
    // Der Schnitt zweier Kreise (circ2 des Entwurfs): um A mit rA und um B mit rB — reichen sie nicht, der Punkt auf der
    // Strecke im Verhältnis der Radien; „y+“ nimmt den oberen, sonst den vorderen Schnitt.
    function einspurKreis(A, rA, B, rB, pick) {
        const dx = B[0] - A[0],
            dy = B[1] - A[1];
        let d = Math.hypot(dx, dy);
        if (d > rA + rB) {
            const t = rA / (rA + rB);
            return [A[0] + dx * t, A[1] + dy * t];
        }
        if (d < 1e-4) d = 1e-4;
        const a = (rA * rA - rB * rB + d * d) / (2 * d),
            h = Math.sqrt(Math.max(0, rA * rA - a * a));
        const mx = A[0] + (dx * a) / d,
            my = A[1] + (dy * a) / d,
            px = -dy / d,
            py = dx / d;
        const P1 = [mx + px * h, my + py * h],
            P2 = [mx - px * h, my - py * h];
        if (pick === "y+") return P1[1] > P2[1] ? P1 : P2;
        return P1[0] > P2[0] ? P1 : P2;
    }
    // DIE BAHNEN (deriveLanes des Entwurfs): jede Quer-Lage am Heck aus der Halbbreite des Pneus, der Nachbarbahn und der
    // Mindestluft — Kette, Arm, Federholm, Topf und Steigrohr liegen in abgeleiteten Bändern (die Kette links, z < 0).
    function einspurBahnen(P, K) {
        const tHalf = P.reifenH * 0.6, // Torus-Rohrradius des Heck-Pneus = seine halbe Breite
            rCh = 0.008,
            clr = EINSPUR_LUFT; // Kettenradius · Mindestluft
        const zArm = tHalf + 0.019 + clr; // Zweiarm-Wangen außen am Pneu
        const zc = K.einarm ? -(tHalf + rCh + clr) : -(zArm + 0.019 + rCh + clr); // die Kette innen am Einarm, sonst außen am Arm
        const zEin = zc - rCh - clr - 0.03; // der Einarm-Körper außen an der Kette
        const zPipe = 0.056 + 0.013 + 0.024 + clr; // der Krümmerlauf außen am Unterzug
        const zShock = Math.max(zPipe + 0.024 + 0.02 + clr, Math.abs(zc) + rCh + 0.02 + clr); // Federholm außen an Krümmer und Kette
        const zMufT = zShock + 0.02 + 0.044 + clr; // der Topf außen am Stereo-Holm
        const zMufA = (K.einarm ? tHalf : zArm + 0.019) + 0.043 + clr; // der Topf ohne Holme außen an Wange bzw. Pneu
        const zClimb = 0.101 + 0.03 + clr; // das Steigrohr außen am Heckrahmen
        const rail = 0.088; // die Schienen des Heckrahmens
        const rfw = tHalf + 0.008; // das Blech deckt den Pneu
        return { tHalf, rCh, clr, zc, zArm, zEin, zPipe, zShock, zMufT, zMufA, zClimb, rail, rfw };
    }
    // P (gemergt) → P des Einspur-Baus: die Maße, die Wirt und Fahr-Gesetz am Wagen lesen (Radius, Bodenfreiheit, Gürtel,
    // Dach, Breite, Überhänge), leitet der Bauplan ab — ohne `einspur` genau DASSELBE Objekt (jeder Wagen byte-gleich).
    function einspurForm(P) {
        if (!P || !P.einspur) return P;
        const Q = Object.assign({}, P);
        const D = einspurAbleiten(P);
        Q.topo = "einspur";
        Q.radR = P.radRh;
        Q.fahrhoehe = P.bodenfrei;
        Q.guertel = P.sitzhoehe;
        Q.dach = Math.max(P.lenkerH, D.tankTop) + 0.12;
        Q.spur = 2 * D.barHalf + 0.1;
        Q.ueberhangV = Math.max(P.radRv + 0.06, D.skB[0] + 0.3 - D.fAx);
        Q.ueberhangH = Math.max(P.radRh + 0.04, D.rAx - D.xTail + 0.04);
        Q.taille = 0;
        Q.tumblehome = 0;
        return Q;
    }
    function rohr(a, b, r, m, seg) {
        const A = new THREE.Vector3(a[0], a[1], a[2] || 0),
            E = new THREE.Vector3(b[0], b[1], b[2] || 0);
        const me = new THREE.Mesh(new THREE.CylinderGeometry(r, r, Math.max(1e-4, A.distanceTo(E)), teil(seg || 10, 5), 1), m);
        me.position.copy(A).add(E).multiplyScalar(0.5);
        me.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), E.sub(A).normalize());
        me.castShadow = me.receiveShadow = true;
        return me;
    }
    function ei(c, rx, ry, rz, m, rotZ) {
        const me = new THREE.Mesh(new THREE.SphereGeometry(1, teil(28, 10), teil(18, 7)), m);
        me.scale.set(rx, ry, rz);
        me.position.set(c[0], c[1], c[2] || 0);
        if (rotZ) me.rotation.z = rotZ;
        me.castShadow = me.receiveShadow = true;
        return me;
    }
    function tag(n, o) {
        o.userData.tag = n;
        return o;
    }
    // Ein Bogen um die Achse c (Radius r, Winkel a0 → a1) als Strang (Blech): Breite b quer (z), Dicke d.
    function blechBogen(c, r, a0, a1, b, d, m, z) {
        const n = teil(16, 6),
            pts = [];
        for (let i = 0; i <= n; i++) {
            const a = a0 + ((a1 - a0) * i) / n;
            pts.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r, z || 0]);
        }
        return strang(pts, [0, 0, 1], b, d, m);
    }
    // DAS EINSPUR-RAD: runder Pneu (Torus — die Halbbreite ist sein Rohr), Felge, Nabe, Speichen der Kultur, Scheibe.
    function einspurRad(r, w, art, M, scheibe) {
        const g = new THREE.Group();
        const h = w * 0.6;
        g.add(tag("tire", new THREE.Mesh(new THREE.TorusGeometry(r - h, h, teil(16, 6), teil(40, 14)), M.tire)));
        const rimR = r - 2 * h + 0.012;
        const fass = new THREE.Mesh(new THREE.CylinderGeometry(rimR, rimR, w * 0.7, teil(28, 10), 1, true), M.rimM);
        fass.rotation.x = Math.PI / 2;
        g.add(fass);
        for (const s of [-1, 1]) {
            const lip = new THREE.Mesh(new THREE.TorusGeometry(rimR, 0.01, teil(6, 3), teil(28, 10)), M.rimM);
            lip.position.z = s * w * 0.32;
            g.add(lip);
        }
        const hubR = scheibe.trommel ? scheibe.rD : 0.045;
        g.add(C(0, 0, 0, "z", hubR, scheibe.trommel ? w * 0.75 : w * 0.55, blankStoff(M, "rimD"), scheibe.trommel ? 24 : 14));
        if (art === "draht") {
            for (let i = 0; i < 16; i++) {
                const a = (i / 16) * Math.PI * 2;
                for (const s of [-1, 1]) g.add(rohr([Math.cos(a) * hubR * 0.8, Math.sin(a) * hubR * 0.8, s * w * 0.16], [Math.cos(a + 0.42 * s) * rimR, Math.sin(a + 0.42 * s) * rimR, s * w * 0.28], 0.0038, M.rimD, 5));
            }
        } else {
            const offs = art === "stern" ? [0] : [-0.17, 0.17];
            for (let i = 0; i < 5; i++)
                for (const off of offs) {
                    const a = (i / 5) * Math.PI * 2 + off;
                    g.add(B((Math.cos(a) * (rimR + hubR)) / 2, (Math.sin(a) * (rimR + hubR)) / 2, 0, (rimR - hubR) / 2, r * (art === "stern" ? 0.05 : 0.028), w * 0.07, M.rimM, a));
                }
        }
        for (const z of scheibe.z) {
            const d = new THREE.Mesh(new THREE.TorusGeometry(scheibe.rD, 0.0055, teil(6, 3), teil(30, 10)), blankStoff(M, "rimD"));
            d.position.z = z;
            g.add(d);
        }
        return g;
    }
    // DIE BREMSE — Scheibe und Zange aus dem Durchmesser der Scheibe, einem Datum der Gattung (BMW Motorrad 2019, S 1000 RR:
    // 2 × 320 mm vorn mit radialer 4-Kolben-Festzange, 220 mm hinten mit 1-Kolben-Schwimmsattel). Die Zange greift den
    // äußeren Ring ihrer Scheibe unter dem Winkel ihres Lagers: vorn hinter dem Gabelfuß, hinten auf der Schwinge.
    const EINSPUR_ZANGE = {
        vorn: { phi: (250 * Math.PI) / 180, rr: 0.024, tt: 0.042, spalt: 0.0115 },
        hinten: { phi: (29 * Math.PI) / 180, rr: 0.02, tt: 0.032, spalt: 0.0095 },
    };
    function einspurBremse(P, K, LN) {
        // die Trommel (vor der CB750, `EINSPUR_ZEIT`): die Nabe selbst bremst — kein Ring, keine Zange, die Speichen fassen ihren Rand
        return {
            vorn: P.trommelV ? { rD: P.scheibeV / 2, z: [], trommel: true } : { rD: P.scheibeV / 2, z: [-0.064, 0.064] },
            hinten: P.trommelH ? { rD: P.scheibeH / 2, z: [], trommel: true } : { rD: P.scheibeH / 2, z: [K.einarm ? -0.072 : LN.zArm - 0.023] }, // prettier-ignore
        };
    }
    // Die Zange als reine Funktion von Achse, Scheibenradius und Lager: zwei Beläge beidseits der Scheibe, die Brücke über
    // dem Rand, je Anker ein Halter. Liefert die Teile und den Radius ihrer Mitte (der Nerv einspurZangeHaelt liest ihn).
    function einspurZange(ax, rD, z, art, M, anker) {
        const Z = EINSPUR_ZANGE[art],
            c = Math.cos(Z.phi),
            s = Math.sin(Z.phi);
        const rc = rD - Z.rr * 0.5,
            cx = ax[0] + c * rc,
            cy = ax[1] + s * rc;
        const teile = [];
        for (const q of [-1, 1]) teile.push(B(cx, cy, z + q * Z.spalt, Z.rr, Z.tt, 0.006, M.cal, Z.phi));
        const rb = rD + Z.rr * 0.5 + 0.004;
        teile.push(B(ax[0] + c * rb, ax[1] + s * rb, z, 0.007, Z.tt * 0.85, Z.spalt + 0.006, M.cal, Z.phi));
        for (let i = 0; i < anker.length; i++) {
            const q = i % 2 ? 1 : -1,
                ende = [cx - s * q * Z.tt * 0.8, cy + c * q * Z.tt * 0.8, anker[i][2]];
            teile.push(limb(ende, anker[i], 0.0075, M.alu));
            teile.push(dot(anker[i], M.housing, 0.008));
        }
        return { teile, rc };
    }
    // DER NERV der Zange (O(1), still bis zum Bruch): die Mitte der Zange liegt auf dem Ring ihrer Scheibe, die Scheibe im Reifen.
    function einspurZangeHaelt(rc, rD, r, art) {
        const Z = EINSPUR_ZANGE[art];
        if (!(rD > 0) || !(rD < r)) return `${art}: Scheibe r ${rD} m nicht im Rad r ${r} m`;
        return Math.abs(rc - rD) > Z.rr ? `${art}: Zange r ${rc.toFixed(3)} m greift den Ring r ${rD.toFixed(3)} m nicht (Schwelle ${Z.rr} m)` : null;
    }
    // DIE TEILE des Einspur-Baus — getaggt (die Linse liest die Tags), ungefaltet; der Bau faltet sie je Stoff (baugruppe).
    // innen = Rahmen · Gabel · Schwinge · Kette · Federbeine · Motor · Auspuff · Rasten; aussen = die Haut (Tank, Sitz, Heck,
    // Verkleidung, Bleche, Licht). Die Räder baut buildWheels an den Achsen derselben Ableitung (`einspurRaeder`).
    function einspurTeile(P, M0, lack) {
        const D = einspurAbleiten(P),
            K = einspurKultur(P),
            LN = einspurBahnen(P, K),
            M = einspurSatz(M0, K);
        const innen = [],
            aussen = [];
        const I = (n, o) => innen.push(n ? tag(n, o) : o);
        const Au = (n, o) => aussen.push(n ? tag(n, o) : o);
        const o = P.gabelOffset,
            zf = 0.105;
        // ── VORN: die Gabel federt IN SICH (Tauchrohr gleitet im Standrohr), Brücken, Lenker, Licht ──
        const yMid = D.sAF + (D.sB - D.sAF) * 0.55;
        if (P.vorderbau === "trapez") {
            // DIE TRAPEZGABEL (`einspurZeit` vor der Telegabel, BMW R 32 1923 bis R 12 1935): je Seite ein Dreieck aus zwei Holmen vor
            // dem Steuerkopf, oben und unten ein Lenker zum Steuerrohr (das Parallelogramm), die Feder steht frei in der Mitte
            const st = blankStoff(M, "steel"),
                a = [o - 0.035, D.sB - 0.04],
                b = [o + 0.06, D.sT + 0.02];
            for (const s of [-1, 1]) {
                const z = s * zf;
                I("fork", rohr([...D.g2w(o, D.sAF - 0.02), z], [...D.g2w(b[0], b[1]), z], 0.012, st, 10));
                I("fork", rohr([...D.g2w(o, D.sAF - 0.02), z], [...D.g2w(a[0], a[1]), z], 0.011, st, 10));
                I("fork", rohr([...D.g2w(a[0], a[1]), z], [...D.g2w(b[0], b[1]), z], 0.01, st, 10));
                for (const [g0, v] of [a, b]) I(null, rohr([...D.g2w(g0, v), z], [...D.g2w(0, v), z * 0.35], 0.01, M.housing, 8));
            }
            I(null, rohr([...D.g2w(o + 0.11, D.sB), 0], [...D.g2w(o + 0.11, D.sT), 0], 0.024, M.rimM, 12));
        } else {
            for (const s of [-1, 1]) {
                const z = s * zf;
                I("fork", rohr([...D.g2w(o, D.sAF - 0.03), z], [...D.g2w(o, yMid + 0.03), z], 0.0235, blankStoff(M, "steel"), 14));
                I("fork", rohr([...D.g2w(o, yMid - 0.05), z], [...D.g2w(o, D.sT + 0.03), z], 0.0165, M.rimM, 12));
            }
            for (const [v, hh] of [
                [D.sB, 0.015],
                [D.sT, 0.013],
            ]) {
                const p = D.g2w(o * 0.5, v);
                I(null, B(p[0], p[1], 0, o * 0.5 + 0.035, hh, zf + 0.022, M.housing, D.eps));
            }
        }
        I(null, rohr([...D.g2w(0, D.sB - 0.01), 0], [...D.g2w(0, D.sT + 0.01), 0], 0.026, M.steel, 12));
        I(null, C(D.axF[0], D.axF[1], 0, "z", 0.014, 0.26, M.rimD, 10));
        // die Zangen beider Räder (einspurBremse · einspurZange), vorn je Scheibe am Gabelfuß, hinten auf der Schwinge
        const BR = einspurBremse(P, K, LN);
        const zangen = [];
        for (const z of BR.vorn.z) {
            const s = Math.sign(z);
            zangen.push(["vorn", P.radRv, BR.vorn.rD, einspurZange(D.axF, BR.vorn.rD, z, "vorn", M, [[...D.g2w(o, D.sAF + 0.05), s * 0.082], [...D.g2w(o, D.sAF - 0.01), s * 0.082]])]); // prettier-ignore
        }
        for (const z of BR.hinten.z) zangen.push(["hinten", P.radRh, BR.hinten.rD, einspurZange(D.axR, BR.hinten.rD, z, "hinten", M, [[D.axR[0] + 0.03, D.axR[1] + 0.012, z - 0.01]])]); // prettier-ignore
        for (const [art, r, rD, Zg] of zangen) {
            for (const m of Zg.teile) I("zange", m);
            const riss = einspurZangeHaelt(Zg.rc, rD, r, art);
            if (riss) console.error(`NERV einspurZange (${P.verk}): ${riss} — vehicle-core einspurZange, Täter die Bremse der Gattung`);
        }
        const lp = [D.gx, D.gy];
        for (const s of [-1, 1]) {
            if (D.clip) I(null, rohr([...D.g2w(o, D.sT + 0.03), s * zf], [lp[0] - 0.02, lp[1], s * (D.barHalf - 0.09)], 0.0125, M.housing));
            else {
                const fuss = D.g2w(o * 0.65, D.sT + 0.012);
                I(null, rohr([fuss[0], fuss[1], s * 0.045], [lp[0], lp[1] + 0.005, s * 0.055], 0.013, M.steel));
                I(null, rohr([lp[0], lp[1] + 0.005, s * 0.05], [lp[0] - 0.025, lp[1] + 0.012, s * (D.barHalf - 0.09)], 0.0125, M.steel));
            }
            I(null, rohr([lp[0] - 0.025, lp[1] + 0.012, s * (D.barHalf - 0.1)], [lp[0] - 0.045, lp[1] + 0.015, s * D.barHalf], 0.0165, M.seat));
            if (P.verk !== "voll") {
                I(null, rohr([lp[0] - 0.01, lp[1] + 0.01, s * (D.barHalf - 0.05)], [lp[0] + 0.02, lp[1] + 0.15, s * (D.barHalf + 0.045)], 0.008, M.housing));
                I(null, B(lp[0] + 0.02, lp[1] + 0.165, s * (D.barHalf + 0.045), 0.007, 0.026, 0.041, M.housing));
            }
        }
        // Schutzblech vorn (am Tauchrohr: federt mit dem Rad)
        const adv = P.verk === "adv";
        const frR = P.radRv + (adv ? 0.15 : 0.055);
        Au("fenderF", blechBogen(D.axF, frR, adv ? 0.5 : 0.35, adv ? 2.2 : 2.6, adv ? 0.11 : 0.135, 0.012, lack));
        I(null, C(D.xPiv, D.yPiv, 0, "z", 0.024, 0.16, M.steel, 12));
        // ── DAS HECK: Schwinge (Zweiarm / Einarm), Kette, Blech, Streben ──
        const piv = [D.xPiv, D.yPiv],
            ax = D.axR;
        const angS = Math.atan2(ax[1] - piv[1], ax[0] - piv[0]),
            Ls = Math.hypot(ax[0] - piv[0], ax[1] - piv[1]);
        const mid = [(piv[0] + ax[0]) / 2, (piv[1] + ax[1]) / 2];
        if (P.heckbau === "starr") {
            // DER STARRRAHMEN (vor der Schwinge, Norton Featherbed 1950): das Hinterrad sitzt fest im Dreieck aus Unter- und
            // Oberstrebe, die vom Sitzknoten zur Achse fällt — kein Federbein (einspurPaket)
            const sN = [D.xSitzR - 0.02, D.sitz - 0.045];
            for (const s of [-1, 1]) {
                I(null, rohr([piv[0], piv[1], s * LN.zArm], [ax[0], ax[1], s * LN.zArm], 0.013, M.housing, 8));
                I(null, rohr([sN[0], sN[1], s * LN.zArm * 0.8], [ax[0], ax[1], s * LN.zArm], 0.012, M.housing, 8));
            }
        } else if (K.einarm) {
            I("swing", B(mid[0], mid[1], LN.zEin, Ls / 2 + 0.04, 0.048, 0.03, M.rimM, angS));
            I("swing", C(ax[0], ax[1], LN.zEin + 0.045, "z", 0.055, 0.085, M.rimM, 16));
        } else for (const s of [-1, 1]) I("swing", B(mid[0], mid[1], s * LN.zArm, Ls / 2 + 0.03, 0.032, 0.019, M.rimM, angS));
        const fs = [piv[0] + 0.035, piv[1] + 0.004];
        I("chain", rohr([fs[0], fs[1] + 0.042, LN.zc], [ax[0], ax[1] + 0.1, LN.zc], 0.008, M.trim, 6));
        I("chain", rohr([fs[0], fs[1] - 0.042, LN.zc], [ax[0], ax[1] - 0.1, LN.zc], 0.008, M.trim, 6));
        I(null, C(fs[0], fs[1], LN.zc, "z", 0.045, 0.014, M.rimD, 14));
        const naheS = (t, dy) => [piv[0] + (ax[0] - piv[0]) * t, piv[1] + (ax[1] - piv[1]) * t + dy];
        const deep = D.deep;
        const rr = D.blech.rr,
            rhw = D.blech.rhw,
            rfw = LN.rfw + (deep ? 0.006 : 0),
            fcx = D.blech.fcx;
        const aP = (u, zS) => [ax[0] + fcx + rhw * u, ax[1] + Math.sqrt(Math.max(0, rr * rr - Math.pow(rhw * u + fcx, 2))) - 0.01, zS];
        {
            const pts = [];
            for (let i = 0, n = teil(16, 6); i <= n; i++) {
                const u = 1 - (2 * i) / n;
                pts.push([ax[0] + fcx + rhw * u, ax[1] + Math.sqrt(Math.max(0, rr * rr - Math.pow(rhw * u + fcx, 2))), 0]);
            }
            Au("fenderR", strang(pts, [0, 0, 1], 2 * rfw, 0.024, lack));
        }
        if (deep) {
            // die Streben des tiefen Blechs: am Einarm nur links, auf der Bahn außen am Ketten-Band (legal per Konstruktion)
            const zStD = -(Math.abs(LN.zc) + LN.rCh + 0.0075 + LN.clr);
            for (const s of K.einarm ? [-1] : [-1, 1]) {
                const zS = K.einarm ? zStD : s * (rfw + 0.012);
                const a1 = aP(0.62, zS),
                    a2 = aP(-0.55, zS),
                    a3 = aP(-0.9, zS);
                const fuss = [...naheS(1, 0.012), K.einarm ? LN.zEin + 0.02 : s * (LN.zArm - 0.006)];
                fuss[0] += 0.03 * Math.cos(angS);
                I("fstay", rohr(fuss, a1, 0.0075, M.rimM, 6));
                I("fstay", rohr(a1, a2, 0.0075, M.rimM, 6));
                I("fstay", rohr(a2, a3, 0.0075, M.rimM, 6));
            }
            // Licht und Kennzeichen tragen am Blech (ungefedert wie das Rad): radial außen auf seiner Fläche, je Mindestluft frei
            const amBlech = (a, halb) => {
                const r = rr + D.blech.dicke + halb + LN.clr;
                return [ax[0] + Math.cos(a) * r, ax[1] + Math.sin(a) * r];
            };
            const aL = Math.PI - 0.62,
                aK = Math.PI - 0.3;
            const pl = amBlech(aL, 0.012),
                pk = amBlech(aK, 0.004);
            Au("tail", B(pl[0], pl[1], 0, 0.012, 0.02, 0.05, M.lensR, aL));
            Au("plate", B(pk[0], pk[1], 0, 0.004, 0.046, 0.06, M.housing, aK));
        } else {
            // die Hugger-Halter: am Einarm quert die Strebe das Ketten-Band nur über dem Obertrum (der Über-Kette-Knoten)
            const chY = (x) => {
                const t = Math.min(1, Math.max(0, (x - fs[0]) / (ax[0] - fs[0])));
                return fs[1] + 0.042 + t * (ax[1] + 0.1 - (fs[1] + 0.042));
            };
            const zK = -(Math.abs(LN.zc) + LN.rCh + 0.0062 + LN.clr);
            for (const s of K.einarm ? [-1] : [-1, 1]) {
                const zS = s * (rfw + 0.008);
                for (const u of [0.55, -0.35]) {
                    const fp = aP(u, zS),
                        fx2 = fp[0],
                        fy2 = fp[1] - 0.002;
                    const b = naheS(u > 0 ? 0.66 : 0.9, 0.03);
                    const zB = K.einarm ? LN.zEin + 0.02 : s * (LN.zArm - 0.004);
                    if (K.einarm) {
                        const yK = Math.max((b[1] + fy2) / 2, chY(fx2) + LN.rCh + 0.0062 + LN.clr + 0.002);
                        I("fstay", rohr([b[0], b[1], zB], [fx2, yK, zK], 0.0062, M.trim, 6));
                        I("fstay", rohr([fx2, yK, zK], [fx2, fy2, zS], 0.0062, M.trim, 6));
                    } else {
                        I("fstay", rohr([b[0], b[1], zB], [fx2, (b[1] + fy2) / 2, zS], 0.0062, M.trim, 6));
                        I("fstay", rohr([fx2, (b[1] + fy2) / 2, zS], [fx2, fy2, zS], 0.0062, M.trim, 6));
                    }
                }
            }
        }
        // ── DAS PAKET und DIE HAUT des Entwurfs (einspurPaket · einspurHaut): Rahmen, Motor, Auspuff, Federbeine, Rasten innen;
        // Tank, Sitz, Bürzel, Verkleidung, Licht der Kultur außen. Vorn bleibt das runde Licht der Front (buildFront).
        const paket = einspurPaket(D, P, K, LN, M, lack),
            haut = einspurHaut(D, P, K, M, lack);
        const minY = new THREE.Box3().setFromObject(haut).min.y;
        const bruch = einspurHautHaelt(minY, P);
        if (bruch) console.error(`NERV einspurHaut (${P.verk}): ${bruch} — vehicle-core einspurHaut, Täter die Haut der Gattung`);
        for (const m of [...paket.children]) innen.push(m);
        for (const m of [...haut.children]) aussen.push(m);
        const rund = (K.licht === "rund" || K.licht === "rund-gross") && P.verk !== "voll" && P.verk !== "adv";
        if (rund) {
            const R0 = K.licht === "rund-gross" ? 0.125 : 0.1;
            const p = [D.skB[0] + 0.13, D.ySKb + 0.035];
            Au("licht", C(p[0], p[1], 0, "x", R0, 0.115, K.topf === "chrom" || K.topf === "fett" ? M.rimM : M.housing, 22));
            Au("licht", C(p[0] + 0.062, p[1], 0, "x", R0 * 0.88, 0.014, M.lensW, 22));
        }
        return { innen, aussen, D, K, LN };
    }
    // Die Räder an den Achsen derselben Ableitung (Breite vorn 0,10 m, hinten die Reifenbreite des Rezepts), je Rad das
    // Ritzel bzw. die Scheiben auf ihrer Bahn.
    function einspurRaeder(P, M0) {
        const D = einspurAbleiten(P),
            K = einspurKultur(P),
            LN = einspurBahnen(P, K),
            M = einspurSatz(M0, K);
        const BR = einspurBremse(P, K, LN);
        const vorn = einspurRad(P.radRv, P.reifenV != null ? P.reifenV : 0.1, K.rad, M, BR.vorn); // (reifenV: der schmale Reifen der Epoche, `EINSPUR_ZEIT`)
        const hinten = einspurRad(P.radRh, P.reifenH, K.rad, M, BR.hinten);
        hinten.add(C(0, 0, LN.zc, "z", 0.105, 0.013, M.rimD, 24));
        return [
            { pos: [D.axF[0], D.axF[1], 0], front: true, rad: vorn },
            { pos: [D.axR[0], D.axR[1], 0], front: false, rad: hinten },
        ];
    }
    function bauEinspur(H, P, ctx) {
        const T = ctx.M;
        const t = einspurTeile(P, T, ctx.bodyMat);
        const innen = new THREE.Group(),
            aussen = new THREE.Group();
        innen.add(baugruppe("einspur", t.innen));
        aussen.add(baugruppe("einspurHaut", t.aussen));
        return { innen, aussen };
    }
    // DER PRÜFLING der Linse (gate:vehicle-einspur): dieselben Teile und Räder, getaggt und ungefaltet, Welt-Matrizen gesetzt.
    function einspurPruefling(rezeptId, ov) {
        const pre = PRESETS[rezeptId];
        if (!pre || !(pre.fx && pre.fx.einspur)) return null;
        const P = einspurForm(Object.assign({}, DEFAULT_P, BASE_P, pre.s, pre.fx, ov || {}));
        const M = materials();
        const t = einspurTeile(P, M, M.paint);
        const g = new THREE.Group();
        for (const m of t.innen.concat(t.aussen)) g.add(m);
        for (const r of einspurRaeder(P, M)) {
            r.rad.position.set(r.pos[0], r.pos[1], r.pos[2]);
            g.add(r.rad);
        }
        g.updateMatrixWorld(true);
        return { g, D: t.D, K: t.K, LN: t.LN, P };
    }
    // DIE LEHREN DES ENTWURFS (LEHREN/evalLehren): sieben Kennzahlen der Fahrwerks-Geometrie mit ihrem Band — der Nachlauf
    // nach Cossalter 2006 (Motorcycle Dynamics: Sport 75–100 mm, Cruiser > 120 mm), Lenkkopf, Radstand/Rad-Ø, Sitz/Radstand,
    // Hüftwinkel des Fahrers, Motor-Versatz, Bodenfreiheit/Rad-Ø. Außerhalb des Bands „warn“, über 18 % der Bandbreite „fail“.
    const EINSPUR_LEHREN = [
        { id: "nach", lab: "Nachlauf", band: [0.085, 0.11], fn: (P, D) => D.trail },
        { id: "rake", lab: "Lenkkopfwinkel", band: [22.8, 26], fn: (P) => P.lenkkopf },
        { id: "rl", lab: "Radstand / Rad-Ø", band: [2.15, 2.45], fn: (P) => P.radstand / (P.radRv + P.radRh) },
        { id: "sh", lab: "Sitzhöhe / Radstand", band: [0.555, 0.615], fn: (P) => P.sitzhoehe / P.radstand },
        { id: "hueft", lab: "Hüftwinkel", band: [48, 74], fn: (P, D) => D.hipAng },
        { id: "mz", lab: "Motor-Versatz", band: [-0.05, 0.25], fn: (P, D) => D.mx / (P.radstand / 2) },
        { id: "bf", lab: "Bodenfreiheit / Rad-Ø", band: [0.2, 0.3], fn: (P) => P.bodenfrei / (P.radRv + P.radRh) },
    ];
    function einspurLehren(P, D) {
        return EINSPUR_LEHREN.map((L) => {
            const v = L.fn(P, D),
                lo = L.band[0],
                hi = L.band[1],
                bw = hi - lo;
            const st = v < lo - bw * 0.18 || v > hi + bw * 0.18 ? "fail" : v < lo || v > hi ? "warn" : "pass";
            return { id: L.id, v, st };
        });
    }
    // DIE HAUT UND DAS PAKET DES ENTWURFS (B23a, GLIED Fahrzeug/Aufbau): buildSkin und buildPackage aus
    // artifacts/entwurf/motorrad/index.html wörtlich — die Haut: Tank mit Kniemulde an der Schenkel-Linie hip → knee, Schulter,
    // Sitzbank, Bürzel, Verkleidung je Gattung, Licht der Kultur; das Paket: Rahmen der Kultur, Motor-Anatomie Kurbel → Getriebe
    // → Ritzel, Krümmer an den Auslasskanälen, Auspuff auf seiner Bahn (LN), Federbeine, Rasten. Der Abgleich
    // (scripts/lib/entwurf-abgleich.cjs) prüft beide je Gattung × Kultur gegen den Entwurf (BMW S1000RR 2010: L 2 056 · H 1 138 mm).
function einspurHaut(D,P2,cult,M,lack){
  const g=new THREE.Group();const verk=P2.verk;
  // Tank: Hauptvolumen + Schulter am Steuerkopf, Deckel
  const tl2=(D.xTankF-D.xTankR)/2,tc=(D.xTankF+D.xTankR)/2,tf=P2.tankForm;
  // DER UMRISS SEINER ZEIT UND KLASSE (`einspurZeit` · `einspurKlasse`): der Flachtank zwischen den Oberrohren (BMW R 32 1923, flache
  // Flanke, kein Kniebogen); ohne Tank vorn (Honda Super Cub C100 1958 · Vespa 1946) der Durchstieg mit Beinschild, beim Roller
  // Trittbrett und Haube über dem Motor
  if(tf==='flach')g.add(B(tc,(D.tankTop+D.sitz)/2-0.01,0,tl2+0.03,(D.tankTop-D.sitz)*0.42,0.075,lack));
  if(P2.beinschild){const y0=P2.bodenfrei+0.1,y1=D.skT[1]-0.03,p=[D.skB[0]-0.075,(y0+y1)/2];
    g.add(tag('schild',B(p[0],p[1],0,0.016,(y1-y0)/2,0.2,lack,D.eps)));
    if(P2.haube){g.add(B((p[0]+D.xTankR)/2,P2.bodenfrei+0.13,0,Math.abs(p[0]-D.xTankR)/2,0.014,0.15,M.trim));
      const hb=ellG(1,[(D.xTankR-D.xTail)/2+0.06,0.17,0.175],lack);hb.position.set((D.xTankR+D.xTail)/2,D.sitz-0.15,0);g.add(hb);}
    else{const sc=ellG(1,[0.2,0.11,0.115],lack);sc.position.set(D.xTankR-0.12,D.sitz-0.1,0);g.add(sc);}}
  if(!tf){
  // Hauptvolumen mit KNIEMULDEN (hinteres Drittel, unterhalb der Mitte) und
  // Unterkanten-Einzug — der Querschnitt lebt, die Seitensilhouette bleibt.
  const tk=ellG(1,[tl2+0.045,(D.tankTop-D.sitz)*0.60,0.150],lack);
  const tkX=tc+0.01, tkY=(D.tankTop+D.sitz)/2+0.02;
  // Die Mulde ist KEINE Dekoration: sie folgt der Oberschenkellinie hip→knee
  // aus derselben Ergonomie-Rechnung, die auch den Fahrer und die Hüftwinkel-Lehre speist.
  const hx=D.hip[0],hy=D.hip[1],kx=D.knee[0],ky=D.knee[1];
  const sdx=kx-hx,sdy=ky-hy,sL2=(sdx*sdx+sdy*sdy)||1;
  sculpt(tk,(x,y,z,tx,ty,tz)=>{
    const wx=x+tkX,wy=y+tkY;                                                  // Weltlage des Vertex
    let s=((wx-hx)*sdx+(wy-hy)*sdy)/sL2; s=Math.max(0,Math.min(1,s));         // Fußpunkt auf dem Schenkel
    const d=Math.hypot(wx-(hx+sdx*s),wy-(hy+sdy*s));
    const knie=Math.exp(-Math.pow(d/0.115,2))*0.42;                           // Einzug ~ Nähe zum Schenkel
    const bauch=Math.max(0,-ty-0.55)*0.26;                                    // Unterkante zieht ein
    return [x, y, z*(1-Math.min(0.55,knie+bauch))];});
  tk.position.set(tkX,tkY,0);g.add(tk);
  // Schulter: nach vorn-oben voller, zur Naht hin verjüngt (kein zweites "Ei")
  const sh2=ellG(1,[tl2*0.58,(D.tankTop-D.sitz)*0.52,0.168],lack);
  sculpt(sh2,(x,y,z,tx,ty,tz)=>[x, y, z*(1-Math.max(0,-tx)*0.22)]);
  sh2.position.set(tc+tl2*0.42,(D.tankTop+D.sitz)/2+0.045,0);g.add(sh2);}
  if(tf!=='keiner'){const cap=cyl(0.030,0.030,0.012,M.alu,16);cap.position.set(tc+tl2*0.25,D.tankTop-0.004,0);g.add(cap);}
  if(verk==='cruiser')g.add(B(tc,D.tankTop-0.03,0,tl2*0.7,0.006,0.020,M.rimM));       // Chrom-Konsole
  // Sitzbank
  const seatEnd=(verk==='cafe')?D.xSitzR-0.04:(verk==='cruiser'?D.xSitzR+0.16:D.xSitzR+0.10);
  g.add(B((D.xTankR+seatEnd)/2,D.sitz-0.022,0,(seatEnd-D.xTankR)/2+0.05,0.030,0.120,M.seat));
  // Heck / Bürzel (Keil steigt mit heckKick)
  const hl=(D.xSitzR-D.xTail)/2,hc=(D.xSitzR+D.xTail)/2;
  const hAng=Math.atan2(D.yTail-D.sitz,D.xTail-D.xSitzR);
  if(verk!=='cruiser'){
  const brz=Bsub(hc,(D.sitz+D.yTail)/2+0.012,0,hl+0.02,0.042,0.100,lack,8,3);brz.rotation.z=hAng;
  sculpt(brz,(x,y,z,tx,ty,tz)=>[                                             // hAng≈170°: Heck=+tx, Welt-unten=+ty
    x, y-Math.max(0,tx)*Math.max(0,ty)*0.034,                                // Welt-Unterkante steigt zum Heck
    z*(1-Math.max(0,tx)*0.34)*(1-Math.max(0,-ty)*0.10)]);                    // Taillierung + Deck schmaler
  g.add(brz);
  if(verk==='cafe'){const hp2=ell(1,[0.135,0.075,0.100],lack);hp2.position.set(D.xSitzR+0.01,D.sitz+0.045,0);g.add(hp2);}
  }                                                                            // Ende: kein Bürzel beim Cruiser
  // Rücklicht + Kennzeichenhalter + Blinker — NICHT beim Cruiser: dort trägt
  //   das SCHWINGEN-Blech den Cluster (buildRear), sonst schlüge das gefederte
  //   Kennzeichen im Federweg aufs ungefederte Blech.
  if(P2.verk!=='cruiser'){
  g.add(tag('tail',B(D.xTail-0.005,D.yTail+0.012,0,0.010,0.020,0.055,M.lensR)));
  g.add(tag('plate',limb([D.xTail+0.03,D.yTail-0.02,0],[D.xTail-0.02,D.yTail-0.095,0],0.007,M.housing)));
  g.add(tag('plate',B(D.xTail-0.03,D.yTail-0.128,0,0.004,0.046,0.060,M.alu)));
  for(const s of[-1,1]){
    g.add(limb([D.xTail+0.01,D.yTail-0.03,s*0.02],[D.xTail-0.015,D.yTail-0.045,s*0.105],0.005,M.housing));
    g.add(tag('tail',B(D.xTail-0.02,D.yTail-0.045,s*0.115,0.008,0.010,0.014,M.lensA)));}}
  // Heck-Schutzblech: wohnt jetzt in buildRear — es sitzt an der SCHWINGE,
  //   nicht an der gefederten Masse (sonst reisst es beim Nicken vom Rad weg).
  // ── Verkleidung je Gattung ──
  if(verk==='voll'){
    const kz=ell(1,[0.165,0.125,0.140],lack);kz.position.set(D.skB[0]+0.10,D.ySKb+0.055,0);g.add(kz);
    g.add(B(D.skB[0]+0.115,D.ySKt+0.085,0,0.006,0.095,0.120,M.glass,-0.60));           // Scheibe
    // Seitenpanel: EIN Formteil je Seite statt zweier flacher Platten.
    //   Bombierung nach aussen, Oberkante fällt zum Heck, untere Hinterkante
    //   läuft keilförmig aus (Supersport-Cut), vorn schmiegt es an die Kanzel.
    const pxc=(D.skB[0]+D.xPiv)/2+0.02, pyc=(D.ySKb+P2.bodenfrei)/2-0.005;
    const phw=(D.skB[0]-D.xPiv)/2+0.10, phh=(D.ySKb-P2.bodenfrei)/2-0.02;
    const woelb=(tx,ty)=>0.052*(1-tx*tx)*Math.pow(Math.max(0,1-ty*ty),0.6);   // eine Quelle für Fläche UND Kiemen
    for(const s of[-1,1]){
      const pan=Bsub(pxc,pyc,s*0.150,phw,phh,0.008,lack,12,7);pan.rotation.z=0.20;
      sculpt(pan,(x,y,z,tx,ty,tz)=>{
        const w=woelb(tx,ty);                                                  // Bombierung
        const drop=Math.max(0,ty)*Math.max(0,0.25-tx)*0.17;                    // Oberkante fällt ab Kanzel zur Sitzlinie
        const cut=Math.max(0,-ty)*Math.max(0,-tx-0.15)*0.14;                   // Heck-Unterkante läuft aus
        const nose=Math.max(0,tx-0.55)*2.2*Math.max(0,ty+0.2)*0.030;          // Pfeilung an die Kanzel
        return [x, y-drop+cut, z+s*(w-nose)];});
      g.add(pan);
      // Kiemen: drei Auslass-Lamellen — z liegt AUF der berechneten Wölbfläche
      for(let k=0;k<3;k++){
        const kx=pxc-phw*0.10-k*0.052, ky=pyc-0.012-k*0.020;
        const kw=woelb((kx-pxc)/phw,(ky-pyc)/phh);
        g.add(B(kx,ky,s*(0.150+0.004+kw-0.001),0.013,0.034,0.006,M.housing,-0.52));}
    }
    // Bug: Kielform — nach vorn verjüngt, V-Boden, Nase angehoben
    const bug=Bsub(D.mx+0.02,P2.bodenfrei+0.045,0,0.24,0.048,0.125,lack,10,4);
    sculpt(bug,(x,y,z,tx,ty,tz)=>[
      x,
      y+Math.max(0,-ty)*Math.abs(tz)*0.026+Math.max(0,tx-0.35)*Math.max(0,-ty)*0.052,
      z*(1-Math.max(0,tx)*0.34)]);
    g.add(bug);
    g.add(B(D.skB[0]+0.19,D.ySKb-0.005,0,0.055,0.030,0.050,M.housing));                // Ram-Air (in die Nase eingerückt)
  }else if(verk==='naked'){
    const mk=ell(1,[0.050,0.068,0.078],lack);mk.position.set(D.skB[0]+0.075,D.ySKb+0.10,0);g.add(mk);
    g.add(B(D.skB[0]+0.09,D.ySKt+0.055,0,0.005,0.045,0.075,M.glass,-0.55));            // Flyscreen
    for(const s of[-1,1]){
      const fl=Bsub(D.xTankF-0.02,D.sitz+0.10,s*0.155,0.10,0.075,0.007,lack,8,5);fl.rotation.z=-0.15;
      sculpt(fl,(x,y,z,tx,ty,tz)=>[x,y,z+s*0.020*(1-tx*tx)*(1-ty*ty)]);       // bombierte Kühler-Flanke
      g.add(fl);}
    const sp=Bsub(D.mx+0.03,P2.bodenfrei+0.035,0,0.17,0.035,0.11,lack,8,3); // Bugspoiler: Kiel + Verjüngung
    sculpt(sp,(x,y,z,tx,ty,tz)=>[x,y+Math.max(0,-ty)*Math.abs(tz)*0.020,z*(1-Math.max(0,tx)*0.30)]);
    g.add(sp);
  }else if(verk==='adv'){
    const bk2=Bsub(D.skB[0]+0.11,D.ySKb-0.082,0,0.135,0.028,0.070,lack,8,3);bk2.rotation.z=-0.36;
    sculpt(bk2,(x,y,z,tx,ty,tz)=>[x,y+Math.max(0,tx-0.3)*Math.max(0,-ty)*0.030,z*(1-Math.max(0,tx)*0.52)]);
    g.add(bk2);                                                                        // Schnabel: verjüngt, Spitze hebt
    g.add(B(D.skB[0]+0.065,D.ySKb+0.085,0,0.06,0.062,0.078,lack));                  // Maske
    g.add(B(D.skB[0]+0.03,D.ySKt+0.16,0,0.006,0.125,0.105,M.glass,-0.42));             // hohe Scheibe
    for(const s of[-1,1])g.add(B(D.xTankF+0.02,D.sitz+0.14,s*0.165,0.115,0.095,0.009,lack,-0.10));
    g.add(B(D.mx,P2.bodenfrei-0.035,0,0.22,0.014,0.115,M.alu));                        // Motorschutzplatte
  }
  // ── feste Lichtsignatur (eckige Kulturen — oder Rund IN der Kanzel) ──
  const steered=(cult.licht==='rund'||cult.licht==='rund-gross')&&verk!=='voll'&&verk!=='adv';
  if(!steered){
    const fx=(verk==='voll')?D.skB[0]+0.255:(verk==='adv'?D.skB[0]+0.10:D.skB[0]+0.115);
    const fy=(verk==='adv')?D.ySKb+0.10:D.ySKb+0.065;
    if(cult.licht==='vertikal'){for(const s of[-1,1])g.add(B(fx,fy,s*0.052,0.008,0.048,0.011,M.drl));
      g.add(B(fx,fy-0.02,0,0.008,0.016,0.030,M.lensW));}
    else if(cult.licht==='split'){for(const s of[-1,1]){g.add(B(fx,fy+0.022,s*0.062,0.008,0.010,0.040,M.drl));g.add(B(fx,fy-0.012,s*0.062,0.008,0.016,0.036,M.lensW));}}
    else if(cult.licht==='doppel'){for(const s of[-1,1])g.add(B(fx,fy,s*0.068,0.008,0.024,0.042,M.lensW));
      g.add(B(fx,fy+0.035,0,0.007,0.006,0.11,M.drl));}
    else{const bk=cyl(0.095,0.088,0.10,M.housing,20);bk.rotation.z=-Math.PI/2;bk.position.set(fx-0.03,fy,0);g.add(bk);
      const ln=cyl(0.085,0.085,0.012,M.lensW,20);ln.rotation.z=-Math.PI/2;ln.position.set(fx+0.026,fy,0);g.add(ln);}
  }
  return g;}
    // Ein Federbein in Ruhe (federung des Entwurfs bei Nick 0, Schwinge 0): oben an der gefederten Masse, unten am Lager + lowL.
    function einspurFederbeinRuhe(sh, D) {
        const a = new THREE.Vector3(sh.up[0], sh.up[1], sh.up[2]);
        const b = new THREE.Vector3(D.xPiv + sh.lowL[0], D.yPiv + sh.lowL[1], sh.lowL[2]);
        const dir = b.clone().sub(a),
            len = Math.max(1e-4, dir.length());
        dir.normalize();
        sh.shaft.position.copy(a).addScaledVector(dir, len * 0.5);
        sh.shaft.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
        sh.shaft.scale.set(1, len, 1);
        sh.body.position.copy(a).addScaledVector(dir, len * 0.72);
        sh.body.quaternion.copy(sh.shaft.quaternion);
        sh.body.scale.set(1, len * 0.52, 1);
    }
    // Der Rahmen-Stoff der Kultur (frameMat des Entwurfs): je Material-Satz und Farbe EIN geteiltes Material, Seh-Klasse und Stoff
    // des Stahls (metall), die Farbe nach dem Farb-Gesetz.
    // Der Stoff folgt dem Werkstoff der Bauart (BMW Motorrad 2019, S 1000 RR: Aluminium-Brückenrahmen; Gitterrohr und Wiege
    // sind Stahlrohr): Aluminium rostet nicht, es verliert Glanz (blank), Stahl rostet (metall).
    // Der Stahlrahmen liegt nie blank im Wetter: Gitterrohr und Wiege sind pulverbeschichtet (lack: Bleiche, nie Rost).
    const RAHMEN_WORT = { beam: "blank", trellis: "lack", cradle: "lack" };
    const RAHMEN_STOFF = new WeakMap();
    function rahmenStoff(M, col, rahmen) {
        const wort = RAHMEN_WORT[rahmen] || "metall";
        const k = col + "|" + wort;
        let c = RAHMEN_STOFF.get(M);
        if (!c) RAHMEN_STOFF.set(M, (c = {}));
        if (!c[k]) {
            const m = M.steel.clone();
            m.color.setHex(col);
            m.roughness = 0.42;
            m.metalness = 0.6;
            m.envMapIntensity = 1.15;
            m.userData.__stoff = wort;
            stoffFarbe(m);
            c[k] = m;
        }
        return c[k];
    }
    // Rostfreie Teile des Einspurs (Brembo: Scheibe aus martensitischem Edelstahl X20Cr13; Standrohr hartverchromt; Nabe Alu-Guss)
    // tragen die Farbe ihres Satz-Stoffs, aber das Wort blank: Glanz und Bleiche, nie Rost.
    const BLANK_STOFF = new WeakMap();
    function satzStoff(M, key, wort, col) {
        let c = BLANK_STOFF.get(M);
        if (!c) BLANK_STOFF.set(M, (c = {}));
        const k = key + "|" + wort + "|" + (col == null ? "" : col);
        if (!c[k]) {
            const m = M[key].clone();
            m.userData.__stoff = wort;
            // die Farbe des Klons steht schon im Raum der Welt; nur eine NEUE Farbe geht durch das Farb-Gesetz
            if (col != null) {
                m.color.setHex(col);
                m.metalness = Math.min(m.metalness, 0.35);
                stoffFarbe(m);
            }
            c[k] = m;
        }
        return c[k];
    }
    function blankStoff(M, key) {
        return satzStoff(M, key, "blank");
    }
    // DER WERKSTOFF DES EINSPURS — ein Satz je Material-Satz und Kultur, gelesen von Teilen, Paket und Rädern: am Motorrad liegt
    // kein Stahl blank im Wetter (Speiche verzinkt, Achse, Lenker, Krümmer verchromt oder Edelstahl, Motor Alu-Guss; Davis 1999,
    // ASM Corrosion of Aluminum: 2–3 nm Oxid statt Rost) — steel · rimD · motor · brake tragen blank, die Batterie Kunststoff;
    // die Kultur färbt Felge (rimM, Lack) und Zange (cal) als ihr Datum (Klinge: Felge weiß, Zange orange wie der Entwurf).
    const EINSPUR_SATZ = new WeakMap();
    const EINSPUR_BLANK = ["steel", "rimD", "motor", "brake"];
    function einspurSatz(M, K) {
        let c = EINSPUR_SATZ.get(M);
        if (!c) EINSPUR_SATZ.set(M, (c = {}));
        if (c[K.lab]) return c[K.lab];
        const S = Object.assign({}, M);
        for (const key of EINSPUR_BLANK) if (M[key]) S[key] = blankStoff(M, key);
        if (M.batt) S.batt = satzStoff(M, "batt", "kunststoff");
        if (K.felge != null) S.rimM = satzStoff(M, "rimM", "lack", K.felge);
        if (K.zange != null) S.cal = satzStoff(M, "cal", "lack", K.zange);
        const bruch = einspurSatzHaelt(S, K);
        if (bruch) console.error(`NERV einspurSatz (${K.lab}): ${bruch} — vehicle-core einspurSatz, Täter der Werkstoff des Satzes`);
        return (c[K.lab] = S);
    }
    // DER NERV DES WERKSTOFFS (Ratsche): kein Material, das der Einspur liest, trägt den Stoff „metall“ (blanker Stahl rostet
    // unter verschleissGruppe in zwei Jahren voll: Glanz 0,85 → 0,06) — O(1) je Satz, still bis zum Bruch.
    function einspurSatzHaelt(S, K) {
        const roh = EINSPUR_BLANK.concat(["batt", "rimM", "cal"]).filter((k) => S[k] && S[k].userData && S[k].userData.__stoff === "metall");
        return roh.length ? `${K.lab}: ${roh.join(", ")} tragen Stoff metall (Schwelle 0 Teile — Rost im Wetter)` : null;
    }
    // DER NERV DER HAUT (Ratsche): die Haut ist gefedert — ihr tiefster Punkt (die Box, die der Bau ohnehin rechnet) bleibt ganz
    // eingefedert über dem Boden: Federweg (EINSPUR_FEDERWEG vorn 75 / hinten 60 mm = TRAVF/TRAVR des Entwurfs) + Mindestluft
    // (EINSPUR_LUFT 6 mm); O(1), still bis zum Bruch, dann Ort, Wert und Schwelle.
    function einspurHautHaelt(minY, P) {
        const schwelle = Math.max(EINSPUR_FEDERWEG.vorn, EINSPUR_FEDERWEG.hinten) + EINSPUR_LUFT;
        return minY < schwelle ? `${P.verk}: tiefster Punkt der Haut ${minY.toFixed(3)} m unter Federweg + Mindestluft ${schwelle.toFixed(3)} m (eingefedert am Boden)` : null;
    }
    // DER ANTRIEB DES EINSPURS (GLIED D6/Antrieb, A76b): vom Sammler hs der Krümmer bis zum Topf — Route der Kultur, Seite aus der
    // Kette (der Topf liegt ihr gegenüber), Quer-Lage aus den Bahnen LN, beim Vollverkleideten der Vorschalldämpfer unter dem Motor.
    // Quelle: BMW Motorrad PressClub 2014, S 1000 RR: Reihen-Vierer 999 cm³, 146 kW, 113 N·m, Kette links, Vorschalldämpfer unter
    // dem Motor, Endtopf rechts. Rein: nur Punkte, Radien und Stoff-Schlüssel (M[m]); das Paket legt sie, der Nerv prüft sie.
    function einspurAntrieb(D, P2, cult, LN, hs, my) {
        const bf = P2.bodenfrei,
            pr = 0.024,
            s = LN.zc < 0 ? 1 : -1; // die Seite des Topfs: gegenüber der Kette
        const twin = (P2.verk === "cruiser" || P2.verk === "cafe") && !cult.einarm; // Stereo-Holme — Einarm fährt IMMER Zentralfederbein
        const zMuf = s * (twin ? LN.zMufT : LN.zMufA);
        const route = P2.verk === "cruiser" && cult.topf === "unterheck" ? "tief" : cult.topf;
        const rohre = [],
            kappen = [],
            schilde = [];
        const R = (a, b, r, m) => rohre.push({ a, b, r: r || pr, m: m || "steel" });
        let topf = null;
        if (route === "unterheck") {
            R([hs[0], hs[1], 0.05], [D.mx + 0.2, bf + 0.05, 0.075]);
            R([D.mx + 0.2, bf + 0.05, 0.075], [D.xPiv + 0.02, bf + 0.06, LN.zClimb]);
            R([D.xPiv + 0.02, bf + 0.06, LN.zClimb], [D.xPiv - 0.02, D.sitz - 0.16, LN.zClimb]); // Steigrohr AUSSEN am Rahmenprofil
            R([D.xPiv - 0.02, D.sitz - 0.16, LN.zClimb], [D.xSitzR - 0.09, D.sitz - 0.1, 0.06]); // Quer-Sprung 70 mm HINTER der Brace
            R([D.xSitzR - 0.09, D.sitz - 0.1, 0.06], [D.xSitzR + 0.02, D.sitz - 0.055, 0.045]); // einwärts ZWISCHEN die Sitzschienen
            for (const z of [-0.04, 0.04]) {
                R([D.xSitzR + 0.02, D.sitz - 0.055, z], [D.xTail + 0.1, D.sitz + 0.03, z], 0.03);
                kappen.push({ p: [D.xTail + 0.09, D.sitz + 0.03, z], r: 0.033, l: 0.03, m: "housing", n: 14 });
            }
        } else if (route === "hoch") {
            const zH = twin ? -LN.zMufT : -0.15, // Topf AUSSEN am Stereo-Holm (R nineT-Prinzip)
                zS = twin ? zH - 0.056 : -0.196; // Hitzeschild außen auf dem Topf
            R([hs[0], hs[1], -0.02], [D.mx + 0.16, my + 0.02, zH + 0.02]);
            R([D.mx + 0.16, my + 0.02, zH + 0.015], [D.xPiv - 0.02, D.sitz - 0.06, zH]);
            R([D.xPiv - 0.02, D.sitz - 0.06, zH], [D.xTail + 0.16, D.sitz + 0.02, zH], 0.036);
            schilde.push({ p: [(D.xPiv + D.xTail) / 2, D.sitz - 0.02, zS], w: 0.16, h: 0.012, d: 0.018, m: "rimM" });
        } else if (route === "fett") {
            R([hs[0], hs[1], s * 0.05], [D.mx + 0.22, bf + 0.06, s * LN.zPipe], 0.026, "rimM");
            R([D.mx + 0.22, bf + 0.06, s * LN.zPipe], [D.mx + 0.3, bf + 0.06, zMuf], 0.026, "rimM"); // Ausleger auf die Topf-Bahn
            for (const dy of [0, 0.048]) {
                // Doppel-Barrel UNTER der Rasten-Linie
                R([D.mx + 0.3, bf + 0.06 + dy, zMuf], [D.xTail + 0.1, bf + 0.085 + dy, zMuf], 0.04, "rimM");
                kappen.push({ p: [D.xTail + 0.09, bf + 0.085 + dy, zMuf], r: 0.043, l: 0.03, m: "housing", n: 16 });
            }
            topf = { z: zMuf, r: 0.04 };
        } else {
            // tief / chrom
            const mm = route === "chrom" ? "rimM" : "steel",
                zP = s * LN.zPipe;
            if (P2.verk === "voll") {
                // der Vorschalldämpfer: der Kasten unter dem Motor, quer auf der Mitte zwischen Kurbel und Krümmerlauf
                const zV = zP * 0.5,
                    yV = bf + 0.068;
                R([hs[0], hs[1], s * 0.05], [D.mx + 0.2, yV, zV], pr, mm);
                R([D.mx + 0.19, yV, zV], [D.xPiv + 0.11, yV, zV], 0.052, "housing");
                R([D.xPiv + 0.11, yV, zV], [D.xPiv + 0.14, bf + 0.075, zMuf], pr, mm); // Ausleger auf die Topf-Bahn
            } else {
                R([hs[0], hs[1], s * 0.05], [D.mx + 0.21, bf + 0.055, zP], pr, mm);
                R([D.mx + 0.21, bf + 0.055, zP], [D.xPiv + 0.06, bf + 0.06, zP], pr, mm);
                R([D.xPiv + 0.06, bf + 0.06, zP], [D.xPiv + 0.14, bf + 0.075, zMuf], pr, mm); // Ausleger auf die Topf-Bahn
            }
            R([D.xPiv + 0.14, bf + 0.075, zMuf], [D.xTail + 0.18, D.sitz - 0.24, zMuf], 0.041, mm);
            kappen.push({ p: [D.xTail + 0.17, D.sitz - 0.245, zMuf], r: 0.044, l: 0.028, m: "housing", n: 16 });
            topf = { z: zMuf, r: 0.044 };
        }
        return { route, seite: s, twin, rohre, kappen, schilde, topf };
    }
    // DER NERV des Antriebs (O(1), still bis zum Bruch): der Topf an der Flanke liegt der Kette gegenüber und hält zum Pneu die Luft
    // des Entwurfs (BENCHMARK: engste Stelle 4,59 mm, Gesetz ≥ 4 mm).
    function einspurAntriebHaelt(A, LN) {
        if (!A.topf) return null;
        if (Math.sign(A.topf.z) === Math.sign(LN.zc)) return `${A.route}: Topf z ${A.topf.z.toFixed(3)} m auf der Seite der Kette z ${LN.zc.toFixed(3)} m`;
        const luft = Math.abs(A.topf.z) - A.topf.r - LN.tHalf;
        return luft < 0.004 ? `${A.route}: Luft Topf–Pneu ${(luft * 1000).toFixed(1)} mm unter 4 mm (Topf z ${A.topf.z.toFixed(3)} m, r ${A.topf.r} m, Pneu ${LN.tHalf.toFixed(3)} m)` : null;
    }
function einspurPaket(D,P2,cult,LN,M,lack){
  const g=new THREE.Group();
  const fm=rahmenStoff(M,cult.rahmenFarbe||0x3d4a57,cult.rahmen);
  const tube=(a,b,r)=>g.add(tag('ftube',limb(a,b,r||0.015,fm)));
  const bf=P2.bodenfrei;
  // Knoten
  const N1=[D.skT[0],D.skT[1]],N2=[D.skB[0],D.skB[1]];
  const N3=[(D.skB[0]+D.xPiv)/2+0.05,D.sitz-0.005],N4=[D.xPiv+0.02,D.yPiv+0.15],N5=[D.xPiv,D.yPiv+0.02];
  const dnF=[D.skB[0]-0.03,bf+0.06],uE1=[D.mx+0.16,bf+0.03],uE2=[D.xPiv-0.03,bf+0.035];
  const sN=[D.xSitzR-0.02,D.sitz-0.045],tN=[D.xTail+0.06,D.yTail-0.035];
  g.add(limb([N2[0],N2[1],0],[N1[0],N1[1],0],0.030,fm));                        // Steuerkopf-Hülse
  // die Form des Rahmens trägt die Zeit (`einspurZeit`: die Einschleife der Triumph T120 1959, die Doppelschleife der CB750 1969)
  // und die Klasse (`einspurKlasse`: der Unterzug der Super Cub, ein Rückgrat tief unter dem Knie) vor der Kultur
  const rf=P2.rahmenForm||cult.rahmen;
  if(rf==='unterbein'){const tief=[D.mx+0.05,bf+0.26];
    g.add(tag('ftube',limb([N2[0],N2[1],0],[tief[0],tief[1],0],0.034,fm)));g.add(tag('ftube',limb([tief[0],tief[1],0],[N4[0],N4[1],0],0.03,fm)));
  }else if(rf==='einschleife'){const zs=0.056;
    tube([N2[0],N2[1],0],[dnF[0],dnF[1],0],0.017);
    for(const s of[-1,1]){const z=s*zs;
      tube([dnF[0],dnF[1],0],[uE1[0],uE1[1],z],0.013);tube([uE1[0],uE1[1],z],[uE2[0],uE2[1],z],0.013);tube([uE2[0],uE2[1],z],[N5[0],N5[1],z],0.013);
      tube([N3[0],N3[1],z],[N4[0],N4[1],z],0.013);}
    tube([N1[0],N1[1],0],[N3[0],N3[1],0],0.016);tube([N3[0],N3[1],-zs],[N3[0],N3[1],zs],0.011);
  }else if(rf==='trellis'){                                                  // Gitterrohr (sichtbare Marken-DNA)
    const zs=0.062;
    for(const s of[-1,1]){const z=s*zs;
      tube([N1[0],N1[1],z],[N3[0],N3[1],z],0.014);tube([N2[0],N2[1],z],[N3[0],N3[1],z],0.014);
      tube([N3[0],N3[1],z],[N4[0],N4[1],z],0.014);
      tube([N1[0],N1[1],z],[(N2[0]+N3[0])/2,(N2[1]+N3[1])/2,z],0.011);
      tube([N2[0],N2[1],z],[(N1[0]+N3[0])/2,(N1[1]+N3[1])/2,z],0.011);
      tube([N3[0],N3[1],z],[N5[0],N5[1],z],0.013);tube([N4[0],N4[1],z],[N5[0],N5[1],z],0.013);}
    tube([N3[0],N3[1],-zs],[N3[0],N3[1],zs],0.012);tube([N4[0],N4[1],-zs],[N4[0],N4[1],zs],0.012);
  }else if(rf==='beam'){                                               // Alu-Brückenrahmen
    for(const s of[-1,1]){
      const a=[D.skB[0]-0.005,(D.skB[1]+D.skT[1])/2],b=[D.xPiv+0.02,D.yPiv+0.13];
      const aB=Math.atan2(b[1]-a[1],b[0]-a[0]);
      g.add(tag('ftube',B((a[0]+b[0])/2,(a[1]+b[1])/2,s*0.086,Math.hypot(b[0]-a[0],b[1]-a[1])/2+0.035,0.056,0.015,M.alu,aB)));
      g.add(tag('ftube',B(D.xPiv+0.01,D.yPiv+0.07,s*0.083,0.045,0.085,0.014,M.alu)));}
  }else{                                                                        // Stahl-Doppelschleife (Cradle)
    const zs=0.056;
    for(const s of[-1,1]){const z=s*zs;
      tube([N2[0],N2[1],z],[dnF[0],dnF[1],z],0.013);tube([dnF[0],dnF[1],z],[uE1[0],uE1[1],z],0.013);
      tube([uE1[0],uE1[1],z],[uE2[0],uE2[1],z],0.013);tube([uE2[0],uE2[1],z],[N5[0],N5[1],z],0.013);
      tube([N1[0],N1[1],z],[N3[0],N3[1],z],0.013);tube([N3[0],N3[1],z],[N4[0],N4[1],z],0.013);}
    tube([dnF[0],dnF[1],-zs],[dnF[0],dnF[1],zs],0.011);
  }
  // Heckrahmen: die SITZSCHIENE läuft hoch (sN→Heckspitze), die Diagonale
  // stützt von N4 zur Spitze — beide bleiben über dem Feder-SCHWEIF des
  // ungefederten Blechs (Budget: Heckfederweg 60 mm + Rohr + Luft).
  // Cruiser (deep): Schienen enden VOR dem Blech — das Blech IST das Heck.
  for(const s of[-1,1]){const z=s*LN.rail;
    if(P2.verk==='cruiser'){
      const xE=D.rAx+0.92*P2.radRh+0.055;                        // Schienen enden VOR der deep-Blech-Kante (Gesetz, kein Literal)
      tube([sN[0],sN[1],z],[xE,D.sitz,z],0.011);
      tube([N4[0],N4[1],z],[xE+0.020,D.sitz-0.055,z],0.010);
      tube([sN[0],sN[1],z],[N4[0],N4[1],z],0.010);
    }else{
      // Krone-Knoten: Feder-Budget über dem Hugger als GESETZ — Krone (2·radRh
      // + Bogen 28 + Schale 12) + Heckfederweg 60 + Rohr 11 + Luft 6. Liegt die
      // gerade Strebe ohnehin höher, degeneriert der Knick zur Geraden.
      const xK=D.rAx+0.62*P2.radRh+0.015, yG=2*P2.radRh+0.117;   // Knoten an der Blech-VORDERKANTE (fcx+rhw): dort trifft die Strebe von unten ein
      const tS=[D.xTail+0.05,D.yTail-0.012], tD=[D.xTail+0.10,D.yTail-0.016];
      const atK=(a,b)=>a[1]+(b[1]-a[1])*(xK-a[0])/(b[0]-a[0]);
      const yK1=Math.max(yG,atK(sN,tS)), yK2=Math.max(yG,atK(N4,tD));
      tube([sN[0],sN[1],z],[xK,yK1,z],0.011);tube([xK,yK1,z],[tS[0],tS[1],z],0.011);
      tube([N4[0],N4[1],z],[xK,yK2,z],0.010);tube([xK,yK2,z],[tD[0],tD[1],z],0.010);
      tube([sN[0],sN[1],z],[N4[0],N4[1],z],0.010);}}
  // ── MOTOR-ANATOMIE: Wellen zuerst — Kurbel → Getriebe → Ritzel (Kette).
  //    Das Gehäuse folgt den Wellen, nicht umgekehrt. Kein Klotz:
  //    Kurbel-Wölbung rund, Getriebeblock reicht BIS zum Ritzel (vorher
  //    endete das Gehäuse 19 mm davor — die Kette trieb Luft an).
  const my=bf+0.11;
  const crk=[D.mx+0.01,my];                                    // Kurbelwellen-Achse
  const spk=[D.xPiv+0.035,D.yPiv+0.004];                       // Ritzel = Getriebe-Ausgang (identisch mit Kette in buildRear)
  const gAng=Math.atan2(spk[1]-crk[1],spk[0]-crk[0]);
  const gLen=Math.hypot(spk[0]-crk[0],spk[1]-crk[1]);
  const gbm=[(crk[0]+spk[0])/2,(crk[1]+spk[1])/2];
  g.add(C(crk[0],crk[1],0,'z',0.094,0.235,M.motor,26));                        // Kurbel-Wölbung
  g.add(B(crk[0]+0.01,crk[1]+0.045,0,0.125,0.062,0.115,M.motor));              // Oberkasten
  g.add(B(gbm[0],gbm[1]+0.012,0,gLen/2+0.045,0.058,0.088,M.motor,gAng));       // Getriebeblock → Ritzel
  g.add(C(spk[0],spk[1],0,'z',0.036,2*(Math.abs(LN.zc)-0.007),M.alu,16));      // Ausgangswellen-Boss BIS zum Ritzel (LN.zc)
  g.add(B(spk[0]+0.01,spk[1]+0.040,LN.zc-0.014,0.052,0.030,0.004,M.trim));     // Ritzelabdeckung AUSSEN auf der Kettenbahn
  if(P2.motor!=='boxer'){                                                      // Kupplungsdeckel (re) + Limadeckel (li)
    const cc=[(crk[0]+gbm[0])/2-0.02,(crk[1]+gbm[1])/2+0.012];
    g.add(C(cc[0],cc[1],0.118,'z',0.085,0.030,M.alu,22));
    g.add(C(cc[0],cc[1],0.139,'z',0.056,0.014,M.alu,18));
    for(let i=0;i<6;i++){const a2=i/6*Math.PI*2;
      g.add(B(cc[0]+Math.cos(a2)*0.05,cc[1]+Math.sin(a2)*0.05,0.136,0.026,0.0045,0.006,M.alu,a2));}
    g.add(C(crk[0]+0.015,crk[1],-0.122,'z',0.068,0.026,M.alu,20));
    g.add(C(crk[0]+0.015,crk[1],-0.139,'z',0.028,0.010,M.alu,12));}
  g.add(B(crk[0]-0.01,bf+0.048,0,0.145,0.048,0.088,M.trim));                   // Ölwanne (tiefgezogen)
  for(const s of[-1,1])g.add(B(crk[0]-0.01,bf+0.028,s*0.060,0.128,0.026,0.028,M.trim));
  g.add(C(crk[0]+0.128,bf+0.105,0.030,'x',0.031,0.055,M.alu,14));              // Ölfilter
  g.add(C(gbm[0]+0.02,gbm[1]+0.078,0.052,'x',0.026,0.09,M.motor,12));          // Anlasser
  // Motoraufhängung: Gehäuse ist mit dem Rahmen VERSCHRAUBT (vorher schwebte es frei)
  const mtF=(cult.rahmen==='cradle')?uE1:[(N2[0]+N3[0])/2,(N2[1]+N3[1])/2-0.06];
  g.add(limb([crk[0]+0.055,crk[1]+0.085,0],[mtF[0],mtF[1],0],0.013,fm));
  g.add(C(mtF[0],mtF[1],0,'z',0.011,0.125,M.steel,10));
  g.add(limb([gbm[0]+0.01,gbm[1]+0.055,0],[D.xPiv-0.012,D.yPiv+0.055,0],0.013,fm));
  g.add(C(D.xPiv-0.012,D.yPiv+0.055,0,'z',0.011,0.125,M.steel,10));
  // ── Auspuff: Krümmer-Primaries starten an ECHTEN Auslasskanälen und
  //    sammeln sich am Kollektor hs — ab dort läuft die Kultur-Signatur unverändert.
  const hs=(P2.motor==='boxer')?[D.mx+0.17,my-0.02]:[D.mx+0.15,my+0.10];
  const prim=(pp,f)=>{
    if(f[0]>=0){                                               // vorwärts austretend → Bogen abwärts zum Sammler
      const e1=[pp[0]+f[0]*0.055,pp[1]+f[1]*0.055,pp[2]];
      const e2=[hs[0]+0.035,(e1[1]+hs[1])/2,pp[2]*0.5];
      g.add(limb(pp,e1,0.0145,M.steel));g.add(limb(e1,e2,0.0145,M.steel));
      g.add(limb(e2,[hs[0],hs[1],pp[2]*0.2],0.0145,M.steel));
    }else{                                                     // rückwärts (V2 hinten) → wickelt rechts herum nach vorn
      const e1=[pp[0]-0.055,pp[1]-0.045,pp[2]];
      const e2=[pp[0]-0.02,pp[1]-0.14,0.10+pp[2]*0.35];
      const e3=[hs[0]-0.02,hs[1]+0.02,0.092];
      g.add(limb(pp,e1,0.0145,M.steel));g.add(limb(e1,e2,0.0145,M.steel));
      g.add(limb(e2,e3,0.0145,M.steel));g.add(limb(e3,[hs[0],hs[1],0.03],0.0145,M.steel));
    }};
  function zylBank(bx,by,rz,hw,hh,hd,nP,side){                 // Block · Rippen (nur luftgekühlt) · Kopf · Ventildeckel · Kanäle
    const dir=[-Math.sin(rz),Math.cos(rz)],fx=Math.cos(rz)*side,fy=Math.sin(rz)*side;
    g.add(B(bx+dir[0]*hh,by+dir[1]*hh,0,hw,hh,hd,M.motor,rz));
    if(!P2.kuehl)for(let i=0;i<5;i++){const off=hh*0.25+i*hh*0.30;
      g.add(B(bx+dir[0]*off,by+dir[1]*off,0,hw+0.010,0.0035,hd+0.010,M.alu,rz));}
    const hx=bx+dir[0]*(2*hh+0.020),hy=by+dir[1]*(2*hh+0.020);
    g.add(B(hx,hy,0,hw*0.97,0.027,hd*0.96,M.alu,rz));
    const vx=bx+dir[0]*(2*hh+0.062),vy=by+dir[1]*(2*hh+0.062);
    g.add(B(vx,vy,0,hw*0.80,0.021,hd*0.78,M.trim,rz));
    for(const sc of[-1,1])g.add(C(vx,vy,sc*hd*0.66,'z',0.0155,0.018,M.alu,10));
    for(let i=0;i<nP;i++){const z=nP===1?0:(-1+2*i/(nP-1))*hd*0.58;
      const px=hx+fx*hw*0.97,py=hy+fy*hw*0.97;
      g.add(C(px+fx*0.006,py+fy*0.006,z,'x',0.0165,0.024,M.steel,10));         // Kanal-Flansch
      prim([px+fx*0.02,py+fy*0.02,z],[fx,fy]);}
    return{hx,hy};}
  if(P2.motor==='v2'){
    zylBank(crk[0]+0.070,crk[1]+0.052,-0.70,0.058,0.098,0.080,2,1);            // vorderer Zylinder lehnt NACH VORN
    zylBank(crk[0]-0.052,crk[1]+0.056, 0.38,0.058,0.098,0.080,2,-1);           // hinterer: Auslass nach hinten
  }else if(P2.motor==='boxer'){
    for(const s of[-1,1]){
      g.add(C(crk[0]+0.02,my+0.05,s*0.195,'z',0.058,0.16,M.motor,16));
      for(let i=0;i<5;i++)g.add(C(crk[0]+0.02,my+0.05,s*(0.135+i*0.030),'z',0.069,0.006,M.alu,16)); // Rippen = Boxer-Signatur
      g.add(C(crk[0]+0.02,my+0.05,s*0.292,'z',0.070,0.042,M.alu,16));          // Ventildeckel
      g.add(limb([crk[0]+0.075,my+0.03,s*0.245],[crk[0]+0.19,my-0.05,s*0.13],0.0145,M.steel));
      g.add(limb([crk[0]+0.19,my-0.05,s*0.13],[hs[0],hs[1],s*0.05],0.0145,M.steel));}
  }else if(P2.motor==='twin'){
    const hb=zylBank(crk[0]+0.028,crk[1]+0.058,-0.20,0.072,0.088,0.098,2,1);
    for(const sc of[-1,1])g.add(limb([hb.hx-0.058,hb.hy+0.02,sc*0.042],[(D.xTankF+D.xTankR)/2-0.05,D.sitz-0.015,sc*0.036],0.015,M.trim));
  }else{
    const hb=zylBank(crk[0]+0.030,crk[1]+0.058,-0.26,0.098,0.090,0.138,4,1);   // Reihe lehnt nach vorn (vorher rückwärts)
    for(const sc of[-1,1])g.add(limb([hb.hx-0.068,hb.hy+0.015,sc*0.048],[(D.xTankF+D.xTankR)/2-0.05,D.sitz-0.015,sc*0.040],0.016,M.trim));} // Drosselklappen → Airbox
  // Kühler + Schläuche (Vorlauf Kopf→Kühler · Rücklauf→Wasserpumpe)
  if(P2.kuehl){g.add(B(D.skB[0]-0.02,bf+0.30,0,0.016,0.095,0.135,M.grille,-0.14));
    for(const s of[-1,1])g.add(B(D.skB[0]-0.01,bf+0.30,s*0.145,0.014,0.09,0.012,M.housing,-0.14));
    g.add(limb([crk[0]+0.10,crk[1]+0.155,0.055],[D.skB[0]-0.035,bf+0.365,0.045],0.011,M.trim));
    g.add(limb([D.skB[0]-0.022,bf+0.225,-0.05],[crk[0]+0.085,crk[1]-0.01,-0.078],0.011,M.trim));
    g.add(C(crk[0]+0.085,crk[1]-0.01,-0.108,'z',0.030,0.02,M.alu,12));}
  // ── Auspuff: jede Route liest ihre Quer-Bahn aus LN — nie mehr durch
  //    Kette (LN.zc), Schwingen-Wange (LN.zArm), Pneu (LN.tHalf), Rahmenrohr
  //    (LN.zPipe/zClimb) oder Federholm (LN.zShock → Topf-Bahnen zMufT/zMufA).
  // DER ANTRIEB als Gesetz (GLIED D6/Antrieb): Route, Seite, Rohre und Topf rechnet einspurAntrieb rein; hier legt nur der Stoff
  const A=einspurAntrieb(D,P2,cult,LN,hs,my),twin=A.twin;
  const stoff=(k)=>M[k]||M.steel;
  for(const r of A.rohre)g.add(tag('pipe',limb(r.a,r.b,r.r,stoff(r.m))));
  for(const k of A.kappen)g.add(tag('pipe',C(k.p[0],k.p[1],k.p[2],'x',k.r,k.l,stoff(k.m),k.n)));
  for(const s of A.schilde)g.add(tag('pipe',B(s.p[0],s.p[1],s.p[2],s.w,s.h,s.d,stoff(s.m))));
  const riss=einspurAntriebHaelt(A,LN);
  if(riss)console.error(`NERV einspurAntrieb (${P2.verk}): ${riss} — vehicle-core einspurAntrieb, Täter die Route der Kultur`);
  // ── Federung hinten: Stereo-Holme ODER Zentralfederbein — als DYNAMISCHE
  //    Zweipunkt-Glieder: oben gefederte Masse, unten SCHWINGE (pivot-lokal).
  //    federung() spannt sie jeden Frame neu — der Holm arbeitet, statt zu reissen.
  const DYN={shocks:[]};
  const mkShock=(up,lowL,rB,mB)=>{
    const shaft=cyl(0.010,0.010,1,M.rimM,10);shaft.userData.tag='shock';g.add(shaft);
    const body=cyl(rB,rB,1,mB||M.cal,12);body.userData.tag='shock';g.add(body);
    DYN.shocks.push({shaft,body,up,lowL});};
  if(P2.heckbau==='starr');                                                     // der Starrrahmen federt nicht (einspurTeile)
  else if(twin){for(const s of[-1,1])
    mkShock([D.xSitzR-0.03,D.sitz-0.02,s*LN.zShock],[D.rAx-D.xPiv+0.06,P2.radRh-D.yPiv+0.030,s*LN.zShock],0.020);}
  else mkShock([D.hipX+0.04,D.sitz-0.06,0],[0.05,0.02,0],0.026);
  // Batterie/Airbox
  g.add(B(D.hipX+0.09,D.sitz-0.115,0,0.09,0.055,0.085,M.batt));
  if(P2.tankForm!=='keiner')g.add(B((D.xTankF+D.xTankR)/2,D.sitz+0.01,0,0.13,0.045,0.095,M.trim));
  // Rasten + Ausleger + Hebel
  for(const s of[-1,1]){
    g.add(C(P2.rastenX,P2.rastenH,s*0.185,'z',0.0125,0.085,M.housing,10));
    g.add(limb([D.xPiv+0.01,D.yPiv+0.05,s*0.055],[P2.rastenX,P2.rastenH,s*0.15],0.009,M.steel));
    g.add(limb([P2.rastenX,P2.rastenH,s*0.16],[P2.rastenX+0.09,P2.rastenH+0.005,s*0.16],0.006,M.rimD));}
  // Seitenständer (eingeklappt)
  g.add(limb([D.xPiv-0.02,D.yPiv-0.03,-0.06],[D.xPiv-0.30,D.yPiv-0.055,-0.085],0.009,M.steel));
  for(const sh of DYN.shocks)einspurFederbeinRuhe(sh,D);
  return g;}
    // Die benannten Punkte des Rahmens (hardpointsM des Entwurfs, Seitenebene z = 0)
    function einspurHardpoints(D, P) {
        return {
            A_F: [D.fAx, P.radRv, 0],
            A_R: [D.rAx, P.radRh, 0],
            SK_B: [D.skB[0], D.skB[1], 0],
            SK_T: [D.skT[0], D.skT[1], 0],
            PIVOT: [D.xPiv, D.yPiv, 0],
            HECK: [D.xTail, D.yTail, 0],
            SITZ: [D.hipX, D.sitz, 0],
            TANK_F: [D.xTankF, D.tankTop - 0.05, 0],
            TANK_R: [D.xTankR, D.sitz + 0.08, 0],
            MOT: [D.mx, D.motorY, 0],
        };
    }
    // DER NERV DER SCHRÄGLAGE (Ratsche): im stationären Bogen liegt das Einspur um φ = atan(v²/(g·r)) = atan(a_quer/g)
    // (Cossalter 2006, dünner Reifen; der breite Pneu legt ≈ 5–10 % tiefer) — weicht die gezeigte Lage über 15 % ab
    // (ab 3° Soll), ist das Gesetz der Fahrt gebrochen. Rein, O(1), auf Werten, die die Fahrt ohnehin rechnet.
    function einspurLageHaelt(wank, aQuer, g) {
        const soll = Math.atan(Math.abs(aQuer) / (g || 9.81)),
            ist = Math.abs(wank);
        if (!Number.isFinite(ist)) return "Schräglage nicht endlich: " + wank;
        if (soll < (3 * Math.PI) / 180) return null;
        const d = Math.abs(ist - soll) / soll;
        return d > 0.15 ? "Schräglage " + ((ist * 180) / Math.PI).toFixed(1) + "° gegen atan(a/g) " + ((soll * 180) / Math.PI).toFixed(1) + "° (" + (d * 100).toFixed(0) + " % > 15 %)" : null; // prettier-ignore
    }
    // DER SCHEINWERFER DES EINSPURS (A76): die Lampe trägt ihren Lichtstrom, ihre Farbe und ihren Ort am Werk (Kopf `hoeheM` über
    // dem Boden, `vorM` vor der Mitte des Radstands); ihr Zeitplan ist der Dämmerungsschalter auf der EINEN Tag-Achse der Welt
    // (der Wirt `_lichtSchaltplan`: aus über dem Horizont, ganz an ab −3°) — Lichtstärke, Kern und Reichweite rechnet der Wirt mit
    // dem Gesetz jeder Leuchte (fachwerk `lichtFlammeM`, `lichtReichweiteM`). Leser: der Licht-Takt der Welt (`_lichtDatumDerGestalt`).
    // Quelle: ECE R37 (H7 1 500 lm ± 10 %, 3 200 K) · Valeo 2024 (Lichtsensor: Abblendlicht an ≤ 1 000 lx, aus ≥ 3 000 lx) · BMW S 1000 RR (Kopf 0,85 m).
    const SCHEINWERFER = Object.freeze({ lm: 1500, kelvin: 3200, hoeheM: 0.85, abfall: 2, schaltet: true, zeit: Object.freeze({ mittag: 0, morgen: 1, abend: 1, nacht: 1 }) }); // prettier-ignore
    // der Kopf steht über der Vorderachse (Radstand ÷ 2 vor der Mitte, +x ist vorn: Rasten −x, Lenker +x)
    function scheinwerferAm(radstand) {
        return Object.freeze(Object.assign({}, SCHEINWERFER, { vorM: radstand / 2 }));
    }
    // DIE SAAT-ACHSE DES EINSPURS (A76, GLIED D6/Aufbau): der Same zieht Radstand, Lenkkopf und Sitzhöhe im Band der Klasse —
    // zwei Maschinen einer Gattung stehen wie zwei Modelle am Markt, nie als Klon. Ganzzahl-Hash der Saat, Raster mm und 0,1°.
    // Quelle: Datenblätter Supersport 2023–2026 (Panigale V4 R 1 471 mm / 24,5° / 850 mm · YZF-R1 1 405 mm · S 1000 RR 1 457 mm / 824 mm · ZX-10RR 1 450 mm / 25°).
    // Eine Gattung ohne Band ihrer Quelle bleibt seed-invariant (die übertragene Streuung ± 2,4 % riss am Naked die Lehren hueft
    // und sh: 13 von 32 Saaten, der Nerv fing es).
    // A76b: der Radstand steht auf dem Maß des Fotos der Gattung (BMW Motorrad PressClub 2014, S 1000 RR: 1 438 mm) ± 10 mm
    const EINSPUR_SAAT_BAND = Object.freeze({ motorrad_supersport: Object.freeze({ radstand: [1.428, 1.448], lenkkopf: [23.5, 25], sitzhoehe: [0.82, 0.86] }) }); // prettier-ignore
    const EINSPUR_SAAT_RASTER = Object.freeze({ radstand: 1000, lenkkopf: 10, sitzhoehe: 1000 });
    function einspurSaatBand(rezeptId) {
        const pre = PRESETS[rezeptId];
        return pre && pre.fx && pre.fx.einspur && EINSPUR_SAAT_BAND[rezeptId] ? EINSPUR_SAAT_BAND[rezeptId] : null;
    }
    // der Anteil k der Saat in [0, 1): ganzzahlig gemischt (murmur3 fmix32), auf jeder Plattform dieselbe Zahl
    function saatAnteil(seed, k) {
        let h = (Math.floor(Number(seed) || 0) ^ Math.imul(k + 1, 0x9e3779b1)) >>> 0;
        h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
        h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
        return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
    }
    function einspurSaat(rezeptId, seed) {
        const B = einspurSaatBand(rezeptId);
        if (!B) return null;
        const o = {};
        ["radstand", "lenkkopf", "sitzhoehe"].forEach((m, k) => {
            const q = EINSPUR_SAAT_RASTER[m],
                a = Math.ceil(B[m][0] * q - 1e-9),
                b = Math.floor(B[m][1] * q + 1e-9);
            o[m] = (a + Math.floor(saatAnteil(seed, k) * (b - a + 1))) / q;
        });
        o.scheinwerfer = scheinwerferAm(o.radstand);
        return o;
    }
    // DER NERV DER SAAT (Ratsche): jedes gezogene Maß liegt im Band seiner Quelle, und keine Lehre des Entwurfs (EINSPUR_LEHREN)
    // steht schlechter als am Preset der Gattung. Rein, auf dem P, das der Bau ohnehin rechnet; still (null) bis zum Bruch,
    // dann der Satz für `_bruchMelden`. Leser: buildInstance (userData.saatRiss) und der Vertrag (diag-vehicle-contract).
    function einspurSaatHaelt(rezeptId, P, D) {
        const B = einspurSaatBand(rezeptId);
        if (!B || !P) return null;
        for (const m of ["radstand", "lenkkopf", "sitzhoehe"]) {
            const v = P[m];
            if (!Number.isFinite(v) || v < B[m][0] - 1e-9 || v > B[m][1] + 1e-9) return `${m} ${v} außerhalb des Saat-Bands [${B[m][0].toFixed(3)}, ${B[m][1].toFixed(3)}] von ${rezeptId}`; // prettier-ignore
        }
        const pre = PRESETS[rezeptId],
            P0 = einspurForm(Object.assign({}, DEFAULT_P, BASE_P, pre.s, pre.fx)),
            L0 = einspurLehren(P0, einspurAbleiten(P0)),
            L = einspurLehren(P, D || einspurAbleiten(P)),
            rang = { pass: 0, warn: 1, fail: 2 };
        for (let i = 0; i < L.length; i++)
            if (rang[L[i].st] > rang[L0[i].st]) return `Lehre ${L[i].id} ${L0[i].st} → ${L[i].st} (${L0[i].v.toFixed(3)} → ${L[i].v.toFixed(3)}) bei ${rezeptId}, Saat r ${P.radstand} · ε ${P.lenkkopf}° · s ${P.sitzhoehe}`; // prettier-ignore
        return null;
    }
    // DER NERV DES SCHEINWERFERS (Ratsche, Valeo 2024): bei voller Dämmerung (Kanal `nacht` ≥ 0,5, Sonne ≤ −3°, E ≪ 1 000 lx)
    // brennt die Lampe ganz, über dem Horizont (`nacht` 0, E ≥ 3 000 lx bei freiem Himmel) brennt sie nicht. Rein, O(1), auf dem
    // Anteil, den der Licht-Takt ohnehin rechnet.
    function scheinwerferHaelt(anteil, nacht) {
        if (!Number.isFinite(anteil) || !Number.isFinite(nacht)) return "Scheinwerfer nicht endlich: Anteil " + anteil + ", nacht " + nacht;
        if (nacht >= 0.5 && anteil < 1) return "Scheinwerfer " + anteil.toFixed(2) + " in der Nacht (Kanal nacht " + nacht.toFixed(2) + " ≥ 0,5, Soll 1: ≤ 1 000 lx an)"; // prettier-ignore
        if (nacht <= 0 && anteil > 0) return "Scheinwerfer " + anteil.toFixed(2) + " am Tag (Kanal nacht 0, Soll 0: ≥ 3 000 lx aus)";
        return null;
    }
    // die Gestalten mit eigenem Zug (Seil, Joch): `buildDeichsel` zeichnet für sie nichts
    const EIGENER_ZUG = new Set(["schleife", "scheibenkarren", "saum", "saenfte"]);
    const TOPO = {
        kutsche: bauKutsche,
        motorwagen: bauMotorwagen,
        kanzel: bauKanzel,
        boot: bauBoot,
        karren: bauKarren,
        schleife: bauSchleife,
        scheibenkarren: bauScheibenkarren,
        saum: bauSaum,
        saenfte: bauSaenfte,
        einspur: bauEinspur,
    };

    // Schwerpunkthöhe ABGELEITET aus der Form: Bodenfreiheit + Masse sitzt tief (Chassis/Akku) + etwas Aufbau.
    // → flacher Supersportler = tiefer SP = wenig Wanken · hoher SUV = hoher SP = mehr Wanken (automatisch).
    function cgHeightOf(P) {
        return P.fahrhoehe * 0.7 + P.guertel * 0.45 + (P.dach - P.guertel) * 0.1;
    }
    const A_PITCH_MAX = 13,
        A_LAT_MAX = 11; // Laengs-/Quer-Beschl.-Klammern (g-equiv.) — EINZIGE Quelle: updateVehicle UND Radkasten-Huellkurve
    // ── N6.1 (Nervensystem Phase δ) — DIE FAHR-KONSTANTEN: Formel-UMZUG aus der Shell
    // (worlds/garage/garage.js, byte-gleiche Werte). Die Antriebs-/Reifen-Konstanten der
    // Probefahrt tragen KEINEN Geometrie-Bezug (Lenkanschlag · Brems-/Roll-/Handbrems-
    // Verzoegerung · Reifen-Steifigkeiten · Reibkreis · Gier-Traegheits-Faktor). Die Shell
    // LIEST sie von hier (VC.FAHR) — EINE Quelle fuer Probefahrt UND exportDrive (M1/M9:
    // kein zweiter Wahrheits-Satz). wheelClearance oben findet sie jetzt immer (der
    // typeof-Fallback 0.52 == FAHR.maxSteer bleibt als Robustheits-Wand, byte-gleich).
    const FAHR = {
        maxSteer: 0.52,
        brakeDecel: 14,
        rollDecel: 1.0,
        handDecel: 9,
        // DIE SCHWERE DER FAHRT liest der Planet (E5, planet-core `PLANET_ERDE.g`, 9,81 m/s²): KERN-PFLICHT, ohne planet-core bricht
        // der Ruf beim Namen (cores.manifest.json `liest`). Bis E5 hielt der Kern 9,8 selbst (G_VIS .150 „approx“ — eine Rundung,
        // kein Spielgefühl): 0–100 und 100–0 jeder Gattung ändern sich nur um 9,8 gegen 9,81.
        get G() {
            const P = root.__planetCore;
            if (!P || !P.PLANET_ERDE || !(P.PLANET_ERDE.g > 0)) throw new Error("vehicle-core: der Planet fehlt (planet-core.js `PLANET_ERDE.g`) — die Schwere der Fahrt");
            return P.PLANET_ERDE.g;
        },
        CA_F: 5.0,
        CA_R: 5.6,
        maxGrip: 1.0,
        izzK: 1.4,
        // ULTRAGUSS U6 — die Feder-Momenten-Koeffizienten als EINE Quelle
        // (vorher zweimal getippt: Lab updateVehicle + Kern wheelClearance —
        // ein einseitiges Tuning ließ die Radkasten-Hüllkurve still divergieren):
        pitchGain: 2.6,
        rollGain: 1.8,
        heaveA: 0.08,
        heaveV: 0.035,
        heaveKMul: 1.3,
        heaveCMul: 1.15,
        // ── WELLE L (07.10., rein additive DATEN-Zeile — Praezedenz: heaveCMul) — DIE HUELLE IM WASSER: die
        //    mittlere Dichte des Wagens relativ zu Wasser, wenn die Kabine voll laeuft (sie ist nicht dicht, nur
        //    das Material traegt): Masse-Anteile Stahl 0,65 · Aluminium 0,10 · Kunststoff 0,10 · Gummi 0,05 ·
        //    Glas 0,03 · Fluide 0,07 ueber ihre Dichten (7,85 · 2,7 · 1,1 · 1,2 · 2,5 · 1,0) geben 1/Σ(w/ρ) ≈ 3,0.
        //    Ueber 1 traegt das Wasser die Huelle nie: ein Strassenwagen watet und sinkt, er schwimmt nicht. Das
        //    Lab kennt kein Wasser; der Wirt liest sie als Stoff seines Blechs (physik K1: die Zeile blech der Stoff-Zeile,
        //    huelleDichte × wasser.rho). ──
        huelleDichte: 3.0,
        // ── PHYSIK-NAHT (N6.5b, rein additive DATEN-Zeile — Praezedenz: §8.5-Stufen-Zeile) —
        // DIE HOST-EMERGENZ-KOEFFIZIENTEN: die Fallback-Fahr-Formel des Wirts (ein Werk OHNE
        // Studio-Rezept: Tempo-Bonus je Rad, Ritt-Schritt je Bein, kAcc/kBrake je Masse)
        // liest ihre Zahlen von HIER (EINE Quelle fuer Lab-Vergleich UND Welt-Fallback).
        // Der Wirt liest fail-soft: Kern kalt → seine byte-gleichen historischen Literale.
        hostEmergent: {
            radMul: 0.12, // Tempo-Bonus je Rad (+12 %)
            radCap: 0.6, // Deckel des Rad-Bonus (+60 %)
            beinBonus: 0.15, // Ritt-Schritt (≥ 2 Beine, keine Raeder)
            kAcc: 7, // Beschleunigungs-k ÷ Masse (schwer = traege)
            kBrakeRad: 3.5, // Roll-aus-k ÷ Masse (Raeder rollen aus)
            kBrakeBein: 8, // Stopp-k ÷ Masse (Beine/starr stoppen prompt)
            // ── ZENSUS-REST V18.488 (rein additiv): die KLEMM-GRENZEN der
            //    Emergenz-Formel wohnen NEBEN ihren Koeffizienten (waren
            //    Stamm-Literale 2.5-10 / 1.5-6 / 4-10) + das GIER-FOLGE-
            //    GEFUEHL des richtungs-folgenden Ritts (yawFolgeK = exp-k
            //    der Gier-Glaettung; fahrtGate = m/s, ab der die Fahrt
            //    dreht — auch die Schwelle der echten S-Bremse). ──
            kAccMin: 2.5,
            kAccMax: 10,
            kBrakeRadMin: 1.5,
            kBrakeRadMax: 6,
            kBrakeBeinMin: 4,
            kBrakeBeinMax: 10,
            yawFolgeK: 4,
            fahrtGate: 0.4,
        },
        // ── ZENSUS-REST V18.488 (rein additive DATEN-Zeile): die AUFSITZ-
        //    REICHWEITE des Welt-Ritts (m, E-Mount) — Interaktions-Gesetz des
        //    Fahrens, kein Stamm-Literal. Byte-gleich 3. ──
        mountRangeM: 3,
        // ── WELLE L (06.10., rein additive DATEN-Zeile — Praezedenz: mountRangeM) — DIE TACHO-UMRECHNUNG m/s → km/h:
        //    die EINE Zahl, die jede Anzeige „km/h" liest (Labor-HUD heute, Welt-HUD morgen). Befund: die Probefahrt
        //    rechnete |speed| × 12 unter der Einheit km/h (10,5 m/s zeigte 126 statt 37,8). ──
        kmh: 3.6,
        // ── 0710-4 (rein additive DATEN-Zeile — Praezedenz: kmh) — DIE MASSE DES WAGENS: carPhys traegt sein Volumen
        //    (Laenge · Spur · Dach, m³ — darauf ist der Schub geeicht), die Masse ist dieses Volumen mal der mittleren
        //    Dichte der geschlossenen Huelle (Blech, Motor, Kabine voll Luft): ein GT mit 9,6 m³ wiegt 1,4 t. Der Wirt
        //    liest sie fuer jeden Stoss (vorher hielt er die Zahl selbst: STOSS.dichteWagen — eine Studio-Groesse im Wirt). ──
        masseDichte: 150,
        // ── w11-fahrzeug (rein additive DATEN-Zeile — Praezedenz: masseDichte) — DAS ANTRIEBS-GESETZ (carPhys): Luftdichte,
        //    Wirkungsgrad des Triebstrangs, das Tempo, ab dem der Motor seine volle Leistung trägt (darunter das Moment), die
        //    Rollreibung des Gummis auf Asphalt (cr) und das Halten des Gespanns ohne Peitsche (m/s²). Die STEIGFÄHIGKEIT
        //    des ersten Gangs (tan θ, w11-fahrzeug 05.11.): seine Übersetzung trägt das Moment so, dass jeder Motorwagen 50 %
        //    Steigung nimmt — der Rückwärtsgang übersetzt wie er (FAHR.schritt.rueckAntrieb). Vorher war die Anfahrt die
        //    Leistung durch vKnick: der Kompakt (31 kW/t) stieg 11,9°, rückwärts am 15°-Hang 0,54 m in 2,5 s (gate:fahr-leben FK). ──
        antrieb: { rho: 1.2, eta: 0.85, vKnick: 12, reibung: 0.013, zugHalt: 1.5, steig: 0.5 },
        // ── 0710-4 Klasse 4 (rein additive DATEN-Zeilen — Praezedenz: masseDichte) — DER REITER IM WAGEN: die Lehne des
        //    Fahrersitzes (rad nach hinten; der Bau der Sitzreihe liest sie, der Wirt neigt den Rumpf des Reiters mindestens
        //    so weit), der Kopf-Freiraum unter der Dachlinie (m: Dachhaut + Luft ueber dem Scheitel) und die steilste
        //    Lehne (rad), bis zu der der Wirt den Rumpf neigt, damit der Scheitel unter der Dachlinie bleibt. 1,15 traegt
        //    den Menschen des Koerper-Kerns in jede Gestalt dieses Buchs: die flachen Wagen fordern sie (GT 61°, Supersport
        //    64° — ihre Tiefe Bauch→Dachlinie ist 0,89 / 0,855 m, der sitzende Mensch braucht ~1,1 m; die Wagen-Tiefe ist
        //    ein Posten der Studio-Welle S3). ──
        sitzLehneRad: 0.13,
        kopfFreiraumM: 0.05,
        sitzLehneMaxRad: 1.15,
        // ── FAHR-GEFUEHL (rein additive DATEN-Zeile — Praezedenz: hostEmergent) —
        // DIE LENK-/DRIFT-GESETZE der Probefahrt fuer den Welt-Ritt: sfK ist die
        // selbstzentrierende Lenkung des Labs (sf = 1/(1 + v·sfK), updateVehicle
        // Z.302), gripK der Quer-Slip-Abbau je Sekunde (die Reibkreis-VEREINFACHUNG
        // des Wirts — das volle Slip-Winkel-Modell bleibt die Lab-Sim), driftGripMul
        // der Grip-Anteil unter Handbremse (Lab-Muster FLatR·0.32), kehrV der
        // Rueckwaerts-Anteil der S-Taste. exportDrive reicht sie (zusammen mit
        // maxSteer/handDecel aus DIESEM Satz + dem Rezept-Radstand) als
        // fahrprofil.lenkung ins Buch; der Wirt liest fail-soft (ohne lenkung
        // bleibt der byte-alte richtungs-folgende Ritt).
        lenkung: {
            sfK: 0.05,
            gripK: 6,
            driftGripMul: 0.35,
            kehrV: 0.45,
        },
        // ── N7 (19.07., rein additive DATEN-Zeile — Praezedenz: lenkung) —
        // DAS VOLLE ZWEISPUR-GESETZ REIST: die bisher Lab-privaten Groessen des
        // Schlupfwinkel-Modells (updateVehicle) werden benannte Kern-Daten, damit
        // exportDrive.zweispur den Welt-Ritt mit DEMSELBEN Modell fahren kann,
        // das die Probefahrt faehrt (Reibkreis-Vereinfachung gripK bleibt der
        // fail-soft-Pfad kalter Buecher). Werte byte-gleich den Lab-Literalen:
        // steerK/steerZentrK = die per-Frame-Lerps der Lenksaeule (60-fps-Basis;
        // Leser rechnen 1-(1-k)^(dt·60)), slipEps = Tiefpass im Schlupf-Nenner,
        // lowBlendV/lowLatK = kinematische Blende unterhalb Schritttempo (der Heck-Rest unter Handbremse handLatMul fiel mit
        // w28-reibellipse: die Handbremse nimmt dem Heck sein Budget der Reibellipse, `fahrTakt`). ──
        zweispur: {
            steerK: 0.18,
            steerZentrK: 0.3,
            slipEps: 1.4,
            lowBlendV: 2.4,
            lowLatK: 0.6,
        },
        // ── N8 (19.07., rein additive DATEN-Zeile — Praezedenz: zweispur) —
        // DIE PROBEFAHRT-KAMERA ALS GESETZ: die Chase-Cam des Labs
        // (updateChaseCam) faehrt HINTER dem Wagen — Elevation, Distanz,
        // Blick-Hoehe und die Ease-Basen (Rest = 1 − pow(base, dt)) werden
        // benannte Kern-Daten; die Shell liest sie byte-gleich, exportDrive
        // reicht sie als fahrprofil.kamera in die Welt (der Welt-Ritt faehrt
        // dieselbe Kamerafuehrung wie die Probestrecke). ──
        kamera: {
            el: 0.34,
            dist: 9.6,
            blickHoehe: 0.78,
            azEase: 0.0016,
            elEase: 0.02,
            posEase: 0.0016,
            // H3 (20.10., rein additiv — Praezedenz: F1) — DIE KAMERA ATMET DAS TEMPO (chaseKamera): ab tempoV m/s waechst das
            // FOV um fovV Grad und der Arm um distV, beide folgen dem Tempo-Anteil als Feder (Rest 1 − tempoEase^dt); der Azimut
            // zielt um driftFolge × Drift-Winkel auf den Fahrtvektor (unter driftMinV m/s laengs zaehlt driftMinV); nach einem
            // Maus-Orbit kehrt er in rueckS Sekunden zurueck; die Maus hebt die Elevation zwischen elMin und elMax.
            fovV: 10,
            distV: 0.2,
            tempoV: 16, // m/s: das Tempo des vollen Atems — das Auge misst die Fahrt, nie den Anteil am vmax des Wagens
            tempoEase: 0.1,
            driftFolge: 0.8,
            driftMinV: 2,
            rueckS: 1.2,
            elMin: 0.06,
            elMax: 1.25,
        },
        // ── WELLE L (06.10., rein additive DATEN-Zeile — Praezedenz: kamera) — DER FAHR-SCHRITT (fahrSchritt unten):
        //    die Lab-Literale des alten updateVehicle (byte-gleich umgezogen: Brems-Schwelle, Rueckwaerts-Antrieb und
        //    -Deckel, Halt am Stand, Gier-Daempfung beim Halt), die Waende des Welt-Ritts (Ebenen-Klammer 0,7 rad = 40°,
        //    Feder-Anschlaege) und der Abhebe-Abstand der Vertikale. EINE Quelle fuer Probefahrt UND Welt-Ritt. ──
        // ── SCHAU 2 (10.10., fahr-bahn) — DER RUECKWAERTSGANG: rueckAntrieb 0,4 → 1. Der Rueckwaertsgang uebersetzt wie der
        //    erste Gang (Uebersetzung R ≈ 1. Gang), die Kraft am Rad ist dieselbe, begrenzt am Reibkreis; nur sein Deckel
        //    (rueckVmax) ist kleiner. Mit 0,4 × aEngine stand der GT rueckwaerts schon am 15°-Hang (3,6 m/s² gegen g·sin 15° +
        //    Rollwiderstand), und mit eingeschlagener Lenkung frass die Seitenkraft des Vorderrads unter Schritttempo den
        //    Rest: die Befreiung der Leben-Schau 2 (S + Gegenlenkung 1,3 s) brachte 0,24–0,40 m bei −0,7 bis −1,5 km/h, 13
        //    Versuche auf 67 m. Vorwaerts liest den Wert nie (nur der Zweig brk > 0 unter bremsV). ──
        schritt: {
            bremsV: 0.3, // m/s: darueber bremst die Bremse, darunter faehrt sie rueckwaerts
            rueckAntrieb: 1, // Anteil aEngine rueckwaerts (Rueckwaertsgang ≈ 1. Gang)
            rueckVmax: 0.32, // Anteil vmax rueckwaerts
            haltV: 0.08, // m/s: darunter haelt der Wagen ohne Eingabe (bis zum Reibkreis)
            haltGier: 0.5, // Gier-Rate-Rest je Halt-Schritt
            ebeneMax: 0.7, // rad: steiler traegt die Vier-Punkt-Ebene nur, wo der Grund unter dem Ursprung auf ihr liegt
            ebeneTol: 0.5, // m: so nah muss der Grund unter dem Ursprung an einer steilen Ebene liegen (sonst: Kante)
            stufeRad: 0.5, // Anteil radR: die Stufe, die ein Rad in einem Schritt hinaufsteigt (hoeher ist eine Wand)
            radHub: 0.6, // Anteil radR: so weit federt ein Rad einzeln zu seinem Boden (die Ebene der vier ist eine Ebene)
            luftEps: 0.02, // m: der Reifen ueber dem Federweg (auf.hub): so weit unter der Fallkurve greift das Rad noch
            // die Nick-Trägheit je Gier-Trägheit (Heydinger et al. 1999, SAE 1999-01-1336, NHTSA-Messungen: Pkw klein Jyy 1632,2 /
            // Jzz 1798,8 = 0,907, groß 2749,7 / 2893,3 = 0,950 kg·m²; das Mittel): k_y² = nickZuGier · Izz/m (`fahrStand` die Kippphase)
            nickZuGier: 0.93,
            nickMax: 0.12, // rad: Anschlag der Nick-/Wank-Feder
            hubMax: 0.08, // m: Anschlag der Hub-Feder (der Landestoss schlaegt hier an)
            hubBoden: 1, // Anteil des Boden-Stosses, den die Hub-Feder als Fusspunkt-Erregung traegt (fahrzeug.K5)
        },
        // ── SCHAU 2 (10.10., fahr-bahn; rein additive DATEN-Zeile — Praezedenz: schritt) — DER PLATZ EINES WAGENS, den die
        //    Welt hinstellt (die Vorschau am Garage-Tor, „bau mir einen gt"): er steht auf der Ebene seiner vier Raeder und
        //    faehrt von dort an — bergauf (die Fallinie der Ebene) mit mindestens anfahrAnteil seiner Anfahrt in der Ebene,
        //    vorwaerts wie rueckwaerts (fahrPlatz unten), und vor wie hinter ihm liegt je bahnLaengen Wagenlaengen derselbe
        //    Grund (er faehrt los, ohne sofort anzustossen). Die Welt sucht den naechsten solchen Platz in Ringen (suchSchrittM)
        //    bis suchRadiusM um den gewuenschten Ort, je Ort in richtungen Fahrt-Richtungen; die Wand im Umriss und die Blocker
        //    im Band misst der Wirt (Feld und Bauten sind seine Welt). Befund: die Vorschau stand 38° steil, 40° gewankt auf dem
        //    Felsblock (W 3 s 0,08 m). ──
        platz: {
            anfahrAnteil: 0.7, // die Anfahrt bergauf ≥ 70 % der Anfahrt in der Ebene (GT bis 14,2°, SUV bis 9,8°)
            bahnLaengen: 2, // DIE BAHN: vor und hinter dem Wagen je so viele Wagenlaengen derselbe fahrbare Grund (bis w13-wagen-ki 1: der GT stand 4,8 m vor der Eiche)
            suchRadiusM: 64, // um den Genesis-Ring liegt der naechste fahrbare Grund bis ~60 m weiter (Garage-Tor 58 m)
            suchSchrittM: 2,
            richtungen: 4, // je Ort die Fahrt-Richtung des Wagens, dann um je 360°/richtungen gedreht
        },
        // ── SCHAU-2 (09.10., rein additive DATEN-Zeile — Praezedenz: schritt) — DER WAGEN IM WASSER: das Lab kennt kein
        //    Wasser, der Welt-Ritt reicht die Tiefe der EINEN Wasser-Wahrheit am Wagen (fahrKraefte e.tiefe). Die KRAFT
        //    ist der Widerstand eines stumpfen Koerpers ½·rho·cw·A·v² auf die GETAUCHTE FLAECHE der Huelle (die Stirn
        //    Breite × Tiefe laengs, die Flanke Laenge × Tiefe quer — eine Flaeche, kein Volumen); die TRAEGHEIT ist die
        //    EINE Masse des Wagens (das Volumen seines Fahr-Satzes × masseDichte, dieselbe, die jeder Stoss liest).
        //    rho: Suesswasser. cw: die Stirn eines Wagens quer im Wasser ist eine stumpfe Platte mit Bugwelle (Platte
        //    1,17, Wuerfel 1,05). Die Ansaugung sitzt unter der Haube, die Haube schliesst an der Guertellinie
        //    (huelle.yBelt): steht das Wasser dort, ist der Motorraum voll — kein Vortrieb mehr. Der GT (1 341 kg, Stirn
        //    1,88 m, Guertel 0,72 m) verliert in 0,61 m Wasser bei 12 m/s rund 62 m/s², watet unter Vollgas mit rund
        //    4,2 m/s (Antrieb gegen Roll-, Luft- und Wasser-Widerstand) und steht ab 0,72 m. ──
        wasser: {
            rho: 1000, // kg/m³
            cw: 1.0,
        },
        // ── wetter.K5 (rein additive DATEN-Zeile — Praezedenz: wasser) — DER WAGEN IM WIND: das Lab kennt keinen Wind, der
        //    Welt-Ritt reicht den EINEN Wind der Welt am Wagen (fahrKraefte e.wind: m/s in Welt-x/z, der Vektor, wohin er
        //    weht). Die KRAFT ist die Seitenkraft der Flanke ½·rho·cSeite·A·v² auf die Quer-Komponente der Anstroemung (Wind
        //    quer minus Fahrt quer), A = Laenge × Dach der Huelle (die Flanke steht ganz in der Luft); die TRAEGHEIT die EINE
        //    Masse des Wagens. rho: Luft bei 15 °C; cSeite: die Flanke eines Kastens quer angestroemt (0,8–1,1). ──
        luft: {
            rho: 1.2, // kg/m³
            cSeite: 0.9,
        },
        // ── K1 (23.10., rein additive DATEN-Zeile — Praezedenz: wasser) — DER REIFEN MIT SPITZE: die Seitenkraft je Achse
        //    ist die Magic Formula (Pacejka) F/N = D·sin(C·atan(B·α)), D = μ des Reibkreises (maxGrip · grip), B·C·D die
        //    Schraeglauf-Steifigkeit (die Karkasse, sie haengt nicht am μ: die Spitze wandert mit ihm, α* = spitzeGrad · D).
        //    Vorher eine gesaettigte Gerade CA·α bis μ: keine Spitze, kein Abfall, im Drift hielt der Reifen die volle Kraft.
        //    spitzeGrad legt die Spitze der Vorderachse auf dem Bezugs-Boden (μ 1), die Hinterachse traegt dasselbe Gesetz im
        //    Verhaeltnis CA_R/CA_F (steifer: GT 7,6°); C 1,6 laesst die Kraft bis 30° Schlupf um 21 % fallen, gleitend auf
        //    sin(C·π/2) = 59 %. taktHz: der Fahr-Schritt rechnet Kraefte, Gier und Geschwindigkeit in Unter-Schritten zu
        //    hoechstens 1/taktHz s (am Sim-Takt 60 Hz vier) — die steife Kurve (16/rad statt 5) kippt bei 60 Hz die Gier im
        //    Slalom 23-mal statt 13-mal (Referenz 7 680 Hz) und faehrt 0,70 m neben der Bahn, bei 240 Hz 13-mal und 0,20 m. ──
        reifen: {
            spitzeGrad: 8.5,
            C: 1.6,
            taktHz: 240,
            // ── fahrzeug-gestalt (rein additive DATEN-Zeile — Praezedenz: reifen) — DER REIFEN UNTER SEINER LAST: der Luft-
            //    Reifen federt unter der Last W je Rad (`radLast`, dieselbe Zahl, mit der das Rad im Boden einsinkt) um
            //    dz = W / kz ein — die Kennlinie ist ueber den Betriebsbereich nahezu linear (TRA: d = L / K_z). kz waechst
            //    mit dem Reifen wie p·√(b·D) (Rhyne 2005, Tire Sci. Technol. 33(3): die Steifigkeit aus Druck, Breite und
            //    Durchmesser — die Gestalt der Formel, nicht ihre Zahlen): kz = kz0 · √(b·D / (b0·D0)) am Bezugs-Reifen
            //    205/60 R15 (b0 0,205 m, D0 0,621 m) mit kz0 = 240 kN/m — die Mitte des Pkw-Bands 200 … 300 kN/m (bei 4 … 5 kN
            //    je Rad 15 … 25 mm Einfederung). radR ist der STATISCHE Halbmesser (die Nabe ueber dem Aufstand, die Rolle
            //    Weg/radR), der freie Reifen steht um dz darueber; das starre Rad (Bohle, Speiche mit Eisen-Band) federt nicht. ──
            kz: 240000, // N/m
            bezug: { b: 0.205, D: 0.621 }, // m
        },
        // ── fahrzeug-medium (rein additive DATEN-Zeile — Praezedenz: reifen) — DAS RAD IM BODEN: die Fahrt ist eine Funktion
        //    des Mediums am Ort. Der Stoff unter dem Rad (der EINE Leser des Leibs, _kontaktStoffAt) traegt seinen Druck-
        //    Einsinken-Satz (Bekker p = (kc/b + kφ)·zⁿ, die Zeile `radBoden` in _defaultMaterials; fester Grund: keiner). Das
        //    starre Rad sinkt z0 = [3W / ((3−n)(kc + b·kφ)·√D)]^(2/(2n+1)) (Bekker 1956, Wong „Theory of Ground Vehicles“ §2.4),
        //    die Kufe als Platte z = (W/(b·l) / (kc/b + kφ))^(1/n); der Boden widersteht mit der Verdichtungs-Arbeit je Meter
        //    Rc = (kc + b·kφ)·(z_nach^(n+1) − z_vor^(n+1)) / (n+1) — auf frischem Boden z_vor = 0, in der Spur die Tiefe, die
        //    die Durchfahrten vor ihm schon gruben. Die Spurrinne waechst mit der Zahl k der Durchfahrten log-artig:
        //    z_k = z1·(1 + rinne·ln k) — Verdichtung ∝ ln der Ueberfahrten (Thünen, literatur.thuenen.de dn070927); rinne 0,283
        //    laesst 10 Durchfahrten 1,65 × der ersten graben (0,65 / ln 10 = 0,2823): die untere Kante des US-Army-Bands „die Rinne waechst unter
        //    Mehrfach-Fahrt um 65 … 548 % ueber die erste“ (die Kurve, die das Band nach oben treibt, faehrt hier nicht mit). ──
        boden: {
            rinne: 0.283,
        },
    };
    // STEER_VIS — intentional dual steer visual (Feel-Entscheid .124). Do NOT merge.
    // compound "hub-yaw" = Host rad.front + rotation.y = base + _rideSteerYaw (.120).
    // instance "entry-yaw" = Foundry HISM leaf matrices; ride uses _archInstanceUpdate only.
    // Like ZONE_PICK .117: naming the Feel, not Fake-zu / not shared-flat mutation.
    const STEER_VIS = {
        compound: "hub-yaw",
        instance: "entry-yaw",
    };
    // G_VIS — die Schwere der Fahrt ist die des Planeten (E5): FAHR.G liest planet-core `PLANET_ERDE.g` (9,81).
    // Bis E5 stand hier „g-9.8“ (Feel-Entscheid .150) — das war eine Rundung, kein Spielgefühl; kein zweiter Wert mehr.
    // schmiede/host GRAVITY_VIS .149 = ARENA.g +9.81 / state.gravity −9.81 — dieselbe Quelle, andere Domäne.
    const G_VIS = {
        fahr: "planet-g",
        note: "FAHR.G = __planetCore.PLANET_ERDE.g",
    };
    // GRIP_VIS — naming Feel + first non-1 recipe (Feel-Entscheid .151).
    // preset:"supersport-0.85" = PRESETS.supersport.fx.grip 0.85 → export gripK 5.1.
    // default:"grip-1.0" = DEFAULT_P.grip 1.0 → export gripK 6 (gt/others).
    // host:"gripK-product" = lenkung.gripK × P.grip from .121.
    // V18.491.152 Byte-Beweis: scripts/diag-grip-byte.cjs (product + Lab maxGrip·grip).
    // Do NOT Fake-merge Lab Reibkreis with Host simplified path.
    const GRIP_VIS = {
        preset: "supersport-0.85",
        default: "grip-1.0",
        host: "gripK-product",
    };

    // ── LACK / PAINT SWATCHES (.230) — Lab Garage Lack-Swatches als DATEN.
    // V18.491.230 Lab Garage Lack-Swatches; seit W5 trägt die Welt sie je Gestalt (`lackIndex`/`lackStoff`, LACK_VIS.host).
    // Die Hex sind sRGB-Absichten (das Farbfeld der Leiste IST der Lack — `farbeLinear`); das vierte Feld ist die
    // LACK-ART (`LACK_ART`: uni pigmentiert · metallic geflockt), Labor und Welt lesen denselben Stoff (`lackStoff`).
    // DAS REALE BAND (material.K1, Re-Mint 23.10.): ein uni-Lack ist ein Dielektrikum — seine Albedo liegt in sRGB 30–240
    // (Frostbite, Lagarde & de Rousiers 2014; linear 0,0123–0,871). Tiefschwarz 0x111319 las 0,006 (Tafel lack, beide Seiten),
    // 0x22252c liest 0,0185 und bleibt das tiefe Blau-Schwarz.
    const LACK_GESETZ = [
        ["Clay", 0x8d9499, 1, "uni"],
        ["Signalrot", 0xc4181b, 0, "uni"],
        ["Racing-Grün", 0x1d4a30, 0, "uni"],
        ["Silber", 0xb6babf, 0, "metallic"],
        ["Tiefschwarz", 0x22252c, 0, "uni"],
        ["Azurblau", 0x1c5190, 0, "metallic"],
        ["Solargelb", 0xe2b21e, 0, "uni"],
        ["Kupfer-Orange", 0xc8641a, 0, "metallic"],
        ["Perlweiss", 0xe8eaee, 0, "uni"],
    ];

    // LACK_VIS — intentional Lab paint swatches (Feel-Entscheid .230).
    // lab:"swatches-9" = LACK_GESETZ 9 [name, hex, clayFlag, art]; host:"gestalt-8" = der Same der Gestalt wählt reihum
    // einen der 8 Lacke (Clay bleibt die Anatomie-Ansicht des Labors).
    const LACK_VIS = { lab: "swatches-9", host: "gestalt-8" };
    // DIE GESTALTEN JE FAHRZEUG (S3 08.10., Studio-Vertrag B2c): die Geometrie ist seed-invariant, der Same wählt nur den
    // Lack (`lackIndex`, reihum über die Lacke ohne Clay) — EINE Gestalt je Lack. Bis dahin zählte jedes Fahrzeug 16:
    // Same 9..16 trugen den Lack von 1..8, byte-gleiche Zwillinge als eigene Leaves (die Gestalten-Wand in
    // gate:asset-contract baut jede Gestalt 1..V). Eine weitere Seed-Achse zu schaffen ist ein Re-Mint-Akt.
    const GESTALTEN_JE_REZEPT = LACK_GESETZ.length - 1;

    // V18.491.265 Lab Garage caliper status colors; Host none (PRUEF_VIS).
    // ≠ LACK_GESETZ — do not Fake-merge.
    const PRUEF_GESETZ = { pass: 0x4ec98a, warn: 0xe8b54a, fail: 0xe0664a };
    const PRUEF_VIS = { lab: "cal-3", host: "none" };

    // ── Rad-Bewegungshuellkurve: GEMESSEN aus der LIVE-Fahrphysik (gleiche Klammern/Federn wie updateVehicle), keine 1-g-Schaetzung ──
    //    vert  = Nicktauchen am Achs-x (aMax + Feder-Ueberschwingen ζ) + Squat(Heave)  → vertikaler Freigang Bogenscheitel↔Reifen
    //    inb   = inboard-Reichweite des (gelenkten) Reifens ab Radmitte · roll = Wank-Spitze  → Tiefe der inneren Radhausschale
    function wheelClearance(P, axleX, front) {
        const cgH = cgHeightOf(P),
            L = P.radstand,
            W = P.spur,
            k = P.springRate || 95,
            c = P.damping || 12,
            R = P.radR,
            hw = 0.11;
        const steer = typeof FAHR !== "undefined" ? FAHR.maxSteer : 0.52; // voller Lenkeinschlag (Worst Case: Schritttempo, sf≈1)
        const OS = (kk, cc) => {
            const z = cc / (2 * Math.sqrt(kk));
            return 1 + (z < 1 ? Math.exp((-z * Math.PI) / Math.sqrt(1 - z * z)) : 0);
        }; // Ueberschwing-Faktor aus ζ=c/2√k
        const pitch = ((A_PITCH_MAX * (cgH / L) * FAHR.pitchGain) / k) * OS(k, c); // Nickwinkel-Spitze [rad]
        const roll = ((A_LAT_MAX * (cgH / W) * FAHR.rollGain) / k) * OS(k, c); // Wankwinkel-Spitze [rad]
        const heave =
            ((A_PITCH_MAX * FAHR.heaveA + 12 * FAHR.heaveV) / (k * FAHR.heaveKMul)) *
            OS(k * FAHR.heaveKMul, c * FAHR.heaveCMul); // Squat-Spitze [m] (v≈12 m/s)
        const vert = Math.abs(axleX) * Math.sin(pitch) + heave; // vertikale Annaeherung Reifen→Bogenscheitel
        const inb = (front ? R * Math.sin(steer) : 0) + hw * Math.cos(front ? steer : 0); // inboard-Rand des gelenkten Reifens ab Radmitte
        return { pitch, roll, heave, vert, inb, gap: Math.min(0.3, Math.max(0.045, vert + 0.025)) }; // +25 mm Reserve, gedeckelt
    }
    // DAS ANTRIEBS-GESETZ (w11-fahrzeug, 04.11. — vorher EIN Schub F0 für jeden Wagen jeder Zeit, vmax nur aus der Stirnfläche:
    // der Schlitten fuhr 79 km/h, der GT 54, alle zwischen 40 und 80). Jetzt folgt das Tempo der Technik seiner Zeit:
    //   Masse      = Volumen (Länge · Spur · Dach, m³ — die Größe, auf die Izz und die Wirts-Masse geeicht sind) × FAHR.masseDichte
    //   Luft       = ½ ρ · cw · Spur · Dach / Masse (cw der Gattung; vor heute und in der Zukunft der Zeit — der offene Karren 1,1)
    //   Reibung    = cr · g (die Kufe gleitet mit 0,2, das Vollrad rollt mit 0,06, der Gummi mit 0,013)
    //   Leistung   = das Zugtier (Zahl × Watt, Zugkraft am Stand, gedeckelt bei seiner Gangart) oder der Motor (kW/t der Gattung ×
    //                der Stufe, Wirkungsgrad η, die volle Leistung ab vKnick, darunter das Moment: a = min(aEngine, aLeist / v);
    //                das Moment im ersten Gang trägt mindestens die Steigfähigkeit: aEngine ≥ g · (sin θ + cr · cos θ))
    //   vmax       = das Gleichgewicht aLeist / v = Reibung + Luft · v² (das Zugtier höchstens in seiner Gangart).
    // Ohne Gas zieht der Motor (Schleppmoment) bzw. hält das Gespann (`schlepp`); das Ausrollen von heute bleibt FAHR.rollDecel.
    // DER MOTOR IST EIN TEIL DES REZEPTS (mensch-zahlen, rein additiv): `P.leistung` kW/t nennt den Motor der Gattung an der Form
    // IHRES Rezepts — seine Leistung [W] = kW/t × Masse der Rezept-Form `Pm` (dieselbe Zeit). Ein Stempel, der die Form schwerer
    // baut, baut keinen größeren Motor ein: die Leistung je Masse fällt um Rezept-Masse ÷ Masse (`motor`), wie beim Gespann, dessen
    // Kraft schon durch die Masse der Form teilt. Vorher zog jede Form gleich: Masse × 1,896, Tempo nach 6 s Vollgas × 1,0009.
    // Ohne `Pm` ist die Form ihr eigenes Rezept (das Buch je Gattung, das Teile-Werk): `motor` exakt 1, byte-alt.
    function carPhys(P, Pm) {
        const A = FAHR.antrieb,
            E = epocheStufe(P),
            Z = gespannAntrieb(P, E) || (E && E.antrieb) || muskel(P.antrieb) || {};
        // der Umriss trägt die Masse; die offene Ladefläche (Pickup, heute) ist über ihrem Boden leer — dort fällt ihr Raum heraus
        const raum = (Q) => {
            const v = (Q.radstand + Q.ueberhangV + Q.ueberhangH) * Q.spur * Q.dach;
            if (!Q.ladeflaeche || Q.topo) return v;
            const D = derive(Q);
            return v - Math.max(0, D.backX - D.tailX) * Q.spur * Math.max(0, Q.dach - zahlOder(Q.ladeBoden, Q.guertel));
        };
        const mass = raum(P),
            motor = Pm ? raum(Pm) / mass : 1,
            teile = P.masseKg > 0 ? null : teilKg(P), // die Masse aus den Teilen (`teilKg`: der Wagen der Zeit, das Boot)
            kg = P.masseKg > 0 ? P.masseKg : teile != null ? teile : mass * FAHR.masseDichte, // `masseKg`: die Masse aus der Quelle (die Knoten der GT-Linie); sonst die Teile, sonst der Umriss
            cw = Z.cw != null ? Z.cw : P.cw,
            reibung = (Z.reibung != null ? Z.reibung : A.reibung) * FAHR.G,
            dragK = (0.5 * A.rho * cw * P.spur * P.dach) / kg;
        let aEngine, aLeist, vGang, schlepp;
        if (Z.zug) {
            aEngine = (Z.zug.tiere * Z.zug.kraftN) / kg;
            aLeist = (Z.zug.tiere * Z.zug.leistungW) / kg;
            vGang = Z.zug.vGang;
            schlepp = A.zugHalt;
        } else {
            aLeist = P.leistung * (Z.leistung != null ? Z.leistung : 1) * A.eta * motor; // kW/t = W/kg
            const th = Math.atan(A.steig);
            aEngine = Math.max(aLeist / A.vKnick, FAHR.G * Math.sin(th) + reibung * Math.cos(th));
            vGang = Infinity;
            schlepp = Math.max(0, FAHR.rollDecel - reibung);
        }
        // das Gleichgewicht min(aEngine, aLeist / v) = Reibung + Luft · v² (fallend in v: Bisektion)
        const ueber = (v) => Math.min(aEngine, aLeist / v) - reibung - dragK * v * v;
        let lo = 0.01,
            hi = 200;
        for (let k = 0; k < 60; k++) {
            const mi = (lo + hi) / 2;
            if (ueber(mi) > 0) lo = mi;
            else hi = mi;
        }
        return { aEngine, dragK, vmax: Math.min(vGang, lo), mass, kg, aLeist, reibung, schlepp, ...(Z.zug ? { muskel: true } : null), ...(teile != null ? { teile: true } : null) };
    }
    // ── N6.1 (Nervensystem Phase δ, Wörterbuch v1 `drive`) — DIE EINE FAHR-FORMEL ALS EXPORT:
    // exportDrive(P) leitet die Host-Fahr-Skalare aus DENSELBEN Gesetzen ab, die die Probefahrt
    // faehrt — carPhys (Masse/Antrieb/Widerstand AUS DER FORM, oben) + FAHR (Roll-Widerstand) +
    // Federrate. KEIN zweiter Wahrheits-Satz (M1/M9): ein Schoepfer-Edit an carPhys/FAHR aendert
    // Probefahrt UND Welt-Fahrgefuehl zugleich. Die Ableitung (die Lab-Wahrheit, dokumentiert):
    //   topSpeedMul   — vmax des Rezepts am GT-EICH-ANKER: carPhys ist auf den GT geeicht
    //                   (vmax≈16, s. o.), und der GT faehrt am emergenten Vier-Rad-Cap des
    //                   Hosts (1 + 0.6) → VMAX_REF = 16/1.6 = 10 [m/s je Mul-Einheit].
    //   kAcc   [1/s]  — die linearisierte Laengs-Zeitkonstante des Antriebs: aEngine/vmax
    //                   (der exp-Host beschleunigt bei v=0 damit exakt mit aEngine-Aequivalent).
    //   kBrake [1/s]  — die linearisierte ROLL-AUS-Konstante bei vmax (der Host-kBrake wirkt
    //                   ohne Eingabe = Ausrollen): Luftwiderstand (dragK·vmax² == aEngine am
    //                   Gleichgewicht) + Rollwiderstand → (aEngine + FAHR.rollDecel)/vmax.
    //   mass/vmax     — die Lab-Groessen als DATEN (must-ignore-Reisende; der Host-`mass`
    //                   bleibt sein _compoundSizeFactor — andere Einheit, bewusst NICHT geführt).
    //   spring {k,c}  — Federrate/Daempfung als benannter N6.5-Anschluss (das Host-Verb
    //                   Nick/Wank ist NICHT gebaut — M4: erst wenn das Verb erweitert wird).
    //   floats FEHLT BEWUSST: Schwimmen entscheidet die SUBSTANZ des Werks im Host (W-F
    //                   V18.175, volumen-gewichtete Dichte) — das Lab kennt kein Wasser.
    // REIN + THREE-frei (validator-vm-fest); ein PARTIELLER Regler-Vektor (z. B. pre.s+pre.fx
    // der Presets) mergt ueber DIESELBE Basis wie buildInstance (DEFAULT_P + BASE_P) — die
    // eine Merge-Ordnung, kein Duplikat.
    // `rezeptId` (mensch-zahlen, rein additiv): die Gattung, deren Motor der Wagen trägt — Pin ist dann ihr Rezept mit Stempel
    // (s + fx + ov, roh: mit `epoche`, wie der Bau mergt), der Kern formt ihr Rezept in derselben Zeit und reicht es carPhys
    // (`Pm`). Ein unbekanntes Rezept bricht laut; ohne `rezeptId` ist Pin sein eigenes Rezept.
    // DER SITZ DER GATTUNG (fahrzeug-gattung): wo der Fahrer sitzt, sagt das Gesetz seiner Gattung — im Boot die Ruderducht
    // (`bootLinien`: die Ducht der Mitte, ihre Oberkante, auf der Mittellinie), im Leiterwagen das Sitzbrett (`karrenMass`); jede
    // andere Gattung trägt den vorderen seatRow-Anker des Motorwagens (null). Leser: `exportDrive.sitz` (der Wirt setzt den Reiter).
    function gattungSitz(P) {
        if (P.topo === "boot") {
            const B = bootLinien(P);
            return { x: B.xs(B.uR), y: B.ys(B.uR) - 0.1, z: 0 };
        }
        if (P.topo === "karren") {
            const K = karrenMass(hardpoints(P), P);
            return { x: K.xSitz, y: K.ySitz, z: 0 };
        }
        return null;
    }
    // DER MOTOR DER GATTUNG — SEINE FORM (Besitzer: omen-klang-2; Wort des Schöpfers 5.12.: „aus Form folgt Funktion"). Der Klang
    // (klang-core `fahrtMotorLernen`, `fahrtMotorBau`, Prozessor klang-motor.worklet.js) leitet ALLES daraus ab: die Zündabstände
    // je Bank aus Zündfolge und Bank jedes Zylinders, die Ankunft jedes Stoßes am Sammler aus seinem Krümmer, die Stoß-Stärke aus
    // dem Hubraum je Zylinder, die Rohr-Resonanzen aus den Längen, die Ecke des Schalldämpfers aus Topf und Rohr. Keine Klang-Pegel
    // hier. Felder: bauart (reihe/v/boxer), bankwinkel (°), kurbel (reihe/flach/quer/boxer — alle hier zünden gleichmäßig: der
    // Zündabstand ist 720°/zylinder), zuendfolge (Zylinder-Nummern), bank (je Zylinder-Nummer 0/1, die Zählung des Herstellers),
    // bohrungMm, hubMm, leerlaufUpm, nennUpm (Leistungs-Spitze: dort fährt der erste Gang vKnick, der letzte vmax — klang
    // `fahrtAntrieb`), begrenzerUpm, gaenge (die Vorwärts-Gänge des Getriebes), diesel,
    // aufladung, schubAbschaltung (false: im Schub fließt weiter Kraftstoff — ohne Angabe schneidet die Einspritzung ihn ab), und
    // die ABGASANLAGE: kruemmerM je Zylinder-Nummer (Port → Sammler), sammlerM (Sammler → Zusammenführung bzw. Topf),
    // rohrM (Topf → Mündung, je Strang), rohrDmm, topfL (Volumen der Schalldämpfer je Strang), anlage ("einzel": die Bänke laufen
    // vor dem Topf zusammen; "doppel": je Bank ein Strang bis zur Mündung), muendungAbstandM (Abstand der Mündungen quer), ansaugM.
    // ANGABE = Herstellerdaten / öffentliche Datenblätter (Quelle in der Zeile); GEWÄHLT = aus der Bauart begründet (Krümmer, Rohre,
    // Töpfe: Größenordnung der Klasse — kein Hersteller nennt sie).
    // prettier-ignore
    const MOTOR_BAU = {
        // DER GT VON HEUTE (die GT-Linie, Koordinator 5.12.): Chevrolet LT2 der Corvette C8 Stingray — 6,2-l-V8 ohne Aufladung,
        // Stößelstangen wie der 427, 90°-V mit Kreuzebenen-Kurbel, Bohrung 103,25 × Hub 92,0 mm, 369 kW bei 6 450/min (ANGABE,
        // Wikipedia „Chevrolet Corvette (C8)“; Bohrung/Hub Ward's „C8 Corvette's Small But Mighty LT2“), Begrenzer 6 600, Zündfolge
        // 1-8-7-2-6-5-4-3 (ANGABE, Chevrolet-Datenblatt 2020 bei corvettestory), die Bänke nach GM: ungerade links, gerade rechts;
        // acht Gänge (Tremec-Doppelkupplung, ANGABE). Die Krümmer kurz und gleich (GEWÄHLT 0,45 m), je Bank ein Strang (doppel) in
        // Sport-Töpfe mit Klappe. Vorher stand hier der Boxer-Sechs des Porsche 992 (das Rezept trug den 992).
        gt: { name: "v8lt2", bauart: "v", bankwinkel: 90, kurbel: "quer", zylinder: 8, zuendfolge: [1, 8, 7, 2, 6, 5, 4, 3], bank: [0, 1, 0, 1, 0, 1, 0, 1],
              bohrungMm: 103.25, hubMm: 92, leerlaufUpm: 700, nennUpm: 6450, begrenzerUpm: 6600, gaenge: 8, getriebe: "dk", momentUpm: 5150,
              uebersetzung: [2.91, 1.76, 1.22, 0.88, 0.65, 0.51, 0.4, 0.33], achse: 5.18,
              kruemmerM: [0.45, 0.45, 0.45, 0.45, 0.45, 0.45, 0.45, 0.45], sammlerM: 0.4, rohrM: 1.3, rohrDmm: 70, topfL: 14, anlage: "doppel", muendungAbstandM: 0.9, ansaugM: 0.3 },
        // Mittelmotor-V8 mit flacher Kurbel: Ferrari F136 F (458 Italia) 4 497 cm³, Bohrung 94 × Hub 81 mm, Nenn 9 000 (ANGABE,
        // Wikipedia „Ferrari F136 engine"; Begrenzer 9 000, ANGABE Ferrari 458 Italia), sieben Gänge (Doppelkupplung, ANGABE), flache Kurbel 180°, 90°-V; Zündfolge
        // 1-5-3-7-4-8-2-6 mit Bank 1–4 / 5–8 (GEWÄHLT aus der Kurbel: die flache Kurbel zündet die Bänke im Wechsel). Gleich lange
        // 4-2-1-Fächer je Bank (GEWÄHLT 0,45 m), je Bank ein Strang (doppel), offene Sport-Töpfe
        supersport: { name: "v8flach", bauart: "v", bankwinkel: 90, kurbel: "flach", zylinder: 8, zuendfolge: [1, 5, 3, 7, 4, 8, 2, 6], bank: [0, 0, 0, 0, 1, 1, 1, 1],
              bohrungMm: 94, hubMm: 81, leerlaufUpm: 1000, nennUpm: 9000, begrenzerUpm: 9000, gaenge: 7, getriebe: "dk", momentUpm: 6000,
              uebersetzung: [3.08, 2.19, 1.63, 1.29, 1.03, 0.84, 0.69], achse: 5.14,
              kruemmerM: [0.45, 0.45, 0.45, 0.45, 0.45, 0.45, 0.45, 0.45], sammlerM: 0.35, rohrM: 1.0, rohrDmm: 63, topfL: 12, anlage: "doppel", muendungAbstandM: 0.9, ansaugM: 0.22 },
        // W222 S 500 (Mercedes M278 DE 46 LA, V8 biturbo): 4 663 cm³, Bohrung 92,9 × Hub 86 mm, Zündfolge 1-5-4-2-6-3-7-8 (ANGABE,
        // Wikipedia „Mercedes-Benz M278", motorreviewer M278), Querebene, 90°-V, Bank 1–4 / 5–8; Nenn 5 250–5 500. Je Bank ein Turbo am
        // Guss-Krümmer (GEWÄHLT, ungleich: 0,22–0,40 m), zwei Stränge bis zu den Mündungen links und rechts (doppel), große Töpfe;
        // 7G-TRONIC PLUS, sieben Gänge (ANGABE, Mercedes-Benz W222 bis 2015)
        limousine: { name: "v8quer", bauart: "v", bankwinkel: 90, kurbel: "quer", zylinder: 8, zuendfolge: [1, 5, 4, 2, 6, 3, 7, 8], bank: [0, 0, 0, 0, 1, 1, 1, 1],
              bohrungMm: 92.9, hubMm: 86, leerlaufUpm: 650, nennUpm: 5250, begrenzerUpm: 6300, gaenge: 7, getriebe: "wandler", aufladung: "turbo",
              lader: { druckBar: 0.9, momentNm: 700, abUpm: 1800, bisUpm: 3500, zahl: 2 }, uebersetzung: [4.377, 2.859, 1.921, 1.368, 1, 0.82, 0.728], achse: 2.65,
              kruemmerM: [0.22, 0.3, 0.36, 0.4, 0.4, 0.36, 0.3, 0.22], sammlerM: 0.6, rohrM: 3.4, rohrDmm: 65, topfL: 30, anlage: "doppel", muendungAbstandM: 1.3, ansaugM: 0.4 },
        // Golf 8 1.5 TSI (VW EA211 evo): 1 498 cm³, Bohrung 74,5 × Hub 85,9 mm, Zündfolge 1-3-4-2 (ANGABE, Wikipedia „VW EA211"),
        // Turbo, ein Strang; Nenn 5 000–6 000; sechs Gänge (Schaltgetriebe, ANGABE VW)
        kompakt_fwd: { name: "r4", bauart: "reihe", bankwinkel: 0, kurbel: "reihe", zylinder: 4, zuendfolge: [1, 3, 4, 2], bank: [0, 0, 0, 0],
              bohrungMm: 74.5, hubMm: 85.9, leerlaufUpm: 850, nennUpm: 5000, begrenzerUpm: 6500, gaenge: 6, aufladung: "turbo",
              lader: { druckBar: 1.3, momentNm: 250, abUpm: 1500, bisUpm: 3500, zahl: 1 },
              kruemmerM: [0.24, 0.2, 0.2, 0.24], sammlerM: 0.4, rohrM: 3.0, rohrDmm: 50, topfL: 14, anlage: "einzel", muendungAbstandM: 0, ansaugM: 0.35 },
        // L460 P400 (JLR Ingenium AJ300, Reihen-Sechs 3,0 l): 2 996 cm³, Bohrung 83 × Hub 92,29 mm, Zündfolge 1-5-3-6-2-4 (ANGABE,
        // Wikipedia „Jaguar Land Rover Ingenium engine"; die Folge jedes Reihen-Sechsers), Twin-Scroll-Turbo: zwei Sammler zu je drei
        // (1–3, 4–6), ein Strang; ZF-Automatik mit acht Gängen (ANGABE, Range Rover L460)
        suv: { name: "r6", bauart: "reihe", bankwinkel: 0, kurbel: "reihe", zylinder: 6, zuendfolge: [1, 5, 3, 6, 2, 4], bank: [0, 0, 0, 1, 1, 1],
              bohrungMm: 83, hubMm: 92.29, leerlaufUpm: 700, nennUpm: 5500, begrenzerUpm: 6500, gaenge: 8, getriebe: "wandler", aufladung: "turbo",
              lader: { druckBar: 1.6, momentNm: 550, abUpm: 2000, bisUpm: 5000, zahl: 1, elektroS: 0.5 }, uebersetzung: [5.5, 3.52, 2.2, 1.72, 1.317, 1, 0.823, 0.64], achse: 3.55,
              kruemmerM: [0.3, 0.26, 0.22, 0.22, 0.26, 0.3], sammlerM: 0.5, rohrM: 3.6, rohrDmm: 60, topfL: 28, anlage: "einzel", muendungAbstandM: 0, ansaugM: 0.38 },
        // Vivaro 2.0 Diesel (PSA/Stellantis DW10, 2,0 BlueHDi): 1 997 cm³, Bohrung 85 × Hub 88 mm, Zündfolge 1-3-4-2 (ANGABE, Wikipedia
        // „PSA DW engine"), Diesel mit Turbo; Nenn 3 750, Begrenzer ≈ 4 500
        transporter: { name: "r4diesel", bauart: "reihe", bankwinkel: 0, kurbel: "reihe", zylinder: 4, zuendfolge: [1, 3, 4, 2], bank: [0, 0, 0, 0],
              bohrungMm: 85, hubMm: 88, leerlaufUpm: 800, nennUpm: 4000, begrenzerUpm: 4500, gaenge: 6, diesel: true, aufladung: "turbo",
              lader: { druckBar: 1.5, momentNm: 370, abUpm: 2000, bisUpm: 2000, zahl: 1 },
              kruemmerM: [0.2, 0.17, 0.17, 0.2], sammlerM: 0.4, rohrM: 3.8, rohrDmm: 55, topfL: 16, anlage: "einzel", muendungAbstandM: 0, ansaugM: 0.45 },
        // F-150 5.0 Ti-VCT V8 („Coyote“, 4. Generation): 5 038 cm³, Bohrung 3,66 × Hub 3,65 in (93,0 × 92,7 mm), saugend, 90°-V, 400 hp
        // bei 6 000/min, 410 lb-ft bei 4 250/min, 10-Gang-Automatik (ANGABE, Ford „2024 F-150 Technical Specifications"); Zündfolge
        // 1-5-4-8-6-3-7-2 mit Bank 1–4 / 5–8 (ANGABE, Ford Performance „Coyote Technical Reference"), Querebenen-Kurbel. Begrenzer
        // 6 500 (GEWÄHLT, über der Nenn-Drehzahl), Leerlauf 600 (GEWÄHLT). Guss-Krümmer je Bank (GEWÄHLT, wenig ungleich 0,36–0,42 m:
        // bei 0,28–0,46 m und 0,7 m Sammler trug ab 4 600/min die 1. und 1,5. Ordnung mehr als die Zündung — das Grollen verschluckte
        // den Motor, gate:klang-zensus Kö), beide Bänke im Y-Rohr vor EINEM Topf unter dem Kasten, ein langer Strang zur Mündung hinter
        // dem Hinterrad (anlage einzel, Rohr 3 in)
        pickup: { name: "v8coyote", bauart: "v", bankwinkel: 90, kurbel: "quer", zylinder: 8, zuendfolge: [1, 5, 4, 8, 6, 3, 7, 2], bank: [0, 0, 0, 0, 1, 1, 1, 1],
              bohrungMm: 93, hubMm: 92.7, leerlaufUpm: 600, nennUpm: 6000, begrenzerUpm: 6500, gaenge: 10, getriebe: "wandler", momentUpm: 4250,
              uebersetzung: [4.696, 2.985, 2.146, 1.769, 1.52, 1.275, 1, 0.854, 0.689, 0.636], achse: 3.31,
              kruemmerM: [0.36, 0.38, 0.4, 0.42, 0.42, 0.4, 0.38, 0.36], sammlerM: 0.5, rohrM: 3.2, rohrDmm: 76, topfL: 32, anlage: "einzel", muendungAbstandM: 0, ansaugM: 0.5 },
    };
    // der frühe Motorwagen (um 1900): ein stehender Zweizylinder, die Kurbel mit beiden Zapfen gleich (360°: gleiche Abstände), 1,5 l
    // (GEWÄHLT, die Größe der Daimler-Phoenix-Zeit: Bohrung 90 × Hub 120 mm), 300–1 400/min, zwei Gänge, ein kurzes offenes Rohr mit
    // kleinem Topf — das Tuckern der Zeit, gleich welche Gattung (die Zeit baut ihren eigenen Körper, `bauMotorwagen`)
    // prettier-ignore
    const MOTOR_FRUEH = { name: "zwei1900", bauart: "reihe", bankwinkel: 0, kurbel: "reihe", zylinder: 2, zuendfolge: [1, 2], bank: [0, 0],
        bohrungMm: 90, hubMm: 120, leerlaufUpm: 320, nennUpm: 1200, begrenzerUpm: 1400, gaenge: 2,
        kruemmerM: [0.3, 0.3], sammlerM: 0.2, rohrM: 0.6, rohrDmm: 40, topfL: 4, anlage: "einzel", muendungAbstandM: 0, ansaugM: 0.25,
        schubAbschaltung: false }; // der Vergaser gibt im Schub weiter Gemisch (die Abschaltung kam mit der Einspritzung): er knallt
    // DIE MOTOREN DER GT-LINIE (Schöpfer 5.12.): 1966 der 427 der FE-Familie im GT40 Mk II — 6 997 cm³ (Wikipedia „Ford GT40“),
    // Bohrung 4,232 in = 107,49 × Hub 3,785 in = 96,14 mm (Wikipedia „Ford FE engine“), 90°-V mit Kreuzebenen-Kurbel (die Kurbel
    // jedes V8 der Familie), Zündfolge 1-5-4-2-6-3-7-8 (die Folge der FE-Familie, Wikipedia „Ford FE engine“ beim 361), Bank 1–4 /
    // 5–8, vier Gänge (Kar-Kraft, Wikipedia „Ford GT40“), ohne Aufladung. Nenn 6 200, Begrenzer 6 500 (GEWÄHLT: Ford nannte keine
    // Zahl). Die Krümmer lang und gleich (GEWÄHLT 0,9 m, die Rohre des Renners), je Bank ein Strang (doppel) in fast offene Töpfe.
    // 2005 der 5,4-l-Modular mit Kompressor — Bohrung 90,2 × Hub 105,8 mm, Zündfolge 1-3-7-2-6-5-4-8 (Wikipedia „Ford Modular
    // engine“), 550 hp bei 6 500/min (ANGABE), sechs Gänge (Ricardo, Wikipedia „Ford GT“)
    // prettier-ignore
    const MOTOR_427 = { name: "v8fe427", bauart: "v", bankwinkel: 90, kurbel: "quer", zylinder: 8, zuendfolge: [1, 5, 4, 2, 6, 3, 7, 8], bank: [0, 0, 0, 0, 1, 1, 1, 1],
        bohrungMm: 107.49, hubMm: 96.14, leerlaufUpm: 900, nennUpm: 6200, begrenzerUpm: 6500, gaenge: 4, uebersetzung: [2.22, 1.43, 1.19, 1], momentUpm: 3400,
        kruemmerM: [0.9, 0.9, 0.9, 0.9, 0.9, 0.9, 0.9, 0.9], sammlerM: 0.3, rohrM: 0.8, rohrDmm: 76, topfL: 3, anlage: "doppel", muendungAbstandM: 0.7, ansaugM: 0.2,
        schubAbschaltung: false }; // die Vergaser (Holley) geben im Schub weiter Gemisch
    // prettier-ignore
    const MOTOR_MODULAR = { name: "v8mod54", bauart: "v", bankwinkel: 90, kurbel: "quer", zylinder: 8, zuendfolge: [1, 3, 7, 2, 6, 5, 4, 8], bank: [0, 0, 0, 0, 1, 1, 1, 1],
        bohrungMm: 90.2, hubMm: 105.8, leerlaufUpm: 850, nennUpm: 6500, begrenzerUpm: 6800, gaenge: 6, uebersetzung: [2.61, 1.71, 1.23, 0.94, 0.77, 0.63], achse: 3.36, momentUpm: 4500, aufladung: "kompressor",
        kruemmerM: [0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5], sammlerM: 0.4, rohrM: 1.4, rohrDmm: 70, topfL: 12, anlage: "doppel", muendungAbstandM: 0.9, ansaugM: 0.3 };
    // DIE MOTOREN DER PONTONFORM 1949 (Koordinator 5.12.: „ein Motor von 2020 im Jahr 1949 ist ein Fehler“) — je Ahn der Motor
    // seines Vorbilds; die Zündfolge jedes Reihen-Sechsers 1-5-3-6-2-4, die Krümmer und Rohre GEWÄHLT (Größenordnung der Zeit),
    // Vergaser: im Schub fließt weiter Gemisch (`schubAbschaltung: false`).
    //   renner: Jaguar XK120 (1948) — XK-Reihensechser 3 442 cm³, Bohrung 83 × Hub 106 mm, 160 bhp = 119 kW bei 5 000/min, vier
    //           Gänge (Wikipedia „Jaguar XK120“, nach The Motor 1949), zwei Krümmer zu je drei, ein Strang
    //   Grund:  Opel Kapitän 1948 — Reihensechser 2 473 cm³, Bohrung 80 × Hub 82 mm, 55 PS = 40 kW bei 3 500/min, drei Gänge
    //           (Wikipedia „Opel Kapitän“)
    //   klein, liefer: VW Käfer 1100 / Transporter T1 — Boxer-Vier 1 131 cm³, 25 PS = 18 kW bei 3 300/min (Volkswagen Newsroom,
    //           Steckbrief Käfer 1100), Hub 64 mm, die Bohrung 75 mm aus Hubraum und Hub gerechnet, Zündfolge 1-4-3-2, Zylinder 1–2 /
    //           3–4 je Seite, vier Gänge
    // DER MOTOR DES FORD GT 2017 (Supersport-Knoten): 3,5-l-EcoBoost-V6 mit zwei Turbos, 3 497 cm³, Bohrung 92,51 × Hub 86,7 mm,
    // 482 kW bei 6 250/min, 745 Nm bei 5 900/min, Getrag 7DCL750: 3,397 / 2,186 / 1,626 / 1,285 / 1,029 / 0,839 / 0,634, Achse
    // 3,667 (Ford-Datenblatt 05/2017, Pressemappe 25.01.2017). 60°-V; Zündfolge 1-4-2-5-3-6 und Bank 1–3 / 4–6 der Cyclone-Familie,
    // auf der der EcoBoost-V6 steht (GEWÄHLT: das Datenblatt nennt sie nicht); Leerlauf, Begrenzer und Abgasanlage GEWÄHLT
    // prettier-ignore
    const MOTOR_ECOBOOST35 = { name: "v6ecoboost", bauart: "v", bankwinkel: 60, kurbel: "quer", zylinder: 6, zuendfolge: [1, 4, 2, 5, 3, 6], bank: [0, 0, 0, 1, 1, 1],
        bohrungMm: 92.51, hubMm: 86.7, leerlaufUpm: 750, nennUpm: 6250, begrenzerUpm: 7000, gaenge: 7, getriebe: "dk", aufladung: "turbo",
        lader: { druckBar: 1.7, momentNm: 745, bisUpm: 5900, zahl: 2 }, uebersetzung: [3.397, 2.186, 1.626, 1.285, 1.029, 0.839, 0.634], achse: 3.667,
        kruemmerM: [0.4, 0.4, 0.4, 0.4, 0.4, 0.4], sammlerM: 0.35, rohrM: 1.1, rohrDmm: 70, topfL: 10, anlage: "doppel", muendungAbstandM: 0.3, ansaugM: 0.3 };
    // prettier-ignore
    const MOTOR_XK120 = { name: "r6xk", bauart: "reihe", bankwinkel: 0, kurbel: "reihe", zylinder: 6, zuendfolge: [1, 5, 3, 6, 2, 4], bank: [0, 0, 0, 1, 1, 1],
        bohrungMm: 83, hubMm: 106, leerlaufUpm: 600, nennUpm: 5000, begrenzerUpm: 6000, gaenge: 4, uebersetzung: [3.375, 1.982, 1.367, 1], achse: 3.64,
        kruemmerM: [0.35, 0.3, 0.25, 0.25, 0.3, 0.35], sammlerM: 0.5, rohrM: 2.6, rohrDmm: 50, topfL: 10, anlage: "einzel", muendungAbstandM: 0, ansaugM: 0.3,
        schubAbschaltung: false };
    // prettier-ignore
    const MOTOR_KAPITAEN = { name: "r6kapitaen", bauart: "reihe", bankwinkel: 0, kurbel: "reihe", zylinder: 6, zuendfolge: [1, 5, 3, 6, 2, 4], bank: [0, 0, 0, 1, 1, 1],
        bohrungMm: 80, hubMm: 82, leerlaufUpm: 450, nennUpm: 3500, begrenzerUpm: 4000, gaenge: 3, momentUpm: 1700,
        kruemmerM: [0.4, 0.32, 0.25, 0.25, 0.32, 0.4], sammlerM: 0.5, rohrM: 3.2, rohrDmm: 45, topfL: 10, anlage: "einzel", muendungAbstandM: 0, ansaugM: 0.35,
        schubAbschaltung: false };
    // prettier-ignore
    const MOTOR_KAEFER = { name: "boxer4kaefer", bauart: "boxer", bankwinkel: 180, kurbel: "boxer", zylinder: 4, zuendfolge: [1, 4, 3, 2], bank: [0, 0, 1, 1],
        bohrungMm: 75, hubMm: 64, leerlaufUpm: 800, nennUpm: 3300, begrenzerUpm: 3700, gaenge: 4, momentUpm: 2000, uebersetzung: [3.6, 2.07, 1.25, 0.8],
        kruemmerM: [0.5, 0.5, 0.5, 0.5], sammlerM: 0.2, rohrM: 0.3, rohrDmm: 35, topfL: 6, anlage: "einzel", muendungAbstandM: 0, ansaugM: 0.45,
        schubAbschaltung: false };
    // die Fahrwerte des XK120 (`fahrDerZeit`): 119 kW (ANGABE) auf 1 220 kg (Leergewicht, Goodwood „Jaguar XK120 buyer's guide“)
    // = 97,5 kW/t; Spitze 200,5 km/h und 0–60 mph 10,0 s (The Motor, November 1949, nach Wikipedia); cw GEWÄHLT (offener Zweisitzer
    // mit Verdeck, keine Angabe), Last vorn/hinten GEWÄHLT 50/50 (Frontmotor), das Gas hinten, die Diagonal-Reifen 6.00-16 der Zeit
    // haften schwächer (`grip` GEWÄHLT)
    const FAHR_XK120 = { masseKg: 1220, leistung: 97.5, cw: 0.53, lastHinten: 0.5, grip: 0.8, antriebAchse: "hinten" };
    // die Fahrwerte des Käfers (Ahn klein der Pontonform): 18 kW (ANGABE, VW Newsroom) auf 775 kg (Leergewicht Typ 11, auto motor
    // und sport „Brezelkäfer Typ 11“) = 23,2 kW/t; Spitze 105 km/h, 0–100 km/h 50 s, Gänge 3,60 / 2,07 / 1,25 / 0,80 (Wikipedia „VW
    // Käfer“, VW-Betriebsanleitung 1950); cw GEWÄHLT 0,42 (die Stirn der Form, Spur × Dach 2,0 m², ist größer als die des runden
    // Käfers: mit cw 0,48 lief er 100 statt 105 km/h), Last hinten GEWÄHLT 0,6 (Heckmotor), das
    // Gas hinten, die Diagonal-Reifen 5.00-16 der Zeit (`grip` GEWÄHLT)
    const FAHR_KAEFER = { masseKg: 775, leistung: 23.2, cw: 0.42, lastHinten: 0.6, grip: 0.8, antriebAchse: "hinten" };
    // DIE FAHRWERTE DER ÜBRIGEN KNOTEN (Koordinator 6.12., „Quellwerte aller Gattungen“): masseKg und Leistung der Quelle (leistung =
    // kW ÷ Masse), cw und Last, wo die Quelle sie nennt, sonst GEWÄHLT; die Achse des Gases (`antriebAchse`; ohne Angabe Allrad).
    //   Kapitän '48 (der Grund der Pontonform: Limousine, SUV, Pickup): 40 kW, 1 210 kg (ADAC Autokatalog „Opel Kapitän '48“);
    //     Spitze 126 km/h, 0–100 km/h 29,0 s (ebd.); cw GEWÄHLT 0,5, Last GEWÄHLT 50/50, das Gas hinten
    //   VW T1 (Ahn liefer): 18,4 kW, 890 kg (Wikipedia „VW T1“, ADAC), Spitze 85 km/h (ebd.); cw GEWÄHLT 0,5 (die Stirn des
    //     Kastens), Last hinten GEWÄHLT 0,55 (Heckmotor), das Gas hinten
    const FAHR_KAPITAEN = { masseKg: 1210, leistung: 33.1, cw: 0.5, lastHinten: 0.5, grip: 0.8, antriebAchse: "hinten" };
    const FAHR_T1 = { masseKg: 890, leistung: 20.7, cw: 0.5, lastHinten: 0.55, grip: 0.8, antriebAchse: "hinten" };
    // ══ DER ANTRIEBSSTRANG AUS DER FORM (Koordinator 6.12.: „Leistungskurve aus dem MOTOR-Rezept, Gänge aus den Übersetzungen der
    // Quelle, Schaltzeit nach Epoche und Getriebeart; der Klang folgt der Drehzahl“). Vorher zog jeder Motor ohne Getriebe: volles
    // Moment bis vKnick 12 m/s, darüber volle Leistung bei jedem Tempo — der XK120 lief 0–60 mph in 6,4 s (Quelle 10,0 s).
    //   DAS MOMENT ÜBER DER DREHZAHL aus Hubraum, Bauart und Nennleistung: der Nutz-Mitteldruck bei Nenn (Leistung der Quelle ÷
    //     Hubraum: pme = 4π · M / V), die Reibung des Triebwerks nach Heywood („Internal Combustion Engine Fundamentals“, 1988,
    //     Kap. 13, die Korrelation des Gesamt-Reibmitteldrucks: 0,97 + 0,15 · n/1000 + 0,05 · (n/1000)² bar), die Füllung (der
    //     indizierte Mitteldruck) eine Parabel mit der Spitze bei der Drehzahl des größten Moments — `momentUpm`, wo die Quelle
    //     sie nennt, sonst GEWÄHLT nach Bauart (Sauger 0,6 · Nenn, Turbo 0,4, Diesel 0,5). Ihre Höhe und Krümmung folgen aus zwei
    //     Bedingungen: bei Nenn die Leistung der Quelle, und dort ihre Spitze (dP/dn = 0). Keine gezeichnete Kurve.
    //   DIE GÄNGE: `uebersetzung` (Getriebe) × `achse` der Quelle und der Rad-Halbmesser der Form: im Gang k fährt Nenn bei
    //     v_k = Nenn/60 · 2π · radR / (ü_k · Achse). Fehlt die Achse, trägt der letzte Gang Nenn bei vmax (GEWÄHLT); fehlen die
    //     Gänge, sind sie geometrisch gespreizt über `gaenge` mit der Spreizung 1,2 · n^0,85 (GEWÄHLT: 4 Gänge 3,9, 6 Gänge 5,4,
    //     8 Gänge 7,0 — die Spanne der Getriebe ihrer Art), der letzte Gang Nenn bei vmax; ab sechs Gängen fährt der vorletzte die
    //     Spitze und der letzte ist Schongang (GEWÄHLT, der Bau der Getriebe von heute).
    //   DIE WAHL DES GANGS: unter Vollgas der Gang mit dem meisten Zug unter dem Begrenzer (der jetzige bleibt, bis ein anderer
    //     3 % mehr zieht); unter Teillast (Soll = Gas × Zug des besten Gangs) der höchste Gang, der das Soll trägt und über der
    //     Ruckel-Grenze (1,5 · Leerlauf, GEWÄHLT wie der Klang) dreht. Im ersten Gang unter der Anfahr-Drehzahl schleift die
    //     Kupplung: der Motor hält sie (Leerlauf + Gas × (Moment-Spitze − Leerlauf)), das Rad bekommt ihr Moment.
    //   DAS SCHALTEN nach Getriebeart und Epoche (GEWÄHLT, die Größenordnung der Zeit): der Handschalter trennt die Kupplung und
    //     nimmt das Gas (Zugkraft 0, Last 0) 1,2 s um 1900 (ohne Synchron, Zwischengas), 1,0 s 1949, 0,7 s 1966, 0,5 s heute; der
    //     Wandler-Automat 0,35 s mit halber Zugkraft; die Doppelkupplung 0,1 s ohne Zugkraft-Unterbrechung (ANGABE Tremec, unten;
    //     die Zündung nimmt kurz zurück: Last 0,5 GEWÄHLT). Die Drehzahl fällt in der Schaltzeit vom alten zum neuen Gang: das hört man.
    //   DIE DREHMASSEN: der Massenfaktor je Gang λ (nach Bosch, `antriebsStrang`) teilt die Beschleunigung; schleift die Kupplung,
    //     hängt der Motor nicht am Rad (1,04).
    // `getriebe` des Motors: "hand" (ohne Angabe), "wandler", "dk".
    // DIE ANGABEN DER MOTOREN (die Felder uebersetzung, achse, momentUpm, getriebe):
    //   XK120: Gesamt-Übersetzungen 12,29 / 7,22 / 4,98 und direkt im Vierten (Motor Sport, April 1951, „The Jaguar XK 120
    //     two-seater“), Achse 3,64 (Getriebe 3,375 / 1,982 / 1,367 / 1); Begrenzer 6 000 GEWÄHLT (The Motor fuhr 200,5 km/h, auf
    //     der Achse 3,64 über 5 500/min). Moment-Spitze GEWÄHLT (0,6 · Nenn).
    //   427 (GT40 Mk II): Ford T-44, 2,22 / 1,43 / 1,19 / 1,00, 644 Nm bei 3 200–3 600/min (ultimatecarpage „Ford GT40 Mk II“). Die
    //     Achse 2,77 derselben Quelle trägt mit dem Rad der Form (0,33 m) bei 6 200/min nur 292 km/h gegen ihre Spitze 346 km/h —
    //     die Achse folgt der Spitze (GEWÄHLT), die Gang-Sprünge der Quelle bleiben.
    //   Modular 5,4 (Ford GT 2005): Ricardo, 2,61 / 1,71 / 1,23 / 0,94 / 0,77 / 0,63, Achse 3,36 (autobytel, truecar „2005 Ford GT
    //     specs“), 678 Nm bei 4 500/min (Wikipedia „Ford GT“).
    //   LT2 (C8): Doppelkupplung Tremec TR-9080, der Wechsel unter 100 ms ohne Zugkraft-Unterbrechung (lsxmag „Inside the dual-clutch
    //     transmission that redefined the Corvette“), 637 Nm bei 5 150/min (Wikipedia „Chevrolet Corvette (C8)“); die Gänge GEWÄHLT.
    //   F136 (458): Doppelkupplung, 540 Nm bei 6 000/min (Ferrari 458 Italia); Coyote: 10-Gang-Wandler, 410 lb-ft bei 4 250/min
    //     (Ford, oben); M278 7G-TRONIC und Ingenium ZF-Achtgang: Wandler (oben); EA211 und DW10: Schaltgetriebe (oben).
    //   Käfer 1100: 68 Nm bei 2 000/min (Volkswagen Newsroom, „Motorversionen Käfer 1100“); die Gänge GEWÄHLT.
    //   Abgleich der gerechneten Moment-Spitze (Rechnung / Quelle, Nm): Käfer 64 / 67, Kapitän 143 / 142, GT40 721 / 644, Ford GT 2005
    //     720 / 678, C8 622 / 637, 458 559 / 540, F-150 563 / 556; die Turbos tragen ihr Nennmoment als Plateau (`strangLader`):
    //     Ford GT 2017 745 / 745, S 500 700 / 700, Golf 250 / 250, Range Rover 550 / 550, Vivaro 370 / 370 (vorher als Parabel ohne
    //     Plateau 761, 779, 290, 616, 334).
    //   Kapitän: 142 Nm bei 1 700/min (ADAC).
    // DIE LADER (`lader` am Motor: druckBar Überdruck, momentNm, abUpm–bisUpm das Plateau, zahl der Lader, elektroS):
    //   M278 (S 500): 0,9 bar Überdruck (ANGABE, Daimler zum M278, bei emercedesbenz „new V6 and V8 engines“), 700 Nm bei
    //     1 800–3 500/min (Wikipedia „Mercedes-Benz M278“), zwei Lader (Garrett, „Turbo innovations launched on Mercedes and Range
    //     Rover engines“).
    //   EA211 evo (Golf 1.5 TSI 110 kW): 250 Nm bei 1 500–3 500/min (ADAC, auto-data); der Ladedruck GEWÄHLT 1,3 bar — VW nennt
    //     2,3 bar absolut nur für den 96-kW-Bruder mit VTG (VW Newsroom, „TSI evo 1.0 und 1.5“), der 110-kW-Motor trägt ein Wastegate.
    //   Ingenium P400 (Range Rover): 550 Nm bei 2 000–5 000/min (Land Rover); Twin-Scroll-Lader und elektrischer Verdichter, voll in
    //     0,5 s (JLR Media 2019); der Ladedruck GEWÄHLT 1,6 bar.
    //   DW10 2.0 BlueHDi (Vivaro): 370 Nm bei 2 000/min (Opel-Datenblatt Vivaro), VTG; der Ladedruck GEWÄHLT 1,5 bar.
    //   EcoBoost 3.5 (Ford GT 2017): 745 Nm bei 5 900/min (Ford-Datenblatt, oben), zwei Lader; der Beginn des Plateaus nennt die
    //     Quelle nicht (GEWÄHLT wie oben), der Ladedruck GEWÄHLT 1,7 bar.
    const STRANG = {
        reibBar: [0.97, 0.15, 0.05],
        xMoment: { saug: 0.6, turbo: 0.4, diesel: 0.5 },
        lader: { xVoll: 0.4, fuellAbfall: 0.1, cp: 1005, T1: 293, kappa: 0.2857, etaV: 0.72, psi: 0.75, rho: 1.2, liefer: 0.9, dRad: 0.036, d0: 0.041, J0: 8e-6,
                 ueberschuss: 0.5, frei: 0.3, auslaufS: 1.2, abblasS: 0.15, wastegateS: 0.3 },
        spreizung: (n) => 1.2 * Math.pow(n, 0.85),
        ruckel: 1.5,
        wiederein: 1.2,
        haltenVor: 1.03,
        runterVor: 1.15,
        teilHoch: 1.08,
        schalt: {
            hand: { s: [[1900, 1.2], [1949, 1.0], [1966, 0.7], [2025, 0.5]], kraft: 0, last: 0 },
            wandler: { s: [[1900, 0.35], [2025, 0.35]], kraft: 0.5, last: 0.5 },
            dk: { s: [[1900, 0.1], [2025, 0.1]], kraft: 1, last: 0.5 },
        },
    };
    function strangSchaltS(tafel, jahr) {
        if (jahr <= tafel[0][0]) return tafel[0][1];
        for (let i = 1; i < tafel.length; i++)
            if (jahr <= tafel[i][0]) return tafel[i - 1][1] + ((tafel[i][1] - tafel[i - 1][1]) * (jahr - tafel[i - 1][0])) / (tafel[i][0] - tafel[i - 1][0]);
        return tafel[tafel.length - 1][1];
    }
    // das Moment je Drehzahl-Anteil x = n/Nenn, bezogen auf das Moment bei Nenn: t(1) = 1, die Leistung x · t(x) hat bei x = 1
    // ihre Spitze. M: der Motor; pW: seine Leistung bei Nenn [W] (der Quelle bzw. der Gattung).
    function strangMoment(M, pW) {
        const R = STRANG.reibBar,
            nenn = M.nennUpm,
            V = M.zylinder * (Math.PI / 4) * Math.pow(M.bohrungMm / 1000, 2) * (M.hubMm / 1000),
            pmeN = (4 * Math.PI * (pW / ((nenn * 2 * Math.PI) / 60))) / V / 1e5, // bar
            reib = (u) => R[0] + (R[1] * u) / 1000 + R[2] * Math.pow(u / 1000, 2),
            reibX = (R[1] / 1000 + (2 * R[2] * nenn) / 1e6) * nenn; // d reib / dx bei Nenn
        if (M.lader && M.lader.momentNm > 0 && M.lader.bisUpm > 0) return strangLader(M, pW, V, pmeN, reib);
        const xT = M.momentUpm > 0 ? M.momentUpm / nenn : M.diesel ? STRANG.xMoment.diesel : M.aufladung ? STRANG.xMoment.turbo : STRANG.xMoment.saug,
            d = 1 / xT - 1,
            s = reibX - pmeN, // die Steigung der Füllung bei Nenn (dP/dx = 0)
            I0 = pmeN + reib(nenn) - (s * xT * d) / 2,
            k = s < 0 && d > 0 ? (-s * xT) / (2 * d) / I0 : 0;
        const mo = { I0, k, xT, pmeN, nenn };
        mo.nmSpitze = (strangT(mo, xT) * pW) / ((nenn * 2 * Math.PI) / 60);
        return mo;
    }
    // t(x): das Moment bei x = n/Nenn, bezogen auf das Moment bei Nenn (mo: die Zahlen von strangMoment bzw. der Strang)
    function strangT(mo, x, p) {
        const R = STRANG.reibBar,
            u = (x * mo.nenn) / 1000;
        if (mo.lader) {
            const ld = mo.lader,
                r = R[0] + R[1] * u + R[2] * u * u,
                b = x > ld.xB ? Math.min(ld.cap, strangFall(ld, x)) : ld.cap;
            return Math.max(0, Math.min(b, strangFuell(ld, x) * (p > 0 ? p : strangLadePr(ld, x, r)) - r)) / mo.pmeN;
        }
        return Math.max(0, mo.I0 * (1 - mo.k * Math.pow(x / mo.xT - 1, 2)) - (R[0] + R[1] * u + R[2] * u * u)) / mo.pmeN;
    }
    // DER LADER (Koordinator 6.12.: „der Turbo kommt aus der Form“): das Moment ist die Füllung des Saugers × das Ladedruck-
    // Verhältnis, weniger die Reibung, begrenzt durch das Nennmoment der Quelle (`lader.momentNm`, als Mitteldruck pme = 4π · M / V):
    // das Plateau von `abUpm` bis `bisUpm` der Quelle — dort hält das Wastegate genau den Druck, den das Nennmoment braucht.
    //   DIE FÜLLUNG des Saugers (indizierter Mitteldruck je bar Saugrohr-Druck): flach, eine Parabel mit dem Scheitel in der Mitte des
    //     Plateaus und 10 % Abfall eine Nenn-Drehzahl davon (GEWÄHLT: Saugrohr und Steuerzeiten des Turbos sind auf das Plateau
    //     gelegt). Ihre Höhe: am Ende des Plateaus trägt der volle Ladedruck p_max = 1 + `druckBar` (bar Überdruck) gerade das
    //     Nennmoment — darüber stößt der Lader an seine Grenze.
    //   UNTER DEM PLATEAU steigt das Verhältnis mit dem Abgas-Durchsatz quadratisch (Turbinen-Leistung ∝ Durchsatz, Druckhub des
    //     Verdichters ∝ U²; GEWÄHLT) bis x_voll: so, dass das Nennmoment bei `abUpm` der Quelle anliegt (fehlt sie, x_voll GEWÄHLT
    //     0,4 · Nenn wie oben; reicht der volle Druck dort nicht, liegt es später an).
    //   ÜBER DEM PLATEAU fällt das Moment als Parabel im Mitteldruck vom Nennmoment bei `bisUpm` zur Leistung der Quelle bei Nenn
    //     mit ihrer Spitze dort (dP/dx = 0) — zwei Bedingungen, zwei Beiwerte, keine gezeichnete Kurve; das Wastegate hält den
    //     Druck, den sie braucht.
    function strangLader(M, pW, V, pmeN, reib) {
        const L = M.lader,
            nenn = M.nennUpm,
            f = (x) => reib(x * nenn),
            cap = (4 * Math.PI * L.momentNm) / V / 1e5,
            xB = Math.min(0.999, L.bisUpm / nenn),
            xA = L.abUpm > 0 ? Math.min(xB, L.abUpm / nenn) : xB,
            w = 1 - xB,
            c2 = (cap - pmeN * (1 + w)) / (w * w),
            ld = { pr: 1 + Math.max(0, L.druckBar || 0), cap, xB, xF: (xA + xB) / 2, kF: STRANG.lader.fuellAbfall, F0: 0, c1: -pmeN - 2 * c2 * w, c2, xV: STRANG.lader.xVoll };
        ld.F0 = (cap + f(xB)) / (ld.pr * strangFuell(ld, xB, 1));
        if (L.abUpm > 0) {
            const prA = (cap + f(xA)) / strangFuell(ld, xA);
            ld.xV = prA > 1 && prA < ld.pr ? xA * Math.sqrt((ld.pr - 1) / (prA - 1)) : xA;
        }
        const mo = { lader: ld, pmeN, nenn, I0: 0, k: 0, xT: 0 };
        let tm = 0;
        for (let i = 50; i <= 1000; i++) {
            const t = strangT(mo, i / 1000);
            if (t > tm * 1.0001) (tm = t), (mo.xT = i / 1000);
        }
        mo.nmSpitze = (tm * pW) / ((nenn * 2 * Math.PI) / 60);
        return mo;
    }
    // die Füllung des Saugers [bar indiziert je bar Saugrohr-Druck] bei x = n/Nenn (F0: ihre Höhe; ohne Angabe die des Lader-Satzes)
    function strangFuell(ld, x, F0) {
        const d = x / ld.xF - 1;
        return (F0 || ld.F0) * Math.max(0, 1 - ld.kF * d * d * ld.xF * ld.xF);
    }
    // der Mitteldruck über dem Plateau (die Parabel zur Leistung bei Nenn)
    function strangFall(ld, x) {
        const d = x - ld.xB;
        return ld.cap + ld.c1 * d + ld.c2 * d * d;
    }
    // das Ladedruck-Verhältnis unter Voll-Last bei x (reib: die Reibung dort, bar)
    function strangLadePr(ld, x, reib) {
        if (x > ld.xB) return (Math.min(ld.cap, strangFall(ld, x)) + reib) / Math.max(1e-9, strangFuell(ld, x));
        return 1 + (ld.pr - 1) * Math.min(1, (x / ld.xV) * (x / ld.xV));
    }
    // DIE TRÄGHEIT DES LADERS (GEWÄHLT, keine Quelle nennt Rad und Läufer): das Verdichter-Rad D = 36 mm · (Hubraum je Lader in l)^⅓
    // (die Klasse: 41 mm am 1,5-l-Vierer), der Läufer J = 8 · 10⁻⁶ kg·m² · (D / 41 mm)⁵ (Aluminium-Rad und Turbinen-Rad aus
    // Nickel-Guss, die Masse ∝ D³, der Hebel D²). Die Wellen-Drehzahl folgt aus dem Druckhub (Euler): U² = c_p · T₁ · (p^0,286 − 1)
    // / (η_V · ψ), η_V 0,72, ψ 0,75 (GEWÄHLT, die Klasse kleiner Radial-Verdichter), n_Welle = U / (π · D). Die Zeit des Hochlaufs:
    // die Läufer-Energie bei vollem Druck ½ · J · ω² geteilt durch den Überschuss der Turbine (GEWÄHLT die Hälfte der
    // Verdichter-Leistung am Beginn des Plateaus, ṁ = Hubraum · n/2 · ρ · p · 0,9); sie wächst, je langsamer der Motor dreht
    // (τ ∝ 1/n: der Abgas-Strom treibt). Der Range Rover trägt dazu den elektrischen Verdichter (JLR, „Ingenium engine family
    // expands“, 2019: voll in 0,5 s) — dort höchstens ein Drittel davon.
    // Ohne Gas (der Fuß vom Pedal, der Handschalter beim Schalten) öffnet das Schubumluft-Ventil: der Ladedruck fällt in 0,15 s
    // (GEWÄHLT), die Welle läuft frei aus (1,2 s, GEWÄHLT); ohne Ladedruck dreht sie mit dem Abgas allein 0,3 · ihrer
    // Höchst-Drehzahl bei Nenn (GEWÄHLT).
    function laderTrieb(M, ld) {
        const C = STRANG.lader,
            L = M.lader,
            zahl = Math.max(1, L.zahl | 0),
            Vl = (M.zylinder * (Math.PI / 4) * Math.pow(M.bohrungMm / 1000, 2) * (M.hubMm / 1000)) / zahl,
            D = C.dRad * Math.cbrt(Vl * 1000),
            J = C.J0 * Math.pow(D / C.d0, 5),
            dh = (p) => (C.cp * C.T1 * (Math.pow(p, C.kappa) - 1)) / C.etaV,
            nRef = L.abUpm > 0 ? L.abUpm : ld.xV * M.nennUpm,
            om = (2 * Math.sqrt(dh(ld.pr) / C.psi)) / D,
            Pc = Vl * (nRef / 120) * C.rho * ld.pr * C.liefer * dh(ld.pr),
            tau = (0.5 * J * om * om) / (C.ueberschuss * Pc);
        return { D, J, nRef, tau0: L.elektroS > 0 ? Math.min(tau, L.elektroS / 3) : tau, wMax: (om * 60) / (2 * Math.PI) };
    }
    function laderWelle(T, p) {
        const C = STRANG.lader;
        return p > 1 ? (60 * Math.sqrt((C.cp * C.T1 * (Math.pow(p, C.kappa) - 1)) / (C.etaV * C.psi))) / (Math.PI * T.D) : 0;
    }
    // der Takt des Laders (strangTakt): z.antrieb.lader = { p (Verhältnis), druck (bar Überdruck), welleUpm, abblasen (bar, die
    // Ladung, die das Schubumluft-Ventil gerade ablässt) }; bedarf: der Anteil am vollen Moment, den der Fahrer will; offen: die
    // Drossel offen (Gas und kein Handschalt-Wechsel)
    function laderTakt(S, A, upm, bedarf, offen, dt) {
        const C = STRANG.lader,
            T = S.laderTrieb,
            ld = S.lader,
            x = upm / S.nenn,
            R = STRANG.reibBar,
            u = upm / 1000,
            reib = R[0] + R[1] * u + R[2] * u * u,
            fu = strangFuell(ld, x),
            pv = strangLadePr(ld, x, reib),
            soll = offen && fu > 0 ? Math.max(1, Math.min(pv, (bedarf * Math.min(ld.cap, fu * pv - reib) + reib) / fu)) : 1;
        const Z = A.lader || (A.lader = { p: 1, druck: 0, welleUpm: 0, abblasen: 0 });
        const tau = soll > Z.p ? (T.tau0 * T.nRef) / Math.max(upm, S.leer) : offen ? C.wastegateS : C.abblasS;
        Z.p += (soll - Z.p) * (1 - Math.exp(-dt / tau));
        Z.druck = Z.p - 1;
        Z.abblasen = offen ? 0 : Math.max(0, Z.druck);
        const wSoll = Math.hypot(C.frei * T.wMax * Math.min(1, x), laderWelle(T, Z.p));
        Z.welleUpm = wSoll >= Z.welleUpm ? wSoll : wSoll + (Z.welleUpm - wSoll) * Math.exp(-dt / C.auslaufS);
        return Z.p;
    }
    // der Strang des Wagens (exportDrive): null ohne Motor, ohne Form des Motors oder ohne Leistung
    function antriebsStrang(M, P, ph, E) {
        if (!M || !(M.nennUpm > 0) || !(M.bohrungMm > 0) || !(M.hubMm > 0) || !(ph.aLeist > 0) || !(P.radR > 0)) return null;
        const FA = FAHR.antrieb,
            pW = (ph.aLeist / FA.eta) * ph.kg,
            mo = strangMoment(M, pW),
            nenn = M.nennUpm,
            umf = (nenn / 60) * 2 * Math.PI * P.radR;
        let vN;
        if (Array.isArray(M.uebersetzung) && M.uebersetzung.length) {
            const ue = M.uebersetzung,
                achse = M.achse > 0 ? M.achse : (umf / ph.vmax) / ue[ue.length - 1];
            vN = ue.map((u) => umf / (u * achse));
        } else {
            // der erste Gang: so lang, dass er am Moment-Spitze den Reifen gerade trägt (μ · g), höchstens die Spreizung der Gänge
            // ab sechs Gängen fährt der vorletzte Gang die Spitze, der letzte ist Schongang (ein Sprung weiter); die Spreizung gilt
            // über alle Gänge
            const n = Math.max(1, M.gaenge | 0),
                m = n >= 6 ? n - 2 : n - 1,
                aGrip = FAHR.G * (P.grip > 0 ? P.grip : 1) * FAHR.maxGrip,
                v1 = m > 0 ? Math.min(ph.vmax, Math.max((ph.aLeist * strangT(mo, mo.xT)) / aGrip, ph.vmax / Math.pow(STRANG.spreizung(n), m / (n - 1)))) : ph.vmax;
            vN = [];
            for (let k = 0; k < n; k++) vN.push(m > 0 ? v1 * Math.pow(ph.vmax / v1, k / m) : ph.vmax);
        }
        // der Massenfaktor je Gang (die Drehmassen von Motor und Strang, auf das Rad gerechnet): λ = 1,04 + J · i² / (m · r²) mit i der
        // Gesamt-Übersetzung. Bosch („Kraftfahrtechnisches Taschenbuch“, Beschleunigungswiderstand) schreibt 1,04 + 0,0025 · i² für den
        // mittleren Pkw; mit seiner Masse und seinem Rad (GEWÄHLT 1 200 kg, 0,3 m) ist das die Drehmasse J = 0,27 kg·m² — sie gilt hier
        // für jeden Motor, geteilt durch die Masse und das Rad DIESES Wagens (die Bosch-Zahl gab dem Range Rover im ersten Gang 1,99)
        const lam = vN.map((v) => 1.04 + (0.27 * Math.pow(umf / v, 2)) / (ph.kg * P.radR * P.radR));
        const art = STRANG.schalt[M.getriebe] || STRANG.schalt.hand,
            jahr = E && E.jahr > 0 ? E.jahr : 2025;
        return {
            vN,
            lam,
            nenn,
            leer: M.leerlaufUpm,
            begr: M.begrenzerUpm > nenn ? M.begrenzerUpm : nenn,
            xA: mo.xT,
            xT: mo.xT,
            I0: mo.I0,
            k: mo.k,
            pmeN: mo.pmeN,
            aLeist: ph.aLeist,
            nmSpitze: mo.nmSpitze,
            ...(mo.lader ? { lader: mo.lader, laderTrieb: laderTrieb(M, mo.lader) } : null),
            schaltS: strangSchaltS(art.s, jahr),
            // die Abregelung der Quelle (`abgeregelt` km/h in den Fahrwerten): darüber nimmt die Steuerung das Moment
            ...(P.abgeregelt > 0 ? { vAb: P.abgeregelt / 3.6 } : null),
            kraft: art.kraft,
            schaltLast: art.last,
            getriebe: M.getriebe || "hand",
        };
    }
    // der Zug [m/s², Kraft am Rad je Masse] im Gang k bei v unter Vollgas (null: der Gang dreht über dem Begrenzer oder unter
    // der Ruckel-Grenze)
    function strangZug(S, k, v) {
        const x = v / S.vN[k],
            u = x * S.nenn;
        if (u > S.begr) return null;
        if (k === 0) return (S.aLeist * strangT(S, Math.max(x, S.xA))) / S.vN[0];
        if (u < STRANG.ruckel * S.leer) return null;
        return (S.aLeist * strangT(S, x)) / S.vN[k];
    }
    // der beste Gang bei v (Vollgas): der mit der meisten Beschleunigung (Zug durch den Massenfaktor); a sein Zug
    function strangBest(S, v) {
        let k0 = -1,
            a0 = 0,
            b0 = 0;
        for (let k = 0; k < S.vN.length; k++) {
            const a = strangZug(S, k, v);
            if (a != null && a / S.lam[k] > b0) (a0 = a), (b0 = a / S.lam[k]), (k0 = k);
        }
        return { k: k0 < 0 ? S.vN.length - 1 : k0, a: a0, b: b0 };
    }
    function strangWahl(S, v, thr, gang) {
        const B = strangBest(S, v),
            zj = strangZug(S, gang, v),
            jetzt = zj == null ? null : zj / S.lam[gang];
        if (thr >= 0.9) {
            // hinauf, wenn ein höherer Gang 3 % mehr zieht; hinunter nur, wenn der jetzige nicht mehr trägt oder der tiefere
            // unter 90 % des Begrenzers 15 % mehr zieht (sonst pendelt er nach dem Schalten an der Grenze zurück)
            if (jetzt == null) return B.k;
            if (B.k > gang) return jetzt * STRANG.haltenVor >= B.b ? gang : B.k;
            if (B.k < gang) return B.b > jetzt * STRANG.runterVor && (v / S.vN[B.k]) * S.nenn <= 0.9 * S.begr ? B.k : gang;
            return gang;
        }
        const soll = thr * B.a;
        for (let k = S.vN.length - 1; k >= 0; k--) {
            const a = strangZug(S, k, v);
            if (a != null && a >= soll * (k > gang ? STRANG.teilHoch : 1)) return k;
        }
        return B.k;
    }
    // die Drehzahl im Gang k bei v (im ersten unter der Anfahr-Drehzahl hält die schleifende Kupplung den Motor)
    function strangUpm(S, k, v, thr) {
        const u = (v / S.vN[k]) * S.nenn;
        const a = k === 0 ? Math.max(u, S.leer + thr * (S.xA * S.nenn - S.leer)) : u;
        return Math.max(S.leer, Math.min(S.begr, a));
    }
    // DER TAKT DES STRANGS (fahrTakt): Gang, Schalten, Drehzahl und Last in `z.antrieb` ({ gang 1…n, −1 rückwärts, upm, last,
    // schaltet }), der Zug unter dem Gas zurück [m/s²]. Die Drehmassen (Massenfaktor λ des Gangs) nehmen der Beschleunigung ihren
    // Teil: m · λ · a = F − W, also a_Zug = (F/m − W/m) / λ + W/m (res: Rollen und Luft bei v); in der Schaltzeit dreht der Motor frei
    // (λ der Räder allein, 1,04)
    function strangTakt(S, z, vL, thr, dt, res) {
        const n = S.vN.length,
            v = Math.abs(vL);
        let A = z.antrieb;
        if (!A || A.strang !== S) A = z.antrieb = { strang: S, k: 0, nach: 0, rest: 0, von: S.leer, gang: 1, upm: S.leer, last: 0, schaltet: false };
        if (A.rest > 0) {
            A.rest -= dt;
            if (A.rest <= 0) (A.rest = 0), (A.k = A.nach);
        } else if (vL >= 0) {
            const w = strangWahl(S, v, thr, Math.min(A.k, n - 1));
            if (w !== A.k) (A.von = strangUpm(S, A.k, v, thr)), (A.nach = w), (A.rest = S.schaltS);
        }
        if (vL < 0) A.k = 0;
        const B = strangBest(S, v),
            soll = thr * B.a;
        let a, upm, last;
        if (A.rest > 0) {
            const q = 1 - A.rest / S.schaltS;
            a = (S.kraft * soll - res) / 1.04 + res;
            upm = A.von + (strangUpm(S, A.nach, v, thr) - A.von) * q;
            last = thr > 0.03 ? S.schaltLast * thr : -1;
            // der Handschalter nimmt beim Wechsel das Gas: die Drossel schließt, das Schubumluft-Ventil bläst ab
            if (S.lader) laderTakt(S, A, upm, 1, thr > 0.1 && S.kraft > 0, dt);
        } else {
            // unter Vollgas zieht der jetzige Gang voll; schleift im ersten die Kupplung, hängt der Motor nicht am Rad (λ der Räder)
            let zk = strangZug(S, A.k, v);
            const lam = A.k === 0 && (v / S.vN[0]) < S.xA ? 1.04 : S.lam[A.k];
            upm = strangUpm(S, A.k, v, thr);
            last = thr > 0.03 ? (zk > 0 ? Math.min(1, soll / zk) : 1) : -1;
            // der Lader trägt das Moment, das sein Druck gerade hergibt (die Ansprech-Verzögerung): der Zug des Gangs im Verhältnis
            // des Moments beim jetzigen Druck zum Moment beim vollen
            if (S.lader) {
                const p = laderTakt(S, A, upm, thr >= 0.9 ? 1 : last > 0 ? last : 0, thr > 0.1, dt),
                    xz = A.k === 0 ? Math.max(v / S.vN[0], S.xA) : v / S.vN[A.k],
                    t0 = strangT(S, xz);
                if (zk > 0 && t0 > 0) zk *= strangT(S, xz, p) / t0;
            }
            a = ((zk != null ? Math.min(thr >= 0.9 ? thr * zk : soll, zk) : 0) - res) / lam + res;
        }
        if (S.vAb && v >= S.vAb && a > res) a = res;
        if (!(thr > 0.03) && !(upm > STRANG.wiederein * S.leer)) last = 0;
        A.gang = vL < 0 ? -1 : (A.rest > 0 ? A.nach : A.k) + 1;
        A.upm = upm;
        A.last = last;
        A.schaltet = A.rest > 0;
        return a;
    }
    // der volle Zug bei v — mit Strang der beste Gang, ohne das Gesetz min(aEngine, aLeist / v) (fahrerLinie, das Halte-Gas)
    function antriebVoll(G, v) {
        return G.strang ? strangBest(G.strang, Math.abs(v)).a : Math.min(G.aEngine, G.aLeist / Math.max(0.1, Math.abs(v)));
    }
    function motorBau(P, rezeptId) {
        const E = epocheStufe(P),
            A = E && E.ahn && P.ahn && E.ahn[P.ahn];
        if (A && A.motor) return A.motor; // der Motor des Ahns am Knoten (1949 der Renner: der XK-Sechser)
        if (E && E.motor) return E.motor; // der Motor eines Knotens der Linie (der GT40 1966: der 427)
        if (E && E.gestuft && E.gestuft.antrieb === "motor") return MOTOR_FRUEH;
        if (E && E.antrieb) return null; // Zug von Tier oder Mensch, der leise Antrieb der Zukunft: kein Motor dieser Tafel
        return (rezeptId != null && MOTOR_BAU[rezeptId]) || null;
    }
    // DER ANTRIEB UND DIE HAUT DER GATTUNG (fahrzeug-gattung, rein additiv): trägt sie einen Motor (`motor`: kein Zug von Tier oder
    // Mensch), fährt sie auf Land oder schwimmt sie (`medium`: ohne Rad trägt sie das Wasser), ist sie offen (`offen`: kein Dach,
    // keine Kabine — der Leib steht über dem Bord). Leser: der Wirt (must-ignore), die Linsen der Fahrt (gate:fahr-leben).
    // `wandY`: die Höhe, bis zu der die Seite der offenen Gattung geschlossen ist — der Bord des Boots (huelle.yBelt, null), der Boden
    // des Leiterwagens (seine Leitern sind Sprossen, keine Wand).
    function gattungArt(P) {
        const E = epocheStufe(P),
            Z = gespannAntrieb(P, E) || (E && E.antrieb) || muskel(P.antrieb) || {};
        return {
            motor: !Z.zug,
            medium: P.rad === "keins" ? "wasser" : "land",
            offen: P.haut === "offen",
            wandY: P.topo === "karren" ? karrenMass(hardpoints(P), P).yB : null,
        };
    }
    // DIE FAHRWERTE DER ZEIT (die GT-Linie, Koordinator 5.12.: „der GT40 fährt mit seinem eigenen Fahr-Satz aus veröffentlichten
    // Daten“): trägt die Stufe des Wagens — ein Knoten der Zeit oder, für das Rezept, heute — eigene Fahrwerte aus der Quelle
    // (`fahr`: masseKg, leistung kW/t, cw, lastHinten, grip, antriebAchse), gelten sie statt der Maße der Gattung; sie springen
    // mit der Stufe (wie der Motor, `motorBau`). Jede andere Stufe und jedes Rezept ohne `fahr` bleibt byte-gleich.
    function fahrDerZeit(P, pre) {
        const E = epocheStufe(P),
            A = E && E.ahn && P.ahn && E.ahn[P.ahn];
        if (A && A.fahr) return A.fahr; // die Fahrwerte des Ahns am Knoten
        if (E && E.fahr) return E.fahr;
        return (!E || E.id === "heute") && pre && pre.fahr ? pre.fahr : null;
    }
    function exportDrive(Pin, rezeptId) {
        const pre = rezeptId != null ? PRESETS[rezeptId] : null;
        if (rezeptId != null && !pre) throw new Error("exportDrive: unbekanntes Rezept " + rezeptId);
        const P0 = epocheForm(Object.assign({}, DEFAULT_P, BASE_P, Pin || {})), // dieselbe Zeit-Achse wie der Bau
            F = fahrDerZeit(P0, pre),
            P = einspurForm(F ? Object.assign({}, P0, F) : P0);
        const Pm = pre ? epocheForm(Object.assign({}, DEFAULT_P, BASE_P, pre.s, pre.fx, Pin && Pin.epoche != null ? { epoche: Pin.epoche } : null)) : null;
        const ph = carPhys(P, Pm);
        // DER ANTRIEBSSTRANG (`antriebsStrang`): mit ihm ist vmax das Gleichgewicht des besten Gangs unter dem Begrenzer
        const motorArt = motorBau(P, rezeptId),
            strang = P.topo === "boot" ? null : antriebsStrang(motorArt, P, ph, epocheStufe(P));
        if (strang) {
            let v = 0;
            while (v < ph.vmax + 1 && strangBest(strang, v + 0.05).a > ph.reibung + ph.dragK * (v + 0.05) * (v + 0.05)) v += 0.05;
            ph.vmax = Math.max(0.5, Math.min(ph.vmax, v, strang.vAb || Infinity));
        }
        // DONOR-ABSCHIED (18.07., rein additiv): die Stations-Wahrheit des Baus
        // (derive + scal-Y-Linien + seatRow-Anker) reist als DATEN mit — der
        // Wirt setzt Reiter-Sitz und Kollisions-Hülle aus dem Gesetzbuch statt
        // aus einer eingefrorenen Donor-Substanz. buildInstance byte-unberührt.
        const D = derive(P);
        // DIE HÜLLE LIEST DIE GEZEICHNETE FLÄCHE (blechMass): die Haut von heute ist EINE Fläche über Landmarken — ihre Breite
        // ist die der Fläche (die Hüfte des GT 1,01 m, die Station bw = Spur/2 + 0,13 nur 0,94 m), ihre Länge Nase bis Heck. Die
        // Gestalten der Zeit (TOPO) bauen ihren eigenen Körper: dort bleibt die Station.
        const BM = TOPO[P.topo] ? null : blechMass(P);
        const VMAX_REF = 10; // GT-Eich-Anker: vmax_GT≈16 / Host-Vier-Rad-Cap 1.6
        const satz = {
            // SITZ — der vordere seatRow-Anker (frontCx = cowlX − 0.72; Ober-
            // kante der Sitzfläche ySill + 0.11 + 0.055; Fahrerseite z −0.4).
            sitz: gattungSitz(P) || { x: D.cowlX - 0.72, y: P.fahrhoehe + 0.18 + 0.165, z: -0.4 },
            // `bauart`: der Motor der Gattung in ihrer Zeit (`motorBau`) — der Klang lernt ihn (null: der Motor ohne Gattung)
            art: Object.assign(gattungArt(P), { bauart: motorArt }),
            // DAS GESPANN (Kopf „Wer zieht, steht im Bild“): Art, Zahl, Anspannung, die Plätze der Tiere (`gespannVon`; ohne Tier fehlt das Feld — jede Gattung mit Motor bleibt byte-gleich)
            ...(gespannVon(P) ? { gespann: gespannVon(P) } : null),
            // DIE TRÄGER (Kopf „Wer zieht oder trägt, steht im Bild — auch Menschen“): Zahl, Griff, Schritt, die Plätze und Haltungen der
            // Menschen (`traegerVon`; ohne Menschen am Zug fehlt das Feld — byte-gleich)
            ...(traegerVon(P) ? { traeger: traegerVon(P) } : null),
            // HÜLLE — die Blocker-Stationen (bw: die halbe Breite der gezeichneten Fläche aus `blechMass`; cw = spur/2−0.06,
            // ySill = fahrhoehe + schweller); der Wirt komponiert daraus Unterkörper + Greenhouse + Räder als Pseudo-Parts.
            huelle: {
                noseX: BM ? BM.noseX : D.noseX,
                tailX: BM ? BM.tailX : D.tailX,
                cowlX: D.cowlX,
                backX: D.backX,
                fAx: D.fAx,
                rAx: D.rAx,
                bw: BM ? BM.bw : P.spur / 2 + 0.13,
                cw: P.spur / 2 - 0.06,
                yFloor: P.fahrhoehe,
                ySill: P.fahrhoehe + schwellerHub(P),
                yBelt: P.guertel,
                yRoof: P.dach,
                radR: P.radR,
                spur: P.spur,
                // WELLE L (07.10., rein additiv): die Dichte der Huelle relativ zu Wasser (FAHR.huelleDichte) — der
                // Wirt legt das Fahrzeug danach ins Wasser (Archimedes ueber Unterkoerper + Greenhouse).
                dichte: FAHR.huelleDichte,
                // fahrzeug-medium (rein additiv): das Rad im Boden — die Breite der Lauffläche (radBreite, dieselbe Zahl wie der
                // Bau), die tragende Länge des Kufen-Läufers (kufeLauf × KUFE_FLACH, 0 = Rad); das Boot ohne Rad trägt keine (0).
                radB: P.rad === "keins" ? 0 : radBreite(P),
                kufeL: P.rad === "kufe" ? kufeLauf(scal(hardpoints(P), P)).len * KUFE_FLACH : 0,
            },
            topSpeedMul: ph.vmax / VMAX_REF,
            kAcc: ph.aEngine / ph.vmax,
            kBrake: (ph.aEngine + FAHR.rollDecel) / ph.vmax,
            // mass: BEWUSSTER must-ignore-Reisender (Zensus 17.07.): der Wirt
            // traegt seine eigene Groessen-Achse (_compoundSizeFactor) — die
            // Kern-Masse reist als Mess-Flaeche mit, wird aber nicht gefahren.
            mass: ph.mass,
            vmax: ph.vmax,
            // der Antriebsstrang (`antriebsStrang`, rein additiv): Gänge, Moment-Kurve, Schaltzeit — fahrTakt schaltet, der Klang hört
            ...(strang ? { strang } : null),
            // die Masse aus der Quelle (`masseKg`, die Knoten der GT-Linie): fahrGesetz liest sie als die EINE Masse
            // und die Masse aus den Teilen (`teilKg`, Auftrag 5): der Wirt wiegt den Wagen, wie seine Form ihn baut — EINE Quelle
            ...(P.masseKg > 0 || ph.teile ? { masseKg: ph.kg } : null),
            // same.physik.flug#3 (rein additiv, nur das Boot): der Rumpf im Wasser und sein Segel (`bootFahrt`) — vmax oben ist
            // das Gleiten des Boots auf Land, die Fahrt im Wasser trägt das Wasser
            ...(P.topo === "boot" ? { rumpf: bootFahrt(P) } : null),
            spring: { k: P.springRate, c: P.damping },
            // SPIEGEL-ZENSUS 17.07. (rein additiv) — die SCHWERPUNKT-HOEHE aus
            // der EINEN Form-Formel (cgHeightOf: Bodenfreiheit + Guertel +
            // Aufbau): der Wirt federt seinen Beschleunigungs-Nick mit cgH/L
            // aus KERN-Geometrie (radstand reist in lenkung) statt mit der
            // Host-Naeherung sitzHeight*0.5 / 2*halfLen (die faellt fail-soft).
            cgH: cgHeightOf(P),
            // ZENSUS-REST V18.488 (rein additiv) — die RAD- und SPUR-Geometrie
            // reist mit: radR dreht die Rad-Rolle des Wirts mit Weg/radR
            // (statt Magie-Konstante 2.2), spur traegt den Quer-Wank
            // (rollGain-Formel cgH/W — dieselbe wie wheelClearance).
            radR: P.radR,
            spur: P.spur,
            // FAHR-GEFUEHL — die Lenk-/Drift-Gesetze reisen mit (EINE Quelle:
            // FAHR; radstand fuer die Gier-Rate v·tan(δ)/L des Wirts).
            lenkung: {
                sfK: FAHR.lenkung.sfK,
                maxSteer: FAHR.maxSteer,
                // V18.491.121 — Vertrags-Akt: gripK × P.grip so recipe grip reaches Host simplified path.
                // DEFAULT_P.grip = 1.0 → 6 (byte-alt). zweispur.grip already carries P.grip (full model).
                gripK: FAHR.lenkung.gripK * (Number.isFinite(P.grip) && P.grip > 0 ? P.grip : 1),
                driftGripMul: FAHR.lenkung.driftGripMul,
                handDecel: FAHR.handDecel,
                kehrV: FAHR.lenkung.kehrV,
                radstand: P.radstand,
                // ZENSUS-REST V18.488 (rein additiv): die echte BREMSE der
                // Probefahrt (m/s² — S bei Fahrt bremst statt rueckwaerts).
                brakeDecel: FAHR.brakeDecel,
            },
            // ── N7 (19.07., rein additiv) — DAS VOLLE ZWEISPUR-MODELL ALS GESETZ:
            // bisher fuhr der Wirt die Reibkreis-VEREINFACHUNG (lenkung.gripK) und
            // NUR die Probefahrt das echte Schlupfwinkel-Modell — der benannte
            // Bruchteil. Jetzt reisen ALLE Groessen des updateVehicle-Modells:
            // Achsabstaende b/c (CG mittig wie die Probefahrt), Gier-Traegheit
            // Izz = m·(L²+W²)/12·izzK, Schraeglauf-Steifigkeiten CA_F/CA_R,
            // Reibkreis-Kappe maxGrip·grip, Achslast-Basis m·G mit Laengs-
            // Lastverlagerung ueber cgH/L, plus die Lenksaeulen-/Blende-Daten
            // (FAHR.zweispur). Der Wirt integriert damit DASSELBE Newton-Euler-
            // Modell im Koerperframe (Seitenkraefte gegen den Schlupf, Gier aus
            // dem Reifenmoment, kinematische Blende am Stand); ohne zweispur
            // (kaltes Buch) bleibt der gripK-Pfad byte-alt. Feder-Antwort:
            // dieselben Momenten-Gains wie wheelClearance (pitch/roll/heave) —
            // der Aufbau taucht beim Bremsen, legt sich in die Kurve, federt
            // mit dem Rezept-k/c aus, exakt wie auf der Probestrecke.
            zweispur: {
                // die Last je Achse (`lastHinten`, Anteil hinten; ohne Feld die Mitte): der Mittelmotor trägt hinten mehr
                b: P.radstand * (P.lastHinten > 0 ? P.lastHinten : 0.5),
                c: P.radstand * (P.lastHinten > 0 ? 1 - P.lastHinten : 0.5),
                // der Antrieb nur über die Hinterachse (`antriebAchse: "hinten"`): sein Teil des Reibkreises ist ihre Last
                ...(P.antriebAchse === "hinten" ? { antriebHinten: true } : null),
                // der Frontantrieb (`antriebAchse: "vorne"`, Golf und Vivaro): das Gas greift nur an der Vorderachse
                ...(P.antriebAchse === "vorne" ? { antriebVorne: true } : null),
                Izz: (ph.mass * (P.radstand * P.radstand + P.spur * P.spur)) / 12 * FAHR.izzK,
                mass: ph.mass,
                grip: P.grip,
                CA_F: FAHR.CA_F,
                CA_R: FAHR.CA_R,
                maxGrip: FAHR.maxGrip,
                G: FAHR.G, // E5: Schwere des Planeten (planet-core PLANET_ERDE.g)
                // w11-fahrzeug — das Antriebs-Gesetz (carPhys): Leistung je Masse, Luft, Reibung und Schleppmoment reisen mit
                aLeist: ph.aLeist,
                dragK: ph.dragK,
                reibung: ph.reibung,
                schlepp: ph.schlepp,
                ...(ph.muskel ? { muskel: true } : null), // der Zug der Muskeln (Tier, Mensch): er hält nur, was schneller rollt als sein Gang
                steerK: FAHR.zweispur.steerK,
                steerZentrK: FAHR.zweispur.steerZentrK,
                slipEps: FAHR.zweispur.slipEps,
                lowBlendV: FAHR.zweispur.lowBlendV,
                lowLatK: FAHR.zweispur.lowLatK,
                pitchGain: FAHR.pitchGain,
                rollGain: FAHR.rollGain,
                heaveA: FAHR.heaveA,
                heaveV: FAHR.heaveV,
                heaveKMul: FAHR.heaveKMul,
                heaveCMul: FAHR.heaveCMul,
                aPitchMax: A_PITCH_MAX,
                aLatMax: A_LAT_MAX,
            },
            // N8 (rein additiv) — die Probefahrt-Kamera reist mit (s. FAHR.kamera).
            kamera: FAHR.kamera,
        };
        // das Einspur: der Fahrer sitzt an der Hüfte des Entwurfs, die Fahrt legt es in den Bogen (fahrStand)
        const PE = P.einspur ? P : Pm && Pm.einspur ? einspurForm(Pm) : null; // das Rezept trägt das Einspur, auch ohne Wunsch
        if (PE) {
            const E = einspurAbleiten(PE);
            satz.sitz = { x: E.hipX + 0.05, y: PE.sitzhoehe + 0.015, z: 0 };
            satz.einspur = { neigung: true };
        }
        return satz;
    }

    // ══ WELLE L (06.10., rein additiv — Praezedenz: exportDrive) — DER EINE FAHR-SCHRITT ══
    // Befund 06.10. (artifacts/profiband/leben, Klasse Q13): Probefahrt (worlds/garage updateVehicle) und Welt-Ritt
    // (anazhRealm _loopPlayerMovement) integrierten ZWEI Kopien des Zweispur-Modells, die auseinanderliefen (Laengs-
    // Antrieb als Kraft gegen exp-Lerp, g 9,8 gegen 9,81, Stillstand des GT 54,7° gegen 66,6°) — und keine kannte eine
    // Vertikale (der Wagen klebte am Boden, sprang im Spalt 7,95 m in einem Takt und hing danach 16,7 m in der Luft),
    // den Quer-Hangabtrieb (0,00 m Abdrift am 35°-Querhang) oder den Reibkreis laengs (der Supersport stieg jede Wand
    // hinauf). Jetzt EIN Satz, Probefahrt und Welt rufen ihn:
    //   fahrGesetz(d, auf)              — der Fahr-Satz aus exportDrive (Lab: exportDrive(P); Welt: das fahrprofil
    //                                     des Buchs) + die Aufstandspunkte {vorn, hinten, quer, bauch}
    //   fahrZustand(x, z, yaw)          — ein frischer Zustand (der Lab-`car`, der Welt-`entry._fahr`)
    //   fahrEbene(G, boden, x, z, yaw)  — die Ebene der vier Aufstandspunkte; sie traegt nur innerhalb der Klammer,
    //                                     an einer Kante traegt der Grund unter dem Ursprung den Bauch
    //   fahrStand(z, G, boden, dt)      — Ebene · ballistische Vertikale (Abheben, Fallen, Landen ueber die Hub-
    //                                     Feder) · Aufbau-Federn (Nick, Wank, Hub)
    //   fahrKraefte(z, e, G, dt)        — Lenksaeule · Schlupf · Reifenkraefte · Reibkreis laengs · Hangabtrieb
    //                                     laengs UND quer · Halt am Stand · Gier · Lage
    //   fahrSchritt(z, e, G, boden, dt) — Kraefte, dann Stand (die Probefahrt). Der Welt-Ritt ruft Stand, dann Kraefte,
    //                                     und sein EINER Kontakt-Loeser setzt die Lage dazwischen — dieselbe Folge.
    // Konvention (das Lab): yaw dreht den Bug (+x) nach (cos, −sin), links = (−sin, −cos); vlat > 0 nach links;
    // steig > 0 Bug hoeher; wank > 0 links hoeher; fNick > 0 Bug hoch; fWank > 0 rechte Seite tief; fHub < 0 eingefedert.
    // REIN + THREE-frei. boden(x, z) liefert die Hoehe des Bodens (nicht-finit = ungebaut).
    // fahrAufstand(huelle, s) — DIE Aufstandspunkte eines Studio-Fahrzeugs (Nachbesserung 07.10., rein additiv): die Achsen
    //   fAx/rAx, die halbe Spur, der Bauch (yFloor) und der FEDERWEG je Rad (schritt.radHub × radR — so weit federt ein Rad
    //   einzeln zu seinem Boden), alle × Welt-Skala s. EINE Quelle fuer Probefahrt (fahrGesetz ohne auf) und Welt-Ritt.
    // SCHAU-2 (rein additiv): dazu die Huelle im Wasser — Breite (2·bw), Laenge (Bug bis Heck), Dach (yRoof) und die
    // Ansaugung (die Guertellinie yBelt, FAHR.wasser), × s.
    function fahrAufstand(h, s) {
        const k = s > 0 ? s : 1;
        if (!h || !(h.fAx > h.rAx) || !(h.spur > 0)) return null;
        return {
            vorn: h.fAx * k,
            hinten: h.rAx * k,
            quer: (h.spur / 2) * k,
            bauch: (Number.isFinite(h.yFloor) ? h.yFloor : 0) * k,
            hub: h.radR > 0 ? FAHR.schritt.radHub * h.radR * k : 0,
            breite: h.bw > 0 ? 2 * h.bw * k : NaN,
            laenge: h.noseX > h.tailX ? (h.noseX - h.tailX) * k : NaN,
            dach: h.yRoof > 0 ? h.yRoof * k : NaN,
            ansaug: h.yBelt > 0 ? h.yBelt * k : NaN,
            // fahrzeug-medium: das Rad im Boden (Durchmesser, Breite der Lauffläche, die Kufe mit ihrer tragenden Länge) × s —
            // ohne Rad (Boot, Teile-Werk ohne Hülle) keines: der Boden bremst es nicht
            rad: h.radB > 0 && h.radR > 0 ? { D: 2 * h.radR * k, b: h.radB * k, kufe: h.kufeL > 0, l: h.kufeL > 0 ? h.kufeL * k : 0 } : null,
        };
    }
    // Die Huelle im Wasser eines Fahr-Satzes (SCHAU-2): die getauchte Flaeche je m Tiefe (Stirn = Breite, Flanke = Laenge)
    // aus den Aufstandspunkten, ohne Huelle (Teile-Werk) aus Spur und Radstand, durch die EINE Masse `masse` (kg: das
    // Volumen des Fahr-Satzes × masseDichte, fahrGesetz); ein Werk ohne Dach traegt kein Wasser-Mass (null), ohne
    // Ansaugung (kein Motorraum) treibt es immer.
    function fahrWasser(a, masse) {
        const breite = a.breite > 0 ? a.breite : 2 * a.quer;
        const laenge = a.laenge > 0 ? a.laenge : a.vorn - a.hinten;
        if (!(breite > 0) || !(laenge > 0) || !(a.dach > 0) || !(masse > 0)) return null;
        const q = 0.5 * FAHR.wasser.rho * FAHR.wasser.cw;
        return {
            kStirn: (q * breite) / masse, // 1/m je m Tiefe: a = kStirn · Tiefe · v²
            kFlanke: (q * laenge) / masse,
            dach: a.dach,
            ansaug: a.ansaug > 0 ? a.ansaug : Infinity,
        };
    }
    // Die Huelle im Wind eines Fahr-Satzes (wetter.K5): die Flanke Laenge × Dach durch die EINE Masse — a = kFlanke · v²
    // quer; ohne Dach (Teile-Werk ohne Huelle) kein Wind-Mass (null), der Wagen faehrt wie im Lab.
    function fahrLuft(a, masse) {
        const laenge = a.laenge > 0 ? a.laenge : a.vorn - a.hinten;
        if (!(laenge > 0) || !(a.dach > 0) || !(masse > 0)) return null;
        return { kFlanke: (0.5 * FAHR.luft.rho * FAHR.luft.cSeite * laenge * a.dach) / masse };
    }
    function fahrGesetz(d, auf) {
        const zs = d && d.zweispur;
        const lk = d && d.lenkung;
        // radR traegt die Rolle (Weg/radR) und die Stufe — ohne ihn kein Fahr-Satz (kein stiller Ersatz-Radius).
        if (!zs || !lk || !(d.vmax > 0) || !(d.kAcc > 0) || !(zs.mass > 0) || !(zs.Izz > 0) || !(d.radR > 0))
            return null;
        // das Antriebs-Gesetz (carPhys) ist Pflicht des Fahr-Satzes — kein stiller Schub von gestern
        if (!(zs.aLeist > 0) || !(zs.dragK > 0) || !(zs.reibung >= 0) || !(zs.schlepp >= 0)) return null;
        const a = auf || fahrAufstand(d.huelle, 1);
        if (!a || !(a.vorn > a.hinten) || !(a.quer > 0)) return null;
        const aEngine = d.kAcc * d.vmax;
        const sp = d.spring || {};
        const masse = d.masseKg > 0 ? d.masseKg : zs.mass * FAHR.masseDichte; // die EINE Masse des Werks [kg]
        return {
            m: zs.mass,
            Izz: zs.Izz,
            b: zs.b,
            c: zs.c,
            L: lk.radstand,
            W: d.spur,
            cgH: d.cgH,
            radR: d.radR,
            grip: zs.grip,
            g: zs.G,
            CA_F: zs.CA_F,
            CA_R: zs.CA_R,
            maxGrip: zs.maxGrip,
            aEngine: aEngine,
            aLeist: zs.aLeist, // die Leistung je Masse: a = min(aEngine, aLeist / v) (carPhys)
            // DAS GLEICHGEWICHT AM TEMPO DES SATZES (w11-fahrzeug, 05.11.): die Luft ½ ρ cw A / m — oder mehr, wenn der Satz
            // ein langsameres Tempo trägt als seine Leistung (das emergente Werk des Wirts: vmax aus seinen Rädern): dann hält
            // der Widerstand ihn dort, min(aEngine, aLeist / vmax) = Reibung + dragK · vmax². Im Gesetz des Kerns ist vmax das
            // Gleichgewicht (carPhys), dieselbe Zahl. Vorher fuhr der Pad-Wagen (vmax 1,76 m/s) mit der Luft des GT ungebremst
            // in die Klemme des Tempos (gate:playtest leib.K5: Gas 0,644/1,284/1,758 m/s, die Hälfte des Abzugs 73 % des Vollen).
            dragK: Math.max(zs.dragK, (Math.min(aEngine, zs.aLeist / d.vmax) - zs.reibung) / (d.vmax * d.vmax)),
            reibung: zs.reibung, // Roll- bzw. Gleitreibung der Räder (Kufe) der Zeit
            schlepp: zs.schlepp, // ohne Gas: Schleppmoment des Motors bzw. das haltende Gespann
            ...(zs.muskel ? { muskel: true } : null), // das Gespann bzw. der Mensch zieht (`fahrSchritt`: sein Halten)
            vmax: d.vmax,
            maxSteer: lk.maxSteer,
            sfK: lk.sfK,
            brakeDecel: lk.brakeDecel,
            handDecel: lk.handDecel,
            steerK: zs.steerK,
            steerZentrK: zs.steerZentrK,
            slipEps: zs.slipEps,
            lowBlendV: zs.lowBlendV,
            lowLatK: zs.lowLatK,
            pitchGain: zs.pitchGain,
            rollGain: zs.rollGain,
            heaveA: zs.heaveA,
            heaveV: zs.heaveV,
            heaveKMul: zs.heaveKMul,
            heaveCMul: zs.heaveCMul,
            aPitchMax: zs.aPitchMax,
            aLatMax: zs.aLatMax,
            k: sp.k,
            cd: sp.c,
            auf: {
                vorn: a.vorn,
                hinten: a.hinten,
                quer: a.quer,
                bauch: Number.isFinite(a.bauch) ? a.bauch : 0,
                hub: a.hub > 0 ? a.hub : 0, // der Federweg je Rad (fahrAufstand); ein starres Werk federt kein Rad einzeln
            },
            // SCHAU-2 (rein additiv): die Huelle im Wasser, EINE Masse — physik K1 (rein additiv): reicht der Wirt die Masse
            // des Werks (d.masseKg: Gestalt × Stoff-Zeile), traegt der Wasser-Term sie; ohne sie das Volumen × masseDichte.
            wasser: fahrWasser(a, masse),
            luft: fahrLuft(a, masse), // wetter.K5 (rein additiv): die Flanke im Wind, dieselbe Masse
            einspur: !!(d.einspur && d.einspur.neigung), // das Einspur legt sich in den Bogen
            reifen: fahrReifen(zs), // K1 (rein additiv): die Kurve mit Spitze je Achse
            ...(zs.antriebHinten ? { antriebHinten: true } : null), // das Gas greift nur hinten (die GT-Linie)
            ...(zs.antriebVorne ? { antriebVorne: true } : null), // das Gas greift nur vorn (der Frontantrieb)
            ...(d.strang ? { strang: d.strang } : null), // der Antriebsstrang: fahrTakt schaltet (`strangTakt`)
            // fahrzeug-medium (rein additiv): das Rad im Boden — die Geometrie aus den Aufstandspunkten, die Last je Rad aus
            // derselben Masse (vier Räder, zwei Läufer); `radImBoden` liest sie
            rad: a.rad ? Object.assign({ W: radLast(masse, a.rad.kufe) }, a.rad) : null,
            kipp: fahrKippForm(a.quer, d.cgH, a.breite, a.bauch),
            // same.physik.flug#3 (rein additiv): der schwimmende Rumpf fährt im Wasser, nie auf Reifen (`fahrTakt`)
            ...(d.rumpf ? { rumpf: Object.assign({}, d.rumpf, { welle: rumpfWelleGesetz(d.rumpf.welleForm) }) } : null),
        };
    }
    // DIE LAST JE RAD [N] (fahrzeug-gestalt): die EINE Masse des Werks × g durch die Räder, die sie tragen (vier, die Kufe
    // zwei Läufer). Leser: das Rad im Boden (`radImBoden` über fahrGesetz.rad.W) und der Reifen unter seiner Last
    // (`reifenGestalt`, der Bau) — dieselbe Zahl, nie zwei.
    function radLast(masse, kufe) {
        return (masse * FAHR.G) / (kufe ? 2 : 4);
    }
    // DAS RAD IM BODEN (fahrzeug-medium, FAHR.boden): Einsinken z [m], Roll-Widerstand des Bodens fr (Rc / W, die Verdichtungs-
    // Arbeit je Meter durch die Last) und die Tiefe der ersten Durchfahrt z1 — für das Rad `rad` (fahrGesetz.rad) auf dem
    // Druck-Einsinken-Satz `boden` ({trocken, nass}: n, kc [kN/m^(n+1)], kphi [kN/m^(n+2)] — die Stoff-Zeile radBoden) bei der
    // Bodenfeuchte `nass` (0 … 1: der Satz gleitet trocken → nass, kc und kphi geometrisch), nachdem `k` Durchfahrten vor ihm die
    // Spur schon gruben (die Rinne z_k, FAHR.boden.rinne). Ohne Boden-Satz (fester Grund: Fels, Pflaster, Eis) sinkt nichts ein.
    // REIN + THREE-frei; Kosten: ein Rad, eine Formel — nie die Welt.
    function radImBoden(rad, boden, nass, k) {
        if (!rad || !boden || !boden.trocken || !(rad.W > 0) || !(rad.D > 0) || !(rad.b > 0)) return { z: 0, fr: 0, z1: 0 };
        const B = boden.trocken,
            Bn = boden.nass || B,
            w = nass > 0 ? Math.min(1, nass) : 0;
        const ex = B.n + (Bn.n - B.n) * w,
            kc = B.kc * Math.pow(Bn.kc / B.kc, w),
            kphi = B.kphi * Math.pow(Bn.kphi / B.kphi, w);
        const Wk = rad.W / 1000, // kN
            b = rad.b,
            K = kc + b * kphi;
        const z1 =
            rad.kufe && rad.l > 0
                ? Math.pow(Wk / (b * rad.l) / (K / b), 1 / ex) // die Platte (Bekker): p = (kc/b + kφ)·zⁿ
                : Math.pow((3 * Wk) / ((3 - ex) * K * Math.sqrt(rad.D)), 2 / (2 * ex + 1)); // das starre Rad (Bekker)
        const n = k > 0 ? k : 0;
        const tief = (j) => (j > 0 ? z1 * (1 + FAHR.boden.rinne * Math.log(j)) : 0);
        const vor = tief(n),
            nach = tief(n + 1);
        const Rc = (K * (Math.pow(nach, ex + 1) - Math.pow(vor, ex + 1))) / (ex + 1); // kN: die Verdichtung dieser Durchfahrt
        return { z: nach, fr: Rc / Wk, z1 };
    }
    // DAS REIFEN-GESETZ eines Fahr-Satzes (K1, FAHR.reifen): B·D je Achse aus der Spitze der Vorderachse auf dem Bezugs-Boden und
    // dem Achs-Verhaeltnis des Rezepts (der Leser teilt durch D: B = bd / D, die Steifigkeit B·C·D steht, die Spitze wandert).
    function fahrReifen(zs) {
        const R = FAHR.reifen;
        const bdF = Math.tan(Math.PI / (2 * R.C)) / ((R.spitzeGrad * Math.PI) / 180);
        return { C: R.C, bdF: bdF, bdR: (bdF * zs.CA_R) / zs.CA_F, taktHz: R.taktHz };
    }
    // Die Seitenkraft je Achslast (K1): D·sin(C·atan(B·α)), D = mu, B = bd / mu.
    function reifenKraft(R, bd, mu, a) {
        return mu > 0 ? mu * Math.sin(R.C * Math.atan((bd / mu) * a)) : 0;
    }
    // ══ DAS RAD AM BODEN (fahrzeug1 9.12., D6 Fahrzeug/Haftung) ══
    // Der Raycast je Rad (Unreal Chaos Vehicle, BeamNG: jedes Rad fragt den Boden unter seinem Aufstand und federt um seinen Weg):
    // `rad` = der Aufstandspunkt in der UNGEFEDERTEN Lage {x, y, z} (unter der Nabe, in der Ebene der vier), sein Federweg `hub`
    // (fahrAufstand: radHub × radR) und das Einsinken `sink` (radImBoden); `gelaende` = die Höhe des Bodens dort (Zahl) oder das
    // Gesetz (x, z) → Höhe. Das Rad federt um `feder` (± hub) auf seinen Boden; `abstand` bleibt, was der Weg nicht trägt (> 0 es
    // hängt am Anschlag, < 0 es steht im Boden). REIN; ein Rad, eine Frage an den Boden. Leser: die Matrix des Rads in der Welt
    // (siedlung-instanz `_archRadMatrix`), die Räder der Garage (`radKontaktVier`), der Nerv (`radKontaktHaelt`).
    function radKontakt(rad, gelaende) {
        if (!rad || !Number.isFinite(rad.y)) return null;
        const g = typeof gelaende === "function" ? gelaende(rad.x, rad.z) : gelaende;
        if (!Number.isFinite(g)) return null;
        const boden = g - (rad.sink > 0 ? rad.sink : 0),
            hub = rad.hub > 0 ? rad.hub : 0,
            feder = Math.max(-hub, Math.min(hub, boden - rad.y));
        return { boden: boden, feder: feder, abstand: rad.y + feder - boden };
    }
    // DIE VIER RÄDER eines Fahr-Zustands `z` (x, y, z, yaw, steig, wank, einsinken) auf dem Boden `boden` (x, z) → Höhe: die Aufstands-
    // punkte (auf.vorn / auf.hinten längs, ±auf.quer, links +) im Aufbau, gedreht wie das Bild ihn dreht (Gier, Nick, Wank: Y·Z·X),
    // je Rad `radKontakt`. `hub` übersteuert den Federweg (0: das starre Rad). → { feder[4], abstand[4], schwebt, dringt } (m;
    // schwebt / dringt das größte Hängen bzw. Eindringen der vier), null ohne Lage.
    function radKontaktVier(G, boden, z, hub) {
        const a = G && G.auf;
        if (!a || !z || !Number.isFinite(z.y)) return null;
        const h = hub >= 0 ? hub : a.hub > 0 ? a.hub : 0,
            cy = Math.cos(z.yaw || 0),
            sy = Math.sin(z.yaw || 0),
            cs = Math.cos(z.steig || 0),
            ss = Math.sin(z.steig || 0),
            cw = Math.cos(z.wank || 0),
            sw = Math.sin(z.wank || 0);
        const aus = { feder: [0, 0, 0, 0], abstand: [0, 0, 0, 0], schwebt: 0, dringt: 0 };
        const P = [
            [a.vorn, a.quer],
            [a.vorn, -a.quer],
            [a.hinten, a.quer],
            [a.hinten, -a.quer],
        ];
        for (let i = 0; i < 4; i++) {
            const [l, q] = P[i];
            // im Aufbau (l, 0, −q) → Wank um x → Nick um z → Gier um y
            const y1 = q * sw,
                z1 = -q * cw;
            const x2 = l * cs - y1 * ss,
                y2 = l * ss + y1 * cs;
            const k = radKontakt({ x: z.x + x2 * cy + z1 * sy, y: z.y + y2, z: z.z - x2 * sy + z1 * cy, hub: h, sink: z.einsinken }, boden);
            if (!k) return null;
            aus.feder[i] = k.feder;
            aus.abstand[i] = k.abstand;
            aus.schwebt = Math.max(aus.schwebt, k.abstand);
            aus.dringt = Math.max(aus.dringt, -k.abstand);
        }
        return aus;
    }
    // DER NERV DES RADS („RAD DRINGT EIN / WAGEN SCHWEBT“): kein Rad steht mehr als `tol` (RAD_KONTAKT.tolM) im Boden, und ein Wagen,
    // der am Boden fährt (er fliegt nicht, er kippt nicht über eine Kante), steht mit mindestens einem Rad höchstens `tol` über ihm —
    // ein einzelnes Rad darf hängen (über einer Lücke, am Anschlag seines Wegs), der Wagen nie (die Schwelle: der Reifen auf der
    // Fläche, 2 cm — der Raycast je Rad der Profis, BeamNG/Chaos: Federweg je Rad statt starrer Ebene). O(1) auf dem, was das Rad
    // ohnehin rechnet; `k` ein Rad (radKontakt) oder die vier (radKontaktVier). → null (still) oder der Grund (welches Rad, wie weit).
    const RAD_KONTAKT = Object.freeze({ tolM: 0.02, namen: Object.freeze(["vorn links", "vorn rechts", "hinten links", "hinten rechts"]) }); // prettier-ignore
    function radKontaktHaelt(k, tol) {
        if (!k) return null;
        const t = tol > 0 ? tol : RAD_KONTAKT.tolM;
        const A = Array.isArray(k.abstand) ? k.abstand : [k.abstand];
        let naechst = Infinity;
        for (let i = 0; i < A.length; i++) {
            const d = A[i],
                wer = A.length > 1 ? RAD_KONTAKT.namen[i] : "Rad";
            if (!Number.isFinite(d)) return "RAD OHNE ZAHL: " + wer + " — Abstand nicht endlich";
            if (d < -t) return "RAD DRINGT EIN: " + wer + " " + (-100 * d).toFixed(1) + " cm im Boden (Soll ≤ " + 100 * t + " cm)"; // prettier-ignore
            naechst = Math.min(naechst, d);
        }
        if (A.length > 1 && naechst > t) return "WAGEN SCHWEBT: kein Rad am Boden, das nächste " + (100 * naechst).toFixed(1) + " cm über ihm (Soll ≤ " + 100 * t + " cm)"; // prettier-ignore
        return null;
    }
    // DAS AUSSCHEREN DES LEIBS IM BOGEN (platz5 9.12., B7 — EINE Quelle für die Folge, das Spur-Raster und die Wende des Verkehrs;
    // bis hier rechnete der Wirt sie selbst, `_verkehrAusscheren`): der Leib rollt um seine Hinterachse (das Einspur-Modell des
    // Fahr-Satzes), der Mittelpunkt des Bogens der Krümmung k liegt quer zu ihr im Abstand Rr = √(R² − c²); außen trägt die Ecke an
    // Bug oder Heck √((c + x)² + (Rr + hw)²) − R − hw, innen die Flanke an der Hinterachse R − Rr. `leib` = { c, bug, heck, hw } — NUR
    // was STARR am Kasten hängt: ein Gespann geht die Linie voraus (`gespannImBogen`), es schert nicht mit dem Kasten aus. Band:
    // Fancher & Winkler, SAE 2000-01-0465 (Offtracking): der Führende fährt die Bahn, jeder gezogene Teil läuft innen, OT = R −
    // √(R² − ΣLᵢ²) — 10,56 ft bei R 100 ft und 20/40 ft. Bis hier hing das Gespann starr am Kasten: der Planwagen (Bug der Tiere
    // 11,54 m) schor in der Wende von Daetert (R 5,79 m) 7,92 m aus, sah jeden Wagen am Kranz in seiner Bahn und kroch am Start
    // (OMEN 9.12., Wagen 0 und 9). → m über die halbe Breite hinaus (≥ 0)
    // DER BOGEN HAT EINE GRENZE wie der des Gespanns (platz5 9.12., FUND-REGISTER 678b929130): enger als R = c fährt kein Leib (der
    // Fahr-Satz hält |k| ≤ 1/√((L/tan δ)² + c²) < 1/c), R = max(1/k, c); ein Leib ohne endlichen Bogen (c = ∞) schert nicht aus. Bis
    // hier gab c = ∞ Infinity und der Nerv schrie „LEIB SCHERT AUS: Infinity“; jeder Leser des Verkehrs (k ≤ 1/wendeR) bleibt byte-gleich
    function leibAusscheren(leib, k) {
        if (!(k > 0)) return 0;
        const R = Math.max(1 / k, leib.c > 0 ? leib.c : 0);
        if (!(R < Infinity)) return 0;
        const Rr = Math.sqrt(Math.max(0, R * R - leib.c * leib.c)),
            aussen = Math.max(Math.hypot(leib.c + leib.bug, Rr + leib.hw), Math.hypot(leib.c + leib.heck, Rr + leib.hw)) - R - leib.hw; // prettier-ignore
        return Math.max(aussen, R - Rr);
    }
    // DAS GESPANN GEHT DIE LINIE (B7; das Gesetz des Schöpfers 9.12.: „ein Wagen ist ein Gänger wie Mensch und Tier und geht durch
    // niemanden und nichts“): wer zieht, führt — jedes Tier steht auf dem Bogen, den der Wagen fährt, um seinen Platz `x` (m vor dem
    // Ursprung, Bug +x) voraus, `z` quer zu SEINEM Blick; nie starr auf der Tangente des Kastens, wo es im Bogen um x²·k/2 nach außen
    // stünde. `kappa` die Krümmung der Bahn des Ursprungs (1/m, + wohin die Gier wächst: zur Seite −z des Rahmens), `c` die Hinterachse
    // hinter ihm (der Mittelpunkt liegt auf ihrer Linie; 0: der Kasten steht tangential, wie der Wagen der Funktion). Gerade (|k| <
    // 1e-6) der starre Platz, byte-gleich. → [x, z, Drehung des Blicks gegen den Kasten (rad, + zur Seite −z)] im Rahmen des Wagens
    // DER BOGEN HAT EINE GRENZE (platz5 9.12., B7 zweiter Lauf): (1) |k| ≤ 1/c — enger liegt der Ursprung nicht mehr auf dem Bogen um
    // den Mittelpunkt auf der Linie der Hinterachse (der Fahr-Satz hält das ohnehin: 1/√((L/tan δ)² + c²) < 1/c); (2) der Bogen wendet
    // höchstens um π — eine Wende, nie mehr (AASHTO Green Book 2018, Kap. 2: die Schleppkurve einer Wende endet nach 180° in der
    // Geraden) —, weiter voraus geht das Tier die Tangente dort. Bis hier wickelte das Gespann um den Kreis: das Leittier 11,5 m voraus
    // bei R 1,4 m stand 2,2 m am Ursprung, im Kasten (138 von 2700 Fällen der Probe); bei k = ±∞ oder c = ∞ fiel NaN (510 Fälle;
    // jede endliche Krümmung blieb endlich, auch |k| > 1/c — der NaN-Verdacht hinter dem schwarzen Bild der OMEN ist damit
    // widerlegt, der Leser wacht mit Number.isFinite). Radius 0 ist der Grenzwert: eine Wende der Länge 0, dahinter die Gerade
    // zurück — endlich, stetig zu R → 0.
    function gespannImBogen(x, z, kappa, c) {
        if (!(Math.abs(kappa) > 1e-6)) return [x, z, 0];
        const cc = c > 0 && c < Infinity ? c : 0,
            sg = Math.sign(kappa),
            R = Math.max(1 / Math.abs(kappa), cc),
            Rr = sg * Math.sqrt(Math.max(0, R * R - cc * cc)),
            [ox, oz] = [-cc, -Rr],
            a0 = cc > 0 ? Math.atan2(Rr, cc) : (sg * Math.PI) / 2,
            w = Math.max(-Math.PI * R, Math.min(Math.PI * R, x)),
            th = R > 0 ? w / R : Math.sign(x) * Math.PI,
            a = a0 - sg * th,
            // die Tangente der Fahrt dort (−sg · (−sin a, cos a)) und ihre Drehung gegen den Blick des Kastens (+x); `rest` der Weg
            // über die Wende hinaus, auf der Tangente
            [tx, tz] = [sg * Math.sin(a), -sg * Math.cos(a)],
            rest = x - w,
            [px, pz] = [ox + R * Math.cos(a) + rest * tx, oz + R * Math.sin(a) + rest * tz],
            phi = Math.atan2(-tz, tx);
        return [px - z * tz, pz + z * tx, phi];
    }
    // DER NERV DES GESPANNS (B7): ein Tier steht nie ohne Zahl und nie weiter vom Ursprung seines Wagens, als sein Weg dorthin lang ist
    // (die Sehne ≤ Bogen + Tangente + Seite: |p| ≤ |x| + |z|) — gerechnet auf der Lage, die das Bild ohnehin setzt. O(1).
    // → null (still) oder der Grund
    function gespannImBogenHaelt(x, z, lage) {
        if (!(Number.isFinite(lage[0]) && Number.isFinite(lage[1]) && Number.isFinite(lage[2])))
            return "TIER OHNE LAGE (" + lage.join(", ") + ") bei Platz " + x + " · " + z;
        const d = Math.hypot(lage[0], lage[1]);
        if (d > Math.abs(x) + Math.abs(z) + 1e-6) return "TIER WEITER ALS SEIN WEG: " + d.toFixed(2) + " m vom Wagen, der Weg " + (Math.abs(x) + Math.abs(z)).toFixed(2) + " m"; // prettier-ignore
        return null;
    }
    // DER NERV DES AUSSCHERENS (B7): der Leib einer Gattung, die eine Wende befährt, schert in ihrem Bogen höchstens so weit aus, wie
    // der Kranz der Plätze es trägt — `aus` sein Ausscheren (m, `leibAusscheren`), `rand` der Raum zwischen dem Ring und dem Wagen
    // am Platz über die halbe Breite hinaus (fachwerk `verkehrsNetz`: rU − halbM = (parkL/2)² / (2R)). Schert er weiter, sieht er jeden
    // geparkten Wagen in seiner Bahn und steht, bis der fortfährt (der Stillstand ohne Anlass, mensch.fahrzeug.lenker S1). O(1).
    // → null (still) oder der Grund
    function leibAusscherenHaelt(aus, rand) {
        if (!Number.isFinite(aus) || !Number.isFinite(rand)) return "AUSSCHEREN OHNE ZAHL (" + aus + " / " + rand + ")";
        if (aus > rand + 1e-9) return "LEIB SCHERT AUS: " + aus.toFixed(2) + " m im Bogen der Wende, der Kranz trägt " + rand.toFixed(2) + " m — der Wagen am Platz steht in seiner Bahn"; // prettier-ignore
        return null;
    }
    // DIE LAGE DES BILDS IST EIN GEDÄCHTNIS (platz7 9.12.; DENKWEISE Satz 8: „wegwerfbar und nie falsch“, der Schlüssel trägt jede
    // Eingabe): die Ebene der Sicht eines Wagens (der Unterschied gezeichneter Boden ↔ Gesetz unter seinen vier Rädern) ist eine Funktion
    // seines Fahr-Zustands — Ort x·z, Höhe y des Gesetzes, Gier, Einsinken. `lageSchluessel` schreibt den Schlüssel, unter dem sie
    // gerechnet wurde; `lageGilt` ist der Nerv: gezeichnet wird nur eine Lage, deren Schlüssel dem Zustand GLEICHT (Schwelle 0 — ein
    // Gedächtnis ist richtig oder alt; der gehaltene Wert des fahrenden Wagens außer Blick stand 29,1 cm neben dem frischen 2,1 cm,
    // platz8 9.12.). Der Reifen federt unter Last 3,1 cm bei 241 kPa (CRREL TR-01-16, 2001, Tab. 6: 19 % der Flanke) — eine alte Lage
    // um mehr als den Reifen ist ein Rad im Boden. O(1). → null (still) oder der Grund (wie weit der Zustand weiterfuhr).
    function lageSchluessel(z, s) {
        const k = s || {};
        k.x = z.x;
        k.y = z.y;
        k.z = z.z;
        k.yaw = z.yaw;
        k.sink = z.einsinken > 0 ? z.einsinken : 0;
        return k;
    }
    function lageGilt(s, z) {
        if (!z) return null;
        if (!s) return "LAGE DES BILDS ALT: ohne Schlüssel gezeichnet";
        if (s.x === z.x && s.y === z.y && s.z === z.z && s.yaw === z.yaw && s.sink === (z.einsinken > 0 ? z.einsinken : 0))
            return null;
        return "LAGE DES BILDS ALT: gerechnet " + Math.hypot(z.x - s.x, z.z - s.z).toFixed(2) + " m und " + (100 * (z.y - s.y)).toFixed(1) + " cm Höhe neben dem gezeichneten Zustand (Soll 0)"; // prettier-ignore
    }
    // DIE HAFTGRENZE DES STEHENDEN WAGENS (fahrzeug1 9.12.): ohne Eingabe hält ihn die Feststellbremse — sie sperrt das Heck (dieselbe
    // Achse wie die Handbremse, `fahrTakt` die Sperre). Halten kann sie nur, was der Reibkreis DIESER Achse trägt: μ · N_h, und die
    // Achslast wandert am Hang — N_h / m = g · (b · cos θ + h · sin θ) / L (b der Weg Schwerpunkt → Vorderachse, h seine Höhe, θ der
    // Nick, Bug oben +: bergauf steht das Heck unten und trägt mehr). Grenze: tan θ = μ · b / (L ∓ μ · h) (bergauf / bergab).
    // Norm: UN R13-H Anh. 3 § 2.3.1 — die Feststellbremse hält den beladenen Wagen am Gefälle von 20 % auf- wie abwärts (11,3°).
    // Das Gespann (`muskel`) hält mit seinem Zug, nie mit einer Achse: dort der Reibkreis aller Räder (aS). → a [m/s²] je Masse.
    function haltGrenze(G, steig, mu, cosN) {
        if (!G || !(G.L > 0) || !(mu > 0)) return 0;
        const c = cosN > 0 ? cosN : Math.cos(steig || 0),
            h = G.cgH > 0 ? G.cgH : 0; // (ein Werk ohne Schwerpunkt-Höhe: die Last wandert nicht)
        return Math.max(0, (mu * G.g * (G.b * c + h * Math.sin(steig || 0))) / G.L);
    }
    // DIE SICHERE FOLGE (Gipps 1981, Transp. Res. B 15:105; die Zeitlücke des IDM, Treiber · Hennecke · Helbing 2000: T 1,5 s, s0 2 m):
    // das Tempo, mit dem der Folgende nach seiner Zeitlücke T noch `s0` hinter dem hielte, der `gap` m vor ihm mit vO fährt, wenn
    // beide mit `b` bremsen — v² + 2·b·T·v = vO² + 2·b·(gap − s0). Im Gleichgewicht (v = vO) folgt er gap = s0 + T · v: die Zeitlücke
    // T + s0 / v. Mit T = 0 der Haltepunkt ohne Zeit (byte-gleich dem Wirt bis 9.12.: √(vO² + 2 b (gap − s0))); näher als s0 fährt er
    // im Maß der Lücke langsamer als der vor ihm, ohne Lücke steht er. Leser: der Fahrer der Stadt (`_verkehrFolge`), die Stunde
    // des Lenkers (`lenkerStunde`).
    function folgeTempo(gap, vO, b, s0, T) {
        const t = T > 0 ? T : 0,
            v0 = vO > 0 ? vO : 0;
        if (gap > s0) return -b * t + Math.sqrt(b * b * t * t + v0 * v0 + 2 * b * (gap - s0));
        return gap > 0 ? (t > 0 ? -b * t + Math.sqrt(b * b * t * t + v0 * v0) : v0) * (gap / s0) : 0;
    }
    function fahrZustand(x, z, yaw) {
        return {
            x: x || 0,
            z: z || 0,
            yaw: yaw || 0,
            vlong: 0,
            vlat: 0,
            yawRate: 0,
            steer: 0,
            wheelAng: 0,
            speed: 0,
            aLong: 0,
            aLat: 0,
            slipF: 0,
            slipR: 0,
            y: NaN,
            yBoden: NaN, // die Ebene der Raeder im letzten Schritt (fahrStand: eine Wand ist ein SPRUNG des Bodens)
            vy: 0,
            luft: false,
            steig: 0,
            wank: 0,
            traegt: true,
            fNick: 0,
            fNickV: 0,
            fWank: 0,
            fWankV: 0,
            fHub: 0,
            fHubV: 0,
        };
    }
    // `sink` (fahrzeug-medium, optional): so tief steht das Rad im weichen Boden (radImBoden, der Zustand z.einsinken) — die Ebene
    // der Räder liegt um ihn tiefer; der Bauch trägt weiter (sinkt der Wagen tiefer als sein Bauch hoch ist, sitzt er auf).
    function fahrEbene(G, boden, x, z, yaw, sink) {
        const a = G.auf;
        const S = FAHR.schritt;
        const fx = Math.cos(yaw),
            fz = -Math.sin(yaw),
            lx = -Math.sin(yaw),
            lz = -Math.cos(yaw);
        const h = (l, q) => boden(x + fx * l + lx * q, z + fz * l + lz * q);
        const vLi = h(a.vorn, a.quer),
            vRe = h(a.vorn, -a.quer),
            hLi = h(a.hinten, a.quer),
            hRe = h(a.hinten, -a.quer);
        if (!Number.isFinite(vLi) || !Number.isFinite(vRe) || !Number.isFinite(hLi) || !Number.isFinite(hRe))
            return null;
        const hV = (vLi + vRe) / 2,
            hH = (hLi + hRe) / 2;
        const lang = Math.max(0.5, a.vorn - a.hinten);
        const y0 = hH + ((hV - hH) * -a.hinten) / lang;
        const steig = Math.atan2(hV - hH, lang);
        const wank = Math.atan2((vLi + hLi) / 2 - (vRe + hRe) / 2, Math.max(0.5, 2 * a.quer));
        // Die Ebene traegt nur, wo sie eine Ebene ist: der Grund unter dem Ursprung liegt auf ihr (ein gleichmaessiger
        // Steilhang) ODER sie liegt innerhalb der Klammer. Sonst liegt eine KANTE unter dem Wagen (Spalt, Klippe) — vorher
        // mittelte die Ebene Rand und Grund, und der Wagen hing 16,7 m ueber dem Spaltgrund in der Luft.
        const mitte = boden(x, z);
        const traegt =
            (Math.abs(steig) <= S.ebeneMax && Math.abs(wank) <= S.ebeneMax) ||
            (Number.isFinite(mitte) && Math.abs(mitte - y0) <= S.ebeneTol);
        // Kein Rad tiefer im Boden als sein Federweg (Nachbesserung 07.10. — M3 an (102, 60): auf verwundenem Grund lagen
        // zwei diagonale Raeder 0,229 m im Boden): die vier Punkte liegen um die Verwindung ±tau neben der Ebene; was ein
        // Rad nicht einzeln zu seinem Boden federt (auf.hub; ein starres Werk 0), hebt die Ebene — der Wagen steht auf der
        // hohen Diagonale, die tiefe haengt.
        const tau = Math.abs(vLi - vRe - hLi + hRe) / 4;
        let y = traegt ? y0 - (sink > 0 ? sink : 0) + Math.max(0, tau - (a.hub > 0 ? a.hub : 0)) : -Infinity;
        // Kein Bauch im Boden: der Grund unter dem Ursprung traegt den Bauch (Kuppe, Kante; huelle.yFloor).
        // DER BAUCH UND DIE HÖHERE ACHSE (fahrzeug1 9.12.): trägt der Bauch, ruht der Aufbau auf ihm UND auf der höheren Achse —
        // ein starrer Körper liegt auf seinen Stützen, nie in der Ebene durch den tiefen Boden der anderen Achse. Bis hier hob der
        // Bauch nur die Höhe, der Nick blieb der des Mittels: landete der GT kurz hinter der Lücke des Sprungs (das Heck über ihr),
        // stand er 28° Bug-oben auf dem Tisch, die Vorderräder 0,56–0,69 m über ihm (Garage, Prüffahrt 4 Bilder). Die tiefere Achse
        // hängt (über einer Lücke oder hinter einer Kuppe hängt sie physisch); dringt sie dabei tiefer als ihr Weg ein, bleibt das Mittel.
        let nick = steig;
        if (Number.isFinite(mitte) && mitte - a.bauch > y) {
            const yB = mitte - a.bauch;
            if (traegt) {
                const s0 = sink > 0 ? sink : 0,
                    hub = a.hub > 0 ? a.hub : 0,
                    vS = hV - s0,
                    hS = hH - s0;
                const t = vS >= hS ? (vS - yB) / a.vorn : (yB - hS) / -a.hinten;
                if (vS >= hS ? yB + a.hinten * t >= hS - hub : yB + a.vorn * t >= vS - hub) nick = Math.atan(t);
            }
            y = yB;
        }
        if (!Number.isFinite(y)) return null;
        // Auf der Kante ist die Lage die der Klammer (die Punkte liegen auf Rand und Grund, keine Flaeche).
        const kl = (w) => (traegt ? w : Math.max(-S.ebeneMax, Math.min(S.ebeneMax, w)));
        return { y: y, steig: kl(nick), wank: kl(wank), traegt: traegt, hV: hV, hH: hH };
    }
    // DIE KIPPGRENZE (mensch.fahrzeug.form#2) — die Form trägt sie: der Schwerpunkt h über dem Boden, die halbe Spur w2 der
    // Aufstandspunkte (auf.quer, dieselbe, über der fahrEbene den Wank misst). Die statische Formel (NHTSA, Static Stability
    // Factor, 49 CFR 575.105 / Federal Register 68 FR 59250, 2003): die innere Spur hebt ab, wenn die Querkraft der Reifen je
    // Masse a_R · h > g_N · w2 — a_R > SSF · g_N, SSF = Spur ÷ 2h; auf dem Kipptisch tan θ = SSF. Das Trägheitsmoment um die
    // äußere Radlinie je Masse: der Kasten der Spur 2·w2 und der Höhe 2h um seinen Schwerpunkt ((2w2)² + (2h)²)/12 (gemessen
    // NHTSA VIPD, Heydinger et al. 1999, SAE 1999-01-1336: Pkw I_xx ÷ m ≈ 0,25–0,35 m²; der GT des Kerns 0,29) plus Steiner
    // h² + w2². Liegt der Wagen auf der Seite, gleitet das Blech: μ 0,35 (Unfall-Rekonstruktion, Fahrzeug auf der Seite auf
    // Asphalt 0,30–0,40: Fricke, Traffic Accident Reconstruction, Northwestern University 1990, Tafel der Verzögerungen). Die
    // Flanke des Aufbaus (`b2` die halbe Breite der Hülle, `hb` ihre Unterkante am Bauch) ist die zweite Stütze: wer liegt, liegt
    // auf ihr (der Leser: die Lage des Bilds, `_wagenLage`).
    function fahrKippForm(w2, h, breite, bauch) {
        if (!(w2 > 0) || !(h > 0)) return null;
        const b2 = breite > 0 ? Math.max(w2, breite / 2) : w2;
        const hb = bauch > 0 ? bauch : 0;
        return { w2: w2, h: h, ssf: w2 / h, iP: (4 * w2 * w2 + 4 * h * h) / 12 + h * h + w2 * w2, muSeite: 0.35, b2: b2, hb: hb };
    }
    // DER KIPP-SCHRITT: a_R die Querkraft der Reifen je Masse (links +), gedeckelt am Reibkreis aCap = μ · g_N — mehr trägt kein
    // Reifen, darum kippt nur, wessen μ über dem SSF liegt; wer darunter liegt, rutscht (die Formel und der Reifen zusammen).
    // Solange beide Spuren tragen und a_R · h ≤ g_N · w2, bleibt alles byte-gleich (z.kipp ruht bei 0). Hebt die innere Spur ab,
    // dreht der Aufbau um die äußere Radlinie (s = +1: die linke Seite oben, wie wank): der Schwerpunkt liegt dann w2·cos φ −
    // h·sin φ quer innen und w2·sin φ + h·cos φ hoch über ihr — das Moment der Reifen an der Höhe gegen die Last am Hebel,
    // I_P · φ̈ = s·a_R · h' − g_N · d'. Fällt φ auf 0, landet die Spur (unelastisch); erreicht φ 90°, liegt der Wagen auf der Seite.
    function fahrKipp(z, G, aR, aCap, gN, dt) {
        const K = G.kipp;
        if (!K) return;
        const a = Math.max(-aCap, Math.min(aCap, aR));
        const phi0 = z.kipp || 0;
        if (phi0 === 0 && !(Math.abs(a) * K.h > gN * K.w2)) return;
        const s = phi0 !== 0 ? Math.sign(phi0) : Math.sign(a);
        const phi = Math.abs(phi0);
        const dq = K.w2 * Math.cos(phi) - K.h * Math.sin(phi),
            hq = K.w2 * Math.sin(phi) + K.h * Math.cos(phi);
        let w = (z.kippV || 0) + ((s * a * hq - gN * dq) / K.iP) * dt;
        let p = phi + w * dt;
        if (!(p > 0)) {
            z.kipp = 0;
            z.kippV = 0;
            return;
        }
        if (p >= Math.PI / 2) {
            p = Math.PI / 2;
            w = 0;
            z.umgekippt = true;
        }
        z.kipp = s * p;
        z.kippV = w;
    }
    function fahrFeder(z, key, m, k, c, dt, max) {
        const kv = key + "V";
        let v = Number.isFinite(z[kv]) ? z[kv] : 0;
        let x = Number.isFinite(z[key]) ? z[key] : 0;
        v += (m - k * x - c * v) * dt; // dieselbe Feder wie Spring.step der Probefahrt (semi-implizit)
        x += v * dt;
        if (!Number.isFinite(x) || !Number.isFinite(v)) {
            x = 0;
            v = 0;
        }
        if (x > max) {
            x = max;
            v = Math.min(0, v);
        } else if (x < -max) {
            x = -max;
            v = Math.max(0, v);
        }
        z[key] = x;
        z[kv] = v;
    }
    function fahrStand(z, G, boden, dt) {
        const S = FAHR.schritt;
        const g = G.g;
        const eb = fahrEbene(G, boden, z.x, z.z, z.yaw, z.einsinken);
        if (eb) {
            // Die Steig-Rate des Bodens unter der Fahrt (die Ableitung der Ebene laengs und quer).
            const vBoden = (e) => z.vlong * Math.tan(e.steig) + z.vlat * Math.tan(e.wank);
            if (!Number.isFinite(z.y)) {
                z.y = eb.y;
                z.vy = 0;
                z.luft = false;
            }
            const warLuft = z.luft === true;
            // AM BODEN IST DIE VERTIKALE KEIN FREIER ZUSTAND (w11-fahrzeug, 05.11.): der Wagen fährt in der Ebene seiner Räder,
            // seine Steig-Rate ist die JETZIGE Fahrt auf der Ebene des letzten Schritts. Vorher trug z.vy die Rate von gestern:
            // jeder Sprung der Fahrt (der Stoß an den Geparkten, die Antwort der Hülle) ließ die Vertikale zurück — am Gefälle
            // hob der gestoßene GT ab (24 m/s: 0,11 m in der Luft nach 7 Schritten, gate:klang-zensus F „die Vorbeifahrt schweigt").
            // ZWISCHEN AUFBAU UND BODEN FEDERT DAS RAD (fahrzeug-medium-2): faellt die Ebene unter die Fallkurve, faellt der
            // Aufbau frei, und jedes Rad folgt seinem Boden um seinen Federweg (`auf.hub`, derselbe, um den es in fahrEbene
            // einzeln zu seinem Boden federt) und den Reifen (luftEps) — erst darueber verliert es den Griff (`luft`). Im Spalt
            // traegt der Aufbau seine Vertikale (er liegt nicht auf der Ebene); er landet auf den Federn. Bis hier verlor das
            // Rad den Griff 2 cm unter der Fallkurve, und die Rate des Bodens ersetzte im Spalt je Schritt den Fall. Nur wo die
            // Ebene TRAEGT: auf einer Kante (`eb.traegt` false — der Bauch liegt am Rand, die Raeder haengen darueber) federt
            // kein Rad zu einem Boden, der Griff endet am Reifen (fahr-leben S4: mit dem Federweg auch dort kroch der GT mit
            // 40 Grad Bug-unten 330 Bilder lang an der Klippe, statt abzuheben).
            const liegt = !warLuft && !(z.y > z.yBoden);
            const vyAlt = z.vy; // der Boden-Stoss misst die Vertikale des Aufstands gegen den letzten Schritt (unten)
            if (liegt && Number.isFinite(z.steig) && Number.isFinite(z.wank)) z.vy = vBoden(z);
            const yBall = z.y + z.vy * dt - 0.5 * g * dt * dt; // wohin die Fallkurve den Wagen legt
            // Was ein Rad in einem Schritt hinaufsteigt (die Stufe + die Steig-Rate des Bodens); hoeher ist eine WAND — die
            // Vertikale hebt den Wagen nie hinein (der Kontakt-Loeser des Wirts schiebt ihn heraus). Vorher nahm der Wagen
            // Stufen bis 1,075 m in einem Takt.
            const stufe = S.stufeRad * G.radR + Math.abs(z.vy) * dt; // radR ist Pflicht des Fahr-Satzes (fahrGesetz)
            // DIE WAND IST EIN SPRUNG DES BODENS, nie die Lage des Wagens (Hangfuss-Falle, Leben-Schau 07.10. an
            // -852/-861,2: die Box eines Glutbrunnens schob den GT in EINEM Schritt 0,97 m quer auf 0,25 m hoeheren Grund;
            // der Wand-Zweig verglich den Boden mit der HOEHE des Wagens, fror sie ein, und der Wagen sank am Hangfuss 1,16 m
            // unter seine Raeder — fuer immer, die Gelaende-Wand des Wirts rechnete ihre Ebene aus dieser Hoehe). Hoch ist
            // der Boden gegen den Boden des letzten Schritts: eine Wand haelt den Wagen EINEN Schritt (der Wirt schiebt ihn
            // heraus); liegt er danach noch unter seinem Gesetz, steigt er darauf, je Schritt hoechstens eine Stufe.
            const yB0 = Number.isFinite(z.yBoden) ? z.yBoden : eb.y;
            // DIE KIPPPHASE AN DER KANTE (G11, Kicker): die Hinterräder greifen noch (ihr Boden in Reichweite: Federweg + Reifen),
            // die Vorderräder hängen frei — der Aufbau kippt um die Hinterachse, sein Schwerpunkt sinkt mit g · c²/(k_y² + c²)
            // (der starre Körper um den Drehpunkt, c der Abstand Schwerpunkt → Hinterachse, k_y² = nickZuGier · Izz/m), nicht mit g.
            // Bis hier fiel er frei, sobald die Vorderachse die Kante verliess (an der Kante 0,82 m/s Steigrate verloren, Sprung 16,3 m).
            // Die Lage bleibt die der Rampe (wie im Flug), der Griff hält (kein `luft`).
            const reich = S.luftEps + (G.auf && G.auf.hub > 0 ? G.auf.hub : 0),
                tS = Math.tan(z.steig || 0),
                kipp =
                    yBall >= eb.y &&
                    (!warLuft || z.nickKippt === true) &&
                    G.auf &&
                    G.Izz > 0 &&
                    G.m > 0 &&
                    Number.isFinite(eb.hH) &&
                    Math.abs(z.y + G.auf.hinten * tS - eb.hH) <= reich &&
                    z.y + G.auf.vorn * tS - eb.hV > reich;
            z.nickKippt = kipp;
            if (yBall >= eb.y) {
                // DER BODEN FAELLT UNTER DIE FALLKURVE (Kuppe mit v²/R > g, Klippe, Spalt): der Wagen fliegt; die Reifen
                // greifen, solange der Spalt unter Federweg + Reifen bleibt (auf.hub + luftEps: eine Bodenwelle hebt ihn
                // nicht aus dem Griff; er faellt frei und landet auf den Federn). In der Kippphase faellt er durch DENSELBEN
                // Zweig, mit der Schwere um die Hinterachse g · c²/(k_y² + c²), und die Hinterraeder greifen.
                const c = -G.auf.hinten,
                    g = kipp ? (G.g * c * c) / ((S.nickZuGier * G.Izz) / G.m + c * c) : G.g,
                    yFall = kipp ? z.y + z.vy * dt - 0.5 * g * dt * dt : yBall;
                z.vy -= g * dt;
                z.y = yFall;
                z.luft = !kipp && z.y - eb.y > S.luftEps + (eb.traegt && G.auf && G.auf.hub > 0 ? G.auf.hub : 0);
            } else if (eb.y - yBall <= stufe) {
                // DER BODEN TRAEGT: folgen — oder LANDEN, dann schlaegt der Stoss (relativ zum Boden) in die Hub-Feder.
                // fahrzeug.K5 (rein additiv — auf ebenem Grund byte-gleich): folgt das Rad dem Boden, ist jede Aenderung seiner
                // Steig-Rate ein Stoss von unten (bodenStoss, m/s²); der Aufbau bleibt mit seiner Traegheit zurueck, die
                // Hub-Feder nimmt ihn als Fusspunkt-Erregung (Anteil hubBoden). Vorher folgte der Aufbau jeder Unebenheit starr
                // (am 10°-Hang bei 9 m/s Hub 0,0044 m wie auf der Ebene). Dieselbe Groesse liest das Rumble des Wirts.
                const vb = vBoden(eb);
                z.bodenStoss = !warLuft && dt > 0 ? (vb - vyAlt) / dt : 0;
                const hubV = Number.isFinite(z.fHubV) ? z.fHubV : 0;
                if (warLuft) z.fHubV = hubV + Math.min(0, z.vy - g * dt - vb);
                else if (z.bodenStoss) z.fHubV = hubV - z.bodenStoss * dt * S.hubBoden;
                z.y = eb.y;
                z.vy = vb;
                z.luft = false;
            } else if (warLuft) {
                z.vy -= g * dt; // im Flug vor einer Wand: weiter auf der Fallkurve
                z.y = yBall;
            } else if (eb.y - yB0 > stufe) {
                z.vy = 0; // an der Wand (der Boden sprang): der Wagen steigt nicht hinein
            } else {
                // UNTER DEM GESETZ ohne Sprung des Bodens (ein Schub, ein Teleport, die Wand des letzten Schritts): der Wagen
                // steigt auf die Ebene seiner Raeder, je Schritt hoechstens eine Stufe (kein Satz).
                z.y = Math.min(eb.y, z.y + stufe);
                z.vy = vBoden(eb);
                z.luft = false;
            }
            z.yBoden = eb.y;
            // Im Flug und in der Kippphase behaelt der Aufbau seine Lage; am Boden liegt er in der Ebene der Raeder.
            if (!z.luft && !z.nickKippt) {
                z.steig = eb.steig;
                z.wank = eb.wank;
            }
            z.traegt = eb.traegt;
        }
        // DIE AUFBAU-FEDERN (die Probefahrt-Federn: Moment aus der ECHTEN Beschleunigung der Reifen, Rezept-k/c).
        if (G.k > 0 && G.cd >= 0) {
            const aL = Math.max(-G.aPitchMax, Math.min(G.aPitchMax, z.aLong || 0));
            const aQ = Math.max(-G.aLatMax, Math.min(G.aLatMax, z.aLat || 0));
            fahrFeder(z, "fNick", aL * (G.cgH / G.L) * G.pitchGain, G.k, G.cd, dt, S.nickMax);
            // der schwimmende Rumpf krängt nach seinem Aufrichten (`fahrRumpf` z.krang: das Ziel der Feder), nie nach der Querlast der Reifen
            if (G.rumpf && Number.isFinite(z.krang)) fahrFeder(z, "fWank", z.krang * G.k, G.k, G.cd, dt, Math.max(S.nickMax, G.rumpf.kraeng.kipp));
            // das Einspur legt sich nach innen um atan(a_quer/g) (Cossalter 2006, stationärer Bogen) — keine Feder, ein Gleichgewicht
            else if (G.einspur) {
                z.fWank = -Math.atan(aQ / G.g);
                z.fWankV = 0;
            }
            else fahrFeder(z, "fWank", aQ * (G.cgH / G.W) * G.rollGain, G.k, G.cd, dt, S.nickMax);
            const mH = -Math.abs(aL) * G.heaveA - Math.abs(z.vlong) * G.heaveV;
            fahrFeder(z, "fHub", mH, G.k * G.heaveKMul, G.cd * G.heaveCMul, dt, S.hubMax);
        }
        return z;
    }
    // DER TAKT DES FAHR-SCHRITTS (K1, FAHR.reifen.taktHz): Kraefte, Gier und Geschwindigkeit in n gleichen Unter-Schritten zu
    // hoechstens 1/taktHz s (Welt 60 Hz: vier zu 1/240 s, die Probefahrt je Bild-Zeit); die Lage EINMAL je Aufruf aus der
    // Geschwindigkeit an seinem Ende — so faehrt der Kontakt-Loeser der Welt sie (playerVel × dt): Labor = Welt.
    function fahrKraefte(z, e, G, dt) {
        const n = dt > 0 ? Math.max(1, Math.ceil(dt * G.reifen.taktHz - 1e-9)) : 1;
        // das Rad im Boden (fahrzeug-medium, e.boden = radImBoden des Wirts): wie tief es steht, liest der Stand (fahrEbene); wer den
        // weichen Boden verlässt, steigt aus der Spur — ohne e.boden byte-gleich (das Lab faehrt auf Asphalt)
        if (e && e.boden) z.einsinken = e.boden.z > 0 ? e.boden.z : 0;
        else if (z.einsinken) z.einsinken = 0;
        for (let i = 0; i < n; i++) fahrTakt(z, e, G, dt / n);
        // ── Lage aus der Koerper-Geschwindigkeit (vorwaerts = (cos, −sin), links = (−sin, −cos)) ──
        const cy = Math.cos(z.yaw),
            sy = Math.sin(z.yaw);
        z.x += (z.vlong * cy - z.vlat * sy) * dt;
        z.z += (-z.vlong * sy - z.vlat * cy) * dt;
        z.wheelAng += (z.vlong / G.radR) * dt; // Abrollen ω = v/r (radR > 0: Pflicht des Fahr-Satzes)
        return z;
    }
    // DER SCHRITT DES SCHWIMMENDEN RUMPFS (same.physik.flug#3, `SEGEL_GESETZ` · `bootFahrt`): der Ruderer (Kraft und Leistung, rückwärts
    // gegen die Riemen), das Segel am scheinbaren Wind (der Wind des Wirts e.wind minus die Fahrt; die Schot trimmt der Segler,
    // `segelTrimm`), der Wind auf der Flanke (aW), dann das Wasser halb-implizit (v / (1 + k · dt): stabil, es kehrt die Fahrt nie
    // um) — längs die Haut nach ITTC und der induzierte Widerstand des Schwerts, quer der Lateralplan als Flügel und sein Querstrom.
    // Die Gier folgt dem Ruder (v · tan δ / L) mit `ruderTau`, steht das Boot, dreht der Ruderer es mit einem Riemen. `z.schot`
    // (rad, Vorzeichen = die Lee-Seite) und `z.segelKraft` ([Vortrieb, Querkraft] N) lesen das Bild und die Linse.
    function fahrRumpf(z, e, G, thr, brk, steerIn, aW, dt) {
        const R = G.rumpf,
            S = SEGEL_GESETZ;
        let ax = 0,
            ay = aW;
        if (R.ruder && thr > 0) ax += Math.min(R.ruder.a, R.ruder.p / Math.max(0.1, Math.abs(z.vlong))) * thr;
        if (R.ruder && brk > 0) ax -= Math.min(R.ruder.a, R.ruder.p / Math.max(0.1, Math.abs(z.vlong))) * brk;
        z.schot = 0;
        z.segelKraft = null;
        if (R.segel && e && e.wind) {
            const cy = Math.cos(z.yaw),
                sy = Math.sin(z.yaw);
            const aL = e.wind.x * cy - e.wind.z * sy - z.vlong,
                aQ = -e.wind.x * sy - e.wind.z * cy - z.vlat;
            const V = Math.hypot(aL, aQ);
            if (V > 1e-3) {
                const lee = aQ >= 0 ? 1 : -1;
                const [X, Y, d] = segelTrimm(Math.acos(Math.max(-1, Math.min(1, -aL / V))), 0.5 * FAHR.luft.rho * V * V * R.segel.A, R.segel.fMax);
                ax += X / R.m;
                ay += (lee * Y) / R.m;
                z.schot = lee * d;
                z.segelKraft = [X, lee * Y];
            }
        }
        // DIE KRÄNGUNG: das Moment der Querkraft über dem Hebel gegen das Aufrichten — erst lehnt sich die Mannschaft hinaus (φ = 0,
        // solange ihr Moment reicht), dann trägt die Form: form · sin φ + mann · cos φ = M → φ = asin(M / √(form² + mann²)) −
        // atan(mann / form), höchstens der Kipp-Winkel. Vorzeichen der Wank-Feder: > 0 die rechte Seite tief, das Lee sinkt.
        {
            const K = R.kraeng,
                M = z.segelKraft ? Math.abs(z.segelKraft[1]) * K.arm : 0;
            let phi = 0;
            if (M > K.mann) phi = Math.min(K.kipp, Math.asin(Math.min(1, M / Math.hypot(K.form, K.mann))) - Math.atan2(K.mann, K.form));
            z.krang = z.segelKraft && z.segelKraft[1] > 0 ? -phi : phi;
        }
        z.vlong += (ax + z.vlat * z.yawRate) * dt;
        z.vlat += (ay - z.vlong * z.yawRate) * dt;
        const vL0 = z.vlong,
            vQ0 = z.vlat,
            v = Math.hypot(vL0, vQ0);
        const lg = Math.log10(Math.max(1e5, (Math.abs(vL0) * R.lwl) / S.nu)) - 2;
        const vA = Math.abs(vL0);
        z.vlong = vL0 / (1 + (R.kHaut * (0.075 / (lg * lg)) * vA + (R.kInd * vQ0 * vQ0 + rumpfWelle(R.welle, vA)) / Math.max(0.1, vA)) * dt);
        z.vlat = vQ0 / (1 + (R.kLift * v + R.kQuer * Math.abs(vQ0)) * dt);
        const wSoll = (z.vlong * Math.tan(z.steer)) / G.L + steerIn * S.ruderDreh * Math.max(0, 1 - Math.abs(z.vlong) / R.vmax);
        z.yawRate += (wSoll - z.yawRate) * Math.min(1, dt / S.ruderTau);
        z.aLong = dt > 0 ? (z.vlong - vL0) / dt + ax : 0;
        z.aLat = dt > 0 ? (z.vlat - vQ0) / dt + ay : 0;
        z.slipF = 0;
        z.slipR = 0;
    }
    function fahrTakt(z, e, G, dt) {
        const S = FAHR.schritt;
        const m = G.m,
            L = G.L,
            b = G.b,
            c = G.c,
            g = G.g;
        // SCHAU-2 (rein additiv — ohne e.tiefe byte-gleich, das Lab kennt kein Wasser): e.tiefe = wie tief die Huelle im
        // Wasser steht (m ueber ihrer Unterkante; der Wirt liest die EINE Wasser-Wahrheit am Wagen). Steht es an der
        // Ansaugung, steht der Motor (Wasserschlag, G.wasser, FAHR.wasser): das Gas treibt nicht mehr, und der Gang haelt
        // die Antriebsraeder wie die Handbremse — gesperrt bis zum Reibkreis, am Hang haelt ihn die Ruhe. Vorher trieb nur
        // der Antrieb nicht: unter Vollgas hielt den Wagen keine Ruhe, er rollte am 5°-Ufer mit 0,86 m/s 3 s nach der
        // Ansaugung weiter ins Tiefe.
        const Wg = G.wasser;
        const tW = Wg && e && e.tiefe > 0 ? e.tiefe : 0;
        const motor = !(tW > 0 && tW >= Wg.ansaug);
        // DER RUMPF SCHWIMMT (same.physik.flug#3, rein additiv — ohne G.rumpf byte-gleich): das Wasser trägt ihn, kein Reifen
        const schwimmt = !!(G.rumpf && tW > 0);
        if (G.rumpf && !schwimmt) z.krang = null; // an Land trägt die Feder wieder die Querlast
        const thr = motor && e && e.throttle > 0 ? Math.min(1, e.throttle) : 0;
        const brk = e && e.brake > 0 ? Math.min(1, e.brake) : 0;
        const hand = !!(e && e.hand);
        const steerIn = e && Number.isFinite(e.steer) ? Math.max(-1, Math.min(1, e.steer)) : 0;
        // Lenksaeule: Ziel-Einschlag mit Selbstzentrierung (sf = 1/(1 + v·sfK)); der Lerp dt-ehrlich (60-fps-Basis:
        // bei 60 fps byte-gleich dem Lab-Lerp je Frame).
        const sf = 1 / (1 + (z.speed || 0) * G.sfK);
        const kS = steerIn !== 0 ? G.steerK : G.steerZentrK;
        z.steer += (steerIn * G.maxSteer * sf - z.steer) * (1 - Math.pow(1 - kS, dt * 60));
        const cosN = Math.cos(z.steig || 0) * Math.cos(z.wank || 0); // der Normalkraft-Anteil am Hang
        // DIE NORMALKRAFT JE MASSE (w11-fahrzeug): am Hang der Anteil g · cos; dazu drückt die Bahnkrümmung — die Zentripetal-
        // Beschleunigung v · ω, waagrecht zur Mitte der Kurve — den Wagen in eine überhöhte Fahrbahn (wank < 0: die linke Seite
        // tiefer, die Kurve nach links trägt): N/m = g · cos − v · ω · sin(wank). Fahrt und Rutschen in der Ebene des Hangs drücken
        // nicht. Vorher trug die Kurve auf der Überhöhung nur g · cos θ: der Reifen griff schwächer als auf der Ebene.
        const gN = Math.max(0, g * cosN - z.vlong * z.yawRate * Math.sin(z.wank || 0));
        // DER WIND (wetter.K5, rein additiv — ohne e.wind byte-gleich): die Anstroemung quer im Koerperframe (links =
        // (−sin, −cos) der Gier) minus die Fahrt quer, ihr Quadrat mit Vorzeichen auf die Flanke (G.luft). Am Boden zieht sie
        // wie der Quer-Hangabtrieb (unter Schritttempo haelt sie die Haftung bis zum Reibkreis), im Flug frei.
        let aW = 0;
        if (G.luft && e && e.wind) {
            const wq = -e.wind.x * Math.sin(z.yaw) - e.wind.z * Math.cos(z.yaw) - z.vlat;
            aW = G.luft.kFlanke * wq * Math.abs(wq);
            if (!Number.isFinite(aW)) aW = 0;
        }
        if (z.umgekippt && !z.luft) {
            // AUF DER SEITE (mensch.fahrzeug.form#2) greift kein Reifen: das Blech gleitet mit μ_Seite · g_N gegen die Fahrt, die
            // Gier klingt mit derselben Reibung ab; Gas und Lenkung greifen ins Leere
            const v0 = Math.hypot(z.vlong, z.vlat),
                dv = G.kipp.muSeite * gN * dt,
                k = v0 > dv ? (v0 - dv) / v0 : 0;
            z.aLong = dt > 0 ? (z.vlong * (k - 1)) / dt : 0;
            z.aLat = dt > 0 ? (z.vlat * (k - 1)) / dt : 0;
            z.vlong *= k;
            z.vlat *= k;
            z.yawRate *= k;
            z.slipF = 0;
            z.slipR = 0;
        } else if (schwimmt) {
            fahrRumpf(z, e, G, thr, brk, steerIn, aW, dt);
        } else if (z.luft) {
            // IM FLUG greift kein Reifen: nur der Luftwiderstand; die Gier dreht mit ihrer Rate weiter.
            const aD = -G.dragK * z.vlong * Math.abs(z.vlong);
            z.vlong += (aD + z.vlat * z.yawRate) * dt;
            z.vlat += -z.vlong * z.yawRate * dt;
            if (aW) z.vlat += aW * dt;
            z.aLong = aD;
            z.aLat = aW;
            z.slipF = 0;
            z.slipR = 0;
        } else {
            // ── Schlupfwinkel je Achse (Tiefpass im Nenner → bei Schritttempo stabil) ──
            const vL = z.vlong,
                dn = Math.abs(vL) + G.slipEps,
                sgn = vL >= 0 ? 1 : -1;
            const slipF = Math.atan2(z.vlat + z.yawRate * b, dn) - z.steer * sgn;
            const slipR = Math.atan2(z.vlat - z.yawRate * c, dn);
            z.slipF = slipF;
            z.slipR = slipR;
            // ── Achslasten mit Laengs-Lastverlagerung; am Hang traegt nur der Normal-Anteil ──
            const Wt = m * gN,
                dW = (((z.aLong || 0) * G.cgH) / L) * m;
            const Wf = Math.max(0, Wt * (c / L) - dW),
                Wr = Math.max(0, Wt * (b / L) + dW);
            // ── Reifen-SEITENKRAEFTE (K1): die Kurve mit Spitze D·sin(C·atan(B·α)) × Achslast, D = μ des Reibkreises ──
            // FELD K1 (rein additiv — ohne e.haft byte-gleich, das Lab faehrt auf Asphalt): e.haft (0..1) = der Boden-Faktor
            // des Reibkreises, den der Wirt aus dem ZUSTAND des Bodens liest (fahrzeug.K1: μ seines Stoffs zwischen trocken und
            // nass nach der Naesse der Welt) — auf Gras und nass greift der Reifen seitlich und laengs schwaecher.
            const haft = e && e.haft > 0 && e.haft < 1 ? e.haft : 1;
            const cap = G.maxGrip * G.grip * haft;
            let FlatF = -reifenKraft(G.reifen, G.reifen.bdF, cap, slipF) * Wf;
            let FlatR = -reifenKraft(G.reifen, G.reifen.bdR, cap, slipR) * Wr;
            // ── LAENGS am REIBKREIS: Antrieb, Bremse, Handbremse und Fahrwiderstand sind Reifenkraft — gedeckelt bei μ·N.
            //    Vorher trieb der Motor ungedeckelt: der Supersport stieg 90°, der GT 66,6°; jetzt steht jeder bei tan α = μ.
            //    fahrzeug.K1 (24.10.): der quadratische Fahrwiderstand dragK·v² ist der Deckel des Tempos (das Gleichgewicht
            //    dragK·vmax² = aEngine, bei 50 km/h 0,7 g — das Hundertfache der Luft) und zog bis hierher am Reibkreis
            //    vorbei: er bremste auf jedem Boden gleich und verduennte das μ (GT 50 → 0 km/h bei μ 0,4 gegen μ 1 nur 1,8× so
            //    weit, nass 0,7 nur 1,28×), und auf weichem Grund kappte der Reibkreis den Antrieb unter ihm (auf μ 0,4 kaeme der
            //    GT nicht ueber 35 km/h). Jetzt zieht er ueber die Raeder: die Spitze bleibt auf jedem Boden dieselbe, der
            //    Bremsweg ist v² / 2 (μ·g + Rollwiderstand). Gas, Ausrollen und Lenken auf μ 1 byte-gleich. ──
            // Das Band 100 → 0 trocken: ADAC 2016, über 500 Bremstests, Mittel 36,4 m, Spanne 31,3–47,8 m (Karte 30–50 m).
            let aDrive = 0,
                aGas = 0;
            // mit Strang (`antriebsStrang`): der Zug des Gangs, der Takt schaltet — auch ohne Gas (der Gang des Rollens)
            if (G.strang) aDrive += aGas = motor ? strangTakt(G.strang, z, vL, thr, dt, G.reibung + G.dragK * vL * vL) : 0;
            // DER MUSKEL (`muskel`): das Gas teilt seine LEISTUNG (den Schritt), nie seine Kraft — wer steht oder kriecht, zieht mit
            // seiner Spitze (aEngine: MENSCH_ZUG.spitze, der Zug des Tiers), bis Gas · aLeist / v ihn deckelt. Über aLeist / aEngine
            // (dem Knie der Kraft) dieselbe Zahl wie zuvor. Bis hier teilte das Gas auch die Spitze (und der Muskel hielt dagegen,
            // unten): der Fahrer gibt aus dem Stand höchstens 0,87, und der Daihachiguruma (285 kg, zwei Menschen) zog am Hang von
            // 5,6 % auf dem Weg (Boden fr 0,017) 0,85 · 1,40 − 0,15 · 1,5 = 0,97 m/s² gegen Hang + Rollen + Boden 1,06 — er stand
            // bei 0,02 m/s (der Grenze des Rollens), in der Welt wie im Kern
            else if (thr > 0) aDrive += aGas = G.muskel ? Math.min(G.aEngine, (G.aLeist * thr) / Math.max(0.1, Math.abs(vL))) : Math.min(G.aEngine, G.aLeist / Math.max(0.1, Math.abs(vL))) * thr;
            // DER TRITT IST ANALOG wie das Gas (w16-fahrt-weg): die Bremse verzögert brakeDecel · brk, der Rückwärtsgang zieht
            // aEngine · rueckAntrieb · brk. Bis hier las der Schritt nur brk > 0: jeder Druck bremste voll — der Abzug des Pads
            // (`lt`) war ein Schalter, und der Fahrer der Linie (`fahrerLinie`: im Rest des Reibkreises) wie der Fahrer der Welt
            // traten im Bogen 14 m/s² gegen μ·g, das Heck brach aus. Taste (brk 1) byte-gleich.
            if (brk > 0) aDrive -= (vL > S.bremsV ? G.brakeDecel : motor ? G.aEngine * S.rueckAntrieb : 0) * brk;
            let Fr = aDrive * m - G.dragK * m * vL * Math.abs(vL);
            // DIE SPERRE — EIN Gesetz, zwei Griffe: die gesperrte Achse gleitet auf ihrem Kreis (unten), nie ueber den Stand
            // hinaus (sie haelt, sie schiebt nicht zurueck). Die HANDBREMSE sperrt das Heck. Der WASSERSCHLAG sperrt, was der
            // stehende Motor antreibt: der Antrieb des Kerns greift nach der Achslast an BEIDEN Achsen (FxF = Fr · aF, unten),
            // also sperrt er beide, jede an ihrem μ·N.
            let sperre = 0;
            if (hand) sperre = -G.handDecel * m * sgn;
            else if (!motor && dt > 0) sperre = -Math.min(G.handDecel, Math.abs(vL) / dt) * m * sgn;
            const sperrF = !hand && sperre !== 0;
            // Das Schleppmoment (bzw. das haltende Gespann), STETIG im Zug: der Motor trägt zieht · Antrieb − (1 − zieht) ·
            // Schlepp (Volllast ist netto, geschlossen bremst er — unter Bremse und Handbremse weiter, die Kupplung bleibt; mit
            // dem Rollwiderstand zusammen FAHR.rollDecel: das Ausrollen von gestern bleibt); zieht = das Gas, im Rückwärtsgang
            // voll. Vorher sprang der Schlepp bei Gas 0 → 0,001 von 0,87 auf 0 m/s² und fiel unter der Handbremse fort
            // (Pad-Wagen: Auslauf mit Handbremse 1,088 gegen 0,873 m/s ohne, gate:playtest leib.K5).
            const zieht = brk > 0 && vL <= S.bremsV && motor ? 1 : thr;
            const rollt = Math.abs(vL) > 0.02;
            // DER MUSKEL HÄLT NUR, WAS IHM VORAUSROLLT (`muskel`, Auftrag 4 des Koordinators 6.12.): das Gespann und der Mensch gehen mit
            // Gas thr den Anteil thr ihres Gangs (vmax); langsamer ziehen sie mit allem, was das Gas gibt, und halten nichts — erst was
            // schneller rollt als ihr Schritt, halten sie (über 0,1 · vmax voll). Bis hier hielten sie stets mit (1 − Gas) · zugHalt:
            // der Zieher bremste sich am Hang selbst (oben: 0,15 · 1,5 m/s² bei Gas 0,85). Der Motor (ohne `muskel`) schleppt wie zuvor.
            const haelt = G.muskel && thr > 0 ? Math.min(1, Math.max(0, (Math.abs(vL) - thr * G.vmax) / (0.1 * G.vmax))) : 1;
            if (rollt) Fr -= (1 - zieht) * G.schlepp * m * sgn * haelt;
            // SCHAU 2 (10.10., fahr-bahn) — UNTER SCHRITTTEMPO ROLLT DAS GELENKTE RAD KINEMATISCH: die Gier ist dort
            // kinematisch geblendet (lowBlendV, unten), der Schlupf im Nenner gedaempft (slipEps) — er meldet am Stand den
            // vollen Einschlag als Schlupf, und die gesaettigte Seitenkraft des Vorderrads bremste mit ihrem Laengsanteil
            // die Fahrt, die es nicht gibt: rueckwaerts mit Gegenlenkung stand jeder Wagen (GT eben 0,40 m in 1,3 s). Der
            // Laengsanteil folgt derselben Blende; geradeaus (Einschlag 0) und ueber Schritttempo byte-gleich.
            // ── DIE REIBELLIPSE JE ACHSE (fahrzeug.K1, w28-reibellipse; der Reibkreis der Vektor-Summe von vorrat5-bremsweg je
            //    Achse): Antrieb, Bremse, Handbremse, Schlepp und Fahrwiderstand laufen ueber den Reifen, EIN μ·N-Budget je
            //    Achse. Die Laengskraft verteilt sich nach der Achslast (die Handbremse ganz hinten). Das GEREGELTE Rad (ABS,
            //    ASR) fuehrt mit der Seitenkraft: Antrieb und Bremse nehmen den Rest des Kreises √((cap·W)² − Fy²) — der Wagen
            //    lenkt, waehrend er bremst und zieht. Die GESPERRTE Achse (das Heck unter der Handbremse, beide im
            //    Wasserschlag) gleitet: ihr Wunsch-Vektor faellt auf den Kreis, die Richtung bleibt, und die Achse verliert
            //    die Seitenfuehrung im Mass ihrer Sperre. Vorher teilten sich beide Achsen EINEN Kreis des Wagens: die Handbremse zog am Deckel beider
            //    Achsen (so stark wie die Vollbremsung) und nahm dem Heck einen festen Anteil (handLatMul 0,32) statt seines
            //    Budgets. Geradeaus (keine Seitenkraft) ist die Summe der Kreise der alte Deckel cap · (Wf + Wr): der Bremsweg
            //    bleibt. Ausserhalb wirkt nur der Rollwiderstand (cr · g). ──
            const WS = Wf + Wr;
            const aF = WS > 0 ? Wf / WS : 0.5;
            const FsF = sperrF ? sperre * aF : 0;
            // der Antrieb nur hinten (`antriebHinten`, die GT-Linie): das Gas greift an der Hinterachse, der Rest nach der Last
            // (`antriebVorne`: an der Vorderachse; ohne beide nach der Last — der Allrad)
            const FgH = G.antriebHinten || G.antriebVorne ? aGas * m : 0,
                FxF = (Fr - FgH) * aF + (G.antriebVorne ? FgH : 0) + FsF,
                FxR = Fr - (FxF - FsF) + sperre - FsF;
            // die Kraft der Vorderachse im Koerperframe: ihr Laengsanteil, die Seitenkraft gedreht um den Einschlag — sie, nie ihr
            // Wunsch im Rad, traegt das Budget. Unter Schritttempo ist die Seitenkraft kinematisch (die Blende lowF, unten: der
            // gedaempfte Schlupf meldet am Stand den vollen Einschlag) und zehrt nicht am Budget — sonst nahm sie dem Antrieb
            // rueckwaerts mit Gegenlenkung am 15°-Hang die Kraft (Limousine 3,07 → 2,91 m in 2,5 s).
            const lowF = Math.max(0, Math.min(1, 1 - Math.hypot(z.vlong, z.vlat) / G.lowBlendV));
            const sL = Math.sin(z.steer) * (1 - lowF),
                cL = Math.cos(z.steer);
            const gF = cap * Wf,
                gR = cap * Wr;
            let xF;
            if (sperrF) {
                const fF = Math.hypot(FxF, FlatF * (1 - lowF));
                const kF = fF > gF ? gF / fF : 1;
                xF = FxF * kF;
                FlatF *= kF;
            } else {
                const yF = FlatF * cL * (1 - lowF),
                    rF = Math.sqrt(Math.max(0, gF * gF - yF * yF));
                xF = Math.max(FlatF * sL - rF, Math.min(FlatF * sL + rF, FxF));
            }
            let xR;
            if (sperre) {
                const fR = Math.hypot(FxR, FlatR * (1 - lowF));
                const kR = fR > gR ? gR / fR : 1;
                xR = FxR * kR;
                FlatR *= kR;
            } else {
                const yR = FlatR * (1 - lowF),
                    rR = Math.sqrt(Math.max(0, gR * gR - yR * yR));
                xR = Math.max(-rR, Math.min(rR, FxR));
            }
            let Fx = xF === FxF && xR === FxR ? Fr + sperre : xF + xR;
            // DER ROLLWIDERSTAND IST EINE FUNKTION DES BODENS (fahrzeug-medium): zum Rad selbst (cr · g der Zeit, carPhys) die
            // Verdichtung des weichen Bodens unter ihm — fr = Rc / W (radImBoden, e.boden) × die Normalkraft am Hang. Ohne e.boden
            // (fester Grund, das Lab) byte-gleich.
            const fB = e && e.boden && e.boden.fr > 0 ? e.boden.fr * gN : 0;
            if (rollt) Fx -= (G.reibung + fB) * m * sgn;
            Fx -= FlatF * sL;
            const Fy = FlatF * cL + FlatR;
            // ── Newton-Euler im Koerperframe (mit Rotationskopplung vlat·ω / vlong·ω) ──
            const aLongB = Fx / m,
                aLatB = Fy / m;
            z.aLong = aLongB;
            z.aLat = aLatB;
            z.vlong += (aLongB + z.vlat * z.yawRate) * dt;
            z.vlat += (aLatB - z.vlong * z.yawRate) * dt;
            // ── Gier aus dem Reifenmoment; bei Schritttempo kinematisch geblendet (sonst instabil am Stand) ──
            z.yawRate += ((b * FlatF * Math.cos(z.steer) - c * FlatR) / G.Izz) * dt;
            const spd = Math.hypot(z.vlong, z.vlat);
            const low = Math.max(0, Math.min(1, 1 - spd / G.lowBlendV));
            z.yawRate = z.yawRate * (1 - low) + ((z.vlong * Math.tan(z.steer)) / L) * low;
            // ── QUER-HANGABTRIEB g·sin(wank) zieht zur tiefen Seite; unter Schritttempo haelt ihn die Haftung bis zum
            //    Reibkreis (darueber rutscht der Wagen, die kinematische Blende ruht). Vorher: 0,00 m Abdrift bei 35°. ──
            let aG = -g * Math.sin(z.wank || 0);
            if (aW) aG += aW;
            const aS = cap * g * cosN;
            const rutscht = Math.abs(aG) > aS;
            z.vlat *= 1 - low * (rutscht ? 0 : G.lowLatK);
            z.vlat += (rutscht ? aG : (1 - low) * aG) * dt;
            // ── HALT am Stand ohne Eingabe: die Bremse haelt, solange der Hang unter dem Reibkreis liegt; sonst wirkt
            //    der LAENGS-HANGABTRIEB −g·sin(steig) (vorher je Frame-Zahl ein Kriechen oder freies Rollen). ──
            //    DIE HAFTGRENZE (fahrzeug1 9.12., `haltGrenze`): ohne Eingabe hält die Feststellbremse das Heck — bis μ · N_h dieser
            //    Achse, nie den Reibkreis aller vier (bis hier stand der GT bis tan θ = μ, 45° auf trockenem Grund; R13-H verlangt 20 %).
            //    Kam der Wagen ohne Eingabe zum Stand (`z.parkt`), bleibt das Heck gesperrt, bis Gas oder Tritt es lösen: rutscht er
            //    über der Grenze, gleitet die Achse mit derselben Kraft gegen die Fahrt. Das Gespann hält mit seinem Zug (aS).
            const hangA = g * Math.sin(z.steig || 0);
            if (thr > 0 || brk > 0) z.parkt = false;
            else if (spd < S.haltV) z.parkt = true;
            const aHalt = G.muskel ? aS : haltGrenze(G, z.steig, cap, cosN);
            if (thr === 0 && brk === 0 && spd < S.haltV && Math.abs(hangA) <= aHalt && !rutscht) {
                z.vlong = 0;
                z.vlat = 0;
                z.yawRate *= Math.pow(S.haltGier, dt * 60); // je 1/60 s (im Unter-Schritt dt-ehrlich, K1)
            } else {
                z.vlong -= hangA * dt;
                if (z.parkt && !G.muskel) {
                    const dv = aHalt * dt;
                    z.vlong = Math.abs(z.vlong) <= dv ? 0 : z.vlong - Math.sign(z.vlong) * dv;
                }
            }
            // ── DIE KIPPGRENZE (mensch.fahrzeug.form#2): die Querkraft der Reifen je Masse dreht den Aufbau um die äußere
            //    Radlinie (im Wagen-Rahmen heben sich Fliehkraft und Hangabtrieb bis auf sie auf): Fy / m. Unter Schritttempo
            //    fährt der Wagen kinematisch (dieselbe Blende `low` wie die Gier): dort trägt die Bahn v · ω die Kurve und die
            //    Haftung hält den Hangabtrieb (−aG, ohne Rutschen). Am Reibkreis μ · g_N; über SSF · g_N hebt die innere Spur
            //    ab. Die Bahn allein läge im Einlenken über der Kraft der Reifen (die Welt kippte an der Mess-Wiese bei
            //    0,69–0,95 · SSF · g), Fy allein trüge im Schritttempo den Schräglauf der Blende (der Karren mit 1,6 m/s kippte). ──
            fahrKipp(z, G, (1 - low) * aLatB + low * (z.vlong * z.yawRate - (rutscht ? 0 : aG)), cap * gN, gN, dt);
        }
        if (tW > 0 && !schwimmt) {
            // ── DAS WASSER (SCHAU-2): der Widerstand der getauchten Stirn laengs und der Flanke quer, halb-implizit
            //    (v / (1 + k·|v|·dt): stabil bei jeder Tiefe und jedem Schritt, er kehrt die Fahrt nie um); er zaehlt in
            //    die Beschleunigung, die die Federn neigt (der Bug taucht beim Eintauchen). ──
            const t = Math.min(tW, Wg.dach);
            const vL0 = z.vlong,
                vQ0 = z.vlat;
            z.vlong = vL0 / (1 + Wg.kStirn * t * Math.abs(vL0) * dt);
            z.vlat = vQ0 / (1 + Wg.kFlanke * t * Math.abs(vQ0) * dt);
            if (dt > 0) {
                z.aLong += (z.vlong - vL0) / dt;
                z.aLat += (z.vlat - vQ0) / dt;
            }
        }
        z.yaw += z.yawRate * dt;
        // an Land deckelt das Gesetz des Antriebs; im Wasser kein Deckel — die Welle des Rumpfs bremst ihn (`rumpfWelle`)
        if (!schwimmt) {
            if (z.vlong > G.vmax) z.vlong = G.vmax;
            if (z.vlong < -G.vmax * S.rueckVmax) z.vlong = -G.vmax * S.rueckVmax;
        }
        // NaN-Wand vor dem Gedaechtnis (die Gier bleibt, wo sie war).
        if (!Number.isFinite(z.vlong) || !Number.isFinite(z.vlat) || !Number.isFinite(z.yawRate)) {
            z.vlong = 0;
            z.vlat = 0;
            z.yawRate = 0;
        }
        if (!Number.isFinite(z.steer)) z.steer = 0;
        if (!Number.isFinite(z.yaw)) z.yaw = 0;
        z.speed = Math.hypot(z.vlong, z.vlat); // die Lenksaeule des naechsten Unter-Schritts liest das Tempo
    }
    function fahrSchritt(z, e, G, boden, dt) {
        fahrKraefte(z, e, G, dt);
        return fahrStand(z, G, boden, dt);
    }
    // DIE LEISTUNG EINES WAGENS (w11-fahrzeug, rein additiv): das Tempo nach 90 s Vollgas auf der Ebene (km/h) und die Zeit
    // 0 → 50 km/h (s, null: nie), gefahren vom EINEN Fahr-Schritt — die Lehren-Tafel der Garage zeigt sie je Epoche, die
    // Labor-Linse (G9) richtet die Ordnung der Zeit an ihr.
    function fahrLeistung(P, rezeptId) {
        const G = fahrGesetz(exportDrive(P, rezeptId));
        if (!G) return null;
        const z = fahrZustand(0, 0, 0),
            eben = () => 0,
            e = { throttle: 1 };
        fahrStand(z, G, eben, 0);
        let t50 = null,
            v1 = -1;
        for (let i = 1; i <= 5400; i++) {
            fahrSchritt(z, e, G, eben, 1 / 60);
            if (t50 === null && z.speed * FAHR.kmh >= 50) t50 = i / 60;
            if (i % 60 === 0) {
                if (z.speed - v1 < 0.005) break; // das Tempo steht (< 0,005 m/s je Sekunde)
                v1 = z.speed;
            }
        }
        return { kmh: Math.round(z.speed * FAHR.kmh * 10) / 10, t50: t50 === null ? null : Math.round(t50 * 10) / 10 };
    }
    // ══ DER FAHRER DER LINIE UND DIE PRÜFFAHRT (w11-fahrzeug, rein additiv) ══
    // Die Linie ist der Vertrag des Gelände-Kerns (gelaende-core `bahnNormal`: je `ds` X, Z, PHI, KAPPA, BANK, VZIEL; `stuecke`;
    // `bahnAm(t, x, z, ab)` den Ort darauf) — gereicht als `bahn` mit ihrem `am`. Der Fahrer plant EINMAL das Tempo je Punkt: in
    // der Kurve v² · κ ≤ g · (μ + tan θ) / (1 − μ · tan θ) · FAHRER.reserve (die Überhöhung θ trägt mit), am Kicker das Tempo der
    // Bühne, rückwärts die Bremse (FAHRER.bremse · μ · g) — und lenkt nach dem Punkt voraus (Pure Pursuit, Vorschau
    // FAHRER.vorschau + v · FAHRER.vorschauT); er bremst nur im Rest des Reibkreises neben der Querlast. Rein, ohne Zufall: dieselbe Bahn und derselbe Wagen fahren dieselbe Spur.
    const FAHRER = { reserve: 0.85, bremse: 0.75, vorschau: 6, vorschauT: 0.55, gasK: 0.6, bremsK: 0.35 };
    function fahrerPlan(G, b) {
        const mu = G.maxGrip * G.grip,
            V = new Float64Array(b.N);
        for (let i = 0; i < b.N; i++) {
            const tb = Math.tan(Math.abs(b.BANK[i])),
                k = Math.abs(b.KAPPA[i]);
            V[i] = Math.min(G.vmax, b.VZIEL[i], k > 0 ? Math.sqrt((G.g * FAHRER.reserve * (mu + tb)) / Math.max(0.05, 1 - mu * tb) / k) : Infinity);
        }
        const ab = FAHRER.bremse * mu * G.g;
        for (let r = 0; r < 2; r++)
            for (let i = b.N - 1; i >= 0; i--) {
                const j = i + 1 < b.N ? i + 1 : b.geschlossen ? 0 : i;
                V[i] = Math.min(V[i], Math.sqrt(V[j] * V[j] + 2 * ab * b.ds));
            }
        return V;
    }
    function fahrerLinie(z, G, b, m) {
        if (!m.plan) m.plan = fahrerPlan(G, b);
        const o = b.am(z.x, z.z, m.i >= 0 ? m.i : -1);
        if (!o) return { throttle: 0, brake: 1, steer: 0 };
        m.i = o.i;
        const v = z.speed,
            ld = FAHRER.vorschau + v * FAHRER.vorschauT,
            j = (o.i + Math.round(ld / b.ds)) % b.N,
            alpha = Math.atan2(-(b.Z[j] - z.z), b.X[j] - z.x) - z.yaw,
            a = Math.atan2(Math.sin(alpha), Math.cos(alpha)),
            delta = Math.atan((2 * G.L * Math.sin(a)) / ld),
            // der Deckel des Wirts (m.deckel, m/s: der Wagen vor ihm, `folgeTempo`) — ohne ihn das Tempo des Plans
            soll = Math.min(m.plan[(o.i + 2) % b.N], m.deckel >= 0 ? m.deckel : Infinity),
            rest = Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(z.aLat || 0) / (G.maxGrip * G.grip * G.g), 2))), // der Reibkreis neben der Querlast
            // DAS GAS, DAS DAS TEMPO HÄLT (G11): der Widerstand des Gesetzes bei v — Rollen, Luft, die Steigung unter dem Wagen —
            // und das Schleppmoment, das fahrSchritt mit (1 − Gas) abzieht — geteilt durch den Antrieb bei Vollgas (min(aEngine,
            // aLeist/v)) plus den Schlepp; darüber regelt gasK die
            // Abweichung. Vorher hob ein fester Sockel 0,15 das Gas: der Wagen stand 0,19 m/s unter dem Soll und verlor auf dem
            // Kicker (11°) bis an die Kante 0,6 m/s (23,5 verlangt, 22,97 an der Kante)
            aVoll = antriebVoll(G, v),
            halten = aVoll > 0 ? Math.max(0, (G.reibung + G.dragK * v * v + G.schlepp + G.g * Math.sin(z.steig || 0)) / (aVoll + G.schlepp)) : 0;
        return {
            steer: Math.max(-1, Math.min(1, (delta * (1 + v * G.sfK)) / G.maxSteer)),
            throttle: v < soll + 0.3 ? Math.max(0, Math.min(1, halten + (soll - v) * FAHRER.gasK)) : 0,
            brake: v > soll + 0.3 ? Math.min(rest, (v - soll) * FAHRER.bremsK) : 0,
        };
    }
    // DIE PRÜFFAHRT: `runden` Runden aus dem Stand auf der Bahn `b` über dem Boden `boden` (dt fest) — die Telemetrie je Runde:
    // die Zeit, je Kurve (Stück mit Radius) die größte Querbeschleunigung am Boden und das Tempo im Scheitel, je Flug die Weite und
    // der Landestoß (der Sprung der Vertikalen beim Aufsetzen, m/s), der Federweg (das tiefste Einfedern, die Schritte am Anschlag
    // der Hub-Feder, der größte Nick und Wank),
    // der Anteil der Schritte mit Rädern am Boden, die größte Ablage quer zur Linie und die Spur (ein Abdruck der Lage je 0,5 s —
    // die Wiederholung ist gleich, wenn er gleich ist). Leser: die Garage (die Prüffahrt zeigt sie), die Labor-Linse G11.
    function pruefFahrt(G, b, boden, runden, dt) {
        const z = fahrZustand(b.X[0], b.Z[0], b.PHI[0]),
            m = { i: 0 },
            T = [];
        fahrStand(z, G, boden, 0);
        let t = 0,
            schritt = 0,
            r = null,
            iAlt = 0,
            ab = null,
            spur = 2166136261;
        const neu = () => ({ t0: t, kurven: b.stuecke.filter((st) => st.R < Infinity).map((st) => ({ R: st.R, bank: Math.round((st.bank * 1800) / Math.PI) / 10, aQ: 0, vScheitel: 0 })), fluege: [], hubMin: 0, anschlag: 0, nick: 0, wank: 0, boden: 0, schritte: 0, ablage: 0 });
        r = neu();
        while (T.length < runden && t < 600) {
            const e = fahrerLinie(z, G, b, m),
                warLuft = z.luft === true,
                vy0 = z.vy;
            fahrSchritt(z, e, G, boden, dt);
            t += dt;
            schritt++;
            const o = b.am(z.x, z.z, m.i);
            r.schritte++;
            if (!z.luft) r.boden++;
            r.hubMin = Math.min(r.hubMin, z.fHub || 0);
            if (z.fHub <= 1e-4 - FAHR.schritt.hubMax) r.anschlag++; // die Hub-Feder am Anschlag
            r.nick = Math.max(r.nick, Math.abs(z.fNick || 0));
            r.wank = Math.max(r.wank, Math.abs(z.fWank || 0));
            if (o) r.ablage = Math.max(r.ablage, Math.abs(o.q));
            let k = -1;
            b.stuecke.filter((st) => st.R < Infinity).forEach((st, n) => o && o.i >= st.i0 && o.i < st.i1 && (k = n));
            if (k >= 0 && !z.luft) {
                const K = r.kurven[k],
                    st = b.stuecke.filter((q) => q.R < Infinity)[k];
                K.aQ = Math.max(K.aQ, Math.abs(z.aLat || 0) / G.g);
                if (Math.abs(o.i - (st.i0 + st.i1) / 2) < 1) K.vScheitel = Math.round(z.speed * 10) / 10;
            }
            if (!warLuft && z.luft) ab = [z.x, z.z];
            if (warLuft && !z.luft && ab) r.fluege.push({ weite: Math.round(Math.hypot(z.x - ab[0], z.z - ab[1]) * 10) / 10, stoss: Math.round((z.vy - vy0) * 100) / 100 });
            if (schritt % Math.round(0.5 / dt) === 0) for (const w of [z.x, z.y, z.z]) spur = Math.imul(spur ^ Math.round(w * 1000), 16777619) >>> 0;
            if (o && iAlt > b.N * 0.9 && o.i < b.N * 0.1) {
                r.zeit = Math.round((t - r.t0) * 100) / 100;
                r.kurven.forEach((K) => (K.aQ = Math.round(K.aQ * 100) / 100));
                Object.assign(r, { kontakt: Math.round((r.boden / r.schritte) * 1000) / 1000, hubMin: Math.round(r.hubMin * 1000) / 1000, ablage: Math.round(r.ablage * 100) / 100 });
                T.push(r);
                r = neu();
            }
            if (o) iAlt = o.i;
        }
        return { runden: T, spur };
    }
    // DIE STEHGRENZE (fahrzeug1 9.12.): der steilste Hang, an dem der EINE Fahr-Schritt den Wagen ohne Eingabe hält — gefahren, nie
    // gerechnet: der Wagen steht auf der schiefen Ebene (Bug bergauf bzw. bergab), `haltS` s ohne Eingabe; er hält, solange er
    // weniger als `wegM` rollt (Bisektion über den Winkel). `haft` (0 … 1) der Boden-Faktor des Reibkreises (e.haft des Wirts).
    // → { bergauf, bergab } in Grad. Leser: die Garage (`--mass`), der Selbsttest der Haftgrenze.
    function standGrenze(G, haft, haltS, wegM) {
        const e = haft > 0 && haft < 1 ? { haft: haft } : {},
            T = haltS > 0 ? haltS : 3,
            weg = wegM > 0 ? wegM : 0.05,
            dt = 1 / 60;
        const haelt = (dir, th) => {
            const t = Math.tan(th),
                boden = (x) => dir * x * t,
                z = fahrZustand(0, 0, 0);
            fahrStand(z, G, boden, 0);
            for (let i = 0; i < T / dt; i++) fahrSchritt(z, e, G, boden, dt);
            return Math.hypot(z.x, z.z) < weg;
        };
        const grenze = (dir) => {
            let lo = 0,
                hi = (60 * Math.PI) / 180;
            for (let i = 0; i < 18; i++) {
                const m = (lo + hi) / 2;
                if (haelt(dir, m)) lo = m;
                else hi = m;
            }
            return Math.round(((lo + hi) / 2) * (1800 / Math.PI)) / 10;
        };
        return { bergauf: grenze(1), bergab: grenze(-1) };
    }
    // DIE STUNDE DES LENKERS (mensch.fahrzeug.lenker#1: „1 h: 0 Kollisionen bei Durchsatz und Reisetempo im Band realer Straßen
    // (Zeitlücke 1–3 s, Reisetempo ≥ 80 % des erlaubten), 0 Stillstände ohne Anlass“) — gefahren, nie gerechnet: `n` Wagen des Satzes
    // G auf dem Ring von Sugiyama et al. 2008 (New J. Phys. 10:033001: 230 m Umfang, auf dem 22 Wagen den Stau aus dem Nichts
    // bilden), jeder mit dem EINEN Fahrer der Linie (`fahrerLinie`) unter dem Deckel der sicheren Folge (`folgeTempo`: Zeitlücke T,
    // Abstand s0, Bremse b — dieselben Zahlen wie der Fahrer der Stadt, VERKEHR) und dem EINEN Fahr-Schritt; alle `anlassAlleS` s
    // hält der erste Wagen `anlassS` s (ein Leib quert: der Anlass). Gezählt nach `warmS` s: die Kollision (die Lücke fällt unter 0),
    // der Stillstand ohne Anlass (steht ≥ festS s am Stück, während sein Deckel ≥ 1 m/s trägt), die Netto-Zeitlücke Lücke / v der
    // FOLGENDEN im Reisetempo (v ≥ 80 % des erlaubten, die Folge bindet: ihr Deckel liegt unter dem erlaubten Tempo, Lücke / v ≤ 5 s:
    // HCM 1994 „impeded“), das Reisetempo (Mittel aller Wagen ÷ erlaubt).
    // REIN, Kosten: n · dauer · taktHz Fahr-Takte (11 Wagen, 1 h: 9,5 M) — ein Ruf, keine Welt; `lenkerLauf` fährt dieselbe Stunde in
    // Scheiben (`schritt(k)`: k Schritte, `fertig`, `ergebnis()`), damit ein Leser im Bild sie zwischen zwei Bildern teilt.
    function lenkerStunde(G, o) {
        const l = lenkerLauf(G, o);
        l.schritt(Infinity);
        return l.ergebnis();
    }
    function lenkerLauf(G, o) {
        const O = Object.assign({ n: 11, umfangM: 230, tempo: 8.3, T: 1.5, s0: 2.5, b: 3.5, laenge: 4.5, dauer: 3600, dt: 1 / 20, anlassAlleS: 600, anlassS: 20, warmS: 60, festS: 2 }, o); // prettier-ignore
        const R = O.umfangM / (2 * Math.PI),
            N = Math.round(O.umfangM),
            ds = O.umfangM / N,
            dth = ds / R;
        const b = { N: N, ds: ds, geschlossen: true, X: [], Z: [], PHI: [], KAPPA: [], BANK: [], VZIEL: [], stuecke: [] };
        for (let i = 0; i < N; i++) {
            const th = i * dth;
            b.X.push(R * Math.cos(th));
            b.Z.push(-R * Math.sin(th));
            b.PHI.push(th + Math.PI / 2);
            b.KAPPA.push(1 / R);
            b.BANK.push(0);
            b.VZIEL.push(O.tempo);
        }
        const winkel = (x, z) => {
            const th = Math.atan2(-z, x);
            return th < 0 ? th + 2 * Math.PI : th;
        };
        b.am = (x, z) => ({ i: Math.round(winkel(x, z) / dth) % N, q: R - Math.hypot(x, z), a: 0 });
        const eben = () => 0;
        const W = [];
        for (let k = 0; k < O.n; k++) {
            const th = (2 * Math.PI * k) / O.n,
                z = fahrZustand(R * Math.cos(th), -R * Math.sin(th), th + Math.PI / 2);
            fahrStand(z, G, eben, 0);
            z.vlong = z.speed = Math.min(O.tempo, G.vmax);
            W.push({ z: z, m: { i: -1 }, steht: 0, stand: false, drin: false });
        }
        const Z = { kollisionen: 0, stillstaende: 0, luecken: 0, lueckeMin: Infinity, lueckeMax: 0, wegM: 0, zeitS: 0 };
        const schritte = Math.round(O.dauer / O.dt);
        let s = 0;
        const schritt1 = () => {
            const t = s * O.dt,
                mess = t >= O.warmS,
                anlass = t % O.anlassAlleS >= O.anlassAlleS - O.anlassS;
            const S = W.map((w) => winkel(w.z.x, w.z.z) * R);
            for (let k = 0; k < O.n; k++) {
                const w = W[k],
                    L = W[(k + 1) % O.n],
                    gap = (((S[(k + 1) % O.n] - S[k]) % O.umfangM) + O.umfangM) % O.umfangM - O.laenge,
                    v = Math.max(0, w.z.vlong);
                w.halt = k === 0 && anlass;
                w.m.deckel = w.halt ? 0 : folgeTempo(gap, Math.max(0, L.z.vlong), O.b, O.s0, O.T);
                if (!mess) continue;
                if (gap < 0 && !w.drin) Z.kollisionen++;
                w.drin = gap < 0;
                w.steht = v < 0.1 && w.m.deckel >= 1 ? w.steht + O.dt : 0; // (wer vor einem Anlass steht, steht mit Grund)
                if (w.steht >= O.festS && w.m.deckel >= 1 && !w.stand) Z.stillstaende++;
                w.stand = w.steht >= O.festS && w.m.deckel >= 1;
                if (v >= 0.8 * O.tempo && !w.halt && w.m.deckel < O.tempo && gap / v <= 5) {
                    Z.luecken++;
                    Z.lueckeMin = Math.min(Z.lueckeMin, gap / v);
                    Z.lueckeMax = Math.max(Z.lueckeMax, gap / v);
                }
                Z.wegM += v * O.dt;
            }
            if (mess) Z.zeitS += O.dt;
            for (const w of W) fahrSchritt(w.z, fahrerLinie(w.z, G, b, w.m), G, eben, O.dt);
        };
        const r2 = (x) => Math.round(x * 100) / 100;
        const ergebnis = () => ({
            kollisionen: Z.kollisionen,
            stillstaende: Z.stillstaende,
            zeitluecke_min_s: Z.luecken ? r2(Z.lueckeMin) : null,
            zeitluecke_max_s: Z.luecken ? r2(Z.lueckeMax) : null,
            zeitluecke_reisetempo_pct: Z.zeitS > 0 ? Math.round((1000 * Z.wegM) / (O.n * Z.zeitS * O.tempo)) / 10 : null,
            proben: Z.luecken,
            durchsatzProH: Math.round((3600 * Z.wegM) / Math.max(1e-9, Z.zeitS) / O.umfangM),
        });
        const lauf = {
            fertig: false,
            schritt(k) {
                for (let j = 0; j < k && s < schritte; j++, s++) schritt1();
                lauf.fertig = s >= schritte;
                return lauf;
            },
            ergebnis: ergebnis,
        };
        return lauf;
    }
    // SCHAU 2 (rein additiv) — DER PLATZ (FAHR.platz): traegt die Ebene der vier Raeder den Wagen bei (x, z, yaw), und
    // faehrt er von dort an? Die Anfahrt ist die Laengskraft am Reibkreis (Antrieb min(aEngine · Gang, μ·g·cos θ)) gegen
    // Rollwiderstand und Hangabtrieb g·sin θ, θ die Fallinie der Ebene (steig und wank zusammen); der schwaechere Gang
    // (vorwaerts 1, rueckwaerts rueckAntrieb) zaehlt — der Wagen muss in jede Richtung loskommen. Quer haelt ihn die
    // Haftung, solange die Anfahrt bergauf positiv ist (tan θ < μ). Die Anfahrt faellt mit θ: die GRENZE (fahrPlatzGrenze) ist
    // die Neigung, bei der sie anfahrAnteil der Anfahrt in der Ebene erreicht (Bisektion) — der Platz traegt bis zu ihr, und
    // die Suche des Wirts filtert mit ihr. → { ok, grund, eb, neigung (rad), grenze (rad) }.
    function fahrPlatzAnfahrt(G) {
        const mu = G.maxGrip * G.grip;
        const antrieb = G.aEngine * Math.min(1, FAHR.schritt.rueckAntrieb);
        return function (t) {
            return Math.min(antrieb, mu * G.g * Math.cos(t)) - G.reibung - G.g * Math.sin(t);
        };
    }
    function fahrPlatzGrenze(G) {
        const anfahrt = fahrPlatzAnfahrt(G);
        const soll = FAHR.platz.anfahrAnteil * anfahrt(0);
        if (!(soll > 0)) return 0;
        let lo = 0;
        let hi = Math.PI / 2;
        for (let i = 0; i < 40; i++) {
            const m = (lo + hi) / 2;
            if (anfahrt(m) >= soll) lo = m;
            else hi = m;
        }
        return lo;
    }
    function fahrPlatz(G, boden, x, z, yaw) {
        const eb = fahrEbene(G, boden, x, z, yaw);
        if (!eb) return { ok: false, grund: "ungebaut", eb: null };
        if (!eb.traegt) return { ok: false, grund: "kante", eb: eb };
        const neigung = Math.atan(Math.hypot(Math.tan(eb.steig), Math.tan(eb.wank)));
        const grenze = fahrPlatzGrenze(G);
        const ok = grenze > 0 && neigung <= grenze;
        return { ok: ok, grund: ok ? null : "steil", eb: eb, neigung: neigung, grenze: grenze };
    }
    // F1 (18.10., rein additiv — Praezedenz: kamera) — DIE CHASE-CAM ALS GESETZ: Azimut und Elevation der Kamera hinter dem
    // Wagen, EINE Funktion fuer die Probefahrt (updateChaseCam) UND den Welt-Ritt (_loopCamera). Vorher zwei Kopien, die
    // auseinanderliefen: das Lab federte einstufig auf FAHR.kamera.el zur WELT, die Welt zweistufig zur Fahrbahn (bergab stand
    // die Welt-Elevation unter dem Hang hinter dem Wagen — Befund des Schoepfers 17.10., Spielgang p05 −3,3° ueber der Fahrbahn).
    //   chaseKamera(c, gier, steig, dt, K) — c der Zustand {az, el, elF}: ohne az (frisch) oder dt <= 0 springt die Kamera
    //     hinter den Wagen; gier die Fahrt-Gier (Konvention fahrZustand: der Bug +x nach (cos, −sin)), nicht-finit = sie folgt
    //     nicht (das Lab, solange die Maus sie greift); steig die Steigung des Kerns (Bug hoeher > 0); K = FAHR.kamera bzw.
    //     fahrprofil.kamera. Der Azimut folgt der Gier mit dem Rest 1 − azEase^dt; die Elevation steht K.el ueber der FAHRBAHN
    //     (zur Welt K.el − steig) und folgt ihr als Feder mit Daempfer, zwei Stufen mit dem Rest 1 − elEase^dt (die Ebene der
    //     Raeder springt je Schritt mit jeder Welle, eine Stufe gab den Sprung als Knick der Kamera weiter).
    //     → der Ort der Kamera um die Lage des Wagens {x, y, z} (y traegt K.blickHoehe). REIN + THREE-frei.
    //   H3 (20.10., rein additiv — Praezedenz: F1) — DIE KAMERA ATMET DAS TEMPO: z (fahrZustand) gibt den Tempo-Anteil
    //     |speed|/K.tempoV (≤ 1; w11-fahrzeug 05.11.: das Auge misst die Fahrt — mit dem vmax der Zeit-Achse atmete der GT
    //     (63,8 m/s) bei 10 m/s nur 1,29°, der Schlitten (1,1 m/s) im Schritt voll) und den Drift-Winkel atan2(vlat, max(|vlong|, driftMinV)) — den
    //     Fahrtvektor gegen den Bug, rueckwaerts bleibt die Kamera hinter dem Wagen; beide folgen als Feder (c.tF, c.dF). Der
    //     Arm steht dist·(1 + distV·tF), das FOV waechst um fovPlus = fovV·tF Grad (der Wirt legt es auf seine Ruhe), der Azimut
    //     zielt auf Gier + driftFolge·dF. Ohne z steht die Kamera wie zuvor (tF = dF = 0). DIE MAUS: Gier NaN = sie haelt
    //     (`chaseGreif` dreht c um den Wagen); wird die Gier wieder finit, kehrt der Azimut als Smoothstep in rueckS zurueck
    //     (vorher schnappte er mit azEase in 0,5 s hinter den Wagen, die Welt kannte keinen Orbit im Ritt). Der Smoothstep
    //     liegt als Versatz auf dem GEGLAETTETEN Azimut (c.rueck.az folgt dem Ziel mit azEase wie ohne Maus): am Ende der
    //     Rueckkehr laeuft die Drehrate stetig in die Feder weiter (lag er auf dem Ziel, fiel sie in der Kurve in einem Bild).
    function winkelPi(a) {
        return Math.atan2(Math.sin(a), Math.cos(a));
    }
    // DIE FOLGE IN DER ZEIT DES RIGS (fzk3-drift, 26.10.): jede Feder des Rigs (Azimut, Rueckkehr, Tempo, Drift, Elevation) mit
    // dem Rest 1 − ease^dt, das Ziel zwischen zwei Bildern als Gerade (exakte Loesung, Halteglied 1. Ordnung): e0 der Abstand
    // zum alten Ziel, du dessen Schritt seit dem letzten Bild → der Zuwachs. Der Nachlauf einer Rampe steht ω·τ (τ = −1/ln ease)
    // bei JEDER Bildzeit. Vorher sprang das Ziel am Bildende: der Nachlauf hing an dt (8–33 ms: ±5 %), in der Kurve zitterte
    // der Arm quer zum Wagen (gate:fahr-leben T4, Ruck p95 0,03 m je Bild an Radeon, GTX und headless).
    function chaseFolge(e0, du, dt, ease) {
        const k = 1 - Math.pow(ease, dt);
        return k > 0 ? e0 * k + du * (1 + (k / dt) / Math.log(ease)) : 0;
    }
    // DIE FAHRBAHN IN DER RICHTUNG DES RIGS (K1-Folge, 23.10.): die Neigung der Ebene der Raeder (steig laengs, wank quer, um
    // die Gier) vom Wagen zum Rig bei Azimut az gesehen — hinter dem Wagen (az = gier) −steig. Am gleichmaessigen Hang steht
    // ihr Gefaelle in der Welt still, waehrend steig und wank mit der Gier wandern.
    function chaseFahrbahn(az, gier, steig, wank) {
        const ts = Math.tan(steig),
            tw = Math.tan(wank);
        const gx = ts * Math.cos(gier) - tw * Math.sin(gier),
            gz = -ts * Math.sin(gier) - tw * Math.cos(gier);
        return Math.atan(gz * Math.sin(az) - gx * Math.cos(az));
    }
    function chaseKamera(c, gier, steig, dt, K, z) {
        K = K || FAHR.kamera;
        const st = Number.isFinite(steig) ? steig : 0;
        const wk = z && Number.isFinite(z.wank) ? z.wank : 0;
        const s = z ? Math.min(1, Math.abs(z.speed) / K.tempoV) : 0;
        const drift = z ? Math.atan2(z.vlat, Math.max(Math.abs(z.vlong), K.driftMinV)) : 0;
        const frisch = !Number.isFinite(c.az) || !(dt > 0);
        if (frisch || !Number.isFinite(c.tF)) {
            c.tF = c.tZ = s;
            c.dF = c.dZ = drift;
        } else {
            c.tF += chaseFolge(c.tZ - c.tF, s - c.tZ, dt, K.tempoEase);
            c.dF += chaseFolge(c.dZ - c.dF, drift - c.dZ, dt, K.tempoEase);
            c.tZ = s;
            c.dZ = drift;
        }
        if (Number.isFinite(gier)) {
            const ziel = gier + K.driftFolge * c.dF;
            // das Ziel des letzten Bilds (nach dem Griff der Maus keins: der erste Schritt springt wie zuvor)
            const zVor = Number.isFinite(c.azZ) ? c.azZ : ziel;
            const dZiel = winkelPi(ziel - zVor);
            c.azZ = ziel;
            if (frisch) {
                c.az = ziel;
                c.el = c.elF = c.elZ = K.el + chaseFahrbahn(c.az, gier, st, wk);
                c.rueck = null;
            } else {
                const p0 = chaseFahrbahn(c.az, gier, st, wk);
                if (c.frei) {
                    c.frei = false;
                    c.rueck = { t: 0, d0: winkelPi(c.az - ziel), az: ziel };
                }
                const r = c.rueck;
                if (r) {
                    r.az += chaseFolge(winkelPi(zVor - r.az), dZiel, dt, K.azEase);
                    r.t += dt;
                    const u = Math.min(1, r.t / K.rueckS);
                    c.az = r.az + r.d0 * (1 - u * u * (3 - 2 * u));
                    if (u >= 1) c.rueck = null;
                } else c.az += chaseFolge(winkelPi(zVor - c.az), dZiel, dt, K.azEase);
                // DAS RIG DREHT AUF DER FAHRBAHN (K1-Folge): die Elevation steht K.el ueber der Fahrbahn in SEINER Richtung;
                // dreht der Azimut, tragen el und elF die Neigung dorthin starr mit, die Federn glaetten nur, was der Boden
                // aendert. Vorher zielten sie auf K.el − steig, und in der Hang-Kurve hinkten sie dem wandernden Ziel nach:
                // die Kamera sank am Steilhang (T4) auf p05 8,9° ueber der Ebene des Wagens (main 12,3°, Soll ≥ 10°), jetzt 17,5°.
                const p1 = chaseFahrbahn(c.az, gier, st, wk);
                const elZ = K.el + p1;
                const elVor = Number.isFinite(c.elZ) ? c.elZ + p1 - p0 : elZ;
                c.el = Number.isFinite(c.el) ? c.el + p1 - p0 : elZ;
                c.elF = Number.isFinite(c.elF) ? c.elF + p1 - p0 : c.el;
                const fVor = c.elF;
                c.elF += chaseFolge(elVor - c.elF, elZ - elVor, dt, K.elEase);
                c.el += chaseFolge(fVor - c.el, c.elF - fVor, dt, K.elEase);
                c.elZ = elZ;
            }
        } else if (Number.isFinite(c.az)) {
            c.frei = true;
            c.azZ = c.elZ = NaN;
        }
        const ce = Math.cos(c.el);
        const dist = K.dist * (1 + K.distV * c.tF);
        return {
            x: -Math.cos(c.az) * ce * dist,
            y: K.blickHoehe + Math.sin(c.el) * dist,
            z: Math.sin(c.az) * ce * dist,
            fovPlus: K.fovV * c.tF,
        };
    }
    // chaseGreif(c, dAz, dEl, K) — der Griff der Maus (H3): dreht das Rig um den Wagen, die Elevation zwischen elMin und elMax.
    //   Die Probefahrt (Zug der Maus) und der Welt-Ritt (das mousemove auf state.yaw/pitch) rufen ihn, dazu Gier NaN.
    function chaseGreif(c, dAz, dEl, K) {
        K = K || FAHR.kamera;
        if (!Number.isFinite(c.az)) return;
        c.az += dAz;
        c.el = Math.max(K.elMin, Math.min(K.elMax, c.el + dEl));
    }

    const PARAMS = [
        {
            id: "radstand",
            lab: "Radstand",
            min: 2.2,
            max: 3.8, // der Pickup (F-150 SuperCrew 3,69 m) — vorher 3,4
            step: 0.01,
            grp: "RAHMEN",
            law: "Achsen ±radstand/2 → Radkasten-Mitte",
        },
        {
            id: "spur",
            lab: "Spur",
            min: 1.3,
            max: 1.9,
            step: 0.01,
            grp: "RAHMEN",
            law: "Karosseriebreite = spur/2 + 0.13 (deckt Räder)",
        },
        {
            id: "ueberhangV",
            lab: "Überhang vorn",
            min: 0.4,
            max: 1.2,
            step: 0.01,
            grp: "RAHMEN",
            law: "Nase = Vorderachse + ÜH-V",
        },
        {
            id: "ueberhangH",
            lab: "Überhang hinten",
            min: 0.4,
            max: 1.3,
            step: 0.01,
            grp: "RAHMEN",
            law: "Heck = Hinterachse − ÜH-H · Front unberührt",
        },
        {
            id: "taille",
            lab: "Taillierung",
            min: 0,
            max: 0.2,
            step: 0.005,
            grp: "RAHMEN",
            law: "seitlicher Einzug der Flanke",
        },
        {
            id: "radR",
            lab: "Rad-Radius",
            min: 0.26,
            max: 0.42,
            step: 0.005,
            grp: "STANCE",
            law: "Radkasten-Radius = radR · 1.18",
        },
        {
            id: "fahrhoehe",
            lab: "Bodenfreiheit",
            min: 0.06,
            max: 0.3,
            step: 0.005,
            grp: "STANCE",
            law: "hebt Schweller/Boden → Stance",
        },
        {
            id: "guertel",
            lab: "Gürtellinie",
            min: 0.55,
            max: 1.45, // der Pickup: die Fensterlinie auf der Brüstung des Kastens (1,37 m) — vorher 1,2
            step: 0.01,
            grp: "GREENHOUSE",
            law: "Gürtel = Fenster-Unterkante",
        },
        {
            id: "dach",
            lab: "Dachhöhe",
            min: 1.05,
            max: 2.1,
            step: 0.01,
            grp: "GREENHOUSE",
            law: "Scheiben-Neigung ∝ (Dach − Gürtel)",
        },
        {
            id: "kabineMitte",
            lab: "Kabinen-Mitte",
            min: -0.6,
            max: 0.4,
            step: 0.01,
            grp: "GREENHOUSE",
            law: "Dach-Front/Heck = Mitte ± Länge/2",
        },
        {
            id: "kabineLaenge",
            lab: "Kabinen-Länge",
            min: 1.2,
            max: 2.4,
            step: 0.01,
            grp: "GREENHOUSE",
            law: "länger → mehr Glas, ab Schwelle 4-Türer",
        },
        {
            id: "tumblehome",
            lab: "Tumblehome",
            min: 0,
            max: 0.3,
            step: 0.005,
            grp: "GREENHOUSE",
            law: "Dach-Einzug der Seitenscheibe",
        },
        {
            id: "springRate",
            lab: "Federrate",
            min: 40,
            max: 170,
            step: 1,
            grp: "DYNAMIK · FAHRWERK",
            law: "Winkel = Moment/Steifigkeit · steifer = weniger Nicken · steifer = engerer Radbogen",
        },
        {
            id: "damping",
            lab: "Dämpfung",
            min: 4,
            max: 24,
            step: 0.5,
            grp: "DYNAMIK · FAHRWERK",
            dyn: true,
            law: "ζ = c/2√k · höher = kein Nachschwingen",
        },
        {
            id: "grip",
            lab: "Reifen-Grip",
            min: 0.6,
            max: 1.4,
            step: 0.02,
            grp: "DYNAMIK · FAHRWERK",
            dyn: true,
            uniform: true, // ein Gesetz-Wert (Vertrag §3 B4): kein Bau-Byte, das Fahr-Gesetz liest ihn (reglerGesetz vehicle:grip)
            law: "Reibkreis μ · weniger = früher Drift/Übersteuern",
        },
        {
            id: "epoche",
            lab: "Epoche",
            min: 0,
            max: 5,
            step: 0.05,
            def: 4,
            grp: "EPOCHE",
            law: "Schlitten 0 · Ochsenkarren 1 · Kutsche 2 · Motorwagen 3 · heute 4 · Zukunft 5 — die Form stetig, Rad · Antrieb · Haut · Stoff gestuft (EPOCHE_GESETZ)",
        },
    ];
    // ── KULTUREN: eingefrorener Kontroll-Vektor je Marke (orthogonal zum Typ). Achsen: cEdge Kante↔Fläche · cTension Spannung · cStance Haltung · cGrille Signatur. ──
    const CULTURES = {
        cavallo: {
            lab: "Cavallo",
            fx: { cEdge: 0.15, cTension: 0.85, cStance: 0.72, cGrille: "oval", cLight: "l_oval" },
        }, // Ferrari: Fläche, gespannt, aggressiv-elegant
        toro: { lab: "Toro", fx: { cEdge: 0.9, cTension: 0.45, cStance: 0.95, cGrille: "hex", cLight: "l_hex" } }, // Lamborghini: Keil/Kante, Hexagon
        stern: { lab: "Stern", fx: { cEdge: 0.25, cTension: 0.38, cStance: 0.32, cGrille: "wide", cLight: "l_wide" } }, // Mercedes: ruhige Fläche, würdevoll
        vorsprung: {
            lab: "Vorsprung",
            fx: { cEdge: 0.62, cTension: 0.32, cStance: 0.5, cGrille: "single", cLight: "l_single" },
        }, // Audi: geometrisch, Singleframe
        monolith: {
            lab: "Monolith",
            fx: { cEdge: 0.48, cTension: 0.2, cStance: 0.12, cGrille: "upright", cLight: "l_upright" },
        }, // Rolls: aufrecht, monumental
    };
    const PRESETS = {
        gt: {
            kind: "vehicle",
            lab: "GT",
            // DER GT VON HEUTE AUS DER LINIE (Koordinator 5.12., „2025 trägt noch die alte Preset-Gestalt“): nach dem GT40 (1966)
            // und dem Ford GT (2005) der Mittelmotor-GT der Gegenwart mit flachem Dach — Vorbild Chevrolet Corvette C8 Stingray
            // (ab 2020): L 4 630, B 1 933, H 1 234, Radstand 2 723 mm, Reifen 245/35 R19 · 305/30 R20, 1 654 kg, LT2 6,2-l-V8 mit
            // 369 kW, acht Gänge, 0–60 mph 2,9 s (Wikipedia „Chevrolet Corvette (C8)“), Spitze 312 km/h (ultimatespecs). Der Ford
            // GT der zweiten Reihe (H 1 110 mm) läse im Band der Gattung als Supersportwagen (`GATTUNG_BAND`: GT 1,18–1,34 m) — die
            // C8 bleibt ein GT. Was die Quelle nicht nennt, ist GEWÄHLT. Vorher stand hier der Porsche 992 (Heckmotor, 1,30 m).
            s: {
                radstand: 2.723, // ANGABE (C8: 2 723 mm)
                spur: 1.64, // GEWÄHLT (die Quelle nennt keine Spur; die Räder unter der Hüfte von 1,93 m)
                ueberhangV: 1.04, // ANGABE (C8: vorn 1 037 mm, hinten 875 mm, auto-data.net; vorher 0,97 / 0,94 GEWÄHLT): vorn der Kofferraum vor der Achse, hinten nur Getriebe und Diffusor — das Heck stand als langer Kasten hinter dem Rad
                ueberhangH: 0.87,
                radR: 0.34, // ANGABE (305/30 R20 hinten: 0,346 m; 245/35 R19 vorn 0,327 m)
                felge: 0.75, // ANGABE (20 Zoll: das Horn 0,254 m auf 0,34 m)
                fahrhoehe: 0.1, // GEWÄHLT (Sportwagen 10–14 cm)
                guertel: 0.86, // GEWÄHLT: der Gürtel unter dem flachen Dach
                dach: 1.234, // ANGABE (C8: 1 234 mm)
                kabineMitte: -0.36, // GEWÄHLT nach dem Bild (vorher −0,12; 23a C8 von der Seite): der Fuß der Scheibe über der Hinterkante des Vorderrads (0,36 m hinter der Achse, vorher 0,12 m), die Kabine vor dem Motor, aber nicht über dem Vorderrad
                kabineLaenge: 1.0,
                bSaeule: -0.5, // GEWÄHLT: die Tür endet vor dem Einlass der Flanke
                tumblehome: 0.2,
                flanke: 1.6, // GEWÄHLT nach dem Bild (vorher 2,2, die Vorgabe): die Flanke wölbt sich von der Schulter an — mit 2,2 stand sie als senkrechte Platte
                schulterRund: 2.0, // GEWÄHLT (vorher 2,6, die Vorgabe): die Schulter rund wie an Vantage und C8, keine Kante
                taille: 0.14, // GEWÄHLT nach dem Bild (vorher 0,08; 23a Vantage): die Tür zieht unter der Schulter ein, zwischen den Kotflügeln
                tueren: 2,
                springRate: 100,
                coke: 0.2,
                grilleW: 0.42,
                grilleDrop: 0.29,
                lightH: 0.06,
                roofArc: 0.03,
                pillarCurve: 0.045,
                pillarProfile: 0.024,
                schweller: 0.01, // GEWÄHLT (vorher 0,08): die Unterkante des Blechs 0,11 m über der Straße (C8 um 0,1 m; vorher 0,18 m — der Wagen stand hoch)
                haunch: 0.07, // GEWÄHLT nach dem Bild (vorher 0,04; Vantage): die Hüfte vorn — der Kotflügel wölbt sich über das Vorderrad hinaus
                haunchH: 0.15, // GEWÄHLT nach dem Bild (vorher 0,10; C8, Koordinator 6.12.: „die Schulter über dem Hinterrad muss sichtbar aus der Tür heraustreten“): über dem Hinterrad die Breite 1,93 m (ANGABE), an der Tür schmaler — die Hüfte der Linie
                blechBreite: 0.833, // GEWÄHLT aus der Breite: 1,933 / 2 = (1 + 1,07 · haunchH) · blechBreite (vorher 0,873 bei haunchH 0,10)
                glasBreite: 0.76, // GEWÄHLT nach dem Bild (vorher 0,66): das Seitenglas nahe der Schulter wie an 911, Vantage und Roma (23a) — schmaler lag um die Kanzel ein flacher Sims wie an einer Pritsche
                kabineEinzug: 0.15,
                kroneIn: 0.22,
                cSaeule: 0.5, // GEWÄHLT: hinter dem Seitenglas das Blech über dem Motor
                cBogen: 0.25,
                windshieldRake: 2.3, // GEWÄHLT: die flache Scheibe des Mittelmotor-Wagens (23,5°, im Band des GT)
                backlightRake: 3.0, // GEWÄHLT nach dem Bild (vorher 2,0): das Glas über dem Motor läuft bis 0,56 m vor das Heck (vorher 0,93 m Deck)
                deck: 0.03, // GEWÄHLT (vorher 0,10): das Deck setzt am Fuß der Motor-Scheibe an — höher stand dahinter ein Kasten wie ein Kofferraum
                bugPfeil: 0.2,
                bugStirn: 0.4, // GEWÄHLT
                bugSturz: 1.3,
                heckStirn: 0.8, // GEWÄHLT: das hohe, abgeschnittene Heck
                heckSturz: 0.9,
                radlaufV: 0.01, // GEWÄHLT nach dem Bild (vorher 0,025): der Reifen füllt den Lauf wie an Roma und Vantage (23a), kein dunkler Spalt darüber
                radlaufH: 0.01,
                haube: 0.56, // GEWÄHLT nach dem Bild (vorher 0,62): die Nase liegt tief, die Stirn darunter ist ein schmales Band (Roma, Vantage)
                haubeBogen: 1.0, // GEWÄHLT (vorher 0,7): die Haube fällt gleichmäßig zur Nase
                bugRund: 0.04,
                kotfluegel: 0.12, // GEWÄHLT nach dem Bild (vorher 0,05; Vantage): die Kotflügel stehen als Kuppen über den Rädern, die glatte Haube liegt zwischen ihnen
                lampeH: 0.03, // GEWÄHLT: das Lichtband 6 cm hoch
                leuchteH: 0.025, // GEWÄHLT nach dem Bild (C8): die Heckleuchte ein schmales Band, 5 cm hoch (vorher 12 cm, ein runder Kasten)
                leuchteB: 0.55, // GEWÄHLT: über gut die Hälfte der halben Breite
                leuchteNeig: 0.16, // GEWÄHLT: nach außen steigend wie das Lichtband vorn
                leuchteUm: 0.12, // GEWÄHLT nach dem Bild (23a C8 von hinten): das Band läuft um die Ecke 12 cm in die Flanke
                heckEinzug: 0.28, // GEWÄHLT nach dem Bild (23a C8 von hinten; vorher 0,13 wie an der Nase): das Heck zieht unter den Hüften stark ein
                diffusor: 0.22, // GEWÄHLT nach dem Bild (23a C8 von hinten): das dunkle Feld unten über die Breite, die Endrohre darin
                kiemeOffen: 0.3, // GEWÄHLT nach dem Bild (Koordinator 6.12.; vorher 0,16): der Schlitz oben 30 cm breit — schmaler las er sich von vorn als Strich
                kotfluegelH: 0.05, // GEWÄHLT nach dem Bild (vorher 0,10): die Hüfte hinten über dem Deck (die Linie des GT40) — doppelt so hoch stand sie von hinten als Wanne um das Deck
                schulter: 0.02,
                heckPfeil: 0.25,
                heckHub: 0.06, // GEWÄHLT nach dem Bild (vorher 0,17; 23a C8 von hinten): die Wand des Hecks reicht bis 0,17 m über die Straße, unten der Diffusor (`diffusor`) — höher hob sich die Unterkante, und unter dem dunklen Feld lag das Blech davor als weiße Schürze
                heckRund: 0.03,
                tuerZug: 0.1,
                tuerDach: 0.16, // GEWÄHLT: die Tür schneidet in das Dach wie beim GT40
            },
            // GEWÄHLT: der Motor atmet vor dem Hinterrad (`flankeEinlass`)
            // DAS FLIESSHECK (Koordinator 6.12., „der GT in der Garage gegen 23a“): alle drei GT der Referenz (911 992, Vantage, Roma)
            // tragen das Dach in EINER Linie bis zum Heck, die C8 ihr Motor-Glas bis vor den Spoiler — keiner ein Stufenheck
            // DAS GESICHT DER GEGENWART (Koordinator 6.12., „sieht aus wie ein Auto aus den 90ern“): das Lichtband, das zur Kante des
            // Kotflügels steigt, der Grill als breites Trapez unten (`lampe: "band"`) — wie an Roma, Vantage und C8
            fx: { sig: "hook", cGrille: "oval", flankeEinlass: true, ahn: "renner", linie: "gt", heck: "fliess", lampe: "band" },
            // DIE FAHRWERTE AUS DER QUELLE (wie die Knoten der Linie, `fahrDerZeit`: nur heute): 369 kW (ANGABE) auf 1 654 kg
            // (ANGABE) = 223 kW/t, cw GEWÄHLT (keine Angabe), die Last hinten 60 % (GEWÄHLT, Mittelmotor), das Gas hinten, die
            // Haftung der Sport-Reifen der Gegenwart `grip` 1,3 (GEWÄHLT: 0–60 mph 2,9 s braucht hinten μ ≈ 1,3)
            fahr: { masseKg: 1654, leistung: 223, cw: 0.36, lastHinten: 0.6, grip: 1.3, antriebAchse: "hinten" },
        },
        supersport: {
            kind: "vehicle",
            lab: "Supersport",
            s: {
                leistung: 140, // kW/t (das Antriebs-Gesetz, carPhys)
                // GEWÄHLT (kein Riss mit Maß gelesen — die Gesetze des GT, auf den Keil des Mittelmotor-Wagens gestellt):
                schweller: 0.08,
                bugPfeil: 0.22,
                bugStirn: 0.42,
                bugSturz: 1.3,
                heckStirn: 0.62,
                heckSturz: 0.8,
                cw: 0.35,
                radstand: 2.7,
                spur: 1.66,
                ueberhangV: 1.0, // GEWÄHLT nach ANGABE (Huracán: Länge 4,459 m, Radstand 2,620 m → Überhänge zusammen 1,84 m; vorher 0,60 — der Keil hatte keinen Platz vor dem Rad)
                ueberhangH: 0.84, // GEWÄHLT (der Rest der 1,84 m; vorher 0,70)
                radR: 0.36,
                felge: 0.71, // ANGABE (Mittelmotor-Sportwagen der Gegenwart: 20 Zoll, 245/35 vorn · 305/35 hinten — das Horn 0,254 m)
                fahrhoehe: 0.085,
                guertel: 0.74,
                dach: 1.12,
                kabineMitte: -0.34,
                kabineLaenge: 1.2,
                tumblehome: 0.17,
                taille: 0.13,
                tueren: 2,
                springRate: 135,
                coke: 0.22,
                grilleW: 0.44,
                grilleDrop: 0.24,
                lightH: 0.04,
                roofArc: 0.038,
                pillarCurve: 0.055,
                pillarProfile: 0.03,
                haunch: 0.05,
                windshieldRake: 2.25,
                backlightRake: 2.5,
                radlaufV: 0.03, // Spalt Reifen ↔ Scheitel des Radlaufs vorn, m — GEWÄHLT (kein Foto gelesen)
                radlaufH: 0.03,
                // DIE FLÄCHE (blechRiss) — GEWÄHLT (kein Foto): ein Mittelmotor-Sportwagen der Gegenwart
                haube: 0.55, // GEWÄHLT: der Keil — die Haubenkante 0,55 m
                haubeBogen: 0.9, // GEWÄHLT
                bugRund: 0.02, // GEWÄHLT
                kotfluegel: 0.07, // GEWÄHLT: die Kotflügel über der flachen Haube
                schulter: 0.02, // GEWÄHLT
                haunchH: 0.09, // GEWÄHLT: die Hüften hinten über dem Motor
                heckPfeil: 0.25, // GEWÄHLT
                heckHub: 0.2, // GEWÄHLT: der Diffusor
                heckRund: 0.02, // GEWÄHLT
                grillH: 0.1, // GEWÄHLT
                tuerZug: 0.1, // GEWÄHLT
                cSaeule: 0.45, // GEWÄHLT: hinter dem Seitenglas das Blech über dem Motor (gestalt4)
            },
            // V18.491.151 — first recipe grip≠1 so export gripK = 6*0.85 = 5.1; Lab garage already uses P.grip.
            // GEWÄHLT: der Motor atmet vor dem Hinterrad (`flankeEinlass`)
            // GEWÄHLT: das Leuchtband quer über das Heck (die schmalen Ecken brachen auf der Rundung)
            fx: { sig: "split", grip: 0.85, flankeEinlass: true, ahn: "renner", leuchte: "band", linie: "supersport" },
            // DIE FAHRWERTE AUS DER QUELLE (nur heute, `fahrDerZeit`): Ferrari 458 Italia — 419 kW bei 9 000/min auf 1 485 kg (ADAC
            // Autokatalog, Leergewicht EU) = 282 kW/t, Spitze über 325 km/h, 0–100 km/h unter 3,4 s (Ferrari), cw 0,33 (Ferrari), Gänge
            // 3,08 / 2,19 / 1,63 / 1,29 / 1,03 / 0,84 / 0,69, Achse 5,14 (auto motor und sport, Test 05/2010); Last hinten GEWÄHLT 0,58
            // (Mittelmotor), das Gas hinten, die Haftung der Sport-Reifen `grip` GEWÄHLT 1,2
            fahr: { masseKg: 1485, leistung: 282, cw: 0.33, lastHinten: 0.58, grip: 1.2, antriebAchse: "hinten" },
        },
        limousine: {
            kind: "vehicle",
            lab: "Limousine",
            s: {
                leistung: 57, // kW/t (das Antriebs-Gesetz, carPhys)
                cw: 0.27,
                radstand: 3.05,
                spur: 1.6,
                ueberhangV: 0.85, // GELESEN (Mercedes S-Klasse V222, Seitenansicht: 0,84 m; vorher 0,88)
                ueberhangH: 1.15, // GEWÄHLT nach GELESEN (V222: 1,29 m bei 5,30 m Länge — die Gattung bleibt in ihrem Band, Länge 5,05 m; vorher 1,00)
                radR: 0.34,
                felge: 0.71, // ANGABE (W222: 245/45 R19 — das Horn 0,241 m)
                fahrhoehe: 0.14,
                guertel: 1.0, // GELESEN als Verhältnis (V222: Gürtel 1,035 m bei Dach 1,50 m = 0,69; vorher 0,92)
                dach: 1.46, // GEWÄHLT im Band (V222 ANGABE 1,496 m; vorher 1,42)
                kabineMitte: -0.56, // GELESEN als Anteil am Radstand (V222 Seitenansicht, 380 px/m, ± 0,04 m: Dachvorderkante 0,447 · Radstand hinter der Vorderachse, Dachhinterkante 0,92; vorher −0,5)
                kabineLaenge: 1.44, // GELESEN (wie oben; vorher stand der Windschutz-Fuß 0,38 m hinter der Achse, am V222 0,231 · Radstand = 0,70 m)
                bSaeule: -0.33, // GELESEN (B-Säule 0,609 · Radstand hinter der Vorderachse; vorher −0,5: Vordertür 1,56 m, Hintertür 0,56 m)
                tumblehome: 0.11,
                taille: 0.07,
                tueren: 4,
                springRate: 82,
                coke: 0.11,
                grilleW: 0.45,
                grilleDrop: 0.15,
                lightH: 0.058,
                roofArc: 0.022,
                pillarCurve: 0.032,
                pillarProfile: 0.014,
                haunch: 0.02,
                windshieldRake: 1.43, // GELESEN (Fuß 0,231 → Dachkante 0,447 · Radstand über die Glashöhe)
                backlightRake: 1.35, // der Fuß der Heckscheibe bleibt, wo er stand (gelesen 1,12 · Radstand hinter der Vorderachse)
                cSaeule: 0.34, // GELESEN (W222: das Seitenglas endet am Gürtel über der Hinterachse, die Heckscheibe fußt 0,40 m dahinter — die C-Säule ist Blech, das Stufenheck liest sich)
                schweller: 0.13, // GELESEN (V222: Unterkante der Tür 0,28 m ± 0,07 über der Straße)
                bugStirn: 0.43, // GELESEN (V222, tiefen-korrigiert ± 0,04; roh 0,53)
                bugSturz: 0.5, // GELESEN (± 0,05 m je m, Stirn bis Haubenkante)
                heckStirn: 0.66, // GELESEN (tiefen-korrigiert ± 0,04; roh 0,74)
                heckSturz: 0.43, // GELESEN (bis zum Gürtel)
                radlaufV: 0.058, // Spalt Reifen ↔ Scheitel des Radlaufs vorn, m — GELESEN (V222, ± 0,01)
                radlaufH: 0.097,
                // DIE FLÄCHE (blechRiss) — GELESEN am V222 (Seitenansicht, 380 px/m), wo nicht GEWÄHLT
                haube: 0.84, // GELESEN: die Haubenkante 0,88 m am Vorbild, auf den Gürtel der Gattung gestellt
                haubeBogen: 1.4, // GELESEN: die lange Haube fällt erst vor der Kante
                bugPfeil: 0.2, // GEWÄHLT
                kotfluegel: 0.02,
                schulter: 0.08, // GELESEN: die Schulterkante 0,08 m unter der Scheibe
                schulterKante: 0.3,
                flanke: 2.5,
                heckPfeil: 0.22, // GEWÄHLT
                heckHub: 0.1,
                heckRund: 0.015, // GELESEN: das Deck des Kofferraums bricht an der Abrisskante
                grillH: 0.33, // GELESEN: der Grill 0,45–0,8 m
                leuchteH: 0.06,
                leuchteB: 0.45,
                tuerZug: 0.03,
            },
            // gestalt4: der Rahmen der Fenster blank (W222: Chrom rundum, die B-Säule schwarz im Glas) — GELESEN
            fx: { sig: "blade", dlo: "chrom" },
            // DIE FAHRWERTE AUS DER QUELLE (nur heute): Mercedes S 500 (W222, kurz) — 335 kW auf 1 955 kg (ADAC, Leergewicht EU) =
            // 171 kW/t, Spitze 250 km/h abgeregelt (ADAC; die Abregelung ist der Brauch der deutschen Hersteller, GEWÄHLT), 0–100 km/h
            // 4,8 s (ADAC), cw 0,27 (ultimatespecs); 700 Nm bei 1 800–3 500/min, 7G-TRONIC PLUS 4,377 / 2,859 / 1,921 / 1,368 / 1 /
            // 0,82 / 0,728, Achse 2,65 (die US-Ausführung desselben Antriebs, carspecs.us); Last GEWÄHLT 50/50, das Gas hinten
            fahr: { masseKg: 1955, leistung: 171, cw: 0.27, lastHinten: 0.5, antriebAchse: "hinten", abgeregelt: 250 },
        },
        kompakt_fwd: {
            kind: "vehicle",
            lab: "Kompakt-FWD",
            s: {
                leistung: 31, // kW/t (das Antriebs-Gesetz, carPhys)
                cw: 0.31,
                radstand: 2.64, // ANGABE (VW Golf 8: Radstand 2,636 m, Länge 4,284 m; vorher 2,60)
                spur: 1.55,
                ueberhangV: 0.82, // GELESEN (Golf 8 Seitenansicht, auf die ANGABE Länge − Radstand = 1,65 m verteilt; vorher 0,72)
                ueberhangH: 0.83, // GELESEN (wie vorn; vorher 0,52 — das Heck endete am Rad)
                radR: 0.31, // GELESEN (Golf 8: statischer Radius 0,31 m)
                felge: 0.7, // ANGABE (Golf 8: 225/45 R17 — das Horn 0,216 m)
                fahrhoehe: 0.135,
                guertel: 0.95, // GELESEN (Golf 8: Unterkante der Seitenscheibe 0,946 m; vorher 0,92)
                dach: 1.46, // ANGABE (Golf 8: 1,456 m; gelesen 1,444)
                kabineMitte: -0.29, // GELESEN (Golf 8 Seitenansicht, 452,6 px/m am Radstand, ± 0,04: B-Säule 1,61 m hinter der Vorderachse; vorher −0,10)
                kabineLaenge: 0.9, // GELESEN (Dachvorderkante 1,16 m hinter der Vorderachse — der Windschutz-Fuß steht 0,39 m HINTER ihr, der Wagen trägt eine Haube; vorher 1,2: Fuß über der Achse, das Bild eines Vans)
                tumblehome: 0.1,
                taille: 0.05,
                tueren: 4,
                springRate: 92,
                coke: 0.1,
                grilleW: 0.3,
                grilleDrop: 0.2,
                lightH: 0.052,
                roofArc: 0.02,
                pillarCurve: 0.028,
                pillarProfile: 0.012,
                haunch: 0.015,
                windshieldRake: 1.5, // GELESEN (0,75 m Lauf über 0,46–0,51 m Höhe; vorher 1,6)
                backlightRake: 0.78, // GELESEN (Golf 8: Heckscheibe unter dem Spoiler → Fuß 0,8 m je m; vorher 0,62 von der Spoilerkante)
                dachSpoiler: 0.11, // GELESEN (Golf 8: der Dachspoiler steht 0,11 m über die Scheibe hinaus, ein dunkler Schlitz darunter)
                heckAbsatz: 0.08, // GEWÄHLT nach dem Bild (vorher 0,15 — der Absatz las sich als Ladefläche eines Kombis; der Scheibenfuß trifft die geneigte Klappe über `heckSturz`; gelesen 0,15 scheinbar, 0,29 tiefen-korrigiert)
                cSaeule: 0.95, // GELESEN (Golf 8: hinter der Hintertür ein kleines festes Glas, dann die breite D-Säule über dem Hinterrad bis zur Klappe; vorher 0,65 — das Eckfenster las sich als Kombi)
                cBogen: 0.15, // GELESEN: die Säule lehnt oben nach vorn
                schweller: 0.13, // GELESEN (Golf 8: Unterkante der Tür 0,264 m über der Straße)
                bugStirn: 0.51, // GELESEN (Golf 8, tiefen-korrigiert ± 0,04; roh 0,59)
                bugSturz: 0.59, // GELESEN (± 0,05 m je m)
                heckStirn: 0.62, // GELESEN (Golf 8: die Oberkante des Stoßfängers; vorher 0,56 tiefen-korrigiert — gestalt4: das Heck zieht unter den Leuchten ein, die Klappe darüber steht schräg)
                heckSturz: 0.37, // GELESEN (± 0,05)
                radlaufV: 0.045, // Spalt Reifen ↔ Scheitel des Radlaufs vorn, m — GELESEN (Golf 8, ± 0,01)
                radlaufH: 0.056,
                // DIE FLÄCHE (blechRiss) — GELESEN am Golf 8 (Seitenansicht, 452,6 px/m am Radstand), wo nicht GEWÄHLT
                haube: 0.8, // GELESEN: die Haubenkante über den Lampen 0,81 m
                haubeBogen: 1.3, // GELESEN: die Haube steigt gewölbt zum Windschutz
                bugRund: 0.03,
                bugPfeil: 0.15, // GEWÄHLT
                kotfluegel: 0.015, // GELESEN: die Kotflügel bündig mit der Haube
                schulter: 0.1, // GELESEN: die Schulterkante (Tornado-Linie) 0,1 m unter der Scheibe, bis über die Leuchten
                schulterKante: 0.45, // GELESEN: die Schulter ist eine harte Kante
                flanke: 2.6,
                heckPfeil: 0.18, // GEWÄHLT
                heckHub: 0.1, // GELESEN: die Unterkante am Heck 0,1 m über dem Schweller
                heckRund: 0.01, // GELESEN: die Klappe bricht hart unter der Heckscheibe
                grillH: 0.12, // GELESEN: der Grill ein Schlitz zwischen den Lampen
                leuchteH: 0.07, // GELESEN: die Leuchten 0,8–0,96 m, unter der Kante
                leuchteB: 0.45,
                tuerZug: 0.03,
            },
            fx: { sig: "c", heck: "steil", ahn: "klein" },
            // DIE FAHRWERTE AUS DER QUELLE (nur heute): VW Golf 8 1.5 TSI — 110 kW bei 5 000/min auf 1 331 kg (ADAC, Leergewicht EU) =
            // 83 kW/t, 250 Nm ab 1 500/min, Spitze 224 km/h, 0–100 km/h 8,5 s (ADAC), cw 0,275 (VW Newsroom); die sechs Gänge GEWÄHLT
            // (keine Quelle), Last hinten GEWÄHLT 0,38 (Frontmotor), das Gas vorn
            fahr: { masseKg: 1331, leistung: 82.6, cw: 0.275, lastHinten: 0.38, antriebAchse: "vorne" },
        },
        suv: {
            kind: "vehicle",
            lab: "SUV",
            s: {
                leistung: 52, // kW/t (das Antriebs-Gesetz, carPhys)
                cw: 0.37,
                radstand: 2.85,
                spur: 1.64,
                ueberhangV: 0.82,
                ueberhangH: 0.86,
                radR: 0.41,
                felge: 0.68, // ANGABE (L460: 285/40 R22 — das Horn 0,279 m)
                fahrhoehe: 0.22,
                guertel: 1.14, // GELESEN als Verhältnis (Range Rover L460: Gürtel 1,28 m bei Dach 1,82 m = 0,70; vorher 1,06)
                dach: 1.66,
                kabineMitte: -0.33, // GELESEN als Anteil am Radstand (L460 Seitenansicht, 367 px/m, ± 0,04 m: B-Säule 0,616 · Radstand hinter der Vorderachse; vorher −0,22)
                kabineLaenge: 0.86, // GELESEN (Dachvorderkante 0,466 · Radstand hinter der Vorderachse; vorher 1,2)
                tumblehome: 0.08,
                taille: 0.04,
                tueren: 4,
                springRate: 68,
                coke: 0.07,
                grilleW: 0.4,
                grilleDrop: 0.09,
                lightH: 0.072,
                roofArc: 0.013,
                pillarCurve: 0.016,
                pillarProfile: 0.008,
                haunch: 0.026,
                windshieldRake: 1.31, // GELESEN (Windschutz-Fuß 0,228 · Radstand = 0,65 m hinter der Vorderachse; vorher 0,24 m — die Kabine stand über dem Rad, davor ein Eckfenster)
                backlightRake: 0.68, // GELESEN (L460: die Heckscheibe fällt 0,68 m je m, Gürtel bis Spoilerkante; vorher 0,40). Die Heckwand darunter steht senkrecht bis zum Gürtel: kein `heckSturz`
                schweller: 0.19, // GELESEN (L460: lackierte Unterkante der Tür 0,405 m − ANGABE Bodenfreiheit 0,219 m)
                bugStirn: 0.82, // GELESEN als Verhältnis (L460: Stirn senkrecht bis 0,90 m bei Dach 1,82 m)
                bugSturz: 0.55, // GELESEN (± 0,05 m je m, Stirn bis Haubenkante)
                radlaufV: 0.066, // Spalt Reifen ↔ Scheitel des Radlaufs vorn, m — GELESEN (L460, ± 0,015)
                radlaufH: 0.039,
                // DIE FLÄCHE (blechRiss) — GELESEN am L460 (Seitenansicht, 367 px/m), wo nicht GEWÄHLT
                haube: 0.98, // GELESEN: die Haubenkante 1,1 m am Vorbild, auf den Gürtel der Gattung gestellt
                haubeBogen: 1.6, // GELESEN: die Haube flach, sie fällt erst vor der Kante
                bugRund: 0.04,
                bugPfeil: 0.15, // GEWÄHLT
                kotfluegel: 0.01, // GELESEN: die Haube bündig mit den Kotflügeln (Muschelhaube)
                schulter: 0.04, // GELESEN: die hohe Schulter knapp unter der Scheibe
                schulterKante: 0.35,
                flanke: 3.2, // GEWÄHLT: die Flanke steiler, der Schnitt eckiger
                schulterRund: 3.4,
                kroneIn: 0.07,
                heckPfeil: 0.14, // GEWÄHLT
                heckHub: 0.12,
                grillH: 0.24, // GELESEN: der Grill 0,7–0,95 m
                leuchteH: 0.1, // GELESEN: die Leuchten schmal und hoch an den Ecken
                leuchteB: 0.2,
                tuerZug: 0.02,
            },
            // die Radläufe mit dunkler Kunststoff-Lippe (`radlaufLippe`) — GELESEN am L460
            fx: { sig: "brow", heck: "steil", radlaufLippe: "dunkel" },
            // DIE FAHRWERTE AUS DER QUELLE (nur heute): Range Rover P400 (L460, kurz) — 294 kW auf 2 454 kg (Land Rover, Technische
            // Daten 22MY, Leergewicht EU) = 120 kW/t, 550 Nm bei 2 000–5 000/min, Spitze 242 km/h, 0–100 km/h 5,8 s, cw ab 0,32, ZF
            // 5,5 / 3,52 / 2,2 / 1,72 / 1,317 / 1 / 0,823 / 0,64, Achse 3,55 (ebd.); Last GEWÄHLT 50/50, Allrad; die Spitze 242 liegt
            // unter dem Gleichgewicht seiner Leistung (268 km/h): abgeregelt (GEWÄHLT, die Quelle sagt es nicht)
            fahr: { masseKg: 2454, leistung: 120, cw: 0.32, lastHinten: 0.5, abgeregelt: 242 },
        },
        // DIE GATTUNG LIEFERWAGEN (fahrzeug-gattungen, rein additiv — Karte 2 mensch.fahrzeug.gestalt#1): der KASTEN, den ein
        // Betrachter am Umriss von SUV und Kleinwagen trennt — die Kabine vorn (kurze Haube, Windschutz steil 0,3), eine Tür je
        // Seite, dahinter die geschlossene Wand des Laderaums bis ans steile Heck (`kasten`: Seitenfeld und Hecktür tragen Blech,
        // kein Glas), das Dach zwei Meter hoch über einem Gürtel auf Brusthöhe (die Regler-Bänder `dach` und `guertel` reichen
        // dafür bis 2,1 und 1,2), kleine Räder bei mäßiger Bodenfreiheit; steif gefedert für die Last, schwacher Motor je Tonne.
        // Derselbe Wagen MIT Glas rundum (vier Türen, Dach 1,75) las im Bild als zweiter SUV — die Linse A7 nennt den Zwilling.
        transporter: {
            kind: "vehicle",
            lab: "Transporter",
            s: {
                leistung: 30, // kW/t (das Antriebs-Gesetz, carPhys)
                cw: 0.36,
                radstand: 3.28, // ANGABE (Opel Vivaro C, Länge M: Radstand 3,275 m, Länge 4,959 m; vorher 3,30)
                spur: 1.66,
                ueberhangV: 0.86, // GELESEN (Vivaro Seitenansicht, auf die ANGABE Länge − Radstand = 1,68 m verteilt; vorher 0,70)
                ueberhangH: 0.82, // GELESEN (wie vorn; vorher 0,95)
                radR: 0.33,
                felge: 0.65, // ANGABE (Vivaro: 215/60 R17 — das Horn 0,216 m)
                fahrhoehe: 0.16,
                guertel: 1.21, // GELESEN (Vivaro: Unterkante der Seitenscheibe 1,21 m ± 0,015; vorher 1,15)
                dach: 1.94, // ANGABE (Vivaro: 1,89–1,94 m; gelesen 1,863; vorher 2,00)
                kabineMitte: 0.15,
                kabineLaenge: 1.21,
                tumblehome: 0.04,
                taille: 0.02,
                tueren: 2,
                springRate: 112,
                coke: 0.04,
                grilleW: 0.42,
                grilleDrop: 0.26, // GELESEN (Vivaro: die Oberkante des Grills 0,95 m, unter den Lampen)
                lightH: 0.07,
                roofArc: 0.008,
                pillarCurve: 0.01,
                pillarProfile: 0.006,
                haunch: 0.01,
                windshieldRake: 1.0,
                schweller: 0.085, // GELESEN (Vivaro: Unterkante der Türen 0,245 m über der Straße)
                bugStirn: 0.87, // GELESEN (Vivaro, tiefen-korrigiert ± 0,04: die Front steht senkrecht bis 0,87 m)
                bugSturz: 0.74, // GELESEN (± 0,06 m je m, Scheinwerfer-Fläche bis Haubenkante)
                heckStirn: 1.16, // GELESEN (das Heck steht senkrecht bis 1,16 m)
                heckSturz: 0.12, // GELESEN (darüber bis zur Dachkante)
                radlaufV: 0.061, // Spalt Reifen ↔ Scheitel des Radlaufs vorn, m — GELESEN (Vivaro C, ± 0,015)
                radlaufH: 0.061,
                // DIE FLÄCHE (blechRiss) — GELESEN am Vivaro C (Seitenansicht), wo nicht GEWÄHLT
                haube: 1.15, // GELESEN: die kurze Haube beginnt 1,15 m über der Straße
                haubeBogen: 1.0,
                bugRund: 0.06,
                bugPfeil: 0.18, // GEWÄHLT
                kotfluegel: 0.01,
                schulter: 0.06,
                flanke: 4.5, // GELESEN: die Flanken fast senkrecht
                schulterRund: 3.0,
                kroneIn: 0.05,
                heckPfeil: 0.1, // GEWÄHLT: das Heck ein Kasten
                heckHub: 0.04,
                grillH: 0.15, // GELESEN: der Grill-Schlitz unter den Lampen
                leuchteH: 0.2, // GELESEN: die Leuchten hoch an den Ecken, 0,78–1,2 m
                leuchteB: 0.14,
                tuerZug: 0,
            },
            fx: { sig: "blade", heck: "steil", kasten: true, ahn: "liefer" },
            // DIE FAHRWERTE AUS DER QUELLE (nur heute): Opel Vivaro C 2.0 Diesel — 110 kW bei 4 000/min auf 1 801 kg (ADAC, Kombi M,
            // Leergewicht EU) = 61 kW/t, 370 Nm bei 2 000/min, Spitze 182 km/h, 0–100 km/h 12,6 s (ADAC); die sechs Gänge GEWÄHLT, cw
            // GEWÄHLT 0,33, Last hinten GEWÄHLT 0,42, das Gas vorn
            fahr: { masseKg: 1801, leistung: 61.1, cw: 0.33, lastHinten: 0.42, antriebAchse: "vorne" },
        },
        // DIE GATTUNG PICKUP (Wort des Schöpfers 5.12.: „Pickup z. B. auch noch fehlend“; rein additiv): eine Kabine auf dem
        // Leiterrahmen, dahinter die OFFENE LADEFLÄCHE — die Wanne der Fläche hinter der Kabine (`ladeflaeche`, blechRiss: Bordwände
        // bis zur Brüstung, der Boden auf `ladeBoden`, vorn die Stirnwand, hinten die Heckklappe) mit ihrem eigenen Teil (`bauLadeflaeche`:
        // Riefen, Radkästen, Kappen, Fuge, Trittstoßfänger). Vorbild Ford F-150 der 14. Generation, SuperCrew mit 5,5-ft-Kasten, 4x2 —
        // ANGABE nach Ford, „2024 F-150 Technical Specifications“ (fromtheroad.ford.com): Radstand 145,4 in, Länge 232,0 in, Kabinen-
        // höhe 75,4 in, Spur 67,9 / 68,3 in, Überhang 37,4 / 49,2 in, Bodenfreiheit 8,2 in, Front bis Kabinen-Rückwand 155,6 in,
        // offene Klappe über der Straße 32,9 in, Kasten innen 67,1 in lang, 21,4 in hoch, 50,6 in zwischen den Radkästen; Reifen
        // 275/65 R18. Aus der Form folgt der Rest: die Masse aus dem Umriss (carPhys), der hohe Schwerpunkt aus Bodenfreiheit und Dach,
        // die Blattfedern hinten steif für die Last; der Motor der V8 „Coyote“ (`MOTOR_BAU.pickup`), Hinterradantrieb (Ford: Front-
        // motor, Hinterrad Standard). Im frühen Motorwagen trägt er seinen AHN (`pritsche`): das Model T Runabout mit Pick-up-Kasten 1925.
        pickup: {
            kind: "vehicle",
            lab: "Pickup",
            s: {
                leistung: 48, // kW/t (das Antriebs-Gesetz, carPhys) — GEWÄHLT zwischen Transporter und SUV: 298 kW (Ford 5.0 V8: 400 hp) auf die schwere Form
                cw: 0.45, // GEWÄHLT (Kasten und Kabine: kein Hersteller nennt ihn)
                radstand: 3.69, // ANGABE (Ford F-150 SuperCrew 5,5 ft: 145,4 in = 3,693 m)
                spur: 1.73, // ANGABE (67,9 / 68,3 in = 1,725 / 1,735 m)
                ueberhangV: 0.95, // ANGABE (37,4 in = 0,950 m)
                ueberhangH: 1.15, // ANGABE (49,2 in = 1,250 m bis zum Trittstoßfänger, der 0,10 m hinter der Klappe steht; Länge 232,0 in = 5,893 m)
                radR: 0.4, // ANGABE (275/65 R18: Ø 0,815 m), statisch ≈ 0,40 m
                felge: 0.56, // ANGABE (18-in-Felge: das Horn 0,229 m)
                fahrhoehe: 0.21, // ANGABE (Bodenfreiheit 8,2 in = 0,208 m)
                guertel: 1.37, // ANGABE abgeleitet: die Brüstung des Kastens 32,9 + 21,4 in = 1,379 m — die Fensterlinie der Kabine läuft auf ihr
                dach: 1.92, // ANGABE (Kabinenhöhe 4x2 75,4 in = 1,915 m)
                kabineMitte: -0.275, // ANGABE abgeleitet: die Kabinen-Rückwand 155,6 in = 3,952 m hinter der Front (backX −1,155)
                kabineLaenge: 1.65, // GEWÄHLT (Dachvorderkante 1,3 m hinter der Vorderachse: die lange Haube des Pickups)
                bSaeule: -0.02, // GEWÄHLT: Vordertür 1,2 m, Hintertür bis an die Rückwand (SuperCrew)
                tumblehome: 0.05,
                taille: 0.01,
                tueren: 4,
                springRate: 128, // GEWÄHLT: Blattfedern hinten auf der Starrachse (Ford: „Leaf spring/solid axle“) — steif für die Last
                coke: 0.02,
                grilleW: 0.62,
                grilleDrop: 0.12,
                lightH: 0.11,
                roofArc: 0.01,
                pillarCurve: 0.01,
                pillarProfile: 0.006,
                haunch: 0.012,
                windshieldRake: 1.2, // GEWÄHLT: 40° über der Waagrechten
                backlightRake: 0.1, // die Heckscheibe steht fast senkrecht in der Rückwand
                cSaeule: 0.16,
                cBogen: 0.04,
                schweller: 0.24, // GEWÄHLT: die Unterkante der Türen 0,45 m über der Straße (der Rahmen trägt die Kabine hoch)
                bugStirn: 0.78, // GEWÄHLT: die Stirn senkrecht — der Grill reicht von der Stoßstange bis unter die Haube
                bugSturz: 0.1,
                bugRund: 0.015,
                bugPfeil: 0.07,
                haube: 1.3, // GEWÄHLT: die Haubenkante 1,3 m über der Straße
                haubeBogen: 2.2, // die Haube flach, sie fällt erst vor der Kante
                kotfluegel: 0.01,
                schulter: 0.06,
                schulterKante: 0.3,
                flanke: 4.2, // die Flanken fast senkrecht (der Kasten)
                schulterRund: 3.2,
                kroneIn: 0.05, // die Brüstung des Kastens 5 cm breit
                heckStirn: 1.38,
                heckSturz: 0,
                heckRund: 0.01,
                heckPfeil: 0.05, // die Heckklappe eben, die Ecken knapp gerundet
                heckHub: 0.08,
                deck: 0.012, // die Brüstung des Kastens auf dem Fuß der Heckscheibe
                radlaufV: 0.075, // GEWÄHLT: der Lauf weit über dem Rad (Federweg des Rahmens)
                radlaufH: 0.08,
                grillH: 0.42,
                leuchteH: 0.2, // die Rückleuchten senkrecht in den Ecken der Bordwände
                leuchteB: 0.15,
                tuerZug: 0,
                ladeBoden: 0.836, // ANGABE (offene Klappe über der Straße 32,9 in)
                bordwand: 0.045, // GEWÄHLT: die Bordwand doppelwandig 4,5 cm
                stirnwand: 0.12, // GEWÄHLT: Stirnwand und Spalt zur Kabine — der Kasten innen 67,1 in lang (ANGABE)
                klappe: 0.11, // GEWÄHLT: die Heckklappe 11 cm dick
            },
            fx: { sig: "c", heck: "stufe", ladeflaeche: true, ahn: "pritsche", radlaufLippe: "dunkel" },
            // DIE FAHRWERTE AUS DER QUELLE (nur heute): Ford F-150 5.0 V8 4x2 SuperCrew — 298 kW (400 hp, Ford „2024 F-150 Technical
            // Specifications“) auf 2 143 kg (gewogen, Car and Driver 2018, 5.0 4x2 SuperCrew) = 139 kW/t, Spitze 171 km/h abgeregelt,
            // 0–60 mph 5,5 s (ebd., mit 1 ft Rollout); 10R80 4,696 / 2,985 / 2,146 / 1,769 / 1,52 / 1,275 / 1 / 0,854 / 0,689 / 0,636
            // (Ford), Achse 3,31 (eine der drei Achsen des 5.0, Ford-Anhängerführer 2024; GEWÄHLT); cw GEWÄHLT 0,45, Last hinten
            // GEWÄHLT 0,43, das Gas hinten
            fahr: { masseKg: 2143, leistung: 139, cw: 0.45, lastHinten: 0.43, antriebAchse: "hinten", abgeregelt: 171 },
        },
        // DIE GATTUNG BOOT (fahrzeug-gattung, rein additiv — Karte 2 mensch.fahrzeug.gestalt#1): das Ruder-Skiff aus dem Gesetz des
        // Rumpfs (`bootRumpf`): sein Maß fällt aus Welle und Last (`fx.welle`, `fx.last` — der Wirt stempelt die Welle seines
        // Gewässers), kein Rad, der Ruderer als Antrieb. Die Regler s sind der Grund, den `gattungForm` mit dem Rumpf überschreibt.
        boot: {
            kind: "vehicle",
            lab: "Ruderboot",
            s: { leistung: 0, cw: 0.9, radstand: 2.76, spur: 1.3, ueberhangV: 0.92, ueberhangH: 0.92, radR: 0.26, fahrhoehe: 0.06, guertel: 0.55, dach: 1.05, kabineMitte: 0, kabineLaenge: 2.3, tumblehome: 0, taille: 0, tueren: 0, springRate: 60 },
            fx: { sig: "c", heck: "steil", topo: "boot", rad: "keins", antrieb: "ruder", haut: "offen", welle: 0.1, last: 200 },
        },
        // DIE GATTUNG LEITERWAGEN (fahrzeug-gattung, rein additiv): der Wagen des Hofs vor dem Motor — Speichenräder frei neben dem
        // Kasten (hinten Ø 1,28 m, vorn × 0,83), Spur 1,47 m über die Naben, die Leitern 0,75 m über dem Boden, das Pferd an der
        // Deichsel (`muskel("zugtier")`). Sein Maß steht in fx (die Regler-Bänder sind die des Motorwagens von heute).
        karren: {
            kind: "vehicle",
            lab: "Leiterwagen",
            s: { leistung: 0, cw: 1.1, radstand: 2.2, ueberhangV: 0.55, ueberhangH: 0.6, fahrhoehe: 0.3, kabineMitte: 0, kabineLaenge: 2.0, tumblehome: 0, taille: 0, tueren: 0, springRate: 120 },
            fx: { sig: "c", heck: "steil", topo: "karren", rad: "speiche", radFrei: true, antrieb: "zugtier", haut: "offen", spur: 0.95, radR: 0.64, radVorn: 0.83, guertel: 1.63, dach: 1.75, ladung: "heu" },
        },
        // DIE EINSPUR-GATTUNGEN (w28-motorrad-kern, EINSPUR-GESETZ): derselbe Bauplan, die Gattung setzt Rahmen-Geometrie
        // (Radstand, Lenkkopf, Gabel-Offset, Heck-Kick), Stance (Räder, Bodenfreiheit, Sitz), das Ergonomie-Dreieck (Tank,
        // Lenker, Rasten), Verkleidung und Motor; die Maße des Wirts leitet einspurForm ab. leistung kW/t über Fahrzeug und
        // Fahrer (carPhys), cw über der Stirnfläche Breite × Höhe.
        motorrad_supersport: {
            kind: "vehicle",
            lab: "Motorrad Supersport",
            s: { leistung: 430, cw: 0.36, radstand: 1.44, lenkkopf: 24.2, gabelOffset: 0.032, heckKick: 17, radRv: 0.31, radRh: 0.32, reifenH: 0.155, scheibeV: 0.32, scheibeH: 0.22, bodenfrei: 0.15, sitzhoehe: 0.84, tankL: 0.52, tankH: 1.05, lenkerH: 0.97, lenkerX: 0.02, rastenX: -0.18, rastenH: 0.4, springRate: 125 },
            fx: { einspur: true, topo: "einspur", verk: "voll", motor: "reihe", kuehl: 1, moKultur: "klinge", scheinwerfer: scheinwerferAm(1.44) },
        },
        motorrad_naked: {
            kind: "vehicle",
            lab: "Motorrad Naked",
            s: { leistung: 360, cw: 0.5, radstand: 1.44, lenkkopf: 24.5, gabelOffset: 0.035, heckKick: 13, radRv: 0.31, radRh: 0.32, reifenH: 0.155, scheibeV: 0.32, scheibeH: 0.22, bodenfrei: 0.16, sitzhoehe: 0.82, tankL: 0.5, tankH: 1.07, lenkerH: 1.08, lenkerX: 0.15, rastenX: -0.15, rastenH: 0.36, springRate: 105 },
            fx: { einspur: true, topo: "einspur", verk: "naked", motor: "reihe", kuehl: 1, moKultur: "klinge", scheinwerfer: scheinwerferAm(1.44) },
        },
        motorrad_cafe: {
            kind: "vehicle",
            lab: "Motorrad Café",
            s: { leistung: 230, cw: 0.48, radstand: 1.45, lenkkopf: 26.5, gabelOffset: 0.048, heckKick: 3, radRv: 0.325, radRh: 0.32, reifenH: 0.155, scheibeV: 0.31, scheibeH: 0.22, bodenfrei: 0.15, sitzhoehe: 0.79, tankL: 0.6, tankH: 1.0, lenkerH: 0.93, lenkerX: 0.05, rastenX: -0.22, rastenH: 0.35, springRate: 85 },
            fx: { einspur: true, topo: "einspur", verk: "cafe", motor: "twin", kuehl: 0, moKultur: "legende", scheinwerfer: scheinwerferAm(1.45) },
        },
        motorrad_cruiser: {
            kind: "vehicle",
            lab: "Motorrad Cruiser",
            s: { leistung: 200, cw: 0.62, radstand: 1.63, lenkkopf: 32, gabelOffset: 0.052, heckKick: 2, radRv: 0.34, radRh: 0.325, reifenH: 0.155, scheibeV: 0.3, scheibeH: 0.292, bodenfrei: 0.13, sitzhoehe: 0.69, tankL: 0.55, tankH: 0.92, lenkerH: 1.12, lenkerX: 0.34, rastenX: 0.38, rastenH: 0.3, springRate: 68 },
            fx: { einspur: true, topo: "einspur", verk: "cruiser", motor: "v2", kuehl: 0, moKultur: "eisen", scheinwerfer: scheinwerferAm(1.63) },
        },
        motorrad_adventure: {
            kind: "vehicle",
            lab: "Motorrad Adventure",
            s: { leistung: 280, cw: 0.58, radstand: 1.52, lenkkopf: 26, gabelOffset: 0.054, heckKick: 14, radRv: 0.35, radRh: 0.33, reifenH: 0.155, scheibeV: 0.305, scheibeH: 0.276, bodenfrei: 0.26, sitzhoehe: 0.87, tankL: 0.55, tankH: 1.12, lenkerH: 1.18, lenkerX: 0.18, rastenX: -0.05, rastenH: 0.33, springRate: 90 },
            fx: { einspur: true, topo: "einspur", verk: "adv", motor: "boxer", kuehl: 1, moKultur: "kante", scheinwerfer: scheinwerferAm(1.52) },
        },
        // DIE KLASSEN DES ARMEN WARMEN ORTS (`einspurKlasse`, B25): Hersteller-Daten Honda Super Cub C100 (1958) Radstand 1 180 mm,
        // Reifen 2.25-17 (R 0,273 m, B 57 mm), Trommeln 110 mm, Sitz 760 mm, 4,5 PS · Honda Activa (Indiens meistverkaufter Roller,
        // Linie der Vespa 1946) Radstand 1 260 mm, 90/90-12 und 90/100-10 (R 0,233 / 0,217 m), Trommeln 130 mm, Sitz 692 mm,
        // 7,8 PS. Leistung im Maß des Naked (360 ↔ 117 PS). Keine Zeile in `FLOTTE`: sie fährt nur, wo `einspurKlasse` sie wählt.
        motorrad_unterbein: {
            kind: "vehicle",
            lab: "Motorrad Unterbein",
            s: { leistung: 14, cw: 0.7, radstand: 1.18, lenkkopf: 26.5, gabelOffset: 0.03, heckKick: 2, radRv: 0.273, radRh: 0.273, reifenV: 0.057, reifenH: 0.057, scheibeV: 0.11, scheibeH: 0.11, trommelV: 1, trommelH: 1, bodenfrei: 0.13, sitzhoehe: 0.76, tankL: 0.3, tankH: 0.9, lenkerH: 1.0, lenkerX: 0.12, rastenX: -0.05, rastenH: 0.25, springRate: 40 },
            fx: { einspur: true, klasse: true, topo: "einspur", verk: "unterbein", motor: "twin", kuehl: 0, moKultur: "legende", rahmenForm: "unterbein", tankForm: "keiner", beinschild: 1, scheinwerfer: scheinwerferAm(1.18) },
        },
        motorrad_roller: {
            kind: "vehicle",
            lab: "Motorroller",
            s: { leistung: 24, cw: 0.75, radstand: 1.26, lenkkopf: 27, gabelOffset: 0.03, heckKick: 0, radRv: 0.233, radRh: 0.217, reifenV: 0.09, reifenH: 0.09, scheibeV: 0.13, scheibeH: 0.13, trommelV: 1, trommelH: 1, bodenfrei: 0.14, sitzhoehe: 0.69, tankL: 0.3, tankH: 0.85, lenkerH: 1.0, lenkerX: 0.1, rastenX: 0.15, rastenH: 0.2, springRate: 35 },
            fx: { einspur: true, klasse: true, topo: "einspur", verk: "roller", motor: "twin", kuehl: 0, moKultur: "legende", rahmenForm: "unterbein", tankForm: "keiner", beinschild: 1, haube: 1, scheinwerfer: scheinwerferAm(1.26) },
        },
    };
    // ── DIE FLOTTE (fahrzeug-gattungen, rein additiv): welche Gattungen eine Stadt fährt, ist Gesetz des Kerns — die Gattungen
    // sind seine Fahrzeug-Rezepte (`GATTUNGEN`, nie eine Tafel im Wirt), ihr Anteil am Bestand die Zeile `FLOTTE` (Größenordnung
    // des Pkw-Bestands nach Segment: Klein-/Kompaktwagen gut ein Drittel, SUV ein Viertel, Mittelklasse ein Fünftel, Transporter
    // ein Zehntel, Sportwagen wenige Prozent). `flotte(n, same)` legt n Wagen nach dem größten Rest auf die Anteile und
    // mischt die Folge mit dem Samen der Stadt — dieselbe Stadt, dieselbe Flotte.
    // DIE ROLLE MIT LAST (Koordinator 5.12.): der Pickup trägt keinen Anteil am Bestand — ihn fährt, wer Last fährt: der Bauer
    // (Hof, Scheune, Gärtnerei), der Handwerker (Schmiede, Werkstatt, Gerberei, Backhaus), der Händler mit Last (Kaufhaus, Kontor,
    // Speicher). `flotte(n, same, rollen)`: `rollen[w]` ist die Nutzung des Hauses (fachwerk BAU_NUTZUNG) des Wagens w — trägt
    // sie Last (`LAST_ROLLE`), fährt der Wagen den Pickup, sonst die Gattung, die der Anteil ihm gibt. Ohne `rollen` byte-gleich.
    // Leser: der Verkehr der Siedlung (`_verkehrAnlegen`), der Vorrat der Platte (`_foundryLibraryConfig`).
    const LAST_ROLLE = Object.freeze(["hofhaus", "hofhaus_pastas", "scheune", "gaertnerei", "schmiede", "werkstatt", "gerberei", "backhaus", "kaufhaus", "kontor", "speicher"]);
    const GATTUNGEN = Object.keys(PRESETS).filter((k) => PRESETS[k].kind === "vehicle");
    const FLOTTE = { kompakt_fwd: 0.34, suv: 0.24, limousine: 0.18, transporter: 0.12, gt: 0.07, supersport: 0.05 };
    function flotte(n, same, rollen, ort) {
        n = Math.max(0, Math.floor(n));
        const ids = GATTUNGEN.filter((k) => FLOTTE[k] > 0);
        const sum = ids.reduce((a, k) => a + FLOTTE[k], 0);
        const roh = ids.map((k) => (n * FLOTTE[k]) / sum);
        const zahl = roh.map(Math.floor);
        let rest = n - zahl.reduce((a, b) => a + b, 0);
        const folge = ids.map((_, i) => i).sort((a, b) => roh[b] - zahl[b] - (roh[a] - zahl[a]) || a - b);
        for (let j = 0; rest > 0; j++, rest--) zahl[folge[j % folge.length]]++;
        const out = [];
        ids.forEach((k, i) => {
            for (let c = 0; c < zahl[i]; c++) out.push(k);
        });
        let h = (same >>> 0) ^ 0x9e3779b9;
        for (let i = out.length - 1; i > 0; i--) {
            h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d) >>> 0;
            h = Math.imul(h ^ (h >>> 12), 0x297a2d39) >>> 0;
            const j = ((h ^ (h >>> 15)) >>> 0) % (i + 1);
            [out[i], out[j]] = [out[j], out[i]];
        }
        if (Array.isArray(rollen)) for (let w = 0; w < out.length; w++) if (LAST_ROLLE.includes(rollen[w])) out[w] = "pickup";
        // DAS EINSPURIGE AM ORT (platz3 12.12., B25): `ort` { jahr, winter, sommer } — die Gegenwart und das Klima des Orts. Von n
        // Plätzen fahren round(n · einspurAnteil) ein Motorrad (`EINSPUR_GATTUNGEN`), nie ein Platz mit Last; welche, sagt der
        // Same je Platz. Ohne `ort`, vor dem Motor oder bei einem Anteil unter einem halben Platz byte-gleich.
        const k = ort ? Math.round(out.length * einspurAnteil(ort.jahr, ort)) : 0;
        if (k > 0) {
            const frei = [];
            for (let w = 0; w < out.length; w++) if (out[w] !== "pickup") frei.push([einspurMisch(same, w), w]);
            frei.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
            for (let i = 0; i < Math.min(k, frei.length); i++) {
                const w = frei[i][1];
                out[w] = einspurKlasse(ort, einspurMisch(same ^ 0x27d4eb2f, w) / 4294967296) || EINSPUR_GATTUNGEN[einspurMisch(same ^ 0x5bd1e995, w) % EINSPUR_GATTUNGEN.length]; // prettier-ignore
            }
        }
        return out;
    }
    // DER EINSPURIGE ANTEIL (platz3 12.12., B25; GLIED D6/Aufbau): welcher Teil der Motor-Plätze eines Orts ein Motorrad fährt, ist
    // eine Funktion seiner Gegenwart und seines Klimas — die Fahr-Saison (der Teil des Jahrs über 10 °C, `saisonAnteil`) mal dem
    // Abstand zur Sättigung mit dem Auto (die Dichte `motorDichte`, 1970 = 1): wo das Auto noch selten ist, fährt die Saison fast
    // ganz einspurig, im gesättigten Bestand bleibt der Sockel. Vor dem Motorrad (Daimler Reitwagen 1885, Serie Hildebrand & Wolfmüller
    // 1894) 0. Quelle: Seasia Stats 2024 — Vietnam 96 % der Haushalte mit Motorrad (Indonesien 88, Thailand 69); KBA 1.1.2024 —
    // Krafträder 4,78 Mio von 60,68 Mio Kfz = 7,9 % bei der Saison Deutschlands (DWD 1991–2020: Januar 0,9 °C, Juli 18,3 °C).
    // Leser: `flotte` (der Verkehr der Siedlung, `_verkehrAnlegen` und `_flotteSprosse`). Noch nicht gelesen: der Wohlstand des Orts
    // (fachwerk `DP.wohl` reist nicht im Plan) — die Dichte liest das Jahr allein.
    const EINSPUR_GATTUNGEN = Object.freeze(GATTUNGEN.filter((k) => PRESETS[k].fx && PRESETS[k].fx.einspur && !PRESETS[k].fx.klasse));
    // DIE KLASSE NACH WOHLSTAND UND KLIMA (B25, GLIED D6/Aufbau): wo der Ort arm ist (`ort.wohl`, sonst die Dichte des Autos seiner
    // Zeit `motorDichte`, 1970 = 1) und warm (die Fahr-Saison `saisonAnteil` über drei Viertel des Jahrs), fährt nicht die Gattung
    // der Flotte, sondern das kleine Einspur: der Roller mit seinem Anteil, sonst das Unterbein. Quellen: ICCT 2025 (Vietnam) —
    // Zweiräder über 90 % des Bestands; SIAM FY2024-25 (Indien) — Zweiräder 77 % der Verkäufe, davon Motorräder 61 %, Roller 39 %.
    // Vor ihrem Antritt (`GATTUNG_AB`: Vespa 1946, Super Cub 1958) und am reichen oder kühlen Ort null — die Gattung bleibt byte-gleich.
    const EINSPUR_KLASSE = Object.freeze({ wohl: 0.5, saison: 0.75, roller: 0.39 });
    function einspurKlasse(ort, u) {
        if (!ort || !Number.isFinite(ort.winter) || !Number.isFinite(ort.sommer)) return null;
        const j = +ort.jahr,
            wohl = Number.isFinite(ort.wohl) ? ort.wohl : motorDichte(j);
        if (!(wohl < EINSPUR_KLASSE.wohl) || !(saisonAnteil(ort.winter, ort.sommer) >= EINSPUR_KLASSE.saison)) return null;
        const k = u < EINSPUR_KLASSE.roller ? "motorrad_roller" : "motorrad_unterbein";
        return j >= gattungAb(k) ? k : null;
    }
    const EINSPUR = Object.freeze({ ab: 1894, hoch: 0.96, satt: 0.079, saisonDe: [0.9, 18.3], schwelleC: 10 });
    function saisonAnteil(winter, sommer) {
        const t = EINSPUR.schwelleC;
        if (!(sommer > winter)) return winter >= t ? 1 : 0;
        const c = (t - (winter + sommer) / 2) / ((sommer - winter) / 2);
        return Math.acos(Math.max(-1, Math.min(1, c))) / Math.PI;
    }
    function einspurAnteil(jahr, klima) {
        const j = +jahr;
        if (!(j >= EINSPUR.ab) || !klima || !Number.isFinite(klima.winter) || !Number.isFinite(klima.sommer)) return 0;
        const tief = EINSPUR.satt / saisonAnteil(EINSPUR.saisonDe[0], EINSPUR.saisonDe[1]);
        return saisonAnteil(klima.winter, klima.sommer) * (EINSPUR.hoch - (EINSPUR.hoch - tief) * Math.min(1, motorDichte(j)));
    }
    // DER NERV DES ANTEILS (Ratsche): auf dem Anteil `a`, den die Flotte am Ort `ort` setzte — vor dem Motorrad nie über 0, nie über
    // dem Band der Quelle (96 %), im gesättigten Bestand nie unter dem Sockel der Saison. → null still | Grund mit Wert und Schwelle.
    function einspurAnteilHaelt(ort, a) {
        if (!ort || !(+ort.jahr >= EINSPUR.ab)) return a > 0 ? "einspurig " + a + " vor " + EINSPUR.ab + " (Soll 0, Jahr " + (ort && ort.jahr) + ")" : null; // prettier-ignore
        if (!(a <= EINSPUR.hoch)) return "einspurig " + a + " über dem Band " + EINSPUR.hoch + " (Seasia 2024)";
        const s = saisonAnteil(ort.winter, ort.sommer),
            sockel = (s * EINSPUR.satt) / saisonAnteil(EINSPUR.saisonDe[0], EINSPUR.saisonDe[1]);
        if (!(a >= sockel - 1e-12)) return "einspurig " + a + " unter dem Sockel " + sockel + " der Saison " + s + " (KBA 2024)";
        return null;
    }
    function einspurMisch(same, w) {
        let h = ((same >>> 0) ^ Math.imul(w + 1, 0x9e3779b1)) >>> 0;
        h = Math.imul(h ^ (h >>> 16), 0x85ebca6b) >>> 0;
        h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35) >>> 0;
        return (h ^ (h >>> 16)) >>> 0;
    }
    // ── DER WAGEN DES ORTS (Koordinator 5.12., „Der Wagen liest die Epoche seines Orts“ — und „die alten Epochen sehen alle gleich
    // aus … in den frühen Jahrhunderten gab es sicher kulturelle Unterschiede“): ein Fahrzeug der Welt ist eine Funktion von
    // ROLLE × ZEIT × KULTUR × Same — `wagenFuer(gattung, jahr, saat, kultur)` nimmt die Gattung, die die Flotte dem Platz gibt
    // DIE LAST DES FERNEN OSTENS FÄHRT DAS TIER (Nami 6.12.): der 大八車 erst nach dem Meireki-Brand 1657 und nur in Edo, Owari,
    // Sunpu (ja.wikipedia 大八車 GELESEN) — vorher und in China zieht der Ochse oder Büffel die Last (Rolle pickup); Japan um 1880
    // fährt seine Last im 牛車 (Ayame San 1892, Elstner Hilton 1914), der 大八車 bleibt dort der kleine Karren
    // (`flotte`: ihre ROLLE), das Jahr des Orts (seine Gegenwart, plan.jahr + spanne), einen Samen des Wagens und den Kulturraum
    // des Orts (`kultur`: die Region des Plans — fachwerk REGION_HIST: mitteleuropa · alpin · mediterran · nordisch · fernost · antik
    // — oder einer der Archetypen der Tafel fachwerk KULTUR, `KULTUR_RAUM`; ohne ihn Mitteleuropa) und nennt, was dort fährt:
    // { rezept, ov (der Stempel: die Zeit-Achse `epoche` oder die Zeile `fuhrwerk`; null = der Bau des Rezepts, byte-gleich), stufe }.
    // DIE ROLLE ist die Funktion der Gattung, die über die Zeit bleibt — sie wählt, was eine Zeit für diese Arbeit baute:
    //   transporter  die Last: der Kasten groß, der Zug stark (Ochse), die Räder tragen (Ochsenkarren, Leiterwagen, Plaustrum)
    //   limousine    die Leute: der Kasten mit Sitz und Dach (der Wagen der Standarte von Ur, Carpentum, Kobelwagen, Kutsche)
    //   suv          die Reise über Land: große Räder rollen über Furche und Stein (der Rollwiderstand fällt mit dem Durchmesser),
    //                Raum für Leute und Gepäck (der zweirädrige Karren, die Raeda, der Planwagen)
    //   kompakt_fwd  das Kleine: der Mensch zieht oder ein Tier allein (Handkarren, Gig, Karjol, Rikscha)
    //   gt           schnell zu zweit: leicht, zwei Räder, ein Pferd (die Plattform von Ur, das Cisium, der keltische Wagen, Kalesche,
    //                Phaeton, Stolkjerre)
    //   pickup       die Last des Bauern, Handwerkers, Händlers (`LAST_ROLLE`): der Kastenkarren auf einer Achse, ein Tier (der Karren
    //                des Hofs, der sizilianische Karren, das Daihachiguruma) — mit Motor erst ab 1925
    //   supersport   das Schnellste der Zeit: das Kleinste über dem Rad (der Sattelwagen von Tell Agrab, die Biga des Circus, der
    //                Kriegswagen der Zhou, das Biroccio, das Sulky)
    // DIE ZEIT — die Grenzen der Verbreitung, nie die Stufen-Jahre der Achse:
    //   · das Rad: das Gefäß von Bronocice, um 3500 v. Chr. (davor die Schleife, für jede Rolle);
    //   · das Speichenrad: die Wagen-Gräber von Sintaschta und Kriwoje Osero, um 2000 v. Chr. (davor das Scheibenrad);
    //   · das Mittelalter ab 500 (GEWÄHLT: das Ende Westroms 476 — mit ihm fallen Carpentum, Raeda, Cisium aus dem Bild);
    //   · die Kutsche nördlich der Alpen ab 1550 (de.wikipedia „Kutsche“: der Kobelwagen weicht dem gefederten Kasten im 16. Jh.);
    //   · die leichten Wagen der Feder ab 1800 (Obadiah Elliotts elliptische Feder, Patent 1804: Gig, Phaeton, Brougham, Sulky);
    //   · der Motorwagen: Benz' Patent-Motorwagen 1886, die erste Serie 1894 (Benz Velo) — ab ihr fährt der Anteil der Pkw-Dichte
    //     (`WAGEN_ZEIT.motor`, bezogen auf 1970) der Plätze Motor (welche, wählt der Same), die anderen das Fuhrwerk ihrer
    //     Rolle; danach jede Gattung auf der Achse ihres Jahres (`epocheAusJahr`, nie unter dem Motorwagen).
    // DIE KULTUR wählt die Form, wo die Quelle ein eigenes Fuhrwerk nennt (`WAGEN_KULTUR`): die keltischen Räume den Vierradwagen
    // von Hochdorf und den Wagen von Wetwang statt Plaustrum und Cisium, Fernost die Wagen der Shang, Zhou und Qin, das Gissha, den
    // Pekinger Karren, das Daihachiguruma und die Rikscha (Japan darin seine Last: der 牛車 der 車借, ab 1800 das Daihachiguruma —
    // welcher Wagen eines Orts japanisch fährt, würfelt sein Same wie die Häuser, `RAUM_TEILT`), der Mittelmeerraum den iberischen Scheibenkarren und den sizilianischen
    // Karren, der Norden Karjol und Stolkjerre; vor 1800 den Schlitten (die Schleife der Steinzeit, die Schlitten und den Wagen von
    // Oseberg, Kjelke, Pulk) und im Sommer das Kløvpferd, die Alpen den Hornschlitten, die Schleife der steilen Wege und bis zu den
    // Fahrstraßen über die Pässe das Saumtier; im Mittelalter die Sänfte Chinas, den Handwagen von Heian und die Lettiga Italiens.
    // Was die Quellen für einen Raum nicht trennen, fährt die Zeile der Zeit (`_`) bzw. die des Raums, den er erbt (`RAUM_ERBT`).
    // Jede Form steht in `FUHRWERK` (ihre Maße, ihre Quelle).
    // DER WENDEKREIS: der Radstand jedes Fuhrwerks bleibt unter dem der Gattung von heute auf seinem Platz (der Bauer rechnet den
    // Wendekreis je Gattung von heute, `VK.wendeR`) — die Berline (3,65 m) steht darum als Stadtkutsche auf 3,0 m. Der Einachser
    // trägt seinen Radstand bis zum Zugtier (die vordere Ecke des Fahr-Satzes ist der Rücken des Tiers, `achsen: 1`).
    // Leser: der Verkehr der Siedlung (`_verkehrWagenStellen`).
    const WAGEN_ZEIT = {
        rad: -3500, // Bronocice-Gefäß (Polen), um 3500 v. Chr.
        speiche: -2000, // Sintaschta / Kriwoje Osero (Ural), um 2000 v. Chr.
        // (das Mittelalter ist kein Jahr des Wagens: es beginnt, wo die Zeit der Welt es nennt — samen-core `epocheVon` in der Region
        // des Orts, `wagenEpoche`; bis B12 zweiter Lauf GEWÄHLT 500 für jede Region, auch im Norden der Wikingerzeit)
        neuzeit: 1550, // die Kutsche nördlich der Alpen, 2. Hälfte des 16. Jh. (de.wikipedia „Kutsche“, „Kobelwagen“)
        feder: 1800, // Obadiah Elliott, elliptische Feder, Patent 1804 (en.wikipedia „Leaf spring“)
        rikscha: 1869, // die Jinrikisha, Japan um 1869 (en.wikipedia „Rickshaw“)
        pickup: 1925, // Ford Model T Runabout mit Pick-up-Kasten, 1925 (der Ahn `pritsche` des Rezepts pickup)
        // DER ANTEIL DES MOTORS AUF DER STRASSE je Jahr (verkehr1 6.12.): die Pkw-Dichte, bezogen auf 1970 — Westdeutschland
        // 10,8 Pkw je 1 000 Einwohner 1950, 80,8 1960, 229,9 1970 (Statista nach KBA): 4,7 % · 35 % · 100 %; ab der ersten Serie
        // (Benz Velo 1894) linear dazwischen. Bis hier fuhr jede Stadt ab 1910 nur Motor: Daetert (1542 + 407 = 1949) 12 Autos,
        // 0 Fuhrwerke, in einer Stadt, deren Straße 1949 Karren und Gespanne trug
        motor: [[1894, 0], [1950, 0.047], [1960, 0.35], [1970, 1]],
    };
    // DER KULTURRAUM EINES ARCHETYPS (fachwerk KULTUR): die Region, in deren Zeitband der Archetyp zuerst steht (fachwerk
    // REGION_HIST); Rom und Griechenland in der Antike, Spanien und Andalusien tragen dazu den iberischen Karren (`iberisch`).
    // Ein Name ohne Raum (pueblo) fährt die Zeile der Zeit.
    // prettier-ignore
    const KULTUR_RAUM = {
        mitteleuropa: "mitteleuropa", alpin: "alpin", nordisch: "nordisch", mediterran: "mediterran", fernost: "fernost", antik: "antik",
        mittelalterlich: "mitteleuropa", tudor: "mitteleuropa", alemannisch: "mitteleuropa", fraenkisch: "mitteleuropa", niedersaechsisch: "mitteleuropa",
        barock: "mitteleuropa", renaissance: "mitteleuropa", franzoesisch: "mitteleuropa", hanseatisch: "mitteleuropa", georgian: "mitteleuropa",
        viktorianisch: "mitteleuropa", hollaendisch: "mitteleuropa", gotisch: "mitteleuropa", modern: "mitteleuropa", volle_moderne: "mitteleuropa", hochhaus: "mitteleuropa",
        holzhuette: "alpin", alpenchalet: "alpin", schwarzwald: "alpin",
        russisch: "nordisch", norwegisch: "nordisch", skandinavisch: "nordisch",
        griechisch: "antik", roemisch: "antik",
        italienisch: "mediterran", provenzalisch: "mediterran", spanisch: "iberisch", andalusisch: "iberisch", marokkanisch: "mediterran",
        japanisch: "japan", chinesisch: "china",
    };
    // die Räume, die eine Zeile mit einem anderen teilen (der erste trägt, der zweite erbt): der iberische ist ein mediterraner, der
    // antike einer des Mittelmeers, der alpine und (vor 1800) der nordische einer Mitteleuropas; Japan und China zwei des Fernen
    // Ostens (Kulturflotte 6.12.: was die Quellen nicht trennen, fährt die Zeile `fernost` in beiden)
    const RAUM_ERBT = { iberisch: "mediterran", antik: "mediterran", alpin: "mitteleuropa", nordisch: "mitteleuropa", japan: "fernost", china: "fernost" };
    // DER RAUM DER HÄUSER (Kulturflotte 6.12.): der Ort des Fernen Ostens würfelt die Kultur je Haus (fachwerk REGION_HIST fernost:
    // `['japanisch','chinesisch']` — Nami 1258 trägt beide) — so würfelt der Same des Wagens seine (`raumDesWagens`): der Wagen
    // fährt, was die Häuser bauen, und die Gasse mischt sich wie sie
    const RAUM_TEILT = Object.freeze({ fernost: Object.freeze(["japan", "china"]) });
    function raumDesWagens(raum, saat) {
        const T = RAUM_TEILT[raum];
        if (!T) return raum;
        let h = (saat >>> 0) ^ 0x27d4eb2f; // (ein zweiter Strom aus dem Samen: unabhängig vom Wurf des Motors)
        h = Math.imul(h ^ (h >>> 16), 0x7feb352d) >>> 0;
        h = Math.imul(h ^ (h >>> 15), 0x846ca68b) >>> 0;
        return T[((h ^ (h >>> 16)) >>> 0) % T.length];
    }
    // der Raum erbt den Fernen Osten (der Kummet von Dunhuang, das Hufeisen der Yuan: `KUMMET_AB`, `HUFEISEN_AB`)
    const fernOsten = (raum) => raum === "fernost" || RAUM_ERBT[raum] === "fernost";
    // ROLLE × ZEIT × KULTUR → die Zeile in FUHRWERK (`leiterwagen`: der Leiterwagen des Rezepts `karren`, ohne Stempel)
    // DIE LAST DES FERNEN OSTENS FÄHRT DAS TIER (Nami 6.12.): der 大八車 erst nach dem Meireki-Brand 1657 und nur in Edo, Owari,
    // Sunpu (ja.wikipedia 大八車 GELESEN) — vorher und in China zieht der Ochse oder Büffel die Last (Rolle pickup); Japan um 1880
    // fährt seine Last im 牛車 (Ayame San 1892, Elstner Hilton 1914), der 大八車 bleibt dort der kleine Karren
    // prettier-ignore
    const WAGEN_KULTUR = {
        scheibe: {
            _: { transporter: "scheibenwagen", limousine: "ur_wagen", suv: "scheibenkarre", kompakt_fwd: "scheibenhandkarre", gt: "ur_plattform", supersport: "ur_sattel", pickup: "scheibenkastenkarre" },
            nordisch: { transporter: "kufenschleife" },
            alpin: { kompakt_fwd: "bergschleife" },
        },
        antike: {
            _: { transporter: "plaustrum", limousine: "carpentum", suv: "raeda", kompakt_fwd: "handkarren", gt: "cisium", supersport: "biga", pickup: "kastenkarren" },
            mitteleuropa: { transporter: "vierradwagen", gt: "keltenwagen" },
            nordisch: { transporter: "arbeidsslede", kompakt_fwd: "kjelke" },
            alpin: { kompakt_fwd: "bergschleife" },
            fernost: { transporter: "cn_ochsenkarren", limousine: "qin_anche", suv: "cn_ochsenkarren_reise", gt: "qin_gaoche", supersport: "zhou_wagen" },
        },
        mittelalter: {
            _: { transporter: "leiterwagen", limousine: "kobelwagen", suv: "zweiradkarren", kompakt_fwd: "handkarren", gt: "einspaenner", supersport: "biroccio", pickup: "kastenkarren" },
            nordisch: { transporter: "arbeidsslede", limousine: "oseberg", kompakt_fwd: "kjelke", gt: "shetelig_slede", supersport: "pulk", pickup: "kloev" },
            alpin: { transporter: "saumtier", kompakt_fwd: "bergschleife", pickup: "hornschlitten" },
            mediterran: { transporter: "carro", gt: "lettiga" },
            fernost: { transporter: "cn_ochsenkarren", limousine: "gissha", gt: "jiaozi", supersport: "teguruma", pickup: "cn_ochsenkarren" },
            japan: { transporter: "ushiguruma", pickup: "ushiguruma" },
        },
        neuzeit: {
            _: { transporter: "leiterwagen", limousine: "stadtkutsche", suv: "planwagen", kompakt_fwd: "handkarren", gt: "kalesche", supersport: "biroccio", pickup: "kastenkarren" },
            nordisch: { transporter: "arbeidsslede", kompakt_fwd: "kjelke", gt: "shetelig_slede", supersport: "pulk", pickup: "kloev" },
            alpin: { transporter: "saumtier", kompakt_fwd: "bergschleife", pickup: "hornschlitten" },
            mediterran: { transporter: "carro" },
            fernost: { transporter: "cn_ochsenkarren", limousine: "pekingkarren", pickup: "cn_ochsenkarren" },
            japan: { transporter: "ushiguruma", pickup: "ushiguruma" },
        },
        feder: {
            _: { transporter: "leiterwagen", limousine: "brougham", suv: "planwagen", kompakt_fwd: "gig", gt: "phaeton", supersport: "sulky", pickup: "kastenkarren" },
            nordisch: { kompakt_fwd: "karjol", gt: "stolkjerre" },
            alpin: { kompakt_fwd: "bergschleife", pickup: "hornschlitten" },
            mediterran: { transporter: "carro", pickup: "carretto" },
            iberisch: { pickup: "kastenkarren" },
            fernost: { transporter: "cn_ochsenkarren", limousine: "pekingkarren", kompakt_fwd: "rikscha", pickup: "cn_ochsenkarren" },
            japan: { transporter: "ushiguruma", pickup: "daihachiguruma" },
        },
    };
    // DIE FORMEN DER FUHRWERKE: je Zeile die Gestalt (`topo`: der Leiterwagen `karren`, der Scheibenkarren, die Kutsche — dieselben
    // Bau-Bausteine wie das Fuhrwerk von heute, keine zweite Geometrie-Quelle) und wenige Maße, aus denen `fuhrwerkForm` das P legt:
    //   achsen  1 = der Einachser (Karren, Streitwagen, Gig: die Deichsel trägt sein Vorne), sonst 2
    //   L       die Länge des Kastens (m), WB der Radstand (am Einachser: von der Achse bis zum Rücken des Tiers), t der Ort der
    //           einen Achse unter dem Kasten (0 Heck … 1 Nase)
    //   D       der Raddurchmesser (m), Dv das Vorderrad ÷ dem Hinterrad, b die Breite des Kastens, h die Höhe seiner Wand über dem Boden
    //   zieher  wer zieht (rind · pferd · maultier · onager · mensch) — die Höhe der Deichsel am Kopf (`ZUG_HOEHE`)
    // dazu die Wörter der Gestalt (karren: wand · plane · planeUeber · schirm · sitz · sitzH · sitzLage · spritz · verdeck · gabel ·
    // speichen · radAussen · boden · bemalt; scheibenkarren: bord · schirm · sattel · joch; kutsche: ihr P unmittelbar, `kutsche`).
    // GELESEN steht beim Maß mit seiner Quelle; jedes andere Maß ist GEWÄHLT aus der Funktion (die Quelle nennt es nicht).
    // prettier-ignore
    const FUHRWERK = {
        // ── DAS SCHEIBENRAD (−3500 … −2000): das Rad aus dem Laibacher Moor (Ø 72 cm, Achse 125 cm — dLib „Kolo z osjo“; en.wikipedia
        // „Ljubljana Marshes Wheel“), die Wagen der Standarte von Ur (vier Scheibenräder aus drei Teilen, vier Equiden, zwei Mann —
        // en.wikipedia „Standard of Ur“), das Kupfermodell von Tell Agrab (ein Zweirad, auf dem der Lenker reitet; vier Onager —
        // en.wikipedia „Tell Agrab“ GELESEN). Maße der Wagen von Ur: keine im Netz gelesen (Littauer & Crouwel 1979 nicht zur Hand; die
        // Räder aus dem Königsfriedhof „apparently made up of three pieces“ ohne Ø; zum Vergleich der Wagen von Susa, Grab B 280: Räder
        // 83 und 64,4 cm — nur der Auszug, nicht am Text geprüft) — GEWÄHLT um das Laibacher Rad.
        // der Radstand 1,2 D (0,86 m) und der Leib 1,16 m (je 0,15 m = 0,21 D über die Achse; vorher WB 1,6 und L 2,2 GEWÄHLT): das
        // Kupfermodell steht mit 1,2 D zwischen den Naben, die Scheiben 0,14 m auseinander, der Scheitel des Bügels über dem Vorderrad
        // — die EINE Quelle des Scheibenwagens, die Stufe `ochsenkarren` der Zeit-Achse liest ihn (`EPOCHE_GESETZ`)
        scheibenwagen: { topo: "scheibenkarren", achsen: 2, L: 1.16, WB: 0.86, D: 0.72, b: 1.2, rahmen: "leiter", holmD: 0.42, buegelD: 0.85, zieher: "rind", kabineMitte: -0.1, kabineLaenge: 1.4, quelle: "Laibacher Moor: Rad Ø 72 cm GELESEN; Wagen des Bronocice-Gefäßes, vier Räder; Leiterrahmen, Radstand und Bügel nach dem Kupfermodell Anatoliens (Neues Museum): Radstand 1,2 D, Holm 0,42 D, Bügel 0,85 D über der Achse, sein Rücken 0,67 D zurück GELESEN am Bild" },
        ur_wagen: { topo: "scheibenkarren", gespann: "breit", achsen: 2, L: 2.1, WB: 1.4, D: 0.72, b: 1.0, bord: 0.5, schirm: 1.1, zieher: "onager", quelle: "Standarte von Ur (um 2600 v. Chr.): vier Scheibenräder, Brustwehr vorn, vier Equiden; Maße GEWÄHLT" },
        ur_plattform: { topo: "scheibenkarren", gespann: "breit", achsen: 1, L: 1.1, t: 0.45, WB: 1.9, D: 0.72, b: 1.0, bord: 0.55, schirm: 0.95, zieher: "onager", quelle: "der zweirädrige Plattformwagen Mesopotamiens (Ur); Maße GEWÄHLT" },
        ur_sattel: { topo: "scheibenkarren", gespann: "breit", achsen: 1, L: 0.9, t: 0.5, WB: 1.8, D: 0.6, b: 0.8, bord: 0, sattel: 0.5, zieher: "onager", quelle: "Kupfermodell von Tell Agrab (um 2700 v. Chr.): der Sattelwagen; Maße GEWÄHLT" },
        scheibenkarre: { topo: "scheibenkarren", achsen: 1, L: 2.0, t: 0.5, WB: 2.2, D: 1.0, b: 1.3, bord: 0.45, zieher: "rind", quelle: "der Zweirad-Karren mit großem Scheibenrad (Gelände); Maße GEWÄHLT" },
        // der Kastenkarren des Bauern auf Scheiben (pickup): ein Rind, der Kasten hoch für Mist, Heu und Rüben; Maße GEWÄHLT
        scheibenkastenkarre: { topo: "scheibenkarren", achsen: 1, L: 1.5, t: 0.5, WB: 1.9, D: 0.72, b: 1.1, bord: 0.6, zieher: "rind", quelle: "der Kastenkarren auf dem Laibacher Rad (Ø 72 cm); GEWÄHLT" },
        scheibenhandkarre: { topo: "scheibenkarren", achsen: 1, L: 1.3, t: 0.45, WB: 1.2, D: 0.5, b: 0.9, bord: 0.3, joch: false, deichselL: 1.0, zieher: "mensch", quelle: "der Handkarren auf zwei Scheiben; Maße GEWÄHLT" },
        // ── DAS SPEICHENRAD DER ANTIKE (−2000 … 500)
        // das Plaustrum (Smith, Dictionary of Greek and Roman Antiquities 1875: zwei Scheibenräder „tympana“ fest auf der drehenden
        // Achse, Ochsen); der Rad-Durchmesser des Römers 1,0 m (die Plaustra von Neupotz, um 278: Rad ≈ 998 mm — J. Weller, „Roman
        // Traction Systems“) GELESEN, als Scheibe GEWÄHLT
        plaustrum: { topo: "scheibenkarren", achsen: 1, L: 2.4, t: 0.5, WB: 2.4, D: 1.0, b: 1.35, bord: 0.6, zieher: "rind", quelle: "Smith 1875 (tympana, Ochsen); Rad Ø 1,0 m nach Neupotz (Weller) GELESEN" },
        // der Vierradwagen der Hallstattzeit: Hochdorf (um 530 v. Chr.): Kasten 1,71 × 0,68 × 0,085 m, Deichsel 2,38 m, zehn Speichen
        // (laits.utexas.edu „Iron Age Celts – Hochdorf“) GELESEN; Rad Ø GEWÄHLT
        vierradwagen: { topo: "karren", achsen: 2, L: 2.0, WB: 1.4, D: 0.9, b: 0.68, h: 0.085, wand: "brett", speichen: 10, sitz: "keiner", zieher: "pferd", quelle: "Hochdorf: Kasten 1,71 × 0,68 × 0,085 m, 10 Speichen GELESEN" },
        // das Carpentum (der gallische Name, Quintilian; der überdachte Zweiräder der Frauen und Würdenträger, Maultiere); das Rad
        // des Wagens von Stabiae (Villa Arianna, 79 n. Chr.): Reif Ø 117 cm (world-archaeology.com „Crosstown traffic“) GELESEN
        carpentum: { topo: "karren", achsen: 1, L: 1.8, t: 0.5, WB: 2.2, D: 1.17, b: 1.0, h: 0.55, wand: "brett", plane: 0.6, sitz: "bank", sitzLage: 0.55, zieher: "maultier", quelle: "Stabiae: Reif Ø 117 cm GELESEN; Dach auf Bögen" },
        // die Raeda (gallisch, der vierrädrige Reisewagen); der thrakische Reisewagen aus dem Wardartal: Kasten ≈ 3 m × 1,80 m
        // (Weller) GELESEN — die Breite auf 1,3 m GEWÄHLT (die Gasse), Rad Ø 1,0 m (Neupotz)
        raeda: { topo: "karren", achsen: 2, L: 3.0, WB: 2.2, D: 1.0, b: 1.3, h: 0.5, wand: "brett", sitz: "bank", sitzLage: 0.72, zieher: "maultier", quelle: "thrakischer Reisewagen: Kasten ≈ 3 m (Weller) GELESEN; Rad Ø 1,0 m (Neupotz)" },
        // das Cisium (der leichte Zweiräder für ein Maultier, 250–300 kg — Weller); Maße GEWÄHLT
        cisium: { topo: "karren", achsen: 1, L: 0.9, t: 0.5, WB: 1.9, D: 1.2, b: 0.9, h: 0.25, wand: "brett", sitz: "bank", sitzLage: 0.45, spritz: 0.35, gabel: 0.35, zieher: "maultier", quelle: "Cisium 250–300 kg (Weller); der Sitz auf der Kniekehlenhöhe des Gesetzes (0,45 m); Maße GEWÄHLT" },
        // die Biga des Circus: Rad ≈ 65 cm, Kasten 60 × 55 cm, Brustwehr ≈ 70 cm, 25–30 kg (en.wikipedia „Biga (chariot)“ nach
        // Junkelmann 2000, rekonstruiert) GELESEN; der Lenker steht auf der Achse
        biga: { topo: "karren", achsen: 1, L: 0.55, t: 0.4, WB: 2.0, D: 0.65, b: 0.6, h: 0.7, wand: "brust", boden: 0.38, radAussen: 0.14, sitz: "keiner", zieher: "pferd", quelle: "Junkelmann 2000: Rad 65 cm, Kasten 60 × 55 cm, Brust 70 cm GELESEN" },
        // der keltische Wagen: Achse 1,81–1,83 m (Wetwang Slack, en.wikipedia) GELESEN, die Seiten aus zwei Bögen (die
        // Rekonstruktion von Newbridge, National Museums Scotland 2007); Rad Ø und Speichen GEWÄHLT
        keltenwagen: { topo: "karren", achsen: 1, L: 1.2, t: 0.5, WB: 2.0, D: 0.9, b: 1.0, h: 0.6, wand: "bogen", boden: 0.53, radAussen: 0.3, speichen: 12, sitz: "keiner", zieher: "pferd", quelle: "Wetwang: Achse 1,82 m GELESEN; Bögen nach Newbridge" },
        // der Kastenkarren (pickup: Bauer, Handwerker, Händler mit Last): EIN Tier in der Schere, der hohe Kasten aus Bohlen ohne Bank
        // (der Fuhrmann geht neben dem Tier) — der Sturzkarren des Hofs; Maße GEWÄHLT
        kastenkarren: { topo: "karren", achsen: 1, L: 2.1, t: 0.55, WB: 2.0, D: 1.0, b: 1.1, h: 0.7, wand: "brett", sitz: "keiner", gabel: 0.35, ladung: "holz", zieher: "pferd", quelle: "der Kastenkarren des Hofs; GEWÄHLT" },
        // der Handkarren (der Mensch zieht am Querholz der Gabel): Maße GEWÄHLT
        handkarren: { topo: "karren", achsen: 1, L: 1.3, t: 0.45, WB: 1.1, D: 0.6, b: 0.8, h: 0.3, wand: "brett", speichen: 8, sitz: "keiner", gabel: 0.3, deichselL: 0.6, zieher: "mensch", quelle: "GEWÄHLT" },
        // die Wagen der Shang und Zhou: Rad 1,2–1,4 m, 18 (Shang) bis 26 (Zhou) Speichen, Achse ≈ 3 m, Deichsel ≈ 3 m, Kasten ≈ 1 ×
        // 0,8 m (en.wikipedia „Chariots in ancient China“) GELESEN
        zhou_wagen: { topo: "karren", achsen: 1, L: 0.9, t: 0.5, WB: 2.4, D: 1.3, b: 0.9, h: 0.5, wand: "brust", boden: 0.7, radAussen: 0.65, speichen: 22, sitz: "keiner", zieher: "pferd", quelle: "Chariots in ancient China: Rad 1,2–1,4 m, 18–26 Speichen, Achse 3 m, Kasten 1 × 0,8 m GELESEN" },
        // die Bronzewagen des Ersten Kaisers (Qin, halbe Größe): Nr. 1 der hohe Wagen unter dem Schirm, Nr. 2 der „Anche“ — Kasten
        // 78 × 88 cm, Schirm-Halbmesser ≈ 65 cm (travelchinaguide.com, keine Museums-Seite) GELESEN und verdoppelt; Rad wie Zhou
        qin_anche: { topo: "karren", gespann: "breit", achsen: 1, L: 1.76, t: 0.5, WB: 2.4, D: 1.3, b: 1.3, h: 0.95, wand: "brett", schirm: [1.15, 1.3], radAussen: 0.35, speichen: 26, sitz: "keiner", zieher: "pferd", quelle: "Qin Nr. 2 (halbe Größe) Kasten 78 × 88 cm, Schirm r 65 cm GELESEN, × 2" },
        qin_gaoche: { topo: "karren", gespann: "breit", achsen: 1, L: 1.0, t: 0.5, WB: 2.3, D: 1.3, b: 1.2, h: 0.6, wand: "brust", boden: 0.72, schirm: [2.0, 1.1], radAussen: 0.5, speichen: 26, sitz: "keiner", zieher: "pferd", quelle: "Qin Nr. 1, der hohe Wagen mit Schirm; Maße wie Zhou, Schirm GEWÄHLT" },
        // der chinesische Ochsenkarren auf zwei Bäumen (die Schere ist chinesisch, 4. Jh. v. Chr.); Rad wie der Pekinger Karren; der
        // Kasten mit Geländer, so hoch wie die Räder (der Lastwagen der Song, 太平車: zwei Räder so hoch wie der Kasten — 東京夢華錄 卷三 „般載雜賣“) GELESEN als Form
        // vor ihm der Wasserbüffel, das Zugtier der Reisbauern Südchinas (en.wikipedia „Water buffalo“, gezähmt am Jangtse)
        cn_ochsenkarren: { topo: "karren", achsen: 1, L: 2.4, t: 0.45, WB: 2.4, D: 1.24, b: 1.0, h: 0.7, wand: "brett", speichen: 18, sitz: "keiner", gabel: 0.4, ladung: "sack", zieher: "wasserbueffel", quelle: "Rad Ø 1,24 m wie der Pekinger Karren GELESEN; Kasten bis an die Räder (太平車) GELESEN als Form, Maße GEWÄHLT" },
        cn_ochsenkarren_reise: { topo: "karren", achsen: 1, L: 2.0, t: 0.45, WB: 2.4, D: 1.24, b: 1.0, h: 0.45, wand: "brett", plane: 0.65, speichen: 18, sitz: "keiner", gabel: 0.4, zieher: "rind", quelle: "der Ochsenkarren mit Dach (Reise); GEWÄHLT" },
        // ── DAS MITTELALTER (500 … 1550)
        // der Kobelwagen: vier hohe Räder gleicher Größe, langer Kasten mit halbhohen Seiten, Tuchverdeck (de.wikipedia „Kobelwagen“)
        // GELESEN als Form; Maße GEWÄHLT (der Radstand unter dem der Limousine, 3,05 m)
        kobelwagen: { topo: "karren", achsen: 2, L: 3.3, WB: 2.6, D: 1.2, b: 1.1, h: 0.5, wand: "brett", plane: 0.75, sitz: "bank", sitzLage: 0.55, zieher: "pferd", quelle: "Kobelwagen: vier gleiche hohe Räder, halbhohe Seiten, Tuchdach GELESEN (Form)" },
        zweiradkarren: { topo: "karren", achsen: 1, L: 2.2, t: 0.5, WB: 2.2, D: 1.4, b: 1.0, h: 0.7, wand: "leiter", gabel: 0.35, zieher: "pferd", quelle: "der Karren auf hohen Rädern (Gelände); GEWÄHLT" },
        einspaenner: { topo: "karren", achsen: 1, L: 1.7, t: 0.5, WB: 2.0, D: 1.1, b: 1.0, h: 0.5, wand: "brett", sitz: "bank", sitzLage: 0.55, gabel: 0.35, zieher: "pferd", quelle: "GEWÄHLT" },
        // das Biroccio (it. „biroccio“ < lat. birotus, der leichte Zweiräder; der Pirutsch): der Sitz über der Achse, kein Kasten
        biroccio: { topo: "karren", achsen: 1, L: 0.9, t: 0.5, WB: 1.9, D: 1.3, b: 0.8, h: 0.1, wand: "keine", sitz: "bank", sitzH: 0.3, sitzLage: 0.5, spritz: 0.35, gabel: 0.35, zieher: "pferd", quelle: "biroccio (Treccani); Maße GEWÄHLT" },
        // der iberische Ochsenkarren (carro de bois): die Scheibe aus drei Bohlen fest auf der drehenden Achse (pt.wikipedia „Carro
        // de bois“) GELESEN als Form; „a súa lonxitude é duns 5 m, con rodas macizas de 1 m de diámetro“, über 500 kg (gl.wikipedia
        // „Carro galego“) GELESEN — Kasten 2,6 m + Deichsel 2,4 m sind die 5 m; Breite und Bord GEWÄHLT (Galhano 1973 nennt sie, nicht
        // zur Hand)
        carro: { topo: "scheibenkarren", achsen: 1, L: 2.6, t: 0.5, WB: 2.6, D: 1.0, b: 1.2, bord: 0.45, zieher: "rind", quelle: "Carro galego: Länge ≈ 5 m, Vollrad Ø 1 m GELESEN; Form pt.wikipedia GELESEN; Breite, Bord GEWÄHLT" },
        // das Gissha (der Ochsenwagen des Hofs von Heian): das Haus „長さ8尺、高さ3尺4寸、広さ3尺2寸“ (Engishiki nach ja.wikipedia 牛車;
        // 1 Shaku ≈ 0,303 m: 2,42 × 1,03 × 0,97 m) GELESEN; die Räder aus Kyōto Ø 1,44 / 1,48 m mit 21 Speichen (Nabunken, nur der
        // Auszug) und die Spur der Furchen 1,45 m (Nagaoka-kyō) — der Kasten 0,97 + zweimal das Rad außen
        gissha: { topo: "karren", achsen: 1, L: 2.42, t: 0.55, WB: 2.6, D: 1.46, b: 0.97, h: 0.83, wand: "brett", plane: 0.2, planeUeber: 0.35, radAussen: 0.24, speichen: 21, sitz: "keiner", gabel: 0.45, zieher: "japanrind", quelle: "Engishiki: Haus 8 × 3,4 × 3,2 Shaku GELESEN; Rad 1,44–1,48 m, 21 Speichen (Auszug); Spur 1,45 m GELESEN" },
        // der Lastochsenkarren Japans (牛車 ushiguruma, der Karren der 車借 shashaku, die im Mittelalter Reis und Holz zwischen Ōtsu
        // und Kyōto fuhren — ja.wikipedia 車借): das Foto in „Ayame San“ (1892, Rijksmuseum RP-F-2001-7-304-76, referenz/fernost 005)
        // GELESEN als Form — EIN Rind zwischen zwei Holmen (`gabel`), das Querholz mit Strohseil auf dem Widerrist (`jochY`), ein
        // niedriges Flachbett auf zwei kleinen Scheibenrädern ganz hinten (`t` 0,15: das Rind trägt das Vorne), der Führer geht am Kopf
        // mit dem Nasenseil. Maße am Bild gegen den Führer (≈ 1,6 m): Rad Ø ≈ 0,45 m (Kniehöhe), Bett ≈ 1,1 × 2,4 m; die Holme bis
        // zum Widerrist (`deichselL`: 0,46 Luft + der halbe Rumpf 0,85 + 0,55 bis zum Widerrist + 0,1, um die das Querholz vor dem
        // Ende der Holme liegt, `gespannLage`; GEWÄHLT, das Bild prüft es). Der Radstand (bis
        // zum Rücken des Tiers) unter dem des Transporters von heute (3,0 m, `wendeR`). Die Form des Mittelalters GEWÄHLT nach dem Foto.
        // Kein Bord (`bord` 0): das Bett ist der Rahmen aus Holmen und Querriegeln unter den Bohlen, die Last liegt gebunden darauf
        ushiguruma: { topo: "scheibenkarren", achsen: 1, L: 2.4, t: 0.15, WB: 3.0, D: 0.45, b: 1.1, bord: 0, gabel: 0.45, deichselL: 1.95, zieher: "japanrind", quelle: "牛車 (Ayame San 1892, Rijksmuseum CC0): ein Rind in der Schere, Querholz auf dem Widerrist, Flachbett, Scheibenräder Ø ≈ 0,45 m hinten GELESEN am Bild" },
        // ── DIE NEUZEIT (1550 … 1800)
        // die Stadtkutsche: die Berline der Achse (KHM Wien W 7) auf den Radstand der Stadt gekürzt, ohne Krone
        stadtkutsche: { topo: "kutsche", gespann: "tief", kutsche: { radstand: 3.0, spur: 1.3, ueberhangV: 0.3, ueberhangH: 0.6, radR: 0.75, radVorn: 0.66, fahrhoehe: 0.55, guertel: 1.5, dach: 2.25, kabineMitte: -0.15, kabineLaenge: 1.9, verdeck: 1, krone: false }, zieher: "pferd", quelle: "Berline KHM W 7 (L 600, H 270 cm) gekürzt; GEWÄHLT" },
        // die Kalesche: offen unter dem Faltdach, niedrig, zwei Personen
        kalesche: { topo: "kutsche", kutsche: { radstand: 2.4, spur: 1.2, ueberhangV: 0.3, ueberhangH: 0.5, radR: 0.65, radVorn: 0.7, fahrhoehe: 0.5, guertel: 1.25, dach: 1.95, kabineMitte: -0.2, kabineLaenge: 1.3, verdeck: 0, krone: false }, zieher: "pferd", quelle: "GEWÄHLT" },
        // der Planwagen: Hinterrad 54–60 in (mittlerer Wagen), Vorderrad ≈ 50 in, Bett ≤ 4 ft breit, Bögen bis 12 ft über dem
        // Boden (en.wikipedia „Conestoga wagon“) GELESEN; die Länge auf den Radstand der Gattung gekürzt
        planwagen: { topo: "karren", gespann: "tief", achsen: 2, L: 3.5, WB: 2.8, D: 1.45, Dv: 0.86, b: 1.1, h: 0.6, wand: "brett", plane: 1.0, planeUeber: 0.25, sitz: "brett", ladung: "fass", zieher: "pferd", quelle: "Conestoga: Hinterrad 54–60 in, Vorderrad 50 in, Bett ≤ 4 ft GELESEN" },
        // das Daihachiguruma (Edo): die Ladefläche 8 shaku ≈ 2,42 m (ja.wikipedia 大八車) GELESEN zwischen den Sprossen der Enden — das
        // Bett L = 2,42 + 2 × 0,09 (die Zapfen der Holme über die Endsprosse) = 2,6 m, b 3 shaku ≈ 0,9 m; das Leiterbett (`bett`, zwei
        // Holme, Sprossen alle ≤ 0,55 m), die Holme laufen als die Schere weiter (`gabel` = b / 2). Das Rad Ø 1,2 m, 16 Speichen, die
        // Spur 1,1 m (je 0,1 m außen am Holm, `radAussen`) GELESEN am Wagen in Fureai kantaku-kan; die breite Nabe (`nabeL` 0,24 m:
        // gut ein Fünftel des Rads, das Lager des Einachsers) GEWÄHLT nach demselben Bild. Die Schere vor dem Bett (`deichselL`): der
        // Zieher geht zwischen den Holmen, das Querholz 0,15 m vor ihrem Ende, seine Hände 0,35 m vor seiner Mitte, sein Rücken 0,2 m
        // hinter ihr, 0,1 m Luft und der halbe Schritt (0,7 m bei 1,3 m/s: Bohannon 1997) bis zum Bett — 1,15 m. Die Achse folgt aus
        // der Last am Griff (`deichselLast`, `fuhrwerkForm`): der Zieher trägt 8 % (GEWÄHLT: der Wagen hängt vorn, kippt nie nach
        // hinten). Die Last (`lastKg`, Tawara Reis zu 4 to = 60 kg: ja.wikipedia 俵 GELESEN — so fährt er im Bild aus Flickr) folgt aus
        // dem Zug: zwei Menschen werfen 2 × 200 N Spitze (`MENSCH_ZUG.spitze`) gegen Hang 5,6 % + Rollen 0,035 + 0,03 weicher Weg
        // → höchstens 400 / (9,81 · 0,121) = 337 kg samt Wagen (142 kg aus seinen Teilen, `teilKg`) → drei Tawara, 180 kg
        daihachiguruma: { topo: "karren", achsen: 1, L: 2.6, WB: 1.6, D: 1.2, b: 0.9, h: 0.08, wand: "keine", bett: "leiter", radAussen: 0.1, nabeL: 0.24, speichen: 16, sitz: "keiner", deichselL: 1.15, deichselLast: 0.08, ladung: "tawara", zieher: "mensch", quelle: "大八車: Ladefläche 8 shaku GELESEN; Rad, Spur, Leiterbett Fureai kantaku-kan GELESEN" },
        // der Pekinger Karren (Qing): Rad Ø 124 cm, Kabine 122 × 81 × 126 cm (Art Gallery of Greater Victoria) GELESEN; ein Maultier
        pekingkarren: { topo: "karren", achsen: 1, L: 1.6, t: 0.4, WB: 2.2, D: 1.24, b: 0.81, h: 0.5, wand: "brett", plane: 0.76, speichen: 18, sitz: "keiner", gabel: 0.35, zieher: "maultier", quelle: "Qing-Karren: Rad 124 cm, Kabine 122 × 81 × 126 cm GELESEN" },
        // ── DIE FEDER (1800 … 1890)
        // der Brougham (Robinson & Cook 1838, Science Museum 1895-131): H 1 950 × B 1 690 × L 3 160 mm ohne Schere, ein Pferd GELESEN —
        // das eine Pferd geht in der Schere (`gabel`)
        brougham: { topo: "kutsche", kutsche: { gabel: 0.35, radstand: 2.2, spur: 1.1, ueberhangV: 0.45, ueberhangH: 0.5, radR: 0.55, radVorn: 0.75, fahrhoehe: 0.45, guertel: 1.25, dach: 1.85, kabineMitte: -0.25, kabineLaenge: 1.25, verdeck: 1, krone: false }, zieher: "pferd", quelle: "Brougham 1838 (SMG 1895-131): 1950 × 1690 × 3160 mm GELESEN" },
        // der Phaeton: hinten hohe Räder (der Highflyer bis 6 ft, en.wikipedia „Phaeton (carriage)“), offen; der Fahr-Phaeton
        // SMG 1938-604: 1 800 × 1 500 × 2 700 mm GELESEN
        phaeton: { topo: "kutsche", kutsche: { radstand: 2.3, spur: 1.2, ueberhangV: 0.3, ueberhangH: 0.4, radR: 0.8, radVorn: 0.62, fahrhoehe: 0.6, guertel: 1.35, dach: 1.8, kabineMitte: -0.3, kabineLaenge: 1.1, verdeck: 0.15, krone: false }, zieher: "pferd", quelle: "Phaeton (Highflyer bis 6 ft); SMG 1938-604: 1800 × 1500 × 2700 mm GELESEN" },
        // das Gig: der hohe Zweiräder für ein Pferd (Liverpool-Gig SMG Y1982.843: 1 670 × 1 620 × 3 800 mm mit Schere) GELESEN
        gig: { topo: "karren", achsen: 1, L: 1.5, t: 0.5, WB: 2.0, D: 1.3, b: 1.0, h: 0.5, wand: "brett", sitz: "bank", sitzH: 0.35, sitzLage: 0.5, spritz: 0.35, gabel: 0.35, zieher: "pferd", quelle: "Liverpool-Gig: 1670 × 1620 × 3800 mm GELESEN" },
        // das Sulky: die frühen Holzräder „often 5 feet“ (en.wikipedia „Sulky“) GELESEN; der Sitz allein über der Achse
        sulky: { topo: "karren", achsen: 1, L: 0.5, t: 0.5, WB: 2.1, D: 1.52, b: 0.6, h: 0.05, wand: "keine", boden: 0.86, sitz: "bank", sitzH: 0.12, sitzLage: 0.45, speichen: 16, gabel: 0.35, zieher: "pferd", quelle: "Sulky: Rad „often 5 feet“ GELESEN" },
        // Norwegen: die Karjol (leicht, große Räder, ein Sitz, Spritzbrett, Klappverdeck — no.wikipedia „Karjol“) GELESEN als Form;
        // die Stolkjerre (zwei Sitze über dem Kasten); Maße GEWÄHLT
        karjol: { topo: "karren", achsen: 1, L: 0.9, t: 0.5, WB: 2.0, D: 1.4, b: 0.75, h: 0.1, wand: "keine", sitz: "bank", sitzH: 0.35, sitzLage: 0.45, spritz: 0.45, verdeck: 0.75, gabel: 0.35, zieher: "pferd", quelle: "Karjol: große Räder, ein Sitz, Spritzbrett, Klappverdeck GELESEN (Form)" },
        stolkjerre: { topo: "karren", achsen: 1, L: 1.5, t: 0.45, WB: 2.1, D: 1.3, b: 1.1, h: 0.5, wand: "brett", sitz: "bank", sitzH: 0.45, sitzLage: 0.55, spritz: 0.4, gabel: 0.35, zieher: "pferd", quelle: "Stolkjerre; GEWÄHLT" },
        // der sizilianische Karren: „Ciascuna delle due ruote è composta da 12 raggi“, die zwei bemalten Seiten (masciddari, it.wikipedia
        // „Carretto siciliano“) GELESEN; die Nabe ≈ 22 cm Ø, 25 cm lang (ICCD, Casa-Museo Uccello — nur der Auszug); Rad, Kasten und
        // Schere nennt keine Museums-Seite: GEWÄHLT
        carretto: { topo: "karren", achsen: 1, L: 1.8, t: 0.5, WB: 2.2, D: 1.4, b: 0.9, h: 0.6, wand: "brett", bemalt: true, speichen: 12, sitz: "keiner", gabel: 0.35, zieher: "maultier", quelle: "Carretto siciliano: 12 Speichen, bemalt GELESEN" },
        // die Rikscha (Jinrikisha, Japan 1869): Rad 3 ft 6 in, Spur 3 ft, Sitz 21 in (industrialhistoryhk.org) GELESEN
        rikscha: { topo: "karren", achsen: 1, L: 0.85, t: 0.45, WB: 1.3, D: 1.07, b: 0.55, h: 0.1, wand: "keine", radAussen: 0.18, sitz: "bank", sitzH: 0.35, sitzLage: 0.5, verdeck: 1, gabel: 0.3, deichselL: 1.2, zieher: "mensch", quelle: "Rikscha: Rad 3 ft 6 in, Spur 3 ft, Sitz 21 in GELESEN" },
        // ── DER NORDEN VOR 1800: „All tungtransport til lands ble kjørt på slede, hovedsakelig på vinterføre“, der Bauernkarren
        // „utviklet seg som typer lite fra oldtiden“ (snl.no „hestekjøretøy“) — der Schlitten trägt die Last, im Sommer das Kløvpferd.
        // `L` die Länge der Kufe, `WB` der Abstand der Stützen (der Radstand der Fahrt), `b` die Spur der Läufer, `deck` die Höhe der
        // Ladefläche, `kasten` die Länge des Kastens, `bord` seine Wand
        // die Schleife der Steinzeit (Kuokkanen 2000, „Stone Age sledges of central-grooved type“, Fennoscandia archaeologica XVI): die
        // ganzen Kufen 317,5 / 396 / 410 cm, die Querleisten 87–108 cm GELESEN — im Norden fährt sie, wo der Süden schon das Rad trägt
        kufenschleife: { topo: "schleife", L: 3.2, WB: 2.0, b: 1.0, deck: 0.4, kasten: 1.2, zieher: "mensch", quelle: "Kuokkanen 2000: Kufen 317,5–410 cm, Querleisten 87–108 cm GELESEN" },
        // der Arbeitsschlitten von Oseberg (um 834, KHM C55000.202 „Den simple slede“): Kasten oben 2,05 m, unten 1,95 m, Grund 1,72 ×
        // 0,70 m, Seiten 36–38 cm GELESEN (digitaltmuseum.no); die Kufe und die Höhe der Ladefläche GEWÄHLT (nach Sheteligs Schlitten)
        arbeidsslede: { topo: "schleife", L: 2.5, WB: 1.7, b: 0.88, deck: 0.37, kasten: 1.95, bord: 0.37, kufeFlach: 0.8, kufeVorn: 0.35, gabel: 0.35, deichselL: 2.0, zieher: "pferd", quelle: "Oseberg C55000.202: Kasten 2,05/1,95 m, Grund 1,72 × 0,70 m, Seiten 36–38 cm GELESEN" },
        // Sheteligs Schlitten (Oseberg, 1904 Nr. 242): Länge 2,02 m, über den Kufen ≈ 65 cm, Höhe vom Lauf zum Brett 36–38 cm, die
        // lange Seite 1,30 m, der Pfosten am Heck (Tierkopf) 42,5 cm GELESEN (digitaltmuseum.no 0210212051445); die Wand GEWÄHLT
        shetelig_slede: { topo: "schleife", L: 2.02, WB: 1.4, b: 0.65, deck: 0.37, kasten: 1.3, bord: 0.22, stirn: 0.3, kopf: 0.425, kufeFlach: 0.66, kufeVorn: 0.35, gabel: 0.32, deichselL: 2.0, zieher: "pferd", quelle: "Sheteligs Schlitten: 2,02 m, 65 cm, 36–38 cm, Seite 1,30 m, Pfosten 42,5 cm GELESEN" },
        // die Pulk (sv. „ackja“): gebaut „som en båt med köl, stäv, spant och bord“ (sv.wikipedia „Ackja“) GELESEN als Form; 240 × 50 ×
        // 17 cm (Museum Europäischer Kulturen II C 2481 a, Enontekiö um 1930 — nur der Auszug, nicht am Blatt geprüft); das Rentier zieht
        pulk: { topo: "schleife", L: 2.4, WB: 1.6, b: 0.5, deck: 0.1, kasten: 2.0, bord: 0.12, stirn: 0.22, kufeFlach: 0.7, kufeVorn: 0.22, zieher: "rentier", quelle: "Ackja: wie ein Boot GELESEN; 240 × 50 × 17 cm (Auszug, ungeprüft)" },
        // der Kjelke: „Mindre utgaver med mennesker som trekk-kraft kalles kjelker“ (snl.no „slede“) GELESEN als Form; Maße GEWÄHLT
        kjelke: { topo: "schleife", L: 1.3, WB: 0.9, b: 0.5, deck: 0.28, kasten: 0.9, bord: 0.12, zieher: "mensch", quelle: "kjelke (snl): der kleine Schlitten des Menschen GELESEN; Maße GEWÄHLT" },
        // das Kløvpferd: der Kløvsattel aus zwei Brettern und zwei Bögen, die Last je Seite gleich (snl.no „kløv“) GELESEN; der Rücken
        // des Fjordpferds und die Säcke GEWÄHLT
        kloev: { topo: "saum", L: 2.0, WB: 1.1, b: 0.5, ruecken: 1.62, last: [0.62, 0.48, 0.34], lastArt: "sack", zieher: "pferd", quelle: "kløvsal (snl): zwei Bretter, zwei Bögen, gleiche Last je Seite GELESEN" },
        // der Oseberg-Wagen (um 834, KHM C55000/224, digitaltmuseum.no 0210212051481): Länge mit den Rädern 2,63 m, die Stange 2,65 m,
        // der Korb 1,95 m lang, oben 1,69 m, am Boden 70 cm weit, Rad Ø 1 m mit 12 Speichen, Achsen 1,50 m GELESEN; der Korb liegt lose
        // in den Böcken auf festen Achsen (`wiege`). Radstand = 2,63 − 1,0; die Höhe des Bodens und die des Korbs (≈ 42–44 cm, der
        // Südgiebel im Grabungs-Tagebuch) GEWÄHLT
        oseberg: { topo: "karren", achsen: 2, L: 1.95, WB: 1.63, D: 1.0, b: 0.7, h: 0.43, korb: 0.845, wand: "korb", wiege: true, boden: 0.78, radAussen: 0.2, speichen: 12, sitz: "keiner", deichselL: 2.5, zieher: "pferd", quelle: "Oseberg C55000/224: 2,63 m mit Rädern, Stange 2,65 m, Korb 1,95 × 1,69 m (Boden 0,70), Rad 1 m, 12 Speichen, Achse 1,50 m GELESEN" },
        // ── DIE ALPEN: der Hornschlitten — die Kufen „vorn nach oben verlängert“ (die Hörner), mit Heu beladen „leicht mehr als eine
        // Tonne“ (de.wikipedia „Hornschlitten“) GELESEN; Länge, Spur und Höhe der Hörner GEWÄHLT (keine Quelle nennt sie)
        hornschlitten: { topo: "schleife", L: 2.6, WB: 1.8, b: 0.8, deck: 0.35, kasten: 2.0, fuder: 0.9, hoerner: 1.1, kufeFlach: 0.72, kufeVorn: 0.3, zieher: "mensch", quelle: "Hornschlitten: Hörner, Last > 1 t GELESEN; Maße GEWÄHLT" },
        // die Schleife der steilen Wege (die „Schleipfe“; die Steirische „Mistschlapfn“ bei Koren — nicht gelesen): kurz, steil
        // aufgebogen, eine Last Holz; GEWÄHLT
        bergschleife: { topo: "schleife", L: 1.8, WB: 1.2, b: 0.6, deck: 0.25, kasten: 1.0, fuder: 0.3, kufeVorn: 0.5, zieher: "mensch", quelle: "GEWÄHLT (keine Quelle mit Maß gefunden)" },
        // das Saumtier der Pässe: der Saum 120–130 kg (de.wikipedia „Saumtier“) GELESEN — je Seite ein Lägel von 62 l (r 0,19, L 0,55
        // GEWÄHLT aus der Masse); die Fahrstraßen erst Simplon 1806, Splügen 1822, Gotthard 1830 (de.wikipedia „Saumpfad“)
        saumtier: { topo: "saum", L: 2.1, WB: 1.15, b: 0.45, ruecken: 1.48, last: [0.55, 0.38, 0.38], lastArt: "fass", zieher: "maultier", quelle: "Saum 120–130 kg GELESEN; Fahrstraßen ab 1806 GELESEN; Lägel GEWÄHLT" },
        // ── DAS MITTELALTER DER KULTUREN (gt, supersport): die Sänfte Chinas — „方四尺“, das Bu yu der Sui vier Chi im Geviert (Chi
        // der Sui ≈ 29,6 cm; zh.wikipedia 轎子) GELESEN, vier Träger (`TRAEGER`); die Stange liegt auf ihrer Schulter (Kopf „Wer trägt,
        // steht im Bild“: die Schulterhöhe 0,818 × Körperhöhe, Drillis & Contini 1966, bei 1,7 m → 1,39 m, dazu die halbe Stange; vorher
        // 1,25 m: die Stange lag in der Brust der Träger), Stangen sonst GEWÄHLT
        jiaozi: { topo: "saenfte", L: 3.0, WB: 2.4, b: 1.18, kasten: 1.18, boden: 0.45, kastenH: 1.05, stange: 1.43, dachArt: "spitz", zieher: "mensch", quelle: "Bu yu (Sui): vier Chi im Geviert GELESEN; Stangen GEWÄHLT" },
        // die Lettiga (die Sänfte Italiens im Band des Mittelalters): das Tuch auf Bögen über dem Liegenden. Die römische lectica trugen
        // Menschen („richiedeva di solito quattro schiavi portatori“, it.wikipedia „Lettiga“), die Lettiga der Neuzeit Siziliens trugen
        // Tiere — für die langen Wege, „sostenuta da animali“, zwei Plätze (balarm.it, „Sedie volanti, portantine e seggette“, Palermo im
        // 18. Jh.). Die Zeile steht im Band nach der Antike: ZWEI MAULTIERE zwischen den Stangen, eins vor, eins hinter dem Kasten (die
        // Form `trage` des Gespanns); die Stangen reichen bis an ihren Sattel (L 6,4 m; vorher 3,0 m — die Stangen eines Trägers,
        // `gespannLage`). Maße sonst GEWÄHLT
        lettiga: { topo: "saenfte", L: 6.4, WB: 2.4, b: 0.75, kasten: 1.75, boden: 0.5, kastenH: 0.55, stange: 1.1, dachArt: "bogen", zieher: "maultier", gespann: "trage", tiere: 2, quelle: "lettiga „sostenuta da animali“ (balarm.it) GELESEN; lectica vier Träger (it.wikipedia) GELESEN; Maße GEWÄHLT" },
        // der Handwagen des Hofs von Heian (輦車, teguruma): ein Gissha, das Menschen ziehen — der Kasten kleiner; GEWÄHLT
        teguruma: { topo: "karren", achsen: 1, L: 1.8, t: 0.55, WB: 1.8, D: 1.2, b: 0.85, h: 0.75, wand: "brett", plane: 0.22, planeUeber: 0.3, speichen: 18, sitz: "keiner", gabel: 0.4, deichselL: 0.6, zieher: "mensch", quelle: "teguruma (Form wie das Gissha, Menschen ziehen); Maße GEWÄHLT" },
    };
    // die Höhe der Deichsel am Kopf: der Rücken (Schere) bzw. der Hals (Joch) des Tiers, die Hand des Menschen (GEWÄHLT)
    const ZUG_HOEHE = { pferd: 1.15, maultier: 1.05, onager: 1.0, rind: 1.1, mensch: 0.85, rentier: 0.75, wasserbueffel: 1.05, japanrind: 0.92 };
    // ── DAS ZUGTIER (Kopf „Wer zieht, steht im Bild“): die Art steht in der Zeile ihres Fuhrwerks (`zieher`: Kultur × Zeit × Last —
    // das Onager in Ur, der Ochse am Plaustrum, das Pferd an Kutsche und Brougham, der Wasserbüffel am Karren Südchinas, Maultier und
    // Saumpferd in den Alpen, das Rentier an der Pulk); ihr Leib ist eine Art des Kreatur-Buchs (tetrapoda-core `ART_ZUG`, die
    // Preset-Id = die Art), hier stehen nur die Maße, aus denen Platz und Zug folgen — `kg` die Masse, `rumpf` Bug bis Sitzbein,
    // `widerrist`, `breit` die Breite des Leibs (GEWÄHLT, für den Platz neben der Deichsel): die Zahlen des gegossenen Leibs im
    // Kreatur-Buch (Pferd: Wikipedia „Horse“ 157 cm, 500–600 kg; Rind: „Rotes Höhenvieh“ 130–140 cm, 500–700 kg; Maultier: „Mule“
    // 370–460 kg; Esel: The Donkey Sanctuary 104 cm → 181 kg; Onager: 112–120 cm, 200–260 kg; Wasserbüffel: „Water buffalo“ 129–133 cm,
    // 300–550 kg; Rentier: „Reindeer“ 85–150 cm). DER DAUERZUG je Tier: `anteil` × Gewicht bei `schritt` — „Sustainable power of
    // individual animals in good condition“ (Tools for Agriculture 1992, die Tafel der FAO): Ochse 0,11 bei 0,9 m/s, Büffel 0,12
    // bei 0,8 m/s, Pferd, Maultier, Esel 0,13 bei 1,0 m/s („for animals of different weight the power output … may be adjusted
    // proportionately“); Equiden und Kamele „sustain draughts of 12 to 14 percent“ (FAO, Inns). Onager und Rentier: keine Zugtafel
    // gefunden — das Onager wie der Esel, das Rentier 0,13 bei 1,1 m/s (GEWÄHLT; „a sled drawn by 20 reindeer will cover no more than
    // 20–25 km a day“, Wikipedia „Reindeer“). Die Leistung ist Zug × Schritt.
    // DER LEIB IM RAUM (Kopf „Gespanne zu Ende“): `nase` und `heck` so weit (m) reicht der gegossene Leib vor und hinter die Mitte
    // seines Rumpfs, `halb` seine halbe Breite (Haut samt Hörnern) — GEMESSEN am Guss des Kreatur-Buchs (tetrapoda, Stufe 1, Ruhe-
    // Pose: der Bug des Gespanns in der Hülle des Verkehrs, das Hinterteil vor der Kante des Wagens).
    // DAS JAPANISCHE RIND (Kopf „Rind-Kopf“, vor dem 牛車): das schwarze Landrind der Meiji-Zeit, Mishima 115–125 cm (Wikipedia
    // „Mishima cattle“), die Kuh 261 kg, der Ochse 517 kg (Harada 1996). Am Guss GEMESSEN (diag-tier-anatomie --art japanrind: W 1,18 m,
    // 341 kg, Rumpf 1,144 W; das Studio der Garage: nase 1,364 · heck 0,853 · halb 0,259 m — dieselbe Messung gibt am Rind 1,845 ·
    // 1,057 · 0,332 gegen seine Zeile 1,86 · 1,05 · 0,34). `breit` wie beim Rind aus der halben Breite (0,72 × 0,259/0,34), die Höhe
    // der Schere am Kopf wie beim Rind aus dem Widerrist (1,1 × 1,18/1,41 = 0,92), der Dauerzug der des Ochsen (FAO).
    // prettier-ignore
    const ZUGTIER = Object.freeze({
        pferd: { kg: 568, rumpf: 1.68, widerrist: 1.58, breit: 0.62, anteil: 0.13, schritt: 1.0, equid: true, nase: 1.94, heck: 1.0, halb: 0.29 },
        maultier: { kg: 425, rumpf: 1.53, widerrist: 1.44, breit: 0.56, anteil: 0.13, schritt: 1.0, equid: true, nase: 1.83, heck: 0.89, halb: 0.27 },
        esel: { kg: 185, rumpf: 1.14, widerrist: 1.04, breit: 0.44, anteil: 0.13, schritt: 1.0, equid: true, nase: 1.4, heck: 0.65, halb: 0.22 },
        onager: { kg: 234, rumpf: 1.28, widerrist: 1.17, breit: 0.46, anteil: 0.13, schritt: 1.0, equid: true, nase: 1.51, heck: 0.74, halb: 0.23 },
        rind: { kg: 606, rumpf: 1.7, widerrist: 1.41, breit: 0.72, anteil: 0.11, schritt: 0.9, nase: 1.86, heck: 1.05, halb: 0.34 },
        wasserbueffel: { kg: 536, rumpf: 1.52, widerrist: 1.31, breit: 0.72, anteil: 0.12, schritt: 0.8, nase: 1.76, heck: 0.96, halb: 0.43 },
        japanrind: { kg: 341, rumpf: 1.35, widerrist: 1.18, breit: 0.55, anteil: 0.11, schritt: 0.9, nase: 1.36, heck: 0.85, halb: 0.26 },
        rentier: { kg: 137, rumpf: 1.18, widerrist: 1.11, breit: 0.44, anteil: 0.13, schritt: 1.1, nase: 1.2, heck: 0.66, halb: 0.29 },
    });
    // DER KUMMET (en.wikipedia „Horse collar“): in China zuerst im Wandbild von Dunhuang (Höhle 257, 477–499), in Europa um 800
    // dargestellt, „clearly evident by 1000 AD“; davor zieht das Equid am Joch auf dem Jochsattel (Littauer 1968, „The Function of
    // the Yoke Saddle in Ancient Harnessing“) — das Onager „across the horns or necks“ wie der Ochse (Britannica „yoke“)
    const KUMMET_AB = { fernost: 477, _: 800 };
    // DAS HUFEISEN (Kopf „Hufe hören“; en.wikipedia „Horseshoe“): in Europa „around 1000 AD, cast bronze horseshoes with nail holes
    // became common“, in China „the earliest reference to iron horseshoes … 938 AD“, gängig im Norden erst unter den Yuan (1271) —
    // davor geht das Equid auf dem nackten Horn (`huf` im Wunsch des Wagens, wie die Anspannung). Rind, Büffel, Ren: die Klaue.
    const HUFEISEN_AB = { fernost: 1271, _: 1000 };
    // der Bock der Kutsche ragt vor ihre Nase (`buildDeichsel`/`bauKutsche`; gemessen am Bau der Stadtkutsche: 0,85 m) — dort beginnt
    // das Gespann
    const KUTSCH_BOCK = 0.85;
    // DIE REIBUNG DER KUFE nach dem Grund des Orts (Engineering ToolBox, „Friction coefficients“): gewachstes Holz auf trockenem
    // Schnee 0,04, auf nassem 0,10 (gleitend), Holz auf sauberem Eis 0,05, Holz auf Stein 0,2–0,4 — der nackte Boden GEWÄHLT 0,3 aus
    // diesem Band (Holz auf Erde und Gras: keine Tafel gefunden). Vorher glitt jede Kufe mit 0,2 (die Schleife der Steinzeit).
    const KUFE_REIBUNG = Object.freeze({ schnee: 0.04, nassschnee: 0.1, eis: 0.05, boden: 0.3 });
    // DAS GESPANN EINES FUHRWERKS (rein Daten — der Wirt bäckt die Tiere mit dem Ofen des Wilds und stellt sie an die Plätze; ihre
    // Lage ist eine Funktion der Lage des Wagens): die Art, die Zahl, die Anspannung und je Tier sein Platz (der Grund unter der
    // Mitte des Rumpfs im Rahmen des Wagens, x nach vorn, z zur Seite; das Tier blickt nach +x). Die Form des Gespanns:
    //   gabel  EIN Tier zwischen den Bäumen der Schere, sein Hinterteil 0,3 m vor dem Kasten
    //   paar   zwei Tiere beiderseits der Deichsel, der Hals am Kopf der Deichsel (Joch bzw. Kummet)
    //   breit  vier nebeneinander (die Standarte von Ur: „four onagers“, British Museum; die Bronzewagen der Qin: „drawn by four
    //          bronze horses“)
    //   tief   zwei Paare hintereinander (der Vierspänner: „a team of four horses“, Wikipedia „Four-in-hand“; der Conestoga: „none
    //          ever had fewer than 4“)
    //   seil   ein Tier am Zugseil vor der Kufe (das Rentier vor der Pulk)
    //   saum   das Tier unter dem Saumsattel
    //   trage  zwei Tiere zwischen den Stangen der Sänfte, eins vor, eins hinter dem Kasten (die Lettiga, `FUHRWERK`)
    // Die Zahl folgt der Form, wo die Zeile keine nennt (`tiere`). Ohne Tier null — dort ziehen und tragen Menschen (`traegerVon`).
    // `bug` und `halb` (Kopf „Gespanne zu Ende“): so weit reicht das Gespann vor den Ursprung des Wagens und zur Seite (die Nase
    // und die halbe Breite des Gusses, `ZUGTIER`) — die Hülle des Leibs im Verkehr ist Wagen + Gespann.
    function gespannVon(P) {
        const L = gespannLage(P);
        return L ? L.gs : null;
    }
    // DIE VORDERSTE KANTE DES WAGENS (ohne Deichsel, Schere und Joch; Kopf „Gespanne zu Ende“): was vor seine Nase ragt — das Rad
    // (der Einachser trägt es auf seiner einen Achse, der Vierräder vorn das kleinere), am Karren der Schirm über dem Kasten
    // (`bauKarren`: um die Mitte des Kastens mit seinem Halbmesser), die Plane über ihre Spriegel hinaus (`planeUeber`), das
    // Spritzbrett (0,12 m vor dem Schoßbrett, oben um 0,35 rad vorgeneigt) und der obere Holm der Leiter (0,12 m vor dem Boden).
    // Gemessen am Bau (je Form die vorderste Ecke über 5 cm): Qin-Schirm +0,42/+0,60 m, das Rad des Sulky +0,51 m, die Plane des
    // Gissha +0,35 m vor der Nase — dort stand das Tier im Kasten bzw. neben dem Rad.
    function kanteVorn(P, D) {
        let k = D.noseX;
        if (P.rad === "speiche" || P.rad === "voll") k = Math.max(k, P.achsen === 1 ? D.rAx + P.radR : D.fAx + P.radR * (P.radVorn != null ? P.radVorn : 1));
        if (P.topo !== "karren") return k;
        if (P.schirm) k = Math.max(k, (D.noseX + D.tailX) / 2 + P.schirm[1]);
        if (P.plane > 0) k = Math.max(k, D.noseX + (P.planeUeber || 0));
        if (P.spritz) k = Math.max(k, D.noseX + 0.12 + 0.015 * Math.cos(0.35) + (P.spritz / 2) * Math.sin(0.35));
        if (!P.wand || P.wand === "leiter") k = Math.max(k, D.noseX + 0.12);
        if (P.ladung === "heu") k = Math.max(k, D.noseX + HEU_FORM.ende); // (das Fuder ragt über die Nase: das Gespann geht vor ihm)
        return k;
    }
    // DIE LAGE DES GESPANNS (`gespannVon` ist ihr öffentlicher Teil): das Gespann und `vor` — so weit (m) rückt es mit seiner Deichsel
    // bzw. Schere vor, damit das Hinterteil des hintersten Tiers (die Mitte seines Rumpfs − `heck` des Gusses) 0,3 m vor der
    // vordersten Kante des Wagens steht (`kanteVorn`; die Schere der Kultur hielt diesen Raum vor der Nase, nicht vor Rad und
    // Schirm) —, `heckX` dieses Hinterteil danach. Der Saumsattel trägt sein Tier unter der Last (vor 0).
    function gespannVor(P) {
        const L = gespannLage(P);
        return L ? L.vor : traegerVor(P);
    }
    // DIE SCHERE DES BAUS (die halbe Weite, sonst 0): die `gabel` des Rezepts — außer das Gespann ging von der Schere an die Deichsel
    // (`gespannLage`: mehr als EIN Tier, die Form ist „paar“). Der Mensch zwischen den Holmen und die Schere mit einem Tier bleiben.
    function schereVon(P) {
        if (!P || !P.gabel) return 0;
        const L = gespannLage(P);
        return L && L.gs.form === "paar" ? 0 : P.gabel;
    }
    function gespannLage(P) {
        if (!P) return null;
        const F = P.fuhrwerk != null ? FUHRWERK[P.fuhrwerk] : null;
        // der Leiterwagen des Rezepts (`karren` ohne Fuhrwerk-Zeile): ein Paar Pferde an seiner Deichsel
        const art = F ? F.zieher : P.topo === "karren" && P.antrieb === "zugtier" ? "pferd" : null;
        const T = art && ZUGTIER[art];
        if (!T) return null;
        const D = derive(P),
            form0 = (F && F.gespann) || (P.topo === "saum" ? "saum" : P.gabel ? "gabel" : P.topo === "schleife" ? "seil" : "paar"),
            // DIE ZAHL FOLGT DER LAST: die Form nennt das Gespann (die Schere EIN Tier, die Deichsel ein Paar, Ur und Qin vier); reicht
            // ihr Dauerzug nicht, das Fuhrwerk auf dem Grund des Orts (`untergrund`) über 2 % Steigung (GEWÄHLT) zu halten, gehen
            // Tiere davor (der Vorspann), bis acht (der Conestoga: „as many as 8“, Wikipedia „Conestoga wagon“). Die Masse ist die
            // der Welt: seine Teile samt seiner Last (`teilKg`, Auftrag 6 — die Last legt `ladungForm` aus dem Zug dieses Gespanns
            // am steilsten Stück, darum reicht es für sie); ohne Teile (die Kutsche) der Umriss × FAHR.masseDichte. Der Grund der
            // der Kufe bzw. die Rollreibung der Zeit.
            E = epocheStufe(P),
            kgT = teilKg(P),
            kg = kgT != null ? kgT : (P.radstand + P.ueberhangV + P.ueberhangH) * P.spur * P.dach * FAHR.masseDichte,
            mu = P.rad === "kufe" ? (P.getragen ? 0 : KUFE_REIBUNG[P.untergrund] != null ? KUFE_REIBUNG[P.untergrund] : KUFE_REIBUNG.boden) : ((E && E.antrieb) || muskel(P.antrieb) || {}).reibung || 0,
            noetig = Math.ceil((kg * FAHR.G * (mu + 0.02)) / (T.anteil * T.kg * FAHR.G)),
            grund = (F && F.tiere) || (form0 === "breit" || form0 === "tief" ? 4 : form0 === "paar" ? 2 : 1),
            // (die Fuhre nennt ihr Gespann selbst, `ladungForm`: so viele, wie sie am steilsten Stück brauchen)
            zahl0 = P.gespannZahl > 0 ? P.gespannZahl : form0 === "saum" || form0 === "breit" ? grund : Math.min(8, Math.max(grund, form0 === "paar" || form0 === "tief" ? 2 * Math.ceil(noetig / 2) : noetig)),
            // DIE ANORDNUNG FOLGT DEM GESCHIRR (Koordinator 7.12.; Ref Carabao-Karren, Albay um 1910): in der Schere geht GENAU EIN Tier —
            // die Bäume laufen an seinen Flanken zum Joch bzw. Kummet und enden dort. Braucht die Last mehr, wird aus der Schere die
            // Deichsel (`schereVon` 0) mit den Tieren nebeneinander am Doppeljoch bzw. paarweise am Ortscheit. Bis hier stellte die Schere
            // den Vorspann hintereinander: der zweite Büffel des Ochsenkarrens in Nami ging ohne Joch und ohne Zug vor dem ersten
            form = form0 === "gabel" && zahl0 > 1 ? "paar" : form0,
            zahl = form === form0 ? zahl0 : Math.min(8, 2 * Math.ceil(zahl0 / 2)),
            vorn = D.noseX + (P.topo === "schleife" ? 0.05 : P.topo === "kutsche" ? KUTSCH_BOCK : 0),
            kopfX = vorn + (P.deichselL != null ? P.deichselL : 2.4),
            xHals = kopfX - 0.15 - T.rumpf * 0.55, // der Hals am Joch bzw. Kummet, die Mitte des Rumpfs dahinter
            zP = T.breit / 2 + 0.08;
        // der Vorspann steht je Tier bzw. Paar um die Länge Nase bis Kruppe (1,75 Rumpf, gemessen am Guss des Pferds: 2,94 m) und
        // 0,2 m Luft vor dem davor; in der Schere steht die Hinterhand (0,16 m hinter dem Rumpf) 0,3 m vor dem Kasten
        const schritt = T.rumpf * 1.75 + 0.2,
            plaetze = [];
        if (form === "saum") plaetze.push([(D.fAx + D.rAx) / 2 - 0.1, 0]);
        else if (form === "trage") plaetze.push([(D.fAx + D.rAx) / 2 + P.kabineLaenge / 2 + 0.3 + T.heck, 0], [(D.fAx + D.rAx) / 2 - P.kabineLaenge / 2 - 0.3 - T.nase, 0]);
        else if (form === "breit") plaetze.push(...[[xHals, -3 * zP], [xHals, -zP], [xHals, zP], [xHals, 3 * zP]].slice(0, zahl));
        else if (form === "gabel" || form === "seil") for (let i = 0; i < zahl; i++) plaetze.push([vorn + (form === "gabel" ? 0.46 : 1.0) + T.rumpf / 2 + i * schritt, 0]);
        else for (let i = 0; i < zahl / 2; i++) plaetze.push([xHals + i * schritt, -zP], [xHals + i * schritt, zP]);
        // DAS HINTERTEIL VOR DER KANTE: steht es näher als 0,3 m an ihr (oder in ihr), rückt das Gespann vor (unter 1 µm nicht: was
        // schon steht, bleibt byte-gleich)
        const heck0 = Math.min(...plaetze.map((q) => q[0])) - T.heck,
            fehlt = kanteVorn(P, D) + 0.3 - heck0,
            vor = form !== "saum" && form !== "trage" && fehlt > 1e-6 ? fehlt : 0;
        if (vor) for (const q of plaetze) q[0] += vor;
        const anspannung = form === "saum" || form === "trage" ? "saumsattel" : art === "rentier" ? "sele" : !T.equid || art === "onager" ? "joch" : P.anspannung || "kummet";
        // der Huf (`HUFEISEN_AB`, der Klang des Gespanns liest ihn mit der Masse): das Equid beschlagen, wo der Wunsch kein Horn nennt
        const huf = T.equid ? (P.huf === "horn" ? "horn" : "eisen") : "klaue";
        const bug = Math.max(...plaetze.map((q) => q[0])) + T.nase,
            halb = Math.max(...plaetze.map((q) => Math.abs(q[1]))) + T.halb;
        // (die Trage: das hintere Tier geht hinter dem Kasten — `heck` so weit reicht das Gespann hinter den Ursprung, die Hülle schließt es ein)
        const hinten = form === "trage" ? { heck: heck0 } : null;
        return { gs: Object.assign({ art, zahl: plaetze.length, form, anspannung, widerrist: T.widerrist, kg: T.kg, huf, plaetze: plaetze.map(([x, z]) => ({ x, y: 0, z })), bug, halb }, hinten), vor, heckX: heck0 + vor }; // prettier-ignore
    }
    // DER ZUG AUS DEM TIER (carPhys, gattungArt): das Gespann trägt Zahl × Dauerzug bei seinem Schritt; die Kufe gleitet nach dem Grund
    // des Orts (`untergrund`, der Wirt nennt ihn; ohne Wort der nackte Boden), was getragen wird, gleitet nicht (0). Ohne Fuhrwerk-Zeile
    // (jedes Rezept, jede Stufe der Zeit) null — dort bleibt der Antrieb der Stufe, byte-gleich.
    function gespannAntrieb(P, E) {
        const G = gespannVon(P);
        if (P.fuhrwerk == null && !G) return null;
        const basis = (E && E.antrieb) || muskel(P.antrieb) || {},
            reibung = P.rad === "kufe" ? (P.getragen ? 0 : KUFE_REIBUNG[P.untergrund] != null ? KUFE_REIBUNG[P.untergrund] : KUFE_REIBUNG.boden) : basis.reibung;
        const Tr = !G && traegerVon(P);
        if (Tr) {
            // DER MENSCH ZIEHT, SCHIEBT, TRÄGT (`traegerVon`, sein Leib im Bild): je Träger der Dauerzug des Menschen bei seinem Schritt —
            // die Zahl im Bild ist die Zahl im Gesetz
            const kraftN = MENSCH_ZUG.anteil * MENSCH_ZUG.kg * FAHR.G;
            return { zug: { tiere: Tr.zahl, zieher: "mensch", kraftN: MENSCH_ZUG.spitze, leistungW: kraftN * Tr.schritt, vGang: Tr.schritt }, cw: basis.cw != null ? basis.cw : 1.1, reibung }; // prettier-ignore
        }
        if (!G) {
            // der Mensch zieht ohne Gesetz des Trägers (die Schleife der Zeit ohne Fuhrwerk-Zeile): sein Zug der Stufe, die Kufe des Orts —
            // und wie beim Tier folgt die Zahl der Ziehenden der Last (dieselbe Regel wie `gespannVon`: der Grund über 2 % Steigung)
            const Zb = basis.zug;
            if (!Zb) return Object.assign({}, basis, { reibung });
            const kg = (P.radstand + P.ueberhangV + P.ueberhangH) * P.spur * P.dach * FAHR.masseDichte,
                tiere = Math.min(8, Math.max(Zb.tiere, Math.ceil((kg * FAHR.G * (reibung + 0.02)) / Zb.kraftN)));
            return Object.assign({}, basis, { reibung, zug: Object.assign({}, Zb, { tiere }) });
        }
        const T = ZUGTIER[G.art],
            kraftN = T.anteil * T.kg * FAHR.G;
        return { zug: { tiere: G.zahl, zieher: G.art, kraftN, leistungW: kraftN * T.schritt, vGang: T.schritt }, cw: basis.cw != null ? basis.cw : 1.1, reibung };
    }
    // ── DER MENSCH AM ZUG (Kopf „Wer zieht oder trägt, steht im Bild — auch wenn es Menschen sind“): die Zahlen des Menschen, aus
    // denen Platz und Zug folgen. `kg` die Masse (GEWÄHLT, ein Mann der vormodernen Zeit), `anteil` sein Dauerzug je Gewicht —
    // die FAO nennt ihn für das Rind „10 to 12 percent of their body weight“ (Inns, „Matching tillage implements“), für den Menschen
    // keine Tafel: das obere Ende des Bands GEWÄHLT, 0,12 · 65 kg · g = 76,5 N, bei 1,3 m/s 99,5 W — die Dauerleistung des Menschen
    // über den Arbeitstag (100–150 W, Koordinator 6.12.; der Ruderer der Gattung trägt 100 W, `muskel`). Bis hier das untere Ende
    // (0,1: 64 N, 83 W, unter dem Band) — aus ihm folgen die Zahl der Träger und ihre Leistung; `spitze` der Zug, den er
    // ins Seil wirft, um anzufahren und den Hang zu nehmen (die Kraft des Ruderers am Griff, `muskel`: 200 N — das Joch des Ochsen
    // trägt seinen Dauerzug als Spitze, der Mensch nicht: am Dauerzug allein stand jede beladene Kufe auf nacktem Boden). `gehen` sein Schritt (Bohannon 1997: 127–146 cm/s), `lauf` der Trab des
    // Rikscha-Läufers („an average traveling speed of 8 km/h (5 mph)“, en.wikipedia „Pulled rickshaw“: 2,2 m/s). `nase`, `halb` so
    // weit reicht sein Leib vor die Mitte und zur Seite (GEWÄHLT: Brust 0,25 m, Schultern 0,25 m) — die Hülle schließt ihn ein.
    // DIE HAND AM HOLZ (Kopf „Die Hände am Griff“): `seilY` die Höhe des Seils und des Stricks in der Hand (die Hand am hängenden Arm,
    // 0,485 × Körperhöhe bei Drillis & Contini 1966 → 0,82 m bei 1,7 m, um eine Handbreit gehoben: 0,92 m), `gurtY` der Brustgurt des
    // Einzelnen am Seil (die Brust, 0,72 × H → 1,22 m), `griffSeite` so weit (m) zur Mitte greift die Hand am Seil neben dem Leib,
    // `schulter` die halbe Schulterweite am Gelenk (am Guss des Menschen gemessen: ±0,166 m bei 1,7 m) — dort liegt die Stange.
    const MENSCH_ZUG = Object.freeze({ kg: 65, anteil: 0.12, spitze: 200, gehen: 1.3, lauf: 2.2, nase: 0.25, halb: 0.25, seilY: 0.92, gurtY: 1.22, griffSeite: 0.2, schulter: 0.17 }); // prettier-ignore
    // DAS GESETZ DES TRÄGERS je Fuhrwerk, das Menschen bewegen (die Zeilen mit `zieher: "mensch"`): `griff` woran er zieht —
    //   deichsel  der eine Baum mit dem Querholz am Kopf: er geht VOR dem Querholz, es liegt hinter ihm in seinen Händen
    //   gabel     die zwei Holme mit dem Querholz: er geht ZWISCHEN den Holmen, das Querholz vor seinen Händen (die Rikscha)
    //   seil      das Zugseil vor der Kufe: er geht am Ende des Seils, mehrere paarweise davor
    //   hoerner   die Hörner des Hornschlittens: der Lenker geht vorn zwischen ihnen, die Hände hinten an den Hörnern, bergab
    //   stangen   die Tragstangen der Sänfte: die Träger vorn und hinten, die Stange auf der Schulter
    // `fahrer` der Fahrer des Wagens zieht als erster selbst (der Handkarren, die Schleife — kein Fahrgast reist; an Rikscha und Sänfte
    // reist er), `zieht` · `schiebt` · `traegt` die Zahl der Menschen je Haltung (der Schieber geht hinter dem Wagen, die Hände am Heck),
    // `lauf` der Trab statt des Schritts. DIE ZAHL FOLGT DER LAST wie beim Gespann: die Quelle nennt die Träger der Form; reicht ihr
    // Dauerzug nicht, das Fuhrwerk auf dem Grund des Orts in der Ebene zu halten (den Hang nimmt der Mensch mit seiner `spitze`; am
    // Maß des Gespanns — 2 % Steigung — zöge die Rikscha mit zwei Läufern), helfen weitere (bis acht) — am Seil paarweise
    // davor, an Holm und Horn je einer an einem Strick beiderseits (GEWÄHLT). Was getragen wird, gleitet nicht: die Sänfte trägt die
    // Zahl der Quelle.
    // prettier-ignore
    const TRAEGER = Object.freeze({
        scheibenhandkarre: { griff: "deichsel", fahrer: true, zieht: 1, quelle: "GEWÄHLT (der Handkarren: einer zieht)" },
        handkarren: { griff: "gabel", fahrer: true, zieht: 1, quelle: "GEWÄHLT (der Handkarren: einer zieht)" },
        daihachiguruma: { griff: "gabel", fahrer: true, zieht: 1, schiebt: 1, quelle: "ja.wikipedia 大八車: „前方の引き手が左右と進退を操作する“ GELESEN; der Schieber GEWÄHLT" },
        rikscha: { griff: "gabel", zieht: 1, lauf: true, quelle: "en.wikipedia „Pulled rickshaw“: „pulled by one runner“, 8 km/h GELESEN" },
        teguruma: { griff: "gabel", fahrer: true, zieht: 1, schiebt: 1, quelle: "GEWÄHLT (輦車: Menschen ziehen)" },
        kufenschleife: { griff: "seil", fahrer: true, zieht: 2, quelle: "Kuokkanen 2000: „pulled by a man, a dog“ GELESEN; zwei am Seil GEWÄHLT" },
        kjelke: { griff: "seil", fahrer: true, zieht: 1, quelle: "snl.no „slede“: „med mennesker som trekk-kraft“ GELESEN" },
        bergschleife: { griff: "seil", fahrer: true, zieht: 1, quelle: "GEWÄHLT" },
        hornschlitten: { griff: "hoerner", fahrer: true, zieht: 1, quelle: "der Lenker vorn zwischen den Hörnern, bergab GELESEN (Form); Zahl GEWÄHLT" },
        jiaozi: { griff: "stangen", traegt: 4, quelle: "zh.wikipedia 轎子: Ming „四人“, „由前后各两人肩扛“ GELESEN" },
    });
    // DIE TRÄGER EINES FUHRWERKS (rein Daten wie `gespannVon` — der Wirt baut ihre Leiber aus dem Menschen seines Orts und stellt sie;
    // ihre Lage ist eine Funktion der Lage des Wagens): `art` "mensch", `zahl`, `griff`, `schritt` (m/s), je Mensch sein Platz (der
    // Grund unter der Mitte seines Leibs im Rahmen des Wagens, x nach vorn, z zur Seite, Blick +x) und seine `haltung` (zieht ·
    // schiebt · traegt · lenkt), `bug` · `heck` · `halb` so weit reichen sie vor, hinter und neben den Ursprung (die Hülle). Die
    // Plätze am Bau: das Querholz der Holme 0,15 m (Karren, `buildDeichsel`) bzw. 0,1 m (Scheibenkarren) vor ihrem Ende, dessen
    // Länge `deichselL` vor der Nase; das Seil endet 1,6 m vor der Nase der Kufe; die Stange liegt bei z = ±(Spur/2 + 0,06).
    // DER MENSCH ZWISCHEN DEN HOLMEN STEHT VOR DEM WAGEN (wie das Tier, `gespannLage`): sein Rücken (die Mitte − 0,2 m) 0,1 m vor der
    // vordersten Kante (`kanteVorn`: das Rad des Einachsers, der Kasten) — reicht die Gabel der Zeile nicht so weit, wird sie um
    // `vor` länger (`gespannVor` → der Bau der Holme). Ohne Zeile null (das Tier zieht, oder der Motor).
    function traegerVon(P) {
        const L = traegerLage(P);
        return L ? L.tr : null;
    }
    function traegerVor(P) {
        const L = traegerLage(P);
        return L ? L.vor : 0;
    }
    function traegerLage(P) {
        if (!P || P.fuhrwerk == null) return null;
        const R = TRAEGER[P.fuhrwerk];
        if (!R) return null;
        const D = derive(P),
            M = MENSCH_ZUG,
            plaetze = [];
        // die Zahl der Last (`gespannLage`: die Masse des Gesetzes, die Kufe des Orts bzw. die Rollreibung der Zeit), die Helfer darüber
        // (die Masse wie carPhys: die Quelle, sonst die Teile samt Last — `teilKg` —, sonst der Umriss)
        const quelle = (R.zieht || 0) + (R.schiebt || 0) + (R.traegt || 0),
            teile = P.masseKg > 0 ? null : teilKg(P),
            kg = P.masseKg > 0 ? P.masseKg : teile != null ? teile : (P.radstand + P.ueberhangV + P.ueberhangH) * P.spur * P.dach * FAHR.masseDichte,
            E = epocheStufe(P),
            mu = P.rad === "kufe" ? (P.getragen ? 0 : KUFE_REIBUNG[P.untergrund] != null ? KUFE_REIBUNG[P.untergrund] : KUFE_REIBUNG.boden) : ((E && E.antrieb) || muskel(P.antrieb) || {}).reibung || 0,
            helfer = R.griff === "stangen" ? 0 : Math.max(0, Math.min(8, Math.ceil((kg * mu) / (M.anteil * M.kg))) - quelle);
        // DIE HELFER AM STRICK: je einer beiderseits, das Ende des Stricks (`anker`) an der vorderen Ecke des Wagens, beide Hände an ihm
        // an der Seite zur Mitte (die vordere Hand an seinem Ende); der Strick ist lose (`lose`): der Wirt spannt ihn vom Anker in die
        // Hand, wo der Leib steht
        const strick = (x0) => {
            const zH = Math.max(0.7, P.spur / 2 + 0.45);
            for (let i = 0; i < helfer; i++) {
                const [x, z] = [x0 + Math.floor(i / 2) * 1.0, i % 2 ? zH : -zH],
                    zi = z - Math.sign(z) * M.griffSeite;
                plaetze.push({ x, z, haltung: "zieht", haende: [[x + 0.1, M.seilY, zi], [x - 0.02, M.seilY - 0.02, zi]], lose: "strick", anker: [D.noseX, Math.min(0.6, P.guertel || 0.6), Math.sign(z) * (P.spur / 2)] }); // prettier-ignore
            }
        };
        let vor = 0,
            seilAnker = null;
        if (R.griff === "gabel" || R.griff === "deichsel") {
            const xQ0 = D.noseX + (P.deichselL != null ? P.deichselL : 2.4) - (P.topo === "scheibenkarren" ? 0.1 : 0.15),
                x = R.griff === "gabel" ? xQ0 - 0.35 : xQ0 + 0.3,
                fehlt = kanteVorn(P, D) + 0.1 - (x - 0.2);
            vor = fehlt > 1e-6 ? fehlt : 0;
            // die Hände: in der Gabel an den Holmen kurz hinter dem Querholz (auf der Höhe der Hand, `deichselZug`), vor dem einen Baum
            // am Querholz hinter dem Rücken (`bauScheibenkarren`: das Querholz auf 0,9 + 0,06 m, halb 0,3 m breit)
            const xQ = xQ0 + vor,
                haende = R.griff === "gabel" ? [-1, 1].map((sd) => [xQ - 0.1, P.deichselZug != null ? P.deichselZug : ZUG_HOEHE.mensch, sd * P.gabel]) : [-1, 1].map((sd) => [xQ, 0.96, sd * 0.24]); // prettier-ignore
            plaetze.push({ x: x + vor, z: 0, haltung: "zieht", haende });
            strick(xQ + 0.3);
        } else if (R.griff === "seil") {
            // DAS SEIL läuft von der Spitze der Kufe (`seilAnker`) durch die Reihen nach vorn (z 0, auf der Höhe der Hände) und endet am
            // vordersten Paar in ihren Händen bzw. am Brustgurt des Einzelnen vorn (`gurt`); jeder hält es mit beiden Händen an der Seite
            // zur Mitte, das Paar Schulter an Schulter (±0,25 m: die halbe Schulterbreite samt Arm — weiter außen reichte die äußere Hand das
            // Seil nicht). Es ist lose (`lose`, `reihe`): der Wirt spannt es gerade von Reihe zu Reihe, wo die Leiber stehen
            const n = R.zieht + helfer,
                x1 = D.noseX + 0.05,
                yS = 0.025 + (P.kufeVorn != null ? P.kufeVorn : 0.32);
            seilAnker = [x1 - 0.02, yS, 0];
            for (let i = 0; i < n; i++) {
                const x = D.noseX + 1.9 + Math.floor(i / 2) * 1.0,
                    einzel = n - i === 1 && i % 2 === 0,
                    z = einzel ? 0 : i % 2 ? 0.25 : -0.25;
                const haende = einzel
                    ? [[x + 0.22, M.gurtY - 0.05, -0.09], [x + 0.22, M.gurtY - 0.05, 0.09]]
                    : [[x + 0.1, M.seilY, 0], [x - 0.02, M.seilY - 0.02, 0]];
                plaetze.push(Object.assign({ x, z, haltung: "zieht", haende, lose: "seil", reihe: Math.floor(i / 2) }, einzel ? { gurt: [x + 0.12, M.gurtY, 0] } : {})); // prettier-ignore
            }
        } else if (R.griff === "hoerner") {
            // der Lenker vorn zwischen den Hörnern, die Hände hinten auf ihren Spitzen (`bauSchleife`: x1 − 0,2, Höhe `hoerner`, ±Spur/2)
            const x1 = D.noseX + 0.05;
            plaetze.push({ x: D.noseX + 0.3, z: 0, haltung: "lenkt", haende: [-1, 1].map((sd) => [x1 - 0.2, P.hoerner, (sd * P.spur) / 2]) }); // prettier-ignore
            strick(D.noseX + 0.9);
        } else if (R.griff === "stangen") {
            // die Träger: die Stange auf der äußeren Schulter (der Leib um die halbe Schulterbreite nach innen, `griffSeite`), die äußere
            // Hand vor der Schulter an der Stange, der Ellbogen gebeugt; die innere Hand geht frei
            const zS = P.spur / 2 + 0.06;
            for (const x of [D.noseX - 0.35, D.tailX + 0.35])
                for (const z of R.traegt >= 4 ? [-zS, zS] : [0]) plaetze.push({ x, z: z - Math.sign(z) * M.schulter, haltung: "traegt", haende: [[x + 0.25, P.stange, z]] }); // prettier-ignore
        }
        // der Schieber: die Hände am Heck auf der Höhe des Kastens (zwischen 0,75 und 1,05 m), er dicht dahinter (0,15 m vor der Lehne:
        // mit gestrecktem Arm fand die Hand in der Mulde das Heck nicht)
        const yH = Math.max(0.75, Math.min(1.05, P.guertel || 0.9));
        for (let i = 0; i < (R.schiebt || 0); i++) plaetze.push({ x: D.tailX - 0.15, z: 0, haltung: "schiebt", haende: [-1, 1].map((sd) => [D.tailX + 0.02, yH, sd * 0.22]) }); // prettier-ignore
        // DIE LEHNE AUS DEM ZUG (der Leib im Gleichgewicht: tan θ = F / (m·g), der Zug auf Hüfthöhe gegen das Gewicht über dem Fuß): je
        // Ziehendem und Schiebendem sein Teil der Last in der Ebene, nie unter dem Dauerzug, nie über der Spitze (`MENSCH_ZUG`); wer
        // trägt oder lenkt, steht aufrecht
        const ziehend = plaetze.filter((q) => q.haltung === "zieht" || q.haltung === "schiebt").length,
            F = Math.min(M.spitze, Math.max(M.anteil * M.kg * FAHR.G, (kg * FAHR.G * mu) / Math.max(1, ziehend))),
            lehne = Math.atan(F / (M.kg * FAHR.G));
        // der Leib kippt um die Füße: seine Hände reichen um h·sin θ weiter vor (h die Höhe des Griffs) — sein Platz tritt so weit
        // zurück, die Hände bleiben am Holz und am Seil
        for (const q of plaetze) if (q.haltung === "zieht" || q.haltung === "schiebt") q.x -= Math.sin(lehne) * (q.haende.reduce((s, h) => s + h[1], 0) / q.haende.length); // prettier-ignore
        const tr = {
            art: "mensch",
            zahl: plaetze.length,
            griff: R.griff,
            schritt: R.lauf ? M.lauf : M.gehen,
            kg: M.kg,
            // der Fahrer des Wagens ist der erste Zieher (nur wo kein Fahrgast reist, `TRAEGER` fahrer): sein Platz
            fahrer: R.fahrer ? 0 : null,
            // je Platz: `i` sein Index, `lose` am Seil oder Strick (der Wirt spannt sie: `anker` das Ende des Stricks am Wagen, `reihe` die
            // Reihe am Seil, `gurt` der Brustgurt des Einzelnen vorn — alles im Rahmen des Wagens)
            plaetze: plaetze.map((q, i) => Object.assign({ i, x: q.x, y: 0, z: q.z, haltung: q.haltung, haende: q.haende, lehne: q.haltung === "zieht" || q.haltung === "schiebt" ? lehne : 0 }, q.lose ? { lose: q.lose } : {}, q.anker ? { anker: q.anker } : {}, q.reihe != null ? { reihe: q.reihe } : {}, q.gurt ? { gurt: q.gurt } : {})), // prettier-ignore
            // die Spitze der Kufe, an der das Seil hängt (null ohne Seil)
            seilAnker,
            bug: Math.max(...plaetze.map((q) => q.x)) + M.nase,
            heck: Math.min(...plaetze.map((q) => q.x)) - M.nase,
            halb: Math.max(...plaetze.map((q) => Math.abs(q.z))) + M.halb,
        };
        return { tr, vor };
    }
    // DIE FORM DES FUHRWERKS (der EINE Durchgang `epocheForm`, vor der Zeit): P mit `fuhrwerk` → die Maße seiner Zeile. Ohne `fuhrwerk`
    // dasselbe Objekt (byte-gleich); eine unbekannte Zeile bricht laut. Idempotent: die Maße sind die der Zeile, nie die des P.
    function fuhrwerkForm(P) {
        if (!P || P.fuhrwerk == null) return P;
        const F = FUHRWERK[P.fuhrwerk];
        if (!F) throw new Error("vehicle: das Fuhrwerk „" + P.fuhrwerk + "“ steht in keiner Zeile (FUHRWERK)");
        const Q = Object.assign({}, P, { topo: F.topo, radFrei: true, antrieb: "zugtier", haut: "offen", heck: "steil", tueren: 0 });
        // die Kutsche trägt ihr P unmittelbar (die Gestalt der Zeit `bauKutsche`), ihre Stoffe und ihren Zug aus der Zeile der Zeit;
        // geschlossen ist sie keine offene Gattung
        // die Deichsel der Kutsche reicht über den Bock hinaus (`KUTSCH_BOCK`): die Pferde gehen vor ihm, nie in ihm
        if (F.topo === "kutsche") return Object.assign(Q, { ladung: null, rad: "speiche", epocheStufe: "kutsche", tumblehome: 0, taille: 0, haut: F.kutsche.verdeck >= 0.5 ? null : "offen", deichselL: 2.4 + KUTSCH_BOCK }, F.kutsche);
        const ein = F.achsen === 1,
            uH = ein ? (F.deichselLast != null ? achseAusLast(F) : F.L * (F.t != null ? F.t : 0.5)) : (F.L - F.WB) / 2;
        const WORT = ["bett", "nabeL", "lastKg", "ladung", "wand", "plane", "planeUeber", "schirm", "sitz", "sitzH", "sitzLage", "spritz", "verdeck", "gabel", "speichen", "radAussen", "boden", "bemalt", "bord", "sattel", "joch", "deichselL", "zieher", "kabineMitte", "kabineLaenge", "korb", "wiege", "rahmen", "holmD", "buegelD", "kufeFlach", "kufeVorn", "stirn", "kopf", "fuder", "hoerner", "ruecken", "last", "lastArt", "stange", "kastenH", "dachArt"];
        for (const k of WORT) if (F[k] !== undefined) Q[k] = F[k];
        // die Last nennt die Zeile, nie das Rezept, aus dem sie kommt (der Leiterwagen `karren` fährt Heu, die Kutsche keins)
        Q.ladung = F.ladung || null;
        // OHNE RAD (der Schlitten, der Saumsattel, die Sänfte): die Kufe der Zeit vor dem Rad (`epocheStufe` schlitten: ihre Stoffe
        // und der Schritt des Ziehers), die Ladefläche auf `deck`; was getragen wird, trägt keine Kufe (`getragen`)
        if (F.topo === "schleife" || F.topo === "saum" || F.topo === "saenfte") {
            const deck = F.deck != null ? F.deck : 0.4;
            const uK = (F.L - F.WB) / 2;
            Object.assign(Q, { achsen: 2, radstand: F.WB, ueberhangH: uK, ueberhangV: uK, spur: F.b, radR: 0.2, radVorn: 1, tumblehome: 0, taille: 0 });
            const fh = Math.min(0.22, deck / 2);
            Object.assign(Q, { rad: "kufe", epocheStufe: "schlitten", schweller: deck - fh, fahrhoehe: fh });
            if (F.topo === "schleife") {
                [Q.kabineMitte, Q.kabineLaenge] = [F.kabineMitte || 0, F.kasten || F.L];
                Q.guertel = deck + (F.bord || 0.05);
                Q.dach = Math.max(Q.guertel + (F.fuder || 0), deck + (F.kopf || 0), F.hoerner || 0) + 0.1;
                if (F.gabel) Q.deichselZug = ZUG_HOEHE[F.zieher] || 1.1;
                return Q;
            }
            Q.getragen = true;
            if (F.topo === "saum") [Q.guertel, Q.dach] = [F.ruecken + 0.1, F.ruecken + 0.35];
            else [Q.kabineMitte, Q.kabineLaenge, Q.guertel, Q.dach] = [0, F.kasten, F.boden + F.kastenH, F.boden + F.kastenH + 0.5];
            return Q;
        }
        Object.assign(Q, {
            achsen: F.achsen,
            radstand: F.WB,
            ueberhangH: uH,
            ueberhangV: F.L - uH - F.WB,
            spur: F.b,
            radR: F.D / 2,
            radVorn: F.Dv != null ? F.Dv : 1,
            tumblehome: 0,
            taille: 0,
        });
        if (F.topo === "scheibenkarren") {
            // der Boden des Scheibenkarrens (`bauScheibenkarren`): über dem Langbaum auf der Achse
            const yB = Q.radR * Math.max(1, Q.radVorn) + 0.085 + 0.055;
            if (F.kabineLaenge == null) [Q.kabineMitte, Q.kabineLaenge] = [0, F.L];
            Q.rad = "voll";
            Q.epocheStufe = "ochsenkarren"; // die Stoffe und der Zug der Zeit des Scheibenrads
            Q.guertel = Math.max(yB + Math.max(F.rahmen === "leiter" ? 0 : F.bord != null ? F.bord : 0.25, F.schirm || 0, F.sattel || 0), F.buegelD ? Q.radR * (1 + 2 * F.buegelD) : 0); // der Leiterrahmen: der Scheitel des Bügels in D über der Achse
            Q.dach = Q.guertel + 0.1;
            // das Joch liegt auf dem Hals des Zugtiers vor dem Widerrist (`ZUGTIER`), nicht im Hals
            // und je Tier ein Bogen um seinen Hals (die Plätze quer wie `gespannVon`: das Paar, die vier nebeneinander)
            const T = F.joch !== false && ZUGTIER[F.zieher];
            if (T) {
                const zP = T.breit / 2 + 0.08;
                Q.jochY = T.widerrist + 0.05;
                // (in der Schere `gabel` das eine Tier in der Mitte: das Querholz auf seinem Widerrist, der Bogen um seinen Hals)
                Q.jochZ = F.gespann === "breit" ? [-3 * zP, -zP, zP, 3 * zP] : F.gabel ? [0] : [-zP, zP];
            }
            return Q;
        }
        Q.rad = "speiche";
        // DAS LEITERBETT (`LEITER_BETT`): die Holme liegen auf der Achse (Nabe + halbe Achse + halber Holm), sie sind die Schere
        // (`gabel` = die halbe Breite) und laufen auf ihrer Höhe nach vorn; die Masse wiegen seine Teile samt Last (`teilKg`)
        if (ein && F.bett === "leiter") {
            Q.boden = Q.radR + LEITER_BETT.achseH + LEITER_BETT.holm / 2;
            Q.gabel = F.b / 2;
        }
        const yB = karrenBoden(Q);
        Q.guertel = yB + F.h;
        Q.dach = Math.max(Q.guertel + (F.plane || 0), F.schirm ? yB + F.schirm[0] + F.schirm[1] * 0.22 : 0, F.verdeck ? yB + (F.sitzH != null ? F.sitzH : 0.45) + 1.0 : 0) + 0.1;
        // die Deichsel des Einachsers läuft von seinen Bäumen (über der Achse) zum Rücken des Tiers bzw. zur Hand
        if (ein) [Q.deichselY, Q.deichselZug] = [F.bett === "leiter" ? yB : yB - 0.1, ZUG_HOEHE[F.zieher] || 1.1];
        return Q;
    }
    // DIE ACHSE AUS DER LAST AM GRIFF (FUHRWERK `deichselLast`, der Einachser): der Anteil f des Gewichts, den der Zieher am Querholz
    // trägt. Die Last liegt mittig im Bett (L/2 vom Heck), das Querholz 0,15 m vor dem Ende der Schere (L + deichselL − 0,15); das
    // Moment um die Achse a: (L/2 − a) · m·g = (x_Griff − a) · f · m·g → a = (L/2 − f · x_Griff) / (1 − f). f > 0: der Wagen hängt
    // vorn (der Zieher hält ihn), die Achse liegt hinter der Mitte — er kippt nicht nach hinten, solange die Last nicht um
    // L/2 − a nach hinten rückt. Gibt den Überhang hinter der Achse (uH, m).
    // WAS DIE ANSPANNUNG TRÄGT (`ladungForm`, Auftrag 7): die Schere ihr Tier und eins davor (der Vorspann im Tandem — so zieht
    // der Karren mit dem Brennholz auf dem Bild aus Budapest zwei), die Deichsel ihr Paar, der Planwagen bis acht (der Conestoga:
    // „as many as 8“, Wikipedia „Conestoga wagon“), die vier nebeneinander ihre vier
    const GESPANN_HOECHST = Object.freeze({ gabel: 2, paar: 2, tief: 8, breit: 4 });
    // DIE MENGE DER LAST (`LADUNG`, der EINE Durchgang `epocheForm` an seinem Ende): P mit `ladung` → `lastKg` (was die Welt
    // wiegt, `teilKg`), `ladungN` (die Stücke, `ladungStapel`), `gespannZahl` (die Tiere vor der Fuhre, `gespannLage`) und
    // das Dach über ihr (die Hülle schließt die Last ein). Das Gesetz steht über `LAST_HANG`. Ohne `ladung`, mit schon
    // gelegter Last (idempotent) und während `teilKg` misst (der leere Wagen wiegt dann nicht) dasselbe Objekt.
    function ladungForm(P) {
        if (!P || !P.ladung || P.lastKg != null || P.topo !== "karren") return P;
        const U = LADUNG[P.ladung];
        if (!U) throw new Error("vehicle: die Last „" + P.ladung + "“ steht in keiner Zeile (LADUNG)");
        const leerP = Object.assign({}, P, { ladung: null }),
            leer = teilKg(leerP),
            A = leer != null && gespannAntrieb(leerP, epocheStufe(leerP)),
            Z = A && A.zug;
        if (!Z) return P;
        const steig = P.steig != null ? Math.max(0, P.steig) : LAST_HANG.steig, // (`lastSteig`; ohne Stempel die Ebene)
            hang = FAHR.G * (steig + A.reibung + LAST_HANG.weich),
            M = karrenMass(hardpoints(P), P),
            heu = P.ladung === "heu",
            kgE = heu ? null : P.ladung === "tawara" ? TAWARA.kg : ladungEinheitKg(P.ladung),
            baumKg = heu ? Math.round(wiesbaumKg(M)) : 0;
        // die volle Fuhre: das Fuder bis zu seiner Höhe, die Tawara 3 · 2 · 1, sonst was der Platz fasst
        const stapel = heu || P.ladung === "tawara" ? null : ladungStapel(P, M, U, Infinity),
            voll = heu ? ladungHeu(M, null).vol * U.rho + baumKg : P.ladung === "tawara" ? 6 * kgE : stapel.length * kgE;
        // das Gespann, das sie am steilsten Stück zieht (die Menschen: ihre Zahl)
        const GL = gespannLage(leerP);
        let zahl = null,
            tragKg = (Z.tiere * Z.kraftN) / hang;
        if (GL) {
            const g = GL.gs,
                paarig = g.form === "paar" || g.form === "tief",
                hoechst = Math.max(g.zahl, GESPANN_HOECHST[g.form] || g.zahl);
            let n = Math.ceil(((leer + voll) * hang) / Z.kraftN - 1e-9);
            if (paarig) n = 2 * Math.ceil(n / 2);
            zahl = Math.min(hoechst, Math.max(g.zahl, n));
            tragKg = (zahl * Z.kraftN) / hang;
        }
        const frei = Math.max(0, Math.min(voll, tragKg - leer));
        let lastKg,
            n = null,
            oben;
        if (heu) {
            // (abgerundet: die Last bleibt unter dem Zug; der Wiesbaum gehört zu ihr)
            const heuKg = Math.max(0, Math.floor((frei - baumKg) / 10) * 10);
            lastKg = heuKg + baumKg;
            oben = ladungHeu(M, heuKg).pY + 2 * WIESBAUM.r;
        } else if (P.ladung === "tawara") {
            // (die Reihen 3 · 2 · 1 auf dem Leiterbett, `tawaraLagen`: höchstens sechs)
            n = Math.min(6, Math.floor(frei / TAWARA.kg));
            lastKg = n * TAWARA.kg;
            oben = M.yB + LEITER_BETT.holm / 2 + 2 * TAWARA.r + (tawaraLagen(n).length - 1) * (2 * TAWARA.r + 0.02) * 0.87;
        } else {
            const st = stapel.slice(0, Math.floor(frei / kgE + 1e-9));
            n = st.length;
            lastKg = Math.round(n * kgE);
            oben = st.reduce((a, p) => Math.max(a, p.top), M.yB);
        }
        // (`dachLeer`: das Dach des leeren Wagens — `teilKg` wiegt den beladenen als den leeren + `lastKg`)
        return Object.assign({}, P, { lastKg, ladungN: n, gespannZahl: zahl, dach: Math.max(P.dach, oben + 0.05), dachLeer: P.dach });
    }
    function achseAusLast(F) {
        const f = F.deichselLast,
            xGriff = F.L + (F.deichselL != null ? F.deichselL : 2.4) - 0.15;
        return (F.L / 2 - f * xGriff) / (1 - f);
    }
    // STEHT DER ORT IM MITTELALTER? Die EINE Zeit der Welt (samen-core `epocheVon`, B12 zweiter Lauf) in der Region des Orts: die
    // Kultur auf ihren Raum (`KULTUR_RAUM`), der Raum über sein Erbe (`RAUM_ERBT`) auf eine Region der Welt — der Norden der
    // Wikingerzeit (bis 1050) und Japan bis Kamakura (1185) fahren den Wagen der Antike, nicht den des Mittelalters
    function wagenMittelalter(j, kultur) {
        const S = globalThis.__samenCore;
        if (!S || !S.epocheVon) throw new Error("vehicle: das Mittelalter des Wagens liest die Zeit der Welt (samen-core.js `epocheVon`)");
        let r = KULTUR_RAUM[kultur] || "mitteleuropa";
        while (S.ZEIT_GESETZ.regionen.indexOf(r) < 0 && RAUM_ERBT[r]) r = RAUM_ERBT[r];
        return S.epocheVon(j, r).i >= S.ZEIT_GESETZ.epochen.findIndex((e) => e.id === "mittelalter");
    }
    // die Dichte des Motors im Jahr j (`WAGEN_ZEIT.motor`, 1970 = 1, linear zwischen den Knoten) — Leser: `wagenFuer` (wer schon Motor
    // fährt) und `einspurAnteil` (der Abstand zur Sättigung)
    function motorDichte(j) {
        const M = WAGEN_ZEIT.motor;
        let d = j >= M[M.length - 1][0] ? 1 : 0;
        for (let i = 1; i < M.length; i++)
            if (j >= M[i - 1][0] && j < M[i][0]) d = M[i - 1][1] + ((M[i][1] - M[i - 1][1]) * (j - M[i - 1][0])) / (M[i][0] - M[i - 1][0]); // prettier-ignore
        return d;
    }
    function wagenFuer(gattung, jahr, saat, kultur) {
        const j = +jahr;
        if (!Number.isFinite(j)) return { rezept: gattung, ov: null, stufe: "heute" }; // ohne Jahr der Wagen von heute (das Labor)
        if (j < WAGEN_ZEIT.rad) return { rezept: gattung, ov: { epoche: 0 }, stufe: "schlitten" };
        let h = (saat >>> 0) ^ 0x85ebca6b; // der Same des Wagens → [0, 1): wer in der Spanne schon Motor fährt
        h = Math.imul(h ^ (h >>> 16), 0x7feb352d) >>> 0;
        h = Math.imul(h ^ (h >>> 15), 0x846ca68b) >>> 0;
        const u = ((h ^ (h >>> 16)) >>> 0) / 4294967296;
        // die Einspur fährt ab ihrem ersten Jahr ohne den Wurf des Fuhrwerks — ihren Anteil am Ort setzt schon die Flotte
        // (`einspurAnteil`); die Gattung ihres Jahrs trägt die Gestalt ihrer Epoche (`einspurZeit`, B25)
        if (PRESETS[gattung] && PRESETS[gattung].fx && PRESETS[gattung].fx.einspur && j >= EINSPUR.ab) {
            const rezept = gattungImJahr(gattung, j);
            return { rezept, ov: einspurZeit(rezept, j), stufe: stufeBei(Math.max(3, epocheAusJahr(j))) };
        }
        // der Pickup fährt Motor erst als Model T mit Pick-up-Kasten (1925, `WAGEN_ZEIT.pickup`) — vorher fährt seine Rolle das Fuhrwerk
        const anteil = motorDichte(j);
        if (u >= anteil || (gattung === "pickup" && j < WAGEN_ZEIT.pickup)) {
            const Z = WAGEN_ZEIT,
                band = j < Z.speiche ? "scheibe" : !wagenMittelalter(j, kultur) ? "antike" : j < Z.neuzeit ? "mittelalter" : j < Z.feder ? "neuzeit" : "feder", // prettier-ignore
                T = WAGEN_KULTUR[band],
                raum = raumDesWagens(KULTUR_RAUM[kultur] || "mitteleuropa", saat);
            // die Zeile des Raums, sonst die des Raums, den er erbt (`RAUM_ERBT`), sonst die der Zeit
            let id = null;
            for (let r = raum; r && id == null; r = RAUM_ERBT[r]) id = T[r] && T[r][gattung];
            if (id == null) id = T._[gattung] || "leiterwagen";
            if (id === "rikscha" && j < Z.rikscha) id = "handkarren"; // vor der Jinrikisha zieht der Mensch den Karren
            // das Equid vor dem Kummet (`KUMMET_AB`) zieht am Joch auf dem Jochsattel — die Anspannung reist im Wunsch des Wagens
            const zt = id === "leiterwagen" ? "pferd" : FUHRWERK[id].zieher,
                joch = ZUGTIER[zt] && ZUGTIER[zt].equid && zt !== "onager" && j < (fernOsten(raum) ? KUMMET_AB.fernost : KUMMET_AB._) ? { anspannung: "jochsattel" } : null,
                horn = ZUGTIER[zt] && ZUGTIER[zt].equid && j < (fernOsten(raum) ? HUFEISEN_AB.fernost : HUFEISEN_AB._) ? { huf: "horn" } : null;
            const wunsch = joch || horn ? Object.assign({}, joch, horn) : null;
            return { rezept: "karren", ov: id === "leiterwagen" ? wunsch : Object.assign({ fuhrwerk: id }, wunsch), stufe: id };
        }
        const e = Math.max(3, epocheAusJahr(j)); // die Achse des Jahrs, nie unter dem Motorwagen
        return { rezept: gattungImJahr(gattung, j), ov: e === 4 ? null : { epoche: e }, stufe: stufeBei(e) };
    }
    // DIE ART IST NIE JÜNGER ALS IHR ORT (Radeon 6.12.: Wagen 11 in Daetert ist ein Supersport — der Ort lebt 1949): die Flotte gibt
    // dem Platz eine Gattung von heute (`flotte`, ihr Anteil am Bestand); fährt dort schon der Motor, nimmt der Wagen die Gattung, die
    // es im Jahr des Orts gab (`gattungImJahr`). Eine Gattung mit eigener Linie beginnt mit ihrem ersten Knoten (`EPOCHE_ZWISCHEN`,
    // `ab`, sonst `jahr`: der GT mit dem GT40, ab 1960), wenn `GATTUNG_AB` kein früheres Jahr nennt — der Supersportwagen beginnt
    // 1966 (Lamborghini Miura, Wikipedia „Supercar“: der erste, den man so nennt; seine Linie trägt erst den Knoten 2017). Davor
    // fährt ihre Rolle die ältere Art, die sie ablöste (`GATTUNG_VOR`): der Supersport als GT, der GT als Limousine. Ohne Jahr (das
    // Labor) und vor dem Motor (dort wählt die Rolle das Fuhrwerk) gilt die Gattung selbst. Leser: `wagenFuer` — die Flotte des
    // Orts (`_verkehrFahrzeug`) und das Bild des Wagens (`_verkehrWagenStellen`) lesen dieselbe Wahl.
    // Die Einspur ebenso (B25): der Supersport mit der Suzuki GSX-R750 (1985, Alu-Rahmen, Vollverkleidung), die Reiseenduro mit
    // der BMW R 80 G/S (1980), der Café Racer mit den Sechzigern (Ace Cafe), der Cruiser mit der Harley EL Knucklehead (1936);
    // davor fährt ihre Rolle das nackte Motorrad.
    const GATTUNG_AB = Object.freeze({ supersport: 1966, motorrad_supersport: 1985, motorrad_adventure: 1980, motorrad_cafe: 1960, motorrad_cruiser: 1936, motorrad_unterbein: 1958, motorrad_roller: 1946 }); // prettier-ignore
    const GATTUNG_VOR = Object.freeze({ supersport: "gt", gt: "limousine", motorrad_supersport: "motorrad_cafe", motorrad_cafe: "motorrad_naked", motorrad_adventure: "motorrad_naked", motorrad_cruiser: "motorrad_naked", motorrad_unterbein: "motorrad_naked", motorrad_roller: "motorrad_naked" }); // prettier-ignore
    // ── DIE GESTALT DER EINSPUR IN IHRER ZEIT (B25, GLIED D6/Aufbau): das Rezept trägt das Motorrad von heute; im Jahr des Orts
    // trägt es Rad, Reifen, Bremse, Kühlung und Kultur seiner Epoche als Wunsch über dem Rezept (`wagenFuer` → `_verkehrFahrzeug`
    // → `exportDrive`). Quellen (Hersteller-Daten): BMW R 32 (1923) Radstand 1 380 mm, Reifen 26 × 3 Zoll (R 0,33 m, B 76 mm),
    // Trommel 150 mm, Sitz 720 mm, Boxer · Triumph T120 (1959) 3.25-19 / 4.00-18 (R 0,324 / 0,330 m), Trommeln 203 / 178 mm,
    // Radstand 1 400 mm, Twin · Honda CB750 (1969) die erste Serien-Scheibe 296 mm vorn, Trommel 180 mm hinten, Radstand 1 455 mm,
    // luftgekühlter Reihen-Vierer. Ab 1985 (GSX-R750) gilt das Rezept. Cruiser und Reiseenduro (R 80 G/S, Boxer) behalten Motor,
    // Radstand, Sitz und Kultur ihres Rezepts. DER UMRISS reist mit (`vorderbau` · `heckbau` · `tankForm` · `rahmenForm`, gelesen in
    // einspurTeile · einspurPaket · einspurHaut): Trapezgabel bis zur Telegabel der BMW R 12 (1935), Starrrahmen bis zur Schwinge
    // der Norton Featherbed (1950), Flachtank der R 32, Einschleife der T120 (1959), Doppelschleife der CB750 (1969). Die Klassen
    // (`fx.klasse`, `einspurKlasse`) tragen ihren eigenen Umriss und nehmen keine Zeile.
    const EINSPUR_ZEIT = Object.freeze([
        { bis: 1935, ov: { radstand: 1.38, radRv: 0.33, radRh: 0.33, reifenV: 0.076, reifenH: 0.076, gabelOffset: 0.038, scheibeV: 0.15, scheibeH: 0.15, trommelV: 1, trommelH: 1, sitzhoehe: 0.72, kuehl: 0, motor: "boxer", moKultur: "legende", vorderbau: "trapez", heckbau: "starr", tankForm: "flach", rahmenForm: "cradle" } }, // prettier-ignore
        { bis: 1950, ov: { radstand: 1.38, radRv: 0.33, radRh: 0.33, reifenV: 0.083, reifenH: 0.083, gabelOffset: 0.035, scheibeV: 0.2, scheibeH: 0.2, trommelV: 1, trommelH: 1, sitzhoehe: 0.72, kuehl: 0, motor: "boxer", moKultur: "legende", heckbau: "starr", rahmenForm: "cradle" } }, // prettier-ignore
        { bis: 1969, ov: { radstand: 1.4, radRv: 0.324, radRh: 0.33, reifenV: 0.083, reifenH: 0.102, gabelOffset: 0.035, scheibeV: 0.203, scheibeH: 0.178, trommelV: 1, trommelH: 1, sitzhoehe: 0.79, kuehl: 0, motor: "twin", moKultur: "legende", rahmenForm: "einschleife" } }, // prettier-ignore
        { bis: 1985, ov: { radstand: 1.45, radRv: 0.324, radRh: 0.33, reifenV: 0.083, reifenH: 0.102, gabelOffset: 0.035, scheibeV: 0.296, scheibeH: 0.18, trommelV: 0, trommelH: 1, sitzhoehe: 0.81, kuehl: 0, motor: "reihe", moKultur: "legende", rahmenForm: "cradle" } }, // prettier-ignore
    ]);
    const EINSPUR_EIGEN = Object.freeze(["radstand", "sitzhoehe", "motor", "moKultur"]); // (was der Cruiser selbst trägt)
    function einspurZeit(rezept, jahr) {
        const pre = PRESETS[rezept];
        if (!pre || !(pre.fx && pre.fx.einspur) || pre.fx.klasse) return null;
        const K = EINSPUR_ZEIT.find((k) => +jahr < k.bis);
        if (!K) return null;
        if (pre.fx.verk !== "cruiser" && pre.fx.verk !== "adv") return Object.assign({}, K.ov); // (Cruiser und G/S tragen ihren Motor selbst)
        const ov = {};
        for (const k in K.ov) if (!EINSPUR_EIGEN.includes(k)) ov[k] = K.ov[k];
        return ov;
    }
    // DER NERV DER ZEIT (Ratsche, O(1), still bis zum Bruch): liest die Wahl, die `wagenFuer` setzt — eine Gattung vor ihrem
    // Antritt (`GATTUNG_AB`), eine Scheibe vorn vor der CB750 (1969), eine Vollverkleidung vor der GSX-R750 (1985). → Grund | null.
    function einspurZeitHaelt(rezept, ov, jahr) {
        const pre = PRESETS[rezept],
            j = +jahr;
        if (!pre || !(pre.fx && pre.fx.einspur) || !Number.isFinite(j)) return null;
        const ab = gattungAb(rezept);
        if (ab != null && j < ab) return `${rezept} ${j} vor ihrem Antritt ${ab}`;
        const vorn = ov && ov.trommelV != null ? ov.trommelV : pre.s.trommelV;
        if (!vorn && j < 1969) return `${rezept} ${j} trägt vorn eine Scheibe vor 1969 (Honda CB750)`;
        if (pre.fx.verk === "voll" && j < 1985) return `${rezept} ${j} trägt die Vollverkleidung vor 1985 (Suzuki GSX-R750)`;
        if (pre.fx.klasse) return null; // (die Klasse trägt ihren Umriss selbst)
        const vb = ov && ov.vorderbau != null ? ov.vorderbau : pre.fx.vorderbau,
            hb = ov && ov.heckbau != null ? ov.heckbau : pre.fx.heckbau;
        if (vb !== "trapez" && j < 1935) return `${rezept} ${j} trägt die Telegabel vor 1935 (BMW R 12)`;
        if (hb !== "starr" && j < 1950) return `${rezept} ${j} trägt die Schwinge vor 1950 (Norton Featherbed)`;
        return null;
    }
    function gattungAb(g) {
        if (GATTUNG_AB[g] != null) return GATTUNG_AB[g];
        let ab = null;
        for (const K of EPOCHE_ZWISCHEN)
            if (K.linie === g) {
                const a = K.ab != null ? K.ab : K.jahr;
                if (ab == null || a < ab) ab = a;
            }
        return ab;
    }
    function gattungImJahr(g, j) {
        for (let ab = gattungAb(g); ab != null && j < ab && GATTUNG_VOR[g]; ab = gattungAb(g)) g = GATTUNG_VOR[g];
        return g;
    }
    // ── DAS BAND DER GATTUNG (mensch.fahrzeug.gestalt S1): woran das Auge die Gattung eines Wagens auf der Straße liest — Länge,
    // Höhe, Radstand, der Glas-Anteil der Flanke und die Neigung der Frontscheibe — als Band der Vorbilder. Quellen: Wikipedia-
    // Infobox VW Golf 8 4 284 · 1 456 · 2 636 mm, VW Tiguan II 4 486 · 1 673 · 2 681 mm, Volvo XC60 4 708 · 1 651 · 2 865 mm;
    // Luccarelli et al. (nach TUM 2014): Glashaus : Körper ≈ 1 : 2 (DLO ≈ 0,33, Vans ausgenommen); TRL-Erhebung 2000 an 27 Pkw:
    // Frontscheibe 27–34° über der Waagrechten, der Land Rover als Ausreißer 49°. Bis hier standen alle sechs Scheiben 61–73°
    // (windshieldRake 0,3–0,55) über einem Glashaus von 40–47 % der Höhe: jede Gattung las als Kasten der Fünfziger, der Kleinwagen
    // als Geländewagen, der SUV als flacher Kombi (stadt-voll 4.12., 12 m vor dem Wagen: 5 von 21 lesbar). Leser: der Verkehr der
    // Siedlung (`_verkehrAnlegen`, die Sprosse im Gesetz). `masse` (frei): die Maße eines Wagens statt der seines Rezepts (der Mutant,
    // der eigene Wagen). → { vorbild, mass, aus: die Maße außerhalb ihres Bands, liest, erkannt } | null.
    // SCHARF GEGEN DEN MUTANTEN (Koordinator 4.12.: „ein Maß, das nicht fallen kann, ist kein Maß“ — ein Wagen ± 30 % verzogen oder
    // mit den Maßen einer fremden Gattung muss als NICHT erkannt lesen; mit EINEM Band „Sportwagen“ und Bodenfreiheit nur am SUV
    // las 11 von 112): die Bodenfreiheit trägt jede Gattung (Wikipedia „Ride height“: Straßenwagen 16–17 cm, Sportwagen 13,5–14 cm,
    // SUV 19–22 cm; Ferrari F40 12,5 cm), der Sportwagen teilt sich nach der Höhe in GT (Porsche 911/992: 4 519 · 1 298 · 2 450 mm)
    // und Supersportwagen (Lamborghini Aventador 4 780 · 1 136 · 2 700 mm, F40 4 358 · 1 124 · 2 450 mm).
    const GATTUNG_BAND = {
        kompakt_fwd: { vorbild: "Kleinwagen", L: [3.8, 4.4], H: [1.4, 1.52], WB: [2.45, 2.7], dlo: [0.3, 0.38], scheibe: [26, 36], frei: [0.12, 0.17] },
        limousine: { vorbild: "Limousine", L: [4.6, 5.1], H: [1.4, 1.52], WB: [2.75, 3.1], dlo: [0.3, 0.38], scheibe: [26, 36], frei: [0.12, 0.17] },
        suv: { vorbild: "SUV", L: [4.3, 4.9], H: [1.6, 1.8], WB: [2.6, 2.95], dlo: [0.3, 0.38], scheibe: [26, 38], frei: [0.18, 0.26] },
        transporter: { vorbild: "Lieferwagen", L: [4.8, 5.4], H: [1.9, 2.1], WB: [3.0, 3.4], dlo: [0.34, 0.44], scheibe: [35, 50], frei: [0.14, 0.2] },
        gt: { vorbild: "GT", L: [4.3, 4.9], H: [1.18, 1.34], WB: [2.4, 2.95], dlo: [0.28, 0.36], scheibe: [23, 32], frei: [0.1, 0.15] },
        supersport: { vorbild: "Supersportwagen", L: [3.9, 4.8], H: [1.05, 1.17], WB: [2.4, 2.8], dlo: [0.28, 0.36], scheibe: [18, 28], frei: [0.075, 0.13] },
        // der Pickup (die Gattung Pickup): um das Vorbild Ford F-150 SuperCrew 5,5 ft (Ford Technical Specifications: 5 893 · 1 915 ·
        // 3 693 mm, Bodenfreiheit 208 mm; die Fläche endet an der Klappe, 0,10 m vor dem Trittstoßfänger) — das Band GEWÄHLT von der
        // kurzen Kabine bis zum langen Kasten; das Glas über der Brüstung niedrig (die Kabine steht hoch auf dem Rahmen)
        pickup: { vorbild: "Pickup", L: [5.2, 6.4], H: [1.78, 2.05], WB: [3.1, 4.0], dlo: [0.24, 0.34], scheibe: [32, 46], frei: [0.19, 0.28] },
    };
    function gattungBand(id, masse) {
        const B = GATTUNG_BAND[id],
            pre = PRESETS[id];
        if (!B || !pre) return null;
        const P = Object.assign({}, DEFAULT_P, BASE_P, pre.s, pre.fx);
        // die Länge liest die gezeichnete Fläche (`blechMass`: Nase bis Heck — dieselbe Zahl wie Radstand + Überhänge, denn die
        // Fläche endet an beiden Stationen)
        const mass = masse || {
            L: blechMass(P).L,
            H: P.dach,
            WB: P.radstand,
            dlo: (P.dach - P.guertel) / P.dach,
            scheibe: (Math.atan2(1, P.windshieldRake) * 180) / Math.PI,
            frei: P.fahrhoehe,
        };
        const aus = Object.keys(mass).filter((k) => B[k] && !(mass[k] >= B[k][0] && mass[k] <= B[k][1]));
        // BLIND ERKANNT: welche Vorbilder das Auge aus den Maßen allein liest (ihr Band hält jedes Maß) — erkannt ist der Wagen,
        // wenn genau sein eigenes Vorbild übrig bleibt (der Kleinwagen, der auch als Limousine läse, ist nicht erkannt)
        const liest = [...new Set(Object.values(GATTUNG_BAND).filter((X) => Object.keys(mass).every((k) => !X[k] || (mass[k] >= X[k][0] && mass[k] <= X[k][1]))).map((X) => X.vorbild))]; // prettier-ignore
        return { vorbild: B.vorbild, mass, aus, liest, erkannt: liest.length === 1 && liest[0] === B.vorbild };
    }
    // DIE SILHOUETTE JE EPOCHE (mensch.fahrzeug.gestalt S2, Buch: „Silhouette gegen Museumsfoto IoU ≥ 0,7“) — HALB GELESEN: ohne
    // Foto (Koordinator 5.12., Weg b: keine Downloads) ist das Vorbild eine MASS-HÜLLE aus den Maßen, die ein Museum oder ein
    // Katalog zu seinem Objekt nennt; was die Quelle nicht nennt, ist GEWÄHLT und steht beim Namen (`gewaehlt`). Eine Stufe ohne
    // Objekt trägt keinen Wert (`grund`). Die Hülle ist der UMRISS des Vorbilds (omen-d zeit1; vorher das Rechteck L × H bzw.
    // samt Rad-Scheiben — ein Umriss, den kein Wagen der Zeit füllt: die Kutsche läse gegen ihr eigenes Rechteck 0,4): `form`
    // die Vielecke (x von hinten 0 bis vorn L, Boden y 0), `raeder` die Scheiben [x der Achse, Radius]. Je Stufe EIN Vorbild,
    // der AHN des Rezepts (`ahn`: der Renner, der Lieferwagen) trägt sein eigenes. Gemessen wird die gebaute Seiten-Silhouette
    // (Vorlage längs x, Boden y 0, Raster `zelle`; ohne die Deichsel — die Quellen messen den Wagen, nie das Gespann) mit
    // gefüllten Löchern (der Umriss: die Speichen füllen ihr Rad, das Faltdach seine Seite) gegen die Hülle, beide auf die Mitte
    // ihrer Länge gelegt: IoU = Schnitt ÷ Vereinigung der Zellen.
    const SILHOUETTE_HUELLE = {
        schlitten: { grund: "ohne Museums-Quelle (Kuokkanen 2000 nennt nur Kufen-Längen)" },
        ochsenkarren: { grund: "ohne Museums-Quelle (Laibacher Moor: nur Rad Ø 72 cm und Achse 125 cm, kein Wagen)" },
        kutsche: {
            quelle: "KHM Wien, Wagenburg W 7, Rokoko-Berline um 1740: L. 600 cm, H. 270 cm",
            L: 6.0,
            H: 2.7,
            // die Teile der Berline (die Risse der Zeit, Kreisel / Ginzrot): das hohe Hinterrad unter dem Kasten, das kleine
            // Vorderrad unter dem Bock, der Kasten in Riemen zwischen den Achsen, die Krone auf dem Dach, der Bock mit Behang,
            // hinten das Brett der Bedienten über den Federn, unten der Langbaum über die ganze Länge
            gewaehlt: "Hinterrad Ø 1,6 m, Vorderrad Ø 1,06 m, Achsen 3,65 m; Kasten 2,2 × 1,5 m ab 0,95 m, Krone bis H; Bock über der Vorderachse bis 2,05 m, das Fußbrett bis L; Bedientenbrett über dem Koffer; Langbaum 0,66–0,84 m",
            form: [
                [[1.5, 0.95], [1.45, 2.45], [3.75, 2.45], [3.7, 0.95]],
                [[2.3, 2.45], [2.3, 2.7], [2.9, 2.7], [2.9, 2.45]],
                [[3.75, 1.45], [3.8, 2.05], [5.0, 2.05], [5.05, 1.45]],
                [[5.0, 1.4], [6.0, 1.72], [6.0, 1.6], [5.05, 1.3]],
                [[0.05, 1.05], [0.05, 1.42], [1.5, 1.42], [1.5, 1.05]],
                [[0.3, 0.66], [0.3, 0.84], [4.9, 0.84], [4.9, 0.66]],
            ],
            raeder: [[0.95, 0.8], [4.6, 0.53]],
        },
        motorwagen: {
            quelle: "The Henry Ford 71.82.1, Ford Model T Touring 1914: overall length 134.5 in, height 76 in, wheelbase 100 in",
            L: 3.416,
            H: 1.93,
            WB: 2.54,
            radD: 0.762, // Reifen 30 × 3½ in (Ford-Katalog 1915, nicht das Museum)
            // die Höhe 76 in ist die des geschlossenen Verdecks: das Dach reicht von der Scheibe bis über die Rückbank
            gewaehlt: "Rad Ø aus dem Katalog; vorn 0,30 m, hinten 0,58 m Überhang; Haube 1,17 m, Scheibe 1,2 m hinter der Vorderachse, Verdeck zu; Trittbrett 0,45 m",
            form: [[[0, 0.45], [0, 1.15], [0.5, 1.93], [2.05, 1.93], [2.12, 1.15], [3.18, 1.18], [3.22, 0.8], [3.416, 0.72], [3.416, 0.45]]],
            raeder: [[0.58, 0.381], [3.12, 0.381]],
            ahn: {
                renner: {
                    quelle: "Mercer Raceabout Typ 35 (1911–1914): Radstand 108 in, Reifen 32 × 4 in (Angaben der Literatur, nicht am Objekt gelesen)",
                    L: 3.62,
                    H: 1.32,
                    WB: 2.743,
                    radD: 0.813,
                    gewaehlt: "Überhang vorn 0,33 m, hinten 0,55 m (Tank und Reserverad); Haube 1,05 m, Sitze 1,15 m, Lenkrad und Monokel 1,32 m; Rahmen über der Achse ab 0,5 m",
                    form: [
                        [[0.05, 0.5], [0.05, 1.12], [1.0, 1.15], [1.6, 1.15], [1.9, 1.32], [2.0, 1.32], [2.05, 1.02], [3.2, 1.05], [3.25, 0.5]],
                        [[3.2, 0.85], [3.62, 0.75], [3.62, 0.6], [3.2, 0.5]],
                    ],
                    raeder: [[0.55, 0.406], [3.293, 0.406]],
                },
                liefer: {
                    quelle: "Ford Model T Delivery 1912 (das Fahrgestell des Model T: Radstand 100 in, Reifen 30 in)",
                    L: 3.416,
                    H: 2.05,
                    WB: 2.54,
                    radD: 0.762,
                    gewaehlt: "der Kasten 2,1 m lang bis 2,05 m hoch, sein Dach über dem Fahrer bis zur Spritzwand; Haube und Überhänge wie der Touring",
                    form: [[[0, 0.45], [0, 2.05], [2.1, 2.05], [2.12, 1.15], [3.18, 1.18], [3.22, 0.8], [3.416, 0.72], [3.416, 0.45]]],
                    raeder: [[0.58, 0.381], [3.12, 0.381]],
                },
                pritsche: {
                    quelle: "The Henry Ford, Ford Model T Runabout mit Pick-up-Kasten 1925: der Stahlkasten 56 × 40¾ in (das Fahrgestell des Model T: Radstand 100 in, Reifen 30 in)",
                    L: 3.81,
                    H: 1.85,
                    WB: 2.54,
                    radD: 0.762,
                    gewaehlt: "Überhang vorn 0,30 m, hinten 0,97 m (der Kasten 1,42 m bis ans Heck); Kasten 0,36 m hoch ab 0,62 m; EIN Sitz 0,86 m hinter der Scheibe, die 1,2 m hinter der Vorderachse steht; Verdeck 1,85 m; Haube 1,0 m, Kühler 1,12 m; Rahmen 0,49–0,6 m",
                    form: [
                        [[0, 0.6], [0, 0.99], [1.42, 0.99], [1.42, 0.6]],
                        [[1.42, 0.55], [1.42, 1.12], [1.36, 1.85], [2.32, 1.85], [2.32, 0.55]],
                        [[2.32, 0.55], [2.32, 1.0], [3.43, 1.0], [3.43, 1.12], [3.56, 1.12], [3.56, 0.55]],
                        [[0.05, 0.49], [0.05, 0.6], [3.76, 0.6], [3.76, 0.49]],
                        [[3.5, 0.8], [3.5, 1.0], [3.69, 1.0], [3.69, 0.8]],
                    ],
                    raeder: [[0.97, 0.381], [3.51, 0.381]],
                },
            },
        },
        // DIE PONTONFORM 1949 (Knoten der Zeit, `EPOCHE_ZWISCHEN`): je Ahn ein Vorbild der Jahre 1948–1950 mit den Maßen seines
        // Herstellers bzw. eines Katalogs; der Umriss zwischen ihnen ist GEWÄHLT nach der Seitenansicht, die jedes Lexikon zeigt
        // (Heckneigung, Haube, Dachlinie), die Räder aus der Reifengröße (Zoll: Felge + 2 × Flanke)
        ponton: {
            quelle: "Opel Kapitän 1948–1950: Länge 4620 mm, Radstand 2695 mm (Wikipedia), Höhe 1640 mm; Reifen 5.50-16 (ADAC Autokatalog, Kapitän ´50)",
            L: 4.62,
            H: 1.64,
            WB: 2.695,
            radD: 0.686,
            gewaehlt: "Überhang vorn 0,75 m, hinten 1,175 m; Kofferraum-Deck 1,05 m, Heckscheibe ab 0,85 m, Dach 1,75–2,75 m ab Heck, Scheibenfuß 1,15 m, Haube 1,1 → 1,02 m, Unterkante 0,3 m",
            form: [[[0, 0.3], [0, 0.7], [0.25, 0.92], [0.85, 1.05], [1.35, 1.55], [1.75, 1.64], [2.75, 1.64], [3.1, 1.15], [3.35, 1.1], [4.35, 1.02], [4.55, 0.85], [4.62, 0.55], [4.62, 0.3]]],
            raeder: [[1.175, 0.343], [3.87, 0.343]],
            ahn: {
                klein: {
                    quelle: "VW Käfer 1100 (1945–1953): Länge 4070 mm, Radstand 2400 mm, Höhe 1550 mm (Volkswagen Newsroom, Fahrzeugdaten); Reifen 5.00-16",
                    L: 4.07,
                    H: 1.55,
                    WB: 2.4,
                    radD: 0.66,
                    gewaehlt: "Überhang vorn 0,71 m, hinten 0,96 m; das Heck fällt in einem Bogen vom Dach (1,5–2,05 m ab Heck) bis 0,5 m, Scheibenfuß 1,05 m, Haube 0,92 → 0,62 m, Unterkante 0,28 m",
                    form: [[[0, 0.28], [0, 0.5], [0.12, 0.78], [0.45, 1.15], [0.95, 1.45], [1.5, 1.55], [2.05, 1.53], [2.45, 1.38], [2.75, 1.05], [3.3, 0.92], [3.8, 0.8], [4.0, 0.62], [4.07, 0.4], [4.07, 0.28]]],
                    raeder: [[0.96, 0.33], [3.36, 0.33]],
                },
                renner: {
                    quelle: "Porsche 356 (ab 1948): Länge 3870 mm, Radstand 2100 mm, Höhe 1300 mm (Wikipedia, die kürzeste Länge und das Coupé); Reifen 5.00-16",
                    L: 3.87,
                    H: 1.3,
                    WB: 2.1,
                    radD: 0.66,
                    gewaehlt: "Überhang vorn 0,83 m, hinten 0,94 m; das Heck fällt im Bogen vom Dach (1,15–2,0 m ab Heck), Scheibenfuß 0,98 m, Haube 0,82 → 0,55 m, Unterkante 0,25 m",
                    form: [[[0, 0.25], [0, 0.45], [0.2, 0.72], [0.6, 0.98], [1.15, 1.25], [1.6, 1.3], [2.0, 1.25], [2.3, 0.98], [2.9, 0.82], [3.5, 0.72], [3.8, 0.55], [3.87, 0.35], [3.87, 0.25]]],
                    raeder: [[0.94, 0.33], [3.04, 0.33]],
                },
                liefer: {
                    quelle: "VW Transporter T1 (ab 1950): Länge 4150 mm, Radstand 2400 mm, Höhe 1940 mm (ADAC Autokatalog); Reifen 5.50-16",
                    L: 4.15,
                    H: 1.94,
                    WB: 2.4,
                    radD: 0.686,
                    gewaehlt: "Überhang vorn 0,72 m, hinten 1,03 m; der Kasten bis 1,94 m mit gerundeten Kanten, die Front unter der geteilten Scheibe gewölbt bis 0,55 m, Unterkante 0,3 m",
                    form: [[[0, 0.3], [0, 1.75], [0.12, 1.9], [0.35, 1.94], [3.75, 1.94], [3.98, 1.85], [4.08, 1.55], [4.13, 1.0], [4.15, 0.55], [4.15, 0.3]]],
                    raeder: [[1.03, 0.343], [3.43, 0.343]],
                },
            },
        },
        // DER GT40 MK II 1966 (die GT-Linie, nur das Rezept mit `linie: "gt"`)
        gt40: {
            linie: "gt",
            quelle: "Ford GT40 (Wikipedia): Länge 160 in = 4 064 mm, Höhe 40,5 in = 1 029 mm, Radstand 95 in = 2 413 mm, Breite 70 in",
            L: 4.064,
            H: 1.029,
            WB: 2.413,
            radD: 0.66,
            gewaehlt: "Überhang vorn 0,82 m, hinten 0,83 m; das Heck abgeschnitten bis 0,85 m, die Hüfte über dem Hinterrad 0,95 m, die Motorhaube steigt zum Dach (1,0–1,029 m, 1,55–2,15 m ab Heck), Scheibenfuß 0,78 m bei 2,85 m, die Nase fällt flach bis 0,5 m, ihre Spitze 0,3 m; Unterkante 0,12 m; Rad Ø 0,66 m (15-Zoll-Felge)",
            form: [[[0, 0.12], [0, 0.85], [0.35, 0.93], [0.75, 0.95], [1.15, 0.98], [1.55, 1.02], [2.15, 1.029], [2.5, 0.95], [2.85, 0.78], [3.3, 0.68], [3.75, 0.58], [4.0, 0.45], [4.064, 0.3], [4.064, 0.12]]],
            raeder: [[0.83, 0.33], [3.243, 0.33]],
        },
        // DER GT VON HEUTE (die GT-Linie, gemessen auf der Stufe heute, `stufe`): die Corvette C8 Stingray
        gtHeute: {
            linie: "gt",
            stufe: "heute",
            quelle: "Chevrolet Corvette C8 (Wikipedia): Länge 4 630 mm, Höhe 1 234 mm, Radstand 2 723 mm, Breite 1 933 mm; Reifen 305/30 R20 (Rad Ø 0,69 m)",
            L: 4.63,
            H: 1.234,
            WB: 2.723,
            radD: 0.69,
            gewaehlt: "Überhang vorn 0,97 m, hinten 0,94 m; das Heck abgeschnitten bis 0,98 m, das Glas über dem Motor steigt zum Dach (1,19 m bei 1,5 m ab Heck), der Scheitel 1,234 m bei 2,2 m, Scheibenfuß 0,88 m bei 3,35 m, die Haube fällt bis 0,6 m, die Spitze 0,3 m; Unterkante 0,12–0,2 m",
            form: [[[0, 0.2], [0, 0.98], [0.25, 1.02], [0.8, 1.1], [1.5, 1.19], [2.2, 1.234], [2.6, 1.2], [3.0, 1.02], [3.35, 0.88], [3.9, 0.74], [4.35, 0.6], [4.6, 0.45], [4.63, 0.3], [4.63, 0.12]]],
            raeder: [[0.94, 0.34], [3.663, 0.34]],
        },
        // heute trägt die Stufe kein Museums-Vorbild; der Ahn einer Gattung trägt sein eigenes aus den Maßen des Herstellers
        heute: {
            grund: "ohne Museums-Quelle (heute)",
            ahn: {
                pritsche: {
                    quelle: "Ford, 2024 F-150 Technical Specifications, SuperCrew 5,5 ft 4x2: Länge 232,0 in, Kabinenhöhe 75,4 in, Radstand 145,4 in, Überhang 37,4 / 49,2 in, Front bis Kabinen-Rückwand 155,6 in, offene Klappe 32,9 in + Kasten innen 21,4 in, Böschungswinkel 21° / 18,6°, Reifen 275/65 R18",
                    L: 5.893,
                    H: 1.915,
                    WB: 3.693,
                    radD: 0.815,
                    gewaehlt: "die Unterkante hinten 0,42 m und vorn 0,37 m auf den Böschungswinkeln; die Heckscheibe senkrecht in der Rückwand; Dachvorderkante 1,30 m hinter der Vorderachse, der Windschutz-Fuß 0,64 m davor auf 1,40 m; die Haube fällt zur Kante 1,30 m",
                    form: [[[0, 0.42], [0, 1.379], [1.941, 1.379], [1.99, 1.915], [3.645, 1.915], [4.3, 1.4], [5.85, 1.3], [5.893, 1.25], [5.893, 0.37]]],
                    raeder: [[1.25, 0.4075], [4.943, 0.4075]],
                },
            },
        },
        zukunft: { grund: "ohne Museums-Quelle (2150)" },
    };
    // das Vorbild einer Gattung auf einer Stufe: das ihres Ahns (auch auf einer Stufe ohne eigenes Vorbild: der Pickup von heute),
    // sonst das der Stufe; null ohne Hülle
    function huelleVorbild(stufe, ahn) {
        const Q = SILHOUETTE_HUELLE[stufe];
        if (!Q) return null;
        if (Q.ahn && Q.ahn[ahn]) return Q.ahn[ahn];
        return Q.L ? Q : null;
    }
    function huelleInnen(V, x, y) {
        for (const [cx, r] of V.raeder) if ((x - cx) * (x - cx) + (y - r) * (y - r) <= r * r) return true;
        for (const poly of V.form) {
            let c = false;
            for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
                const [xi, yi] = poly[i],
                    [xj, yj] = poly[j];
                if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
            }
            if (c) return true;
        }
        return false;
    }
    function seitenSilhouette(g, Z) {
        g.updateMatrixWorld(true);
        const tri = [],
            v = new THREE.Vector3();
        let x0 = Infinity,
            x1 = -Infinity,
            y0 = Infinity,
            y1 = -Infinity;
        const ohne = new Set();
        g.traverse((o) => {
            if (o.name === "deichsel" || (o.userData && o.userData.gespann === true)) o.traverse((k) => ohne.add(k));
        });
        g.traverse((o) => {
            if (!o.isMesh || !o.geometry || o.visible === false || ohne.has(o)) return;
            const p = o.geometry.attributes.position,
                ix = o.geometry.index,
                P = [];
            for (let i = 0; i < p.count; i++) {
                v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld);
                P.push([v.x, v.y]);
                [x0, x1, y0, y1] = [Math.min(x0, v.x), Math.max(x1, v.x), Math.min(y0, v.y), Math.max(y1, v.y)];
            }
            const n = ix ? ix.count : p.count;
            for (let i = 0; i + 2 < n; i += 3)
                tri.push([P[ix ? ix.getX(i) : i], P[ix ? ix.getX(i + 1) : i + 1], P[ix ? ix.getX(i + 2) : i + 2]]);
        });
        // ein Rand von einer Zelle rundum: die Flut der Löcher beginnt außen
        const xa = x0 - Z,
            yb = Math.min(0, y0) - Z,
            W = Math.ceil((x1 - xa) / Z) + 2,
            H = Math.ceil((y1 - yb) / Z) + 2,
            R = new Uint8Array(W * H);
        for (const [a, b, c] of tri) {
            const d = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]);
            if (Math.abs(d) < 1e-12) continue;
            const i0 = Math.max(0, Math.floor((Math.min(a[0], b[0], c[0]) - xa) / Z)),
                i1 = Math.min(W - 1, Math.ceil((Math.max(a[0], b[0], c[0]) - xa) / Z)),
                j0 = Math.max(0, Math.floor((Math.min(a[1], b[1], c[1]) - yb) / Z)),
                j1 = Math.min(H - 1, Math.ceil((Math.max(a[1], b[1], c[1]) - yb) / Z));
            for (let j = j0; j <= j1; j++)
                for (let i = i0; i <= i1; i++) {
                    const px = xa + (i + 0.5) * Z - c[0],
                        py = yb + (j + 0.5) * Z - c[1],
                        l1 = ((b[1] - c[1]) * px + (c[0] - b[0]) * py) / d,
                        l2 = ((c[1] - a[1]) * px + (a[0] - c[0]) * py) / d;
                    if (l1 >= 0 && l2 >= 0 && l1 + l2 <= 1) R[j * W + i] = 1;
                }
        }
        // DER UMRISS: was die Flut von außen nicht erreicht, ist innen (das Rad zwischen seinen Speichen, die Seite unter dem Verdeck)
        const aus = new Uint8Array(W * H),
            st = [];
        for (let i = 0; i < W; i++) st.push(i, (H - 1) * W + i);
        for (let j = 0; j < H; j++) st.push(j * W, j * W + W - 1);
        while (st.length) {
            const k = st.pop();
            if (aus[k] || R[k]) continue;
            aus[k] = 1;
            const i = k % W;
            if (i > 0) st.push(k - 1);
            if (i < W - 1) st.push(k + 1);
            if (k >= W) st.push(k - W);
            if (k < W * (H - 1)) st.push(k + W);
        }
        for (let k = 0; k < W * H; k++) R[k] = aus[k] ? 0 : 1;
        return { R, W, H, x0: xa, yb, Z, L: x1 - x0, xm: (x0 + x1) / 2 };
    }
    function silhouetteIoUHuelle(S, V) {
        const dx = V.L / 2 - S.xm,
            Z = S.Z,
            xa = Math.min(S.x0, -dx),
            xb = Math.max(S.x0 + S.W * Z, V.L - dx),
            yt = Math.max(S.yb + S.H * Z, V.H + Z);
        let und = 0,
            oder = 0;
        for (let y = S.yb + Z / 2; y < yt; y += Z)
            for (let x = xa + Z / 2; x < xb; x += Z) {
                const i = Math.floor((x - S.x0) / Z),
                    j = Math.floor((y - S.yb) / Z),
                    a = i >= 0 && i < S.W && j >= 0 && j < S.H && S.R[j * S.W + i] === 1,
                    b = huelleInnen(V, x + dx, y);
                if (a && b) und++;
                if (a || b) oder++;
            }
        return oder ? und / oder : 0;
    }
    // die IoU einer Gattung auf einer Stufe (Stufe 1 des Baus, Raster 2 cm) — die Geometrie ist samen-frei (buildInstance), die
    // Zahl gilt je (Gattung, Stufe) und bleibt gemerkt. Die Stufe ist eine der Achse oder ein Knoten der Zeit (`stufeAchse`: der
    // Knoten auf der Achse seines Jahrs). `ov` (das Labor): ein Stempel über dem Rezept — gerechnet, nie gemerkt.
    const _silhouetteMerk = new Map();
    function silhouetteIoU(id, stufe, ov) {
        const k = id + "|" + stufe;
        if (!ov && _silhouetteMerk.has(k)) return _silhouetteMerk.get(k);
        const pre = PRESETS[id],
            V = pre && huelleVorbild(stufe, (pre.fx && pre.fx.ahn) || (pre.s && pre.s.ahn)),
            Qs = SILHOUETTE_HUELLE[stufe],
            e = stufeAchse(Qs && Qs.stufe ? Qs.stufe : stufe); // die Hülle einer Stufe der Linie (`stufe`: der GT von heute)
        const fremd = Qs && Qs.linie && ((pre && pre.fx) || {}).linie !== Qs.linie; // die Hülle einer Linie misst nur ihr Rezept
        let w = null;
        if (V && e != null && !fremd && !GATTUNG_STOFF[(pre.fx && pre.fx.topo) || (pre.s && pre.s.topo)]) {
            const g = buildInstance(id, 0, 1, Object.assign({ epoche: e }, ov));
            if (g) w = silhouetteIoUHuelle(seitenSilhouette(g, 0.02), V);
        }
        if (!ov) _silhouetteMerk.set(k, w);
        return w;
    }
    // DIE ZEILE DER STUFE 2 für eine Flotte (die Gattungen eines Orts): der kleinste Wert über Gattung × Stufe mit Hülle; `bau` nennt
    // je Stufe die Quelle, das Gewählte oder den Grund ohne Wert, und je Gattung ihre Zahlen. Der Bau einer Gattung kostet 30–75 ms
    // (node, Stufe 1): die fehlenden Paare rechnet je EINES ein Leerlauf-Takt (requestIdleCallback, sonst setTimeout), erst mit dem
    // letzten ruft `fertig({ wert, bau })` — nie im Takt des Rufers (zwölf Paare am Stück: 0,9 s kalt in node).
    function silhouetteZeile(typen, fertig) {
        const ids = [...new Set(typen)].filter((t) => PRESETS[t]);
        const stufen = Object.keys(SILHOUETTE_HUELLE).filter((k) => SILHOUETTE_HUELLE[k].L || SILHOUETTE_HUELLE[k].ahn);
        const offen = [];
        for (const st of stufen) for (const t of ids) if (!_silhouetteMerk.has(t + "|" + st)) offen.push([t, st]);
        const schluss = () => {
            const bau = { vorbild: "Maß-Hülle (nicht Museumsfoto: das Kriterium halb gelesen)" };
            let wert = Infinity;
            for (const [stufe, Q] of Object.entries(SILHOUETTE_HUELLE)) {
                const je = Q.L || Q.ahn ? ids.map((t) => [t, silhouetteIoU(t, stufe)]).filter(([, w]) => Number.isFinite(w)) : [];
                // eine Stufe ohne eigenes Vorbild: ihr Grund — mit dem Wert der Ahnen, die eine Gattung der Flotte dort trägt
                if (!Q.L && !je.length) {
                    bau[stufe] = Q.grund;
                    continue;
                }
                for (const [, w] of je) wert = Math.min(wert, w);
                const ahnen = Object.values(Q.ahn || {}).map((A) => " · " + A.quelle + " · GEWÄHLT " + A.gewaehlt).join("");
                if (!Q.L) {
                    bau[stufe] = Q.grund + ahnen + " · " + je.map(([t, w]) => t + " " + w.toFixed(2)).join(" ");
                    continue;
                }
                bau[stufe] = Q.quelle + " · GEWÄHLT " + Q.gewaehlt + ahnen + " · " + je.map(([t, w]) => t + " " + w.toFixed(2)).join(" ");
            }
            if (Number.isFinite(wert)) fertig({ wert, bau });
        };
        if (!offen.length) return schluss();
        const spaeter = typeof root.requestIdleCallback === "function" ? (f) => root.requestIdleCallback(f) : (f) => setTimeout(f, 0);
        const schritt = () => {
            const p = offen.shift();
            if (p) silhouetteIoU(p[0], p[1]);
            if (offen.length) spaeter(schritt);
            else schluss();
        };
        spaeter(schritt);
    }
    // Der Regler-Grundzustand (Original garage.js Z.712–714) + die Preset-Klick-Basis
    // (Z.816: heck/windshieldRake reset) — die Shell UND buildInstance mergen identisch.
    const DEFAULT_P = {
        leistung: 92, // kW/t der Gattung (das Antriebs-Gesetz, carPhys) — der GT
        cw: 0.31, // Luftwiderstands-Beiwert der Gattung
        radstand: 2.9,
        spur: 1.62,
        ueberhangV: 0.78,
        ueberhangH: 0.92,
        radR: 0.34,
        fahrhoehe: 0.13,
        guertel: 0.72,
        dach: 1.2,
        kabineMitte: -0.28,
        kabineLaenge: 1.7,
        tumblehome: 0.13,
        taille: 0.1,
        springRate: 95,
        damping: 12,
        grip: 1.0,
    };
    const BASE_P = { heck: "stufe", windshieldRake: 0.5 };

    // ── DIE ZEIT-ACHSE: EIN Gesetz, das die Rezept-Parameter durch die Geschichte formt ──
    // Der Regler `epoche` (0…5, PARAMS) läuft über die Stufen der Tafel; jede Stufe trägt ihr Jahr (die Welt rechnet
    // ihr Jahr per `epocheAusJahr` auf die Achse), ihre FORM (absolute Ziele der stetigen Parameter, `s`; der Charakter des
    // Rezepts überlebt zu `erbe` als Abstand zum Grund-Wagen DEFAULT_P) und ihre SPRÜNGE (`gestuft`: das Rad — Kufe, Vollrad,
    // Speichenrad, Felge, geschlossene Scheibe —, ob es frei neben dem Kasten steht, der Antrieb — Zugtier, Motor, leise —,
    // die Haut — offen oder mit Glashaus —, die eigene GESTALT `topo` — Kutsche, Motorwagen, Kanzel: TOPO statt der Haut
    // von heute) und ihre STOFFE (`stoffe`: die Tafel der Zeit über dieselben Stoff-Schlüssel, `epocheTafel`; `koerper` nennt
    // den Stoff des Kastens statt des Lacks der Gestalt — Holz, das Lackholz der Kutsche, das Wagengrün, die Keramik; nur „heute"
    // trägt den Lack des Samens).
    // `gestalt` nennt die Baugruppen, die die eigene Gestalt beim Namen trägt (die Linse E zählt sie am Bau; wer sie trägt, trägt
    // nie die Haut von heute `autoHaut`). Zwischen zwei Stufen interpoliert die Form stetig, die Sprünge trägt die nächste Stufe (Math.round): der Motorwagen
    // springt bei 2,5 aus der Kutsche, das Scheibenrad der Pontonform 1946 (3,37, ein Knoten der Zeit: `EPOCHE_ZWISCHEN`) aus dem Speichenrad. „heute" trägt nichts — der Regler auf 4 (und
    // jeder Bau ohne Epoche) ist der Bau von heute, byte-gleich (gate:asset-contract).
    const SCHEIBE = FUHRWERK.scheibenwagen; // die Stufe ochsenkarren IST der Scheibenwagen der Welt (eine Quelle der Maße)
    const EPOCHE_GESETZ = [
        {
            id: "schlitten",
            lab: "Schleife · Schlitten",
            jahr: -5000,
            erbe: 0.2,
            koerper: "holz",
            // DIE SCHLEIFE (fahrzeug.gestalt#2, Quelle Kuokkanen 2000, „Stone Age sledges of central-grooved type“, Fennoscandia
            // archaeologica XVI): die ganzen Kufen der Steinzeit 317,5 / 396 / 410 cm lang — radstand und Überhänge tragen den Läufer
            // über 3,2 m (vorher 2,8 m); die Spur 1,0 m ist die Länge der Querleisten (87–108 cm) zwischen den Kufen. Das Dach ist die
            // Höhe der Schleife am Bau (0,44 m, die Spitze der Kufe samt Querholz; vorher 1,0 m: die Masse der Form trug einen Kasten),
            // der Gürtel GEWÄHLT darunter (0,35 m)
            s: { radstand: 2.3, spur: 1.0, ueberhangV: 0.75, ueberhangH: 0.45, taille: 0, radR: 0.2, fahrhoehe: 0.22, guertel: 0.35, dach: 0.44, kabineMitte: -0.1, kabineLaenge: 1.2, tumblehome: 0, windshieldRake: 0.3 },
            gestuft: { rad: "kufe", radFrei: true, antrieb: "zugtier", haut: "offen", heck: "steil", tueren: 2, topo: "schleife" },
            gestalt: ["kufe", "ladeflaeche", "zug"],
            // die Schleife zieht der MENSCH am Seil (fahrzeug.gestalt#2): das Rind im Joch trägt erst das 4. Jahrtausend v. Chr. (Sherratt
            // 1981, „Plough and pastoralism“, die Revolution der Sekundärprodukte; die Schleife „pulled by a man, a dog“, Kuokkanen 2000).
            // Der Mensch ist der Ruderer der Gattung (`muskel`: 200 N, 100 W Dauer), sein Schritt 1,4 m/s (Bohannon 1997: 127–146 cm/s);
            // GEWÄHLT: vier am Seil. Gleitreibung 0,2 über die Erde
            antrieb: { zug: { tiere: 4, zieher: "mensch", kraftN: 200, leistungW: 100, vGang: 1.4 }, cw: 1.1, reibung: 0.2 },
            stoffe: { rimM: "holz", rimD: "holzDunkel", tire: "holzDunkel", steel: "holzDunkel", seat: "holz", trim: "holz", pillar: "holzDunkel", housing: "holzDunkel", grille: "holz", liner: "holzDunkel", drl: "holzDunkel", lensW: "holzDunkel", lensR: "holzDunkel", lensA: "holzDunkel" },
        },
        {
            id: "ochsenkarren",
            lab: "Ochsenkarren",
            jahr: -3000,
            erbe: 0.3,
            koerper: "holzRoh", // ohne Beize: die Lasur des Samens (0,45) färbte den Kasten der Kupferzeit olivgrün-dunkel; rohe Eiche wie das Rad
            // DER SCHEIBENKARREN (fahrzeug.gestalt#2, Quelle das Rad aus dem Laibacher Moor, um 3200 v. Chr., Narodni muzej Slovenije
            // / dLib „Kolo z osjo“: „Premer kolesa: 72 cm“, „dolžina osi: 125 cm“): radR 0,36 (vorher 0,42), die Spur 1,2 m die Achse
            // mit dem Rad an ihrem Ende; vier Räder trägt der Wagen des Bronocice-Gefäßes (um 3500 v. Chr.)
            // Radstand, Leib, Rad und Spur LIEST die Stufe aus dem Scheibenwagen der Welt (`FUHRWERK.scheibenwagen`: Radstand 1,2 D nach
            // dem Kupfermodell, je 0,21 D über die Achse) — vorher stand hier ein Zwilling mit eigenen Zahlen (Radstand 1,6 m = 2,2 D GEWÄHLT)
            s: { radstand: SCHEIBE.WB, spur: SCHEIBE.b, ueberhangV: (SCHEIBE.L - SCHEIBE.WB) / 2, ueberhangH: (SCHEIBE.L - SCHEIBE.WB) / 2, taille: 0, radR: SCHEIBE.D / 2, fahrhoehe: 0.42, guertel: 0.92, dach: 1.3, kabineMitte: -0.1, kabineLaenge: 1.4, tumblehome: 0, windshieldRake: 0.3 },
            // der Wagen ist ein offener LEITERRAHMEN mit hohem Bügel vorn (das Kupfermodell aus Anatolien, Neues Museum, wie `scheibenwagen`):
            // der Holm 0,42 D und der Scheitel des Bügels 0,85 D über der Achse, in Rad-Ø gemessen (vorher 0,18 und 0,44 m über dem Boden)
            gestuft: { rad: "voll", radFrei: true, antrieb: "zugtier", haut: "offen", heck: "steil", tueren: 2, topo: "scheibenkarren", rahmen: SCHEIBE.rahmen, holmD: SCHEIBE.holmD, buegelD: SCHEIBE.buegelD },
            gestalt: ["achse", "rad", "boden", "deichsel", "joch"],
            // das Vollrad rollt (0,06), die Ochsen gehen ihren Schritt (2,3 m/s)
            antrieb: { zug: { tiere: 2, zieher: "rind", kraftN: 700, leistungW: 550, vGang: 2.3 }, cw: 1.1, reibung: 0.06 },
            stoffe: { rimM: "felge", rimD: "holzRoh", tire: "felge", steel: "holzRoh", seat: "holz", trim: "holz", pillar: "holzRoh", housing: "holzRoh", grille: "holz", liner: "holzRoh", drl: "holzRoh", lensW: "holzRoh", lensR: "holzRoh", lensA: "holzRoh" },
        },
        {
            id: "kutsche",
            lab: "Kutsche · Fuhrwerk",
            jahr: 1700,
            erbe: 0.4,
            koerper: "lackholz",
            // DIE BERLINE (omen-d zeit1, Hülle KHM W 7): Achsen 3,65 m, das Hinterrad Ø 1,6 m, das Vorderrad zwei Drittel davon, der
            // Kasten 2,2 m lang hinter der Mitte der Achsen, sein Dach auf 2,35 m
            s: { radstand: 3.65, spur: 1.36, ueberhangV: 0.3, ueberhangH: 0.66, taille: 0, radR: 0.8, radVorn: 0.66, fahrhoehe: 0.55, guertel: 1.55, dach: 2.35, kabineMitte: -0.175, kabineLaenge: 2.2, tumblehome: 0, windshieldRake: 0.08, verdeck: 1 },
            gestuft: { rad: "speiche", radFrei: true, antrieb: "zugtier", topo: "kutsche" },
            // vier Pferde im Trab und Galopp (7 m/s), das Speichenrad mit Eisenreif (0,035)
            antrieb: { zug: { tiere: 4, zieher: "pferd", kraftN: 800, leistungW: 1100, vGang: 7 }, cw: 0.95, reibung: 0.035 },
            gestalt: ["kasten", "bock", "bank", "verdeck", "laterne", "unterwagen"],
            stoffe: { rimM: "felge", rimD: "messing", speiche: "speiche", tire: "eisen" },
        },
        {
            id: "motorwagen",
            lab: "früher Motorwagen",
            jahr: 1900,
            erbe: 0.5,
            koerper: "wagengruen",
            // DAS VORBILD (omen-d zeit1): der Tourenwagen Ford Model T 1914 mit geschlossenem Verdeck (Radstand 100 in, Reifen 30 in,
            // Höhe 76 in — die Hülle der Stufe); der AHN des Rezepts trägt sein eigenes Fahrzeug als feste Form (`ahn`, ohne Erbe: der
            // Renner ist der Mercer Raceabout, Radstand 108 in, Reifen 32 × 4 in; der Lieferwagen das Model T Delivery 1912)
            s: { radstand: 2.5, spur: 1.42, ueberhangV: 0.3, ueberhangH: 0.5, taille: 0, radR: 0.38, radVorn: 1, fahrhoehe: 0.34, guertel: 1.02, dach: 1.82, kabineMitte: -0.6, kabineLaenge: 1.7, tumblehome: 0, windshieldRake: 0.05, verdeck: 1 },
            ahn: {
                renner: { radstand: 2.74, radR: 0.406, ueberhangV: 0.33, ueberhangH: 0.4, fahrhoehe: 0.3, guertel: 1.04, kabineMitte: -0.45, kabineLaenge: 1.3 },
                liefer: { radstand: 2.54, radR: 0.381, ueberhangV: 0.3, ueberhangH: 0.58, guertel: 1.15, dach: 2.03 },
                // der Pick-up 1925 (Model T Runabout, Radstand 100 in, Reifen 30 in): die Scheibe 1,2 m hinter der Vorderachse wie
                // der Touring, EIN Sitz bis 0,86 m dahinter, dann der Kasten 56 in bis ans Heck (GEWÄHLT: Überhang 0,97 m); das Verdeck 1,85 m
                pritsche: { radstand: 2.54, radR: 0.381, ueberhangV: 0.3, ueberhangH: 0.97, guertel: 1.02, dach: 1.85, kabineMitte: -0.36, kabineLaenge: 0.86 },
            },
            gestuft: { rad: "speiche", radFrei: true, antrieb: "motor", topo: "motorwagen" },
            // der frühe Motor: 0,15 der Leistung von heute je Tonne, das aufrechte Blech (cw 0,8), Vollgummi (0,02)
            antrieb: { leistung: 0.15, cw: 0.8, reibung: 0.02 },
            gestalt: ["kuehler", "haube", "kotfluegel", "trittbrett", "scheinwerfer", "windschutz", "lenkrad", "rahmen"],
            stoffe: { rimM: "felge", rimD: "messing", speiche: "speiche" },
        },
        // DER WEG NACH HEUTE (omen-d zeit1, `bahn`): die Form läuft nicht linear über die 125 Jahre, sie holt früh auf — das Dach,
        // das Rad, die Bodenfreiheit und die Überhänge hatten um 1960 schon drei Viertel des Wegs hinter sich (Zwischen-Epoche
        // 3,5 = 1962: der Bruchteil 1 − (1 − t)² = 0,75; vorher 0,5 — ein Kasten auf hohen Rädern statt einer Limousine der Zeit).
        // Seit der Pontonform (Koordinator 5.12., `EPOCHE_ZWISCHEN`) trägt ein Knoten mit den Maßen von 1949 das frühe Aufholen:
        // die Form läuft linear über ihn, die Kurve `bahn` (1 − (1 − t)²) fiel — sie las 1949 als Kasten von 1910.
        { id: "heute", lab: "heute", jahr: 2025 },
        {
            id: "zukunft",
            lab: "Zukunft",
            jahr: 2150,
            erbe: 0.7,
            koerper: "keramik",
            s: { radstand: 3.0, spur: 1.66, ueberhangV: 0.62, ueberhangH: 1.2, taille: 0, radR: 0.35, fahrhoehe: 0.12, guertel: 0.8, dach: 1.22, kabineMitte: 0.35, kabineLaenge: 1.9, tumblehome: 0.2, windshieldRake: 0.9 },
            gestuft: { rad: "aero", radInnen: 0.08, antrieb: "leise", topo: "kanzel" },
            // der leise Antrieb: anderthalbfache Leistung je Tonne, die Kanzel (cw 0,2), der Leichtlauf-Reifen (0,009)
            antrieb: { leistung: 1.5, cw: 0.2, reibung: 0.009 },
            gestalt: ["monocoque", "kanzel", "lichtKante", "radVerkleidung"],
        },
    ];
    const EPOCHE_FORM = ["radstand", "spur", "ueberhangV", "ueberhangH", "taille", "radR", "fahrhoehe", "guertel", "dach", "kabineMitte", "kabineLaenge", "tumblehome", "windshieldRake", "radVorn", "verdeck"];
    // der Wert eines Maßes nur der Zeit an einer Stufe, die es nicht nennt: gleiche Räder (das Bronocice-Gefäß und das Kupfermodell
    // Anatoliens tragen vier gleiche Scheiben), kein Verdeck
    const EPOCHE_NEUTRAL = Object.freeze({ radVorn: 1, verdeck: 0 });
    // DIE KNOTEN DER ZEIT (Koordinator 5.12., „1949 liest wie 1910“): Formen zwischen zwei Stufen, die keine eigene Stufe der
    // Achse sind (der Regler 0…5 und jeder Stempel behalten ihre Bedeutung) — `epocheKnoten` führt die Form über sie.
    // DIE PONTONFORM (1949): der Kotflügel verschmilzt mit dem Leib, die Haube wird breit, die Scheibe steht steil, die Räder
    // werden kleiner, das Trittbrett fällt — die Haut des Wagens ist eine Fläche, nicht mehr Kasten auf Rahmen: ab 1946 trägt
    // jeder Wagen mit Motor die Haut (kein `topo`, die Stoffe und der Lack von heute), mit den Maßen seiner Zeit. Die Maße
    // tragen die Vorbilder der Hülle (`SILHOUETTE_HUELLE.ponton`); was ihre Quelle nicht nennt, ist GEWÄHLT, am Umriss des
    // Vorbilds gelesen.
    const EPOCHE_ZWISCHEN = [
        {
            id: "ponton",
            lab: "Ponton",
            zwischen: true,
            jahr: 1949,
            ab: 1946,
            erbe: 0.15,
            // die Limousine der Zeit (Opel Kapitän 1948: L 4,62 m, Radstand 2,695 m, H 1,64 m, Reifen 5.50-16) — der Grund der
            // Gattungen ohne eigenen Ahn (Limousine, SUV)
            s: { radstand: 2.695, spur: 1.4, ueberhangV: 0.75, ueberhangH: 1.175, radR: 0.343, felge: 0.6, fahrhoehe: 0.2, guertel: 1.12, dach: 1.64, kabineMitte: -0.62, kabineLaenge: 1.25, tumblehome: 0.14, taille: 0.02, windshieldRake: 0.55, backlightRake: 0.9, haube: 1.0, haubeBogen: 0.6, bugStirn: 0.6, bugSturz: 0.35, heckStirn: 0.6, heckSturz: 0.5, schweller: 0.25, roofArc: 0.05, cSaeule: 0.5 },
            // das Scheibenrad unter der Radkappe (die geschlossene Scheibe der Achse, ihr Deckel im Eisen des gepressten Stahls)
            gestuft: { heck: "stufe", rad: "aero" },
            stoffe: { rimD: "eisen" },
            motor: MOTOR_KAPITAEN, // der Motor der Zeit je Ahn (`motorBau`): der Grund fährt den Sechser des Kapitän
            fahr: FAHR_KAPITAEN, // und seine Fahrwerte (`fahrDerZeit`)
            ahn: {
                // der Kleinwagen der Zeit (VW Käfer 1100, 1945–1953: L 4,07 m, Radstand 2,40 m, H 1,55 m — VW Newsroom; Reifen 5.00-16)
                klein: { radstand: 2.4, spur: 1.29, ueberhangV: 0.71, ueberhangH: 0.96, radR: 0.33, felge: 0.62, fahrhoehe: 0.17, guertel: 1.02, dach: 1.55, kabineMitte: -0.75, kabineLaenge: 1.1, tumblehome: 0.16, windshieldRake: 0.6, backlightRake: 1.4, haube: 0.85, haubeBogen: 0.5, bugStirn: 0.45, bugSturz: 0.4, heckStirn: 0.45, heckSturz: 0.9, schweller: 0.24, roofArc: 0.09, gestuft: { heck: "fliess" }, motor: MOTOR_KAEFER, fahr: FAHR_KAEFER },
                // der Renner der Zeit (Porsche 356, ab 1948: L 3,87 m, Radstand 2,10 m, H 1,30 m; Reifen 5.00-16)
                renner: { radstand: 2.1, spur: 1.29, ueberhangV: 0.83, ueberhangH: 0.94, radR: 0.33, felge: 0.62, fahrhoehe: 0.16, guertel: 0.85, dach: 1.3, kabineMitte: -0.7, kabineLaenge: 0.9, tumblehome: 0.18, windshieldRake: 0.9, backlightRake: 1.8, haube: 0.75, haubeBogen: 0.6, bugStirn: 0.4, bugSturz: 0.45, heckStirn: 0.45, heckSturz: 1.0, schweller: 0.22, roofArc: 0.08, gestuft: { heck: "fliess" }, motor: MOTOR_XK120, fahr: FAHR_XK120 },
                // der Lieferwagen der Zeit (VW Transporter T1, ab 1950: L 4,15 m, Radstand 2,40 m, H 1,94 m — ADAC; Reifen 5.50-16)
                liefer: { radstand: 2.4, spur: 1.37, ueberhangV: 0.72, ueberhangH: 1.03, radR: 0.343, felge: 0.6, fahrhoehe: 0.2, guertel: 1.25, dach: 1.94, kabineMitte: 0.1, kabineLaenge: 2.9, tumblehome: 0.05, windshieldRake: 0.25, haube: 1.2, bugStirn: 1.2, bugSturz: 0.3, heckStirn: 1.5, heckSturz: 0.2, schweller: 0.25, roofArc: 0.03, motor: MOTOR_KAEFER, fahr: FAHR_T1 },
            },
        },
        // DIE GT-LINIE (Schöpfer 5.12., „der erste Ford GT, mit dem sie das berühmte Rennen gewonnen haben, unvergleichbare Hüfte“):
        // die Gattung gt ist eine Linie über die Zeit (`linie: "gt"`, nur das Rezept, das sie trägt) — 1966 der Mittelmotor-Renner
        // GT40 Mk II (Le-Mans-Sieger 1966), 2005 seine Neuauflage, dann der GT von heute. Maße: Wikipedia „Ford GT40“ (L 160 in =
        // 4 064 mm, B 70 in = 1 778 mm, H 40,5 in = 1 029 mm, Radstand 95 in = 2 413 mm) und „Ford GT“ (2005: L 4 640, B 1 950,
        // H 1 125, Radstand 2 710 mm); was die Quelle nicht nennt, ist GEWÄHLT: die Hüfte schwingt hoch (`kotfluegelH`, 20 cm über
        // dem Deck der Motorhaube) und breit (`haunchH`: über dem Hinterrad die Breite 1,78 m, an der Tür schmaler) über die
        // Hinterräder, die Kanzel schmal (`glasBreite`) und tief, die Heckscheibe kurz, die Front lang und flach, das Heck
        // abgeschnitten. Der Motor folgt der Linie (`motor`, `motorBau`). Die Tür schneidet in das Dach (`tuerDach`).
        // DIE FAHRWERTE JE KNOTEN aus der Quelle: `masseKg` (die Masse), `leistung` (kW/t: Leistung der Quelle / Masse), das Gas
        // nur hinten (`antriebAchse`), die Last hinten (`lastHinten`, GEWÄHLT: Mittelmotor), `cw` GEWÄHLT (keine Quelle). Beide
        // Knoten tragen die Lampen in der Stirn (`lampe: "stirn"`), erst der GT von heute das Lichtband.
        //   GT40 Mk II: 485 bhp = 362 kW bei 6 200/min, Spitze 346 km/h, 0–100 mph 8,0 s (ultimatecarpage „Ford GT40 Mk II“), Masse
        //   1 043 kg (Wikipedia „Ford GT40“, Mk IIA: 816–1 043 kg, das obere Ende); die Diagonal-Reifen von 1966 haften schwächer
        //   (`grip` 0,85, GEWÄHLT). Ford GT 2005: 410 kW, 1 581 kg, Spitze 330 km/h, 0–100 km/h 3,8 s (Wikipedia „Ford GT“), die
        //   Radial-Reifen des Supersportwagens `grip` 1,1 (GEWÄHLT).
        {
            id: "gt40",
            lab: "GT40 Mk II",
            zwischen: true,
            linie: "gt",
            jahr: 1966,
            ab: 1960,
            erbe: 0,
            motor: MOTOR_427,
            s: { radstand: 2.413, spur: 1.42, ueberhangV: 0.82, ueberhangH: 0.83, radR: 0.33, felge: 0.58, fahrhoehe: 0.1, guertel: 0.72, dach: 1.03, kabineMitte: -0.25, kabineLaenge: 0.7, tumblehome: 0.3, taille: 0.05, windshieldRake: 2.0, backlightRake: 1.0, deck: 0.04, haube: 0.6, haubeBogen: 0.5, bugStirn: 0.35, bugSturz: 1.6, heckStirn: 0.75, heckSturz: 1.2, schweller: 0.06, kotfluegel: 0.12, kotfluegelH: 0.2, haunch: 0.06, haunchH: 0.22, blechBreite: 0.72, glasBreite: 0.5, kabineEinzug: 0.2, heckRund: 0.02, heckHub: 0.1, coke: 0.3, tuerDach: 0.25 },
            gestuft: { heck: "fliess", lampe: "stirn" },
            fahr: { masseKg: 1043, leistung: 347, cw: 0.39, lastHinten: 0.58, grip: 0.85, antriebAchse: "hinten" },
        },
        {
            id: "gt2005",
            lab: "Ford GT 2005",
            zwischen: true,
            linie: "gt",
            jahr: 2005,
            erbe: 0,
            motor: MOTOR_MODULAR,
            s: { radstand: 2.71, spur: 1.6, ueberhangV: 0.95, ueberhangH: 0.98, radR: 0.35, felge: 0.7, fahrhoehe: 0.1, guertel: 0.8, dach: 1.125, kabineMitte: -0.3, kabineLaenge: 0.85, tumblehome: 0.2, taille: 0.06, windshieldRake: 2.2, backlightRake: 1.2, deck: 0.06, haube: 0.62, haubeBogen: 0.6, bugStirn: 0.38, bugSturz: 1.4, heckStirn: 0.75, heckSturz: 1.1, schweller: 0.07, kotfluegel: 0.11, kotfluegelH: 0.13, haunch: 0.05, haunchH: 0.12, blechBreite: 0.866, glasBreite: 0.62, kabineEinzug: 0.18, heckRund: 0.03, heckHub: 0.15, coke: 0.22, tuerDach: 0.2 },
            gestuft: { heck: "fliess", lampe: "stirn" },
            fahr: { masseKg: 1581, leistung: 259, cw: 0.39, lastHinten: 0.57, grip: 1.1, antriebAchse: "hinten" },
        },
        // DIE SUPERSPORT-LINIE (Koordinator 5.12.: „der Ford GT von 2017 liest sich ehrlich als Supersport — gib ihm einen Knoten in
        // der Supersport-Linie; so bleibt die Ford-Linie GT40 → 2005 → 2017 sichtbar“): Ford GT (2017), Ford-Datenblatt 05/2017
        // („GT technical specs“) und Ford-Pressemappe 25.01.2017: L 4 779, B 2 003, H 1 109 mm, Radstand 2 710, Spur 1 694 / 1 662 mm,
        // Reifen hinten 325/30 R20 (Halbmesser 0,351 m), Masse 1 385 kg (trocken), 647 hp SAE = 482 kW bei 6 250/min, 745 Nm bei
        // 5 900/min, Spitze 347 km/h, 0–100 km/h unter 3 s, cw 0,388 (V-Max-Modus); Getrag-Doppelkupplung 7DCL750 (Gänge unten,
        // `MOTOR_ECOBOOST35`). Die Form zwischen den Maßen GEWÄHLT nach dem GT 2005 (Flügeltüren in das Dach, `tuerDach`); Last
        // hinten GEWÄHLT 0,6 (Mittelmotor), die Haftung der Cup-2-Reifen `grip` GEWÄHLT 1,3.
        {
            id: "fordgt2017",
            lab: "Ford GT 2017",
            zwischen: true,
            linie: "supersport",
            jahr: 2017,
            erbe: 0,
            motor: MOTOR_ECOBOOST35,
            s: { radstand: 2.71, spur: 1.68, ueberhangV: 1.0, ueberhangH: 1.07, radR: 0.351, felge: 0.72, fahrhoehe: 0.12, guertel: 0.78, dach: 1.109, kabineMitte: -0.3, kabineLaenge: 0.85, tumblehome: 0.24, taille: 0.06, windshieldRake: 2.3, backlightRake: 1.4, deck: 0.05, haube: 0.6, haubeBogen: 0.6, bugStirn: 0.34, bugSturz: 1.5, heckStirn: 0.7, heckSturz: 1.1, schweller: 0.07, kotfluegel: 0.12, kotfluegelH: 0.14, haunch: 0.06, haunchH: 0.13, blechBreite: 0.89, glasBreite: 0.58, kabineEinzug: 0.22, heckRund: 0.03, heckHub: 0.15, coke: 0.3, tuerDach: 0.2 },
            gestuft: { heck: "fliess" },
            fahr: { masseKg: 1385, leistung: 348, cw: 0.388, lastHinten: 0.6, grip: 1.3, antriebAchse: "hinten" },
        },
    ];
    function epocheZiel(E, P, k) {
        const A = E.ahn && P.ahn && E.ahn[P.ahn];
        if (A && A[k] != null) return A[k];
        if (!E.s || E.s[k] == null) return P[k];
        const ref = DEFAULT_P[k] != null ? DEFAULT_P[k] : BASE_P[k];
        if (ref == null) return P[k] != null ? P[k] : E.s[k]; // ein Maß nur der Zeit (Vorderrad, Verdeck): das Wort des Rezepts gilt
        return E.s[k] + (P[k] != null && ref != null ? (P[k] - ref) * E.erbe : 0);
    }
    // DIE FORM EINES P — der EINE Durchgang jedes Baus, der Fahr-Physik und des Labors: erst die Zeit, dann das Gesetz der Kabine.
    function epocheForm(P) {
        return ladungForm(kabineGesetz(gattungForm(epocheZeit(fuhrwerkForm(P)))));
    }
    // DAS GESETZ DER KABINE (fahrzeug-gattungen): der Gürtel bleibt `GLAS_MIN` unter dem Dach — ein Fenster hat Höhe. Die
    // Bänder der Regler sind je Art absolut (`guertel` bis 1,2 für den Kasten, `dach` ab 1,05 für den Sportwagen), erst ihre
    // Beziehung trägt den Bau: bei Gürtel = Dach teilt die Kabine durch null (der GT am Rand 1,2: 7 668 nicht-endliche
    // Werte), darüber stülpt sie sich um. Das Dach führt, der Gürtel folgt. 0,10 m ist die kleinste Glas-Höhe, die die
    // Bänder vor dem Kasten zuließen (1,05 − 0,95) — jeder Bau jener Bänder bleibt byte-gleich; hält die Beziehung, geht
    // DASSELBE Objekt durch. Sie steht im EINEN Durchgang jedes P (Bau, Fahr-Physik, Labor), nie an einem Aufrufer.
    const GLAS_MIN = 0.1;
    function kabineGesetz(P) {
        if (!P || !(P.guertel > P.dach - GLAS_MIN)) return P;
        return Object.assign({}, P, { guertel: P.dach - GLAS_MIN });
    }
    // P (gemergt) → P der Epoche. Ohne `epoche` und auf „heute" genau DASSELBE Objekt (byte-gleich); sonst ein neues, das
    // `epoche` VERBRAUCHT hat (idempotent: ein geformtes P formt nie zweimal) und seine Stufe beim Namen trägt (`epocheStufe`).
    function epocheZeit(P) {
        if (!P || P.epoche == null || !Number.isFinite(+P.epoche)) return P;
        // die Gattung ohne Zeit-Stufe (Boot, Leiterwagen: `GATTUNG_STOFF`) trägt ihre Gestalt aus ihrem eigenen Gesetz — die Achse
        // der Zeit formt den Wagen mit Motor und seine Ahnen, nie den Rumpf aus dem Wasser
        if (GATTUNG_STOFF[P.topo] || P.einspur) {
            const Q = Object.assign({}, P);
            delete Q.epoche;
            return Q;
        }
        const n = EPOCHE_GESETZ.length - 1;
        const e = Math.max(0, Math.min(n, +P.epoche));
        const i0 = Math.floor(e),
            t = e - i0,
            i1 = Math.min(n, i0 + 1);
        const E0 = EPOCHE_GESETZ[i0],
            E1 = EPOCHE_GESETZ[i1],
            Es = EPOCHE_GESETZ[Math.round(e)];
        if (t === 0 && !E0.s && !E0.gestuft && !E0.stoffe) return P; // eine Stufe, die nichts trägt (heute), formt nichts
        const Q = Object.assign({}, P);
        delete Q.epoche;
        const Z = t > 0 && i1 !== i0 ? EPOCHE_ZWISCHEN.filter((K) => K.jahr > E0.jahr && K.jahr < E1.jahr && (!K.linie || K.linie === P.linie)) : [];
        if (Z.length) return epocheKnoten(P, Q, E0, E1, Z, t);
        const tf = E1.bahn && i1 !== i0 ? 1 - Math.pow(1 - t, E1.bahn) : t;
        for (const k of EPOCHE_FORM) {
            let a = epocheZiel(E0, P, k);
            const b = epocheZiel(E1, P, k);
            // ein Maß nur der Zeit (Verdeck, Vorderrad), das die nächste Stufe nicht trägt, hält seinen Wert (vorher fiel es
            // auch auf der Stufe selbst: der Motorwagen 1900 fuhr ohne sein Verdeck)
            if (a == null && b == null) continue;
            // die Stufe, die es nicht trägt, steht auf seinem NEUTRALEN Wert (`EPOCHE_NEUTRAL`) und läuft stetig zur nächsten —
            // vorher galt dort schon das Maß der nächsten: der Ochsenkarren (t 0) trug das Vorderrad der Kutsche, 0,66 R
            if (a == null && EPOCHE_NEUTRAL[k] != null) a = EPOCHE_NEUTRAL[k];
            Q[k] = a == null ? b : b == null ? a : a + (b - a) * tf;
        }
        if (Es.gestuft) Object.assign(Q, Es.gestuft);
        Q.epocheStufe = Es.id;
        return Q;
    }
    // DER WEG ÜBER DIE KNOTEN (Koordinator 5.12., „1949 liest wie 1910“): trägt der Weg zwischen zwei Stufen einen Knoten seiner
    // Zeit (`EPOCHE_ZWISCHEN`), läuft die Form stückweise linear über ihn — von Stufe zu Knoten zu Stufe —, und die Sprünge
    // (`gestuft`) trägt, wessen Schwelle die Achse überschritten hat: die des Knotens ist sein Jahr `ab` (die Pontonform ab
    // 1946), die der Stufe danach die Mitte zwischen beiden. Ein Maß, das der Knoten nennt und keine Regler-Grundlage hat
    // (Haube, Bug, Heck des Blechs), gilt absolut; die Maße des Grund-Wagens erben wie die Stufen (`erbe`). Der Ahn des Rezepts
    // (`ahn`: klein, renner, liefer) trägt seine eigene Form und seine eigenen Sprünge.
    function knotenWert(K, P, k) {
        const A = K.ahn && P.ahn && K.ahn[P.ahn];
        if (A && A[k] != null) return A[k];
        if (!K.s || K.s[k] == null) return P[k];
        const ref = DEFAULT_P[k] != null ? DEFAULT_P[k] : BASE_P[k];
        return ref == null || P[k] == null ? K.s[k] : K.s[k] + (P[k] - ref) * K.erbe;
    }
    function epocheKnoten(P, Q, E0, E1, Z, t) {
        const span = E1.jahr - E0.jahr;
        const kn = [{ t: 0, E: E0, w: (k) => epocheZiel(E0, P, k) }];
        for (const K of Z) kn.push({ t: (K.jahr - E0.jahr) / span, ab: K.ab != null ? (K.ab - E0.jahr) / span : null, E: K, w: (k) => knotenWert(K, P, k) });
        kn.push({ t: 1, E: E1, w: (k) => epocheZiel(E1, P, k) });
        let a = 0;
        while (a < kn.length - 2 && t > kn[a + 1].t) a++;
        const [A, B] = [kn[a], kn[a + 1]],
            u = (t - A.t) / (B.t - A.t);
        const schluessel = new Set(EPOCHE_FORM);
        for (const K of [A.E, B.E]) {
            if (!K.zwischen) continue;
            for (const k in K.s || {}) schluessel.add(k);
            const Ah = K.ahn && P.ahn && K.ahn[P.ahn];
            for (const k in Ah || {}) if (typeof Ah[k] === "number") schluessel.add(k);
        }
        for (const k of schluessel) {
            const y = B.w(k);
            let x = A.w(k);
            if (x == null && y == null) continue;
            if (x == null && EPOCHE_NEUTRAL[k] != null) x = EPOCHE_NEUTRAL[k]; // (wie `epocheZeit`: der neutrale Wert der Stufe ohne Maß)
            Q[k] = x == null ? y : y == null ? x : x + (y - x) * u;
        }
        // die Schwelle je Knoten: sein `ab`, sonst die Mitte zu seinem Vorgänger
        let s = kn[0];
        for (let i = 1; i < kn.length; i++) if (t + 1e-9 >= (kn[i].ab != null ? kn[i].ab : (kn[i - 1].t + kn[i].t) / 2)) s = kn[i]; // das Jahr der Schwelle selbst trägt sie (die Achse rundet)
        const Es = s.E;
        if (Es.gestuft) Object.assign(Q, Es.gestuft);
        const Ah = Es.zwischen && Es.ahn && P.ahn && Es.ahn[P.ahn];
        if (Ah && Ah.gestuft) Object.assign(Q, Ah.gestuft);
        Q.epocheStufe = Es.id;
        return Q;
    }
    // die Achse einer Stufe oder eines Knotens (der Knoten auf der Achse seines Jahrs)
    function stufeAchse(id) {
        const i = EPOCHE_GESETZ.findIndex((E) => E.id === id);
        if (i >= 0) return i;
        const K = EPOCHE_ZWISCHEN.find((X) => X.id === id);
        return K ? epocheAusJahr(K.jahr) : null;
    }
    // die Stufe, die die Achse e baut (der Name; „heute“ ohne Sprung)
    function stufeBei(e) {
        const Q = epocheZeit({ epoche: e });
        return (Q && Q.epocheStufe) || "heute";
    }
    // Das Jahr eines Orts → die Achse: die Stufen des Wagens sind Knoten der EINEN Zeit-Achse der Welt (samen-core `zeitAchse`,
    // stückweise linear zwischen den Jahren der Stufen, geklemmt) — bis B12 (platz2 9.12.) rechnete der Wagen sein Jahr in einer
    // eigenen Schleife, bit-gleich zu dieser
    const EPOCHE_JAHRE = Object.freeze(EPOCHE_GESETZ.map((E) => E.jahr));
    function epocheAusJahr(jahr) {
        const S = globalThis.__samenCore;
        if (!S || !S.zeitAchse) throw new Error("vehicle: die Achse der Zeit liest den Samen-Kern (samen-core.js `zeitAchse`, lädt vor jedem Kern)");
        return S.zeitAchse(EPOCHE_JAHRE, jahr);
    }
    function epocheStufe(P) {
        const id = P && P.epocheStufe;
        return EPOCHE_GESETZ.find((E) => E.id === id) || EPOCHE_ZWISCHEN.find((K) => K.id === id) || null;
    }
    function presetPatch(id) {
        const pre = PRESETS[id];
        if (!pre) return null;
        return Object.assign({}, BASE_P, pre.s, pre.fx);
    }

    // DAS ALTER EINER GESTALT (patina1; patina6: der Bestand erneuert sich): das Wort des Rufers (`alter` in Jahren: die Werkstatt,
    // ein Werk mit Geburt) — sonst das Alter des Wagens, der im Jahr der Welt `P.jahr` (Spieljahre; ohne Wort 0) auf dem Platz
    // seiner Saat steht. Jeder Platz trägt eine Folge von Wagen: jeder lebt L = λ · (−ln u)^(1/k) Jahre (Weibull, Form k 2,5 —
    // OHNE Messung, der Abgang eines Bestands ist spät und steil), dann folgt der nächste, neu. Im Jahr 0 steht der Platz im
    // GLEICHGEWICHT: das Alter des ersten Wagens folgt der Dichte S(a) / E[L] (die Erneuerungstheorie: das Alter eines Bestands, der
    // sich lange erneuert), sein Rest-Leben der Weibull jenseits dieses Alters. λ aus dem mittleren Alter des Pkw-Bestands (KBA,
    // Fahrzeugbestand 1. 1. 2023: 10,0 Jahre): E[a] = λ · Γ(1 + 2/k) / (2 · Γ(1 + 1/k)) → λ 19,05 a, das Leben im Mittel 16,9 a;
    // 10 % des Bestands sind 20 Jahre und älter (bis hier gleich verteilt über 0 … 20,2 a: 2,5 %, kein Wagen über 20 a). Eine
    // Funktion aus Saat und Jahr der Welt, kein gehaltener Zähler; auf ganze Jahre.
    const ALTER_BESTAND = { mittel: 10.0, form: 2.5, lambda: 19.05, bis: 80, schritt: 0.25 };
    let _alterTafel = null;
    function alterTafel() {
        if (_alterTafel) return _alterTafel;
        const B = ALTER_BESTAND, n = Math.round(B.bis / B.schritt), F = new Float64Array(n + 1);
        for (let i = 1; i <= n; i++) {
            const S = (a) => Math.exp(-Math.pow(a / B.lambda, B.form));
            F[i] = F[i - 1] + ((S((i - 1) * B.schritt) + S(i * B.schritt)) * B.schritt) / 2;
        }
        for (let i = 1; i <= n; i++) F[i] /= F[n];
        return (_alterTafel = F);
    }
    function alterDerGestalt(P, seed) {
        if (P && Number.isFinite(P.alter)) return Math.max(0, P.alter);
        const S = globalThis.__samenCore;
        if (!S || !S.samenOrt) throw new Error("vehicle: das Alter der Gestalt liest den Samen-Kern (samen-core.js lädt vor jedem Kern)");
        const B = ALTER_BESTAND, F = alterTafel(), sd = Math.floor(Number(seed) || 0), u = (k) => Math.min(1 - 1e-9, Math.max(1e-9, S.samenOrt.alter((sd * 40503 + k * 2654435) | 0, 1))); // je Zug k ein eigener Wurf (`alter` liest k nur als Schalter)
        const jahr = P && Number.isFinite(P.jahr) ? Math.max(0, P.jahr) : 0;
        // das Alter im Jahr 0 aus der Dichte des Gleichgewichts (die Umkehrung ihrer Summe, linear im Schritt)
        const q = u(7);
        let lo = 0, hi = F.length - 1;
        while (hi - lo > 1) {
            const m = (lo + hi) >> 1;
            if (F[m] < q) lo = m;
            else hi = m;
        }
        const a0 = (lo + (q - F[lo]) / Math.max(1e-12, F[hi] - F[lo])) * B.schritt;
        const L0 = B.lambda * Math.pow(Math.pow(a0 / B.lambda, B.form) - Math.log(u(8)), 1 / B.form);
        if (jahr < L0 - a0) return Math.round(a0 + jahr);
        let t = jahr - (L0 - a0);
        for (let i = 0; i < 64; i++) {
            const L = B.lambda * Math.pow(-Math.log(u(9 + i)), 1 / B.form);
            if (t < L) return Math.round(t);
            t -= L;
        }
        return Math.round(t);
    }
    function schmiedeStoff() {
        const S = globalThis.__schmiedeCore;
        if (!S || !S.STOFF_GESETZ || !S.STOFF_GESETZ.verschleissGruppe) throw new Error("vehicle: der Wagen altert nach dem Stoff-Gesetz (schmiede-core STOFF_GESETZ.verschleiss) — der Kern ist nicht geladen");
        return S.STOFF_GESETZ;
    }
    // ── B2: buildInstance(rezeptId, seed, lod, ov?) — die EINE Bau-Funktion ──
    // Deterministisch (rein aus den Parametern); der Same wählt den LACK der Gestalt (`lackIndex`, W5) und beim Einspur die
    // Maße im Band der Klasse (`einspurSaat`, A76); die übrige GEOMETRIE ist seed-invariant; lod wählt die Stufe (kindStages.vehicle = [0, 1], K43-2: ab 1 die
    // Stufe 1 unter FAHRZEUG_DETAIL_1; die Karte gradet der Wirt). ov reist
    // als Parameter-Override (z. B. CULTURES[x].fx). Ausgang: EINE THREE.Group
    // (Baukörper + Haut + Räder, Querschnitt-verjüngt + plan-konvex), Welt-Matrizen
    // aktualisiert — die Naht sind die Float32-Attribute ihrer Meshes (G2.2). werk (die Werkstatt der Garage, Labor = Welt):
    // derselbe Bau mit ihren Hörern — bodyMat (Clay oder der Lack der Leiste), doors und corners (Türen, Rad-Ecken der Fahrt).
    function buildInstance(rezeptId, seed, lod, ov, werk) {
        const pre = PRESETS[rezeptId];
        if (!pre) return null;
        // die Zeit-Achse (EPOCHE_GESETZ): ohne `epoche` bzw. auf „heute" dasselbe P; die Saat-Achse des Einspurs (`einspurSaat`)
        // zieht Radstand, Lenkkopf und Sitz im Band der Klasse, ein ov der Werkstatt gewinnt
        const saat = einspurSaat(rezeptId, seed);
        const P = einspurForm(epocheForm(Object.assign({}, DEFAULT_P, BASE_P, pre.s, pre.fx, saat || {}, ov || {})));
        // die gezeigte Stufe (kindStages.vehicle = [0, 1]): die größte deklarierte ≤ dem Wunsch
        const st = lod >= 1 ? 1 : 0;
        // DIE STUFE TRÄGT IHRE ZEILE (pipeline.K3, B2c — auch am Rand jedes Reglers): trägt der Bau mehr Dreiecke als die
        // Budget-Zeile der Stufe, fällt das Detail-Gesetz `teil` um das Verhältnis und der Bau steht neu (höchstens vier
        // Mal); ein Bau auf seiner Zeile bleibt byte-gleich. Die Teilungen wachsen mit der Größe (Blech hd · 30), die
        // Zeile nicht — so reduziert die Stufe aus der Größe, nie aus dem Regler-Wert.
        const zeile = PORTAL_RENDER_CONFIG.lod.budget.vehicle[st].tris;
        const w = werk || {};
        const n0 = [w.doors, w.corners].map((l) => (l ? l.length : 0));
        let vd = st === 1 ? FAHRZEUG_DETAIL_1 : FAHRZEUG_DETAIL;
        for (let i = 0; ; i++) {
            _vd = vd;
            let g;
            try {
                g = baueFahrzeug(rezeptId, seed, P, st, werk);
            } finally {
                _vd = FAHRZEUG_DETAIL;
            }
            let n = 0;
            g.traverse((o) => {
                if (o.isMesh) n += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3;
            });
            if (n <= zeile || i === 4) {
                g.userData.__mass = gestaltMass(g);
                // DER WAGEN ALTERT (patina1, schmiede-core `STOFF_GESETZ.verschleiss`): jeder Stoff über sein Wort — der Lack verliert
                // Glanz und Farbe und öffnet sich nach seinem Leben dem Rost, Stahl rostet, Gummi und Kunststoff bleichen, Holz vergraut
                const alter = alterDerGestalt(P, seed);
                if (alter > 0) schmiedeStoff().verschleissGruppe(g, alter, P.klima, P.gebrauch);
                g.userData.__alter = alter;
                // der Nerv der Saat (einspurSaatHaelt) auf dem P dieses Baus — nur wo die Saat zog und kein ov ein Maß setzte
                if (saat && !(ov && ("radstand" in ov || "lenkkopf" in ov || "sitzhoehe" in ov || "epoche" in ov))) g.userData.saatRiss = einspurSaatHaelt(rezeptId, P); // prettier-ignore
                return g;
            }
            g.traverse((o) => o.geometry && o.geometry.dispose());
            if (w.doors) w.doors.length = n0[0];
            if (w.corners) w.corners.length = n0[1];
            vd = { k: vd.k * Math.min(0.97, zeile / n) };
        }
    }
    // DAS MASS DER GESTALT (physik.K2 Staffel 2 — Beipack `__mass`, rein additiv, must-ignore; die Geometrie bleibt byte-gleich):
    // der UMRISS, den dieser Bau zeichnet. `exportDrive.huelle` liest den Riss der Fläche (blechMass: noseX · tailX · bw der
    // Schulter), die Haut trägt darüber hinaus Spiegel, Lippen, Auspuff und Dach: der Wirt kollidierte einst mit den Stationen,
    // und der gezeichnete Bug stand an einer Wand bis 14 cm in ihr. Je Richtung a_j = 2π · j / MASS_RICHTUNGEN der Ebene x/z die Ecke der Gestalt mit dem größten
    // x · cos a + z · sin a — ihr Stütz-Punkt [x, y, z] im Vorlagen-Raum (die Höhe y trägt Nick und Wank der Fahrt in den
    // Grundriss) — und das Dach (das größte y); jede Zahl auf dem Raster 2^-12 (Plattform-gleich, die Richtungen auf 2^-20).
    const MASS_RICHTUNGEN = 64;
    function gestaltMass(g) {
        const n = MASS_RICHTUNGEN,
            ca = new Float64Array(n),
            sa = new Float64Array(n),
            weit = new Float64Array(n).fill(-Infinity),
            pkt = new Float64Array(n * 3),
            v = new THREE.Vector3();
        for (let j = 0; j < n; j++) {
            ca[j] = Math.round(Math.cos((2 * Math.PI * j) / n) * 1048576) / 1048576;
            sa[j] = Math.round(Math.sin((2 * Math.PI * j) / n) * 1048576) / 1048576;
        }
        let dach = -Infinity;
        g.traverse((o) => {
            if (!o.isMesh) return;
            const p = o.geometry.attributes.position;
            for (let i = 0; i < p.count; i++) {
                v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld);
                if (v.y > dach) dach = v.y;
                for (let j = 0; j < n; j++) {
                    const d = v.x * ca[j] + v.z * sa[j];
                    if (d > weit[j]) {
                        weit[j] = d;
                        pkt[j * 3] = v.x;
                        pkt[j * 3 + 1] = v.y;
                        pkt[j * 3 + 2] = v.z;
                    }
                }
            }
        });
        const raster = (x) => Math.round(x * 4096) / 4096;
        return { umriss: Array.from(pkt, raster), dach: raster(dach) };
    }
    function baueFahrzeug(rezeptId, seed, P, st, werk) {
        // die Tafel der Epoche (ohne Stufe die Tafel von heute); ein Kasten aus Holz ersetzt den Lack der Gestalt, nie das
        // Ton-Modell der Werkstatt (die Anatomie-Ansicht bleibt Ton)
        const E = epocheStufe(P);
        const mats = epocheTafel(E || GATTUNG_STOFF[P.topo]);
        const w = werk || {};
        const lack = w.bodyMat || lackStoff(lackIndex(seed));
        // der Körper der Gattung ohne Stufe (Boot, Leiterwagen) ist Holz unter der Lasur des Lacks der Gestalt — wie der Kasten der
        // Zeit: die acht Gestalten sind acht Anstriche, die Form bleibt die ihres Gesetzes
        // der bemalte Karren (FUHRWERK `bemalt`: der sizilianische) trägt den Lack der Gestalt selbst, nicht unter der Lasur des Holzes
        const kk = P.bemalt ? null : E ? E.koerper : GATTUNG_STOFF[P.topo] && GATTUNG_STOFF[P.topo].koerper;
        const kb = P.bemalt && (E ? E.koerper : GATTUNG_STOFF[P.topo] && GATTUNG_STOFF[P.topo].koerper);
        const bodyMat = kk && lack !== materials().clay ? epocheKoerper(kk, lack) : kb && lack !== materials().clay ? epocheBemalt(kb, lack) : lack;
        const ctx = { M: mats, bodyMat: bodyMat, doors: w.doors || [], corners: w.corners || [] };
        const H = hardpoints(P);
        const g = new THREE.Group();
        // die Gestalt der Stufe (TOPO: Kutsche, Motorwagen, Kanzel) baut Innen und Außen selbst; ohne sie die Haut von heute
        // mit derselben Nachbearbeitung wie die Shell-rebuild (Verjüngung + Bug-Konvexität)
        const topo = TOPO[P.topo] && TOPO[P.topo](H, P, ctx);
        const pkg = topo ? topo.innen : buildPackage(H, P, ctx);
        const body = topo ? topo.aussen : buildSkin(H, P, ctx);
        const wheels = buildWheels(H, P, ctx);
        g.add(pkg);
        g.add(body);
        g.add(wheels);
        // DER SCHNITT DER FLANKE gilt jeder Gestalt (w11-fahrzeug): Taille und Tumblehome formen auch Kutschkasten, Motorwagen
        // und Kanzel (vorher waren beide Regler dort tot); die Coke-Linie bleibt die Haut von heute.
        if (topo && !P.einspur) taperBody(body, scal(H, P), Object.assign({}, P, { coke: 0 }));
        if (!topo) {
            const S = scal(H, P);
            taperBody(pkg, S, P);
            taperBody(body, S, P);
            body.name = "autoHaut"; // die Linse E liest den Namen: keine Stufe mit eigener Gestalt trägt sie
        }
        if (P.antrieb === "zugtier" && !EIGENER_ZUG.has(P.topo)) body.add(buildDeichsel(H, P, ctx)); // nach der Verjüngung: sie formt nur den Kasten
        g.userData = { kind: "vehicle", rezeptId: rezeptId, seed: seed, lod: st };
        const gespann = gespannVon(P);
        if (gespann) g.userData.gespann = gespann; // die Plätze der Tiere am Bau (der Wirt stellt sie, `gespannVon`)
        ausRaster(g);
        g.updateMatrixWorld(true);
        return g;
    }
    // ── DAS BYTE-RASTER AM AUSGANG (fahrzeug-gestalt; das Muster fachwerk-core/porta-core ausRaster — die Ratsche v3 nannte es
    // als Soll: „das Raster kommt mit dem nächsten Re-Mint des Kerns, nie als eigener Byte-Akt“). Befund am Re-Mint des Reifens:
    // die Plattform-Probe kippte mit hypot ±1 ULP 10 Fälle statt 5 (die A-Säule über dem Radlauf, der den freien Reifen
    // umschließt), atan2/sin/cos 20/24/23 — jede Zahl der Gestalt hing an ihrem letzten Bit. Das Raster legt jede Zahl des
    // Ausgangs auf ein Gitter, das kein letztes Bit erreicht: Attribute 2^-12, Normalen 2^-14, Lage und Maß 2^-16, Drehung
    // 2^-20; −0 → 0. Die Stoff-Zahlen bleiben roh: sie SIND das Gesetz (die Lacke linear aus LACK_GESETZ, gate:gegenstand-stoff
    // liest sie auf 1e-6), und keine Transzendente außer pow erreicht sie — pow kippt kein Byte (die Probe, hart 0).
    function rasterZahl(x, q) {
        return Math.round(x * q) / q + 0;
    }
    function ausRaster(g) {
        g.traverse((o) => {
            o.position.set(rasterZahl(o.position.x, 65536), rasterZahl(o.position.y, 65536), rasterZahl(o.position.z, 65536));
            o.scale.set(rasterZahl(o.scale.x, 65536), rasterZahl(o.scale.y, 65536), rasterZahl(o.scale.z, 65536));
            const q = o.quaternion;
            q.set(rasterZahl(q.x, 1048576), rasterZahl(q.y, 1048576), rasterZahl(q.z, 1048576), rasterZahl(q.w, 1048576));
            if (o.geometry && o.geometry.attributes) {
                const A = o.geometry.attributes;
                for (const name in A) {
                    const s = name === "normal" ? 16384 : 4096,
                        arr = A[name].array;
                    for (let k = 0; k < arr.length; k++) arr[k] = rasterZahl(arr[k], s);
                }
            }
        });
    }

    // W8 — die Gestalten je Rezept (B2c): JEDES Fahrzeug trägt GESTALTEN_JE_REZEPT Individuen (ein neues zählt mit).
    for (const _gid in PRESETS) PORTAL_RENDER_CONFIG.lod.budget.gestalten[_gid] = GESTALTEN_JE_REZEPT;

    // DER SELBSTTEST DES RADS UND DER FOLGE (fahrzeug1 9.12., beim Laden, jeder Leser): auf verwundenem Grund (die Diagonale ±4 cm um die
    // Ebene) federt jedes Rad mit seinem Weg (8 cm) auf seinen Boden — der Nerv schweigt; das starre Rad (der Mutant: Weg 0, die
    // Räder der Garage bis 9.12.) steht 4 cm im Boden bzw. darüber — der Nerv feuert. Die sichere Folge hält im Gleichgewicht genau
    // s0 + T · v (die Zeitlücke 1,5 s + s0 / v), mit T = 0 den Haltepunkt ohne Zeit. Die Haftgrenze des Hecks liegt für den Wagen
    // b = L / 2, h = 0,2 L auf μ 1 bergab bei tan θ = 0,5 / 1,2 (22,6°) — über den 20 % der R13-H, unter dem Reibkreis aller vier (45°).
    {
        const vw = (x, z) => (x > 0 === z > 0 ? 0.04 : -0.04),
            Gt = { auf: { vorn: 1.3, hinten: -1.3, quer: 0.8, hub: 0.08 } },
            zt = { x: 0, y: 0, z: 0, yaw: 0, steig: 0, wank: 0 };
        const still = radKontaktHaelt(radKontaktVier(Gt, vw, zt)),
            starr = radKontaktHaelt(radKontaktVier(Gt, vw, zt, 0)),
            vF = folgeTempo(2.5 + 1.5 * 8.3, 8.3, 3.5, 2.5, 1.5),
            v0 = folgeTempo(10, 3, 3.5, 2.5, 0),
            Gh = { L: 2.6, b: 1.3, cgH: 0.52, g: 9.81 },
            tanH = haltGrenze(Gh, -Math.atan(0.5 / 1.2), 1) / (9.81 * Math.sin(Math.atan(0.5 / 1.2)));
        if (still !== null || !starr || Math.abs(vF - 8.3) > 1e-9 || Math.abs(v0 - Math.sqrt(9 + 7 * 7.5)) > 1e-12 || Math.abs(tanH - 1) > 1e-9)
            throw new Error("vehicle radKontakt/folgeTempo/haltGrenze: der Nerv des Rads — gefedert „" + still + "“ (Soll still), starr „" + starr + "“ (Soll feuert); Folge im Gleichgewicht " + vF + " m/s (Soll 8,3); Haltepunkt ohne Zeit " + v0 + "; Heck an der Grenze " + tanH + " (Soll 1)"); // prettier-ignore
        // (B25, platz3: der Anteil des Einspurigen — Deutschland 2024 trägt 7,9 % (KBA), die Tropen 1955 nahe dem Band 96 %, vor 1894 0;
        // der Nerv schweigt auf dem Gesetz und feuert auf dem Motorrad von 1700 und dem Anteil 99 %. Die Flotte ohne Ort und vor dem
        // Motor byte-gleich, Deutschland 2024 bei 30 Plätzen 2 Motorräder.)
        const de = { jahr: 2024, winter: 0.9, sommer: 18.3 },
            aDe = einspurAnteil(2024, de),
            aTr = einspurAnteil(1955, { winter: 24, sommer: 29 }),
            fAlt = flotte(30, 77).join(),
            fNeu = flotte(30, 77, null, de),
            nEin = fNeu.filter((g) => EINSPUR_GATTUNGEN.includes(g)).length;
        if (Math.abs(aDe - 0.079) > 1e-9 || !(aTr > 0.6 && aTr <= 0.96) || einspurAnteil(1893, de) !== 0 || einspurAnteilHaelt(de, aDe) !== null || !einspurAnteilHaelt({ jahr: 1700, winter: 20, sommer: 30 }, 0.1) || !einspurAnteilHaelt(de, 0.99) || flotte(30, 77, null, { jahr: 1500, winter: 20, sommer: 30 }).join() !== fAlt || nEin !== 2) // prettier-ignore
            throw new Error("vehicle einspurAnteil: der Anteil des Einspurigen — Deutschland 2024 " + aDe + " (Soll 0,079), Tropen 1955 " + aTr + " (Soll 0,6–0,96), Motorräder bei 30 Plätzen " + nEin + " (Soll 2)"); // prettier-ignore
        // (die Zeit des Einspurigen, platz2 13.12.: jede Gattung in jedem Jahr still, der Nerv feuert an der Supersport von 1923)
        const ezLaut = [];
        for (const g of EINSPUR_GATTUNGEN)
            for (const j of [1923, 1959, 1969, 1984, 2024]) {
                const wz = wagenFuer(g, j, 77);
                const grund = einspurZeitHaelt(wz.rezept, wz.ov || {}, j);
                if (grund || !PRESETS[wz.rezept]) ezLaut.push(g + "@" + j + ": " + (grund || "kein Rezept " + wz.rezept));
                if (j === 2024 && wz.ov) ezLaut.push(g + "@2024 trägt ov");
            }
        if (ezLaut.length || !einspurZeitHaelt("motorrad_supersport", {}, 1923) || !einspurZeitHaelt("motorrad_naked", { trommelV: 0 }, 1923) || einspurZeitHaelt("motorrad_naked", einspurZeit("motorrad_naked", 1923), 1923) !== null) // prettier-ignore
            throw new Error("vehicle einspurZeit: die Gestalt des Einspurigen über die Jahre — " + (ezLaut.join(" · ") || "der Nerv schweigt am Bruch")); // prettier-ignore
        // (die Klasse, platz2 13.12.: Hanoi 1990 fährt Roller und Unterbein, Deutschland 2024 und Hanoi 1950 die Gattung; der Nerv
        // feuert an der Telegabel 1923 und der Schwinge 1940)
        const hanoi = { jahr: 1990, winter: 16.4, sommer: 29.8, wohl: 0.2 },
            kl = [einspurKlasse(hanoi, 0.2), einspurKlasse({ jahr: 1959, winter: 16.4, sommer: 29.8 }, 0.8), einspurKlasse(de, 0.2), einspurKlasse({ jahr: 1950, winter: 16.4, sommer: 29.8 }, 0.8)]; // prettier-ignore
        if (kl.join() !== "motorrad_roller,motorrad_unterbein,," || !einspurZeitHaelt("motorrad_naked", { vorderbau: "tele", heckbau: "starr" }, 1923) || !einspurZeitHaelt("motorrad_naked", { vorderbau: "tele" }, 1940)) // prettier-ignore
            throw new Error("vehicle einspurKlasse: die Klasse des armen warmen Orts — " + kl.join() + " (Soll motorrad_roller,motorrad_unterbein,,)"); // prettier-ignore
        // (der Nerv der Lage des Bilds, platz7 9.12.: der Schlüssel des Zustands schweigt; der Wagen fährt 0,3 m weiter, die Lage
        // bleibt — er feuert; ohne Schlüssel feuert er auch)
        const zs = { x: 1, y: 2, z: 3, yaw: 0.5, einsinken: 0 },
            ls = lageSchluessel(zs),
            lStill = lageGilt(ls, zs);
        zs.x += 0.3;
        if (lStill !== null || !lageGilt(ls, zs) || !lageGilt(null, zs))
            throw new Error("vehicle lageGilt: der Nerv der Lage des Bilds — frisch „" + lStill + "“ (Soll still), weitergefahren und ohne Schlüssel (Soll feuert)"); // prettier-ignore
        // (B7, platz5: der Planwagen von Daetert — Kasten Bug 1,75 · Heck −1,75 · hw 0,68 · c 1,4, Gespann bis 11,54 m — in seiner Wende
        // R 5,79 m, der Kranz trägt (5,4/2)² / (2 · 5,79) = 0,63 m: der Kasten schert 0,57 m aus, der Nerv schweigt; der starre Leib samt
        // Gespann (der Mutant, bis 9.12.) 7,92 m — er feuert. Das Gespann im Bogen: das Tier 6 m voraus steht auf dem Kreis der Bahn
        // (Abstand zum Mittelpunkt = R), gerade byte-gleich; mit c = 0 liegt der Mittelpunkt quer zum Ursprung.)
        const kB = 1 / 5.791764866579557,
            rB = (5.4 / 2) ** 2 / (2 * 5.791764866579557),
            kasten = leibAusscheren({ c: 1.4, bug: 1.75, heck: -1.75, hw: 0.68 }, kB),
            starrL = leibAusscheren({ c: 1.4, bug: 11.5435, heck: -1.75, hw: 0.68 }, kB),
            gB = gespannImBogen(6, 0, kB, 1.4),
            Rr = Math.sqrt(5.791764866579557 ** 2 - 1.4 ** 2),
            aufBogen = Math.abs(Math.hypot(gB[0] + 1.4, gB[1] + Rr) - 5.791764866579557),
            gR = gespannImBogen(6, 0.5, -kB, 0),
            aufR = Math.abs(Math.hypot(gR[0], gR[1] - 5.791764866579557) - (5.791764866579557 - 0.5)),
            gerade = gespannImBogen(6, 0.3, 0, 1.4);
        if (leibAusscherenHaelt(kasten, rB) !== null || !leibAusscherenHaelt(starrL, rB) || Math.abs(starrL - 7.92) > 0.01 || aufBogen > 1e-9 || aufR > 1e-9 || !(gB[1] < 0) || !(gR[1] > 0) || gerade[0] !== 6 || gerade[1] !== 0.3 || gerade[2] !== 0) // prettier-ignore
            throw new Error("vehicle leibAusscheren/gespannImBogen: der Kasten des Planwagens „" + leibAusscherenHaelt(kasten, rB) + "“ (Soll still, " + kasten.toFixed(2) + " m), starr samt Gespann " + starrL.toFixed(2) + " m (Soll feuert, 7,92); das Tier neben dem Bogen " + aufBogen + " / " + aufR + " m, Seite " + gB[1] + " / " + gR[1] + ", gerade " + gerade); // prettier-ignore
        // (B7 zweiter Lauf: die Grenze des Bogens — über jede Krümmung bis ±∞, c 0 · 1,4, Platz vor, auf und hinter dem Ursprung schweigt
        // der Nerv; das Leittier 11,5 m voraus bei R 1,4 m steht nach der Wende auf der Geraden zurück (≥ x/2 vom Wagen), der Grenzwert
        // ∞ liegt am Wert von 1e12; der Mutant ohne Grenze wickelt es um den Kreis (2,2 m) bzw. fällt NaN — der Nerv feuert.)
        let gRiss = null;
        for (const k of [1e-3, 1 / 5.79, 0.72, 10, 1e12, Infinity]) for (const s of [1, -1]) for (const c of [0, 1.4]) for (const x of [0, 6, 11.5435, -2]) for (const z of [0, 0.5]) gRiss = gRiss || gespannImBogenHaelt(x, z, gespannImBogen(x, z, s * k, c)); // prettier-ignore
        const wende = gespannImBogen(11.5435, 0, 0.7, 0),
            grenz = gespannImBogen(6, 0, Infinity, 0),
            nah = gespannImBogen(6, 0, 1e12, 0),
            mutant = (x, k) => [Math.cos(x * k - Math.PI / 2) / k, -Math.sin(x * k - Math.PI / 2) / k - 1 / k, 0], // (der Bogen ohne Grenze, c 0)
            mRiss = gespannImBogenHaelt(6, 0, mutant(6, Infinity)),
            mWickel = Math.hypot(...mutant(11.5435, 0.7).slice(0, 2));
        if (gRiss || !(Math.hypot(wende[0], wende[1]) > 11.5435 / 2) || Math.abs(grenz[0] - nah[0]) + Math.abs(grenz[1] - nah[1]) > 1e-6 || !mRiss || !(mWickel < 11.5435 / 2)) // prettier-ignore
            throw new Error("vehicle gespannImBogen: die Grenze des Bogens — Nerv „" + gRiss + "“ (Soll still), Leittier nach der Wende " + Math.hypot(wende[0], wende[1]).toFixed(2) + " m (Soll ≥ 5,77), Grenzwert ∞ " + grenz + " ↔ 1e12 " + nah + ", Mutant „" + mRiss + "“ (Soll feuert) und gewickelt " + mWickel.toFixed(2) + " m"); // prettier-ignore
    }

    // ── Der Namensraum (Vertrag v1.1 §7): Manifest-Blöcke + Bau-Vokabular ──
    root.__vehicleCore = {
        VERSION: VERSION,
        STUDIO_VERTRAG: STUDIO_VERTRAG,
        PORTAL_RENDER_CONFIG: PORTAL_RENDER_CONFIG,
        PRESETS: PRESETS,
        // die Flotte (fahrzeug-gattungen, rein additiv): die Gattungen, ihr Anteil am Bestand, die Wagen einer Stadt
        GATTUNGEN: GATTUNGEN,
        FLOTTE: FLOTTE,
        flotte: flotte,
        einspurAnteil: einspurAnteil,
        einspurAnteilHaelt: einspurAnteilHaelt,
        // die Gestalt des Einspurigen über die Jahre (platz2 13.12.): Knoten R32 · T120 · CB750 → ov über dem Rezept, und sein Nerv
        EINSPUR_ZEIT: EINSPUR_ZEIT,
        einspurZeit: einspurZeit,
        einspurZeitHaelt: einspurZeitHaelt,
        // der Wagen des Orts (Koordinator 5.12.): Gattung des Platzes × Jahr des Orts × Same → Rezept und Stufe der Zeit
        WAGEN_ZEIT: WAGEN_ZEIT,
        wagenFuer: wagenFuer,
        // ROLLE × ZEIT × KULTUR (Koordinator 5.12.): die Formen der Fuhrwerke, ihre Zeilen je Raum, der Raum eines Archetyps
        FUHRWERK: FUHRWERK,
        TRAEGER: TRAEGER,
        MENSCH_ZUG: MENSCH_ZUG,
        traegerVon: traegerVon,
        LAST_ROLLE: LAST_ROLLE,
        WAGEN_KULTUR: WAGEN_KULTUR,
        KULTUR_RAUM: KULTUR_RAUM,
        GATTUNG_BAND: GATTUNG_BAND,
        gattungBand: gattungBand,
        // die Silhouette je Epoche (mensch.fahrzeug.gestalt S2): die Maß-Hüllen, die IoU je Gattung und Stufe, die Zeile einer Flotte
        SILHOUETTE_HUELLE: SILHOUETTE_HUELLE,
        silhouetteIoU: silhouetteIoU,
        silhouetteZeile: silhouetteZeile,
        PARAMS_BY_KIND: { vehicle: PARAMS },
        // B8 — der Stammbaum (studios.K5): wie das Buch sich und seine Arten nennt (der Wirt leitet den EINEN Baum ab)
        STAMMBAUM: { studio: "Garage", arten: { vehicle: "Fahrzeuge" } },
        LEHREN: LEHREN,
        CULTURES: CULTURES,
        DEFAULT_P: DEFAULT_P,
        BASE_P: BASE_P,
        // die Zeit-Achse (rein additiv): die Tafel der Stufen, die Form eines P, das Jahr eines Orts auf der Achse
        EPOCHE_GESETZ: EPOCHE_GESETZ,
        // die Knoten der Zeit zwischen den Stufen (die Pontonform 1949) und die Achse einer Stufe oder eines Knotens
        EPOCHE_ZWISCHEN: EPOCHE_ZWISCHEN,
        stufeAchse: stufeAchse,
        stufeBei: stufeBei,
        epocheForm: epocheForm,
        lastSteig: lastSteig, // der Hang des Orts als Stempel der Fuhre (`ladungForm`, der Wirt `_verkehrFahrzeug`)
        // die Gattungen ohne Motor und auf dem Wasser (fahrzeug-gattung, rein additiv): das Gesetz des Rumpfs, die Welle des
        // Gewässers, der Antrieb des Muskels, die Form der Gattung im EINEN Durchgang
        BOOT_GESETZ: BOOT_GESETZ,
        SEGEL_GESETZ: SEGEL_GESETZ,
        bootSegel: bootSegel,
        bootFahrt: bootFahrt,
        segelTrimm: segelTrimm,
        bootRumpf: bootRumpf,
        bootWelle: bootWelle,
        muskel: muskel,
        OHNE_ZEIT: Object.freeze(Object.keys(GATTUNG_STOFF)), // fahrzeug-gattung — die Gattungen ohne Zeit-Stufe (ihre Topo)
        gattungForm: gattungForm,
        epocheAusJahr: epocheAusJahr,
        presetPatch: presetPatch,
        buildInstance: buildInstance,
        // das Einspur-Gesetz (Entwurf ANATOMIE · MOTORRAD): Geometrie, Lehren, Bahnen, Rahmen-Punkte, Nerv der Schräglage
        EINSPUR_KULTUR: EINSPUR_KULTUR,
        EINSPUR_FEDERWEG: EINSPUR_FEDERWEG,
        EINSPUR_LEHREN: EINSPUR_LEHREN,
        einspurForm: einspurForm,
        einspurAbleiten: einspurAbleiten,
        einspurKreis: einspurKreis,
        einspurBahnen: einspurBahnen,
        einspurLehren: einspurLehren,
        einspurSaat: einspurSaat,
        einspurSaatBand: einspurSaatBand,
        einspurSaatHaelt: einspurSaatHaelt,
        einspurHardpoints: einspurHardpoints,
        einspurStereo: einspurStereo,
        einspurKultur: einspurKultur,
        einspurPruefling: einspurPruefling,
        einspurLageHaelt: einspurLageHaelt,
        SCHEINWERFER: SCHEINWERFER,
        scheinwerferHaelt: scheinwerferHaelt,
        einspurHaut: einspurHaut,
        einspurPaket: einspurPaket,
        einspurAntrieb: einspurAntrieb,
        einspurAntriebHaelt: einspurAntriebHaelt,
        einspurHautHaelt: einspurHautHaelt,
        einspurSatzHaelt: einspurSatzHaelt,
        einspurBremse: einspurBremse,
        einspurZange: einspurZange,
        einspurZangeHaelt: einspurZangeHaelt,
        einspurFederbeinRuhe: einspurFederbeinRuhe,
        alterDerGestalt: alterDerGestalt, // das Alter des Wagens auf dem Platz seiner Saat im Jahr der Welt (patina6)
        // Mess- & Physik-Fläche (Shell + Wirt lesen dieselben Gesetze)
        derive: derive,
        messen: messen,
        evalLehren: evalLehren,
        hardpoints: hardpoints,
        cgHeightOf: cgHeightOf,
        wheelClearance: wheelClearance,
        carPhys: carPhys,
        FAHR: FAHR,
        STEER_VIS: STEER_VIS,
        G_VIS: G_VIS,
        GRIP_VIS: GRIP_VIS,
        LACK_GESETZ: LACK_GESETZ,
        LACK_VIS: LACK_VIS,
        PRUEF_GESETZ: PRUEF_GESETZ,
        PRUEF_VIS: PRUEF_VIS,
        exportDrive: exportDrive,
        teilKgTafel: { tafel: () => TEIL_KG_TAFEL, buch: teilKgBuch, faelle: teilKgFaelle, schluessel: teilKgSchluessel },
        // WELLE L (rein additiv) — der EINE Fahr-Schritt (Probefahrt UND Welt-Ritt)
        fahrAufstand: fahrAufstand,
        fahrGesetz: fahrGesetz,
        antriebVoll: antriebVoll,
        antriebsStrang: antriebsStrang,
        strangT: strangT,
        fahrZustand: fahrZustand,
        fahrEbene: fahrEbene,
        fahrStand: fahrStand,
        fahrKraefte: fahrKraefte,
        fahrSchritt: fahrSchritt,
        fahrLeistung: fahrLeistung, // w11-fahrzeug (rein additiv)
        radImBoden: radImBoden, // fahrzeug-medium (rein additiv): das Rad im Boden — Einsinken, Roll-Widerstand, Rinne
        // fahrzeug1 (D6 Haftung): das Rad am Boden je Rad, sein Nerv, die Haftgrenze des Hecks, die sichere Folge und ihre Stunde
        radKontakt: radKontakt,
        radKontaktVier: radKontaktVier,
        radKontaktHaelt: radKontaktHaelt,
        leibAusscheren: leibAusscheren,
        gespannImBogen: gespannImBogen,
        gespannImBogenHaelt: gespannImBogenHaelt,
        leibAusscherenHaelt: leibAusscherenHaelt,
        lageSchluessel: lageSchluessel,
        lageGilt: lageGilt,
        RAD_KONTAKT: RAD_KONTAKT,
        haltGrenze: haltGrenze,
        standGrenze: standGrenze,
        folgeTempo: folgeTempo,
        lenkerStunde: lenkerStunde,
        lenkerLauf: lenkerLauf,
        radLast: radLast, // fahrzeug-gestalt: die Last je Rad (Boden und Reifen lesen dieselbe)
        reifenGestalt: reifenGestalt, // fahrzeug-gestalt: der Reifen unter seiner Last (dz = W / kz, rFrei)
        radBreite: radBreite,
        RAD_BREITE: RAD_BREITE,
        fahrerLinie: fahrerLinie, // w11-fahrzeug (rein additiv): der Fahrer einer Linie des Gelände-Kerns
        pruefFahrt: pruefFahrt, // w11-fahrzeug (rein additiv): die Prüffahrt mit ihrer Telemetrie
        // F1 (rein additiv) — die EINE Chase-Cam (Probefahrt UND Welt-Ritt)
        chaseKamera: chaseKamera,
        chaseGreif: chaseGreif,
        // SCHAU 2 (rein additiv) — der Platz eines Wagens, den die Welt hinstellt (FAHR.platz)
        fahrPlatz: fahrPlatz,
        fahrPlatzGrenze: fahrPlatzGrenze,
        A_PITCH_MAX: A_PITCH_MAX,
        A_LAT_MAX: A_LAT_MAX,
        // Bau-Fläche (die Shell baut ihre Ebenen aus DIESER Quelle)
        materials: materials,
        stoffFarbe: stoffFarbe,
        // W5 — das Farb-Gesetz und der Lack der Gestalt (die Lack-Leiste der Shell liest dieselbe Kurve)
        farbeLinear: farbeLinear,
        lackIndex: lackIndex,
        lackStoff: lackStoff,
        buildFrame: buildFrame,
        buildWheels: buildWheels,
        buildSkin: buildSkin,
        buildPackage: buildPackage,
        makeWheel: makeWheel,
        scal: scal,
        taperBody: taperBody,
        crossSection: crossSection,
        // Geometrie-Vokabular (Shell-Overlays: Gelenke/Lehren/Negativ)
        box: box,
        cyl: cyl,
        B: B,
        C: C,
        dot: dot,
        seg: seg,
        polyline: polyline,
        ring: ring,
        Bsub: Bsub,
        dome: dome,
        bend: bend,
        clipSegs: clipSegs,
        glassPane: glassPane,
        quad4: quad4,
    };
})(typeof self !== "undefined" ? self : globalThis);
