// AnazhRealm — schmiede-core.js: DER KLINGEN-STUDIO-KERN (Katalysator-Bogen W-A4a, ε-Checkliste).
// Die generative Substanz des Schmiede-Labors (worlds/schmiede/index.html — ANATOMIE ·
// KLINGE: Rückgrat · Schnitt · Lehren · Stahl): das Schnitt-Gesetz (sectionAt → Loft-Mesh
// UND Massenintegral, EINE Quelle) · die Ausstattung (Knauf/Parier/Griff je Tradition) ·
// die Schlagköpfe (Axt/Hammer/Kolben/Keule/Pick/Grabeblatt) · der Bogen (Balkentheorie) ·
// das Rückgrat (stations) · die LEHREN (Metrologie: Balance/Trägheit/Stoßzentrum/…, Bänder
// je Absicht) · die GATTUNGEN + TRADITIONEN + Aufgaben-Gesetze (ableitenKeil/Klinge/Bogen/
// Pick/Graben — Form EMERGIERT aus der Aufgabe). Byte-treu aus dem Schöpfer-Werk extrahiert
// (Zeilen-Slices, Paritäts-Hash-bewiesen) — die Shell UND AnazhRealm lesen DIESE eine
// Quelle (G2.1), ein Nachbau ist verboten.
//
// FORM (Vertrag v1.1 §7 N7.2): namespaced IIFE __schmiedeCore — jeder WEITERE Kern einer
// Laufzeit trägt keine Top-Level-Globals (const-Kollision mit foundry-core im selben
// Worker). Die Manifest-Blöcke (B1 PRESETS · B2 buildInstance+kindStages · B4 PARAMS ·
// B5 LEHREN+messen · STUDIO_VERTRAG) leben unter dem Namensraum, namens- und formgleich
// zu §3; der Validator (gate:studio-vertrag) mappt per Manifest-ns — die porta-core-Form.
//
// DETERMINISMUS (G2.3): der Bau ist eine reine Funktion der Parameter — das Schmiede-Lab
// trägt KEINEN stochastischen Term im Waffen-Bau (die Shell würfelt nie: ihre Würfe ziehen aus dem Strom der Arena,
// `arenaStrom`, w4-arena-welt). Das seed-Argument reist mit (Vertrags-Signatur) und ist
// RESERVIERT wie beim Fahrzeug-/Tor-Kern: buildInstance(id, 7, …) == buildInstance(id,
// 12345, …) byte-gleich — eingefroren in spec/asset-contract/v5 (cv:5). Eine künftige
// Seed-Variation ist ein bewusster Golden-Re-Mint, kein Drift. Die TRADITION ist im
// Wirts-Kanal LAB-FEST Frank (der Lab-Startzustand; die Shell spiegelt ihre Auswahl via
// setTradition) — eine Traditions-Variation im Wirts-Kanal ist ein benannter Folge-Kanal.
//
// SCHNITT-GRENZE (bewusst): der Kern trägt die WAFFEN-Substanz + die Gesetze. Die
// Overlay-/Didaktik-Ebenen (Rückgrat-Zeichnung · Schnitt-Karte · Maßlinien/Labels [DOM-
// Canvas!] · Masse-Streifen · Harmonik · die Spiele des Prüfstands) bleiben in der Lab-Shell —
// sie sind Lehr-Visualisierung, keine Mesh-Substanz; sie LESEN dieselben Kern-Gesetze
// (measure/stations/sectionAt) über __schmiedeCore. DIE ARENA (w4-arena-welt) ist Substanz dieses Buchs: jede Art der
// Prüfstand-Szene eine Gestalt (ARENA_ARTEN, L0 · L1 · Wurf, aus Samen), ihr Gesetz die Antwort auf den EINEN Stoß (`geraet*`).
//
// B5-STAND: das Lab urteilt seine Lehren GEGEN DIE ABSICHT (BANDS je hieb/stich/schlag/
// spalten/nutz) — der Vertrags-Block LEHREN friert je Lehre das hieb-Band als pass ein
// (die Referenz-Absicht des Lab-Startzustands); die volle Absichts-Matrix reist als
// BANDS-Daten + evalLehren/messen (M3: der Export der SELBEN Formeln, die das Lab zeigt).
//
// THREE ist zur Laufzeit global (Labor: worlds/terrain/lib/three-r128.min.js VOR diesem Skript; Foundry-Faden: die
// Engine der Welt, three r184 aus ihrer Import-Karte, `_foundryStart`; Node-Gate: global.THREE vor
// require, welt-boot `ENGINE_THREE`). Der Manifest-Teil (Daten + Funktions-Definitionen) läuft THREE-frei
// (Validator-vm mit Stub) — kein THREE-Aufruf auf Top-Level (Materialien lazy).
(function (root) {
    "use strict";

    var VERSION = "1.0.0";
    var STUDIO_VERTRAG = 1; // G4.3 — EINE Versions-Semantik (v1.1 ist Adressierungs-Norm, kein Block-Bruch)

    // ── B2-Daten: die Stufen-Wahrheit der Domäne (kindStages-Vertrag) ──
    // Waffen/Werkzeuge tragen NUR Stufe 0 (fein); L1=L0-Grade + L2-Auto-Impostor sind
    // Sache des Wirts (docs/studio-vertrag.md B2 / N7.5-Merge am EINEN Ingest).
    // B2c-Daten (W8, rein additiv): DAS BUDGET der einen Stufe (docs/studio-vertrag.md B2c) — tris = die gebaute
    // Hülle über alle Klingen/Werkzeuge (gate:asset-contract, die Ratsche fällt nur), band = das
    // Profi-Band-Ziel (Haushalt, offen solange tris darüber liegt), draws = Draws je Stück und Pass nach der Wirts-
    // Regel (das Budget-Gesetz am Studio-Ausgang, phyto-core budgetErzwingen, faltet die Stoffe darauf).
    // gestalten = Individuen je Rezept (gefüllt je Rezept unten bei PRESETS): EINE — der Bau ist seed-invariant (Same
    // 1 ≡ 2 byte-gleich, 21/21), 16 Gestalten waren 16 byte-gleiche Zwillinge als eigene Leaves. Eine Seed-Achse ist ein
    // Re-Mint-Akt, nie eine Zahl hier (S3 08.10., gate:asset-contract Gestalten-Wand).
    var GESTALTEN_JE_REZEPT = 1;
    var PORTAL_RENDER_CONFIG = {
        lod: {
            kindStages: { weapon: [0] },
            budget: {
                // fernform (B2c, Pflicht je Budget-Art): jenseits der Nah-Grenze trägt der Box-Satz im Welt-March (_archBoxFit)
                weapon: { 0: { tris: 22000, band: 8000, draws: 4, schatten: 0 }, fernform: "gesetz" },
                gestalten: {},
            },
        },
    };

    // ── Materialien (geteilt, nie disposen; byte-treu Lab Z.182–200) — LAZY (der
    //    Validator-vm lädt ohne THREE; erst der erste Bau ruft sie — vehicle-core-Muster).
    //    Vorbedingung der Bau-Fläche: materials() ist gerufen, BEVOR ein Builder läuft
    //    (buildInstance/buildWeaponModel rufen sie selbst; die Shell ruft sie beim Start). ──
    var M = null;
    function materials() {
        if (M) return M;
        // DIE METALLE LESEN IHRE ZEILE (einheit 7): Farbe (F0), Rauheit und Metall aus EINEM Ruf (`STOFF_GESETZ.stoffBild`) — die
        // Klinge ist Stahl (blank: MERL steel r 0,09), Roh-Stahl, Eisen und Schwarzstahl tragen die Fläche der Schmiede (die Zeile
        // eisen: MERL black-oxidized-steel r 0,54), Messing ist Bronze (der Kern kennt kein Zink; die Dichte liest dieselbe Zeile,
        // `arenaRho`). Bis einheit 7 hielt jedes Metall seine Zahl (Stahl r 0,17 · Eisen 0,46 · Bronze 0,4, Metall 0,85–0,92, die
        // F0 als Paletten-Ton: Eisen 0,27 statt 0,51 gemessen). Die Anlauf-Farbe des Schwarzstahls trägt keine Messung (eigen).
        var bild = function (spec, mehr) {
            var b = STOFF_GESETZ.stoffBild(spec);
            if (b.hex === null && !(mehr && mehr.color != null)) throw new Error("SCHMIEDE: die Zeile " + spec + " trägt keine Farbe");
            return Object.assign({ color: b.hex, roughness: b.rauheit, metalness: b.metall }, mehr);
        };
        M = {
            // die Klinge hält ihren Ton 0xd8dde2 (F0 0,72): ihre Haut (`stahlHaut`, Körper-Patina 0,4) ist gegen ihn gestellt — mit der
            // gemessenen F0 0,51 läge der Leib der Klinge bei 0,25, unter dem Band blank (gate:gegenstand-stoff); Rauheit und Metall
            // liest sie aus der Zeile
            steel: new THREE.MeshPhysicalMaterial(bild("stahl", { color: 0xd8dde2, clearcoat: 0.35, clearcoatRoughness: 0.18, envMapIntensity: 2.6 })),
            steelRaw: new THREE.MeshStandardMaterial(bild("eisen", { envMapIntensity: 1.3 })),
            brass: new THREE.MeshStandardMaterial(bild("bronze", { envMapIntensity: 2.0 })),
            iron: new THREE.MeshStandardMaterial(bild("eisen", { envMapIntensity: 1.4 })),
            blacksteel: new THREE.MeshStandardMaterial(bild("eisen", { color: 0x5a5f68, envMapIntensity: 1.5 })),
            bronze: new THREE.MeshStandardMaterial(bild("bronze", { envMapIntensity: 1.6 })),
            leather: new THREE.MeshStandardMaterial({
                color: 0x4a2f1d,
                roughness: 0.82,
                metalness: 0.04,
                envMapIntensity: 0.5,
            }),
            cord: new THREE.MeshStandardMaterial({
                color: 0x2e2a24,
                roughness: 0.78,
                metalness: 0.05,
                envMapIntensity: 0.4,
            }),
            // der Schaft ist geölte Esche: Farbe, Rauheit und Metall aus EINEM Ruf (`stoffBild`; bis einheit 6 Metall 0,05 neben
            // der Zeile 0 — Holz trägt keine freien Elektronen)
            wood: new THREE.MeshStandardMaterial(bild("esche:geoelt", { envMapIntensity: 0.6 })),
            // die Lacke der Arena (w4-arena-welt, additiv): bemaltes Holz, Papier und Ton der Ziele — ein Dielektrikum, die Farbe
            // trägt der Vertex (der Haut-Stoff ist weiß)
            lack: new THREE.MeshStandardMaterial({
                color: 0xffffff,
                roughness: 0.6,
                metalness: 0,
                envMapIntensity: 0.6,
            }),
            // die Fasern der Arena (w4-arena-welt, additiv): das Stroh der Puppen, Rollen und Ziele, das Tuch der Wämser und
            // Banner — matter als Schnur und Leder, die Farbe trägt der Vertex (der Haut-Stoff ist weiß)
            stroh: new THREE.MeshStandardMaterial({
                color: 0xffffff,
                roughness: 0.88,
                metalness: 0,
                envMapIntensity: 0.4,
            }),
            tuch: new THREE.MeshStandardMaterial({
                color: 0xffffff,
                roughness: 0.92,
                metalness: 0,
                envMapIntensity: 0.4,
            }),
            // Overlays (basisfarbig → tragen auch ungelitt, glühen im Bloom)
            bone: new THREE.MeshBasicMaterial({ color: 0xcdb38a }),
            hand: new THREE.MeshBasicMaterial({ color: 0x66a8ff }),
            bal: new THREE.MeshBasicMaterial({ color: 0x7fc98a }),
            node: new THREE.MeshBasicMaterial({ color: 0xff9a3c }),
            mass: new THREE.MeshBasicMaterial({ color: 0x8a93a0, transparent: true, opacity: 0.85 }),
            cardFill: new THREE.MeshStandardMaterial({
                color: 0xcdb38a,
                roughness: 0.6,
                metalness: 0.2,
                side: THREE.DoubleSide,
                transparent: true,
                opacity: 0.9,
            }),
            cardEdge: new THREE.MeshBasicMaterial({ color: 0xe7c887 }),
        };
        // DIE SEH-KLASSE je Stoff (Integration W8, rein additiv — docs/studio-vertrag.md B2c): was der Stoff dem AUGE
        // ist (phyto-core BUDGET_GESETZ.seh); das Budget-Gesetz am Studio-Ausgang faltet nur innerhalb EINER Klasse.
        // Die Metalle sind metall, Leder · Schnur · Holz stoff, die ungelitten Overlays glut, das Durchscheinende glas.
        // Ein Stoff ohne Zeile reist ohne Klasse — das Gesetz meldet den BRUCH (die Wand wird rot), nie still.
        var SEH = {
            steel: "metall",
            steelRaw: "metall",
            brass: "metall",
            iron: "metall",
            blacksteel: "metall",
            bronze: "metall",
            leather: "stoff",
            cord: "stoff",
            wood: "stoff",
            lack: "stoff",
            stroh: "stoff",
            tuch: "stoff",
            bone: "glut",
            hand: "glut",
            bal: "glut",
            node: "glut",
            mass: "glas",
            cardFill: "glas",
            cardEdge: "glut",
        };
        for (var k in M) if (SEH[k]) M[k].userData.__seh = SEH[k];
        // DER STOFF je Material (W5 Gegenstände, rein additiv): was das Material PHYSISCH ist — die Stoff-Linse
        // (gate:gegenstand-stoff) urteilt jede Albedo (bei Metallen F0) gegen das Band ihres Stoffs; Lehre = die
        // Lab-Überlagen (Balance, Knoten, Masse, Schnitt-Karte), nie in der Welt-Gestalt.
        var STOFF = {
            steel: "blank",
            steelRaw: "metall",
            brass: "buntmetall",
            iron: "metall",
            blacksteel: "metall",
            bronze: "buntmetall",
            leather: "leder",
            cord: "schnur",
            wood: "holz",
            lack: "lack",
            // Stroh und Leinen sind Pflanzen-Faser wie die Schnur (Halm, Flachs, Hanf): das Band der Schnur urteilt sie
            stroh: "schnur",
            tuch: "schnur",
            bone: "lehre",
            hand: "lehre",
            bal: "lehre",
            node: "lehre",
            mass: "lehre",
            cardFill: "lehre",
            cardEdge: "lehre",
        };
        for (var s in M) {
            if (STOFF[s]) M[s].userData.__stoff = STOFF[s];
            stoffFarbe(M[s]);
        }
        return M;
    }

    // DAS FARB-GESETZ DER KLINGEN (W5, 05.10.): ein Paletten-Hex ist eine sRGB-ABSICHT, die Albedo (bei Metallen F0)
    // sein LINEARER Wert — dieselbe Kurve wie Kreatur-Bäcker, Vegetation und Fahrzeuge (vehicle-core). r128 schrieb das
    // Hex roh: das Leder lag bei 0,20 statt 0,04, das Holz eines Schafts ohne Haut bei 0,31 statt 0,08. Gerechnet wird
    // SELBST (die sRGB-Kurve),
    // einmal je Material beim Bau: Labor, Welt und Karte tragen dieselbe Albedo.
    function linKanal(v) {
        return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    }
    // Unter r184 mit ColorManagement (das Labor der Schmiede auf der Engine der Welt seit w13-buehne-lack-heim, die Seite der Welt)
    // rechnet die Engine dieselbe Kurve schon beim Bau des Stoffs: die Komponente IST linear, ein zweiter Zug verdunkelte jedes
    // Metall (die Klinge im Labor 0,19 statt 0,35 der Welt, material.K1) — wie vehicle-core `stoffFarbe`. Der Faden der Welt und
    // jede Linse in Node bauen ohne ColorManagement (studio-bruecke, welt-boot ENGINE_THREE) und rechnen hier, byte-gleich.
    function stoffFarbe(m) {
        if (THREE.ColorManagement && THREE.ColorManagement.enabled) return;
        var cs = [m.color, m.emissive];
        for (var i = 0; i < cs.length; i++)
            if (cs[i]) cs[i].setRGB(linKanal(cs[i].r), linKanal(cs[i].g), linKanal(cs[i].b));
    }
    // DIE HAUT IST DIE ALBEDO (W5): wo eine Haut Vertex-Farben trägt (Stahl-Haut der Klinge und des Keils, Holz-Haut von
    // Griff, Schaft und Bogen-Armen), multiplizierte das Labor sie mit der Material-Farbe — die Welt liest NUR die Vertex-
    // Farben (Lab ≠ Welt: das Holz der Welt 0,30, im Labor 0,10). Jetzt trägt der Vertex die ganze Albedo (Haut × Stoff-
    // Farbe, EINMAL gebacken) und der Stoff ist weiß: ein geteilter Haut-Stoff je Material (`hautStoff`), das geteilte
    // Material selbst bleibt unberührt (bis W5 mutierte die Klinge M.steel auf vertexColors — jedes andere Stahl-Teil
    // ohne Farb-Attribut zeichnete im Labor schwarz).
    var HAUT_STOFFE = {};
    function hautStoff(m) {
        if (!m || !m.clone) return m;
        if (HAUT_STOFFE[m.uuid]) return HAUT_STOFFE[m.uuid];
        var h = m.clone();
        h.color.setRGB(1, 1, 1);
        h.vertexColors = true;
        pbrHaut(h);
        HAUT_STOFFE[m.uuid] = h;
        return h;
    }
    function hautBacken(cols, m) {
        if (!m || !m.color) return cols;
        for (var i = 0; i + 2 < cols.length; i += 3) {
            cols[i] *= m.color.r;
            cols[i + 1] *= m.color.g;
            cols[i + 2] *= m.color.b;
        }
        return cols;
    }

    // ── Geometrie-Helfer (byte-treu Z.204–206) ──
    function box(w, h, d, m) {
        const e = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
        e.castShadow = e.receiveShadow = true;
        return e;
    }
    function cyl(rt, rb, h, m, seg) {
        const e = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg || 28), m);
        e.castShadow = e.receiveShadow = true;
        return e;
    }
    function B(cx, cy, cz, hw, hh, hd, m) {
        const e = box(hw * 2, hh * 2, hd * 2, m);
        e.position.set(cx, cy, cz);
        return e;
    }

    // ════════════════════════════════════════════════════════════════════
    // DAS GESETZ · DER QUERSCHNITT
    //   sectionAt(t,P) → Polygon (W,Tk) in Metern, an Klingen-Anteil t∈[0,1].
    //   W = Breite über Schneide↔Rücken · Tk = halbe Dicke (Profil um Mittelebene).
    //   DIESELBE Funktion speist Loft-Mesh UND Massen-/Steifigkeitsintegral.
    // ════════════════════════════════════════════════════════════════════
    function halfH(fam, W, hw, ht, flat) {
        const e = Math.min(1, Math.abs(W) / hw);
        if (fam === "linse") return ht * (1 - e * e); // lentikular — breite Schnitthaut, „niku"
        if (fam === "raute") return ht * (1 - e); // Raute/Diamant — steifer Grat (Stich)
        if (fam === "sechs") return e <= flat ? ht : ht * (1 - (e - flat) / (1 - flat)); // Sechskant — Flach + Fase (vielseitig)
        return ht * (1 - Math.pow(e, 8)); // 'flach' — Barren, scharf abfallende Kante (Basis für tiefe Hohlkehle)
    }
    // DAS WEIDENBLATT (rein): die Breite je Länge t (0 Heft … 1 Spitze) über der Breite am Heft — gerade Verjüngung mal Bauch
    function blattProfil(t, wTip, a) {
        return (1 - (1 - wTip) * t) * (a > 0 ? 1 + a * Math.pow(Math.sin(Math.PI * t * t), 2) : 1);
    }
    // DER KENNWERT DES BLATTS (rein, 41 Stiche): Bauch = größte Breite ab t 0,3, Taille = schmalste Stelle zwischen Heft und Bauch
    function blattBauch(wTip, a) {
        let bauch = 0,
            tB = 0.3;
        for (let i = 12; i <= 40; i++) {
            const w = blattProfil(i / 40, wTip, a);
            if (w > bauch) (bauch = w), (tB = i / 40);
        }
        let taille = Infinity;
        for (let i = 0; i <= 40 && i / 40 <= tB; i++) taille = Math.min(taille, blattProfil(i / 40, wTip, a));
        return { bauchTaille: bauch / taille, tBauch: tB, breit: Math.max(1, bauch) };
    }
    // Nachbau Naue II (Klinge 61 cm, Taille 41 mm, Bauch 49 mm → 1,20; BM G 1897,0401.963: 4,7 cm): Bauch/Taille = 1 + 0,20 · blatt
    const BLATT_BAUCH = 0.2,
        BLATT_BAND = [1.15, 1.3],
        BLATT_LB = 12;
    // die Höhe des Bauchs, die bei dieser Verjüngung das Band trifft (Bisektion, 24 Schritte, einmal je Gestalt)
    function blattAmplitude(wTip, blatt) {
        if (!(blatt > 0)) return 0;
        const soll = 1 + BLATT_BAUCH * blatt;
        let lo = 0,
            hi = 8;
        for (let k = 0; k < 24; k++) {
            const m = (lo + hi) / 2;
            if (blattBauch(wTip, m).bauchTaille < soll) lo = m;
            else hi = m;
        }
        return (lo + hi) / 2;
    }
    // DER NERV (die Ratsche): ein volles Blatt (blatt ≥ 0,99) trägt Bauch/Taille im Band der Profis, ein Teilblatt nie mehr als 1,30
    // → null | { wert, band }
    function blattBauchBruch(P) {
        if (!(P.blatt > 0)) return null;
        const v = blattBauch(P.wTip, P.blattA).bauchTaille;
        const lo = P.blatt >= 0.99 ? BLATT_BAND[0] : 1;
        return v < lo - 1e-3 || v > BLATT_BAND[1] + 1e-3 ? { wert: v, band: [lo, BLATT_BAND[1]] } : null;
    }
    function sectionAt(t, P) {
        // das Weidenblatt (gestaltDerZeit `blatt`, Naue II): der Bauch sin²(π t²) trägt die größte Breite bei t ≈ 0,7, Heft und Spitze bleiben;
        // seine Höhe `blattA` legt shapeByTradition aus dem Band der Profis (blattAmplitude), nie ein fester Faktor
        const w = P.w0 * blattProfil(t, P.wTip, P.blatt > 0 ? P.blattA : 0),
            th = P.th0 * (1 - (1 - P.thTip) * t),
            hw = w / 2,
            ht = th / 2;
        const n = 46,
            top = [],
            bot = [];
        for (let i = 0; i <= n; i++) {
            let W, H;
            if (P.single) {
                // einschneidig: Schneide bei W=-hw, Rücken (voll) bei +hw
                const u = i / n;
                W = -hw + u * w;
                const eFromEdge = (W + hw) / w;
                // PLATTFORMGLEICH (Integration W5, 06.10.): eine Potenz mit gebrochenem Exponenten rundet V8 je Version im
                // letzten Bit verschieden (Node 22/V8 12.4 gegen Node 24/V8 13.6: 487 Rücken-Potenzen eines Säbels). Über
                // die Dicke Z und hnoise(Z·140) kippte das zwei Float32-Farben der Säbel-Klinge — die Goldens hingen an der
                // Node-Version. Auf 1e-9 gerastert trägt jedes V8 dieselben Bytes (Linse: die Plattform-Probe im
                // Klingen-Vertrag, scripts/lib/plattform-probe.cjs).
                H = ht * 2 * (Math.round(Math.pow(eFromEdge, 0.7) * 1e9) / 1e9);
                if (eFromEdge > 0.86) H = Math.max(H, ht * 1.0);
                H = Math.min(H, th);
            } else {
                W = -hw + (i / n) * w;
                H = halfH(P.fam, W, hw, ht, P.flat || 0.45);
            }
            // Hohlkehle (Fuller): Rinne im zentralen Breitenband, beidseitig → I-Träger (Flansche = Kanten, Steg = Mitte)
            if (P.fuller > 0 && P.fam !== "raute" && Math.abs(W) < P.fullerW * hw) {
                H -= P.fuller * ht * (1 - Math.pow(W / (P.fullerW * hw), 2));
            }
            H = Math.max(H, 0.0004);
            top.push([W, H]);
            bot.push([W, -H]);
        }
        return top.concat(bot.reverse());
    }
    // ── ULTRAGUSS U6d — DAS WIRTS-SCHNITT-GESETZ (bladeProfile): die EINE Formel-Quelle
    //    des Stamm-Loft-Meshes. anazhRealm `_makePartGeometry` case "bladeProfile" (die
    //    Werkstatt-/DSL-öffentliche Klinge, Oakeshott-Grammatik) liest DIESE Funktion
    //    fail-closed — verbatim aus dem Stamm gewandert, Werte NUMERISCH IDENTISCH
    //    (Gitter-Beweis U6d, 0 Abweichungen: persistierte Spieler-Baupläne + die
    //    eingefrorene KIND_SUBSTANCE-Klinge tragen dieselben Bytes). Neben sectionAt
    //    (der Lab-Metrologie, 4 Familien) ist dies das BEWUSST eigene fünfte Profil
    //    derselben Familie — beide wohnen im Gesetzbuch, kein Parallelpfad im Stamm.
    //    klingenProfil(spec, t, w) → { w, h }:
    //      spec = { baseHalfW, maxThick, tipWidth?, fuller? } (Meter; tipWidth/fuller
    //      roh — die Klemmen wohnen HIER, dieselben Bänder wie der Stamm-Sanitizer),
    //      t ∈ [0,1] Klingen-Anteil Basis→Spitze, w ∈ [−1,1] Breiten-Anteil
    //      (−1 = Schneide, 0 = Grat). Rückgabe: w = X-Koordinate (Meter, signiert),
    //      h = volle Dicke (Meter) an (t,w) — der Loft legt ±h/2 um die Mittelebene.
    function klingenProfil(spec, t, w) {
        const baseHalfW = spec.baseHalfW,
            maxThick = spec.maxThick;
        const tipFrac = Number.isFinite(spec.tipWidth) ? Math.max(0.04, Math.min(1, spec.tipWidth)) : 0.18;
        const fuller = Number.isFinite(spec.fuller) ? Math.max(0, Math.min(0.85, spec.fuller)) : 0.0;
        // distale Verjüngung t^1.3 + Spitzen-Klemme im letzten 8-%-Band
        const hw =
            baseHalfW *
            (1 - (1 - tipFrac) * Math.pow(t, 1.3)) *
            (t > 0.92 ? Math.max(0.04, (1 - t) / 0.08) : 1);
        let th = Math.pow(1 - Math.min(1, Math.abs(w)), 0.7); // linsenförmig: dick am Grat, 0 an der Schneide
        if (fuller > 0) th -= fuller * Math.max(0, 1 - Math.pow(w / 0.4, 2)); // Hohlkehle (zentrale Rinne)
        th = Math.max(0, th);
        const thT = 1 - 0.6 * t; // distale Dicken-Verjüngung
        return { w: w * hw, h: th * maxThick * thT };
    }
    // ── ULTRAGUSS U6d — DIE OAKESHOTT-TYPOLOGIE des Wirts (Ω-B2, wahrerbauplan §3.5):
    //    die drei Werkstatt-/DSL-Proportions-Typen (Querschnitt · Länge · Hohlkehle ·
    //    distale Verjüngung; Längen in m) — verbatim aus dem Stamm gewandert, der Stamm
    //    liest sie als Getter-Delegat (AnazhRealm.OAKESHOTT_TYPES, KOERPER_DIAL_MAP-
    //    Muster). Die 21 GATTUNGEN bleiben die Lab-Rezept-Wahrheit; DIESE Tabelle ist
    //    die eingefrorene Spiel-Grammatik (_buildBladedWeapon), Werte-identisch seit Ω-B2.
    var OAKESHOTT_TYPES = Object.freeze({
        // Typ XII — das ritterliche Schnitt-UND-Stich-Schwert: breite Hohlkehle, mäßige Verjüngung.
        XII: Object.freeze({
            bladeLen: 1.45,
            bladeBaseW: 0.2,
            tipWidth: 0.34,
            fuller: 0.5,
            thick: 0.06,
            gripLen: 0.34,
            pommelR: 0.13,
            guardW: 0.46,
        }),
        // Typ XV — stich-orientiert: scharfe Verjüngung zur Spitze, KEINE Hohlkehle, diamant-steif.
        XV: Object.freeze({
            bladeLen: 1.4,
            bladeBaseW: 0.17,
            tipWidth: 0.12,
            fuller: 0.0,
            thick: 0.07,
            gripLen: 0.32,
            pommelR: 0.12,
            guardW: 0.42,
        }),
        // Typ XIIIa — das große Schwert: lang, lange Hohlkehle, langer Griff (Kontergewicht-Knauf).
        XIIIa: Object.freeze({
            bladeLen: 1.9,
            bladeBaseW: 0.23,
            tipWidth: 0.45,
            fuller: 0.55,
            thick: 0.06,
            gripLen: 0.46,
            pommelR: 0.15,
            guardW: 0.52,
        }),
    });
    // Polygon-Flächenmomente — exakt (Shoelace + zweite Momente), auf Schwerpunkt
    function sectionMoments(poly) {
        let A = 0,
            Sz = 0,
            Sy = 0,
            Izz = 0,
            Iyy = 0;
        for (let i = 0; i < poly.length; i++) {
            const a = poly[i],
                b = poly[(i + 1) % poly.length];
            const z0 = a[0],
                y0 = a[1],
                z1 = b[0],
                y1 = b[1];
            const cr = z0 * y1 - z1 * y0;
            A += cr;
            Sz += (z0 + z1) * cr;
            Sy += (y0 + y1) * cr;
            Izz += (y0 * y0 + y0 * y1 + y1 * y1) * cr;
            Iyy += (z0 * z0 + z0 * z1 + z1 * z1) * cr;
        }
        A /= 2;
        Sz /= 6;
        Sy /= 6;
        Izz /= 12;
        Iyy /= 12;
        const cz = Sz / A,
            cy = Sy / A;
        return { A: Math.abs(A), Iz: Math.abs(Izz - A * cy * cy), Iy: Math.abs(Iyy - A * cz * cz) }; // Iz=flach(wabbeln) · Iy=hochkant(Schnitt)
    }
    // Krümmung (Sori): Mittellinie biegt in +Y, Spitze hebt — 0 an Basis, P.kruemmung an Spitze, beschleunigend
    function curveY(s, P) {
        const c = P.kruemmung || 0;
        return c * (1 - Math.cos(s * Math.PI * 0.5));
    }

    // kg/m³ — Längen in m ⇒ Masse in kg (realer Maßstab). Die Nicht-Metalle (Schaft, Griff-Wicklung); jedes Metall wiegt
    // nach der EINEN Stoff-Zeile MAT (metallRho) — halten-gesetz 22.10.: RHO.stahl und RHO.bronze fielen, die Masse einer
    // Bronze-Klinge (Urvolk) wog als Stahl, ihre Schneide (edgeBeta) urteilte schon als Bronze.
    // RHO.holz: der Schaft jedes Werkzeugs und jeder Waffe ist ESCHE (der Stiel des Werkzeugs, The Wood Database: „tool handles“) —
    // ein Zugriff auf ihre Zeile im Stoff-Gesetz (baukasten-holz K1; bis dahin stand hier 720 ohne Art).
    const RHO = { griff: 2600 };
    Object.defineProperty(RHO, "holz", {
        enumerable: true,
        get: function () {
            return STOFF_GESETZ.zeile("esche").rho;
        },
        set: function (v) {
            STOFF_GESETZ.zeile("esche").rho = +v;
        },
    });

    // ════════════════════════════════════════════════════════════════════
    // LOFT — die Klinge: Schnittringe entlang der (evtl. gekrümmten) Mittellinie
    //   Rahmen je Ring: Tangente in X-Y · Breite entlang Normale(X-Y) · Dicke entlang Z.
    //   Liefert Geometrie + bladeX (Längskoordinate je Vertex) für die Harmonik-Welle.
    // ════════════════════════════════════════════════════════════════════
    // ════════════════════════════════════════════════════════════════════
    // DIE HAUT — lawful readout: Oberfläche erzählt, was das Objekt IST (kein Anstrich).
    // ════════════════════════════════════════════════════════════════════
    // der Sinus-Zufall am Ort ist die Art `samenOrt.sinus` des Samen-Kerns (E1, byte-gleich umgezogen), hier auf [−1, 1)
    function hnoise(x, y, z) {
        const S = root.__samenCore;
        if (!S || !S.samenOrt) throw new Error("schmiede-core: der Samen-Kern fehlt (samen-core.js lädt vor jedem Kern)");
        return S.samenOrt.sinus(x, y, z) * 2 - 1;
    }
    // PBR-Kopplung: helle (polierte) Punkte → glatt/glänzend, dunkle (Patina) → matt. Greift nur in der echten WebGL-App.
    function pbrHaut(mat) {
        if (!mat || typeof mat !== "object") return mat;
        mat.onBeforeCompile = (sh) => {
            sh.fragmentShader = sh.fragmentShader.replace(
                "#include <roughnessmap_fragment>",
                "#include <roughnessmap_fragment>\n#ifdef USE_COLOR\n float _lum=dot(vColor.rgb,vec3(0.299,0.587,0.114));\n roughnessFactor=clamp(mix(0.86,0.16,smoothstep(0.30,0.86,_lum)),0.12,0.95);\n#endif"
            );
        };
        if ("needsUpdate" in mat) mat.needsUpdate = true;
        return mat;
    }
    // Stahl: polierte Schneide · Anlassfarben dahinter (Härtung) · Patina im Körper · dunkler in Hohlkehle
    function stahlHaut(edgeProx, fuller, n, tint) {
        const T = tint || [0.5, 0.51, 0.54],
            ts = (T[0] + T[1] + T[2]) / 1.53;
        let r, g, b;
        if (edgeProx > 0.82) {
            const k = 0.82 + 0.1 * ((edgeProx - 0.82) / 0.18) + 0.03 * n;
            r = k;
            g = k + 0.02;
            b = k + 0.08;
        } // polierte Fase (hell)
        else if (edgeProx > 0.46) {
            const h = (edgeProx - 0.46) / 0.36,
                st = [0.8, 0.62, 0.34],
                bl = [0.34, 0.4, 0.56]; // Anlass-Band (Stroh→Blau)
            r = bl[0] + (st[0] - bl[0]) * h;
            g = bl[1] + (st[1] - bl[1]) * h;
            b = bl[2] + (st[2] - bl[2]) * h;
            const m = 1 + 0.07 * n;
            r *= m;
            g *= m;
            b *= m;
        } else {
            const base = 0.4 + 0.06 * n;
            r = base * T[0] * 2;
            g = (base + 0.015) * T[1] * 2;
            b = (base + 0.045) * T[2] * 2;
        } // Körper-Patina im Werkstoff-Ton
        if (fuller) {
            r *= 0.55;
            g *= 0.58;
            b *= 0.66;
        } // Hohlkehle: Oxidation (dunkel)
        const fm = 1 + 0.08 * n;
        r *= fm;
        g *= fm;
        b *= fm; // Schmiede-Mottle
        return [Math.max(0, Math.min(1, r)), Math.max(0, Math.min(1, g)), Math.max(0, Math.min(1, b))];
    }
    function loftBlade(P, S, blMat) {
        // NAHT (Kern-Split, das porta-doorAngles-Muster): der Shell-Global `bladeMat`
        // (Stahl/Roh-Umschalter) reist als Parameter — Default = polierter Stahl.
        var bladeMat = blMat || materials().steel;
        const NB = 72,
            poly0 = sectionAt(0, P),
            KK = poly0.length;
        const rings = [],
            polys = [];
        for (let i = 0; i <= NB; i++) {
            const s = i / NB,
                t = s,
                x = S.xBlade0 + s * P.klinge,
                cy = curveY(s, P);
            const dsh = 0.5 / NB,
                sp = Math.min(1, s + dsh),
                sm2 = Math.max(0, s - dsh);
            let tx = (sp - sm2) * P.klinge,
                ty = curveY(sp, P) - curveY(sm2, P);
            const tl = Math.hypot(tx, ty) || 1;
            tx /= tl;
            ty /= tl;
            const nx = -ty,
                ny = tx; // Normale (Breitenrichtung) in X-Y
            const poly = sectionAt(t, P),
                ring = [];
            for (let k = 0; k < KK; k++) {
                const W = poly[k][0],
                    Tk = poly[k][1];
                ring.push(x + nx * W, cy + ny * W, Tk);
            } // Breite entlang N(X-Y), Dicke entlang Z
            rings.push(ring);
            polys.push(poly);
        }
        const verts = [],
            idx = [],
            bladeX = [],
            start = [],
            cols = [];
        const ham = hamonGesetz(P),
            hamOn = ham.visible && P.single; // emergente Härtelinie: nur einschneidige härtbare Klingen
        for (let i = 0; i < rings.length; i++) {
            start.push(verts.length / 3);
            const poly = polys[i];
            let Wm = 1e-4;
            for (let k = 0; k < KK; k++) Wm = Math.max(Wm, Math.abs(poly[k][0]));
            for (let k = 0; k < KK; k++) {
                const X = rings[i][k * 3],
                    Y = rings[i][k * 3 + 1],
                    Z = rings[i][k * 3 + 2];
                verts.push(X, Y, Z);
                bladeX.push(S.xBlade0 + (i / NB) * P.klinge);
                const edgeProx = Math.abs(poly[k][0]) / Wm,
                    thin = 1 - Math.min(1, Math.abs(poly[k][1]) / (P.th0 * 0.5 + 1e-5));
                const fuller = thin > 0.45 && edgeProx < 0.6;
                let c = stahlHaut(edgeProx, fuller, hnoise(X * 140, Y * 140, Z * 140));
                if (hamOn) {
                    const hpos = poly[k][0] / Wm; // -1 Rücken … +1 Schneide
                    const wave = 0.07 * Math.sin(i * 0.55) + 0.035 * Math.sin(i * 1.7 + 1.2); // Notare-Welle (organisch)
                    const lvl = 1 - 2 * ham.h + wave,
                        nioi = 0.11; // Hamon-Grenze (hpos) · Habuchi-Breite
                    if (hpos > lvl + nioi) {
                        c = [c[0] * 0.45 + 0.4, c[1] * 0.45 + 0.41, c[2] * 0.45 + 0.43];
                    } // Yakiba: frostiger Martensit (hell)
                    else if (hpos > lvl - nioi) {
                        c = [
                            Math.min(1, c[0] * 0.18 + 0.78),
                            Math.min(1, c[1] * 0.18 + 0.79),
                            Math.min(1, c[2] * 0.2 + 0.74),
                        ];
                    } // Nioi/Habuchi: helle Nebelgrenze
                    else {
                        c = [c[0] * 0.72, c[1] * 0.73, c[2] * 0.78];
                    } // Hira (Perlit-Körper): dunkler, matt
                }
                cols.push(c[0], c[1], c[2]);
            }
        }
        for (let i = 0; i < rings.length - 1; i++) {
            const a = start[i],
                b = start[i + 1];
            for (let k = 0; k < KK; k++) {
                const k2 = (k + 1) % KK;
                idx.push(a + k, a + k2, b + k);
                idx.push(b + k, a + k2, b + k2);
            }
        }
        // Spitzen-Kappe (Fächer zum letzten Ring-Zentrum) + Basis-Kappe
        function capCentroid(ringIdxStart) {
            let cx = 0,
                cy = 0,
                cz = 0;
            for (let k = 0; k < KK; k++) {
                cx += verts[(ringIdxStart + k) * 3];
                cy += verts[(ringIdxStart + k) * 3 + 1];
                cz += verts[(ringIdxStart + k) * 3 + 2];
            }
            return [cx / KK, cy / KK, cz / KK];
        }
        const tipC = capCentroid(start[NB]);
        const tIdx = verts.length / 3;
        verts.push(...tipC);
        bladeX.push(S.xPoint);
        cols.push(0.78, 0.8, 0.86);
        for (let k = 0; k < KK; k++) {
            const k2 = (k + 1) % KK;
            idx.push(start[NB] + k, tIdx, start[NB] + k2);
        }
        const baseC = capCentroid(start[0]);
        const bIdx = verts.length / 3;
        verts.push(...baseC);
        bladeX.push(S.xBlade0);
        cols.push(0.44, 0.45, 0.49);
        for (let k = 0; k < KK; k++) {
            const k2 = (k + 1) % KK;
            idx.push(start[0] + k2, bIdx, start[0] + k);
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
        // W5: die Stahl-Haut trägt die ganze Albedo (× Stoff-Farbe, einmal gebacken), der Haut-Stoff ist weiß.
        g.setAttribute("color", new THREE.Float32BufferAttribute(hautBacken(cols, bladeMat), 3));
        g.setIndex(idx);
        g.computeVertexNormals();
        const e = new THREE.Mesh(g, hautStoff(bladeMat));
        e.castShadow = e.receiveShadow = true;
        e.userData.bladeX = bladeX;
        e.userData.baseZ = verts.filter((_, i) => i % 3 === 2).slice(); // Basis-Z je Vertex (für Welle)
        return e;
    }

    // ════════════════════════════════════════════════════════════════════
    // AUSSTATTUNG — Knauf · Parier · Griff  (Profil je Tradition, gedreht um X)
    // ════════════════════════════════════════════════════════════════════
    function latheX(profile, seg, m) {
        // profile: [[r,xLocal]...] → LatheGeometry, dann Achse Y→X drehen
        const pts = profile.map((p) => new THREE.Vector2(Math.max(0.0001, p[0]), p[1]));
        const g = new THREE.LatheGeometry(pts, seg || 28);
        g.rotateZ(-Math.PI / 2);
        const e = new THREE.Mesh(g, m);
        e.castShadow = e.receiveShadow = true;
        return e;
    }
    function accentMat(acc) {
        return acc === "messing"
            ? M.brass
            : acc === "eisen"
              ? M.iron
              : acc === "bronze"
                ? M.bronze
                : acc === "schwarzstahl"
                  ? M.blacksteel
                  : M.steelRaw;
    }
    function wrapMat(wp) {
        return wp === "ito" ? M.cord : wp === "rau" ? M.cord : M.leather;
    }

    function buildPommel(P, S, T) {
        const g = new THREE.Group();
        const r = P.knaufR,
            x0 = S.xButt,
            m = accentMat(T.accent);
        let prof;
        if (T.pommel === "scheibe")
            prof = [
                [0, r * 0.5],
                [r * 1.05, r * 0.35],
                [r * 1.12, 0],
                [r * 1.05, -r * 0.35],
                [0, -r * 0.55],
            ]; // Rad/Scheibenknauf (Frank)
        else if (T.pommel === "kugel")
            prof = [
                [0, r * 0.7],
                [r * 0.7, r * 0.55],
                [r, 0],
                [r * 0.7, -r * 0.6],
                [0, -r * 0.8],
            ]; // Kugel (Pars)
        else if (T.pommel === "birne")
            prof = [
                [0, r * 0.9],
                [r * 0.5, r * 0.6],
                [r * 0.95, 0],
                [r * 0.7, -r * 0.7],
                [0, -r * 1.1],
            ]; // Birne/Scent-stopper
        else if (T.pommel === "fass")
            prof = [
                [0, r * 0.6],
                [r * 0.9, r * 0.5],
                [r * 1.0, -r * 0.1],
                [r * 0.9, -r * 0.6],
                [0, -r * 0.7],
            ]; // Fass (Brut)
        else if (T.pommel === "kashira")
            prof = [
                [0, r * 0.3],
                [r * 0.85, r * 0.2],
                [r * 0.9, -r * 0.4],
                [r * 0.6, -r * 0.7],
                [0, -r * 0.75],
            ]; // Kashira (Nihon)
        else
            prof = [
                [0, r * 0.5],
                [r, 0.0],
                [0, -r * 0.6],
            ];
        if (T.pommel === "keine") {
            return g;
        } // manche Traditionen: kein Knauf
        const e = latheX(prof, 30, m);
        e.position.x = x0 - r * 0.2;
        g.add(e);
        return g;
    }

    function buildGuard(P, S, T) {
        const g = new THREE.Group();
        const m = accentMat(T.accent);
        const x = S.xGuard + S.gThk * 0.5,
            half = P.parier;
        // METAGESETZ: effektives Gehilz (die Zeit deckelt, die Gattung kann die Tradition überstimmen)
        const eg = P.zeitGuard || (P.guardOverride !== undefined ? P.guardOverride : T.guard);
        if (eg === "heft") {
            // Heftschultern (Naue II, gestaltDerZeit): der gegossene Bogen umfasst die Klinge, kein Kreuz ragt über die Schneiden
            const sh = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 14), m);
            sh.scale.set(0.022, half, 0.009);
            sh.position.set(S.xGuard, 0, 0);
            sh.castShadow = true;
            g.add(sh);
            return g;
        }
        if (eg === "keine") {
            // keine Parierstange → Zwinge/Bolster verbindet Griff → Klinge (kein Spalt!)
            const fer = latheX(
                [
                    [0.0115, 0],
                    [0.0145, S.gThk * 0.32],
                    [0.0135, S.gThk * 0.72],
                    [0.01, S.gThk],
                ],
                22,
                m
            );
            fer.position.x = S.xGripEnd;
            fer.castShadow = true;
            g.add(fer);
            return g;
        }
        if (eg === "kreuz") {
            // Kreuz/Parierstange: Quillon-Richtung = Y, ragt über die Schneiden
            const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.0075, 0.0095, half * 2, 20), m);
            bar.position.set(x, 0, 0);
            bar.castShadow = true;
            g.add(bar);
            for (const s of [-1, 1]) {
                const knob = new THREE.Mesh(new THREE.SphereGeometry(0.012, 16, 12), m);
                knob.position.set(x, s * half, 0);
                knob.castShadow = true;
                g.add(knob);
            }
            g.add(B(x, 0, 0, S.gThk * 0.7, 0.013, 0.013, m));
        } else if (eg === "scheibe") {
            const d = new THREE.Mesh(new THREE.CylinderGeometry(half, half, 0.006, 40), m);
            d.rotation.z = Math.PI / 2;
            d.position.set(x, 0, 0);
            d.castShadow = true;
            g.add(d);
            const rim2 = new THREE.Mesh(new THREE.TorusGeometry(half, 0.006, 10, 40), m);
            rim2.rotation.y = Math.PI / 2;
            rim2.position.set(x, 0, 0);
            g.add(rim2);
            g.add(B(x, 0, 0, S.gThk * 0.6, 0.011, 0.011, m)); // Mittelblock schließt den Spalt
        } else if (eg === "langetten") {
            for (const s of [-1, 1]) g.add(B(x, s * half * 0.6, 0, S.gThk * 0.7, half * 0.55, 0.016, m));
            g.add(B(x, 0, 0, S.gThk * 0.7, 0.014, 0.02, m));
        } else if (eg === "glocke") {
            const cup = new THREE.Mesh(
                new THREE.SphereGeometry(half * 1.1, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.5),
                m
            );
            cup.rotation.z = -Math.PI / 2;
            cup.position.set(x + 0.02, 0, 0);
            cup.castShadow = true;
            g.add(cup);
            const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, half * 1.6, 16), m);
            bar.position.set(x, 0, 0);
            bar.castShadow = true;
            g.add(bar);
            g.add(B(x, 0, 0, S.gThk * 0.6, 0.011, 0.011, m));
        } else {
            g.add(B(x, 0, 0, S.gThk * 0.6, 0.012, 0.012, m));
        } // unbekannt → wenigstens Mittelblock (kein Spalt)
        return g;
    }

    function buildGrip(P, S, T) {
        const g = new THREE.Group();
        const x0 = S.xGrip0,
            x1 = S.xGripEnd,
            len = x1 - x0,
            rA = griffD(intentControl(P)) * 0.5,
            rB = griffD(intentControl(P)) * 0.5 * 0.85;
        // Holzkern (leicht ballig)
        const core = latheX(
            [
                [0.003, 0],
                [rA, len * 0.06],
                [rA * 1.04, len * 0.5],
                [rB, len * 0.94],
                [0.003, len],
            ],
            24,
            M.wood
        );
        core.position.x = x0;
        woodColors(core, len, 0.5, 0.62);
        g.add(core);
        // Wicklung (Leder/Ito) — schräge Ringe
        const turns = Math.max(4, Math.round(len / 0.022)),
            wm = wrapMat(T.wrap);
        for (let i = 0; i < turns; i++) {
            const xx = x0 + ((i + 0.5) / turns) * len,
                rr = rA * 1.04 * (1 - ((xx - x0) / len) * 0.12) + 0.0016;
            const ring = new THREE.Mesh(new THREE.TorusGeometry(rr, 0.0022, Math.max(4, Math.round(8 * _wickelDetail)), Math.max(8, Math.round(22 * _wickelDetail))), wm);
            ring.rotation.y = Math.PI / 2;
            ring.position.set(xx, 0, 0);
            ring.rotation.z = 0.18;
            ring.castShadow = true;
            g.add(ring);
        }
        return g;
    }

    // ════════════════════════════════════════════════════════════════════
    // SCHLAGKÖPFE — Kolben · Axt · Hammer · Keule (für modus='wucht')
    //   Schaft (langer Holzgriff) + montierter Kopf am +X-Ende. Masse → Integral.
    // ════════════════════════════════════════════════════════════════════
    // Holz: Maserung (Faser-Streifen entlang X) + Griff-Verschleiß (Handpolitur, dunkel wo gehalten)
    // DIE MASERUNG DES SCHAFTS liest die Art (baukasten-holz K1, STOFF_GESETZ `holzMaser` der Esche): der Streifen der Fladerung
    // längs im Takt ihrer Breite `fleder[0]`, das feine Korn im Takt zweier Jahrringe, die Stärke der Kontrast Früh- gegen Spätholz.
    // Bis K1 standen hier 36 und 150 je Meter und ± 20 % ohne Art.
    function holzHaut(ang, x, gf) {
        const H = STOFF_GESETZ.holzMaser("esche");
        const streak =
            hnoise(Math.cos(ang) * 2.4, Math.sin(ang) * 2.4, x / H.fleder[0]) * 0.5 + hnoise(1.7, 0.3, x / (2 * H.ring)) * 0.28;
        const lite = 1 + streak * H.kontrast;
        // W5: die Holz-Haut ist die MODULATION um die Stoff-Farbe (Maserung ±20 %, Politur) — die Albedo trägt der Stoff
        // (M.wood, FARB-GESETZ), gebacken in `woodColors`. Bis W5 stand hier ein eigenes Braun (0,4/0,285/0,16), das das
        // Labor noch einmal mit der Holz-Farbe multiplizierte (0,10) und die Welt roh trug (0,30).
        let r = lite,
            g = lite,
            b = lite;
        if (gf > 0) {
            r *= 1 - 0.3 * gf;
            g *= 1 - 0.35 * gf;
            b *= 1 - 0.42 * gf;
        } // Handschweiß/Politur
        return [Math.max(0, r), Math.max(0, g), Math.max(0, b)];
    }
    function woodColors(mesh, len, gC, gW) {
        const p = mesh.geometry.attributes.position,
            cols = [];
        let xmin = 1e9,
            xmax = -1e9;
        for (let i = 0; i < p.count; i++) {
            const x = p.getX(i);
            if (x < xmin) xmin = x;
            if (x > xmax) xmax = x;
        }
        const L = xmax - xmin || 1;
        for (let i = 0; i < p.count; i++) {
            const x = p.getX(i),
                y = p.getY(i),
                z = p.getZ(i),
                ang = Math.atan2(z, y),
                af = (x - xmin) / L;
            const gf = gW > 0 ? Math.max(0, 1 - Math.abs(af - gC) / gW) : 0,
                c = holzHaut(ang, x, gf);
            cols.push(c[0], c[1], c[2]);
        }
        // W5: Haut × Stoff-Farbe in den Vertex, der geteilte Haut-Stoff ist weiß (Labor = Welt).
        mesh.geometry.setAttribute("color", new THREE.Float32BufferAttribute(hautBacken(cols, mesh.material), 3));
        mesh.material = hautStoff(mesh.material);
        return mesh;
    }
    function buildHaft(P, S) {
        const g = new THREE.Group();
        const len = S.xGripEnd - S.xGrip0,
            r = P.schaftR;
        const core = latheX(
            [
                [r * 0.86, 0],
                [r, len * 0.5],
                [r * 0.95, len],
            ],
            22,
            M.wood
        );
        core.position.x = S.xGrip0;
        woodColors(core, len, 0.24, 0.42);
        g.add(core);
        for (let i = 0; i < 5; i++) {
            const xx = S.xGrip0 + 0.02 + i * 0.028;
            const ring = new THREE.Mesh(new THREE.TorusGeometry(r * 0.99, 0.0022, 8, 20), M.leather);
            ring.rotation.y = Math.PI / 2;
            ring.position.set(xx, 0, 0);
            g.add(ring);
        }
        return g;
    }

    // — Kegel/Dorn entlang ±Z, Basis im Sockel eingebettet (Rücken-Dorn / Beak) —
    // — Lathe um die Z-Achse (Profil [r,zLocal]); Basis bei zBase, Richtung dir(±Z) —
    function latheZ(profile, seg, m, dir, xPos, zBase) {
        const e = new THREE.Mesh(
            new THREE.LatheGeometry(
                profile.map((p) => new THREE.Vector2(p[0], p[1])),
                seg || 22
            ),
            m
        );
        e.rotation.x = ((dir < 0 ? -1 : 1) * Math.PI) / 2;
        e.position.set(xPos || 0, 0, zBase || 0);
        e.castShadow = e.receiveShadow = true;
        return e;
    }
    // — Ogivaler Dorn/Beak entlang ±Z, Basis im Sockel —
    function spikeZ(baseR, len, dir, xPos, zBase, m) {
        const N = 10,
            prof = [[0, 0]];
        for (let k = 0; k <= N; k++) {
            const u = k / N;
            prof.push([baseR * Math.pow(Math.cos((u * Math.PI) / 2), 0.62) + 0.0004, u * len]);
        }
        return latheZ(prof, 16, m, dir, xPos, zBase);
    }

    // ════════════════════════════════════════════════════════════════════
    //  GESCHMIEDETES BLATT — eine konforme Fläche, EINE Quelle (Geometrie UND Masse).
    //   bitField(f,g): f=0 Auge … 1 Schneide, g über die Breite. Gewölbte Wange am Auge,
    //   konvexe Bauchung, gerundete Zehe/Ferse, scharfer Grat (t→0) mit Winkel β.
    // ════════════════════════════════════════════════════════════════════
    function bitField(f, g, P, sR) {
        const beta = (P.beta * Math.PI) / 180,
            reach = P.reach,
            rootR = sR * 0.86,
            rootLen = P.kopfLen * 0.72;
        const droop = (reach - rootR) * 0.16,
            cheek =
                Math.max(0, sR * 0.95 - (reach - rootR) * Math.tan(beta / 2)) *
                (P.cheekMul !== undefined ? P.cheekMul : 1);
        const eHalf = P.edgeLen * 0.5,
            rHalf = rootLen * 0.4,
            u = (g - 0.5) * 2;
        const xe = u * eHalf * (1 - 0.12 * Math.pow(Math.abs(u), 3)),
            ze = reach - droop * u * u,
            x = u * rHalf + (xe - u * rHalf) * f,
            z = rootR + (ze - rootR) * f;
        const dome = 1 - 0.32 * u * u,
            taperG = 1 - 0.7 * Math.pow(Math.max(0, (Math.abs(u) - 0.82) / 0.18), 1.7);
        return {
            xo: x,
            z,
            t: Math.max(0, (Math.tan(beta / 2) * (ze - z) + cheek * dome * Math.pow(1 - f, 1.6)) * taperG),
        };
    }
    function forgeBit(xMid, beard, P, sR, m) {
        const NF = 16,
            NG = 26,
            top = [],
            bot = [],
            V = [],
            idx = [],
            cols = [];
        let c = 0;
        // W5: der Werkstoff-Ton färbt NUR die Wange (die Haut-Patina, `tint` = die lineare Stoff-Farbe); die geschliffene
        // Fase und das Anlass-Band sind blanker Stahl — bis W5 färbte das Labor den Keil zweimal (in der Haut UND als
        // Material-Farbe darüber: der Schwarzstahl-Keil 0,015, seine Schneide 0,12). Der Haut-Stoff ist weiß.
        const tint = m && m.color ? [m.color.r, m.color.g, m.color.b] : [0.5, 0.51, 0.54];
        for (let i = 0; i <= NF; i++) {
            const rt = [],
                rb = [];
            for (let j = 0; j <= NG; j++) {
                const F = bitField(i / NF, j / NG, P, sR);
                const ep = j / NG,
                    n = hnoise(i * 1.7, j * 2.3, 3.0);
                const fz = ep < 0.62 ? 0.0011 * hnoise(i * 0.8 + 0.4, j * 1.1, 11) * (1 - ep / 0.62) : 0; // Schmiede-Planieren (Hammer-Dibbel) auf der Wange
                const col = stahlHaut(ep, false, n, tint);
                rt.push(c);
                V.push(xMid + beard + F.xo, F.t + fz, F.z);
                c++;
                cols.push(col[0], col[1], col[2]);
                rb.push(c);
                V.push(xMid + beard + F.xo, -(F.t + fz), F.z);
                c++;
                cols.push(col[0], col[1], col[2]);
            }
            top.push(rt);
            bot.push(rb);
        }
        const q = (a, b, cc, d) => idx.push(a, b, cc, a, cc, d);
        for (let i = 0; i < NF; i++)
            for (let j = 0; j < NG; j++) {
                q(top[i][j], top[i][j + 1], top[i + 1][j + 1], top[i + 1][j]);
                q(bot[i][j], bot[i + 1][j], bot[i + 1][j + 1], bot[i][j + 1]);
            }
        for (let i = 0; i < NF; i++) {
            q(top[i][0], top[i + 1][0], bot[i + 1][0], bot[i][0]);
            q(top[i][NG], bot[i][NG], bot[i + 1][NG], top[i + 1][NG]);
        }
        for (let j = 0; j < NG; j++) q(top[0][j], bot[0][j], bot[0][j + 1], top[0][j + 1]);
        const go = new THREE.BufferGeometry();
        go.setAttribute("position", new THREE.Float32BufferAttribute(V, 3));
        go.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3));
        go.setIndex(idx);
        go.computeVertexNormals();
        const e = new THREE.Mesh(go, hautStoff(m));
        e.castShadow = e.receiveShadow = true;
        return e;
    }
    // — Geschmiedeter Flansch: radiales Blatt mit Mittelrippe (Linse), gerundete Spitze —
    function leafFlange(fL, innerR, reach, thick, m) {
        const NR = 10,
            NX = 8,
            top = [],
            bot = [],
            V = [],
            idx = [];
        let c = 0;
        for (let i = 0; i <= NR; i++) {
            const fr = i / NR,
                r = innerR + (reach - innerR) * fr;
            const hw =
                    fL *
                    0.5 *
                    (1 - 0.82 * Math.pow(fr, 1.25)) *
                    (1 - 0.55 * Math.pow(Math.max(0, (fr - 0.72) / 0.28), 1.5)),
                th = thick * (1 - 0.45 * fr);
            const rt = [],
                rb = [];
            for (let j = 0; j <= NX; j++) {
                const xf = (j / NX - 0.5) * 2,
                    zz = th * Math.sqrt(Math.max(0, 1 - xf * xf));
                rt.push(c);
                V.push(xf * hw, r, zz);
                c++;
                rb.push(c);
                V.push(xf * hw, r, -zz);
                c++;
            }
            top.push(rt);
            bot.push(rb);
        }
        const q = (a, b, cc, d) => idx.push(a, b, cc, a, cc, d);
        for (let i = 0; i < NR; i++)
            for (let j = 0; j < NX; j++) {
                q(top[i][j], top[i][j + 1], top[i + 1][j + 1], top[i + 1][j]);
                q(bot[i][j], bot[i + 1][j], bot[i + 1][j + 1], bot[i][j + 1]);
            }
        for (let j = 0; j < NX; j++) q(top[0][j], bot[0][j], bot[0][j + 1], top[0][j + 1]); // Wurzelkappe
        for (let j = 0; j < NX; j++) q(top[NR][j], top[NR][j + 1], bot[NR][j + 1], bot[NR][j]); // Spitzenkappe
        const go = new THREE.BufferGeometry();
        go.setAttribute("position", new THREE.Float32BufferAttribute(V, 3));
        go.setIndex(idx);
        go.computeVertexNormals();
        const e = new THREE.Mesh(go, m);
        e.castShadow = e.receiveShadow = true;
        return e;
    }

    // — Bogen: Riser (rigide) + zwei biegende Wurfarme (Balken, getapert, Recurve-Tip) + gespannte Sehne —
    function buildBogen(P, m) {
        const G = new THREE.Group();
        const rl = P.riserLen || 0.13,
            ll = P.limbLen || 0.6,
            wB = P.wBase || 0.03,
            tB = P.tBase || 0.011,
            rec = P.recurve || 0;
        const arc = 0.1 + rec * 0.035,
            rh = rl / 2;
        const sm = (a, b, x) => {
            const u = Math.max(0, Math.min(1, (x - a) / (b - a)));
            return u * u * (3 - 2 * u);
        };
        const cX = (u) => arc * (1 - Math.cos(u * 1.35)) - rec * 0.16 * sm(0.58, 1.0, u); // Bogen nach +X, Recurve-Hook −X am Tip
        const dFrac = Math.max(0, Math.min(1, P.drawFrac || 0)); // 0 = Ruhe (Standhöhe) · 1 = Vollauszug
        const drawDist = dFrac * (P.draw || 0.6) * 0.82; // wie weit die Nocke nach −X gezogen ist
        const nockX = arc - drawDist; // Nockenpunkt auf der Mittellinie
        const flex = dFrac * (arc * 0.95 + drawDist * 0.55); // Wurfarm-Tip flext nach −X (Cantilever unter Sehnenzug)
        const cXdraw = (u) => cX(u) - flex * sm(0.14, 1.0, u) * sm(0.14, 1.0, u); // äußerer Arm biegt zurück, Wurzel bleibt
        // Riser
        const riser = cyl(tB * 1.7, tB * 1.45, rl * 1.04, M.wood, 16);
        riser.position.set(arc * 0.05, 0, 0);
        riser.castShadow = true;
        G.add(riser);
        // Wurfarme (oben +Y, unten −Y gespiegelt) — ein wasserdichter Loft je Arm
        const tips = [];
        for (const dir of [1, -1]) {
            const NU = 22,
                V = [],
                idx = [],
                ring = [],
                cols = [];
            let c = 0;
            for (let i = 0; i <= NU; i++) {
                const u = i / NU,
                    Y = dir * (rh + u * ll * (1 - dFrac * 0.05)),
                    X = cXdraw(u),
                    w = wB * (1 - 0.62 * u) + 0.004,
                    t = tB * (1 - 0.32 * u) + 0.0028;
                const corners = [
                        [-t / 2, -w / 2],
                        [t / 2, -w / 2],
                        [t / 2, w / 2],
                        [-t / 2, w / 2],
                    ],
                    r = [];
                const gy = hnoise(2.0, Y * 28, 1.0) * 0.5 + hnoise(0.5, Y * 105, 2.0) * 0.3,
                    lite = 1 + gy * 0.17; // Faser entlang des Arms
                for (const cc of corners) {
                    r.push(c);
                    V.push(X + cc[0], Y, cc[1]);
                    c++;
                    const back = cc[0] > 0 ? 1.06 : 0.96; // Rücken (Zug) heller als Bauch (Druck)
                    cols.push(lite * back, lite * back, lite * back); // W5: Modulation um die Stoff-Farbe (wie holzHaut)
                }
                ring.push(r);
                if (i === NU) tips.push([X, Y, 0]);
            }
            const q = (a, b, cc, d) => idx.push(a, b, cc, a, cc, d);
            for (let i = 0; i < NU; i++)
                for (let k = 0; k < 4; k++) {
                    const k2 = (k + 1) % 4;
                    q(ring[i][k], ring[i][k2], ring[i + 1][k2], ring[i + 1][k]);
                }
            q(ring[0][0], ring[0][3], ring[0][2], ring[0][1]);
            q(ring[NU][0], ring[NU][1], ring[NU][2], ring[NU][3]);
            const go = new THREE.BufferGeometry();
            go.setAttribute("position", new THREE.Float32BufferAttribute(V, 3));
            go.setAttribute("color", new THREE.Float32BufferAttribute(hautBacken(cols, m), 3));
            go.setIndex(idx);
            go.computeVertexNormals();
            const arm = new THREE.Mesh(go, hautStoff(m));
            arm.castShadow = true;
            G.add(arm);
        }
        // Sehne: bei Auszug ein V (Tip → Nocke → Tip), sonst gerade Tip → Tip. W5: die Sehne ist gedrehte Schnur (Leinen,
        // Sehnen-Faser — M.cord), kein Schwarzstahl-Draht (bis W5 trug sie Metall 0,92).
        const t1 = tips[0],
            t2 = tips[1],
            smat = M.cord;
        function strSeg(ax, ay, bx, by) {
            const len = Math.hypot(ax - bx, ay - by);
            const seg = cyl(0.0026, 0.0026, len, smat, 8);
            seg.position.set((ax + bx) / 2, (ay + by) / 2, 0);
            seg.rotation.z = -Math.atan2(ax - bx, ay - by);
            seg.castShadow = true;
            return seg;
        }
        if (dFrac > 0.02) {
            G.add(strSeg(t1[0], t1[1], nockX, 0));
            G.add(strSeg(nockX, 0, t2[0], t2[1]));
            G.userData.nock = [nockX, 0, 0];
        } else {
            G.add(strSeg(t1[0], t1[1], t2[0], t2[1]));
            G.userData.nock = [(t1[0] + t2[0]) / 2, 0, 0];
        }
        G.userData.drawDist = drawDist;
        G.userData.tips = tips;
        return G;
    }

    // — Meißel/Adze-Ende: flacher Keil mit horizontaler Schneide (für Spitzhacke −Z) —
    function chiselZ(hw, ht, len, dir, xPos, zBase, m) {
        const z1 = zBase + dir * len;
        const V = [
            xPos - hw,
            -ht,
            zBase,
            xPos + hw,
            -ht,
            zBase,
            xPos + hw,
            ht,
            zBase,
            xPos - hw,
            ht,
            zBase,
            xPos - hw,
            0,
            z1,
            xPos + hw,
            0,
            z1,
        ];
        const idx = [0, 1, 2, 0, 2, 3, 0, 4, 5, 0, 5, 1, 3, 2, 5, 3, 5, 4, 0, 3, 4, 1, 5, 2];
        const go = new THREE.BufferGeometry();
        go.setAttribute("position", new THREE.Float32BufferAttribute(V, 3));
        go.setIndex(idx);
        go.computeVertexNormals();
        return new THREE.Mesh(go, m);
    }
    // — Grabeblatt: Platte am Schaftende (+X), Breite Z, Länge X, Mulde in Y. Spaten flach+gerade, Schaufel breit+konkav. —
    function grabeBlatt(P, x0, m) {
        const bw = P.bladeW || 0.16,
            bl = P.bladeLen || 0.24,
            bt = P.bladeTh || 0.004,
            dishD = P.bladeConc !== undefined ? P.bladeConc : 0.02,
            curl = P.sideCurl || 0.01;
        const lift = P.liftAngle || 0.12,
            neckLen = P.neckLen || 0.052,
            sockBack = P.socketBack || 0.05;
        const sR = P.schaftR || 0.018,
            neckR = sR * 1.18,
            spineH = P.spineH || 0.011,
            edgeRound = P.edgeRound || 0.4;
        const G = new THREE.Group();
        // — Tülle: umfasst den Schaft (Schaft steckt drin), glatt in den Hals; Kraft Schaft→Blatt —
        G.add(
            latheX(
                [
                    [sR * 1.02, x0 - sockBack],
                    [sR * 1.5, x0 - sockBack * 0.3],
                    [sR * 1.42, x0 + neckLen * 0.3],
                    [neckR * 1.28, x0 + neckLen * 0.78],
                    [neckR * 1.22, x0 + neckLen + 0.016],
                ],
                26,
                m
            )
        ); // Tülle sleevt über den Hals
        // — Blatt: Hals verlässt die Tülle GERADE, biegt dann progressiv (kein Spalt); Schöpf-Kanal; Rückgrat; dünne Schneide —
        const xn = x0 + neckLen,
            drop = bl * Math.sin(lift),
            up = [Math.sin(lift * 0.6), Math.cos(lift * 0.6), 0];
        const NF = 22,
            NG = 24,
            front = [],
            back = [],
            V = [],
            idx = [];
        let c = 0,
            hw0 = neckR / (bw / 2);
        const smoo = (a, b, x) => {
            const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
            return t * t * (3 - 2 * t);
        };
        const wProf = (f) => {
            const flare = hw0 + (1 - hw0) * smoo(0, 0.46, f);
            const round = 1 - edgeRound * smoo(0.66, 1.0, f);
            return flare * round;
        };
        const ramp = (f) => smoo(0, 0.24, f),
            spineFrac = 0.4;
        for (let i = 0; i <= NF; i++) {
            const f = i / NF,
                cx = xn + bl * f,
                cy = -drop * f * f,
                w = (bw / 2) * wProf(f),
                rf = [],
                rb = []; // cy=−drop·f² → startet flach am Hals
            const tF = bt * (1 - 0.55 * smoo(0.8, 1.0, f)); // Schneide dünnt zur Spitze
            for (let j = 0; j <= NG; j++) {
                const g = (j / NG - 0.5) * 2;
                const yl = ramp(f) * (-dishD * (1 - g * g) + curl * g * g); // Schöpf-Kanal: Mitte tief, Seiten hoch
                const px = cx + up[0] * yl,
                    py = cy + up[1] * yl,
                    pz = g * w;
                rf.push(c);
                V.push(px, py, pz);
                c++;
                let sb = tF;
                if (f < spineFrac) sb += spineH * (1 - f / spineFrac) * Math.exp(-(g / 0.22) * (g / 0.22)); // Rückgrat (Rippe Hals→Blatt)
                rb.push(c);
                V.push(px - up[0] * sb, py - up[1] * sb, pz);
                c++;
            }
            front.push(rf);
            back.push(rb);
        }
        const q = (a, b, cc, d) => idx.push(a, b, cc, a, cc, d);
        for (let i = 0; i < NF; i++)
            for (let j = 0; j < NG; j++) {
                q(front[i][j], front[i][j + 1], front[i + 1][j + 1], front[i + 1][j]);
                q(back[i][j], back[i + 1][j], back[i + 1][j + 1], back[i][j + 1]);
            }
        for (let i = 0; i < NF; i++) {
            q(front[i][0], front[i + 1][0], back[i + 1][0], back[i][0]);
            q(front[i][NG], back[i][NG], back[i + 1][NG], front[i + 1][NG]);
        }
        for (let j = 0; j < NG; j++) {
            q(front[0][j], back[0][j], back[0][j + 1], front[0][j + 1]);
            q(front[NF][j], front[NF][j + 1], back[NF][j + 1], back[NF][j]);
        }
        const go = new THREE.BufferGeometry();
        go.setAttribute("position", new THREE.Float32BufferAttribute(V, 3));
        go.setIndex(idx);
        go.computeVertexNormals();
        const bl2 = new THREE.Mesh(go, m);
        bl2.castShadow = bl2.receiveShadow = true;
        G.add(bl2);
        return G;
    }
    function buildHead(P, S) {
        const g = new THREE.Group();
        const x0 = S.xHead0,
            L = P.kopfLen,
            sR = P.socketR,
            cx = x0 + L * 0.55,
            m = accentMat(P.kopfAccent || "schwarzstahl");
        const rootR = sR * 0.86;
        if (P.kopfTyp === "keule") {
            // Keule: Holz schwillt MONOTON zum runden Schlagende (Masse ans Ende)
            const prof = [];
            const NC = 24,
                headR = sR * 1.48,
                neckR = Math.max(P.schaftR * 0.96, sR * 0.5);
            for (let k = 0; k <= NC; k++) {
                const u = k / NC;
                let r;
                if (u < 0.8) {
                    r = neckR + (headR - neckR) * Math.pow(u / 0.8, 0.62);
                } // monotones Anschwellen vom Hals
                else {
                    const v = (u - 0.8) / 0.2;
                    r = neckR * 0.15 + (headR - neckR * 0.15) * Math.sqrt(Math.max(0, 1 - v * v));
                } // halbkugelige Kuppe → rundes Ende
                prof.push([Math.max(0.0006, r), u * L]);
            }
            const club = latheX(prof, 28, M.wood);
            club.position.x = x0;
            club.castShadow = true;
            g.add(club);
            for (let k = 0; k < 3; k++) {
                const u = 0.32 + k * 0.17,
                    xx = x0 + L * u,
                    rr = neckR + (headR - neckR) * Math.pow(u / 0.8, 0.62); // Zwingen auf dem Anschwellen
                const band = new THREE.Mesh(new THREE.TorusGeometry(rr * 1.012 + 0.001, 0.0045, 8, 24), M.iron);
                band.rotation.y = Math.PI / 2;
                band.position.set(xx, 0, 0);
                g.add(band);
            }
            return g;
        }
        // — Stahl-Sockel (Auge/Nabe), Rotationskörper um den Schaft → umschließt ihn (Vorschlaghammer baut eigene Trommel) —
        if (P.kopfTyp !== "keule" && P.kopfTyp !== "grabeblatt") {
            const plug = cyl(P.schaftR * 1.0, P.schaftR * 1.0, L * 1.02, M.wood, 16);
            plug.rotation.z = Math.PI / 2;
            plug.position.x = x0 + L * 0.5;
            plug.castShadow = true;
            g.add(plug);
        } // Schaft durch das Auge
        if (P.kopfTyp !== "grabeblatt") {
            const rB = P.schaftR * 1.04,
                sp = [[rB, 0]];
            const NS = 14; // geschlossener Ring-Körper mit Bohrung (grabeblatt nutzt Tülle)
            for (let k = 0; k <= NS; k++) {
                const u = k / NS;
                sp.push([Math.max(P.schaftR * 1.12, sR * (0.82 + 0.18 * Math.sin(Math.PI * u))), u * L]);
            }
            sp.push([rB, L], [rB, 0]);
            const socket = latheX(sp, 30, m);
            socket.position.x = x0;
            socket.castShadow = true;
            g.add(socket);
        }
        if (P.kopfTyp === "axt" || P.kopfTyp === "maul") {
            g.add(forgeBit(cx, L * 0.1, P, sR, m)); // geschmiedetes Blatt nach +Z
            const pts = [];
            for (let j = 0; j <= 10; j++) {
                const F = bitField(1, j / 10, P, sR);
                pts.push(new THREE.Vector3(cx + L * 0.1 + F.xo, 0, F.z));
            } // konvexe Glanz-Schneide
            g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 14, 0.0013, 6), M.steel));
            if (P.backSpike)
                g.add(spikeZ(sR * 0.52, P.reach * 0.8, -1, cx, -rootR * 0.6, m)); // ogivaler Rücken-Dorn (Waffe)
            else
                g.add(
                    latheZ(
                        [
                            [0, 0],
                            [sR * 0.5, 0],
                            [sR * 0.74, L * 0.05],
                            [sR * 0.74, L * 0.13],
                            [sR * 0.5, L * 0.16],
                            [0, L * 0.16],
                        ],
                        18,
                        m,
                        -1,
                        x0 + L * 0.46,
                        -rootR * 0.5
                    )
                ); // geschlossener Treib-Nacken (Werkzeug)
        } else if (P.kopfTyp === "hammer") {
            const R = sR * 0.92,
                fl = P.reach * 0.55;
            g.add(
                latheZ(
                    [
                        [0, 0],
                        [R * 0.5, 0],
                        [R, fl * 0.14],
                        [R, fl * 0.8],
                        [R * 0.84, fl * 0.95],
                        [R * 0.5, fl],
                        [0, fl],
                    ],
                    22,
                    m,
                    1,
                    cx,
                    rootR * 0.5
                )
            ); // angefaste, geschlossene Bahn +Z
            if (P.beak)
                g.add(spikeZ(sR * 0.5, P.reach * 1.1, -1, cx, -rootR * 0.6, m)); // ogivaler Beak (Waffe)
            else
                g.add(
                    latheZ(
                        [
                            [0, 0],
                            [R * 0.82, 0],
                            [R * 0.82, fl * 0.6],
                            [R * 0.55, fl * 0.78],
                            [0, fl * 0.78],
                        ],
                        20,
                        m,
                        -1,
                        cx,
                        -rootR * 0.5
                    )
                ); // geschlossene Treib-Bahn (Werkzeug)
        } else if (P.kopfTyp === "sledge") {
            // Vorschlaghammer: langer klobiger Querkopf (Z), zwei Bahnen ±Z, Schaft mittig durch
            const R = sR * 1.35,
                H = L * 0.82; // lang & massig: ~2.4× so lang wie breit
            for (const dir of [1, -1])
                g.add(
                    latheZ(
                        [
                            [0, 0],
                            [R * 0.6, 0],
                            [R, H * 0.1],
                            [R, H * 0.86],
                            [R * 0.9, H * 0.96],
                            [R * 0.55, H],
                            [0, H],
                        ],
                        16,
                        m,
                        dir,
                        cx,
                        0
                    )
                ); // wenig Fase → blockig, 16-seitig
        } else if (P.kopfTyp === "kolben") {
            // Streitkolben: Blatt-Flansche mit Rippe, im Sockel verwurzelt
            const n = P.flangeN || 6,
                fL = P.flangeLen || L * 0.7;
            for (let i = 0; i < n; i++) {
                const a = (i / n) * Math.PI * 2;
                const fl = leafFlange(fL, rootR * 0.9, P.reach, 0.01, m);
                fl.position.x = cx;
                const grp = new THREE.Group();
                grp.add(fl);
                grp.rotation.x = a;
                g.add(grp);
            }
            const knob = new THREE.Mesh(new THREE.SphereGeometry(sR * 0.55, 16, 12), m);
            knob.position.set(x0 + L + sR * 0.2, 0, 0);
            knob.castShadow = true;
            g.add(knob);
        } else if (P.kopfTyp === "pick") {
            // Spitzhacke: langer ogivaler Dorn (+Z) + flacher Meißel (−Z)
            const pl = P.pickLen || 0.16;
            g.add(spikeZ(sR * 0.55, pl, 1, cx, rootR * 0.4, m)); // Dorn — Energie auf einen Punkt
            g.add(chiselZ(sR * 0.9, sR * 0.3, P.reach * 1.3 + 0.045, -1, cx, -rootR * 0.4, m)); // Meißel/Adze-Ende
        } else if (P.kopfTyp === "flegel" && P.seil) {
            // Flegel: an der Kappe hängt das Seil der Gattung (Kette + Stachelkugel) in seiner Ruhe-Lage — der Leser bewegt es
            var sa = seilAnker(P, S);
            g.add(bauSeil(P.seil, sa.anker, sa.unten, m));
        } else if (P.kopfTyp === "grabeblatt") {
            // Spaten/Schaufel: Tülle+Hals+Blatt als verbundenes Stück
            g.add(grabeBlatt(P, x0, m));
            if (P.tread) {
                const xn = x0 + (P.neckLen || 0.052),
                    ft = 0.14,
                    w = (P.bladeW / 2) * 0.55;
                const cx = xn + P.bladeLen * ft,
                    cy = -(P.bladeLen * Math.sin(P.liftAngle || 0.1)) * ft * ft;
                const bar = B(cx, cy + 0.01, 0, 0.012, 0.004, w, m);
                g.add(bar);
            } // Trittstufe auf der Schulter (Spaten)
        }
        return g;
    }

    // ════════════════════════════════════════════════════════════════════
    // 2 · DAS RÜCKGRAT — Stationen aus den Parametern (eine Quelle)
    // ════════════════════════════════════════════════════════════════════
    function stations(P) {
        if (P.modus === "bogen")
            return { bogen: true, L: (P.riserLen || 0.13) + 2 * (P.limbLen || 0.6), xButt: 0, xTip: 0 };
        const impact = P.modus === "wucht",
            xButt = 0,
            xGrip0 = 0;
        if (impact) {
            const gripLen = P.schaft,
                xGripEnd = gripLen,
                xHead0 = xGripEnd,
                xTip = xHead0 + P.kopfLen;
            return {
                impact,
                xButt,
                xGrip0,
                xGripEnd,
                xHead0,
                xTip,
                xBlade0: xHead0,
                xPoint: xTip,
                L: xTip - xButt,
                gThk: 0,
                pivot: xButt + Math.min(0.16, gripLen * 0.22),
                impactX: xHead0 + P.kopfLen * 0.6,
            };
        } else {
            const gThk = 0.022,
                xGripEnd = P.griff,
                xGuard = xGripEnd,
                xBlade0 = xGuard + gThk,
                xPoint = xBlade0 + P.klinge;
            return {
                impact,
                xButt,
                xGrip0,
                xGripEnd,
                xGuard,
                gThk,
                xBlade0,
                xPoint,
                xTip: xPoint,
                L: xPoint - xButt,
                pivot: xGuard - Math.min(0.05, P.griff * 0.28),
                impactX: xBlade0 + 0.7 * P.klinge,
            };
        }
    }

    // ════════════════════════════════════════════════════════════════════
    // 1 · DIE LEHREN — alles INTEGRIERT aus der Geometrie (GEMESSEN/BEWEIS)
    //   M, Schwerpunkt, Trägheit um die Hand, Stoßmittelpunkt (Stoßzentrum),
    //   effektive Schlagmasse, Hohlkehlen-Gewinn (Iy/A), Grundfrequenz (flach).
    // ════════════════════════════════════════════════════════════════════
    // — Schneidenwinkel β der Klinge (Primär-Schliff, äußeres Drittel) aus dem Schnittgesetz —
    function bladeBeta(P) {
        const fam = P.fam,
            flat = P.flat || 0.45,
            ht = (P.th0 * (1 - (1 - P.thTip) * 0.2)) / 2,
            hw = (P.w0 * (1 - (1 - P.wTip) * 0.2)) / 2;
        const e1 = 0.55,
            e2 = 0.95,
            H1 = halfH(fam, e1 * hw, hw, ht, flat),
            H2 = halfH(fam, e2 * hw, hw, ht, flat);
        const slope = Math.abs((H2 - H1) / ((e2 - e1) * hw));
        return (2 * Math.atan(slope) * 180) / Math.PI;
    }

    // — LAWFUL KOPF-MODELL (Masse, deckungsgleich zur Geometrie): Sockel-Hülse (Ring ums Schaftloch) + eingewurzelte Teile —
    function headModel(P, S) {
        const rhoM = metallRho(P);
        const x0 = S.xHead0,
            L = P.kopfLen,
            sR = P.socketR,
            cx = x0 + L * 0.55;
        const parts = [];
        const topo = {
            guard: false,
            spike: false,
            flange: false,
            poll: false,
            symface: false,
            blunt: false,
            edge: false,
        };
        function socketR(u) {
            return Math.max(P.schaftR * 1.1, sR * (0.82 + 0.18 * Math.sin(Math.PI * u)));
        }
        const rHole = P.schaftR * 1.02;
        let mS = 0,
            mSx = 0;
        const NS = 60,
            steelSocket = P.kopfTyp !== "keule";
        if (steelSocket)
            for (let i = 0; i < NS; i++) {
                const u = (i + 0.5) / NS,
                    r = socketR(u),
                    x = x0 + u * L,
                    dm = rhoM * Math.PI * Math.max(0, r * r - rHole * rHole) * (L / NS);
                mS += dm;
                mSx += dm * x;
            }
        if (P.kopfTyp === "axt" || P.kopfTyp === "maul") {
            topo.edge = true;
            let vol = 0;
            const NF = 12,
                NG = 20;
            for (let i = 0; i < NF; i++)
                for (let j = 0; j < NG; j++) {
                    const a = bitField(i / NF, j / NG, P, sR),
                        b = bitField((i + 1) / NF, j / NG, P, sR),
                        cc = bitField(i / NF, (j + 1) / NG, P, sR),
                        dd = bitField((i + 1) / NF, (j + 1) / NG, P, sR);
                    const cellA = Math.abs((b.xo - a.xo) * (cc.z - a.z) - (b.z - a.z) * (cc.xo - a.xo));
                    vol += cellA * 2 * ((a.t + b.t + cc.t + dd.t) / 4);
                }
            const mW = rhoM * vol;
            parts.push({ x: cx, m: mW, Iself: mW * P.reach * P.reach * 0.12 });
            if (P.backSpike) {
                topo.spike = true;
                parts.push({
                    x: cx,
                    m: rhoM * (1 / 3) * Math.PI * Math.pow(sR * 0.55, 2) * P.reach * 0.85,
                    Iself: 0,
                });
            } else {
                topo.poll = true;
                parts.push({ x: x0 - L * 0.05, m: rhoM * Math.PI * Math.pow(sR * 0.72, 2) * L * 0.3, Iself: 0 });
            }
        } else if (P.kopfTyp === "hammer") {
            topo.blunt = true;
            parts.push({ x: cx, m: rhoM * Math.PI * Math.pow(sR * 0.9, 2) * P.reach * 0.55, Iself: 0 });
            if (P.beak) {
                topo.spike = true;
                parts.push({
                    x: cx,
                    m: rhoM * (1 / 3) * Math.PI * Math.pow(sR * 0.5, 2) * P.reach * 1.15,
                    Iself: 0,
                });
            } else topo.poll = true;
        } else if (P.kopfTyp === "sledge") {
            topo.blunt = true;
            topo.symface = true;
            parts.push({ x: cx, m: rhoM * Math.PI * Math.pow(sR, 2) * L * 0.12 * 2, Iself: 0 });
        } else if (P.kopfTyp === "kolben") {
            topo.flange = true;
            topo.blunt = true;
            const n = P.flangeN || 6,
                plate = (P.flangeLen || L * 0.7) * Math.max(0, P.reach - sR * 0.8) * 0.006,
                mFl = rhoM * plate * n;
            parts.push({ x: cx, m: mFl, Iself: mFl * P.reach * P.reach * 0.2 });
            parts.push({ x: x0 + L + 0.01, m: rhoM * (4 / 3) * Math.PI * Math.pow(sR * 0.5, 3), Iself: 0 });
        } else if (P.kopfTyp === "pick") {
            const pl = P.pickLen || 0.16;
            topo.blunt = true;
            const mD = rhoM * (1 / 3) * Math.PI * Math.pow(sR * 0.55, 2) * pl,
                mC2 = rhoM * (sR * 0.9 * 2) * (sR * 0.3 * 2) * (P.reach * 1.3 + 0.045) * 0.5;
            parts.push({ x: cx, m: mD, Iself: mD * pl * pl * 0.1 });
            parts.push({ x: cx, m: mC2, Iself: 0 });
            if ((P.beta || 40) >= 40) topo.poll = true;
            else topo.spike = true; // stumpfer Stein-Dorn = Werkzeug-Punkt
        } else if (P.kopfTyp === "flegel" && P.seil) {
            // der Flegel im Schwung: das Seil streckt sich längs des Schafts (die Fliehkraft), die Kette und die Kugel an ihrem Ende
            topo.blunt = true;
            topo.spike = true;
            var sm = seilMasse(seilGesetz(P, S)),
                xs = S.xTip;
            parts.push({ x: xs + (P.seil.glieder * P.seil.gliedM) / 2, m: sm.glied * P.seil.glieder, Iself: 0 });
            parts.push({ x: xs + sm.laenge, m: sm.kopf, Iself: sm.kopf * P.seil.kopfR * P.seil.kopfR * 0.4 });
        } else if (P.kopfTyp === "grabeblatt") {
            topo.blunt = true;
            topo.poll = true; // Grabblatt = Werkzeug
            const mB = rhoM * (P.bladeW || 0.13) * (P.bladeLen || 0.24) * (P.bladeTh || 0.0035);
            parts.push({
                x: cx + (P.bladeLen || 0.24) * 0.4,
                m: mB,
                Iself: mB * Math.pow(P.bladeLen || 0.24, 2) * 0.08,
            });
        } else {
            topo.blunt = true;
            let mC = 0,
                mCx = 0;
            const NC = 50;
            const prof = (u) => sR * (0.62 + 0.95 * Math.sin(Math.PI * Math.min(1, u * 1.05)));
            for (let i = 0; i < NC; i++) {
                const u = (i + 0.5) / NC,
                    r = prof(u),
                    x = x0 + u * L,
                    dm = RHO.holz * Math.PI * r * r * (L / NC);
                mC += dm;
                mCx += dm * x;
            }
            parts.push({ x: mCx / mC, m: mC, Iself: mC * sR * sR * 0.4 });
        }
        return {
            parts,
            socket: { m: mS, x: mS > 0 ? mSx / mS : cx },
            betaDeg: P.kopfTyp === "axt" || P.kopfTyp === "maul" ? P.beta : null,
            topo,
        };
    }

    function measure(P) {
        const rhoM = metallRho(P);
        const S = stations(P);
        const strips = [];
        let topo = {
                guard: false,
                spike: false,
                flange: false,
                poll: false,
                symface: false,
                blunt: false,
                edge: false,
            },
            betaDeg = null;
        if (!S.impact) {
            if (P.knaufR > 0) {
                const rk = P.knaufR,
                    mK = MAT.bronze.rho * (4 / 3) * Math.PI * rk * rk * rk * (P.knaufFill || 0.72);
                strips.push({ x: S.xButt - rk * 0.25, m: mK, Iself: 0.4 * mK * rk * rk });
            }
            const NG = 90,
                dg = P.griff / NG,
                a = Math.PI * 0.013 * 0.013;
            for (let i = 0; i < NG; i++) {
                const x = (i + 0.5) * dg;
                strips.push({ x, m: RHO.griff * a * dg });
            }
            const eg =
                P.guardOverride !== undefined
                    ? P.guardOverride
                    : typeof currentTrad !== "undefined" && currentTrad
                      ? currentTrad.guard
                      : "kreuz";
            if (eg !== "keine" && P.parier > 0) {
                const mG = rhoM * (P.parier * 2 * 0.01 * 0.016);
                strips.push({ x: S.xGuard + S.gThk * 0.5, m: mG, Iself: (mG * (P.parier * 2) * (P.parier * 2)) / 12 });
                topo.guard = true;
            }
            topo.edge = true;
        } else {
            const NG = 90,
                dg = S.xGripEnd / NG,
                a = Math.PI * P.schaftR * P.schaftR;
            for (let i = 0; i < NG; i++) {
                const x = (i + 0.5) * dg;
                strips.push({ x, m: RHO.holz * a * dg });
            }
        }
        let sumA = 0,
            sumIy = 0,
            sumIz = 0;
        const NB = 200;
        if (!S.impact) {
            const db = P.klinge / NB;
            for (let i = 0; i < NB; i++) {
                const t = (i + 0.5) / NB,
                    sec = sectionMoments(sectionAt(t, P)),
                    x = S.xBlade0 + (i + 0.5) * db;
                strips.push({ x, m: rhoM * sec.A * db });
                sumA += sec.A;
                sumIy += sec.Iy;
                sumIz += sec.Iz;
            }
            betaDeg = bladeBeta(P);
        }
        if (S.impact) {
            const H = headModel(P, S);
            if (H.socket.m > 0)
                strips.push({ x: H.socket.x, m: H.socket.m, Iself: H.socket.m * P.socketR * P.socketR * 0.5 });
            for (const pt of H.parts) strips.push(pt);
            betaDeg = H.betaDeg;
            topo = H.topo;
        }
        let M = 0,
            Mx = 0;
        for (const s of strips) {
            M += s.m;
            Mx += s.m * s.x;
        }
        const xcm = Mx / M;
        let I = 0;
        for (const s of strips) {
            I += s.m * (s.x - S.pivot) * (s.x - S.pivot) + (s.Iself || 0);
        }
        const d = xcm - S.pivot,
            xcop = Math.abs(d) > 1e-5 ? S.pivot + I / (M * d) : S.xTip;
        const PoB = (xcm - S.xButt) / S.L,
            Inorm = I / (M * S.L * S.L);
        const mEff = I / Math.pow(S.impactX - S.pivot, 2);
        const presence = (S.impact ? P.kopfLen : P.klinge) / S.L;
        let idx = 1.0,
            f1 = 0,
            distal = S.impact ? 1 : P.thTip;
        if (!S.impact && sumA > 0) {
            const ref = { ...P, fuller: 0, fam: "linse", single: false };
            let rA = 0,
                rIy = 0;
            for (let i = 0; i < 50; i++) {
                const t = (i + 0.5) / 50,
                    sec = sectionMoments(sectionAt(t, ref));
                rA += sec.A;
                rIy += sec.Iy;
            }
            idx = sumIy / sumA / (rIy / rA);
            const E = 210e9,
                meanIz = sumIz / NB,
                meanA = sumA / NB,
                mu = rhoM * meanA;
            f1 = (((4.73 * 4.73) / (2 * Math.PI)) * Math.sqrt((E * meanIz) / mu)) / (P.klinge * P.klinge);
        }
        const gripLen = S.impact ? S.xGripEnd : P.griff,
            gripSpan = gripLen / 0.105;
        const ws = (P.task && P.task.werkstoff) || P.werkstoff || "stahl";
        const edgeWinkel = betaDeg != null ? edgeBeta(ws, kantenLast(P)) : null; // ECHTE Schneidenfase (σ_y/K_IC-Boden), ≠ Sektions-Taper
        const gD = griffD(intentControl(P)),
            griffDmm = gD * 1000,
            greifPct = greifkraft(gD) * 100; // ANTHROPOS-Greifer-Kontakt
        const ham = betaDeg != null ? hamonGesetz(P) : null; // differenzielle Härtung (geschärfte Klingen)
        return {
            S,
            M,
            xcm,
            xcop,
            PoB,
            Inorm,
            xcopL: (xcop - S.xButt) / S.L,
            mEffFrac: mEff / M,
            presence,
            distal,
            idx,
            gripSpan,
            f1,
            betaDeg,
            edgeWinkel,
            griffDmm,
            greifPct,
            ham,
            topo,
        };
    }

    // — Bänder je Absicht (geerdet an Messwerten der Archetypen) —
    const BANDS = {
        PoB: { hieb: [0.26, 0.42], stich: [0.12, 0.28], schlag: [0.55, 0.86], spalten: [0.6, 0.9], nutz: [0.2, 0.55] },
        Inorm: {
            hieb: [0.05, 0.12],
            stich: [0.03, 0.08],
            schlag: [0.12, 0.55],
            spalten: [0.2, 0.6],
            nutz: [0.04, 0.2],
        },
        CoP: { hieb: [0.62, 0.86], stich: [0.55, 1.15], schlag: [0.66, 1.14], spalten: [0.66, 1.16], nutz: [0.5, 1.2] },
        mEff: { hieb: [0.12, 0.3], stich: [0.06, 0.18], schlag: [0.25, 0.9], spalten: [0.4, 0.95], nutz: [0.08, 0.4] },
        distal: { hieb: [0.2, 0.62], stich: [0.2, 0.6], schlag: [0, 2], spalten: [0, 2], nutz: [0.2, 0.66] },
        pres: {
            hieb: [0.7, 0.86],
            stich: [0.78, 0.9],
            schlag: [0.13, 0.46],
            spalten: [0.13, 0.46],
            nutz: [0.55, 0.92],
        },
        idx: { hieb: [1.1, 2.2], stich: [0.8, 2.4], schlag: [0.7, 2.6], spalten: [0.7, 2.6], nutz: [0.6, 2.4] },
        grip: { hieb: [1.3, 2.7], stich: [1.0, 2.1], schlag: [2.5, 11], spalten: [3.5, 11], nutz: [0.7, 2.2] },
        beta: { hieb: [16, 26], stich: [18, 30], schlag: [0, 90], spalten: [36, 56], nutz: [16, 26] },
        grD: { hieb: [26, 38], stich: [23, 32], schlag: [30, 40], spalten: [30, 40], nutz: [24, 36] },
        grK: { hieb: [86, 100], stich: [80, 100], schlag: [92, 100], spalten: [92, 100], nutz: [84, 100] },
        hHRC: { hieb: [55, 63], stich: [55, 63], schlag: [54, 62], spalten: [52, 60], nutz: [54, 62] },
        hZone: { hieb: [22, 50], stich: [18, 42], schlag: [30, 52], spalten: [30, 55], nutz: [20, 48] },
    };
    function bandFor(key, intent) {
        return BANDS[key][intent] || BANDS[key].hieb;
    }
    const LEHREN = [
        {
            id: "PoB",
            lab: "Balance-Punkt",
            unit: "·L",
            key: "PoB",
            na: () => false,
            fn: (m) => m.PoB,
            hint: "Schwerpunkt ab Knauf ÷ Länge. Vorn = Energie/Wucht. An der Hand = Kontrolle/agil. Der Knauf ist das Gegengewicht.",
        },
        {
            id: "Inorm",
            lab: "Trägheit (Handlichkeit)",
            unit: "",
            key: "Inorm",
            na: () => false,
            fn: (m) => m.Inorm,
            hint: "I um die Hand ÷ (M·L²), dimensionslos. Klein = schnell anschwingen/stoppen. Groß = träge, aber wuchtig.",
        },
        {
            id: "CoP",
            lab: "Stoßmittelpunkt",
            unit: "·L",
            key: "CoP",
            na: () => false,
            fn: (m) => m.xcopL,
            hint: "Stoßzentrum (konjugierter Punkt). Treffer hier → kein Schlag in die Hand. Soll im Treffbereich liegen.",
        },
        {
            id: "mEff",
            lab: "Schlagmasse",
            unit: "·M",
            key: "mEff",
            na: () => false,
            fn: (m) => m.mEffFrac,
            hint: "Effektive Masse am Treffpunkt ÷ Gesamtmasse. Höher = härterer Schlag. Wucht-Waffen leben davon.",
        },
        {
            id: "distal",
            lab: "Distale Verjüngung ⚖",
            unit: "",
            key: "distal",
            na: (m) => m.S.impact,
            fn: (m) => m.distal,
            hint: "Spitzen-Dicke ÷ Basis-Dicke. MUSS <1 — sonst ein Barren (Attrappe!). Das ist die Anti-Attrappe-Lehre.",
        },
        {
            id: "pres",
            lab: "Klingen-Präsenz",
            unit: "",
            key: "pres",
            na: () => false,
            fn: (m) => m.presence,
            hint: "Arbeitsteil (Klinge bzw. Kopf) ÷ Gesamtlänge. Lang = mehr Schneide. Kurz = mehr Hebel/Griff.",
        },
        {
            id: "idx",
            lab: "Hohlkehlen-Wirkung",
            unit: "×",
            key: "idx",
            na: (m) => m.S.impact,
            fn: (m) => m.idx,
            hint: "Schnitt-Steifigkeit/Masse ÷ Voll-Linse. Hohlkehle = I-Träger: leichter bei erhaltener Schnitt-Steife (>1 = Gewinn).",
        },
        {
            id: "grip",
            lab: "Griff-Spanne",
            unit: "Hände",
            key: "grip",
            na: () => false,
            fn: (m) => m.gripSpan,
            hint: "Grifflänge ÷ Handbreite (~10,5 cm). ~1 = einhändig · ~1,5 = Anderthalbhänder · >2 = beidhändig.",
        },
        {
            id: "beta",
            lab: "Schneidenfase β",
            unit: "°",
            key: "beta",
            na: (m) => m.edgeWinkel == null,
            fn: (m) => m.edgeWinkel,
            hint: "ECHTE Schneidenfase aus der plastischen Grenze (σ_y rollt) + Splitter-Grenze (K_IC) — getrennt vom Sektions-Taper. Schwert akut ~20°, Spaltkeil stumpf ~45°. Aus dem Material, nicht der Silhouette.",
        },
        {
            id: "grD",
            lab: "Griffdurchmesser ✋",
            unit: "mm",
            key: "grD",
            na: (m) => (m.S.impact ? false : false),
            fn: (m) => m.griffDmm,
            hint: "ANTHROPOS: aus dem Kontakt Hand×Werkzeug. Optimum ~33 mm (Sehnen-Kraft-Längen). Wucht will dick, Finesse schlank (Handgelenk-Beweglichkeit).",
        },
        {
            id: "grK",
            lab: "Greifkraft ✋",
            unit: "%",
            key: "grK",
            na: () => false,
            fn: (m) => m.greifPct,
            hint: "Erreichbare Greifkraft bei diesem Durchmesser (umgedrehte Parabel). Der Rapier opfert sie für Spitzenkontrolle — genau der reale Tausch.",
        },
        {
            id: "hHRC",
            lab: "Schneiden-Härte HRC",
            unit: "",
            key: "hHRC",
            na: (m) => !(m.ham && m.ham.visible),
            fn: (m) => (m.ham ? m.ham.edgeHRC : 0),
            hint: "Differenzielle Härtung: harte Schneide (Martensit ~HRC60) hält die Fase, zäher Rücken (Perlit ~HRC40) fängt den Schock. Durchgehärtet splittert, durchweich rollt — nur das Gefälle erfüllt BEIDE Grenzen. Bronze (kein Kohlenstoff) kann es nicht.",
        },
        {
            id: "hZone",
            lab: "Gehärtete Zone (Hamon)",
            unit: "%",
            key: "hZone",
            na: (m) => !(m.ham && m.ham.visible),
            fn: (m) => (m.ham ? m.ham.h * 100 : 0),
            hint: "Höhe der gehärteten Zone (Yakiba) als Anteil der Klingenbreite — die Grenze ist der Hamon, der Ort wo σ_y dem K_IC weicht. Fällt aus Last und Werkstoff, nicht aus dem Pinsel.",
        },
    ];
    function evalLehren(P) {
        const m = measure(P),
            intent = P.intent;
        return LEHREN.map((L) => {
            const na = L.na(m);
            if (na) return { L, v: 0, st: "na", band: [0, 1] };
            const v = L.fn(m),
                band = bandFor(L.key, intent),
                [lo, hi] = band,
                bw = hi - lo;
            let st = "pass";
            if (L.id === "distal") {
                st = v <= 0.62 ? "pass" : v <= 0.78 ? "warn" : "fail";
            } // Attrappe-Sonderregel
            else if (v < lo - bw * 0.2 || v > hi + bw * 0.2) st = "fail";
            else if (v < lo || v > hi) st = "warn";
            return { L, v, st, band };
        });
    }
    // — BEFUND: Schneidenregime + Ökonomie + Hand-Topologie → Waffe/Werkzeug (gemessen, unabhängig von der Absicht) —
    function befund(P, m) {
        let w = 0;
        const t = m.topo,
            b = m.betaDeg,
            imp = m.S.impact;
        const reg = [];
        if (t.edge && b != null) {
            if (b > 45) {
                w -= 0.55;
                reg.push("Keil/Spalten β" + b.toFixed(0) + "°");
            } else if (b < 33) {
                w += 0.1;
                reg.push("schneidend β" + b.toFixed(0) + "°");
            } else {
                w -= 0.05;
                reg.push("robust β" + b.toFixed(0) + "°");
            }
        } else if (t.blunt) {
            reg.push("stumpf/Fläche");
        }
        if (m.Inorm < 0.3 && m.mEffFrac < 0.55) {
            w += 0.15;
            reg.push("erholend");
        } else if (m.Inorm > 0.5 && m.mEffFrac > 0.82) {
            w -= 0.15;
            reg.push("reine Wucht");
        }
        if (t.guard) {
            w += 0.55;
            reg.push("Handschutz");
        }
        if (t.spike || t.flange) {
            w += 0.5;
            reg.push(t.spike ? "Dorn/Beak" : "Flansche");
        }
        if (t.poll || t.symface) {
            w -= 0.5;
            reg.push(t.symface ? "Doppelbahn" : "Treib-Nacken");
        }
        if (!imp && m.S.L > 0.7) {
            w += 0.2;
            reg.push("Kampfreichweite");
        }
        if (!imp && !t.guard && m.S.L < 0.5) {
            w -= 0.35;
            reg.push("führungslos & kurz");
        }
        if (imp && m.S.L < 0.55) w -= 0.25;
        if (!imp && m.S.L < 0.4) w -= 0.15;
        return { w, v: w > 0.22 ? "KRIEGSWAFFE" : w < -0.22 ? "WERKZEUG" : "HYBRID", reg };
    }

    // — Regler (analog, mit Gesetz) —
    const PARAMS_BLADE = [
        {
            id: "klinge",
            lab: "Klingenlänge",
            min: 0.18,
            max: 1.25,
            step: 0.005,
            grp: "KLINGE",
            law: "Spitze = Parier + Länge · setzt Präsenz & Hebel",
        },
        {
            id: "w0",
            lab: "Klingenbreite (Basis)",
            min: 0.014,
            max: 0.06,
            step: 0.001,
            grp: "KLINGE",
            law: "halbe Breite hw = w0/2 → Schnittfläche",
        },
        {
            id: "wTip",
            lab: "Profil-Verjüngung",
            min: 0.1,
            max: 1.0,
            step: 0.01,
            grp: "KLINGE",
            law: "Spitzenbreite ÷ Basis → Spitzen-Geometrie",
        },
        {
            id: "th0",
            lab: "Rücken-Dicke (Basis)",
            min: 0.003,
            max: 0.011,
            step: 0.0002,
            grp: "KLINGE",
            law: "halbe Dicke ht = th0/2 → Steifigkeit",
        },
        {
            id: "thTip",
            lab: "Distale Verjüngung ⚖",
            min: 0.15,
            max: 0.95,
            step: 0.01,
            grp: "KLINGE",
            law: "Spitzen-Dicke ÷ Basis · <1 = echte Klinge (Anti-Attrappe)",
        },
        {
            id: "fuller",
            lab: "Hohlkehle (Tiefe)",
            min: 0,
            max: 0.8,
            step: 0.01,
            grp: "SCHLIFF",
            law: "Rinne im Steg → I-Träger: leichter, Schnitt-Steife bleibt",
        },
        {
            id: "fullerW",
            lab: "Hohlkehle (Breite)",
            min: 0.2,
            max: 0.85,
            step: 0.01,
            grp: "SCHLIFF",
            law: "Stegbreite ÷ Klingenbreite",
        },
        {
            id: "kruemmung",
            lab: "Krümmung (Sori)",
            min: -0.5,
            max: 0.2,
            step: 0.005,
            grp: "SCHLIFF",
            law: "Mittellinie biegt → Säbel/Shamshir-Bogen; negativ gegen die Schneide → die hohle Sichel",
        },
        {
            id: "griff",
            lab: "Grifflänge",
            min: 0.08,
            max: 0.46,
            step: 0.005,
            grp: "GRIFF & KNAUF",
            law: "÷ Handbreite → ein-/anderthalb-/beidhändig",
        },
        {
            id: "knaufR",
            lab: "Knauf-Radius",
            min: 0.01,
            max: 0.04,
            step: 0.001,
            grp: "GRIFF & KNAUF",
            law: "Gegengewicht: zieht den Balance-Punkt zur Hand",
        },
        {
            id: "parier",
            lab: "Parier-Breite",
            min: 0.04,
            max: 0.34,
            step: 0.005,
            grp: "GRIFF & KNAUF",
            law: "halbe Spannweite der Parierstange",
        },
    ];
    const PARAMS_IMPACT = [
        {
            id: "schaft",
            lab: "Schaftlänge",
            min: 0.25,
            max: 1.4,
            step: 0.01,
            grp: "SCHAFT",
            law: "Hebel: lang = Wucht & Reichweite, träger Schwung",
        },
        {
            id: "schaftR",
            lab: "Schaft-Radius",
            min: 0.01,
            max: 0.026,
            step: 0.001,
            grp: "SCHAFT",
            law: "Holzschaft-Querschnitt → Schaftmasse",
        },
        {
            id: "kopfLen",
            lab: "Auge-Länge",
            min: 0.06,
            max: 0.3,
            step: 0.005,
            grp: "KOPF",
            law: "Längs-Ausdehnung des Sockels (Auge)",
        },
        {
            id: "socketR",
            lab: "Auge-Radius (Nabe)",
            min: 0.014,
            max: 0.045,
            step: 0.001,
            grp: "KOPF",
            law: "Wange ums Schaftloch · Masse ∝ (R²−Loch²) · umschließt den Schaft",
        },
        {
            id: "beta",
            lab: "Schneidenwinkel β",
            min: 18,
            max: 70,
            step: 1,
            grp: "SCHNEIDE (Axt/Maul)",
            law: "Keilwinkel: spitz=schneiden, stumpf=spalten · formt Keil UND Masse UND Befund",
        },
        {
            id: "reach",
            lab: "Reichweite",
            min: 0.04,
            max: 0.16,
            step: 0.002,
            grp: "SCHNEIDE (Axt/Maul)",
            law: "radiale Reichweite der Schneide/Bahn/Dorn ab Schaftachse",
        },
        {
            id: "edgeLen",
            lab: "Schneidenlänge",
            min: 0.05,
            max: 0.18,
            step: 0.005,
            grp: "SCHNEIDE (Axt/Maul)",
            law: "Länge der Schneide entlang Schaft (Bart)",
        },
    ];

    // ════════════════════════════════════════════════════════════════════
    // DAS SEIL-GESETZ (physik.K4) — die GANGART jedes Seils der Schmiede; gerechnet wird es vom EINEN weichen Löser des
    //   Körper-Kerns (koerper-core `xpbdSchritt`, XPBD: Seil, Tuch und Weiches — Labor und Welt rufen DIESELBE Funktion,
    //   Gebot 4). Das Seil ist eine Kette von Punkt-Massen, Verlet-integriert, jedes Glied eine starre Abstands-Bedingung
    //   (α 0: XPBD fällt auf die Relaxation von Jakobsen 2001, „Advanced Character Physics", GDC); die Korrektur teilt sich
    //   nach den inversen Massen — der schwere Kopf zieht die leichte Kette gerade, die Länge hält. Punkt 0 ist der Anker
    //   am Gerät und folgt der Hand (im Teil-Schritt linear geführt); Schwere und die Bewegung des Leibs treiben, die
    //   Dämpfung (Luft + Reibung der Glieder) nimmt die Energie. Steht der Anker und steht die Kette, RUHT das Seil: kein
    //   Schritt, keine Kosten, bis der Anker sich regt. Welche Gattung welches Seil trägt, sagt ihr Eintrag `seil` in der
    //   Gattungs-Tafel; die Vorlage baut die Glieder in der Ruhe-Lage (`seilRuhe`), der Leser bewegt sie nach dem Zustand
    //   (`seilZustand` · `seilSchritt`).
    // ════════════════════════════════════════════════════════════════════
    // DIE SCHWERE DER HEIMAT liest der Planet (E5, planet-core `PLANET_ERDE.g`, 9,81 m/s²; GRS80 nach Somigliana am Anker der Heimat
    // 9,8112): KERN-PFLICHT, ohne planet-core bricht der Ruf beim Namen (cores.manifest.json `liest`) — bis E5 hielt der Kern die Zahl selbst
    function schwereErde() {
        var P = root.__planetCore;
        if (!P || !P.PLANET_ERDE) throw new Error("schmiede-core: der Planet fehlt (planet-core.js `PLANET_ERDE.g`) — die Schwere der Heimat");
        return P.PLANET_ERDE.g;
    }
    var SEIL_GESETZ = Object.freeze({
        schrittS: 1 / 240, // der Teil-Schritt (wie das Gerät)
        iter: 12, // Relaxations-Runden je Teil-Schritt
        daempfungS: 1.1, // 1/s — v ← v · e^(−d·h): die Amplitude halbiert sich in ~0,6 s
        get schwere() {
            return schwereErde();
        },
        ruheM: 2e-4, // m je Teil-Schritt: darunter steht ein Punkt (und der Anker)
        ruheSchritte: 48, // so viele stille Teil-Schritte in Folge → das Seil ruht
        maxSchritte: 16, // je Aufruf höchstens (nach einer Pause springt der Anker, die Kette schießt nicht)
    });
    // Die Masse und die Längen eines Seils aus seinem Gesetz (Meter, kg): n Glieder der Teilung gliedM, der Kopf am Ende (Mitte kopfR
    // unter dem letzten Glied), beide aus dem Werkstoff des Geräts (`rho`, die Stoff-Zeile über `metallRho` — eine Kern-Zahl zieht
    // Stoß und Schwung): das Glied ein ovaler Ring (Umfang ≈ 2,5 π · rr, Draht π · gliedR²), der Kopf eine Vollkugel (sein
    // Stachel-Saum zählt nicht). Ohne Werkstoff kein Seil (laut).
    function _gliedRadius(seil) {
        return (seil.gliedM + 4 * seil.gliedR) / 3; // die Innenlänge 2·(1,5·rr − gliedR) übergreift die Teilung um 2·gliedR
    }
    function seilMasse(seil) {
        if (!(seil.rho > 0)) throw new Error("seilMasse: das Seil trägt keinen Werkstoff (rho)");
        return {
            glied: seil.rho * 2.5 * Math.PI * _gliedRadius(seil) * Math.PI * seil.gliedR * seil.gliedR,
            kopf: seil.rho * (4 / 3) * Math.PI * Math.pow(seil.kopfR, 3),
            laenge: seil.glieder * seil.gliedM + seil.kopfR,
        };
    }
    // DAS SEIL EINES GERÄTS (die EINE Zusammenstellung): der Eintrag seiner Gattung (`P.seil`), der Anker und die Ruhe-Richtung an
    // der Vorlage (`seilAnker`) und der Werkstoff (`metallRho`) — das Buch (`fx.seil`), die Masse (`headModel`) und das Labor lesen sie.
    function seilGesetz(P, S) {
        var sa = seilAnker(P, S);
        return Object.assign({}, P.seil, { anker: sa.anker, unten: sa.unten, rho: metallRho(P) });
    }
    // Die RUHE-LAGE: die Punkte (Anker, Glied-Enden, Kopf-Mitte) längs `unten` vom Anker — flach [x,y,z,…]. Vorlage und Leser
    // lesen dieselbe Lage (die Glieder sind in ihr gebacken).
    function seilRuhe(seil, anker, unten, skala) {
        var s = skala || 1,
            n = seil.glieder,
            out = [];
        for (var i = 0; i <= n + 1; i++) {
            var d = (i <= n ? i * seil.gliedM : n * seil.gliedM + seil.kopfR) * s;
            out.push(anker[0] + unten[0] * d, anker[1] + unten[1] * d, anker[2] + unten[2] * d);
        }
        return out;
    }
    // DER ZUSTAND: die Punkte in der Ruhe-Lage längs `unten` (im Raum des Lesers, Skala `skala` je Meter), alle in Ruhe — eine
    // KETTE des EINEN weichen Lösers (koerper-core `xpbdKette`: Seil, Tuch und Weiches rechnet derselbe XPBD-Schritt, Gebot 4).
    // Der Anker trägt keine Masse (er folgt der Hand), die Glieder und der Kopf ihre Masse aus dem Werkstoff (`seilMasse`).
    function _weich() {
        var K = typeof globalThis !== "undefined" ? globalThis.__koerperCore : null;
        if (!K || typeof K.xpbdSchritt !== "function") throw new Error("Kern-Pflicht: koerper xpbdSchritt (das Seil rechnet der EINE weiche Löser)");
        return K;
    }
    function seilZustand(seil, anker, unten, skala) {
        var s = skala || 1,
            ms = seilMasse(seil),
            n = seil.glieder,
            G = SEIL_GESETZ,
            rest = [],
            w = [0];
        for (var i = 0; i < n; i++) rest.push(seil.gliedM * s);
        rest.push(seil.kopfR * s);
        for (var j = 1; j <= n; j++) w.push(1 / ms.glied);
        w.push(1 / ms.kopf);
        var z = _weich().xpbdKette(seilRuhe(seil, anker, unten, s), rest, w, {
            schrittS: G.schrittS,
            iter: G.iter,
            daempfungS: G.daempfungS,
            maxSchritte: G.maxSchritte,
            ruheM: G.ruheM * s,
            ruheSchritte: G.ruheSchritte,
        });
        z.N = n + 2;
        z.skala = s;
        return z;
    }
    // DER SCHRITT um dt (s): der Anker steht danach bei `anker`, die Schwere `g` ([x,y,z] je Meter des Lesers, ohne Angabe
    // −9,81 längs y × Skala) — der Schritt des EINEN Lösers (koerper-core `xpbdSchritt`: Verlet, jedes Glied eine starre
    // Abstands-Bedingung, die Länge danach hart). Antwort: true, wenn das Seil rechnete; false, wenn es ruhte.
    function seilSchritt(z, anker, dt, g) {
        z.ziel[0] = anker[0];
        z.ziel[1] = anker[1];
        z.ziel[2] = anker[2];
        return _weich().xpbdSchritt(z, dt, g || [0, -SEIL_GESETZ.schwere * z.skala, 0]);
    }
    // DIE POSE DER TEILE (der Leser kopiert nur Matrizen — Labor und Welt legen die Kette gleich): je Teil (Glied 0 … n−1, Kopf n)
    // seine Welt-Matrix, spaltenweise (16 Zahlen je Teil, das Matrix4-Format von three) in `out`. Die Teile sind in der Ruhe-Lage
    // gebacken (`seilRuhe`, längs `unten` im Raum des Geräts); jedes dreht mit der Hand `qh` ([x, y, z, w], die Welt-Drehung des
    // Geräts), dann im Rahmen der Hand die Ruhe-Richtung auf die Richtung seines Glieds, starr in der Skala des Zustands: Glied i
    // von Punkt i nach i+1 (Mitte), der Kopf an seiner Mitte (Punkt n+1) längs des letzten Glieds.
    function _qMul(a, b) {
        return [
            a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
            a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
            a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
            a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
        ];
    }
    function _qDreh(q, v) {
        var x = v[0], y = v[1], z = v[2], qx = q[0], qy = q[1], qz = q[2], qw = q[3];
        var tx = 2 * (qy * z - qz * y), ty = 2 * (qz * x - qx * z), tz = 2 * (qx * y - qy * x);
        return [x + qw * tx + qy * tz - qz * ty, y + qw * ty + qz * tx - qx * tz, z + qw * tz + qx * ty - qy * tx];
    }
    // die kürzeste Drehung von u nach v (Einheits-Vektoren; three `setFromUnitVectors`)
    function _qVon(u, v) {
        var r = u[0] * v[0] + u[1] * v[1] + u[2] * v[2] + 1, q;
        if (r < 1e-8) q = Math.abs(u[0]) > Math.abs(u[2]) ? [-u[1], u[0], 0, 0] : [0, -u[2], u[1], 0];
        else q = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0], r];
        var l = Math.hypot(q[0], q[1], q[2], q[3]);
        return [q[0] / l, q[1] / l, q[2] / l, q[3] / l];
    }
    function seilPosen(z, seil, qh, out) {
        var n = seil.glieder,
            s = z.skala,
            p = z.p,
            o = out || new Float64Array(16 * (n + 1)),
            ul = Math.hypot(seil.unten[0], seil.unten[1], seil.unten[2]),
            u = [seil.unten[0] / ul, seil.unten[1] / ul, seil.unten[2] / ul],
            ql = Math.hypot(qh[0], qh[1], qh[2], qh[3]); // die Hand der Welt ist geschert: ihre Drehung kommt ungenormt
        qh = [qh[0] / ql, qh[1] / ql, qh[2] / ql, qh[3] / ql];
        var qi = [-qh[0], -qh[1], -qh[2], qh[3]];
        for (var i = 0; i <= n; i++) {
            var a = 3 * i,
                b = a + 3,
                dx = p[b] - p[a],
                dy = p[b + 1] - p[a + 1],
                dz = p[b + 2] - p[a + 2],
                dl = Math.hypot(dx, dy, dz) || 1e-9,
                d = _qDreh(qi, [dx / dl, dy / dl, dz / dl]),
                q = _qMul(qh, _qVon(u, d)),
                rm = (i < n ? (i + 0.5) * seil.gliedM : n * seil.gliedM + seil.kopfR) * s, // die Ruhe-Mitte längs unten
                m = i < n ? [(p[a] + p[b]) / 2, (p[a + 1] + p[b + 1]) / 2, (p[a + 2] + p[b + 2]) / 2] : [p[b], p[b + 1], p[b + 2]],
                c = _qDreh(q, [(seil.anker[0] * s + u[0] * rm), (seil.anker[1] * s + u[1] * rm), (seil.anker[2] * s + u[2] * rm)]),
                x = q[0], y = q[1], w = q[3], zz = q[2],
                k = 16 * i;
            // die Rotation (three `compose`) × Skala, die Verschiebung: Mitte − q · (Skala · Ruhe-Mitte)
            o[k] = (1 - 2 * (y * y + zz * zz)) * s;
            o[k + 1] = 2 * (x * y + zz * w) * s;
            o[k + 2] = 2 * (x * zz - y * w) * s;
            o[k + 3] = 0;
            o[k + 4] = 2 * (x * y - zz * w) * s;
            o[k + 5] = (1 - 2 * (x * x + zz * zz)) * s;
            o[k + 6] = 2 * (y * zz + x * w) * s;
            o[k + 7] = 0;
            o[k + 8] = 2 * (x * zz + y * w) * s;
            o[k + 9] = 2 * (y * zz - x * w) * s;
            o[k + 10] = (1 - 2 * (x * x + y * y)) * s;
            o[k + 11] = 0;
            o[k + 12] = m[0] - c[0];
            o[k + 13] = m[1] - c[1];
            o[k + 14] = m[2] - c[2];
            o[k + 15] = 1;
        }
        return o;
    }
    // Die GESTALT des Seils in der Ruhe-Lage (die Vorlage, im Raum des Geräts): je Glied ein ovaler Ring (abwechselnd um 90°
    // gedreht, ineinander greifend), der Kopf eine Stachelkugel — jedes Teil ein eigenes Mesh mit `userData.__seil` = seine
    // Nummer (Glieder 0 … n−1, der Kopf n): die Brücke reicht sie als `seil`, der Leser bewegt jedes Teil nach dem Zustand.
    function bauSeil(seil, anker, unten, m) {
        var g = new THREE.Group(),
            R = seilRuhe(seil, anker, unten, 1),
            n = seil.glieder,
            tube = seil.gliedR,
            rr = _gliedRadius(seil);
        var u = new THREE.Vector3(unten[0], unten[1], unten[2]).normalize(),
            qa = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), u);
        for (var i = 0; i < n; i++) {
            var geo = new THREE.TorusGeometry(rr, tube, 6, 14);
            geo.scale(1, 1.5, 1); // oval längs y
            geo.rotateX(Math.PI / 2); // → längs z, Ring-Ebene xz
            if (i % 2) geo.rotateZ(Math.PI / 2); // jedes zweite Glied quer: Ring-Ebene yz
            geo.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(qa));
            geo.translate((R[3 * i] + R[3 * i + 3]) / 2, (R[3 * i + 1] + R[3 * i + 4]) / 2, (R[3 * i + 2] + R[3 * i + 5]) / 2);
            var gl = new THREE.Mesh(geo, m);
            gl.castShadow = gl.receiveShadow = true;
            gl.userData.__seil = i;
            g.add(gl);
        }
        // der Kopf: eine Ikosaeder-Kugel, die 12 Ecken-Richtungen treiben Stacheln (EIN Mesh)
        var kg = new THREE.IcosahedronGeometry(seil.kopfR, 3),
            ico = new THREE.IcosahedronGeometry(1, 0).attributes.position,
            dirs = [],
            pa = kg.attributes.position,
            v = new THREE.Vector3(),
            cs = Math.cos(0.3),
            stachel = seil.stachelM || 0;
        for (var k = 0; k < ico.count; k++) {
            var dv = new THREE.Vector3(ico.getX(k), ico.getY(k), ico.getZ(k)).normalize();
            if (!dirs.some((x) => x.distanceToSquared(dv) < 1e-6)) dirs.push(dv);
        }
        for (var e = 0; e < pa.count; e++) {
            v.set(pa.getX(e), pa.getY(e), pa.getZ(e));
            var dn = v.clone().normalize(),
                best = -1;
            for (var c = 0; c < dirs.length; c++) best = Math.max(best, dn.dot(dirs[c]));
            var hub = best > cs ? Math.pow((best - cs) / (1 - cs), 1.6) * stachel : 0;
            v.copy(dn).multiplyScalar(seil.kopfR + hub);
            pa.setXYZ(e, v.x, v.y, v.z);
        }
        kg.computeVertexNormals();
        kg.translate(R[3 * (n + 1)], R[3 * (n + 1) + 1], R[3 * (n + 1) + 2]);
        var kopf = new THREE.Mesh(kg, m);
        kopf.castShadow = kopf.receiveShadow = true;
        kopf.userData.__seil = n;
        g.add(kopf);
        return g;
    }
    // Der Anker und die Ruhe-Richtung eines Seils an der Vorlage seiner Gattung: am Ende des Schafts (die Spitze des
    // Sockels, `stations(P).xTip`), die Ruhe längs +z — die Wucht-Vorlage legt ihren Kopf +z nach unten (die Faust des Wirts).
    function seilAnker(P, S) {
        return { anker: [S.xTip, 0, 0], unten: [0, 0, 1] };
    }

    const GATTUNGEN = {
        Langschwert: {
            modus: "klinge",
            task: { art: "klinge", stich: 0.5, zug: 0.0, ziel: "fleisch", laenge: 0.95 },
            griff: 0.24,
            knaufR: 0.021,
            parier: 0.11,
        }, // ausgewogen hauen+stechen
        Säbel: {
            modus: "klinge",
            task: { art: "klinge", stich: 0.22, zug: 0.85, ziel: "fleisch", laenge: 0.83 },
            griff: 0.15,
            knaufR: 0.019,
            parier: 0.09,
        }, // Zug-Schnitt → gebogen, einschneidig
        Degen: {
            modus: "klinge",
            task: { art: "klinge", stich: 0.95, zug: 0.0, ziel: "maille", laenge: 1.06 },
            griff: 0.16,
            knaufR: 0.024,
            parier: 0.1,
        }, // reines Stechen → schmal, steif, Raute
        Großschwert: {
            modus: "klinge",
            task: { art: "klinge", stich: 0.4, zug: 0.0, ziel: "fleisch", laenge: 1.16 },
            griff: 0.42,
            knaufR: 0.024,
            parier: 0.2,
        }, // lang, breit, hauen
        Dolch: {
            modus: "klinge",
            task: { art: "klinge", stich: 0.72, zug: 0.0, ziel: "fleisch", laenge: 0.24 },
            griff: 0.11,
            knaufR: 0.016,
            parier: 0.06,
        }, // kurz, stechen+schneiden
        Messer: {
            modus: "klinge",
            task: { art: "klinge", stich: 0.18, zug: 0.3, ziel: "holz", laenge: 0.2 },
            griff: 0.12,
            knaufR: 0.01,
            parier: 0.02,
            guardOverride: "keine",
            tool: true,
        }, // Nutzschnitt → dünn, einschneidig
        Langbogen: { modus: "bogen", task: { art: "bogen", auszug: 0.95, zugkraft: 1.05, material: "eibe" } }, // langer Auszug, Eibe, gerade
        Kriegsbogen: { modus: "bogen", task: { art: "bogen", auszug: 0.9, zugkraft: 1.55, material: "eibe" } }, // schwerer Kriegs-Langbogen
        Reiterbogen: { modus: "bogen", task: { art: "bogen", auszug: 0.45, zugkraft: 0.75, material: "horn_sehne" } }, // kurz, Recurve, Komposit
        Recurvebogen: { modus: "bogen", task: { art: "bogen", auszug: 0.7, zugkraft: 0.95, material: "holz" } }, // mittel, Recurve
        Streitkolben: {
            modus: "wucht",
            intent: "schlag",
            schaft: 0.58,
            schaftR: 0.016,
            kopfTyp: "kolben",
            kopfLen: 0.12,
            socketR: 0.022,
            reach: 0.052,
            flangeN: 6,
            flangeLen: 0.085,
            backSpike: false,
            beak: false,
            beta: 30,
            edgeLen: 0.1,
        },
        Kriegsaxt: {
            modus: "wucht",
            intent: "schlag",
            kopfTyp: "axt",
            task: { art: "keil", ziel: "fleisch", quer: 0.92, last: 0.4, hart: 0.15 },
            backSpike: true,
            beak: false,
        }, // Fleisch quer trennen → scharf, schlank, schnell
        Kriegshammer: {
            modus: "wucht",
            intent: "schlag",
            schaft: 0.68,
            schaftR: 0.017,
            kopfTyp: "hammer",
            kopfLen: 0.1,
            socketR: 0.024,
            reach: 0.058,
            beak: true,
            backSpike: false,
            beta: 30,
            edgeLen: 0.1,
        },
        Keule: {
            modus: "wucht",
            intent: "schlag",
            schaft: 0.42,
            schaftR: 0.02,
            kopfTyp: "keule",
            kopfLen: 0.26,
            socketR: 0.046,
            beta: 30,
            reach: 0.06,
            edgeLen: 0.1,
            backSpike: false,
            beak: false,
        },
        // physik.K4 (additiv): der Kriegsflegel — Stiel mit eiserner Kappe, daran die Kette (das Seil der Schmiede, `SEIL_GESETZ`)
        // und die Stachelkugel. Die Wucht liegt im Kopf am Ende des Seils; die Gestalt der Kette folgt dem Löser, nie einer Pose.
        Flegel: {
            modus: "wucht",
            intent: "schlag",
            schaft: 0.5,
            schaftR: 0.017,
            kopfTyp: "flegel",
            kopfLen: 0.045,
            socketR: 0.021,
            reach: 0.0,
            beta: 30,
            edgeLen: 0.1,
            backSpike: false,
            beak: false,
            seil: { art: "kette", glieder: 7, gliedM: 0.042, gliedR: 0.0042, kopfR: 0.034, stachelM: 0.022 },
        },
        Fällaxt: {
            modus: "wucht",
            intent: "schlag",
            kopfTyp: "axt",
            task: { art: "keil", ziel: "holz", quer: 0.82, last: 0.55 },
            backSpike: false,
            beak: false,
            tool: true,
        }, // Holz quer fällen (hauen, nicht spalten) → schlank, eindringend, Schneide ~27°
        Spaltmaul: {
            modus: "wucht",
            intent: "spalten",
            kopfTyp: "maul",
            task: { art: "keil", ziel: "holz", quer: 0.12, last: 0.9 },
            backSpike: false,
            beak: false,
            tool: true,
        }, // Holz längs spalten → klobig, schwer, stumpf
        Vorschlaghammer: {
            modus: "wucht",
            intent: "schlag",
            schaft: 0.82,
            schaftR: 0.027,
            kopfTyp: "sledge",
            kopfLen: 0.16,
            socketR: 0.04,
            reach: 0.0,
            beta: 30,
            edgeLen: 0.1,
            backSpike: false,
            beak: false,
            tool: true,
        },
        Beil: {
            modus: "wucht",
            intent: "spalten",
            kopfTyp: "axt",
            task: { art: "keil", ziel: "holz", quer: 0.78, last: 0.2, klein: true },
            backSpike: false,
            beak: false,
            tool: true,
        }, // Einhand-Holz → schlank, kompakt
        Spitzhacke: {
            modus: "wucht",
            intent: "spalten",
            kopfTyp: "pick",
            task: { art: "pick", ziel: "stein", last: 0.6 },
            backSpike: false,
            beak: false,
            tool: true,
        }, // Stein absprengen → Dorn auf einen Punkt
        Spaten: {
            modus: "wucht",
            intent: "spalten",
            kopfTyp: "grabeblatt",
            task: { art: "graben", ziel: "erde", heben: 0.1 },
            backSpike: false,
            beak: false,
            tool: true,
        }, // Erde stechen+trennen → schmal, flach, Trittkante
        Schaufel: {
            modus: "wucht",
            intent: "spalten",
            kopfTyp: "grabeblatt",
            task: { art: "graben", ziel: "erde", heben: 0.9 },
            backSpike: false,
            beak: false,
            tool: true,
        }, // loses Material schöpfen → breit, konkav
        // halten.K3 (additiv): den stehenden Halm im Zug schneiden → die Schneide hohl (der Halm gibt nach, ableitenKlinge),
        // einschneidig, dünn, kurz; ein Werkzeug ohne Parier
        Sichel: {
            modus: "klinge",
            task: { art: "klinge", stich: 0.0, zug: 1.0, ziel: "kraut", laenge: 0.42 },
            griff: 0.13,
            knaufR: 0.014,
            parier: 0.02,
            guardOverride: "keine",
            tool: true,
        },
    };
    // — Traditionen: jetzt GENERATIVE FORM-REGLER (orthogonale Design-Sprachen, die die Gattungs-Basis biegen) —
    //   Möblierung (pommel/guard/wrap/accent/fam/single/curveBias) + FORM-Multiplikatoren:
    //   breite·dicke (Querschnitt) · taper(wTip)·distal(thTip) (Verjüngung, distal bleibt<1) · kehle(Hohlkehle) · laenge(klinge) · betaFlat(β-Bias) · headBulk·betaMul (Wucht-Kopf)
    const TRADITIONEN = {
        Frank: {
            pommel: "scheibe",
            guard: "kreuz",
            wrap: "leder",
            accent: "messing",
            fam: "sechs",
            single: false,
            curveBias: 0.0,
            breite: 1.0,
            dicke: 1.0,
            taper: 1.0,
            distal: 1.0,
            kehle: 1.0,
            laenge: 1.0,
            betaFlat: 0.0,
            headBulk: 1.0,
            betaMul: 1.0,
        }, // ausgewogen: tiefe Kehle, Kreuz, Radknauf
        Nihon: {
            pommel: "kashira",
            guard: "scheibe",
            wrap: "ito",
            accent: "eisen",
            fam: "linse",
            single: true,
            curveBias: 0.06,
            breite: 0.82,
            dicke: 0.9,
            taper: 1.12,
            distal: 1.05,
            kehle: 0.0,
            laenge: 1.02,
            betaFlat: -0.12,
            headBulk: 0.88,
            betaMul: 0.9,
        }, // schlank, Grat statt Kehle, spitz, gebogen
        Pars: {
            pommel: "kugel",
            guard: "kreuz",
            wrap: "leder",
            accent: "stahl",
            fam: "linse",
            single: true,
            curveBias: 0.07,
            breite: 0.74,
            dicke: 0.86,
            taper: 0.62,
            distal: 0.78,
            kehle: 0.4,
            laenge: 1.16,
            betaFlat: -0.1,
            headBulk: 0.82,
            betaMul: 0.94,
        }, // sehr schlank, stark distal, lang, Nadel
        Urvolk: {
            pommel: "kugel",
            guard: "keine",
            wrap: "leder",
            accent: "bronze",
            fam: "linse",
            single: false,
            curveBias: 0.0,
            breite: 1.18,
            dicke: 1.22,
            taper: 1.05,
            distal: 1.08,
            kehle: 0.0,
            laenge: 0.86,
            betaFlat: 0.08,
            headBulk: 1.22,
            betaMul: 1.12,
        }, // gedrungen, dick, roh, kurz, massiger Kopf
        Brut: {
            pommel: "fass",
            guard: "langetten",
            wrap: "rau",
            accent: "schwarzstahl",
            fam: "flach",
            single: false,
            curveBias: 0.0,
            breite: 1.32,
            dicke: 1.48,
            taper: 1.14,
            distal: 1.14,
            kehle: 0.0,
            laenge: 0.92,
            betaFlat: 0.15,
            headBulk: 1.36,
            betaMul: 1.26,
        }, // breit, sehr dick, kaum Verjüngung, stumpf, klotziger Kopf
    };
    // ── snapBases: friert die Gattungs-Originale ein (Basis für die Regler, kein Kompoundieren) ──
    function snapBases(P) {
        P._kBase = P.kruemmung || 0;
        P._w0B = P.w0;
        P._th0B = P.th0;
        P._wTipB = P.wTip;
        P._thTipB = P.thTip;
        P._fullerB = P.fuller || 0;
        P._klingeB = P.klinge;
        P._flatB = P.flat || 0.45;
        P._reachB = P.reach;
        P._socketB = P.socketR;
        P._kopfB = P.kopfLen;
        P._betaB = P.beta;
        // Kreuz und Griff: was die Zeit schrieb (_zeitParier/_zeitGriff), ist keine neue Basis der Gattung
        if (P.parier !== P._zeitParier) P._parierB = P.parier;
        if (P.griff !== P._zeitGriff) P._griffB = P.griff;
    }
    // ── shapeByTradition: DIE ZWEITE ACHSE — Tradition × Gattung biegt die Form. Reine Funktion (UI + headless). ──
    function shapeByTradition(P, T) {
        const cl = (v, a, b) => Math.max(a, Math.min(b, v));
        if (P.modus === "bogen") return;
        if (P.modus === "klinge") {
            if (!P.task) {
                P.fam = T.fam;
                P.single = T.single;
            } // mit Aufgabe besitzt das Gesetz Familie/Schneiden; Tradition gibt Proportion+Krümmung+Möbel
            // die hohle Klinge (halten.K3, kruemmung < 0 aus dem Gesetz) behält ihren Bogen; jede andere klemmt auf [0, 0,22]
            P.kruemmung = cl((P._kBase || 0) + (T.curveBias || 0), Math.min(0, P._kBase || 0), 0.22);
            P.w0 = cl(P._w0B * (T.breite || 1), 0.012, 0.078);
            P.th0 = cl(P._th0B * (T.dicke || 1), 0.0025, 0.014);
            P.wTip = cl(P._wTipB * (T.taper || 1), 0.08, 1.0);
            P.thTip = cl(P._thTipB * (T.distal || 1), 0.12, 0.94); // <1 erzwungen → Anti-Attrappe bleibt
            P.fuller = cl((P._fullerB || 0) * (T.kehle !== undefined ? T.kehle : 1), 0, 0.85);
            P.klinge = cl(P._klingeB * (T.laenge || 1), 0.12, 1.45);
            P.flat = cl((P._flatB || 0.45) + (T.betaFlat || 0), 0.22, 0.74); // β-Bias: flacher → stumpfer
            // DIE DRITTE ACHSE — die Zeit (gestaltDerZeit): das Jahr des Orts DECKELT Kreuz, Länge und Griff und legt das Blatt an;
            // ohne Jahr (P.jahr fehlt) und ab dem Spätmittelalter bleibt die Gestalt der Tradition byte-gleich
            delete P.zeitGuard;
            P.blatt = 0;
            if (Number.isFinite(P.jahr) && P._parierB !== undefined) {
                const z = gestaltDerZeit(P.jahr, P.region);
                P.blatt = z.blatt;
                P.blattA = blattAmplitude(P.wTip, P.blatt);
                P.klinge = Math.min(P.klinge, z.klingeMax);
                // das gegossene Blatt ist breit (Nachbau Naue II 610/49 mm → Klinge L/B 12,4; BM G 1897,0401.963 427/47 → 9,1): die
                // größte Breite folgt der Länge mit L/B 12, gemischt mit dem Blatt — die geschmiedete Klinge (blatt 0) bleibt byte-gleich
                const breit = blattBauch(P.wTip, P.blattA).breit;
                P.w0 = Math.max(P.w0, P.w0 + (P.klinge / (BLATT_LB * breit) - P.w0) * P.blatt);
                const hw = P.w0 * 0.5 * 1.2; // die Heftschultern umfassen die Klinge (Naue II)
                P.parier = z.kreuz >= 1 ? P._parierB : hw + (Math.max(hw, P._parierB) - hw) * z.kreuz;
                if (z.kreuz < 0.5) P.zeitGuard = "heft";
                if (P._griffB !== undefined) P.griff = Math.min(P._griffB, z.griffMax);
                P._zeitParier = P.parier;
                P._zeitGriff = P.griff;
            }
        } else {
            // Wucht: der Kopf
            P.reach = (P._reachB || 0) * (T.headBulk || 1);
            P.socketR = cl((P._socketB || 0.02) * (1 + ((T.headBulk || 1) - 1) * 0.55), 0.012, 0.062);
            P.kopfLen = (P._kopfB || 0.1) * (1 + ((T.headBulk || 1) - 1) * 0.35);
            if (P._betaB !== undefined) P.beta = cl(P._betaB * (T.betaMul || 1), 16, 72);
        }
    }

    // ════════════════════════════════════════════════════════════════════
    // DAS GESETZ DER WERKZEUGFORM — Form EMERGIERT aus der Aufgabe, nicht aus Hand-Zahlen.
    //   Keil-Mechanik (Holz ist anisotrop: längs schwach, quer stark):
    //   quer∈[0,1]  1 = Fasern QUER durchschneiden · 0 = Fasern LÄNGS auseinanderspalten
    //     schneiden  → scharfer Grat (klein β), schlanke Wange (geringer Eindring-Widerstand, dringt tief)
    //     spalten    → stumpfer Keil (groß β, mehr Seitenkraft), dicke Wange (drängt Hälften weg), Masse (Trägheit)
    //   last  = Schwung/Hand (schwer+zweihändig → langer Schaft, mehr Masse)
    //   hart  = Zielhärte (Stein/Knochen → stumpfer, robuster)   klein = Einhand-Skalierung
    // ════════════════════════════════════════════════════════════════════
    // ── Materialkonstanten: GEMESSEN, nicht an die Wunschform gefittet (Reibung Ziel↔Stahl, Zielhärte 0..1) ──
    const ZIELMAT = {
        holz: { mu: 0.35, hart: 0.2, spalt: 0.85 },
        fleisch: { mu: 0.22, hart: 0.05, spalt: 0.1 },
        stein: { mu: 0.5, hart: 0.9, spalt: 0.45 },
        erde: { mu: 0.4, hart: 0.3, spalt: 0.3 },
        knochen: { mu: 0.3, hart: 0.7, spalt: 0.35 },
        maille: { mu: 0.3, hart: 0.78, spalt: 0.05 },
        // halten.K3 (additiv): der stehende Halm (Gras, Farn, Schilf, Blume — der Stoff „kraut" der Welt, Härte 0,05 wie
        // dort): Fasern längs, und er GIBT NACH (biege 1) — er weicht der Schneide aus, statt ihr zu widerstehen
        kraut: { mu: 0.3, hart: 0.05, spalt: 0.8, biege: 1 },
    }; // mu=Reibung, hart=Härte, spalt=Spalt-Anisotropie (wie leicht längs spaltbar), biege=der Halm weicht aus (0..1)
    // ── WERKSTOFF des Werkzeugs: GEMESSENE Härte = Fähigkeit, eine dünne Kante zu halten. Die Dichte trägt die EINE
    //    Stoff-Zeile MAT (halten-gesetz: die rho-Spalte hier war ihr Zwilling, byte-gleiche Zahlen) ──
    const WERKSTOFF = {
        stahl: { haerte: 0.62 },
        eisen: { haerte: 0.45 },
        bronze: { haerte: 0.38 },
        stein: { haerte: 0.25 },
    };
    function tradWerkstoff(T) {
        const a = T && T.accent;
        return a === "bronze" ? "bronze" : a === "eisen" ? "eisen" : "stahl";
    } // die Kultur-Metalle koppeln an die Material-Gesetze
    // DER WERKSTOFF DER ZEIT (platz5, Schlange B12): die Epoche der Welt (samen-core ZEIT_GESETZ, das EINE Zeit-Gesetz) wählt das
    // Metall der Klinge — kein eigenes Jahr-Raster hier. Thomsen 1836: Stein → Bronze (Mitteleuropa −2200) → Eisen (−800); Williams
    // 2012 („The Sword and the Crucible“): Stahlklingen tragen das Mittelalter (ab 500, Ulfberht ~800–1000). Das Jahr DECKELT, die
    // Kultur wählt darunter (`wahl`, das Kultur-Metall aus tradWerkstoff): kein Volk schmiedet ein Metall vor seiner Zeit, ein
    // Bronze-Volk bleibt Bronze. → "stein"|"bronze"|"eisen"|"stahl"
    const WERKSTOFF_DER_EPOCHE = { steinzeit: "stein", bronzezeit: "bronze", eisenzeit: "eisen" };
    function werkstoffDerZeit(jahr, region, wahl) {
        const e = root.__samenCore.epocheVon(jahr, region || "mitteleuropa");
        const zeit = WERKSTOFF_DER_EPOCHE[e.id] || "stahl";
        return wahl && WERKSTOFF[wahl] && WERKSTOFF[wahl].haerte < WERKSTOFF[zeit].haerte ? wahl : zeit;
    }
    // DER NERV (die Ratsche): über die Epochen einer Region steigt die Härte des Werkstoffs nie (WERKSTOFF.haerte, die Zahl, die das
    // Gesetz ohnehin trägt) — sonst schmiedet ein späteres Jahr weicher als ein früheres. `epochen` (Selbsttest): eine andere Folge
    // als die des Gesetzes. → null | { id, vorher, jetzt }
    function werkstoffZeitBruch(region, epochen) {
        const r = region || "mitteleuropa";
        let h0 = -Infinity;
        for (const e of epochen || root.__samenCore.ZEIT_GESETZ.epochen) {
            const h = WERKSTOFF[werkstoffDerZeit(e.ab[r], r)].haerte;
            if (h < h0) return { id: e.id, vorher: h0, jetzt: h };
            h0 = h;
        }
        return null;
    }
    // DIE GESTALT DER ZEIT (platz5, Schlange B12): die Epoche wechselt nicht nur das Metall, auch die Form — drei Kurven über die
    // Knoten des EINEN Zeit-Gesetzes (samen-core zeitJahr), keine Tafel je Buch. Naue II (Griffzungenschwert, 13.–6. Jh. v. Chr.,
    // Wikipedia „Bronze Age sword“: meist 60–70 cm, bis 85 cm): Heftschultern statt Kreuz, Weidenblatt mit dem Bauch bei ~2/3;
    // das Blatt vergeht über die Eisenzeit (La Tène: parallele Schneiden bis zur Kaiserzeit), das Kreuz wächst vom Frühmittelalter
    // (Wikinger ~10 cm) zum Spätmittelalter (~20 cm, Peirce/Oakeshott 2002). → { kreuz 0..1, blatt 0..1, klingeMax m, griffMax m }
    function gestaltDerZeit(jahr, region) {
        const r = region || "mitteleuropa",
            zj = root.__samenCore.zeitJahr;
        const sm = (a, b, x) => {
            const u = Math.max(0, Math.min(1, (x - a) / (b - a)));
            return u * u * (3 - 2 * u);
        };
        const bronze = 1 - sm(zj("eisenzeit", r), zj("kaiserzeit", r), jahr);
        return {
            kreuz: sm(zj("fruehmittelalter", r), zj("spaetmittelalter", r), jahr),
            blatt: bronze,
            klingeMax: bronze > 0 ? 0.55 + (1.45 - 0.55) * (1 - bronze) : Infinity,
            griffMax: bronze > 0 ? 0.11 + (0.4 - 0.11) * (1 - bronze) : Infinity,
        };
    }
    // DER NERV (die Ratsche): über die Epochen einer Region wächst das Kreuz nie zurück und das Blatt nie wieder auf — sonst trüge
    // ein späteres Jahr eine ältere Gestalt. `jahre` (Selbsttest): eine andere Folge als die der Epochen. → null | { jahr, was, vorher, jetzt }
    function gestaltZeitBruch(region, jahre) {
        const r = region || "mitteleuropa";
        let k0 = -Infinity,
            b0 = Infinity;
        for (const j of jahre || root.__samenCore.ZEIT_GESETZ.epochen.map((e) => e.ab[r])) {
            const g = gestaltDerZeit(j, r);
            if (g.kreuz < k0) return { jahr: j, was: "kreuz", vorher: k0, jetzt: g.kreuz };
            if (g.blatt > b0) return { jahr: j, was: "blatt", vorher: b0, jetzt: g.blatt };
            k0 = g.kreuz;
            b0 = g.blatt;
        }
        return null;
    }
    // ── BOGENMAT: elastische Konstanten der Wurfarm-Materialien (E=Steifigkeit, dehnung=max Biegung vor Bruch) ──
    const BOGENMAT = {
        // die Dichte des Holz-Arms ist die Zeile der Esche (baukasten-holz K1; bis K1 720 ohne Art)
        holz: {
            E: 1.0,
            dehnung: 1.0,
            get rho() {
                return STOFF_GESETZ.zeile("esche").rho;
            },
        },
        eibe: { E: 0.85, dehnung: 1.35, rho: 670 },
        horn_sehne: { E: 1.35, dehnung: 1.8, rho: 1050 },
    };
    // ════ DAS STOFF-GESETZ (w28-stoff-gesetz, additiv) — EINE Zeile je Stoff, aus Elementen und ihrer Bindung ════
    //   Licht, Bruch und Klang lesen DIESELBE Zeile: die Brechzahl n mit der Abbe-Zahl (Dispersion), die Festigkeit mit dem
    //   E-Modul, die Dichte mit der Schallgeschwindigkeit √(E/ρ). Bis w28 trug denselben Stoff je Wirkung eine eigene Tafel
    //   (MAT hier, RHO und SI im Wirt, der Fresnel des Wassers im Terrain-Gesetz, der Ton des Treffers aus Tag-Achsen).
    //   ELEMENTE: das Periodensystem, soweit die Welt daraus baut — Ordnungszahl z, molare Masse m in g/mol (IUPAC 2021).
    //   REIN: die Phasen, gemessen (CRC Handbook 97. Aufl., Ashby: Materials Selection, Engineering ToolBox) — ihre Formel
    //     gibt die molare Masse aus den Elementen, ihre Bindung nennt, was sie zusammenhält.
    //   MISCH: Legierung und Verbund sind Massen-Anteile von Zeilen; ihre Werte FOLGEN aus der EINEN Misch-Regel (`mische`),
    //     keiner ist eingetragen. Was die Mischung nicht bestimmt (die Schmelze ist ein Phasen-Diagramm, die Dämpfung ein
    //     Gefüge), trägt die Zeile gemessen (`eigen`).
    //   Spalten (SI): rho kg/m³ · E Pa · sigY Pa (Streckgrenze, bei spröden Stoffen die Druckfestigkeit) · sigB Pa
    //     (Bruchfestigkeit im Zug) · n (Brechzahl bei 587,6 nm) · abbe (Abbe-Zahl V = (n_d − 1)/(n_F − n_C)) · c J/(kg·K) ·
    //     tSchmelz K · eta (Verlustfaktor) · rauheit (die Breite des Glanzes, GGX; gemessene BRDF der Klasse, MERL) ·
    //     q J/kg (same.physik.reaktion#2: die Energie, die der Stoff im Umsatz SCHLAGARTIG freisetzt — die Quelle der
    //     Druckwelle, `druckwelle` unten; der Heizwert des langsamen Brands steht in der Brenn-Tafel des Wirts) —
    //     und `metall` FOLGT aus der Bindung: freie Elektronen spiegeln (Metall, Karbid, gelöstes Metall 1, sonst 0). null: die Spalte gilt dem Stoff nicht (eine Flüssigkeit streckt sich nicht, ein
    //     opaker Stoff bricht kein Bild) oder die Dichte ist der Eintrag eines anderen Gesetzbuchs (`rhoVon`: der Wirt
    //     verbindet sie — das Wasser des Fahr-Kerns, das Gewebe der Leiber).
    //   Die Linse: gate:gegenstand-stoff (`--gesetz`) verstellt je Stoff eine Spalte und nennt jeden Leser des Wirts, der ihr
    //     nicht folgt, beim Namen (Licht · Bruch · Klang; die Mutante im selben Lauf).
    // prettier-ignore
    var STOFF_GESETZ = (function () {
        var ELEMENTE = {
            H: { z: 1, m: 1.008 }, C: { z: 6, m: 12.011 }, O: { z: 8, m: 15.999 }, Na: { z: 11, m: 22.99 }, Al: { z: 13, m: 26.982 },
            Si: { z: 14, m: 28.085 }, Ca: { z: 20, m: 40.078 }, Fe: { z: 26, m: 55.845 }, Cu: { z: 29, m: 63.546 }, Sn: { z: 50, m: 118.71 }
        };
        // die molare Masse einer Formel { Element: Anzahl } in g/mol
        function molMasse(formel) {
            var m = 0;
            for (var el in formel) {
                if (!ELEMENTE[el]) throw new Error("STOFF-GESETZ: das Element " + el + " steht nicht im Periodensystem des Kerns");
                m += ELEMENTE[el].m * formel[el];
            }
            return m;
        }
        // Zementit Fe3C 7 690 kg/m³, Härte ≈ 12 GPa → σ = H/3 (Tabor); Ferrit: reines Eisen geglüht. Zinn härtet das Kupfer als
        // gelöstes Atom (`loest`: Pa je √Stoffmengen-Anteil, Fleischer 1963 — α-Bronze gegossen 140–180 MPa bei 12 % Sn).
        // Die Teil-Werte der Oxide im Glas-Netz nach Appen 1949 (Teil-Volumen 26,7 · 20,2 · 14,4 cm³/mol, Teil-Brechzahl
        // 1,4585 · 1,590 · 1,730).
        var REIN = {
            //            Formel               Bindung        ρ      E        σ_y     σ_B     n       V     c     T_schm  η       r
            ferrit:     [{ Fe: 1 },            "metall",      7874,  2.11e11, 1.3e8,  2.6e8,  null,   null, 449,  1811,   0.002, null],
            zementit:   [{ Fe: 3, C: 1 },      "karbid",      7690,  1.9e11,  4e9,    4e9,    null,   null, 590,  1500,   0.002, null],
            kupfer:     [{ Cu: 1 },            "metall",      8960,  1.3e11,  7e7,    2.2e8,  null,   null, 385,  1358,   0.002, null],
            zinn:       [{ Sn: 1 },            "metall",      7287,  5e10,    1.2e7,  2e7,    null,   null, 228,  505,    0.002, null],
            kieselglas: [{ Si: 1, O: 2 },      "netz",        2250,  7.2e10,  1.1e9,  5e7,    1.4585, 67.8, 740,  1986,   0.001, null],
            natron:     [{ Na: 2, O: 1 },      "netz",        3068,  5e10,    1.1e9,  5e7,    1.59,   45,   1100, 1405,   0.001, null],
            kalk:       [{ Ca: 1, O: 1 },      "netz",        3894,  1.1e11,  1.1e9,  5e7,    1.73,   40,   750,  2886,   0.001, null],
            quarz:      [{ Si: 1, O: 2 },      "kovalent",    2650,  7.2e10,  1.1e9,  5e7,    1.5442, 69.9, 740,  1986,   0.001, 0.135],
            // Hämatit Fe₂O₃, das Eisen-Oxid der Erze (stoffstrom#1, additiv): ρ 5 260, Härte ≈ 10 GPa → σ = H/3 (Tabor), spröde
            // wie jedes Oxid; n ≈ 3,0 (ω 3,15, ε 2,87, opak), c 650 J/(kg·K), Schmelze 1 838 K; als Erz-Brocken matt
            haematit:   [{ Fe: 2, O: 3 },      "ionisch",     5260,  2.1e11,  3.3e9,  5e7,    3.0,    null, 650,  1838,   0.001, 0.8],
            wasser:     [{ H: 2, O: 1 },       "wasserstoff", null,  2.2e9,   null,   null,   1.333,  55.8, 4186, 273.15, 0.03, 0.72],
            eis:        [{ H: 2, O: 1 },       "wasserstoff", 917,   9e9,     1e7,    1e6,    1.309,  55,   2050, null,   0.01, 0.7],
            blech:      [null,                 "metall",      null,  7e10,    1.5e8,  2.5e8,  null,   null, 460,  1723,   0.001, 0.44],
            // Gestein und Gewachsenes: gemessen als Ganzes (ihr Gefüge ist kein Massen-Anteil zweier Phasen)
            stein:      [null,                 "gestein",     2650,  5e10,    1.3e8,  1e7,    null,   null, 790,  1500,   0.01, 0.85],
            // DIE HOLZARTEN (baukasten-holz K1): je Art EINE Zeile, die Zahlen gemessen an fehlerfreien Proben bei 12 % Feuchte
            // (The Wood Database, R. B. Meier — die Mittel der Literatur je Art): ρ das Darr-Gewicht bei 12 %, E der E-Modul
            // längs, σ_y die Druckfestigkeit längs der Faser (das gedrungene Glied zerdrückt an ihr), σ_B die Biege-Bruchfestigkeit
            // (MOR). Eiche (Quercus robur) 675 · 10,6 GPa · 46,3 · 97,1 MPa; Buche (Fagus sylvatica) 710 · 14,31 · 57 · 110,1;
            // Esche (Fraxinus excelsior) 680 · 12,31 · 51 · 103,6; Fichte (Picea abies) 405 · 9,7 · 35,5 · 63; Kiefer (Pinus
            // sylvestris) 550 · 10,08 · 41,5 · 83,3; Lärche (Larix decidua) 575 · 11,8 · 52 · 90. Die Wärme c 1 700 J/(kg·K) und
            // die Dämpfung η 0,01 (Eiche 0,008–0,01, Cremer–Heckl) gelten der Klasse — je Art ohne Quelle; die Rauheit 0,84 ohne
            // Exemplar (MERL kennt kein rohes Holz). `holz` ist keine Zeile mehr: der Name nennt die Art der Vorgabe (`HOLZ.vorgabe`).
            eiche:      [null,                 "faser",       675,   1.06e10, 4.63e7, 9.71e7, null,   null, 1700, null,   0.01, 0.84],
            buche:      [null,                 "faser",       710,   1.431e10, 5.7e7, 1.101e8, null,  null, 1700, null,   0.01, 0.84],
            esche:      [null,                 "faser",       680,   1.231e10, 5.1e7, 1.036e8, null,  null, 1700, null,   0.01, 0.84],
            fichte:     [null,                 "faser",       405,   9.7e9,   3.55e7, 6.3e7,  null,   null, 1700, null,   0.01, 0.84],
            kiefer:     [null,                 "faser",       550,   1.008e10, 4.15e7, 8.33e7, null,  null, 1700, null,   0.01, 0.84],
            laerche:    [null,                 "faser",       575,   1.18e10, 5.2e7,  9e7,    null,   null, 1700, null,   0.01, 0.84],
            leder:     [null,                 "faser",       860,   2e8,     1e7,    2e7,    null,   null, 1500, null,   0.1, 0.4],
            knochen:    [null,                 "faser",       1900,  1.8e10,  1.7e8,  1.3e8,  null,   null, 1300, null,   0.02, 0.9],
            fleisch:    [null,                 "gewebe",      null,  1e6,     1e5,    3e5,    null,   null, 3500, null,   0.3, 0.9],
            leib:       [null,                 "gewebe",      null,  1e6,     1e5,    3e5,    null,   null, 3500, null,   0.3, 0.9],
            federn:     [null,                 "faser",       50,    2.5e9,   5e7,    2e8,    null,   null, 1500, null,   0.1, 0.9],
            schuppen:   [null,                 "faser",       1300,  2.5e9,   5e7,    2e8,    null,   null, 1500, null,   0.05, 0.9],
            glut:       [{ C: 1 },             "kovalent",    400,   3e9,     5e6,    2e6,    null,   null, 1000, null,   0.05, 0.9],
            laub:       [null,                 "faser",       300,   5e7,     1e6,    1e7,    null,   null, 1800, null,   0.3, 0.9],
            erde:       [null,                 "korn",        1500,  5e7,     2e5,    2e4,    null,   null, 800,  null,   0.2, 0.755],
            // Holz- und Gras-Asche, lose geschüttet (Schüttdichte 500–700 kg/m³, c ≈ 840 J/kg·K): ein trockenes Pulver, matt
            asche:      [null,                 "korn",        600,   1e7,     5e4,    5e3,    null,   null, 840,  null,   0.3, 0.96],
            // Donnerkorn: ein Stoff der WELT (kein Stoff der Erde — keine Formel, kein Rezept): loses dunkles Korn, das im Feuer
            // schlagartig umsetzt. Seine EINE Zahl ist q (die 13. Stelle, J/kg; jede Zeile ohne sie setzt nichts frei); geschüttet
            // wie die Krume.
            donnerkorn: [null,                 "korn",        900,   5e7,     2e5,    2e4,    null,   null, 800,  null,   0.3, 0.9, 1e6],
            kraut:      [null,                 "faser",       400,   5e7,     1e6,    1e7,    null,   null, 1800, null,   0.3, 0.9],
            essenz:     [null,                 "wasserstoff", 1000,  2.2e9,   null,   null,   1.333,  55.8, 4186, null,   0.03, 0.76],
            gras:       [null,                 "faser",       350,   5e7,     1e6,    1e7,    null,   null, 1800, null,   0.3, 0.9]
        };
        // die Dichte als Eintrag eines anderen Gesetzbuchs (der Wirt verbindet sie beim Bau seiner Tafel) bzw. dieses Kerns
        var RHO_VON = { wasser: "vehicle:FAHR.wasser.rho", blech: "vehicle:FAHR.huelleDichte × FAHR.wasser.rho", fleisch: "tetrapoda:MASSSTAB.dichteKgM3", leib: "koerper:LEIB.dichteKgM3" };
        var SPALTEN = ["rho", "E", "sigY", "sigB", "n", "abbe", "c", "tSchmelz", "eta", "rauheit", "q"];
        // LEGIERUNG UND VERBUND: `teile` Massen-Anteile von Zeilen. Stahl und Schmiede-Eisen sind Eisen mit `C` Massen-%
        // Kohlenstoff, gebunden als Zementit (die Stöchiometrie aus den molaren Massen, `karbid`); in der Bronze löst sich das
        // Zinn im Kupfer-Gitter (`loest`); Glas ist ein Netz dreier Oxide. Der Mörtel steht nicht hier: die Festigkeit eines
        // Korn-Verbunds ist der Kontakt seines Binders, kein Mittel seiner Phasen — die Regel trägt ihn nicht.
        function karbid(C) {
            var w = (C / 100) * (molMasse(REIN.zementit[0]) / ELEMENTE.C.m);
            return { ferrit: 1 - w, zementit: w };
        }
        var MISCH = {
            stahl:   { C: 1.0, teile: karbid(1.0), bindung: "karbid", eigen: { tSchmelz: 1723, eta: 0.0003, rauheit: 0.09 } },
            eisen:   { C: 0.25, teile: karbid(0.25), bindung: "karbid", eigen: { tSchmelz: 1811, eta: 0.002, rauheit: 0.54 } },
            bronze:  { C: 0, teile: { kupfer: 0.88, zinn: 0.12 }, bindung: "loesung", loest: { zinn: 4e8 }, eigen: { tSchmelz: 1223, eta: 0.001, rauheit: 0.25 } },
            glas:    { teile: { kieselglas: 0.74, natron: 0.16, kalk: 0.1 }, bindung: "netz", eigen: { tSchmelz: 1273, eta: 0.001, rauheit: 0.05 } },
            // DAS ERZ DER RENNÖFEN (stoffstrom#1, additiv): Hämatit mit Kieselsäure als Gangart (die Erze der Rennfeuer trugen
            // 50–90 % Fe₂O₃, Pleiner 2000) — ein Gestein aus zwei Phasen; es schmilzt nicht als Ganzes: im Feuer schmilzt die
            // Schlacke (Fayalit Fe₂SiO₄, 1 478 K — darum läuft der Rennofen unter dem Schmelzpunkt des Eisens, `STOFFSTROM`)
            erz:     { teile: { haematit: 0.8, quarz: 0.2 }, bindung: "gestein", eigen: { tSchmelz: 1478, eta: 0.01, rauheit: 0.85 } }
        };
        var LINIE = { F: 486.13e-9, d: 587.56e-9, C: 656.27e-9 };
        // die Schwerpunkte der drei Kanäle des Bilds (sRGB-Primärfarben, dominante Wellenlänge): R 611 nm, G 549 nm, B 464 nm
        var KANAL = [611e-9, 549e-9, 464e-9];
        // DIE DISPERSION: n(λ) nach Cauchy, n = A + B/λ², B aus der Abbe-Zahl (ohne Abbe-Zahl bricht jede Farbe gleich)
        function brechzahl(n, abbe, lambda) {
            if (!(n > 0)) return null;
            if (!(abbe > 0)) return n;
            var B = (n - 1) / abbe / (1 / (LINIE.F * LINIE.F) - 1 / (LINIE.C * LINIE.C));
            return n + B * (1 / (lambda * lambda) - 1 / (LINIE.d * LINIE.d));
        }
        // DER GLANZ: die Spiegelung bei senkrechtem Blick, F0 = ((n − 1)/(n + 1))² (Fresnel) — je Kanal des Bilds ihre eigene
        function fresnel0(n) {
            return n > 0 ? ((n - 1) / (n + 1)) * ((n - 1) / (n + 1)) : null;
        }
        function kanaele(z) {
            return KANAL.map(function (l) { return brechzahl(z.n, z.abbe, l); });
        }
        // DAS MEDIUM DES STOFFS (unter-wasser, additiv): was die reine Phase dem Licht je Meter nimmt — die Absorption a(λ) und die
        // Streuung b(λ) (1/m) an den Kanälen des Bilds. Das Wasser: a nach Pope & Fry 1997 (die Tafel der integrierenden
        // Kugel, omlc pope97.txt in 1/cm, hier × 100; die Stützstellen um R · G · B, linear dazwischen), b nach Smith & Baker 1981
        // (Tab. I: b(500) Süßwasser 0,0022, Meerwasser 0,0029 — Morel & Prieur 1977: „etwa 30 % höher“) mit λ^−4,32 (Morel
        // 1974); die reine Phase streut symmetrisch, ihr Rückstreu-Anteil ist ½ (Smith & Baker 1981, Mobley 2002). Leser: die Optik
        // der Gewässer (gelaende-core `gewaesserOptik`) über den Wirt (`_wasserMedium`) und das Labor des Geländes.
        var MEDIUM = {
            wasser: {
                a: [[462.5, 0.01005], [465, 0.01011], [547.5, 0.0537], [550, 0.0565], [610, 0.2644], [612.5, 0.2665]],
                b500: 0.0022, b500Salz: 0.0029, bExp: -4.32, rueck: 0.5
            }
        };
        // → { a, b, bb } je Kanal (1/m); `salz` das Meerwasser. Ein Kanal außerhalb der Stützstellen bricht (keine Ausdehnung
        // der Tafel ins Ungemessene).
        function medium(name, salz) {
            var M = MEDIUM[name];
            if (!M) throw new Error("STOFF_GESETZ.medium: kein Medium " + name);
            var a = KANAL.map(function (l) {
                var nm = l * 1e9;
                for (var i = 1; i < M.a.length; i++) {
                    var p = M.a[i - 1];
                    var q = M.a[i];
                    if (nm >= p[0] && nm <= q[0]) return p[1] + ((nm - p[0]) / (q[0] - p[0])) * (q[1] - p[1]);
                }
                throw new Error("STOFF_GESETZ.medium " + name + ": " + nm + " nm liegt außerhalb der Tafel");
            });
            var b0 = salz ? M.b500Salz : M.b500;
            var b = KANAL.map(function (l) { return b0 * Math.pow((l * 1e9) / 500, M.bExp); });
            return { a: a, b: b, bb: b.map(function (v) { return v * M.rueck; }) };
        }
        // DER REGENBOGEN: der Winkel des Haupt-Bogens um den Gegenpunkt der Sonne (Descartes: die kleinste Ablenkung eines
        // Strahls mit EINER Spiegelung im Tropfen, cos²i = (n² − 1)/3) in Grad — je Farbe ein anderer, weil n(λ) es ist
        function bogenGrad(n) {
            if (!(n > 1 && n < 2)) return null;
            var i = Math.acos(Math.sqrt((n * n - 1) / 3));
            return ((4 * Math.asin(Math.sin(i) / n) - 2 * i) * 180) / Math.PI;
        }
        // DER KLANG: die Schallgeschwindigkeit der Dehnwelle im Stab, c = √(E/ρ) in m/s
        function schall(E, rho) {
            return E > 0 && rho > 0 ? Math.sqrt(E / rho) : null;
        }
        // DER BRUCH: die Spannung in Pa, die ein gedrücktes Glied der Schlankheit λ = Höhe / kleinste Breite trägt —
        // das Kleinere aus der Streckgrenze (das gedrungene Glied zerdrückt) und der Knick-Spannung nach EULER für den
        // gelenkig gelagerten Rechteck-Stab, π²·E / (12·λ²) (das schlanke knickt), je geteilt durch die Sicherheit des
        // Rufers (`druck`, `knick`: Vorkrümmung, Schiefstand und Stoß lassen ein Glied weit unter Euler versagen). Ohne
        // Festigkeit trägt der Stoff nichts.
        function tragSpannung(z, lambda, knick, druck) {
            if (!z || !(z.E > 0) || !(z.sigY > 0)) return 0;
            return Math.min(z.sigY / (druck > 0 ? druck : 1), (Math.PI * Math.PI * z.E) / (12 * lambda * lambda) / (knick > 0 ? knick : 1));
        }
        // DIE DRUCKWELLE (same.physik.reaktion#2, additiv): ein Stoff mit der Spalte q setzt im Umsatz E = m · q frei. Die Welle in
        // freier Luft hängt allein am skalierten Abstand Z = R ÷ W^(1/3) in m/kg^(1/3) (Hopkinson–Cranz), W = E ÷ tntJ die Masse
        // gleicher Energie (das „kg TNT" IST die Einheit 4,184 MJ — eine Vereinbarung, kein Stoff dieser Tafel):
        //   ueberdruck  Δp ÷ p0 nach Kinney–Graham (Explosive Shocks in Air, 1985 — die Formel gelesen in JRC 87200, Karlos &
        //               Solomos 2013, Gl. 8; gültig bis Z 500, dahinter fällt sie wie Schall mit 1/R).
        //   impulsZ     der Impuls je Fläche der Überdruck-Phase in Pa·s je kg^(1/3) (Kinney–Graham; das Buch war nicht erreichbar —
        //               gerechnet gegen die veröffentlichten Kingery–Bulmash-Werte der IATG 01.80, Tafel 3 und 5: −3 … −9 % bei
        //               Z 1,9 … 18, im Nahfeld Z 0,89 −36 %; `ANKER` trägt die Punkte, `ankerAbweichung` rechnet sie nach).
        //   frontWeg    die Front läuft mit der Mach-Zahl ihres Überdrucks (Rankine–Hugoniot: M² = 1 + (γ+1)/(2γ) · Δp/p0) — die
        //               Ankunft bei Z ist ∫ dZ ÷ M, geteilt durch c: eine Tafel über Z (gegen IATG Tafel 5: −3 … −9 %).
        //   Die Dauer der Überdruck-Phase ist das Dreieck gleichen Impulses, t = 2 · i ÷ Δp (so rechnet IATG 01.80 die wirksame
        //   Dauer). Die Luft reicht der Rufer ({ rho kg/m³, c m/s }: die Zahlen des Fahr- und des Klang-Kerns) — p0 = ρ·c² ÷ γ,
        //   γ = 7/5 (das zweiatomige Gas: fünf Freiheitsgrade). Die Welle endet, wo ihr Überdruck unter `endePa` fällt (dort
        //   beginnt das Band des belegten Fensterbruchs — darunter ist sie Schall).
        // DIE PLATTE UNTER DER WELLE (`plattenLast` → σ ÷ σ_B, ab 1 bricht sie): allseits gelenkig, lang × kurz × dick, die größte
        //   Biegespannung σ = β · Δp · (kurz/dick)² — β aus der Navier-Reihe (`plattenBeta`, ν 0,3: quadratisch 0,2874, lang 0,75;
        //   Roark, Tafel der Platten) — mal dem STOSS-FAKTOR des Ein-Massen-Schwingers unter dem Dreieck-Puls (`stossFaktor`,
        //   geschlossen gelöst: u = ω·t ≥ 2,331: 2·(1 − atan u ÷ u), darunter √(1 − 2·sin u/u + 2·(1 − cos u)/u²) — der kurze Puls
        //   wirkt als Impuls, u/2, der lange als Stufe, 2), ω die Grund-Kreisfrequenz der Platte π²·(1/a² + 1/b²)·√(D ÷ ρ·d),
        //   D = E·d³ ÷ 12·(1 − ν²). So liest der Bruch σ_B, E UND ρ der Zeile: eine kleine Ladung bricht die große dünne Scheibe
        //   weit näher, als ihr Spitzen-Druck allein sagt (1 kg-Äquivalent, Quarz 0,9 m × 3 mm: 11,6 statt 43,6 m), und der
        //   Bruch-Radius wächst steiler als W^(1/3), bis der Puls lang gegen die Platte ist.
        // DER HALM UNTER DER WELLE (druckwelle-bild, additiv — das Bild der Welle aus demselben Gesetz): hinter der Front strömt
        //   die Luft. Ihr Tempo folgt aus dem Sprung (Rankine–Hugoniot: u = Δp ÷ (ρ0 · U), U = c · M das Tempo der Front), ihr
        //   WEG in der Überdruck-Phase aus dem Dreieck desselben Pulses: ξ = ½ · u · t = Impuls ÷ (ρ0 · U) — `druckwelle` trägt
        //   `mach`, `wind` (m/s) und `weg` (m). Der Halm ist ein leichtes flaches Band (Masse je Fläche ρ_s · d, d = 2 ÷ σ aus
        //   der Oberfläche je Volumen seines Betts): er nimmt das Tempo der Luft an, sobald sie um λ = 2 · ρ_s · d ÷ (ρ0 · c_w)
        //   an ihm vorbeizog (Zentimeter gegen Dezimeter Luft-Weg) — die Luft TRÄGT ihn. Starr um seinen Fuß gedreht, legt ihn
        //   das Moment-Gleichgewicht des Staudrucks über seine Länge L: dθ = κ · cos θ · dξ ÷ L, κ die Wurzel von
        //   κ⁴/4 − 2κ³/3 + κ²/2 = 1/6 (1,5565; bei linearem Widerstand 3/2) → sin θ = tanh(κ · ξ ÷ L). Im Puls wächst der Weg
        //   wie das Dreieck: ξ · k · (2 − k), k = Zeit seit der Front ÷ Dauer. Danach richtet ihn seine Feder auf (sein Takt ω,
        //   die Eigen-Kreisfrequenz seines Wiegens), gebremst vom Staudruck der eigenen Drehung: √θ fällt gleichförmig um
        //   ω · √(λ ÷ 3L) je Sekunde (Feder ↔ Widerstand des gedrehten Bands; die Trägheit zählt erst unter ~0,3 rad, ihr
        //   Überschwinger bliebe unter 2°) — nach `ruhe` = √(π/2) ÷ Rate steht jeder Halm. `cwBand`: der Widerstands-Beiwert
        //   des flachen Bands quer zur Strömung (Hoerner, Fluid-Dynamic Drag 1965, Kap. 3: 1,98).
        //   halmZahlen(z, bett, luft, takt) → { laenge m, mitnahme λ m, traeg κ ÷ L 1/m, rueck 1/s, ruhe s } — z die Zeile des
        //     Halm-Stoffs (ρ), bett { sigma 1/m, tiefe m }, takt rad/s; null ohne eine der Zahlen.
        //   halmWinkel(A, weg, dauer, s, hz) → θ (rad) über der Algebra A (k · add · sub · mul · div · min · max · sqrt · tanh ·
        //     asin): s die Zeit seit der Ankunft der Front (davor steht der Halm). EINE Formel für den Stoff der Welt (TSL) und
        //     die Zahlen der Linse.
        //   druckTafel(luft) → die Welle über dem skalierten Abstand an den Stützen der Front (Z_i = zMin · e^(i · lnq),
        //     i = 0 … n), je Stütze [Ankunft s, Luft-Weg m, Dauer s, 0] je kg^(1/3): eine Welle der Masse W liest sie mit
        //     W^(1/3) (Hopkinson–Cranz). Zwischen den Stützen linear im Index — so rechnet `frontWeg` die Ankunft selbst.
        var DRUCK = { tntJ: 4.184e6, gamma: 1.4, nu: 0.3, endePa: 1000, zMin: 0.05, zMax: 500, cwBand: 1.98, nyLuft: 1.51e-5, reKugel: 800 };
        function ueberdruck(Z) {
            return (808 * (1 + (Z / 4.5) * (Z / 4.5))) / Math.sqrt((1 + (Z / 0.048) * (Z / 0.048)) * (1 + (Z / 0.32) * (Z / 0.32)) * (1 + (Z / 1.35) * (Z / 1.35)));
        }
        function impulsZ(Z) {
            return (6.7 * Math.sqrt(1 + Math.pow(Z / 0.23, 4))) / (Z * Z * Math.cbrt(1 + Math.pow(Z / 1.55, 3)));
        }
        // die Mach-Zahl der Front über dem Überdruck-Verhältnis Δp ÷ p0 (Rankine–Hugoniot)
        function frontMach(dpP0) {
            return Math.sqrt(1 + ((DRUCK.gamma + 1) / (2 * DRUCK.gamma)) * dpP0);
        }
        var FRONT = (function () {
            var n = 240, T = new Float64Array(n + 1), q = Math.pow(DRUCK.zMax / DRUCK.zMin, 1 / n), z = DRUCK.zMin, s = 0;
            var f = function (x) { return 1 / frontMach(ueberdruck(x)); };
            for (var i = 1; i <= n; i++) {
                var z1 = z * q;
                s += ((z1 - z) / 6) * (f(z) + 4 * f(0.5 * (z + z1)) + f(z1));
                T[i] = s;
                z = z1;
            }
            return { n: n, lnq: Math.log(q), T: T };
        })();
        function frontWeg(Z) {
            if (!(Z > DRUCK.zMin)) return 0;
            var f = Math.log(Z / DRUCK.zMin) / FRONT.lnq, i = Math.floor(f);
            if (i >= FRONT.n) return FRONT.T[FRONT.n] + (Z - DRUCK.zMax);
            return FRONT.T[i] + (FRONT.T[i + 1] - FRONT.T[i]) * (f - i);
        }
        // die Welle der Energie `energieJ` im Abstand R (m) → { W kg, Z, p0 Pa, dp Pa, impuls Pa·s, dauer s, ankunft s, mach,
        // wind m/s, weg m }; null ohne Energie oder Luft
        function druckwelle(energieJ, R, luft) {
            var W = energieJ / DRUCK.tntJ;
            if (!(W > 0) || !(R >= 0) || !luft || !(luft.rho > 0) || !(luft.c > 0)) return null;
            var w3 = Math.cbrt(W), Zr = R / w3, Z = Math.min(DRUCK.zMax, Math.max(DRUCK.zMin, Zr)), fern = Zr > DRUCK.zMax ? DRUCK.zMax / Zr : 1;
            var p0 = (luft.rho * luft.c * luft.c) / DRUCK.gamma, dp = ueberdruck(Z) * p0 * fern, i = impulsZ(Z) * w3 * fern;
            var mach = frontMach(dp / p0), fahrt = luft.rho * luft.c * mach;
            return { W: W, Z: Zr, p0: p0, dp: dp, impuls: i, dauer: (2 * i) / dp, ankunft: (frontWeg(Zr) * w3) / luft.c, mach: mach, wind: dp / fahrt, weg: i / fahrt };
        }
        var TAFEL = null;
        function druckTafel(luft) {
            if (!luft || !(luft.rho > 0) || !(luft.c > 0)) return null;
            if (TAFEL && TAFEL.rho === luft.rho && TAFEL.c === luft.c) return TAFEL;
            var n = FRONT.n, daten = new Float32Array(4 * (n + 1)), p0 = (luft.rho * luft.c * luft.c) / DRUCK.gamma;
            for (var i = 0; i <= n; i++) {
                var u = ueberdruck(DRUCK.zMin * Math.exp(i * FRONT.lnq)), imp = impulsZ(DRUCK.zMin * Math.exp(i * FRONT.lnq));
                daten[4 * i] = FRONT.T[i] / luft.c;
                daten[4 * i + 1] = imp / (luft.rho * luft.c * frontMach(u));
                daten[4 * i + 2] = (2 * imp) / (u * p0);
            }
            return (TAFEL = { rho: luft.rho, c: luft.c, n: n, zMin: DRUCK.zMin, lnq: FRONT.lnq, daten: daten });
        }
        var HALM_KAPPA = (function () {
            var lo = 1, hi = 2;
            for (var i = 0; i < 60; i++) {
                var m = 0.5 * (lo + hi);
                if (m * m * ((m * m) / 4 - (2 * m) / 3 + 0.5) > 1 / 6) hi = m;
                else lo = m;
            }
            return 0.5 * (lo + hi);
        })();
        function halmZahlen(z, bett, luft, takt) {
            if (!z || !(z.rho > 0) || !bett || !(bett.sigma > 0) || !(bett.tiefe > 0) || !luft || !(luft.rho > 0) || !(takt > 0)) return null;
            var lambda = (4 * z.rho) / (bett.sigma * luft.rho * DRUCK.cwBand), rueck = takt * Math.sqrt(lambda / (3 * bett.tiefe));
            return { laenge: bett.tiefe, mitnahme: lambda, traeg: HALM_KAPPA / bett.tiefe, rueck: rueck, ruhe: Math.sqrt(Math.PI / 2) / rueck };
        }
        function halmWinkel(A, weg, dauer, s, hz) {
            var k = A.min(A.max(A.div(s, A.max(dauer, A.k(1e-9))), A.k(0)), A.k(1));
            var theta0 = A.asin(A.tanh(A.mul(A.mul(weg, A.k(hz.traeg)), A.mul(k, A.sub(A.k(2), k)))));
            var w = A.max(A.sub(A.sqrt(theta0), A.mul(A.max(A.sub(s, dauer), A.k(0)), A.k(hz.rueck))), A.k(0));
            return A.mul(w, w);
        }
        // der Abstand (m), an dem der Überdruck der Welle auf `dp` Pa fällt (ohne `dp`: ihr Ende, `endePa`) — er fällt monoton
        function druckRadius(energieJ, luft, dp) {
            var W = energieJ / DRUCK.tntJ;
            if (!(W > 0) || !luft || !(luft.rho > 0) || !(luft.c > 0)) return 0;
            var ziel = (dp > 0 ? dp : DRUCK.endePa) / ((luft.rho * luft.c * luft.c) / DRUCK.gamma), lo = DRUCK.zMin, hi = DRUCK.zMax;
            if (ueberdruck(hi) >= ziel) return ((hi * ueberdruck(hi)) / ziel) * Math.cbrt(W);
            if (ueberdruck(lo) <= ziel) return lo * Math.cbrt(W);
            for (var k = 0; k < 60; k++) {
                var m = Math.sqrt(lo * hi);
                if (ueberdruck(m) > ziel) lo = m;
                else hi = m;
            }
            return Math.sqrt(lo * hi) * Math.cbrt(W);
        }
        // DER STAUB UNTER DER WELLE (druckwelle-bild, additiv — das Korn des Bodens aus demselben Gesetz): eine Decke aus losem
        //   Korn (Bindung „korn": die Krume, die Asche) hält bis zu ihrer Bruchfestigkeit σ_B zusammen; trägt die Welle am Ort
        //   mehr Überdruck, ist ihr Korn gelöst — jede andere Bindung hält (Faser: die Grasnarbe; Gestein). Was dann fliegt, gibt
        //   der Wind hinter der Front (`wind` und `weg` der Welle, dieselben Zahlen, die den Halm legen):
        //   DER SCHUB   die Luft reibt an der rauen Decke mit τ = ½ · c_f · ρ0 · u², c_f der voll rauen Platte (Prandtl–Schlichting,
        //               lokal: (2,87 + 1,58 · lg(x ÷ k))^(−2,5), x der Luft-Weg über dem Ort, k das Korn; gültig x ÷ k 10² … 10⁶ —
        //               Schlichting, Grenzschicht-Theorie, Kap. XXI). Über den Dreieck-Puls: ⅓ · c_f · ρ0 · u · ξ Impuls je Fläche.
        //   DAS KORN    eine Kugel der Dichte ρ und Dicke d nimmt das Tempo der Luft auf wie der Halm: nach dem Luft-Weg
        //               λ = 4 · ρ · d ÷ (3 · ρ0 · c_w) trägt sie die Hälfte (quadratischer Widerstand: v = u · ξ ÷ (ξ + λ)). c_w der
        //               Kugel nach Schiller & Naumann (1935): 24 ÷ Re · (1 + 0,15 · Re^0,687), Re = v · d ÷ ν, bis `reKugel`
        //               (dort steht die Ebene 0,47 des umströmten Balls).
        //   DIE MASSE   der Schub wird Impuls des Korns: last = ⅓ · c_f · ρ0 · (ξ + λ) kg/m² (langsames Korn: mehr Masse am
        //               selben Impuls).
        //   DIE WOLKE   das Korn fliegt, wenn sein Tempo sein Sink-Tempo übertrifft (Gewicht = Widerstand, derselbe c_w); sein
        //               Bremsweg in ruhender Luft, λ · ln(Tempo ÷ Sink-Tempo), ist der Radius der Wolke über seinem Ort. Sonst
        //               rollt es (null): die Krume von 2 mm fliegt so nicht, die Asche schon.
        //   DAS LICHT   ein Korn, groß gegen die Welle des Lichts, löscht das Licht seiner doppelten Fläche (Q = 2):
        //               km = 3 ÷ (ρ · d) m²/kg.
        //   staubLast(w, z, korn, luft) → null | { last kg/m², tempo m/s, sinken m/s, wolke m, km m²/kg, mitnahme m } — w die
        //     Welle am Ort (`druckwelle`), z die Zeile der Decke, korn m (die Körnung, die der Wirt zur Zeile trägt). `nyLuft`:
        //     die kinematische Zähigkeit der Luft bei 20 °C (m²/s); die Schwere ist die des Kerns (`SEIL_GESETZ.schwere`).
        function kugelCw(v, d) {
            var Re = Math.min(DRUCK.reKugel, Math.max(1e-6, (v * d) / DRUCK.nyLuft));
            return (24 / Re) * (1 + 0.15 * Math.pow(Re, 0.687));
        }
        function staubLast(w, z, korn, luft) {
            if (!w || !z || z.bindung !== "korn" || !(z.sigB > 0) || !(z.rho > 0) || !(korn > 0) || !luft || !(luft.rho > 0)) return null;
            if (!(w.dp >= z.sigB) || !(w.wind > 0) || !(w.weg > 0)) return null;
            var k = (4 * z.rho * korn) / (3 * luft.rho), gk = SEIL_GESETZ.schwere * k, sinken = Math.sqrt(gk / kugelCw(Infinity, korn));
            for (var i = 0; i < 40; i++) sinken = Math.sqrt(gk / kugelCw(sinken, korn));
            var mitnahme = k / kugelCw(w.wind, korn), tempo = (w.wind * w.weg) / (w.weg + mitnahme);
            if (!(tempo > sinken)) return null;
            var reib = Math.pow(2.87 + 1.58 * Math.log10(Math.min(1e6, Math.max(100, w.weg / korn))), -2.5);
            return { last: (reib * luft.rho * (w.weg + mitnahme)) / 3, tempo: tempo, sinken: sinken, wolke: (k / kugelCw(tempo, korn)) * Math.log(tempo / sinken), km: 3 / (z.rho * korn), mitnahme: mitnahme };
        }
        var BETA = {};
        function plattenBeta(lang, kurz) {
            var a = Math.max(lang, kurz) / Math.min(lang, kurz), key = Math.round(Math.min(a, 50) * 100), beta = BETA[key];
            if (beta !== undefined) return beta;
            var sx = 0, sy = 0;
            a = key / 100;
            for (var m = 1; m < 60; m += 2)
                for (var n = 1; n < 60; n += 2) {
                    var k = (m * m) / (a * a) + n * n, s = ((m + n) / 2) % 2 ? 1 : -1;
                    sx += (s * ((m * m) / (a * a) + DRUCK.nu * n * n)) / (m * n * k * k);
                    sy += (s * ((DRUCK.nu * m * m) / (a * a) + n * n)) / (m * n * k * k);
                }
            return (BETA[key] = (96 / Math.pow(Math.PI, 4)) * Math.max(sx, sy));
        }
        function stossFaktor(u) {
            if (!(u > 0)) return 0;
            if (u < 0.01) return u / 2;
            return u >= 2.331122 ? 2 * (1 - Math.atan(u) / u) : Math.sqrt(1 - (2 * Math.sin(u)) / u + (2 * (1 - Math.cos(u))) / (u * u));
        }
        function plattenLast(z, lang, kurz, dick, dp, dauer) {
            if (!z || !(z.sigB > 0) || !(z.E > 0) || !(z.rho > 0) || !(dick > 0) || !(kurz > 0) || !(lang > 0) || !(dp > 0)) return 0;
            var a = Math.max(lang, kurz), b = Math.min(lang, kurz), D = (z.E * dick * dick * dick) / (12 * (1 - DRUCK.nu * DRUCK.nu));
            var omega = Math.PI * Math.PI * (1 / (a * a) + 1 / (b * b)) * Math.sqrt(D / (z.rho * dick));
            return (plattenBeta(a, b) * dp * stossFaktor(omega * dauer) * (b / dick) * (b / dick)) / z.sigB;
        }
        // DER BRUCH DER PLATTE (`plattenBruch`, druckwelle-bild, additiv): DER RISS IST DIE ENERGIE. Die Dehnungs-Energie der Platte
        //   am Bruch wächst mit dem Quadrat ihrer Last (σ² ÷ 2E); sie wird Riss-Fläche (Griffith: je Fläche des Risses eine feste
        //   Energie) — die Riss-Länge ist L = L₁ · last², L₁ = lang + kurz das Kreuz der Mittellinien: das Bild der Platte, die
        //   gerade bricht (last 1: vier Stücke, auch der lange Streifen). Die Risse teilen sie in möglichst quadratische Zellen
        //   der Kante e: 2 · lang · kurz ÷ e − (lang + kurz) = L → e = 2 · lang · kurz ÷ ((lang + kurz) · (1 + last²)). Die kurze
        //   Achse zuerst (ihre Schnitte sind die langen): n_kurz = kurz ÷ e gerundet; die lange trägt, was vom Riss bleibt:
        //   n_lang = 1 + (L − (n_kurz − 1) · lang) ÷ kurz gerundet — die Riss-Länge des Gitters trifft L auf einen halben Schnitt
        //   der kurzen Seite. Je Achse mindestens 2 (das Kreuz), höchstens Maß ÷ dick (die Scherbe bleibt Platte) und `achse`
        //   (so fein trägt der Rufer sie); über `gesamt` Stücken fällt je ein Schnitt der feineren Achse, bis das Gitter passt
        //   (nie unter das Kreuz).
        //   DIE SCHNITTE LIEGEN, WO DIE ENERGIE LIEGT: die Biege-Spannung der Grundform der gelenkigen Platte fällt zum Rand wie
        //   sin(π · x ÷ a), ihre Energie wie sin² — F(x) = x/a − sin(2π · x/a) ÷ 2π; der k-te Schnitt liegt bei F = k ÷ n (die
        //   Mitte zerspringt fein, der Rand bleibt grob; die Drill-Energie der Ecken zählt das Gesetz nicht).
        //   plattenBruch(lang, kurz, dick, last, achse, gesamt) → { lang: [0 … 1], kurz: [0 … 1] } die Schnitt-Stellen je Achse als
        //     Anteil ihres Maßes (n + 1 Werte), oder null (last < 1: die Platte steht). `achse` und `gesamt` sind Zahlen des
        //     Rufers — ohne Wort (undefined) frei; eine Zahl gilt, auch 0 und darunter: dann bleibt das Kreuz.
        var SCHNITT = {};
        function bruchSchnitte(n) {
            if (SCHNITT[n]) return SCHNITT[n];
            var s = [0];
            for (var k = 1; k < n; k++) {
                // die Grundform ist spiegelgleich: die Mitte liegt in der Mitte, die zweite Hälfte ist das Spiegelbild der ersten
                if (2 * k >= n) {
                    s.push(2 * k === n ? 0.5 : 1 - s[n - k]);
                    continue;
                }
                var lo = 0, hi = 0.5;
                for (var i = 0; i < 48; i++) {
                    var m = 0.5 * (lo + hi);
                    if (m - Math.sin(2 * Math.PI * m) / (2 * Math.PI) < k / n) lo = m;
                    else hi = m;
                }
                s.push(0.5 * (lo + hi));
            }
            s.push(1);
            return (SCHNITT[n] = s);
        }
        function plattenBruch(lang, kurz, dick, last, achse, gesamt) {
            if (!(last >= 1) || !(lang > 0) || !(kurz > 0) || !(dick > 0)) return null;
            var a = Math.max(lang, kurz), b = Math.min(lang, kurz), L = (a + b) * last * last;
            var zahl = function (n, m) {
                n = Math.min(Math.max(2, Math.round(n)), Math.max(2, Math.floor(m / dick)));
                return typeof achse === "number" ? Math.min(n, Math.max(2, Math.floor(achse))) : n;
            };
            var nb = zahl(((a + b) * (1 + last * last)) / (2 * a), b), na = zahl(1 + (L - (nb - 1) * a) / b, a);
            if (typeof gesamt === "number")
                while (na * nb > gesamt && (na > 2 || nb > 2)) {
                    if (na >= nb) na--;
                    else nb--;
                }
            return { lang: bruchSchnitte(na), kurz: bruchSchnitte(nb) };
        }
        // DIE ANKER DER WELLE (IATG 01.80, Kingery–Bulmash-Werte der Halbkugel am Boden — hier als freie Ladung der 1,8-fachen
        // Masse gerechnet): [kg, m, Δp bar, Impuls bar·ms, Ankunft ms | null]. → je Anker die Abweichung des Gesetzes in % in der
        // Norm-Luft (ρ 1,225 kg/m³, c 340,3 m/s); die Linse hält die Bänder (gate:gegenstand-stoff, Selbsttest — `welle`: das
        // Gesetz, das sie prüft, ohne Wort `druckwelle`; ihre Mutante reicht ein verdorbenes).
        var ANKER = [[1000, 222, 0.054, 1.43, null], [1000, 50, 0.43, 5.9, 82.4], [10000, 50, 2.02, 25.2, 48.1], [100000, 50, 11.5, 106, 24.8]];
        function ankerAbweichung(welle) {
            var gesetz = welle || druckwelle;
            var pct = function (ist, soll) { return soll === null ? null : (ist / soll - 1) * 100; };
            return ANKER.map(function (A) {
                var w = gesetz(A[0] * 1.8 * DRUCK.tntJ, A[1], { rho: 1.225, c: 340.3 });
                return { kg: A[0], m: A[1], Z: w.Z, dp: pct(w.dp / 1e5, A[2]), impuls: pct(w.impuls / 100, A[3]), ankunft: pct(w.ankunft * 1e3, A[4]) };
            });
        }
        // DIE EINE MISCH-REGEL (partielle Additivität): je Spalte wird gemittelt, was sich in der Mischung ADDIERT —
        //   das Volumen (ρ = 1 / Σ w/ρ, Amagat · Vegard) und daraus die Volumen-Anteile φ,
        //   die Wärme je Masse (c = Σ w·c, Kopp-Neumann),
        //   Steifigkeit und Nachgiebigkeit (E = ½ (Σ φ·E + 1 / Σ φ/E), Voigt-Reuss-Hill),
        //   die Fließ-Spannung der Phasen (σ = Σ φ·σ) plus die Härtung der gelösten Atome (Σ loest · √x, Fleischer),
        //   die Brechkraft (n − 1 = Σ φ · (n − 1), Gladstone-Dale: die Brechkraft je Masse ist die Konstante des Stoffs) an
        //   den Linien F, d und C — aus ihnen die Abbe-Zahl der Mischung.
        function mische(def, spalte) {
            var k, w, sumV = 0, phi = {}, mol = {}, sumMol = 0, T = def.teile;
            for (k in T) sumV += T[k] / zeile(k).rho;
            for (k in T) phi[k] = T[k] / zeile(k).rho / sumV;
            var v = 0, r = 0;
            if (spalte === "rho") return 1 / sumV;
            if (spalte === "c") {
                for (k in T) v += T[k] * zeile(k).c;
                return v;
            }
            if (spalte === "E") {
                for (k in T) (v += phi[k] * zeile(k).E), (r += phi[k] / zeile(k).E);
                return 0.5 * (v + 1 / r);
            }
            if (spalte === "sigY" || spalte === "sigB") {
                for (k in T) v += phi[k] * zeile(k)[spalte];
                if (def.loest) {
                    for (k in T) sumMol += mol[k] = T[k] / molMasse(REIN[k][0]);
                    for (k in def.loest) v += def.loest[k] * Math.sqrt(mol[k] / sumMol);
                }
                return v;
            }
            if (spalte === "n" || spalte === "abbe") {
                var nL = {};
                for (var L in LINIE) {
                    var s = 0;
                    for (k in T) {
                        w = brechzahl(zeile(k).n, zeile(k).abbe, LINIE[L]);
                        if (w === null) return null;
                        s += phi[k] * (w - 1);
                    }
                    nL[L] = 1 + s;
                }
                return spalte === "n" ? nL.d : (nL.d - 1) / (nL.F - nL.C);
            }
            // die Energie je Masse addiert sich nach Massen-Anteilen (q = Σ w·q; ohne einen Teil mit q trägt die Mischung keine)
            if (spalte === "q") {
                for (k in T) if (zeile(k).q > 0) v += T[k] * zeile(k).q;
                return v > 0 ? v : null;
            }
            return null;
        }
        var ZEILEN = {};
        function zeile(name) {
            var z = ZEILEN[name];
            if (!z) throw new Error("STOFF-GESETZ: der Stoff " + name + " trägt keine Zeile");
            return z;
        }
        // DIE BRECHZAHL FOLGT DER DICHTE (Gladstone-Dale, n − 1 ∝ ρ): die Zahl der Tafel gilt an der Dichte der Tafel (`an`) —
        // wer den Stoff verdichtet, bricht das Licht stärker; wer n setzt, setzt es an der Dichte von jetzt.
        function brechend(z) {
            var n0 = z.n, an = z.rho;
            Object.defineProperty(z, "n", {
                enumerable: true,
                get: function () {
                    if (!(an > 0)) an = z.rho;
                    return n0 === null || !(an > 0) || z.rho === an ? n0 : 1 + ((n0 - 1) * z.rho) / an;
                },
                set: function (v) { (n0 = v), (an = z.rho); }
            });
        }
        var FREIE_ELEKTRONEN = { metall: 1, karbid: 1, loesung: 1 };
        function klingend(z) {
            var metall;
            Object.defineProperty(z, "schall", { enumerable: true, get: function () { return schall(z.E, z.rho); } });
            Object.defineProperty(z, "metall", {
                enumerable: true,
                get: function () { return metall === undefined ? FREIE_ELEKTRONEN[z.bindung] || 0 : metall; },
                set: function (v) { metall = +v; }
            });
        }
        Object.keys(REIN).forEach(function (name) {
            var R = REIN[name], z = { name: name, formel: R[0], bindung: R[1], rhoVon: RHO_VON[name] || null };
            SPALTEN.forEach(function (s, i) { z[s] = R[i + 2] === undefined ? null : R[i + 2]; });
            brechend(z);
            klingend(z);
            ZEILEN[name] = z;
        });
        // DIE DICHTE EINES ANDEREN GESETZBUCHS (`rhoVon`): der Wirt verbindet die Spalte mit ihrer Quelle (ein Zugriff)
        function verbinde(name, zugriff) {
            var z = zeile(name);
            if (!z.rhoVon || name === "holz") throw new Error("STOFF-GESETZ: die Dichte von " + name + " ist Eintrag dieser Tafel");
            Object.defineProperty(z, "rho", { enumerable: true, configurable: true, get: zugriff.get, set: zugriff.set });
        }
        // die gemischte Zeile: jede Spalte der Regel ist ein Zugriff — sie folgt ihren Teilen sofort; wer sie setzt, eicht sie
        // (das Verhältnis zum Wert der Regel bleibt an der Zeile, die Teile ziehen sie weiter mit)
        Object.keys(MISCH).forEach(function (name) {
            var def = MISCH[name], z = { name: name, teile: def.teile, bindung: def.bindung, rhoVon: null }, eich = {};
            if (def.C !== undefined) z.C = def.C;
            SPALTEN.forEach(function (s) {
                if (def.eigen && s in def.eigen) return void (z[s] = def.eigen[s]);
                Object.defineProperty(z, s, {
                    enumerable: true,
                    get: function () {
                        var v = mische(def, s);
                        return v === null || eich[s] === undefined ? v : v * eich[s];
                    },
                    set: function (v) { eich[s] = +v / mische(def, s); }
                });
            });
            klingend(z);
            ZEILEN[name] = z;
        });
        // der Gefrierpunkt des Wassers IST die Phasen-Grenze des Eises (EINE Zahl an zwei Zeilen)
        Object.defineProperty(ZEILEN.eis, "tSchmelz", { enumerable: true, get: function () { return ZEILEN.wasser.tSchmelz; }, set: function (v) { ZEILEN.wasser.tSchmelz = v; } });
        // ════ DAS HOLZ (baukasten-holz K1) — EIN Werkstoff, viele Arten: die Zeile der Art trägt Physik UND Bild ════
        //   `holz` ist der Name der Vorgabe-Art (jeder Aufrufer, der „holz“ sagt, liest die Zeile der Eiche — Spalte für Spalte ein
        //   Zugriff, kein Zwilling). Das BILD der Art: die Farbe der frisch gehobelten Fläche in CIELAB (D65), gemessen —
        //   Eiche L* 68,1 a* 10,2 b* 21,4 (Dzurenda 2018, BioResources 13(1) 1525, Tab. 3, unbehandelt) · Buche 75,96 · 6,62 · 17,63
        //   (Liu, Keller u. a. 2005, „Studies on European beech, Part 1“, Kernholz-frei) · Fichte 84,16 · 3,72 · 19,54 und Kiefer
        //   81,19 · 3,65 · 23,93 (Oberhofnerová u. a. 2017, Maderas 19(4), Tab. 1, vor der Bewitterung) · Lärche L* 71 (Kržišnik u. a.
        //   2018, Forests 9(8) 488 — der Literaturwert am Beginn; a*, b* ohne Quelle) · Esche ohne Quelle (hell, „light brown“).
        //   DIE MASERUNG der Art (`maser`): Jahrring-Breite `ring` (m) und der Kontrast Früh- gegen Spätholz `kontrast` (Anteil der
        //   Helligkeit) — ringporig/Nadelholz kräftig, zerstreutporig (Buche) schwach; `fleder` die Fladerung des Tangentialschnitts
        //   [quer, längs] in m (3–6 cm × 0,5–1,5 m, die Zahl des Fachwerk-Gefüges; Holzbau-Handbuch). Ring und Kontrast ohne Quelle.
        //   Die Shader bleiben je Ort (der Kern meshfrei, der Stoff der Welt in TSL), ihre Zahlen kommen von hier (`holzMaser`).
        //   DIE BEHANDLUNG ist keine Zeile, sie ist eine Ableitung der Zeile (`holzBild`): roh · geölt (Leinöl feuert an: dunkler
        //   und satter — qualitativ gemessen an Leinöl auf Buche und Fichte, die Zahl ohne Quelle) · geteert, gekalkt und die
        //   Anstriche (Falunrot, Ochsenblut, Umbra) decken die Fläche mit ihrem Pigment (Lab, ohne Messung: die Töne der Paletten
        //   bis K1) · verwittert (das Silber des bewitterten Holzes, USDA Wood Handbook 2021 Kap. 16, Feist 1983: sRGB 0x6b665e, das
        //   Grau-Ende L* 53–57 nach Kržišnik 2018: Fichte ΔL* 26,5 in vier Jahren). DAS ALTER unter Dach dunkelt das Holz nach
        //   (Licht + Oxidation: Vergilben) — L* sinkt um den Anteil `nach.anteil` 0,32, Zeitmaß `nach.jahre` 25 a: ohne Quelle (die Eiche
        //   endet bei L* 46, der Zahl, die das Haus-Buch als `STOFF_ALTER.holz.dunkel` trug; jede Art behält ihren Abstand). Ohne Wort steht ein Holz im Alter des Bestands
        //   (`bestand` 100 a). Eine Spec ist "art:behandlung" (Teile ohne Wort: die Vorgabe) — EIN Schlüssel für Haus, Wagen,
        //   Werkstatt, Arena.
        var HOLZ = {
            vorgabe: "eiche",
            // ohne Wort ist ein Holz im Gebrauch geölt (Leinöl, Wachs: das Möbel, das Werkzeug, der Wagen — ohne Quelle)
            behandlung: "geoelt",
            bestand: 100,
            arten: {
                eiche: { lab: [68.1, 10.2, 21.4], maser: { ring: 0.003, kontrast: 0.12, fleder: [0.045, 0.9] } },
                buche: { lab: [75.96, 6.62, 17.63], maser: { ring: 0.003, kontrast: 0.05, fleder: [0.03, 0.6] } },
                esche: { lab: [78, 5, 18], maser: { ring: 0.003, kontrast: 0.12, fleder: [0.045, 0.9] } },
                fichte: { lab: [84.16, 3.72, 19.54], maser: { ring: 0.004, kontrast: 0.18, fleder: [0.05, 1.1] } },
                kiefer: { lab: [81.19, 3.65, 23.93], maser: { ring: 0.004, kontrast: 0.2, fleder: [0.05, 1.0] } },
                laerche: { lab: [71, 9, 24], maser: { ring: 0.003, kontrast: 0.22, fleder: [0.045, 1.0] } }
            },
            nach: { anteil: 0.32, jahre: 25 },
            // das Öl: L* × `L`, Chroma × `chroma`, die Rauheit der geölten Fläche `rauheit` (die Zahl des Schafts der Schmiede bis K1)
            oel: { L: 0.78, chroma: 1.1, rauheit: 0.66 },
            silber: 0x6b665e,
            // das Wetter: 95 % des Grau nach `jahre` (Gang 1 − e^(−3t/jahre)), das Grau-Ende L* `hell` (Kržišnik 2018); über die
            // Jahrhunderte dunkelt das Grau nach L* `dunkel` in `dunkelJahre` (ohne Messung, die Zahl des Haus-Buchs)
            wetter: { jahre: 4, hell: [53, 57], dunkel: 46, dunkelJahre: 250 },
            // die deckenden Behandlungen: das Pigment in Lab und der Anteil, den es deckt
            decke: {
                geteert: { lab: [22, 6, 12], deckung: 0.9 },
                gekalkt: { lab: [92, 0, 5], deckung: 0.85 },
                falunrot: { lab: [38.1, 38.7, 30.7], deckung: 0.95 },
                ochsenblut: { lab: [30, 28, 20], deckung: 0.9 },
                umbra: { lab: [31.3, 5.5, 15.3], deckung: 0.85 },
                // GERÄUCHERT: das Holz, das Jahrzehnte im feuchten Halbdunkel unter dem Rauch der Räucherstäbchen steht (die Halle der Ahnen,
                // Ref 003 fernost: Kiefer graubraun, kaum farbig) — Ruß und Schmutz im vergrauten Holz decken es wie ein Anstrich ohne Farbe;
                // Lab des Belags am Foto gestellt (OHNE Messung), über der Kiefer im Bestand L* 32 · a* 2,3 · b* 7
                // `innen`: der Belag liegt auf jeder Seite des Holzes — der Rauch steht IM Raum; das Haus-Buch hebt die Innenseite eines
                // solchen Holzes nicht ins Band des frischen Holzes (fachwerk `innenTon`)
                geraeuchert: { lab: [28, 2, 4], deckung: 0.85, innen: true }
            },
            behandlungen: ["roh", "geoelt", "geteert", "gekalkt", "falunrot", "ochsenblut", "umbra", "verwittert", "geraeuchert"]
        };
        Object.keys(HOLZ.arten).forEach(function (a) { if (!ZEILEN[a]) throw new Error("STOFF-GESETZ: die Holzart " + a + " trägt keine Zeile"); });
        // `holz` IST die Vorgabe-Art in ihrer Vorgabe-Behandlung: jede Spalte ein Zugriff auf ihre Zeile (wer `holz` setzt, setzt die
        // Eiche) — nur die Rauheit ist die der behandelten Fläche (geölt: `HOLZ.oel.rauheit`, sonst die Zeile), dieselbe Zahl, die
        // `holzBild("holz")` dem Bild gibt (bis dahin las der Welt-Stoff die rohe Spalte 0,84 unter der Farbe des geölten Holzes)
        ZEILEN.holz = (function () {
            var z = { name: "holz", art: HOLZ.vorgabe, rhoVon: null };
            var oel = function () { return HOLZ.behandlung === "geoelt"; };
            ["formel", "bindung"].concat(SPALTEN, ["schall", "metall"]).forEach(function (k) {
                if (k === "rauheit")
                    return Object.defineProperty(z, k, { enumerable: true, get: function () { return oel() ? HOLZ.oel.rauheit : ZEILEN[HOLZ.vorgabe].rauheit; }, set: function (v) { if (oel()) HOLZ.oel.rauheit = v; else ZEILEN[HOLZ.vorgabe].rauheit = v; } });
                Object.defineProperty(z, k, { enumerable: true, get: function () { return ZEILEN[HOLZ.vorgabe][k]; }, set: function (v) { ZEILEN[HOLZ.vorgabe][k] = v; } });
            });
            return z;
        })();
        // ════ DIE FARBE DER ZEILE (einheit 7, same.physik.stoffe) — die Albedo (bei Metallen F0) linear, je Zeile gemessen:
        //   ferrit · kupfer · knochen · glut nach physicallybased.info (Palmqvist 2023, CC0: Iron F0 0,530 · 0,513 · 0,494 —
        //   Copper 0,932 · 0,623 · 0,522 aus den optischen Konstanten; Bone 0,793 · 0,793 · 0,664; Charcoal 0,02), das Zinn und
        //   die Zinn-Bronze nach Mödlinger, Kuijpers, Braekmans & Berger 2017 (J. Archaeol. Sci. 88, 14–23, Tab. 1: CIELAB mit
        //   Glanz, Minolta CM-2600d — Cu 87,9 · 14,3 · 15,6, CuSn11 88,7 · 5,9 · 20,7, CuSn12,7 84,9 · 5,5 · 19,7, Sn 92,0 · −0,4 ·
        //   3,3). Eine Messreihe (`reihe`) liest die Farbe am Anteil ihres Teils in der Zeile (die Bronze: 12 % Zinn, zwischen
        //   ihren Gliedern linear in Lab). DIE MATRIX SPIEGELT: eine Mischung ohne eigene Messung trägt die Farbe ihres größten
        //   Teils (Stahl und Schmiede-Eisen: Ferrit zu 85–96 %) — ohne gemessenen Teil keine Farbe (Glas, Erz: null).
        var FARBE = {
            ferrit: { lin: [0.53, 0.513, 0.494] },
            kupfer: { lin: [0.932, 0.623, 0.522] },
            zinn: { lab: [92.0, -0.4, 3.3] },
            knochen: { lin: [0.793, 0.793, 0.664] },
            glut: { lin: [0.02, 0.02, 0.02] },
            bronze: { reihe: "zinn", lab: [[0, [87.9, 14.3, 15.6]], [6, [89.0, 9.4, 18.6]], [7.3, [88.7, 8.0, 18.8]], [9.5, [88.7, 7.8, 19.0]], [11, [88.7, 5.9, 20.7]], [12.7, [84.9, 5.5, 19.7]], [16.3, [86.7, 5.2, 16.9]]] }
        };
        function farbe(name) {
            var F = FARBE[name], def = MISCH[name];
            if (F && F.lin) return F.lin.slice();
            if (F && !F.reihe) return labLin(F.lab);
            if (F) {
                var x = def.teile[F.reihe] * 100, R = F.lab;
                for (var i = 1; i < R.length; i++)
                    if (x >= R[i - 1][0] && x <= R[i][0]) {
                        var t = (x - R[i - 1][0]) / (R[i][0] - R[i - 1][0]);
                        return labLin([0, 1, 2].map(function (k) { return R[i - 1][1][k] + (R[i][1][k] - R[i - 1][1][k]) * t; }));
                    }
                throw new Error("STOFF-GESETZ: " + name + " mit " + x + " % " + F.reihe + " liegt außerhalb seiner Messreihe");
            }
            if (!def) return null;
            var gross = null;
            for (var k in def.teile) if (gross === null || def.teile[k] > def.teile[gross]) gross = k;
            return farbe(gross);
        }
        // CIELAB (D65) → lineares sRGB, geklemmt (IEC 61966-2-1, CIE 15:2004)
        function labLin(lab) {
            var fi = function (t) { return t > 6 / 29 ? t * t * t : 3 * (6 / 29) * (6 / 29) * (t - 4 / 29); };
            var fy = (lab[0] + 16) / 116, X = 0.95047 * fi(fy + lab[1] / 500), Y = fi(fy), Z = 1.08883 * fi(fy - lab[2] / 200);
            return [3.2404542 * X - 1.5371385 * Y - 0.4985314 * Z, -0.969266 * X + 1.8760108 * Y + 0.041556 * Z, 0.0556434 * X - 0.2040259 * Y + 1.0572252 * Z].map(function (v) { return Math.max(0, Math.min(1, v)); });
        }
        function linLab(c) {
            var f = function (t) { return t > Math.pow(6 / 29, 3) ? Math.cbrt(t) : t / (3 * (6 / 29) * (6 / 29)) + 4 / 29; };
            var X = (0.4124564 * c[0] + 0.3575761 * c[1] + 0.1804375 * c[2]) / 0.95047, Y = 0.2126729 * c[0] + 0.7151522 * c[1] + 0.072175 * c[2], Z = (0.0193339 * c[0] + 0.119192 * c[1] + 0.9503041 * c[2]) / 1.08883;
            return [116 * f(Y) - 16, 500 * (f(X) - f(Y)), 200 * (f(Y) - f(Z))];
        }
        function hexLin(h) {
            return [(h >> 16) & 255, (h >> 8) & 255, h & 255].map(function (v) { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
        }
        function linHex(c) {
            var h = 0;
            for (var k = 0; k < 3; k++) { var v = c[k] <= 0.0031308 ? c[k] * 12.92 : 1.055 * Math.pow(c[k], 1 / 2.4) - 0.055; h = h * 256 + Math.max(0, Math.min(255, Math.round(v * 255))); }
            return h;
        }
        // die Spec "art:behandlung" → { art, beh } (ohne Art die Vorgabe, `holz` ist die Vorgabe); ein unbekanntes Wort bricht laut
        function holzSpec(spec) {
            var t = String(spec == null ? "" : spec).split(":"), art = t[0] || HOLZ.vorgabe, beh = t[1] || HOLZ.behandlung;
            if (art === "holz") art = HOLZ.vorgabe;
            if (!HOLZ.arten[art]) throw new Error("HOLZ: die Art „" + art + "“ steht nicht in der Tafel (" + Object.keys(HOLZ.arten).join(" · ") + ")");
            if (HOLZ.behandlungen.indexOf(beh) < 0) throw new Error("HOLZ: die Behandlung „" + beh + "“ kennt das Gesetz nicht (" + HOLZ.behandlungen.join(" · ") + ")");
            return { art: art, beh: beh };
        }
        // DAS BILD EINES HOLZES: Art × Behandlung × Alter (Jahre unter Dach; ohne Wort der Bestand) → { lab, lin, hex, rauheit }
        function holzBild(spec, alter) {
            var s = holzSpec(spec), A = HOLZ.arten[s.art], t = alter == null ? HOLZ.bestand : Math.max(0, +alter);
            if (s.beh === "verwittert") {
                var si = hexLin(HOLZ.silber), sL = linLab(si), L0 = 0.5 * (HOLZ.wetter.hell[0] + HOLZ.wetter.hell[1]);
                var lv = labLin([L0, sL[1], sL[2]]);
                return { art: s.art, beh: s.beh, lab: [L0, sL[1], sL[2]], lin: lv, hex: linHex(lv), rauheit: ZEILEN[s.art].rauheit };
            }
            var g = 1 - Math.exp(-t / HOLZ.nach.jahre);
            var lab = [A.lab[0] * (1 - HOLZ.nach.anteil * g), A.lab[1], A.lab[2]], rau = ZEILEN[s.art].rauheit;
            if (s.beh === "geoelt") (lab = [lab[0] * HOLZ.oel.L, lab[1] * HOLZ.oel.chroma, lab[2] * HOLZ.oel.chroma]), (rau = HOLZ.oel.rauheit);
            var D = HOLZ.decke[s.beh];
            if (D) lab = [0, 1, 2].map(function (i) { return lab[i] + (D.lab[i] - lab[i]) * D.deckung; });
            var lin = labLin(lab);
            return { art: s.art, beh: s.beh, lab: lab, lin: lin, hex: linHex(lin), rauheit: rau };
        }
        // eine deckende Behandlung über einer gegebenen Farbe (linear): der Teer der Kirche über dem Holz des Wetters
        function holzDecke(lin, beh) {
            var D = HOLZ.decke[beh];
            if (!D) throw new Error("HOLZ: „" + beh + "“ ist keine deckende Behandlung (" + Object.keys(HOLZ.decke).join(" · ") + ")");
            var lab = linLab(lin);
            return labLin([0, 1, 2].map(function (i) { return lab[i] + (D.lab[i] - lab[i]) * D.deckung; }));
        }
        // die Maserung der Art (die Zahlen jedes Maser-Shaders) und die Zeile ihrer Physik
        function holzMaser(spec) { return HOLZ.arten[holzSpec(spec).art].maser; }
        // das Bild EINES Stücks: die Art im Wurf seiner Nummer `k` (L* ± streu), `stirn` das Stirnholz → hex (sRGB)
        function holzStueck(spec, k, stirn) {
            var b = holzBild(spec), h = Math.imul((k | 0) ^ 0x2545f491, 0x9e3779b1);
            h ^= h >>> 15; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13;
            var f = (1 + HOLZ.stueck.streu * ((((h >>> 0) & 0xffff) / 0x8000) - 1)) * (stirn ? HOLZ.stueck.stirn : 1);
            return linHex(labLin([b.lab[0] * f, b.lab[1], b.lab[2]]));
        }
        // DIE WAHL DER ART (baukasten-holz K3) — das Holz steht beim BAUTEIL, nicht beim Geschmack: je Verwendung die Art des Handwerks
        //   und ihre Gebrauchsklasse `gk` (DIN 68800-1 / EN 335: 0 innen trocken · 2 unter Dach · 3 außen ohne Erdkontakt · 4 im
        //   Erdkontakt). Die Art muss ihre Klasse tragen: die natürliche Dauerhaftigkeit `dk` des Kernholzes (EN 350-2: Eiche 2 ·
        //   Lärche 3–4 · Kiefer 3–4 · Fichte 4 · Buche 5 · Esche 5; 1 sehr dauerhaft … 5 nicht dauerhaft) — im Erdkontakt (gk 4) steht
        //   ungeschützt nur dk ≤ 2, sonst trägt das Teil Teer (außen, gk 3, trägt der konstruktive Schutz jede Klasse: die Fichte
        //   der Schalung vergraut, sie fault nicht). Das Rad des Wagners: Nabe Ulme, Speiche Eiche, Felge Esche (Wikipedia „Wheelwright“: „elm for the nave,
        //   oak for the spokes and ash for the felloes“) — die Ulme trägt keine Zeile, die Nabe steht bis dahin in Buche (zerstreutporig,
        //   zäh; Grok 11 ausstehend), die Deichsel in Esche (zäh, federnd; Grok 11 ausstehend). DIE BEHANDLUNG aus der Lage: innen
        //   (gk 0) roh oder geölt, wie das Handwerk sagt · unter Dach (gk 2) roh · außen (gk 3) verwittert, wo das Handwerk nichts
        //   aufträgt · im Erdkontakt (gk 4) geteert.
        HOLZ.dk = { eiche: 2, laerche: 3, kiefer: 3, fichte: 4, buche: 5, esche: 5 };
        HOLZ.verwendung = {
            schwelle: { art: "eiche", gk: 4 },
            staender: { art: "eiche", gk: 3, beh: "umbra" },
            sparren: { art: "fichte", gk: 2 },
            diele: { art: "fichte", gk: 0, beh: "roh" },
            wandbrett: { art: "fichte", gk: 3 },
            kiste: { art: "fichte", gk: 0, beh: "roh" },
            truhe: { art: "eiche", gk: 0, beh: "geoelt" },
            bank: { art: "eiche", gk: 3, beh: "geoelt" },
            daube: { art: "eiche", gk: 0, beh: "roh" },
            felge: { art: "esche", gk: 0, beh: "geoelt" },
            speiche: { art: "eiche", gk: 0, beh: "geoelt" },
            nabe: { art: "buche", gk: 0, beh: "geoelt" },
            deichsel: { art: "esche", gk: 0, beh: "geoelt" },
            kasten: { art: "fichte", gk: 0, beh: "geoelt" }, // der Kasten des Wagens ist geölt wie der Wagen (`behandlung`): roh lag er über dem Band des Holzes
            gestell: { art: "eiche", gk: 0, beh: "umbra" }
        };
        HOLZ.lage = { innen: 0, dach: 2, aussen: 3, erde: 4 };
        // DAS STÜCK (baukasten-holz K3): jedes Brett ist ein anderer Stamm — sein L* streut um den Anteil `streu` um die Art, und das
        //   Stirnholz (die Fläche quer zur Faser) saugt Licht und Öl und liest dunkler: L* × `stirn` (beide am Bild gestellt, ohne
        //   Messung — Grok 11 ausstehend). Der Wurf je Stück aus seiner Nummer.
        HOLZ.stueck = { streu: 0.06, stirn: 0.72 };
        // die Spec eines Bauteils "art:behandlung" — `lage` (innen · dach · aussen · erde) setzt die Gebrauchsklasse um, sonst die
        // der Verwendung; die Behandlung der Verwendung gilt, solange die Lage sie trägt (eine deckende immer). `auftrag` ist die
        // Behandlung, die der Bauherr aufträgt (die Kultur des Hauses: Falunrot, Umbra, Öl, roh) — sie ersetzt die der Verwendung und
        // steht unter derselben Lage: wer außen roh lässt, dessen Brett vergraut (Fichte roh trüge Y 0,257, über dem Band der Holz-
        // Klasse ≤ 0,25 aus diag-albedo-zensus; verwittert 0,229)
        function holzWahl(teil, lage, auftrag) {
            var V = HOLZ.verwendung[teil];
            if (!V) throw new Error("HOLZ: die Verwendung „" + teil + "“ steht nicht in der Tafel (" + Object.keys(HOLZ.verwendung).join(" · ") + ")");
            var gk = lage == null ? V.gk : HOLZ.lage[lage];
            if (gk == null) throw new Error("HOLZ: die Lage „" + lage + "“ kennt das Gesetz nicht (" + Object.keys(HOLZ.lage).join(" · ") + ")");
            if (auftrag != null && HOLZ.behandlungen.indexOf(auftrag) < 0) throw new Error("HOLZ: die Behandlung „" + auftrag + "“ kennt das Gesetz nicht (" + HOLZ.behandlungen.join(" · ") + ")");
            var beh = auftrag != null ? auftrag : V.beh || "roh", deckt = !!HOLZ.decke[beh];
            if (!deckt && gk >= 4 && HOLZ.dk[V.art] > 2) beh = "geteert";
            else if (!deckt && gk >= 3 && beh !== "geoelt") beh = "verwittert";
            return V.art + ":" + beh;
        }
        // DIE TRAGENDE LÄNGE eines Bretts (first principles, baukasten-holz K1): der Balken auf zwei Stützen unter der Last q (N/m je
        //   m Breite) biegt bis σ_B ÷ Sicherheit: M = q·L²/8 = σ·W, W = b·h²/6 → L = √(8·σ·h² ÷ (6·q)) je Meter Breite; die
        //   Durchbiegung L/300 (5·q·L⁴ ÷ (384·E·I)) begrenzt ebenso — das Kleinere. `sicher` des Rufers (Holz: 3).
        function holzSpann(spec, h, q, sicher) {
            var z = ZEILEN[holzSpec(spec).art], s = z.sigB / (sicher > 0 ? sicher : 3), I = (h * h * h) / 12;
            var Lb = Math.sqrt((8 * s * h * h) / (6 * q)), Ld = Math.cbrt((384 * z.E * I) / (5 * q * 300));
            return Math.min(Lb, Ld);
        }
        // ════ DAS GESETZ NASSER OBERFLÄCHEN (wetter.K2, seit einheit 6 im Kern: bis dahin `_naesseGesetz` des Wirts — kein Faden und
        //   kein Studio konnte es lesen) über einer Algebra A (k, mul, sub, mix: TSL-Knoten im Stoff der Welt, Zahlen im Ruf
        //   `stoffBild` und in jeder Linse): Albedo a, Rauheit r, Metall m, Nässe w 0 … 1, `pfuetze` (der ganz getränkte Grund unter
        //   der Pfütze, sonst null) → { faktor auf die Albedo, rauh }. Die Poren p = w · (1 − m): Metall dunkelt nie. Die Rauheit fällt
        //   auf `glatt` × sich (das Wasser füllt die Mikro-Facetten). Der Film fängt das Licht (Lekner & Dorf 1988, Appl. Opt. 27(7)
        //   1278: Wasser n 1,333, seine Reflexion für diffuses Licht von außen r_e 6,6 %, die innere r_i = 1 − (1 − r_e)/n²) — die Reihe
        //   der Rückwürfe im Film (1 − r_e)(1 − r_i)/(1 − r_i · a), `rueckwuerfe` Glieder (der Rest unter 1 % bis Albedo 1): Albedo
        //   0 … 1 → × 0,49 … 0,93. Das Band der Profis: nass/trocken des porösen Stoffs 0,2 … 1 je Kanal (Lagarde 2013, „Water drop 3b“,
        //   über die Messreihen von Gu u. a. 2006: das trocknende Holz × 0,82 · 0,58 · 0,38).
        var NASS = { glatt: 0.5, wasserN: 1.333, wasserR: 0.066, rueckwuerfe: 6 };
        function nass(A, albedo, rauh, metall, w, pfuetze) {
            var p = A.mul(w, A.sub(A.k(1), metall));
            if (pfuetze != null) p = A.mix(p, A.k(1), pfuetze);
            var r = A.mix(rauh, A.mul(rauh, A.k(NASS.glatt)), p);
            var ri = 1 - (1 - NASS.wasserR) / (NASS.wasserN * NASS.wasserN);
            var q = A.mul(albedo, A.k(ri));
            var reihe = A.k(1);
            for (var k = 0; k < NASS.rueckwuerfe; k++) reihe = A.sub(A.k(1), A.mul(A.mul(q, reihe), A.k(-1)));
            return { faktor: A.mix(A.k(1), A.mul(reihe, A.k((1 - NASS.wasserR) * (1 - ri))), p), rauh: r };
        }
        var ZAHL = { k: function (n) { return n; }, mul: function (x, y) { return x * y; }, sub: function (x, y) { return x - y; }, mix: function (x, y, t) { return x + (y - x) * t; } };
        // ════ DAS BILD EINES STOFFS (einheit 6) — EIN Ruf, den jedes Buch mit einer Zeile liest: der Name einer Zeile oder eine
        //   Holz-Spec „art:behandlung“ × Alter (Jahre; es wirkt, wo die Zeile ein Alters-Gesetz trägt: das Holz, `holzBild`) × Feuchte
        //   w 0 … 1 (`nass`) → { name, lin, hex, rauheit, metall }. Die Farbe trägt jede Zeile mit gemessener Farbe (die Holzarten,
        //   `HOLZ.arten.lab`; die Metalle, Knochen und Kohle, `FARBE`) — sonst lin und hex null, der Leser hält bis dahin seine Farbe,
        //   nie Rauheit oder Metall. Ein Name, den die Tafel nicht kennt, bricht laut (`zeile`, `holzSpec`).
        function stoffBild(spec, alter, feuchte) {
            var s = String(spec), holz = s.indexOf(":") >= 0 || s === "holz" || !!HOLZ.arten[s];
            var b = holz ? holzBild(s, alter) : null, z = holz ? ZEILEN[b.art] : zeile(s);
            var lin = b ? b.lin : farbe(z.name), rau = b ? b.rauheit : z.rauheit, met = z.metall;
            if (typeof rau !== "number" || !(rau >= 0)) throw new Error("STOFF-GESETZ: die Zeile " + s + " trägt keine Rauheit (das Bild des Stoffs)");
            var w = feuchte > 0 ? Math.min(1, +feuchte) : 0;
            if (w > 0) {
                if (lin) lin = lin.map(function (a) { return a * nass(ZAHL, a, rau, met, w, null).faktor; });
                rau = nass(ZAHL, 0, rau, met, w, null).rauh;
            }
            return { name: b ? b.art + ":" + b.beh : s, lin: lin, hex: lin ? linHex(lin) : null, rauheit: rau, metall: met };
        }
        // ════ DER VERSCHLEISS (patina1 8.12., die Achse „Verschleiß · Patina“ der Hülle; Schöpfer: „studio wächst zur einheit …
        //   die selben regler“) — EIN Gesetz, was Zeit, Wetter und Gebrauch an einem Stoff tun: Stoff × Alter (Jahre: das Jahr der
        //   Welt minus die Geburt des Werks, nie ein gehaltener Zähler) × Klima des Orts × Gebrauch → das Bild des gealterten Stoffs
        //   { lin, hex, rauheit, metall, glanz, anteil { rost, patina, grau, schmutz, moos, bleich }, rostUm, abtragUm }. Bis hier
        //   alterte nur das Holz (`holzBild`, unter Dach) und das Haus-Buch rechnete sein Grau daneben selbst (fachwerk `stoffAlter`);
        //   Fahrzeug und Gerät standen nach 80 Jahren wie am ersten Tag.
        //   DIE KLASSE liest der Stoff selbst: eine Zeile der Tafel (Eisen, Stahl, Blech, Ferrit → eisen · Kupfer, Bronze → kupfer ·
        //   Stein, Kalk, Erde → mineral · die Holzarten und Specs → holz · Leder, Knochen → faser) oder das Stoff-Wort eines Materials
        //   (`userData.__stoff`, das Wort, das gate:gegenstand-stoff schon urteilt: lack · metall · blank · buntmetall · holz · gummi ·
        //   kunststoff · polster · leder · schnur). Glas, Licht, Lehre und Ton altern nicht.
        //   DAS KLIMA DES ORTS (`klima`, patina6: EIN Eingang für Stoff, Haus und Siedlung) ist die Tafel, die der Wirt am Ort liest
        //   (gelaende-core `ortKlima`: winter, sommer °C, niederschlagMm) und was der Ort am Werk dazugibt — kuesteM (Meter bis zum
        //   Meer), sonne 0 … 1 (UV), aussen 0 … 1 (der Anteil der Fläche im Wetter; unter Dach 0); ein Labor darf die Größen des Stoffs
        //   (tC, rh, cl, so2) selbst nennen. `klimaStoff` rechnet daraus, was der Stoff liest: tC das Jahresmittel, rh die mittlere
        //   Feuchte aus der Wasser-Bilanz, cl und so2 die Ablagerung (mg/m²·d), nass (ISO-τ) und salz. Ohne Wort die Heimat.
        //   EISEN rostet nach dem Potenzgesetz D = r · tⁿ (µm): r die Rate des ersten Jahrs aus der Dosis-Wirkung der ISO 9223:2012 am
        //   Klima des Orts (`korrosionsRate`), n = 0,49 im Binnenland bis 0,73 an der Küste
        //   (Morcillo, Chico, Díaz, Cano, de la Fuente 2013, Corros. Sci. 77, 6–24: Mittel des Exponenten für Kohlenstoffstahl).
        //   Die Schicht deckt die Fläche zu 1 − e^(−D / sicht), `sicht` 5 µm — OHNE Messung (blanker Stahl ist im Freien nach Wochen
        //   braun). DER ROST IST EINE SCHICHT, KEIN TON (patina3; Dorsey & Hanrahan 1996: Patina als Schichtstapel): seine Albedo ist ein
        //   BAND der Eisenoxide (Scheinost & Schwertmann 1999, SSSAJ 63:1463, Tab. 3, Munsell-Median: Ferrihydrit 6.6YR 4.9/6.3 — der
        //   junge Rost · Lepidokrokit 6.8YR 5.5/8.2 (Lab über Value 5,5 → L* 56, Chroma 8,2 → C* ≈ 40 am Farbton 63°) — der helle Ocker, das erste Produkt der Korrosion an der Luft (patina4: das
        //   Ende `ocker` stand am Ferrihydrit L* 49, der Wagen bei 80 a lag am Bild L* 28 ↔ Referenz 49) · Hämatit 1.2YR 3.6/5.2 — das alte rote Braun), Lab `band.ocker` ↔ `band.dunkel` aus
        //   Munsell über L* ≈ 10 · Value gestellt; der Ort zieht ihn fleckig aus Saat (`verschleissKnoten`). DER ROST REIFT: der Anteil des
        //   hellen Lepidokrokits fällt mit dem Alter der Schicht von `jung[0]` 0,5 (in den ersten Jahren stehen Lepidokrokit und das
        //   amorphe Oxid etwa gleich, Morcillo et al. 2013) nach `jung[1]` 0,15 (die alte Schicht im Mössbauer-Spektrum: 80 % Goethit,
        //   15 % Lepidokrokit, 5 % Maghemit, OSTI 350040) im Zeitmaß `jungJahre` 10 (OHNE Messung) — die innere Schicht aus Goethit und
        //   Magnetit ist grau-braun, das Ende `dunkel`; das Korn ist hart (`korn`: die Streuung des Rauschens am Ort, aus der die
        //   Schwelle des Anteils folgt, am Bild gestellt). Rost ist ein Dielektrikum
        //   (Filament, Material-Notizen: „rust is not a conductor“ → metallic 0), matt (`rauheit` 0,9 ± `rauschRau`), blasig (Höhe
        //   `blase[0]` m über `blase[1]` m, OHNE Messung). Wo der Abtrag am Ort das Blech (`blech` µm, Karosserie 0,75–1 mm, OHNE Quelle
        //   mit Seite) übersteigt, ist die Stelle ein LOCH. Die Fläche mischt nach Anteil — LINEAR in der Albedo (das Mittel einer
        //   fleckigen Fläche ist das Mittel ihrer Reflexion; die Mischung in Lab ging von Blau über Grau, der Bruch). Der Lack eines Werks auf
        //   Eisen (`grund: "eisen"`) rostet UNTER sich, wo er Fehlstellen hat: die Rostfläche ist eine Funktion des Abtrags, nie eine
        //   Stufe nach einer Frist (patina7, `lack.ri3`; ISO 4628-3:1982 Tab. 1 + ISO 12944-1:2017: Ri3 = 1 % Rostfläche am Ende der Schutzdauer). BLANK (Leichtmetall, Chrom) rostet nicht, es verliert nur den Glanz wie der Lack.
        //   HOLZ vergraut nach dem Holz-Gesetz (`HOLZ.wetter`: 95 % des Grau nach 4 a, Kržišnik 2018) im Anteil `aussen`, die Fläche
        //   trägt ab: 33–58 µm je Jahr (Williams, Knaebe, Sotos, Feist 2001, Wood Fiber Sci. 33(1), 31–42 — 3–6 mm je Jahrhundert).
        //   MINERAL (Putz, Stein, Ziegel) verschmutzt: die Albedo strebt 0,2 zu, nach 3 Jahren ρ = 0,2 + 0,7 · (ρ₀ − 0,2) (Sleiman,
        //   Ban-Weiss, Gilbert, … Levinson 2011, Sol. Energy Mater. Sol. Cells 95, 3385: die gealterte Reflexion des CRRC), feucht
        //   2,5 × so schnell wie trocken (ebd.: Florida 2–3 × Arizona); der Gang danach mit τ 3 a — OHNE Messung. Moos wächst auf der
        //   nassen Fläche bis `moos.anteil` 0,25 in `moos.jahre` 30 (OHNE Messung, die Farbe das Moos des Reets im Haus-Buch).
        //   KUPFER bräunt in `braunJahre` 1,5 und grünt danach in 10–25 a (die Küste schneller) — OHNE Messung. LACK verliert den
        //   Glanz in `glanzJahre` 10 und bleicht in der Sonne (Chroma × e^(−t · sonne / 25)) — OHNE Messung. FASER (Gummi, Leder,
        //   Kunststoff) bleicht im UV nach `bleichJahre` 20 — OHNE Messung. GEBRAUCH 0 … 1 (der Anteil der Fläche unter Hand, Rad und
        //   Fuß) reibt Rost und Patina ab und poliert das Holz, er raut den Lack.
        //   Kein Zufall: `wurf` 0 … 1 (der Wurf des Werks aus seinem Samen, Vorgabe 0,5) legt die Lage im Band.
        var VERSCHLEISS = {
            // die Heimat (gelaende-core `ortGesetz(null)`: −4 / 18 °C, 547,5 mm), fern vom Meer
            klima: { winter: -4, sommer: 18, niederschlagMm: 547.5, kuesteM: Infinity, sonne: 0.5, aussen: 1 },
            rost: { n: [0.49, 0.73], sicht: 5, band: { dunkel: [34, 16, 16], ocker: [56, 18, 36] }, jung: [0.5, 0.15], jungJahre: 10, korn: 0.15, rauheit: 0.9, rauschRau: 0.06, metall: 0, blech: 800, blase: [0.0012, 0.012], dach: 0.1 },
            holz: { abtrag: [33, 58], rauheit: 0.95 },
            mineral: { beta: 0.7, jahre: 3, tau: 3, grund: 0.2, feucht: 2.5 },
            moos: { hex: 0x3f4a2c, anteil: 0.25, jahre: 30 },
            kupfer: { braunJahre: 1.5, braun: [33, 14, 14], gruenJahre: [25, 10], gruen: [58, -20, 2] },
            lack: { leben: 15, ri3: 0.01, glanzJahre: 10, bleichJahre: 25, matt: 0.6 },
            faser: { bleichJahre: 20, grauL: 55 },
            // das Stoff-Wort eines Materials → die Klasse des Gesetzes (null: altert nicht)
            wort: { metall: "eisen", blank: "blank", lack: "lack", buntmetall: "kupfer", holz: "holz", gummi: "faser", kunststoff: "faser", polster: "faser", leder: "faser", schnur: "faser", mineral: "mineral", putz: "mineral", stein: "mineral" },
            // die Zeilen der Tafel → die Klasse (die Holzarten folgen `HOLZ.arten`)
            zeile: { ferrit: "eisen", zementit: "eisen", stahl: "eisen", eisen: "eisen", blech: "eisen", kupfer: "kupfer", bronze: "kupfer", stein: "mineral", kalk: "mineral", erde: "mineral", leder: "faser", knochen: "faser" }
        };
        function _mix3(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
        // ════ DIE KORROSION DES ORTS (patina6; Schöpfer 7.12.: „jeder ort, eine funktion aus zeit, universum der aktuellen welt“) —
        //   bis hier hing der Rost an EINER Zahl Nässe je Werk (Vorgabe C3, kein Ort las sie): Eisen am Meer und Eisen in der Wüste
        //   rosteten gleich. Jetzt rechnet der Ort selbst:
        //   DIE DOSIS-WIRKUNG der ISO 9223:2012 (Kohlenstoffstahl, Verlust im ersten Jahr in µm; wiedergegeben in Materials 2017, 10(4),
        //   422, Gl. 3): r = 1,77 · Pd^0,52 · e^(0,020 · RH + fSt) + 0,102 · Sd^0,62 · e^(0,033 · RH + 0,040 · T), fSt = 0,150 · (T − 10)
        //   bei T ≤ 10 °C, sonst −0,054 · (T − 10); Pd die Ablagerung von SO2, Sd die von Chlorid (mg/m²·d), RH %, T °C.
        //   DIE FEUCHTE aus der Wasser-Bilanz des Orts: rh = 30 + 52 · (1 − e^(−N/PET / 0,5)), PET die Verdunstung der Turc-Form
        //   (planet-core `petMm`: 400 + 45 · T mm) — am Bild dreier Stationen gestellt (Wüste N/PET 0,1 → 39 %, Steppe 0,4 → 59 %,
        //   Küste Nordsee 1,2 → 77 %), OHNE Seite. DAS CHLORID fällt vom Meer weg: Sd = 3 + 120 · e^(−kuesteM / 200) (die Küste
        //   120 mg/m²·d und der starke Abfall in den ersten 200 m: Meira et al. 2010; das Binnenland ISO-Klasse S0 ≤ 3); SO2 die Klasse
        //   P0 (≤ 4: das Land ohne Industrie, 2). DIE NÄSSE (τ, der Anteil der Zeit mit RH > 80 % über 0 °C) aus der Feuchte: τ =
        //   Φ((rh − 80) / 8) · Frostfreiheit — Mineral und Kupfer lesen sie; salz 0 … 1 = Sd zwischen S0 (3) und S2 (300).
        VERSCHLEISS.ort_klima = { pd: [1.77, 0.52, 0.02], sd: [0.102, 0.62, 0.033, 0.04], fst: [0.15, -0.054, 10], rh: [30, 52, 0.5], cl: [3, 120, 200], so2: 2, tau: [80, 8], salz: [3, 300] };
        function _phi(z) {
            var t = 1 / (1 + 0.2316419 * Math.abs(z)), d = 0.3989423 * Math.exp((-z * z) / 2);
            var p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
            return z > 0 ? 1 - p : p;
        }
        function klimaStoff(klima) {
            var V = VERSCHLEISS, O = V.ort_klima, H = V.klima, k = klima || {}, zahl = function (n) { return Number.isFinite(k[n]) ? k[n] : null; };
            var tC = zahl("tC") != null ? k.tC : zahl("sommer") != null && zahl("winter") != null ? (k.sommer + k.winter) / 2 : (H.sommer + H.winter) / 2;
            var nMm = zahl("niederschlagMm") != null ? k.niederschlagMm : H.niederschlagMm, pet = 400 + 45 * Math.max(0, tC);
            var rh = zahl("rh") != null ? k.rh : O.rh[0] + O.rh[1] * (1 - Math.exp(-nMm / pet / O.rh[2]));
            var kM = k.kuesteM != null && k.kuesteM >= 0 ? +k.kuesteM : H.kuesteM, cl = zahl("cl") != null ? k.cl : O.cl[0] + O.cl[1] * Math.exp(-kM / O.cl[2]);
            var so2 = zahl("so2") != null ? k.so2 : O.so2, frost = Math.min(1, Math.max(0, (tC + 3) / 10));
            var auf = function (n, d) { return zahl(n) != null ? Math.min(1, Math.max(0, k[n])) : d; };
            return { tC: tC, rh: Math.min(100, Math.max(0, rh)), cl: Math.max(0, cl), so2: Math.max(0, so2), nass: _phi((rh - O.tau[0]) / O.tau[1]) * frost, salz: Math.min(1, Math.max(0, (cl - O.salz[0]) / (O.salz[1] - O.salz[0]))), sonne: auf("sonne", H.sonne), aussen: auf("aussen", H.aussen) }; // prettier-ignore
        }
        // die Rate des ersten Jahrs (µm/a, Kohlenstoffstahl) im Klima des Stoffs K (`klimaStoff`)
        function korrosionsRate(K) {
            var O = VERSCHLEISS.ort_klima, T = K.tC, f = T <= O.fst[2] ? O.fst[0] * (T - O.fst[2]) : O.fst[1] * (T - O.fst[2]);
            return O.pd[0] * Math.pow(K.so2, O.pd[1]) * Math.exp(O.pd[2] * K.rh + f) + O.sd[0] * Math.pow(K.cl, O.sd[1]) * Math.exp(O.sd[2] * K.rh + O.sd[3] * T);
        }
        // DER UNTERROST (patina7, same.physik.reaktion#3; ISO 4628-3:1982 Tab. 1 — Ri3 1 %, Ri4 8 %, Ri5 40–50 % Rostfläche; ISO 12944-1:2017 —
        //   die Schutzdauer endet bei Ri3): der Lack auf Eisen bricht nicht nach einer Frist auf, er rostet an seinen Fehlstellen von
        //   Anfang an, und die Fläche wächst mit dem Abtrag des Eisens darunter (die Kriech-Front frisst Stahl, nicht Jahre): Fläche =
        //   1 − e^(−k · D), D = `rostUm(t, K)`. k ist das EINE Maß: in der Heimat erreicht der Lack nach `leben` 15 a Ri3 (`ri3` 1 %).
        //   Darum folgt die Fläche am Ort der Rate (Wüste ÷ Küste wie die Raten, solange die Fläche klein ist) — die Stufe `leben` →
        //   `oeffnet` (beide OHNE Messung, die Wüste blieb 27 a rostfrei, die Küste sättigte) und ihr Faktor `lackOrt` sind gefallen.
        var _kUnterrost = null;
        function kUnterrost() {
            if (_kUnterrost == null) _kUnterrost = -Math.log(1 - VERSCHLEISS.lack.ri3) / rostUm(VERSCHLEISS.lack.leben, klimaStoff(null));
            return _kUnterrost;
        }
        // die Dicke des Rosts (µm) nach t Jahren im Klima des Stoffs K
        function rostUm(t, K) {
            var R = VERSCHLEISS.rost, n = R.n[0] + (R.n[1] - R.n[0]) * K.salz;
            return t > 0 ? korrosionsRate(K) * Math.pow(t, n) * (R.dach + (1 - R.dach) * K.aussen) : 0;
        }
        function verschleissKlasse(stoff) {
            var s = String(stoff);
            if (s.indexOf(":") >= 0 || s === "holz" || HOLZ.arten[s]) return "holz";
            return VERSCHLEISS.zeile[s] || null;
        }
        function verschleiss(stoff, alter, klima, gebrauch, wurf) {
            var V = VERSCHLEISS, t = Math.max(0, +alter || 0), K = klimaStoff(klima), g = Math.min(1, Math.max(0, +gebrauch || 0));
            var w = wurf == null ? 0.5 : Math.min(1, Math.max(0, wurf)), basis, klasse, name, grund = null;
            if (typeof stoff === "string") {
                klasse = verschleissKlasse(stoff);
                if (klasse === "holz") {
                    var hb = holzBild(stoff, t);
                    basis = { lin: hexLin(hb.hex), rauheit: hb.rauheit, metall: 0 };
                    name = hb.art + ":" + hb.beh;
                } else {
                    var z = zeile(stoff);
                    basis = { lin: farbe(stoff), rauheit: z.rauheit, metall: z.metall };
                    name = stoff;
                }
            } else {
                if (!stoff || typeof stoff !== "object") throw new Error("VERSCHLEISS: der Stoff ist eine Zeile, eine Holz-Spec oder ein Bild { stoff|klasse, lin|hex, rauheit, metall }");
                klasse = stoff.klasse || V.wort[stoff.stoff] || null;
                grund = stoff.grund || null;
                name = stoff.name || stoff.stoff || klasse;
                basis = { lin: stoff.lin ? stoff.lin.slice() : stoff.hex != null ? hexLin(stoff.hex) : null, rauheit: +stoff.rauheit || 0, metall: +stoff.metall || 0 };
            }
            var lin = basis.lin, rau = basis.rauheit, met = basis.metall, glanz = 1, A = { rost: 0, patina: 0, grau: 0, schmutz: 0, moos: 0, bleich: 0 }, rostD = 0, abtrag = 0;
            // DER FLECK (patina2): der EINE Gang des Stoffs, den der Ort verteilt (`verschleissOrt`) — das Bild vor ihm (`neu`), ganz
            // von ihm genommen (`ziel`), sein Anteil im Mittel der Fläche (`gang`) und die Rauheit an beiden Enden
            var fleck = null, merke = function (neu, ziel, gang, rN, rZ, schicht) { if (neu && gang > 0) fleck = Object.assign({ neu: neu.slice(), ziel: ziel, gang: Math.min(0.999, gang), rauheit: [rN, rZ], metall: [met, met] }, schicht || {}); };
            // `flaeche`: der Anteil IST schon die sichtbare Rostfläche (Ri, unter Lack) — die Deckung der Schicht `sicht` gilt dem blanken Eisen
            var rosten = function (anteil, D, alt, flaeche) {
                var R = V.rost, a = anteil * (flaeche ? 1 : 1 - Math.exp(-D / R.sicht)) * (1 - 0.8 * g);
                var jung = R.jung[1] + (R.jung[0] - R.jung[1]) * Math.exp(-Math.max(0, alt) / R.jungJahre), bd = labLin(R.band.dunkel), bo = labLin(R.band.ocker), mitte = _mix3(bd, bo, jung);
                // die Schicht: ihr Band, ihr Metall, ihre Dicke am Mittel (µm) und der Exponent, mit dem sie am Ort wächst
                merke(lin, mitte, a, rau, R.rauheit, { metall: [met, R.metall], band: [bd, bo], jung: jung, rostUm: D, n: R.n[0] + (R.n[1] - R.n[0]) * K.salz });
                if (lin) lin = _mix3(lin, mitte, a);
                met += (R.metall - met) * a;
                rau += (R.rauheit - rau) * a;
                A.rost = a;
                rostD = D;
            };
            if (klasse === "eisen") rosten(1, rostUm(t, K), t);
            else if (klasse === "holz") {
                // das Grau des Holz-Gesetzes (HOLZ.wetter): sein L* im Band `hell` am Wurf, über die Jahrhunderte dunkler; der Ton des Silbers
                var H = HOLZ.wetter, gang = 1 - Math.exp((-3 * t) / H.jahre), L = H.hell[0] + (H.hell[1] - H.hell[0]) * w - (H.hell[0] - H.dunkel) * Math.min(1, t / H.dunkelJahre);
                var Y = Math.pow((L + 16) / 116, 3), si = hexLin(HOLZ.silber), sY = 0.2126 * si[0] + 0.7152 * si[1] + 0.0722 * si[2];
                var a = K.aussen * gang * (1 - 0.5 * g), silb = [(si[0] * Y) / sY, (si[1] * Y) / sY, (si[2] * Y) / sY];
                merke(lin, silb, a, rau, rau + (V.holz.rauheit - rau) * 0.5);
                if (lin) lin = _mix3(lin, silb, a);
                rau += (V.holz.rauheit - rau) * 0.5 * a;
                A.grau = a;
                abtrag = t * (V.holz.abtrag[0] + (V.holz.abtrag[1] - V.holz.abtrag[0]) * w) * K.aussen;
            } else if (klasse === "mineral") {
                var Mi = V.mineral, k = 1 + (Mi.feucht - 1) * Math.min(1, K.nass / 0.63);
                var f = K.aussen * (1 - Mi.beta) * ((1 - Math.exp((-k * t) / Mi.tau)) / (1 - Math.exp(-Mi.jahre / Mi.tau)));
                var mo = K.aussen * Math.min(1, K.nass / 0.29) * V.moos.anteil * (1 - Math.exp(-t / V.moos.jahre));
                merke(lin, [Mi.grund, Mi.grund, Mi.grund], f, rau, rau);
                if (lin) lin = _mix3(_mix3(lin, [Mi.grund, Mi.grund, Mi.grund], f), hexLin(V.moos.hex), mo);
                A.schmutz = f;
                A.moos = mo;
            } else if (klasse === "kupfer") {
                var Ku = V.kupfer, br = 1 - Math.exp(-t / Ku.braunJahre), gj = Ku.gruenJahre[0] + (Ku.gruenJahre[1] - Ku.gruenJahre[0]) * Math.max(K.salz, Math.min(1, K.nass / 0.63));
                var gr = (1 - Math.exp(-Math.max(0, t - Ku.braunJahre) / gj)) * (0.3 + 0.7 * K.aussen), ab = 1 - 0.8 * g;
                // das Braun ist ein Anlauf über die ganze Fläche, das Grün eine Schicht nach Anteil (linear wie der Rost, ein Dielektrikum)
                var kb = lin ? labLin(_mix3(linLab(lin), Ku.braun, br * ab)) : null, kg = labLin(Ku.gruen);
                met *= 1 - br * ab;
                if (kb) merke(kb, kg, gr * ab, rau, rau, { metall: [met, 0] });
                if (kb) lin = _mix3(kb, kg, gr * ab);
                met *= 1 - gr * ab;
                rau += (0.7 - rau) * br * ab;
                A.patina = Math.max(br, gr) * ab;
            } else if (klasse === "lack" || klasse === "blank") {
                var La = V.lack, sonne = K.sonne * (0.2 + 0.8 * K.aussen);
                glanz = Math.exp(-t / La.glanzJahre) * (1 - 0.5 * g);
                var lab = lin ? linLab(lin) : null, c = Math.exp((-t * sonne) / La.bleichJahre);
                if (lab) lin = labLin([lab[0], lab[1] * c, lab[2] * c]);
                rau += (La.matt - rau) * (1 - glanz);
                A.bleich = 1 - c;
                // DER UNTERROST (`kUnterrost`): die Fläche aus dem Abtrag am Ort, Ri3 in der Heimat nach `leben`
                var Du = grund === "eisen" ? rostUm(t, K) : 0;
                if (Du > 0) rosten(1 - Math.exp(-kUnterrost() * Du), Du, t, true);
            } else if (klasse === "faser") {
                var Fa = V.faser, b = 1 - Math.exp((-t * K.sonne * (0.2 + 0.8 * K.aussen)) / Fa.bleichJahre), lf = lin ? linLab(lin) : null;
                if (lf) lin = labLin([lf[0] + (Fa.grauL - lf[0]) * 0.3 * b, lf[1] * (1 - 0.5 * b), lf[2] * (1 - 0.5 * b)]);
                rau += (1 - rau) * 0.3 * b;
                A.bleich = b;
            }
            return { name: name, klasse: klasse, lin: lin, hex: lin ? linHex(lin) : null, rauheit: Math.min(1, rau), metall: met, glanz: glanz, anteil: A, rostUm: rostD, abtragUm: abtrag, fleck: fleck };
        }
        // ════ DER ORT DES VERSCHLEISSES (patina2 8.12.; Schöpfer: „studio wächst zur einheit … die selben regler“) — das Alter steht,
        //   wo die Physik es hinlegt, nie als EIN Ton je Stoff. Das Gesetz oben nennt je Stoff den Gang im MITTEL der Fläche (`fleck.gang`);
        //   der Ort verteilt ihn: je Stelle ein Faktor der Bewitterung f (Zeit im Wetter ÷ die des Mittels), der Gang dort ist
        //   1 − (1 − gang)^f — derselbe, wo f = 1, voll, wo f groß, frisch, wo f klein (ein Vorgang erster Ordnung, gestreckt).
        //   DIE KANTE: der Lack zieht beim Härten von der scharfen Kante weg und deckt dort 50–70 % der Fläche (MIL-PRF-23236C:
        //   Kantendeckung im Mittel 70 %, keine Stelle unter 50 %) — mit der Mitte 60 % lebt er dort 1 ÷ 0,6 so kurz (`kante`); die
        //   Kante liest der Ort aus der Krümmung am Schirm (|∇n| ÷ |∇p| in 1/m, voll ab `kruemm[1]`). DIE UNTERSEITE: dort trocknet der
        //   Film zuletzt und der Spritz des Bodens sitzt (Dorsey, Pedersen & Hanrahan 1996, SIGGRAPH S. 411–420: das Wasser und was es
        //   trägt legen fest, wo Patina wächst) — × `unten` je ganz nach unten gewandter Fläche, oben steht das Wasser (× `oben`); beide
        //   OHNE Messung, am Bild gestellt. DER FLECK: Rost, Grau und Schmutz wachsen in Inseln (Blase, Pore, Lauf) — das Rauschen des
        //   Orts (die grobe Skala `zelle[0]` m, −1 … 1) streut f lognormal mit σ `streu`; die Stelle ist genommen, wo der Gang ihre Schwelle übersteigt (`schwelle` 0,5 ± 0,25 über die feine Skala `zelle[1]`, ± `saum`: Inseln mit gerissenem Rand, nie ein Gemisch), das Genommene steht in Tönen (± `ton` der Leuchtdichte über die grobe Skala: junger Rost hell, alter dunkel) — alle OHNE Messung, am Bild gestellt.
        //   Rein über einer Algebra A (k · add · mul · sub · max · exp): Zahlen in jeder Linse, TSL-Knoten im Stoff (`verschleissKnoten`).
        //   `fl` der Fleck des Gesetzes, `o` { oben: n·y (−1 … 1), kante: 0 … 1, rausch: −1 … 1 } → { f, gang } am Ort.
        VERSCHLEISS.ort = { kante: 0.6, kruemm: [6, 30], unten: 3, oben: 1.4, streu: 2.5, ton: 0.35, saum: 0.04, schwelle: [0.5, 0.25], zelle: [0.3, 0.05] };
        function verschleissOrt(A, fl, o) {
            var O = VERSCHLEISS.ort;
            var kante = A.mul(o.kante, A.k(Math.log(1 / O.kante))), unten = A.mul(A.max(A.k(0), A.sub(A.k(0), o.oben)), A.k(Math.log(O.unten)));
            var oben = A.mul(A.max(A.k(0), o.oben), A.k(Math.log(O.oben))), fleck = A.mul(o.rausch, A.k(O.streu));
            var f = A.exp(A.add(A.add(kante, unten), A.add(oben, fleck)));
            return { f: f, gang: A.sub(A.k(1), A.exp(A.mul(f, A.wert ? A.wert("lnGang") : A.k(Math.log(1 - fl.gang))))) };
        }
        // DIE WERTE DES FLECKS (patina5): der Fleck des Gesetzes (`verschleiss(…).fleck`) und der Wurf des Werks als FLACHE Zahlen —
        //   reine Daten, die der Stoff im `userData.verschleiss` trägt, die Brücke der Welt wie jede Regler-Zeile reicht
        //   (foundry-bruecke `out.mat.verschleiss`) und der Knoten als Verweis am Stoff liest (`verschleissKnoten`). `gestalt` nennt,
        //   was der Graph baut (rost: Band, Blase, Loch · flach: ein Ton), `schluessel` die Werte (die Identität des Stoffs, phyto
        //   `budgetStoff`). Die Schwelle des Ockers (das Quantil 1 − jung der Streuung `korn`, Tukey-Lambda λ 0,14) steht als Zahl.
        function verschleissWerte(fl, wurf) {
            if (!fl) return null;
            var R = VERSCHLEISS.rost, w = { gestalt: fl.band ? "rost" : "flach" }, r4 = function (x) { return +(+x).toFixed(4); };
            var v3 = function (n, a) { w[n + "R"] = r4(a[0]); w[n + "G"] = r4(a[1]); w[n + "B"] = r4(a[2]); };
            v3("neu", fl.neu);
            v3("ziel", fl.ziel);
            w.lnGang = r4(Math.log(1 - fl.gang));
            w.rauN = r4(fl.rauheit[0]); w.rauZ = r4(fl.rauheit[1]); w.metN = r4(fl.metall[0]); w.metZ = r4(fl.metall[1]);
            w.wurf = r4((wurf == null ? 0.5 : wurf) * 97.3);
            if (fl.band) {
                v3("dunkel", fl.band[0]);
                v3("ocker", fl.band[1]);
                var p = 1 - Math.min(0.99, Math.max(0.01, fl.jung == null ? 0.5 : fl.jung)), schw = R.korn * 4.91 * (Math.pow(p, 0.14) - Math.pow(1 - p, 0.14));
                w.schwU = r4(schw - 0.03); w.schwO = r4(schw + 0.03);
                w.n = r4(fl.n || 0.5); w.rostUm = r4(fl.rostUm || 0);
            }
            w.schluessel = Object.keys(w).map(function (k) { return w[k]; }).join(",");
            return w;
        }
        // DER KNOTEN DES ORTS (TSL der Engine, r184): der Stoff trägt im Mittel das Bild des Gesetzes, der Knoten den Stapel am Ort —
        //   Albedo, Rauheit und Metall mischen neu ↔ Schicht nach dem Anteil g dort (linear, derselbe Raum wie das Mittel), der Klarlack
        //   × (1 − g); die Rostschicht trägt dazu ihre Blasen als Normale und ihre Löcher als Maske. Der Ort liest die Fläche im Raum des Werks
        //   (`positionLocal`: der Fleck fährt mit dem Wagen), die Normale und die Krümmung in der Welt. JEDE ZAHL DES FLECKS IST EIN VERWEIS
        //   AM STOFF DES ZEICHNENDEN OBJEKTS (`material.userData.verschleiss.<name>`, die Werte `verschleissWerte`; patina5): das Studio und
        //   die Welt bauen denselben Graphen, Stoffe EINER Gestalt teilen EIN Programm (Unity SRP Batcher: Stoffe einer Variante, die
        //   Werte je Stoff im Puffer — × 1,23 … 4 CPU; bis patina5 eine Uniform je Stoff und ein Programm je Fleck, der Schlüssel trug
        //   seine Zahlen). `gestalt` (rost · flach) → { farbe, rauheit, metall, lack, normale, loch } oder null (ohne THREE.TSL: der
        //   Faden ohne Engine trägt nur die Werte).
        function verschleissKnoten(gestalt) {
            var T = typeof THREE !== "undefined" && THREE.TSL;
            if (!T || !gestalt || !T.mx_noise_float || !T.reference) return null;
            var O = VERSCHLEISS.ort, V = function (n) { return T.reference("material.userData.verschleiss." + n, "float"); };
            var V3 = function (n) { return T.vec3(V(n + "R"), V(n + "G"), V(n + "B")); };
            var w = V("wurf");
            var A = { k: T.float, wert: V, add: function (a, b) { return a.add(b); }, mul: function (a, b) { return a.mul(b); }, sub: function (a, b) { return a.sub(b); }, max: T.max, exp: T.exp };
            var nW = T.normalWorld, pL = T.positionLocal;
            var kr = T.length(T.fwidth(nW)).div(T.max(T.length(T.fwidth(T.positionWorld)), T.float(1e-5)));
            var grob = T.mx_noise_float(pL.mul(1 / O.zelle[0]).add(T.vec3(w, w.mul(0.37), w.mul(0.61)))), fein = T.mx_noise_float(pL.mul(1 / O.zelle[1]).add(T.vec3(w.mul(1.7), w, w.mul(0.3))));
            var ort = verschleissOrt(A, null, { oben: nW.y, kante: T.smoothstep(O.kruemm[0], O.kruemm[1], kr), rausch: grob });
            // die Deckung am Ort ist ein ANTEIL der Fläche: genommen ist die Stelle, deren Schwelle (die feine Skala, 0 … 1) er übersteigt
            // — Rost und Lack stehen nebeneinander, nie gemischt (ein halber Gang war ein Violett zwischen Blau und Rost)
            var u = fein.mul(O.schwelle[1]).add(O.schwelle[0]), g = T.smoothstep(u.sub(O.saum), u.add(O.saum), ort.gang.clamp(0, 1));
            // DIE SCHICHT (patina3): je Ort ABSOLUT — das Bild vor ihr (`neu`) und die Schicht (`ziel` oder ihr Band) mischen nach dem
            // Anteil g linear, wie das Gesetz sein Mittel rechnet; Rauheit und Metall ebenso, nie ein Verhältnis zur Farbe des Stoffs.
            var R = V3("ziel").mul(grob.mul(O.ton).add(1)), rr = V("rauZ"), hoehe = null, loch = null;
            if (gestalt === "rost") {
                // das Band der Eisenoxide fleckig aus Saat: grob (`zelle[0]`) und mittel (`blase[1]` × 4), dunkles Braun ↔ Ocker
                var mit = T.mx_noise_float(pL.mul(1 / (VERSCHLEISS.rost.blase[1] * 4)).add(T.vec3(w.mul(0.53), w.mul(1.3), w)));
                var bl = T.mx_fractal_noise_float(pL.mul(1 / VERSCHLEISS.rost.blase[1]).add(T.vec3(w.mul(0.2), w.mul(0.9), w.mul(0.4))), 3, 2, 0.5);
                // der Ocker steht, wo das Rauschen am Ort (grob · mittel · Blase) die Schwelle seines Anteils `jung` übersteigt — hart
                // (± 0,03), nie ein Mittel: die Schwelle ist das Quantil 1 − jung der Streuung `korn` (Tukey-Lambda, λ 0,14)
                // (die Schwelle rechnen die Werte, `verschleissWerte`)
                var wahl = T.smoothstep(V("schwU"), V("schwO"), grob.mul(0.45).add(mit.mul(0.3)).add(bl.mul(0.25)));
                R = T.mix(V3("dunkel"), V3("ocker"), wahl);
                rr = rr.add(bl.mul(VERSCHLEISS.rost.rauschRau));
                hoehe = T.max(bl, 0).mul(VERSCHLEISS.rost.blase[0]).mul(g);
                // das Loch: der Abtrag am Ort D · f^n (das Potenzgesetz über die gestreckte Zeit) übersteigt das Blech
                loch = T.pow(ort.f, V("n")).mul(V("rostUm")).greaterThan(fein.mul(0.15).add(1).mul(VERSCHLEISS.rost.blech));
            }
            var farbe = T.mix(V3("neu"), R, g), rau = T.mix(V("rauN"), rr, g).clamp(0.02, 1), metall = T.mix(V("metN"), V("metZ"), g);
            return { farbe: farbe, rauheit: rau, metall: metall, lack: g, normale: hoehe ? beule(T, hoehe) : null, loch: loch };
        }
        // die Normale über einer Höhe in Metern (Mikkelsen 2010, „Bump Mapping Unparametrized Surfaces on the GPU“: die Ableitungen am
        //   Schirm, ohne Tangenten) — im Raum der Sicht, wie `normalNode` ihn liest
        function beule(T, h) {
            var sx = T.dFdx(T.positionView), sy = T.dFdy(T.positionView), N = T.normalView;
            var r1 = T.cross(sy, N), r2 = T.cross(N, sx), det = T.dot(sx, r1).mul(T.faceDirection);
            var grad = T.sign(det).mul(T.dFdx(h).mul(r1).add(T.dFdy(h).mul(r2)));
            return T.abs(det).mul(N).sub(grad).normalize();
        }
        // DER STOFF TRÄGT DEN ORT — DER EINE WEG IN STUDIO UND WELT (patina5): der Stoff `n` trägt die Werte seines Flecks
        //   (`n.userData.verschleiss`, `verschleissWerte`), der Knoten liest sie als Verweis — Farbe, Rauheit, Metall, Blase, Loch und
        //   (wo er einen trägt) den Klarlack. Das Studio ruft ihn am gebauten Werk (`verschleissStoff`), die Welt am Stoff, den sie aus
        //   den gereichten Werten baut (stamm/studio-stoff `_foundryTreeMaterial`). Bis patina5 webte nur das Studio: der Faden der
        //   Welt baut ohne Engine, der Knoten fiel dort auf null und mit ihm die Werte — die Welt trug das Mittel des Stoffs, ohne Fleck,
        //   Korn und Loch. → die Gestalt des Programms ("verschleiss|rost" · "verschleiss|flach", mit Klarlack "+lack") oder null (ohne Werte, ohne Engine).
        function verschleissOrtStoff(n) {
            var W = n && n.userData && n.userData.verschleiss;
            if (!W) return null;
            var k = verschleissKnoten(W.gestalt);
            if (!k) return null;
            n.colorNode = THREE.TSL.vec4(k.farbe, 1);
            n.roughnessNode = k.rauheit;
            n.metalnessNode = k.metall;
            if (k.normale) n.normalNode = k.normale;
            if (k.loch) n.maskNode = k.loch.not();
            var lack = typeof n.clearcoat === "number" && n.clearcoat > 0;
            if (lack) n.clearcoatNode = THREE.TSL.materialClearcoat.mul(THREE.TSL.float(1).sub(k.lack));
            // DER SCHLÜSSEL DES PROGRAMMS ist die GESTALT, nie der Fleck: r184 schlüsselt den Bau über `customProgramCacheKey` und die
            //   Eigenschaften, ein Knoten zählt dort nur als „{}“ — Stoffe einer Gestalt teilen EIN Programm, und weil jede Zahl ein
            //   Verweis am zeichnenden Objekt ist, liest jedes seine eigenen (patina3 schlüsselte je Fleck: ein Programm je Alter und Lack)
            var gestalt = "verschleiss|" + W.gestalt + (lack ? "+lack" : "");
            n.customProgramCacheKey = function () { return gestalt; };
            return gestalt;
        }
        // DAS GEALTERTE WERK: jedes Material eines gebauten Werks (Fahrzeug, Gerät) über sein Stoff-Wort (`userData.__stoff`) durch
        //   das Gesetz — je Material, Alter, Klima und Gebrauch EIN Stoff (ein Gedächtnis der Funktion: sein Schlüssel trägt jede
        //   Eingabe, es ist wegwerfbar). Ein Werk ohne Alter (≤ 0) bleibt wie gebaut. Die Farbe des Materials ist linear (r184).
        var VERSCHLEISS_STOFFE = new Map();
        function verschleissStoff(m, alter, klima, gebrauch, wurf) {
            var wort = m && m.userData && m.userData.__stoff, kl = wort && VERSCHLEISS.wort[wort];
            if (!kl || !m.color) return m;
            var key = m.uuid + "|" + m.color.getHex() + "|" + m.roughness + "|" + alter + "|" + JSON.stringify(klima || null) + "|" + (gebrauch || 0) + "|" + (wurf == null ? "" : wurf);
            var n = VERSCHLEISS_STOFFE.get(key);
            if (n) return n;
            var v = verschleiss({ stoff: wort, lin: [m.color.r, m.color.g, m.color.b], rauheit: m.roughness, metall: m.metalness, grund: wort === "lack" ? "eisen" : null }, alter, klima, gebrauch, wurf);
            n = m.clone();
            n.color.setRGB(v.lin[0], v.lin[1], v.lin[2]);
            n.roughness = v.rauheit;
            n.metalness = v.metall;
            if (typeof n.clearcoat === "number") n.clearcoat *= v.glanz;
            n.userData.__verschleiss = v.anteil;
            // die Werte reisen immer (der Faden der Welt baut ohne Engine und reicht sie), der Knoten webt, wo die Engine steht
            if (v.fleck) {
                n.userData.verschleiss = verschleissWerte(v.fleck, wurf);
                verschleissOrtStoff(n);
            }
            if (VERSCHLEISS_STOFFE.size > 2048) VERSCHLEISS_STOFFE.clear();
            VERSCHLEISS_STOFFE.set(key, n);
            return n;
        }
        function verschleissGruppe(g, alter, klima, gebrauch, wurf) {
            if (!(alter > 0) || !g) return g;
            g.traverse(function (o) {
                if (!o.isMesh || !o.material) return;
                o.material = Array.isArray(o.material) ? o.material.map(function (m) { return verschleissStoff(m, alter, klima, gebrauch, wurf); }) : verschleissStoff(o.material, alter, klima, gebrauch, wurf);
            });
            return g;
        }
        return {
            VERSCHLEISS: VERSCHLEISS, verschleiss: verschleiss, klimaStoff: klimaStoff, korrosionsRate: korrosionsRate, verschleissKlasse: verschleissKlasse, verschleissGruppe: verschleissGruppe, rostUm: rostUm, verschleissOrt: verschleissOrt, verschleissWerte: verschleissWerte, verschleissKnoten: verschleissKnoten, verschleissOrtStoff: verschleissOrtStoff,
            NASS: NASS, nass: nass, stoffBild: stoffBild, FARBE: FARBE, farbe: farbe,
            HOLZ: HOLZ, holzSpec: holzSpec, holzBild: holzBild, holzWahl: holzWahl, holzStueck: holzStueck, holzDecke: holzDecke, hexLin: hexLin, linHex: linHex, holzMaser: holzMaser, holzSpann: holzSpann, labLin: labLin, linLab: linLab,
            ELEMENTE: ELEMENTE, SPALTEN: SPALTEN, ZEILEN: ZEILEN, LINIE: LINIE, KANAL: KANAL,
            zeile: zeile, molMasse: molMasse, mische: mische, brechzahl: brechzahl, kanaele: kanaele, fresnel0: fresnel0,
            bogenGrad: bogenGrad, schall: schall, tragSpannung: tragSpannung, verbinde: verbinde,
            DRUCK: DRUCK, druckwelle: druckwelle, druckRadius: druckRadius, plattenBeta: plattenBeta, stossFaktor: stossFaktor,
            plattenLast: plattenLast, plattenBruch: plattenBruch, ankerAbweichung: ankerAbweichung,
            druckTafel: druckTafel, halmZahlen: halmZahlen, halmWinkel: halmWinkel, staubLast: staubLast,
            MEDIUM: MEDIUM, medium: medium
        };
    })();
    // ════ DER STOFFSTROM (Meisterkarte 2 mensch.wirtschaft.stoffstrom#1, additiv) — Erz → Barren → Werkzeug, die Masse bleibt ════
    //   Das Gesetz der Stoffe der Kette; ihren Lauf über die Stunden der Schmiede trägt der Bestand (koerper `stoffstromFassen`).
    //   DIE VERHÜTTUNG (`verhuettung`): der Rennofen reduziert das Erz (die Zeile `erz`: Hämatit + Quarz) mit der Kohle unter dem
    //   Schmelzpunkt des Eisens — die Gangart bindet Eisen als Schlacke (2 FeO + SiO₂ → Fe₂SiO₄, der Fayalit: je Mol Kieselsäure
    //   zwei Mol Eisen verloren), der Rest des Eisens bleibt metallisch in der Luppe, der Sauerstoff geht als CO₂. Die Rechnung ist
    //   eine Bilanz der Elemente (die molaren Massen des Periodensystems dieses Kerns): Erz + Kohle = Eisen + Schlacke + CO₂ auf
    //   die Rundung. Die Ausbeute folgt der Zeile: 80 % Hämatit, 20 % Quarz → 0,188 kg Eisen je kg Erz (die Rennöfen gaben 10–20 %
    //   der Erzmasse als Luppe). Die Kohle ist die der Reduktion (die Stöchiometrie) — die Kohle des Feuers (sein Holz) trägt die
    //   Rechnung nicht.
    //   DAS EISEN EINES WERKZEUGS (`werkEisen`): die Gestalt der Gattung der Schmiede (`prepP` → `measure`, wie `kampfMasze` sie
    //   misst) ohne ihren Schaft aus Holz — ihr Metall-Volumen × ρ des Eisens (die Kette schmiedet Eisen aus der Luppe, keinen Stahl).
    //   Nur ein Schlagkopf trägt diese Rechnung (sein Holz ist der Schaft); jede andere Gattung bricht beim Namen.
    //   `werkzeug` die Gattung der Kette (das Beil: das Werkzeug jedes Hauses, Holz spalten). Leser: der Bestand (der Wirt reicht
    //   Ausbeute und Werkzeug-Eisen an koerper `stoffstromHalter`) und gate:koerper-kern STOFFSTROM.
    var STOFFSTROM = (function () {
        var SG = STOFF_GESETZ;
        var SCHLACKE = { Fe: 2, Si: 1, O: 4 }, CO2 = { C: 1, O: 2 };
        function verhuettung(kg, erz) {
            var Z = SG.zeile(erz || "erz");
            if (!Z.teile || !Z.teile.haematit || !Z.teile.quarz)
                throw new Error("STOFFSTROM: das Erz " + Z.name + " ist kein Hämatit mit Kieselsäure");
            var H = SG.zeile("haematit").formel, Q = SG.zeile("quarz").formel, E = SG.ELEMENTE;
            var g = Math.max(0, +kg || 0) * 1000;
            var nH = (g * Z.teile.haematit) / SG.molMasse(H), nQ = (g * Z.teile.quarz) / SG.molMasse(Q);
            var nFe = H.Fe * nH, nF = Math.min(nQ, nFe / 2); // der Fayalit: so viel, wie Kieselsäure UND Eisen tragen
            var oCO2 = H.O * nH + Q.O * nQ - SCHLACKE.O * nF - Q.O * (nQ - nF); // der Sauerstoff, der nicht in der Schlacke bleibt
            var nC = oCO2 / CO2.O;
            return {
                erz: g / 1000,
                kohle: (nC * E.C.m) / 1000,
                eisen: ((nFe - SCHLACKE.Fe * nF) * E.Fe.m) / 1000,
                schlacke: (nF * SG.molMasse(SCHLACKE) + (nQ - nF) * SG.molMasse(Q)) / 1000,
                co2: (nC * SG.molMasse(CO2)) / 1000
            };
        }
        function werkEisen(rezept) {
            var tp = prepP(rezept, null);
            if (!tp) throw new Error("STOFFSTROM: das Werkzeug " + rezept + " ist keine Gattung der Schmiede");
            if (tp.modus !== "wucht") throw new Error("STOFFSTROM: das Werkzeug " + rezept + " ist kein Schlagkopf — sein Eisen trägt die Rechnung nicht");
            tp.schaftR = griffD(intentControl(tp)) * 0.5; // der Schaft, wie `kampfMasze` ihn misst
            var m = measure(tp);
            var holz = RHO.holz * Math.PI * tp.schaftR * tp.schaftR * m.S.xGripEnd;
            return ((m.M - holz) / metallRho(tp)) * SG.zeile("eisen").rho;
        }
        // DAS FEUER DER OFENREISE (Meisterkarte 2 mensch.wirtschaft.energie#1, additiv): ohne Brennstoff keine Luppe. Erz und
        //   Holzkohle gehen zu gleichen Gewichten in den Schacht (WIRG, Experimental Bloomery 4: „equal weights of ore and
        //   charcoal", 15–20 kg je Ofenreise in ≈ 5 h; Cleere 1969, Horam, Schmelze 2: 91 kg Erz, 98,6 kg Kohle ohne Vorwärmung →
        //   8,8 kg Luppe, 63 kg Schlacke) — `kohleJeErz` kg Kohle je kg Erz. Die Kohle der Reduktion (`verhuettung`.kohle) ist ein
        //   Teil von ihr, der Rest ist die Wärme des Schachts. Die Energie liest die Zeile der Kohle (`glut`: Kohlenstoff, Formel C)
        //   mit der Bildungs-Enthalpie ihres Brands zu CO₂ (NIST-JANAF: ΔfH° CO₂ −393,51 kJ/mol → 32,8 MJ je kg C). `kohleTon` die
        //   kalte Kohle im Stapel (sRGB; linear 0,06/0,04/0,03 — die Albedo der Kohle am Rand der Glut, fachwerk-Feuer).
        //   Leser: der Bestand (der Wirt reicht `kohleJeErz` an koerper `stoffstromHalter`), die Station energie#1, gate:koerper-kern D8–D10.
        var FEUER = { kohleJeErz: 1, co2Bildung: 393.51e3, kohleTon: 0x453830 };
        function feuer(kg, erz) {
            var C = SG.zeile("glut").formel;
            if (!C || C.C !== 1 || Object.keys(C).length !== 1) throw new Error("STOFFSTROM: die Kohle des Feuers ist kein Kohlenstoff");
            var e = Math.max(0, +kg || 0), k = e * FEUER.kohleJeErz;
            return { erz: e, kohle: k, reduktion: verhuettung(e, erz).kohle, energie: ((k * 1000) / SG.molMasse(C)) * FEUER.co2Bildung };
        }
        return { erz: "erz", werkzeug: "beil", verhuettung: verhuettung, ausbeute: function (erz) { return verhuettung(1, erz).eisen; }, werkEisen: werkEisen, FEUER: FEUER, feuer: feuer, kohle: "glut" };
    })();
    // ════ DAS FUNDAMENT — {E, σ_y, K_IC, ρ} real (SI). Härte=3σ_y (Tabor). Resilienz=σ_y²/2E. ════
    //   E, ρ und der Kohlenstoff SIND die Zeile des Stoff-Gesetzes (ein Zugriff: sie folgen aus Eisen + Zementit bzw. Kupfer +
    //   Zinn, bis w28 standen sie hier eingetragen — Stahl 210 GPa · 7 850, Eisen 200 GPa · 7 870, Bronze 110 GPa · 8 600). Was
    //   hier steht, ist das Handwerk über der Zeile: die ZUSTÄNDE der Wärmebehandlung (vergütet sigY, gehärtet sigYhard, die
    //   Zähigkeit K_IC je Zustand) und die Kontraktion alpha.
    const MAT = {
        stahl: { sigY: 1100e6, sigYhard: 1900e6, KIC: 45e6, KIChard: 18e6, alpha: 1.0 },
        eisen: { sigY: 280e6, sigYhard: 520e6, KIC: 90e6, KIChard: 55e6, alpha: 0.7 },
        bronze: { sigY: 350e6, sigYhard: 350e6, KIC: 35e6, KIChard: 35e6, alpha: 0.4 },
    };
    Object.keys(MAT).forEach(function (ws) {
        const z = STOFF_GESETZ.zeile(ws);
        ["E", "rho"].forEach(function (k) {
            Object.defineProperty(MAT[ws], k, { enumerable: true, get: () => z[k], set: (v) => (z[k] = v) });
        });
        MAT[ws].carbon = z.C;
    });
    const hrc = (sy) => Math.round(40 + (sy / 1e6 - 1100) / 40); // geeicht: 1100 MPa→HRC40, 1900→HRC60
    // ════ DIFFERENZIELLE HÄRTUNG — K_IC als volle zweite Achse, der Hamon als EMERGENTE Grenze ════
    //   σ_y (hält die Fase) und K_IC (fängt den Schock) im Konflikt: Martensit hart+spröde, Perlit weich+zäh.
    //   Eine gleichförmige Klinge kann nicht beides → Ungleichförmigkeit ist die EINZIGE Lösung. Der Hamon ist
    //   die Grenze, wo das optimale lokale Material vom σ_y- ins K_IC-Regime kippt. Auslesung, keine Dekoration.
    function hamonGesetz(P) {
        const ws = (P.task && P.task.werkstoff) || P.werkstoff || "stahl",
            m = MAT[ws] || MAT.stahl;
        const impact = kantenLast(P),
            need = Math.min(1, impact * 1.4),
            canHarden = m.carbon;
        const hamon = canHarden * Math.max(0, need); // 0 = kein Hamon (Bronze: carbon=0)
        const brittleLimit = (m.KIChard || m.KIC) / MAT.stahl.KIC;
        let h = (0.18 + need * 0.3) * (0.6 + brittleLimit * 0.8);
        h = Math.max(0, Math.min(0.55, h)) * (canHarden > 0 ? 1 : 0); // gehärtete Fraktion
        const edgeHRC = hamon > 0.05 ? hrc(m.sigYhard || m.sigY) : hrc(m.sigY),
            spineHRC = hrc(m.sigY);
        const sori = hamon * h * (m.alpha || 1) * 0.6; // Sori: Krümmung aus diff. Kontraktion (emergent)
        return { hamon, h, edgeHRC, spineHRC, sori, canHarden, visible: hamon > 0.05 };
    }
    // VERTRAGS-AKT V18.489: matHaerte/matResilienz (3·sigY bzw. sigY²/2E)
    // fielen GANZ — nie intern gerufen, nie extern konsumiert (Zensus-Zeile
    // "Tote Kern-Exporte", 0 Treffer repo-weit; Lehre 3: Def+Export in EINER
    // Welle). Die Formeln traegt die git-Chronik.
    function MATof(ws) {
        return MAT[ws] || MAT.stahl;
    }
    // DIE DICHTE DES METALLS eines Werks: der Werkstoff seiner Gestalt (Tradition × Aufgabe) in der EINEN Stoff-Zeile —
    // dieselbe Zeile, aus der die Schneide (edgeBeta) und die Härtung (hamonGesetz) urteilen.
    function metallRho(P) {
        return MATof((P.task && P.task.werkstoff) || P.werkstoff || "stahl").rho;
    }
    function edgeBeta(ws, edgeLoad) {
        const m = MATof(ws),
            sN = m.sigY / MAT.stahl.sigY,
            kN = m.KIC / MAT.stahl.KIC;
        return Math.max(14, Math.min(60, 15 + 14 * (edgeLoad / sN) + 5 * (edgeLoad / kN)));
    }
    function kantenLast(P) {
        const z = P.task ? P.task.ziel : P.ziel || "holz",
            zm = ZIELMAT[z] || ZIELMAT.holz,
            art = P.task ? P.task.art : null;
        let impact;
        if (P.intent === "spalten") impact = 1.35;
        else if (art === "keil" || P.modus === "wucht") impact = 0.85;
        else if (P.intent === "stich") impact = 0.16;
        else impact = 0.4; // Stechen<Schneiden<Hauen(Axt)<Spalten
        let load = impact * (0.45 + zm.hart * 0.8);
        if (P.intent === "spalten" && zm.spalt > 0.6) load += zm.spalt * 0.55; // Keil spreizt: Spalt-Anisotropie als Querlast — NUR beim Spalten
        return load;
    }
    // ════ ANTHROPOS — zweite Materialtabelle: Körper als Greifer (geeicht: Optimum 33mm, Handbreite 88mm) ════
    const ANTHROPOS = {
        // VERTRAGS-AKT 18.07.: handBreadth/handLength/wristNodeFrac sind
        // GESTRICHEN (0 Leser — Def-only); gripOptD/gripSpread leben intern
        // (greifkraft/griffD → measure.greifPct). Der ANTHROPOS-Export fiel
        // mit (0 externe Leser — die Maschine bleibt intern lebendig).
        gripOptD: 0.034,
        gripSpread: 0.024,
    };
    const greifkraft = (D) => Math.max(0, 1 - Math.pow((D - ANTHROPOS.gripOptD) / ANTHROPOS.gripSpread, 2));
    function griffD(control) {
        return ANTHROPOS.gripOptD - control * 0.01;
    }
    function intentControl(P) {
        return { schlag: 0.0, spalten: 0.05, hieb: 0.45, nutz: 0.5, stich: 0.9 }[P.intent] ?? 0.4;
    }
    // VERTRAGS-AKT V18.489: pobZiel (Point-of-Balance-Ziel je Absicht) fiel
    // GANZ — nie intern gerufen, nie extern konsumiert (Zensus-Zeile "Tote
    // Kern-Exporte"). Die Tabelle traegt die git-Chronik.
    // ── GESCHLOSSENES GESETZ für den Keilwinkel — kein Loop, die Regime-Optima konvergieren analytisch ──
    //   β_split: der Keil muss die Selbsthemmung überschreiten (Reibungswinkel φ=atan μ) und beim Zurückfedern den Riss öffnen → β ≈ 2·k·φ
    //   β_cut:   kleinster Winkel, den die Schneide unter Schlag überlebt (Kantenfestigkeit: härterer Stahl dünner, härteres Ziel robuster)
    //   Eine gemischte Aufgabe sitzt auf der Kompromiss-Linie zwischen beiden Regime-Optima → quer interpoliert, die ENDEN kommen aus der Physik.
    function betaFromMechanik(quer, ziel, hartStahl) {
        const m = ZIELMAT[ziel] || ZIELMAT.holz,
            hs = hartStahl !== undefined ? hartStahl : 0.6;
        const phi = (Math.atan(m.mu) * 180) / Math.PI; // Reibungswinkel = Selbsthemmgrenze
        const betaSplit = 2 * 1.5 * phi; // beidseitiger Keil, ×1.5 Marge → federt zurück statt zu klemmen
        const betaCut = 17 + (1 - hs) * 16 + m.hart * 14; // Kantenfestigkeits-Minimum
        return betaSplit + quer * (betaCut - betaSplit);
    }
    function ableitenKeil(t) {
        const q = t.quer,
            last = t.last !== undefined ? t.last : 0.4,
            klein = t.klein ? 1 : 0,
            sc = klein ? 0.7 : 1.0;
        const zm = ZIELMAT[t.ziel] || ZIELMAT.holz,
            ws = WERKSTOFF[t.werkstoff] || WERKSTOFF.stahl;
        // β  — Reibungs-Selbsthemmung (Spalten) + Kantenfestigkeit der WERKSTOFF-Härte (Schneiden). Geschlossen.
        const beta = Math.round(betaFromMechanik(q, t.ziel, ws.haerte));
        // Wange — Bauch aus der Spalt-Anisotropie des Ziels (nur ein spaltbares Material braucht aktive Seiten-Verdrängung);
        //         Dünnung aus dem Schneid-Drag (eine schneidende Klinge wird hinter der Schneide schlank, um nicht zu klemmen).
        const cheekMul = 1 + (1 - q) * zm.spalt * 0.65 - q * 0.5;
        // Masse — Impuls, um den KLEMMENDEN Spaltkeil durchzutreiben: wächst mit Bauch×Reibung, sinkt mit Werkstoff-Dichte.
        const bind = Math.max(0, cheekMul - 1) * zm.mu; // nur der Spaltbauch klemmt
        const socketR = 0.02 * (1 + bind * 4.4) * Math.sqrt(MAT.stahl.rho / MATof(t.werkstoff).rho) * (klein ? 0.85 : 1);
        // Geometrische Folgen: Schneiden will lange Schneide + Tiefe (Faserkontakt/Kerbe), Spalten kompakt; Schaft = Hebel aus Schwung-Klasse.
        const edgeLen = (0.068 + q * 0.05) * sc,
            reach = (0.07 + (1 - q) * 0.03 + q * 0.018) * sc,
            kopfLen = (0.085 + (1 - q) * 0.05) * sc;
        const schaft = klein ? 0.34 : 0.55 + last * 0.35,
            schaftR = 0.016 + (1 - q) * 0.005 + last * 0.003;
        return { beta, cheekMul, edgeLen, reach, socketR, kopfLen, schaft, schaftR };
    }
    // Pick (Spitzhacke): Stein/harten Boden ABSPRENGEN → Energie auf einen PUNKT → langer ogivaler Dorn; Meißel-Ende lockert
    function ableitenPick(t) {
        const hart = t.hart !== undefined ? t.hart : t.ziel === "stein" ? 1 : 0.5,
            last = t.last !== undefined ? t.last : 0.5;
        return {
            beta: Math.round(34 + hart * 12),
            cheekMul: 0.5,
            edgeLen: 0.055,
            reach: 0.075,
            socketR: 0.018 + last * 0.006,
            kopfLen: 0.1,
            schaft: 0.6 + last * 0.18,
            schaftR: 0.018 + last * 0.004,
            pickLen: 0.15 + hart * 0.05,
        };
    }
    // Graben: Erde TRENNEN (Kante sticht ein) + HEBEN (Blatt schöpft). heben∈[0,1]: 0 = Spaten (stechen/schmal/flach/Schneide/Tritt) · 1 = Schaufel (schöpfen/breit/konkav/rund)
    function ableitenGraben(t) {
        const h = t.heben !== undefined ? t.heben : 0.5;
        // Trennen (Kante sticht) + Heben (Schöpf-Kanal). heben treibt Breite, Schöpf-Tiefe, Seiten-Aufwurf, Anstellwinkel, Spitzen-Rundung.
        return {
            bladeW: 0.11 + h * 0.1,
            bladeLen: 0.25 - h * 0.05,
            bladeTh: 0.004,
            bladeConc: 0.01 + h * 0.032, // Schöpf-Tiefe (Mitte sinkt)
            sideCurl: 0.004 + h * 0.032, // Seiten heben sich → hält Material (Spaten ~flach)
            liftAngle: 0.05 + h * 0.3, // Anstellwinkel: Schaufel angestellt zum Schöpfen, Spaten inline zum Stechen
            edgeRound: 0.12 + h * 0.62, // Schaufel rundet die Spitze, Spaten breit-gerade
            neckLen: 0.052,
            socketBack: 0.05,
            spineH: 0.011,
            reach: 0.0,
            socketR: 0.021,
            kopfLen: 0.12,
            schaft: 0.8 - h * 0.18,
            schaftR: 0.019 + 0.002 * (1 - h),
            tread: h < 0.45,
        };
    }
    // ════════════════════════════════════════════════════════════════════
    // DAS GESETZ DER KLINGE — Form EMERGIERT aus der Aufgabe, wie der Keil.
    //   stich∈[0,1]: 0 = Schneiden/Hauen · 1 = Stechen
    //     Schneiden → breit (Schneidenlänge/Masse), Linse (Schneidengeometrie), Hohlkehle (I-Träger-Erleichterung)
    //     Stechen   → schmal + DICK/STEIF (Knickstab unter Druck, Euler → Tiefe ∝ Länge), Raute (steifster Querschnitt), spitz
    //   zug∈[0,1]: Zug-Schnitt (Säbel) → Krümmung + einschneidig (steifer Rücken)
    //   ziel → β über die Schneidengeometrie (weich+harter Stahl dünn; maille/Knochen robust); Werkstoff: weiches Metall → dicker/stumpfer
    // ════════════════════════════════════════════════════════════════════
    function ableitenKlinge(t) {
        const s = t.stich,
            zug = t.zug || 0,
            L = t.laenge;
        const zm = ZIELMAT[t.ziel] || ZIELMAT.fleisch,
            ws = WERKSTOFF[t.werkstoff] || WERKSTOFF.stahl,
            cl = (v, a, b) => Math.max(a, Math.min(b, v));
        const matThick = 1 + (0.62 - ws.haerte) * 0.85; // weicheres Metall → dickerer (stumpferer) Schliff
        const w0 = cl(0.03 + L * 0.016 - s * 0.018, 0.013, 0.055); // Schneiden breit, Stechen schmal
        const th0 = cl((0.0028 + L * 0.0026 + s * 0.0032) * matThick, 0.0028, 0.013); // Stechen=Knickstab → Tiefe (×Länge×Stich)×Material
        const fam = s > 0.66 ? "raute" : s < 0.34 ? "linse" : "sechs"; // Raute=steifster Stab · Linse=Schneide · Sechs=Kompromiss
        const fuller = fam === "raute" ? 0 : cl((1 - s) * 0.62 * Math.min(1, L + 0.1), 0, 0.72); // I-Träger nur lang & nicht-Raute
        const thTip = cl(0.52 - s * 0.16, 0.3, 0.6); // Stechen stärker distal (schneller Ort, dicke Basis)
        const wTip = cl(0.4 - s * 0.24, 0.1, 0.55); // Stechen spitzer
        // halten.K3 (additiv) — ein NACHGEBENDES Ziel (zm.biege: der stehende Halm) fasst nur eine HOHLE Schneide: wo ihr
        // Zug-Winkel φ den Reibungswinkel des Halms nicht übersteigt (tan φ ≤ μ), schiebt sie ihn vor sich her. Die Mittellinie
        // krümmt sich GEGEN die einschneidige Schneide (kruemmung < 0: die Sichel), bis die Spitze den Reibungswinkel plus den
        // Zug-Winkel der Aufgabe trägt — tan φ_Spitze = tan(atan μ + atan zug) = |kruemmung|·π/(2·L) (die Steigung von curveY).
        const hohl = zm.biege ? (zm.mu + zug) / (1 - zm.mu * zug) : 0;
        return {
            w0,
            wTip,
            th0,
            thTip,
            fam,
            fuller,
            fullerW: 0.6,
            klinge: L,
            flat: cl(0.46 - s * 0.1, 0.3, 0.52),
            kruemmung: hohl ? (-2 * L * hohl) / Math.PI : cl(zug * 0.15, 0, 0.2),
            single: zug > 0.5,
            intent: s > 0.6 ? "stich" : t.ziel === "holz" || hohl ? "nutz" : "hieb",
        };
    }
    // ════════════════════════════════════════════════════════════════════
    // DAS GESETZ DES BOGENS — elastische Energiespeicherung, Form aus Balkentheorie.
    //   Wurfarm = biegender Balken. auszug→Armlänge. Dehnungsgrenze→Dicke (dünner biegt schärfer ohne Bruch).
    //   Zugkraft→Breite (F ∝ E·w·t³/L³). Recurve emergiert: kurzer Auszug / dehnbares Material speichert Energie früh.
    //   Gemessen: Zugkraft (N) und gespeicherte Energie ∝ E·w·t·L·dehnung² — beides aus dem Balken, nicht getippt.
    // ════════════════════════════════════════════════════════════════════
    function ableitenBogen(t) {
        const A = t.auszug,
            Z = t.zugkraft,
            bm = BOGENMAT[t.material] || BOGENMAT.holz,
            cl = (v, a, b) => Math.max(a, Math.min(b, v));
        const limbLen = cl(0.4 + A * 0.42, 0.3, 0.92); // Auszug → Wurfarmlänge
        const recurve = cl((1 - A) * 0.5 + (bm.dehnung - 1) * 0.55, 0, 0.65); // kurzer Auszug / dehnbares Material → Recurve
        const tBase = cl(0.009 * bm.dehnung, 0.007, 0.02); // Dicke aus Dehnungsgrenze
        const wBase = cl((0.024 * Z) / bm.E + 0.012, 0.018, 0.058); // Breite aus Zugkraft ÷ Steifigkeit
        const draw = 0.3 + A * 0.62;
        const zugN = Z * 320; // Zugkraft = Ziel, in Newton
        const { stored, eta, energie } = bogenArbeit(zugN, draw, recurve);
        return {
            limbLen,
            recurve,
            tBase,
            wBase,
            riserLen: 0.13,
            draw,
            zugN,
            energie,
            stored,
            eta,
            bogenMat: t.material,
        };
    }
    // DIE ARBEIT DES BOGENS aus seiner Form (halten.K3, aus ableitenBogen gehoben, byte-gleich): Zugkraft zugN über den Auszug
    // draw, die Recurve lädt die Kurve vorn und hebt den Wirkungsgrad — bogenEnergie liest sie an der präparierten Gestalt.
    function bogenArbeit(zugN, draw, recurve) {
        const curveF = 1.0 + recurve * 0.26; // Recurve lädt die Kraft-Weg-Kurve vorn
        const stored = 0.5 * zugN * draw * curveF; // gespeicherte Energie [J] = Fläche unter Kraft-Weg
        const eta = 0.46 + recurve * 0.2; // Wirkungsgrad
        return { stored, eta, energie: stored * eta }; // Pfeilenergie [J] — SI, kein Fudge, gegen Stretton 114J geeicht
    }
    // Aufgabe → Form: füllt die Form-Parameter aus der Aufgabe (vor snapBases). Gattung = Aufgabe, Form folgt.
    function applyTask(P) {
        if (!P.task) return;
        const t = P.task;
        if (t.art === "keil") {
            Object.assign(P, ableitenKeil(t));
        } else if (t.art === "pick") {
            Object.assign(P, ableitenPick(t));
        } else if (t.art === "graben") {
            Object.assign(P, ableitenGraben(t));
        } else if (t.art === "klinge") {
            Object.assign(P, ableitenKlinge(t));
        } else if (t.art === "bogen") {
            Object.assign(P, ableitenBogen(t));
        }
    }

    // ── Kern-Zustand: die aktive TRADITION (Lab-Start = Frank; measure liest sie für die
    //    Gehilz-Masse [eg], buildWeaponModel/buildInstance für Werkstoff × Form). Die Shell
    //    spiegelt ihre Auswahl via setTradition; im Foundry-Worker bleibt sie LAB-FEST
    //    Frank → deterministische Verträge (s. Kopf). ──
    var currentTrad = TRADITIONEN.Frank;
    function setTradition(T) {
        currentTrad = T && typeof T === "object" ? T : TRADITIONEN.Frank;
    }

    // ── der Trainingsplatz-Bauer des Labs (byte-treu Z.1411–1418): EINE Gattung → die
    //    komplette Waffe als Group — der Paritäts-Anker für buildInstance (der Waffen-
    //    ständer der Arena baut EXAKT hierüber). ──
    function buildWeaponModel(name) {
        const tp = Object.assign({ flat: 0.42, _kBase: 0 }, GATTUNGEN[name]);
        if (tp.task) {
            tp.task = Object.assign({}, tp.task);
            tp.task.werkstoff = tradWerkstoff(currentTrad);
            applyTask(tp);
            snapBases(tp);
        } else snapBases(tp);
        shapeByTradition(tp, currentTrad);
        const g = new THREE.Group();
        try {
            if (tp.modus === "bogen") {
                tp.drawFrac = 0;
                g.add(buildBogen(tp, M.wood));
            } else {
                const S = stations(tp);
                if (!S.impact) {
                    g.add(loftBlade(tp, S));
                    g.add(buildGuard(tp, S, currentTrad));
                    g.add(buildGrip(tp, S, currentTrad));
                    g.add(buildPommel(tp, S, currentTrad));
                } else {
                    if (tp.modus === "wucht") tp.schaftR = griffD(intentControl(tp)) * 0.5;
                    g.add(buildHaft(tp, S));
                    g.add(buildHead(tp, S));
                }
            }
        } catch (e) {}
        return g;
    }

    // ── B1 REZEPTE — die GATTUNGEN des Labs im Vertrags-Namensraum [a-z0-9_-]+
    //    (`lab` = der Schöpfer-Wortlaut der Buttons; Umlaute normalisiert ae/oe/ss).
    //    Die Rezept-Menge ist BEWUSST alle 23 Gattungen: Waffen UND Werkzeuge — die
    //    tool:true-Einträge (Messer/Fällaxt/Spaltmaul/Vorschlaghammer/Beil/Spitzhacke/
    //    Spaten/Schaufel/Sichel) decken die geraet_spitzhacke-Klasse. ──
    // prettier-ignore
    var REZEPT_ZU_GATTUNG = {
        langschwert: "Langschwert", saebel: "Säbel", degen: "Degen", grossschwert: "Großschwert",
        dolch: "Dolch", messer: "Messer",
        langbogen: "Langbogen", kriegsbogen: "Kriegsbogen", reiterbogen: "Reiterbogen", recurvebogen: "Recurvebogen",
        streitkolben: "Streitkolben", kriegsaxt: "Kriegsaxt", kriegshammer: "Kriegshammer", keule: "Keule", flegel: "Flegel",
        faellaxt: "Fällaxt", spaltmaul: "Spaltmaul", vorschlaghammer: "Vorschlaghammer", beil: "Beil",
        spitzhacke: "Spitzhacke", spaten: "Spaten", schaufel: "Schaufel", sichel: "Sichel",
    };

    // ── B1-Ableitung (eine Quelle, zwei Sichten — das porta-SLIDERS→PARAMS-Muster):
    //    die GATTUNGEN sind die Lab-Wahrheit, PRESETS ist die Vertrags-Sicht. `s` trägt
    //    die FLACHEN numerischen Dials der Gattung (griff/knaufR/parier/schaft/…);
    //    fx.place {mode:"hand"} = das Platzierungs-Gesetz als DATEN (Wörterbuch v1 §2.4:
    //    Spawn/Befehl/Hand — KEIN Worldgen; der Host-Dispatch gibt null, gate-bewiesen).
    //    fx.task = die Aufgaben-DNA (Strings+Zahlen, JSON-klonbar, must-ignore für
    //    Alt-Leser) · fx.tool = die Werkzeug-Marke des Labs. KEIN fx.wield: das Lab
    //    trägt keine gezeichneten Reichweiten-/Schwung-Zahlen — seine Lehren sind aus
    //    der Geometrie GEMESSEN, und der Wield-Richter ist Ω-PHYSIS im Host (N6.6,
    //    M3/M9: das Lab eicht, der Host lebt). ──
    var PRESETS = (function () {
        var out = {};
        for (var id in REZEPT_ZU_GATTUNG) {
            if (!Object.prototype.hasOwnProperty.call(REZEPT_ZU_GATTUNG, id)) continue;
            var name = REZEPT_ZU_GATTUNG[id];
            var G = GATTUNGEN[name];
            if (!G) continue;
            var s = {};
            for (var k in G) {
                if (!Object.prototype.hasOwnProperty.call(G, k)) continue;
                if (typeof G[k] === "number" && isFinite(G[k])) s[k] = G[k];
            }
            var fx = { place: { mode: "hand" } };
            if (G.tool) fx.tool = true;
            if (G.task) fx.task = Object.assign({}, G.task);
            // W-A4b — DER GRIFF ALS VERTRAGS-DATEN (fx.held, Woerterbuch-v1-Geist: GESTALT+
            // GESETZ reisen als Daten): dieselbe P-Praeparation wie buildInstance (Task-DNA +
            // snapBases + Tradition, OHNE materials — stations ist reine Mathematik) liefert
            // die Griff-MITTE auf der Template-X-Achse. Klinge: (0+griff)/2 · Werkzeug/Wucht:
            // die echte Haft-Spanne aus der Task-Geometrie · Bogen: 0 (Riser-Mitte am
            // Ursprung). Der Hand-Konsument des Wirts LIEST diese Zahl — kein Dial-Raten.
            var tp = Object.assign({ flat: 0.42, _kBase: 0 }, G);
            if (tp.task) {
                tp.task = Object.assign({}, tp.task);
                tp.task.werkstoff = tradWerkstoff(currentTrad);
                applyTask(tp);
                snapBases(tp);
            } else snapBases(tp);
            shapeByTradition(tp, currentTrad);
            var S = stations(tp);
            fx.held = {
                gripX: S && !S.bogen && isFinite(S.xGrip0) && isFinite(S.xGripEnd) ? (S.xGrip0 + S.xGripEnd) / 2 : 0,
            };
            // DAS SEIL ALS VERTRAGS-DATEN (physik.K4, additiv, must-ignore): trägt die Gattung ein Seil, reist sein Gesetz mit — der
            // Eintrag der Tafel, der Anker und die Ruhe-Richtung an der Vorlage. Der Leser der Welt (die Hand) und das Labor
            // rechnen damit denselben Löser (`seilZustand` · `seilSchritt`); andere Rezepte tragen das Feld nie.
            if (G.seil && S && !S.bogen) fx.seil = seilGesetz(tp, S);
            out[id] = { kind: "weapon", lab: name, s: s, fx: fx };
        }
        return out;
    })();

    // ── B4 PARAMS (Vertrags-Form {id,lab,min,max,step,def,law,grp}) — ABGELEITET aus den
    //    zwei Lab-Regler-Tabellen (PARAMS_BLADE + PARAMS_IMPACT, byte-treu oben; die ids
    //    sind disjunkt). `def` kommt aus dem LAB-STARTZUSTAND P (Z.911–918 byte-treue
    //    Werte) — die Tabellen selbst tragen kein def-Feld, der Startwert IST die eine
    //    dokumentierte Quelle des Labs. Die Werkstatt rendert ihre Slider AUS diesen
    //    Daten (W-A1-Generik), der ov-Kanal von buildInstance liest dieselben ids. ──
    // prettier-ignore
    var PARAM_DEFAULTS = {
        klinge: 0.95, w0: 0.045, wTip: 0.30, th0: 0.0065, thTip: 0.40, fuller: 0.55, fullerW: 0.6,
        kruemmung: 0.0, griff: 0.24, knaufR: 0.021, parier: 0.11,
        schaft: 0.58, schaftR: 0.016, kopfLen: 0.12, socketR: 0.022, beta: 30, reach: 0.052, edgeLen: 0.10,
    };
    var PARAMS = (function () {
        var src = PARAMS_BLADE.concat(PARAMS_IMPACT);
        var out = [];
        for (var i = 0; i < src.length; i++) {
            var d = src[i];
            out.push({
                id: d.id,
                lab: d.lab,
                min: d.min,
                max: d.max,
                step: d.step,
                def: PARAM_DEFAULTS[d.id],
                law: d.law || undefined,
                grp: d.grp,
            });
        }
        return out;
    })();

    // ── B5 LEHREN (Vertrags-Form {id,lab,unit,pass,hint}) — ABGELEITET aus der Lab-
    //    LEHREN-Tafel: pass = das hieb-Band (die Referenz-Absicht des Lab-Startzustands,
    //    bandFor-Fallback). Die VOLLE Absichts-Matrix (BANDS) + der lebende Richter
    //    (evalLehren, urteilt gegen P.intent) reisen daneben — s. B5-STAND im Kopf. ──
    var LEHREN_B5 = (function () {
        var out = [];
        for (var i = 0; i < LEHREN.length; i++) {
            var L = LEHREN[i];
            out.push({ id: L.id, lab: L.lab, unit: L.unit, pass: bandFor(L.key, "hieb"), hint: L.hint });
        }
        return out;
    })();

    // ── B5-Mess-Funktion (M3: der Export der SELBEN Formeln, die die Lab-Tafel zeigt —
    //    je Lehre ihr integrierter Messwert aus measure(P); nicht-anwendbare [na] → null). ──
    function messen(P) {
        var m = measure(P);
        var out = {};
        for (var i = 0; i < LEHREN.length; i++) {
            var L = LEHREN[i];
            out[L.id] = L.na(m) ? null : L.fn(m);
        }
        return out;
    }

    // ── B2: buildInstance(rezeptId, seed, lod, ov?) — die EINE Bau-Funktion ──
    // Deterministisch (rein aus den Parametern, s. Kopf: seed reserviert, Goldens cv:5
    // frieren die Seed-Invarianz ein); lod wird auf die einzige getragene Stufe 0
    // geklemmt (kindStages.weapon=[0] — L1/L2 gradet der Wirt). Die Sequenz ist EXAKT
    // buildWeaponModel (Gattung → Aufgabe×Kultur-Werkstoff → snapBases → Tradition),
    // plus der ov-REGLER-KANAL (B4): P-Overrides NACH Gattung×Tradition = die Lab-
    // Slider-Semantik (Slider schreiben P nach dem Gattungs-/Traditions-Zug; für
    // modus wucht bleibt schaftR lab-treu aus dem Greifer-Kontakt abgeleitet).
    // Ausgang: EINE THREE.Group, Welt-Matrizen aktualisiert — die Naht sind die
    // Float32-Attribute ihrer Meshes (G2.2).
    function buildInstance(rezeptId, seed, lod, ov) {
        // die Gestalten der Arena (w4-arena-welt) bauen nach ihrem Gesetz (`bauGeraet`, unten); jede Klinge bleibt byte-gleich
        if (ARENA_ARTEN[rezeptId]) return bauGeraet(rezeptId, seed, lod, ov);
        var name = REZEPT_ZU_GATTUNG[rezeptId];
        if (!name || !GATTUNGEN[name]) return null;
        materials();
        var tp = Object.assign({ flat: 0.42, _kBase: 0 }, GATTUNGEN[name]);
        // V18.466 (rein additiv) — DIE TRADITION IST WÄHLBAR: ov.__tradition
        // (Frank/Nihon/Pars/Urvolk/Brut — die TRADITIONEN-Tabelle) wählt die
        // orthogonale Design-Sprache; ohne ov bleibt der Bau byte-identisch
        // LAB-FEST Frank (die v5-Klingen-Goldens laufen ov-frei). __-Schlüssel
        // sind STEUER-Passagiere und wandern nie in die Bau-Parameter.
        var trad =
            ov && typeof ov.__tradition === "string" && TRADITIONEN[ov.__tradition]
                ? TRADITIONEN[ov.__tradition]
                : currentTrad;
        if (tp.task) {
            tp.task = Object.assign({}, tp.task);
            tp.task.werkstoff = tradWerkstoff(trad);
            applyTask(tp);
            snapBases(tp);
        } else snapBases(tp);
        shapeByTradition(tp, trad);
        if (ov && typeof ov === "object") {
            for (var k in ov) {
                if (!Object.prototype.hasOwnProperty.call(ov, k)) continue;
                if (k.indexOf("__") === 0) continue;
                tp[k] = ov[k];
            }
        }
        // DIE STUFE TRÄGT IHRE ZEILE (pipeline.K3, B2c — auch am Rand jedes Reglers): die Wicklung zählt ihre Ringe aus der
        // Griff-Länge (ein Ring je 2,2 cm); trägt der Bau mehr Dreiecke als die Zeile, fällt die Teilung jedes Rings um das
        // Verhältnis und der Bau steht neu (höchstens vier Mal) — ein Bau auf seiner Zeile bleibt byte-gleich.
        var zeile = PORTAL_RENDER_CONFIG.lod.budget.weapon[0].tris;
        // DER REGLER FÜHRT (KI K2, Vertrag B4): ein schaftR im ov steht über dem Griff-Gesetz der Wucht-Waffe — ohne ov leitet
        // bauWaffe ihn wie das Lab ab (byte-gleich); vorher überschrieb die Ableitung jeden Wert, der Regler bewegte keines
        // der 22 Rezepte.
        var schaftRFest = !!(ov && typeof ov === "object" && Object.prototype.hasOwnProperty.call(ov, "schaftR"));
        for (var versuch = 0; ; versuch++) {
            var g = bauWaffe(tp, trad, schaftRFest);
            var n = 0;
            g.traverse(function (o) {
                if (o.isMesh) n += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3;
            });
            if (n <= zeile || versuch === 4) break;
            g.traverse(function (o) {
                if (o.geometry) o.geometry.dispose();
            });
            _wickelDetail *= Math.min(0.97, zeile / n);
        }
        _wickelDetail = 1;
        // DAS GERÄT ALTERT (patina1, `STOFF_GESETZ.verschleiss`): ov.alter (Jahre) · ov.klima · ov.gebrauch — die Klinge rostet, der
        // Schaft vergraut, das Leder bleicht; ohne Alter das Gerät wie geschmiedet
        if (ov && ov.alter > 0) STOFF_GESETZ.verschleissGruppe(g, ov.alter, ov.klima, ov.gebrauch);
        g.userData = { kind: "weapon", rezeptId: rezeptId, seed: seed, lod: 0 };
        g.updateMatrixWorld(true);
        return g;
    }
    var _wickelDetail = 1; // die Teilung der Wicklungs-Ringe (1 = das Lab-Maß; buildInstance senkt sie nur über der Zeile)
    function bauWaffe(tp, trad, schaftRFest) {
        var g = new THREE.Group();
        if (tp.modus === "bogen") {
            tp.drawFrac = 0;
            g.add(buildBogen(tp, M.wood));
        } else {
            var S = stations(tp);
            if (!S.impact) {
                g.add(loftBlade(tp, S));
                g.add(buildGuard(tp, S, trad));
                g.add(buildGrip(tp, S, trad));
                g.add(buildPommel(tp, S, trad));
            } else {
                if (tp.modus === "wucht" && !schaftRFest) tp.schaftR = griffD(intentControl(tp)) * 0.5;
                g.add(buildHaft(tp, S));
                g.add(buildHead(tp, S));
            }
        }
        return g;
    }

    // ── Der Namensraum (Vertrag v1.1 §7): Manifest-Blöcke + Gesetz- und Bau-Vokabular ──
    // ═══ ARENA-GEFUEHL (rein additive DATEN-Zeilen, Schoepfer-Vertrags-Akt
    // 16.07.: "vollende die verbindungen ... kein offen") — DIE GEFUEHLS-
    // GESETZE der Pruefstand-Arena als REISENDE Daten. N6.6-Revision: der
    // Kern traegt jetzt auch die SCHWUNG-Konstanten des Wirts (dauerProSqrtI
    // et al. — die Omega-PHYSIS-Formel dauer = dauerProSqrtI*sqrt(I) bleibt
    // Wirts-Gesetz, ihre ZAHLEN wohnen hier: EIN Regler fuer Arena UND Welt).
    // gefuehl: Hit-Stop/Erschuetterung skalieren mit der TREFFER-ENERGIE
    // (keRefJ — die 114-J-Eichung der Arena); der Wirt mappt freeze auf
    // seine Anzeige-Uhr und shake auf den Kamera-Dip. bogen: die EINE
    // Schuss-Physik v0 = sqrt(2*E/mArrow) mit E = ableitenBogen(task).energie
    // (Welle L 06.10.: die Wirts-Eichung zugJouleRef 28.9 J*zug*aus fiel, sie
    // trug 25-41 % der Studio-Energie); auszugSec/fovZug/fovRuhe = das Arena-
    // Zieh-Gefuehl (Auszug ueber 0.9 s, Blick verengt 75->54).
    // SPIEGEL-ZENSUS 17.07. (rein additiv, byte-gleiche Zahlen der bisherigen
    // Stamm-Literale — SWING_/BOGEN_LAWS schrumpfen dort auf reine Fallbacks):
    // schwung traegt jetzt auch die HIEB-GEOMETRIE (Phasen-Anteile, Sweep-
    // Bogen +-arcHalfRad um den Blick, Klingen-Kapselradius, Arm-Anteil +
    // Deckel der Reichweite, Sweep-Ursprung ueber der Koerper-Position);
    // gefuehl den STOSS + das TOD-KIPPEN (Kipp-Dauer, Leichnam, Versinken). Der Stoss
    // (0710-2, das EINE Impuls-Gesetz des Wirts, AnazhRealm.STOSS): der Schlag
    // ist ein Koerper mit der wirksamen Masse und dem Impuls p des
    // trefferUrteil, verstaerkt um wucht (das Gefuehl der Arena); die Masse des
    // Ziel-Leibs teilt ihn. Ein ungemessener Schlag (Faust, Eigenwerk) traegt
    // p = knockback * pProKb. Vorher ein Positions-Satz min(stossCap,
    // kb*stossProKb)*stossSkala: 2,16 m fuer jede Waffe und jedes Ziel.
    // wucht 2,7 (0710-4): geeicht an der Masse der Gestalt (der Fuchs wiegt
    // 15 kg statt der 35 kg der alten Kapsel — mit 6 trug ihn die Keule 9,7 m,
    // jetzt wieder ~2 m; der Baer der Groesse 1 wiegt 335 kg und rutscht kaum);
    // bogen den PFEIL-FLUG (Lebenszeit, Kapselradius, Muendungs-Abstand vor
    // der Schulter). guete: die GEMESSENE Waffen-Guete (gueteFaktor unten)
    // mappt den bestandenen Lehren-Anteil linear [faktorLeer..faktorVoll] —
    // ein Archetyp (alles pass) schlaegt mit faktorVoll = byte-alter Wucht.
    var ARENA = {
        schwung: {
            // WELLE L (06.10.): die Kreatur-Trefferfläche ist die GESTALT — die
            // Glieder-Kapseln des Tiers (tetrapoda TREFFER_ZONE benennt je Glied
            // die Zone, der Wirt passt die Kapsel aus dem Studio-Mesh, dieselbe
            // Passung wie das Fern-Bild). Die senkrechte Säule kapselRK/RMin/
            // Y0/Y1 (0.55/0.35/0.1/1.4 · L) ist GEFALLEN: sie war gattungs- und
            // höhenblind (Hirsch L 0,64 flach 1/10, hangab 2/8).
            // EINHEITSBREI-SCHNITT (18.07.): die Dauer-Konstante für die
            // Trägheit in echten kg·m² — seit physik K1 (23.10.) für JEDES
            // Gerät: die Messung der Klinge (kampfMasze) wie die Gestalt des
            // Eigenwerks (Wirt _eigenwerkMasze, Teile × ρ der Stoff-Zeile); die
            // Tag-Konstante dauerProSqrtI (0.55) fiel mit ihrem Leser: Langschwert
            // (I 0.137) → ~0.52 s, Grossschwert (0.336) → ~0.81 s, Dolch
            // klemmt flink auf minDauerSec, Vorschlaghammer träge auf max.
            dauerProSqrtIKg: 1.4,
            minDauerSec: 0.25,
            maxDauerSec: 1.8,
            handDauerSec: 0.4,
            windupFrac: 0.3,
            strikeFrac: 0.25,
            arcHalfRad: 1.1,
            // VERTRAGS-AKT Welle LF 09.10. (Leben-Schau, Posten 2: „die Klinge trifft, wo man sie sieht"): der Radius der
            // Klingen-Kapsel ist die Klinge selbst — halbe Breite 3 cm und 4 cm Spiel — statt 0,35 m. Die dicke Kapsel
            // ersetzte die Stetigkeit des Sweeps (ein Takt trug die Spitze des Großschwerts 0,45 m weit): sie traf bis
            // 0,35 m vor der sichtbaren Klinge, im Treffer-Takt stand die Klinge 30° neben dem Hirsch. Die Stetigkeit trägt
            // jetzt der Wirt (Teil-Schritte des Sweeps, die Spitze höchstens KAMPF_SWEEP_SCHRITT_M je Schritt).
            bladeRadiusM: 0.07,
            reachBaseM: 0.9,
            reachMaxM: 6,
            shoulderH: 1.2,
            // VERTRAGS-AKT K13 11.10. (rein additiv): DER SCHWUNG-KEGEL der Ziel-Wahl. Liegt kein Leib unter dem
            // Fadenkreuz, waehlt der Hieb das Ziel im Sektor, den die Klinge fegt: Gier +-arcHalfRad um den Blick,
            // Neigung bis zielKegelUntenRad (35 Grad) unter dem Fadenkreuz, in der Reichweite der Klinge. Wer
            // waagrecht ueber den Wolf blickt, trifft den Wolf (vorher 0 von 48 Horizont-Faellen); ueber dem
            // Fadenkreuz und hinter dem Ruecken waehlt er nie. Welt (Wirt) und Arena-Lab lesen DIESE Zeile.
            zielKegelUntenRad: 0.61,
        },
        gefuehl: {
            freezeMinSec: 0.04,
            freezeMaxSec: 0.2,
            dipMin: 2.0,
            dipMax: 6.5,
            keRefJ: 114,
            wucht: 2.7,
            pProKb: 0.5,
            kippDauerSec: 1.0,
            // VERTRAGS-AKT Welle LF 09.10. (Leben-Schau, Posten 7: „der Körper verschwindet"): der Leichnam liegt
            // leichnamSec (Kreatur-Uhr) auf der Flanke und sinkt in der letzten Spanne leichnamSinkSec in die Erde —
            // statt kippNachklangSec 0,35 (nach 1,35 s war der Hirsch fort, es blieb kein Leichnam). Der Nachklang fiel
            // mit ihm (sein einziger Leser war der Despawn).
            leichnamSec: 90,
            leichnamSinkSec: 4,
        },
        bogen: {
            mArrow: 0.05,
            auszugSec: 0.9,
            fovZug: 54,
            fovRuhe: 75,
            minAuszugFrac: 0.25,
            maxFlugSec: 5,
            radiusM: 0.12,
            muendungM: 1.2,
        },
        guete: {
            faktorVoll: 1.0,
            faktorLeer: 0.55,
            // DIE WIRKUNG (Welle L 06.10.): der Schadens-Faktor eines Treffers ist
            // seine Energie (trefferUrteil.KE) gegen die Arena-Eichung
            // gefuehl.keRefJ — dieselbe Größe wie der Prüfstand (e = KE × Zone).
            // GEFALLEN: die Klemme mEffDmgMin/Max (0.6/2.2; 10 von 17 Rezepten
            // saßen auf 2.2, Schaufel = Kriegshammer) und ihr Referenz-Gewicht
            // mEffRefKg (0.25).
        },
        // halten-gesetz 22.10. (rein additiv): DAS WERK AM STOFF (werkUrteil) — buendelM: der Kontakt-Radius, bei dem
        // eine stoßende Front die Hälfte ihrer Energie in den Sprödbruch bündelt (Auerbach: die Bruchlast wächst mit dem
        // Radius des Eindringkörpers), zugleich die Tiefe, an der der Dorn der Hacke gemessen wird; schoepfM2: die
        // Blatt-Fläche, bei der ein Blatt die Hälfte des Losen hebt.
        werk: { buendelM: 0.01, schoepfM2: 0.02 },
        // DIE TREFFER-ZONEN des Prüfstands (die Fechtpuppe der Shell, aimDummy):
        // Schadens-Faktor je Zone — EINE Tafel für Puppe UND Welt-Tier (tetrapoda
        // TREFFER_ZONE ordnet jedem Glied seine Zone zu).
        zonen: {
            kopf: { n: "Kopf", mul: 2.4 },
            brust: { n: "Brust", mul: 1.5 },
            bauch: { n: "Bauch", mul: 1.2 },
            bein: { n: "Bein", mul: 0.8 },
            fuss: { n: "Fuß", mul: 0.6 },
        },
    };

    // ── GUETE (rein additiv, Spiegel-Zensus 17.07.) — DIE GEMESSENE WAFFEN-GUETE
    //    ALS KAMPF-FAKTOR: dieselbe P-Praeparation wie buildInstance (Gattung →
    //    Task×Werkstoff → snapBases → Tradition → ov-Regler, __-Schluessel sind
    //    STEUER-Passagiere), dann urteilt evalLehren gegen die Absichts-Baender;
    //    der bestandene Anteil (pass 1 · warn 0.5 · fail 0; na zaehlt nicht)
    //    mappt linear in [guete.faktorLeer, guete.faktorVoll]. Bogen → faktorVoll
    //    (seine Kraft reist schon als zugkraft×auszug in der EINEN Schuss-
    //    Physik). Der Wirt multipliziert den Faktor auf stats.damage — die
    //    geschmiedete FORM kaempft: eine Attrappe schlaegt matt. ──
    // EINHEITSBREI-SCHNITT (18.07.) — DIE EINE P-PRÄPARATION (reine Extraktion
    // aus gueteFaktor, byte-treu): Gattung → Task×Werkstoff → snapBases →
    // Tradition → ov-Regler (__-Schlüssel sind STEUER-Passagiere). gueteFaktor
    // UND kampfMasze lesen dieselbe Präparation — eine Wahrheit, zwei Urteile.
    function prepP(rezeptId, ov) {
        var name = REZEPT_ZU_GATTUNG[rezeptId];
        if (!name || !GATTUNGEN[name]) return null;
        var tp = Object.assign({ flat: 0.42, _kBase: 0 }, GATTUNGEN[name]);
        var trad =
            ov && typeof ov.__tradition === "string" && TRADITIONEN[ov.__tradition]
                ? TRADITIONEN[ov.__tradition]
                : currentTrad;
        if (tp.task) {
            tp.task = Object.assign({}, tp.task);
            tp.task.werkstoff = tradWerkstoff(trad);
            applyTask(tp);
            snapBases(tp);
        } else snapBases(tp);
        shapeByTradition(tp, trad);
        if (ov && typeof ov === "object") {
            for (var k in ov) {
                if (!Object.prototype.hasOwnProperty.call(ov, k)) continue;
                if (k.indexOf("__") === 0) continue;
                tp[k] = ov[k];
            }
        }
        return tp;
    }

    // EINHEITSBREI-SCHNITT (18.07.) — DIE KAMPF-MASSE JE GATTUNG: measure
    // (die Metrologie) urteilt über die PRÄPARIERTE Gattung; der Wirt fährt
    // Schwung-Dauer (∝ √Trägheit), Reichweite (Gesamtlänge) und Schadens-
    // Faktor (effektive Masse) aus DIESEN Zahlen — ein Dolch ist flink+kurz,
    // ein Grossschwert träge+lang. Bogen → null (die Schuss-Physik bleibt
    // ARENA.bogen). Unbekanntes Rezept → null (die Gattungs-Tafel ist die
    // Domänen-Wand — der Wirt fällt auf seinen Emergenz-Pfad für Eigenwerke).
    function kampfMasze(rezeptId, ov) {
        var tp = prepP(rezeptId, ov);
        if (!tp) return null;
        if (tp.modus === "bogen") return null;
        if (tp.modus === "wucht") tp.schaftR = griffD(intentControl(tp)) * 0.5;
        var m = measure(tp);
        if (!m || !m.S || !isFinite(m.M) || !(m.S.L > 0)) return null;
        var I = m.Inorm * m.M * m.S.L * m.S.L; // die rohe Trägheit um den Pivot (Inorm = I/(M·L²))
        return {
            laengeM: m.S.L,
            masseKg: m.M,
            traegheit: I,
            mEff: m.mEffFrac * m.M,
            pob: m.PoB,
            // die Messung selbst (Welle L, additiv): das Treffer-Urteil liest sie (Schneide, Knoten, Ort)
            mess: m,
            // die Front des Werks (halten-gesetz, additiv): wie seine Gestalt auf den Stoff trifft — werkUrteil liest sie
            front: schlagFront(tp, m),
        };
    }

    // ═══ DAS TREFFER-URTEIL (Welle L 06.10., additiv) — die EINE Treffer-Physik ═══
    // Bis hierher lebte sie nur in der Prüfstand-Shell (landMelee) — die Welt las 3 von 14 Größen und
    // fünf Phantom-Leser (zoneMulAt/zoneKindAt/zoneJuiceAt/handlingMul/handlingWindF, 0 Definitionen).
    // m = measure-Ergebnis (Shell: measure(P); Welt: kampfMasze(...).mess); t = der Treffer:
    //   vLat (quer zur Klinge) · vAx (längs, Stich) [m/s] · edgeQ (|v̂·Schneide|, gemessen; sonst 1) ·
    //   zone (Schlüssel in ARENA.zonen) · P (die Parameter — nur der Stich mit Ort rechnet die Durchdringung
    //   gegen die echten Sektionsflächen).
    // STICH (vAx > 0.9·vLat): KE = ½·mEff·vAx², Durchdringung W(x) = σ·∫A ds · SCHNITT (Schneide < 32°):
    // KE = ½·mEff·vLat²·Schnitt·Knoten·Schneide · SCHLAG sonst. p = mEff·v ist die WUCHT (Schaden, Stoß).
    function trefferUrteil(m, t) {
        t = t || {};
        var vLat = Math.max(0, +t.vLat || 0);
        var vAx = Math.max(0, +t.vAx || 0);
        var clamp = function (v, a, b) {
            return Math.max(a, Math.min(b, v));
        };
        var mEff = Math.max(0.02, (m.mEffFrac || 0.2) * m.M);
        var thrust = vAx > vLat * 0.9;
        var sharp = m.edgeWinkel != null && m.edgeWinkel < 32;
        var KE, art, clean, verdict, v;
        var pen = null;
        var edgeQ = null;
        if (thrust) {
            v = vAx;
            KE = 0.5 * mEff * vAx * vAx;
            var sigEff = 1e6 * (0.3 + ZIELMAT.holz.hart); // Pell ≈ Holz/Stroh: ~1 MPa, mit der Ziel-Härte
            if (m.betaDeg != null && t.P && m.S) {
                // Arbeit gegen die ECHTEN Sektionsflächen, von der Spitze rückwärts: W(x) = σ·∫A ds
                var LB = m.S.xPoint - m.S.xBlade0,
                    NX = 36,
                    dx = LB / NX,
                    W = 0;
                pen = LB * 100;
                for (var i = 0; i < NX; i++) {
                    var x = (i + 0.5) * dx,
                        A = sectionMoments(sectionAt(1 - x / LB, t.P)).A;
                    W += sigEff * A * dx;
                    if (W >= KE) {
                        pen = x * 100;
                        break;
                    }
                }
            } else pen = 100 * Math.cbrt((3 * KE) / (Math.PI * sigEff)); // Wuchtkopf: stumpfer 90°-Kegel
            art = "STICH";
            clean = m.betaDeg != null && pen >= 6;
            verdict = clean
                ? "spitzer Ort — durchdringt"
                : m.betaDeg != null
                  ? "zu flach oder zu langsam — bleibt stecken"
                  : "kein Ort — prallt ab";
        } else {
            v = vLat;
            var kn = schwingKnoten(m),
                cutF = sharp ? 1.0 + ((32 - (m.edgeWinkel || 30)) / 32) * 0.9 : 0.5,
                flex = kn.flex,
                nodeF = kn.nodeF;
            edgeQ = sharp ? clamp(t.edgeQ != null ? t.edgeQ : 1, 0.15, 1) : 1;
            KE = 0.5 * mEff * vLat * vLat * cutF * (0.55 + 0.45 * nodeF) * (sharp ? 0.25 + 0.75 * edgeQ : 1);
            art = sharp ? "SCHNITT" : "SCHLAG";
            clean = nodeF > 0.82 && edgeQ > 0.75;
            verdict = clean
                ? "am Knoten, Schneide führt — sauber"
                : sharp && edgeQ <= 0.75
                  ? "die Schneide liegt quer — flach getroffen"
                  : "abseits des Knotens — " + (flex > 1.2 ? "die biegsame Klinge schwingt" : "Vibration");
        }
        var zk = t.zone && ARENA.zonen[t.zone] ? t.zone : null;
        // DER TREFFER-WEG (Welle LF 09.10., additiv — nur wer t.weg reicht, die Shell reicht ihn nie): t.weg = [xLo, xHi],
        // wo die Waffe den Leib auf ihrem Bogen durchquert (m ab dem Knauf, gemessen am ganzen Bogen, nie an der ersten
        // Kontaktstelle). Getroffen wird am Punkt des Wegs, der dem SCHLAGPUNKT S.impactX am nächsten liegt (dort misst
        // mEff; t.vLat/vAx sind das Tempo dieses Punkts). Liegt der Leib nur am Griff oder nur an der Spitze, sinkt die
        // Wirkung mit dem Abstand zum Schlagpunkt — das Gesetz der Bambus-Probe des Prüfstands, 1 − 1,4·|x − x_S|/L mit
        // dem Boden 0,25 (die benannte, begrenzte Streuung) —, der Impuls mit ihrer Wurzel (KE = p²/2m bei derselben
        // Masse). Vorher richtete die erste Kontaktstelle der Welt-Klinge: das Großschwert 1,6–138 J je Lage des Leibs.
        var eff = 1,
            ort = null;
        if (t.weg && m.S && isFinite(m.S.impactX) && m.S.L > 0) {
            var xs = m.S.impactX,
                xa = Math.min(+t.weg[0], +t.weg[1]),
                xb = Math.max(+t.weg[0], +t.weg[1]),
                xh = isFinite(xa) && isFinite(xb) ? clamp(xs, xa, xb) : xs,
                ab = Math.abs(xh - xs) / m.S.L;
            eff = clamp(1 - 1.4 * ab, 0.25, 1);
            // der Ort heißt Schlagpunkt nur, wo die Wirkung voll ist (der Weg kreuzt x_S) — jede Minderung nennt ihre Seite;
            // vorher hieß das Band |x − x_S| < 0,12·L Schlagpunkt, die Wirkung darin fiel schon bis 0,83 (ungenannt)
            ort = xh === xs ? "schlagpunkt" : xh < xs ? (xh < (m.S.xBlade0 || 0) ? "hand" : "griffnah") : "spitze";
            KE *= eff;
        }
        return {
            art: art,
            KE: KE,
            v: v,
            p: mEff * v * Math.sqrt(eff),
            mEff: mEff,
            pen: pen,
            clean: clean,
            edgeQ: edgeQ,
            verdict: verdict,
            zone: zk,
            zoneMul: zk ? ARENA.zonen[zk].mul : 1,
            eff: eff,
            ort: ort,
        };
    }

    // DER KNOTEN DES SCHLAGS (aus trefferUrteil gehoben, byte-gleich): wie weit der Stoßmittelpunkt vom Knoten der
    // Grundschwingung liegt (flex: die biegsame Klinge schwingt weiter) — der Anteil der Energie, der nicht im Griff
    // verschwingt. Treffer-Urteil und Werk-Urteil lesen ihn.
    function schwingKnoten(m) {
        var nd = Math.abs((m.xcopL != null ? m.xcopL : 0.7) - 0.776),
            flex = Math.max(0.4, Math.min(3.0, 50 / (m.f1 || 50)));
        return { flex: flex, nodeF: Math.max(0.4, Math.min(1, 1 - 1.6 * nd * flex)) };
    }

    // ═══ DAS WERK AM STOFF (halten-gesetz 22.10., additiv) — wie die Gestalt auf Holz, Stein, Erde wirkt ═══
    // DIE FRONT eines Werks — gemessen an seiner Geometrie, nie an seinem Namen: eine SCHNEIDE (die echte Fase edgeWinkel
    // — Klinge, Axt, Spaltmaul), eine STOSSENDE Front mit dem Radius ihrer Kontakt-Fläche (der Dorn der Hacke auf
    // ARENA.werk.buendelM Tiefe nach seinem eigenen Profil spikeZ, die Bahn des Hammers, die Trommel des Vorschlag-
    // hammers, die Flansch-Kante des Kolbens als Fläche gleichen Inhalts, der Kopf der Keule) oder ein BLATT mit seiner
    // Fläche (grabeBlatt). Wer die Gestalt umformt (ov kopfTyp, beta, …), formt die Front.
    function schlagFront(P, m) {
        var ws = (P.task && P.task.werkstoff) || P.werkstoff || "stahl";
        // die HOHLE Schneide (halten.K3, additiv): an der Stelle s der Klinge trägt die Schneide auf der hohlen Seite der
        // gekrümmten Mittellinie (curveY) den Zug-Winkel tan φ(s) = hohl·sin(πs/2), hohl = |kruemmung|·π/(2·klinge) — die
        // einschneidige Klinge nur bei kruemmung < 0 (die Schneide liegt bei −W, die Mitte biegt nach −Y), die zweischneidige
        // bei jeder Krümmung; ein Wucht-Kopf krümmt nie (hohl 0). klingeM: die Länge, über die s läuft.
        if (m.edgeWinkel != null) {
            var kr = P.modus === "klinge" ? P.kruemmung || 0 : 0;
            return {
                art: "kante",
                winkelDeg: m.edgeWinkel,
                werkstoff: ws,
                hohl: kr < 0 || (kr > 0 && !P.single) ? (Math.abs(kr) * Math.PI) / (2 * P.klinge) : 0,
                klingeM: P.modus === "klinge" ? P.klinge : 0,
            };
        }
        if (P.kopfTyp === "grabeblatt") return { art: "blatt", flaecheM2: (P.bladeW || 0.16) * (P.bladeLen || 0.24) };
        var sR = P.socketR,
            r;
        if (P.kopfTyp === "pick") {
            var pl = P.pickLen || 0.16,
                u = 1 - Math.min(1, ARENA.werk.buendelM / pl);
            r = sR * 0.55 * Math.pow(Math.cos((u * Math.PI) / 2), 0.62) + 0.0004;
        } else if (P.kopfTyp === "hammer") r = sR * 0.92;
        else if (P.kopfTyp === "sledge") r = sR * 1.35;
        else if (P.kopfTyp === "kolben") r = Math.sqrt(((P.flangeLen || P.kopfLen * 0.7) * 0.01) / Math.PI);
        else r = sR * 1.57; // die Keule (und jeder Kopf ohne Schneide): der größte Radius ihres Profils
        return { art: "stoss", rKontaktM: r };
    }

    // ÖFFNET DIE FORM DEN BODEN? Ein Blatt hebt ihn, eine Spitze (Kontakt unter dem Bündel-Maß) bricht ihn auf; eine
    // Schneide, eine Bahn, ein Kolben schlagen in ihn. Der Wirt fragt es für den Klick auf den Boden (graben).
    function oeffnetBoden(front) {
        return !!front && (front.art === "blatt" || (front.art === "stoss" && front.rKontaktM < ARENA.werk.buendelM));
    }

    // DER STOFF DES WERKS (halten.K3 Staffel 2, additiv): woraus der Teil ist, der am Ziel arbeitet und sich abnutzt — der
    // Werkstoff der Gestalt (Klinge, Kopf, Blatt: Tradition × Aufgabe), die Keule ihr Holz (headModel wiegt ihren Kopf mit
    // RHO.holz), der Bogen sein Wurfarm aus Holz (buildBogen). Der Wirt liest die Zeile dieses Stoffs. null = kein Rezept.
    function werkStoff(rezeptId, ov) {
        var tp = prepP(rezeptId, ov);
        if (!tp) return null;
        if (tp.modus === "bogen" || tp.kopfTyp === "keule") return "holz";
        return (tp.task && tp.task.werkstoff) || tp.werkstoff || "stahl";
    }

    // DIE PFEIL-ENERGIE EINES BOGENS (halten.K3 Staffel 2, additiv): die Arbeit seiner präparierten Gestalt samt Prägung —
    // dieselbe Zahl wie ableitenBogen(task).energie, solange die Form die Aufgabe trägt; eine umgeformte Recurve, ein anderer
    // Auszug schießen nach der neuen Form. null = kein Bogen.
    function bogenEnergie(rezeptId, ov) {
        var tp = prepP(rezeptId, ov);
        return tp && tp.modus === "bogen" ? bogenArbeit(tp.zugN, tp.draw, tp.recurve).energie : null;
    }

    // DER ZIEL-STOFF eines Dings in der Welt: der häufigste seiner Stoffe mit eigener Zeile in ZIELMAT (stoffe = {Name:
    // Anzahl}); trägt keiner eine Zeile, die Zeile der nächsten Härte (haerte = die Härte der Welt, 0..1).
    function zielStoff(stoffe, haerte) {
        var best = null,
            n = 0;
        for (var k in stoffe) {
            if (Object.prototype.hasOwnProperty.call(ZIELMAT, k) && stoffe[k] > n) {
                best = k;
                n = stoffe[k];
            }
        }
        if (best) return best;
        var h = +haerte || 0,
            d = Infinity;
        for (var z in ZIELMAT) {
            if (Math.abs(ZIELMAT[z].hart - h) < d) {
                d = Math.abs(ZIELMAT[z].hart - h);
                best = z;
            }
        }
        return best;
    }

    // DAS WERK-URTEIL — derselbe Schlag wie im Treffer (die Energie ½·mEff·v² am Schlagpunkt, ohne den Teil, der im Griff
    // verschwingt: Masse × Tempo), und der Stoff antwortet nach dem Weg, den die Front nimmt (km = kampfMasze, t = { vLat,
    // ziel: Schlüssel in ZIELMAT }):
    //   SCHNITT (Schneide): der Keil trennt, was Gefüge hat und weich ist — (1 − hart)·spalt, mit dem Keil-Vorteil
    //     μ/(tan(α/2) + μ) gegen die Reibung des Ziels und dem HALT der Fase: die Schneide trägt die Last eines Hiebs auf
    //     dieses Ziel (kantenLast, Hauen) nur, wenn sie so stumpf ist, wie edgeBeta es verlangt — darunter bricht sie aus
    //     mit dem Quadrat der Dicke (das Widerstandsmoment der Fase).
    //   BRUCH (stoßende Front): der Schlag sprengt, was hart ist und kein Gefüge hat, das ihn fängt — hart·(1 − spalt),
    //     gebündelt nach dem Kontakt-Radius r: buendelM/(buendelM + r).
    //   HUB (Blatt): das Blatt hebt, was weich ist und kein Gefüge hat — (1 − hart)·(1 − spalt), nach seiner Fläche.
    // W = Energie × Wirkgrad (J, die Arbeit am Stoff). null = kein Kern-Gerät oder kein Ziel.
    function werkUrteil(km, t) {
        var m = km && km.mess,
            F = km && km.front,
            Z = t && ZIELMAT[t.ziel];
        if (!m || !F || !Z) return null;
        var v = Math.max(0, +t.vLat || 0),
            mEff = Math.max(0.02, (m.mEffFrac || 0.2) * m.M),
            E = 0.5 * mEff * v * v * (0.55 + 0.45 * schwingKnoten(m).nodeF),
            weg,
            grad,
            halt = 1;
        if (F.art === "kante") {
            var th = Math.tan((F.winkelDeg * Math.PI) / 360),
                noetig = edgeBeta(F.werkstoff, kantenLast({ modus: "wucht", ziel: t.ziel }));
            halt = Math.min(1, Math.pow(th / Math.tan((noetig * Math.PI) / 360), 2));
            weg = "schnitt";
            grad = (Z.mu / (th + Z.mu)) * halt * (1 - Z.hart) * Z.spalt;
        } else if (F.art === "blatt") {
            weg = "hub";
            grad = (F.flaecheM2 / (F.flaecheM2 + ARENA.werk.schoepfM2)) * (1 - Z.hart) * (1 - Z.spalt);
        } else {
            weg = "bruch";
            grad = (ARENA.werk.buendelM / (ARENA.werk.buendelM + F.rKontaktM)) * Z.hart * (1 - Z.spalt);
        }
        // DER NACHGEBENDE HALM (halten.K3, additiv — nur ein Ziel mit biege): die Schneide fasst ihn, wo ihr Zug-Winkel den
        // Reibungswinkel übersteigt (hohl·sin(πs/2) > μ, ab s0 = (2/π)·asin(μ/hohl)); dort schneidet sie, davor schiebt sie
        // den Halm weg: fang = 1 − s0, grad × (1 − biege + biege·fang). fangM ist die Länge der fassenden Schneide längs
        // ihres Bogens (L·∫ √(1 + tan²φ) ds über [s0, 1]) — das Band, das ein Zug mäht. Eine Front ohne hohle Schneide fasst
        // keinen Halm (fang 0).
        var fang = null,
            fangM = 0;
        if (Z.biege) {
            var hohl = F.art === "kante" ? F.hohl || 0 : 0,
                s0 = hohl > Z.mu ? (2 / Math.PI) * Math.asin(Z.mu / hohl) : 1;
            fang = 1 - s0;
            for (var i = 0; i < 16; i++) {
                var tanPhi = hohl * Math.sin((Math.PI / 2) * (s0 + ((i + 0.5) * fang) / 16));
                fangM += (Math.sqrt(1 + tanPhi * tanPhi) * fang) / 16;
            }
            fangM *= F.klingeM || 0;
            grad *= 1 - Z.biege + Z.biege * fang;
        }
        var u = { weg: weg, E: E, W: E * grad, grad: grad, halt: halt, ziel: t.ziel };
        if (fang !== null) {
            u.fang = fang;
            u.fangM = fangM;
        }
        return u;
    }

    // DER LEHREN-ANTEIL einer vorbereiteten Gestalt (pass 1, warn ½, na zählt nicht) ∈ [0, 1].
    function lehrenAnteil(tp) {
        if (tp.modus === "wucht") tp.schaftR = griffD(intentControl(tp)) * 0.5;
        var res = evalLehren(tp);
        var sum = 0;
        var n = 0;
        for (var i = 0; i < res.length; i++) {
            if (res[i].st === "na") continue;
            n++;
            if (res[i].st === "pass") sum += 1;
            else if (res[i].st === "warn") sum += 0.5;
        }
        return n > 0 ? sum / n : 1;
    }

    // DIE GÜTE ALS ANTEIL (Welle L 06.10., additiv): der bestandene Lehren-Anteil ∈ [0, 1] einer Gestalt samt Prägung —
    // die EINE Güte eines Schmiede-Geräts (der Wirt liest sie für Schaden, Werkstoff-Kraft und Equip-Fold; gueteFaktor
    // bildet sie auf [faktorLeer, faktorVoll] ab). null = kein Rezept; ein Bogen trägt 1.
    // DIE HAND (Meisterkarte 2 mensch.sport.kunst#2, additiv): `hand` das Können dessen, der das Stück macht (1 = das Band der
    // Guten); ohne Hand die Güte der Gestalt allein, byte-gleich. Mit ihr trägt das Stück den Anteil der Gestalt, den die Hand
    // trifft: 1 − `handFehler`.
    function gueteAnteil(rezeptId, ov, hand) {
        var tp = prepP(rezeptId, ov);
        if (!tp) return null;
        var g = tp.modus === "bogen" ? 1 : lehrenAnteil(tp);
        return hand == null ? g : g * (1 - handFehler(hand));
    }

    // DER FEHLER DER HAND (kunst#2): der Anteil des Werks, den die Hand des Könnens `k` verfehlt. Das Potenzgesetz der Übung trägt
    // Zeit UND Fehler (Newell & Rosenbloom 1981; das Können des Wirts ist die Rate der Guten, `LEBENSLAUF.uebung`) — der Fehler fällt
    // wie 1 / k (ANGENOMMEN: derselbe Exponent wie die Zeit). Das Band: Birkmeyer et al. 2013 (N Engl J Med 369:1434, 20 Chirurgen,
    // die Technik im Video von Fachgenossen bewertet, 10 343 Eingriffe) — das unterste Quartil des Könnens 14,5 %, das oberste 5,2 %
    // Komplikationen (2,8×); `gut` der Fehler am Band der Guten (k 1 ↔ das oberste Quartil, ANGENOMMEN), 14,5 % trifft die Hand k 0,36.
    var HAND = Object.freeze({ gut: 0.052 });
    function handFehler(k) {
        k = +k;
        if (!(k >= 0) || !isFinite(k)) throw new Error("GÜTE: die Hand " + k + " ist kein Können");
        return k > HAND.gut ? HAND.gut / k : 1;
    }

    function gueteFaktor(rezeptId, ov) {
        var tp = prepP(rezeptId, ov);
        if (!tp) return ARENA.guete.faktorVoll;
        if (tp.modus === "bogen") return ARENA.guete.faktorVoll;
        var score = lehrenAnteil(tp);
        var f = ARENA.guete.faktorLeer + (ARENA.guete.faktorVoll - ARENA.guete.faktorLeer) * score;
        return isFinite(f) && f > 0 ? f : ARENA.guete.faktorVoll;
    }

    // ═══ DER PFEIL (Welle LF 09.10., additiv) — die EINE Gestalt für Prüfstand und Welt ═══
    // Schaft, Bodkin-Spitze, Nocke und drei Federn (die Leitfeder rot), längs +X (die Flug-Richtung), die Mitte des Schafts
    // im Ursprung. Die Albedo trägt der Vertex — die Paletten-Hexe als sRGB-Absicht, linear gerechnet (linKanal, das
    // FARB-GESETZ), kein Farb-Management der Laufzeit rechnet mit —, der Stoff ist weiß (hautStoff): Labor (r128) und Welt
    // (r184, Haupt-Faden) tragen dieselbe Farbe. Vorher baute nur die Prüfstand-Shell den Pfeil (mit eigenen Farben); die
    // Welt zeichnete einen braunen MeshBasic-Zylinder ohne Licht und Schatten (Leben-Schau 07.10., K-D8, Bild ks08).
    var PFEIL = Object.freeze({
        laengeM: 0.72,
        schaftR: 0.0035,
        schaft: 0x9a7a4a,
        spitze: 0x9099a0,
        nocke: 0x222428,
        feder: 0xe8e0d0,
        leitfeder: 0xd24b4b,
    });
    // halten.K2 (additiv): der Stoff, mit dem der Pfeil trifft — die Bodkin-Spitze ist Eisen (M.iron, buildPfeil)
    var PFEIL_STOFF = "eisen";
    function vertexAlbedo(geo, hex) {
        var r = linKanal(((hex >> 16) & 255) / 255),
            g = linKanal(((hex >> 8) & 255) / 255),
            b = linKanal((hex & 255) / 255);
        var n = geo.attributes.position.count;
        var c = new Float32Array(n * 3);
        for (var i = 0; i < n; i++) {
            c[i * 3] = r;
            c[i * 3 + 1] = g;
            c[i * 3 + 2] = b;
        }
        geo.setAttribute("color", new THREE.BufferAttribute(c, 3));
        return geo;
    }
    function buildPfeil() {
        materials();
        var L = PFEIL.laengeM,
            shR = PFEIL.schaftR;
        var G = new THREE.Group();
        var teil = function (geo, mat, hex) {
            var e = new THREE.Mesh(vertexAlbedo(geo, hex), hautStoff(mat));
            e.castShadow = e.receiveShadow = true;
            return e;
        };
        var schaft = teil(new THREE.CylinderGeometry(shR, shR, L, 8), M.wood, PFEIL.schaft);
        schaft.rotation.z = Math.PI / 2;
        G.add(schaft);
        var spitze = teil(new THREE.ConeGeometry(shR * 1.8, 0.035, 8), M.iron, PFEIL.spitze);
        spitze.rotation.z = -Math.PI / 2;
        spitze.position.set(L / 2 + 0.017, 0, 0);
        G.add(spitze);
        var nocke = teil(new THREE.CylinderGeometry(shR * 1.5, shR, 0.02, 8), M.cord, PFEIL.nocke);
        nocke.rotation.z = Math.PI / 2;
        nocke.position.set(-L / 2 - 0.01, 0, 0);
        G.add(nocke);
        for (var i = 0; i < 3; i++) {
            var fl = teil(new THREE.BoxGeometry(0.05, 0.022, 0.0015), M.cord, i === 0 ? PFEIL.leitfeder : PFEIL.feder);
            var grp = new THREE.Group();
            fl.position.set(-L / 2 + 0.04, 0.011, 0);
            grp.add(fl);
            grp.rotation.x = (i / 3) * Math.PI * 2;
            G.add(grp);
        }
        G.userData = { kind: "pfeil" };
        return G;
    }

    // ════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
    // DIE ARENA IN DER WELT (w4-arena-welt 31.10., rein additiv — die Klingen und ihre Goldens bleiben byte-gleich). Jede Art
    // der Prüfstand-Szene des Labors ist eine Gestalt dieses Gesetzbuchs: 22 Geräte und 3 Bauten des Hofs (ARENA_ARTEN), dazu
    // die 17 Glieder, die sich bewegen oder wiederholen. Die Klasse ist EINE Art im Buch, `arena` (das Muster der Ausstattung
    // des Fachwerks: Feuerstelle, Brunnen und Marktstand unter EINER Art; der Bauplan heißt arena_<Gestalt>), mit EINER Zeile je
    // Stufe: L0 · L1 · Wurf (Stufe 3, NUR-WURF, ihre Fernform `__fern`) auf der Zeile der Ausstattung (L0 3 400 / 2 · L1 620 / 2
    // · Wurf 48 / 1). Die Kollision trägt jede Gestalt selbst (`__huelle`, Kollision == Optik je Saat und Regler), die
    // Substanz der Art ist die der Pell. Die Farbe als Vertex-Albedo (FARB-GESETZ: das Hex ist sRGB-Absicht,
    // der Vertex trägt seinen linearen Wert, der Stoff ist weiß), jedes Teil in dem Stoff, der es IST (`ARENA_STOFF`, je
    // Stoff EIN Gitter) — auf die Zeile `draws` faltet das Budget-Gesetz am Studio-Ausgang (phyto-core budgetErzwingen,
    // nur innerhalb EINER Seh-Klasse), nie der Kern. Die Streuung aus einem Strom je (Same, Salz) — nie Math.random. Der
    // Ursprung jedes Glieds ist sein Gelenk.
    // DAS GESETZ DES GERÄTS (`geraet*`): Pendel, Drehung, Feder und Leib antworten dem EINEN Stoß — der Impuls des Schlags
    // (trefferUrteil p, verstärkt um ARENA.gefuehl.wucht) gegen die wirksame Masse des Geräts am Kontakt, das EINE
    // Impuls-Gesetz `stossImpuls` (der Wirt rechnet mit DIESER Funktion) —, Masse und Trägheit aus der Gestalt mal ρ ihres
    // Stoffs; Labor und Welt lesen dieselben Zeilen. Es ruht, wenn Ausschlag und Tempo unter der Ruhe-Zeile liegen.
    // ════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
    var ARENA_STUFEN = [0, 1, 3];
    var ARENA_BUDGET = {
        0: { tris: 3400, draws: 2, schatten: 0 },
        1: { tris: 620, draws: 2, schatten: 3 },
        3: { tris: 48, draws: 1, schatten: 3, nurWurf: true },
        fernform: "huelle",
    };
    // Die Palette der Arena (sRGB-Absicht; das Holz auf dem Boden des Bands der Natur — die Linse gate:gegenstand-stoff
    // urteilt das Mittel je Stoff): die Hölzer der Gestelle, Stroh und Seil, das Leder der Polster, die Lacke der Ziele.
    // prettier-ignore
    var ARENA_FARBE = {
        // die Hölzer der Gestelle sind Arten des Holz-Gesetzes (baukasten-holz K1; bis K1 drei Brauntöne ohne Art)
        holz: STOFF_GESETZ.holzBild("fichte:geoelt").hex, holzDunkel: STOFF_GESETZ.holzBild("eiche:umbra").hex, holzHell: STOFF_GESETZ.holzBild("fichte:roh").hex, weide: 0x9a8a4a, bambus: 0x86a544, bambusKnoten: 0x5f7e2c,
        stroh: 0xb89a52, tatami: 0xb8a27c, seil: 0x8a7240, seilDunkel: 0x6e5a3a, leder: 0x6e4a2c, polster: 0x6e4a32,
        ball: 0x5a4a40, sack: 0x6e5a38, sackKappe: 0x5a4a2e, leinen: 0xb6a06a, papier: 0xd6c596, gambeson: 0x6a5840,
        haut: 0x8a6a4a, kapuze: 0x4a3e30, lackRot: 0x8a3a28, lackSchwarz: 0x2e2626, rot: 0xc23b2b, weiss: 0xe8e2d4,
        kreide: 0xe8dcc0, schiefer: 0x556070, kirmesWand: 0x2c2438, kirmesLeiste: 0x4a4458, kirmesDach: 0x8a3050,
        ente: 0xd8553a, schnabel: 0xe0a020, gold: 0xd8c050, scheibeWeiss: 0xf4f0e8, ringGold: 0xfff15a, ringRot: 0xf24b4b,
        ringBlau: 0x3aa0e0, ringSchwarz: 0x222222, cloutGelb: 0xe0d088, cloutRot: 0xc85a3a, cloutSand: 0xcab876,
        ton: 0xc85a3a, pendelHell: 0xd8cab0, pendelBlau: 0x2f4858, gruen: 0x2f7a45, gruenDunkel: 0x245a35, gruenHell: 0x3f8a55,
        kopfRot: 0xc83828, schnabelGelb: 0xe0a830, fahneGruen: 0x6fcf73,
        eisen: 0x8a8e94, eisenDunkel: 0x75777a, messing: 0xc8a44a, harnisch: 0x9298a0, harnischDunkel: 0x5c5c64, klinge: 0xb8c0c8,
    };
    // Die Wappen der Kampf-Felder (Wappenrock, Helmzier, Banner): die Wahl ist die Saat (Same mod Zahl), die Tönung ihr Strom.
    var ARENA_WAPPEN = {
        rock: [0x7a3030, 0x3a4e78, 0x4a6a34, 0x7a4030, 0x40607a],
        zier: [0xc0b020, 0xc8c8d0, 0xb05030],
        banner: [0x7a3030, 0x3a4e78, 0x4a6a34, 0x7a6a2a, 0x4a6a54, 0x6a6440, 0x506a50, 0x6a5a40],
    };
    // Die Dichte der Stoffe einer Gestalt (kg/m³): Holz und Metalle aus den Zeilen dieses Buchs (RHO, MAT), die Polster als
    // das, was sie sind — Stroh in Leinen, Leder mit Werg gestopft, das Seil, das Tuch, der gebrannte Ton.
    var ARENA_RHO = { stroh: 120, polster: 300, schnur: 500, tuch: 400, ton: 1800, lack: 0, holz: 0, eisen: 0, stahl: 0, messing: 0 };
    // Der volle Anteil des Volumens je Stoff (die Masse): der Stahl der Arena ist Blech über dem Leib (Harnisch, Helm, Klinge —
    // 2 bis 3 mm über der Hülle, 3 %); ein Teil kann seinen Anteil selbst nennen (`fuell`: Rohr, Rahmen, Hohlkörper).
    var ARENA_FUELL = { stahl: 0.03 };
    function arenaRho(st) {
        if (st === "holz" || st === "lack") return RHO.holz;
        if (st === "eisen") return MAT.eisen.rho;
        if (st === "stahl") return MAT.stahl.rho;
        if (st === "messing") return MAT.bronze.rho;
        return ARENA_RHO[st] || RHO.holz;
    }
    // DER STOFF JEDES TEILS (die Faltung ist der Konsument, gate:asset-contract (11)): das Material, das sein Stoff IST — Holz ·
    // Lack (bemaltes Holz, Papier und gebrannter Ton der Ziele) · Stroh · Tuch · Schnur · Polster (Leder, mit Werg gestopft) ·
    // Eisen · Stahl · Messing; die Seh-Klasse trägt das Material (`__seh`: die Metalle metall, alles andere stoff). Je Material
    // EIN Gitter in dieser Reihe — auf die Zeile `draws` faltet das Budget-Gesetz der Brücke, die kleinere Fläche in die größere.
    var ARENA_STOFF = { holz: "wood", lack: "lack", ton: "lack", stroh: "stroh", tuch: "tuch", schnur: "cord", polster: "leather", eisen: "iron", stahl: "steelRaw", messing: "brass" };
    // Der Welt-Stoff jedes Arena-Stoffs (die Substanz des Wirts kennt holz · leder · eisen · stahl · bronze · erde): Stroh,
    // Polster, Seil und Tuch tragen als Leder (sie halten den Leib, Pfeil und Klinge), der Ton als Erde.
    var ARENA_WELTSTOFF = { holz: "holz", lack: "holz", stroh: "leder", polster: "leder", schnur: "leder", tuch: "leder", ton: "erde", eisen: "eisen", stahl: "stahl", messing: "bronze" };

    // Ein Strom je (Same, Salz): nur Ganzzahl-Arithmetik (plattformgleich), eigene Ströme halten die Gestalt über die Stufen
    // deckungsgleich (L1 zieht dieselben Zahlen, baut nur gröber). Der Labor-Prüfstand zieht seine Würfe aus demselben Strom.
    // Vor-Mischung und Generator leben EINMAL (Welle SAMEN): samen-core `salzStrom` — derselbe Strom wie die Ausstattung des
    // Fachwerks (bis hier je Kern eine Kopie), gelesen je Ruf am globalen Namen (die Lese-Spur der Platte sieht ihn).
    function arenaStrom(seed, salz) {
        var S = root.__samenCore;
        if (!S) throw new Error("schmiede-core: der Samen-Kern fehlt (samen-core.js lädt vor jedem Kern)");
        return S.salzStrom(seed, salz);
    }

    // DER TEILE-SAMMLER: eine Gestalt ist eine Liste reiner Zahlen (Form, Maße, Teilung, Stoff, Farbe, Lage, Drehung Euler XYZ,
    // Skala) — der Bau, die Substanz, die Treffer-Kapseln und die Masse lesen DIESELBE Liste (ohne THREE: der Manifest-Teil
    // bleibt THREE-frei). k ist der Maßstab der Gestalt (Lage und Maße). `fein` fällt in der L1.
    function arenaSammler(k) {
        k = k || 1;
        var L = [];
        function teil(f, a, n, st, c, p, r, s, o) {
            var t = {
                f: f,
                a: a.map(function (v) {
                    return v * k;
                }),
                n: n,
                st: st,
                c: c,
                p: (p || [0, 0, 0]).map(function (v) {
                    return v * k;
                }),
                r: r || [0, 0, 0],
                s: s || [1, 1, 1],
            };
            if (o && o.fein) t.fein = true;
            if (o && o.hs) t.hs = o.hs;
            if (o && o.fuell) t.fuell = o.fuell; // der volle Anteil des Volumens (Blech, Rohr, Rahmen) — die Masse
            L.push(t);
            return t;
        }
        return {
            teile: L,
            zyl: function (rt, rb, h, n, st, c, p, r, o) {
                return teil("zyl", [rt, rb, h], [n], st, c, p, r, o && o.s, o);
            },
            box: function (w, h, d, st, c, p, r, o) {
                return teil("box", [w, h, d], [1], st, c, p, r, null, o);
            },
            kugel: function (rad, n, m, st, c, p, s, r, o) {
                return teil("kugel", [rad], [n, m], st, c, p, r, s, o);
            },
            ring: function (R, rr, n, m, st, c, p, r, o) {
                return teil("ring", [R, rr], [n, m], st, c, p, r, null, o);
            },
            kegel: function (rad, h, n, st, c, p, r, o) {
                return teil("kegel", [rad, h], [n], st, c, p, r, null, o);
            },
            // die Scheibe: Ringe gleicher Ebene (Radien aufsteigend, je Band seine Farbe) in der lokalen XY-Ebene, Normale +Z —
            // ein Ziel aus EINER Fläche (gestapelte Scheiben flimmern in der Ferne)
            scheibe: function (radien, farben, n, st, p, r, o) {
                var t = teil("scheibe", radien, [n], st, farben[0], p, r, null, o);
                t.farben = farben;
                return t;
            },
        };
    }
    var _AQ = Math.PI / 2;
    // prettier-ignore
    var ARENA_BAU = {
        // ── DER HOF ──
        dojo: function (t) {
            var F = ARENA_FARBE, cs = [[-3.35, -3.45], [3.35, -3.45], [-3.35, 3.45], [3.35, 3.45]], i;
            for (i = 0; i < 4; i++) {
                t.zyl(0.085, 0.11, 3.3, 10, "holz", F.holz, [cs[i][0], 1.65, cs[i][1]]);
                t.box(0.5, 0.5, 0.08, "holz", F.holzDunkel, [cs[i][0] + (cs[i][0] < 0 ? 0.32 : -0.32), 2.95, cs[i][1]], null, { fein: 1 });
            }
            for (i = -1; i <= 1; i += 2) {
                t.box(7.1, 0.15, 0.16, "holz", F.holzDunkel, [0, 3.25, i * 3.45]);
                t.box(0.16, 0.15, 7.3, "holz", F.holzDunkel, [i * 3.35, 3.25, 0]);
            }
            for (i = 0; i <= 9; i++) t.box(7.1, 0.05, 0.06, "holz", F.holz, [0, 3.36, -3.45 + (i * 6.9) / 9], null, i % 2 ? { fein: 1 } : null);
            var ln = [[-2.45, -2.95], [2.45, -2.95], [-2.45, 2.95], [2.45, 2.95]];
            for (i = 0; i < 4; i++) {
                t.zyl(0.12, 0.12, 0.26, 12, "holz", F.papier, [ln[i][0], 2.78, ln[i][1]]);
                t.zyl(0.04, 0.13, 0.05, 12, "holz", F.holzDunkel, [ln[i][0], 2.93, ln[i][1]], null, { fein: 1 });
                t.zyl(0.005, 0.005, 0.34, 4, "holz", F.holzDunkel, [ln[i][0], 3.12, ln[i][1]], null, { fein: 1 });
            }
        },
        waffentisch: function (t) {
            var F = ARENA_FARBE, W = Object.keys(REZEPT_ZU_GATTUNG).length * 0.55 + 0.6, i;
            t.box(0.55, 0.82, W, "holz", F.holz, [0, 0.41, 0]);
            t.box(0.62, 0.06, W, "holz", F.holzHell, [0, 0.85, 0]);
            t.box(0.06, 0.55, W, "holz", F.holzDunkel, [-0.27, 1.13, 0]);
            // die Rückwand hinter dem Tisch: Bretter, Ständer je 1,8 m, die Kappe
            t.box(0.18, 2.7, W + 0.2, "holz", F.holzDunkel, [-0.4, 1.35, 0]);
            var nb = Math.max(2, Math.round((W + 0.2) / 1.8) + 1);
            for (i = 0; i < nb; i++) t.box(0.22, 2.7, 0.1, "holz", F.holz, [-0.32, 1.35, -(W + 0.2) / 2 + 0.05 + (i * (W + 0.1)) / (nb - 1)], null, { fein: 1 });
            t.box(0.4, 0.12, W + 0.2, "holz", F.holzDunkel, [-0.35, 2.78, 0]);
        },
        torii: function (t) {
            var F = ARENA_FARBE, H = 3.6, W = 3.0, i;
            for (i = -1; i <= 1; i += 2) {
                t.zyl(0.13, 0.17, H, 12, "lack", F.lackRot, [0, H / 2, (i * W) / 2]);
                t.zyl(0.22, 0.26, 0.18, 12, "lack", F.lackSchwarz, [0, 0.09, (i * W) / 2]);
            }
            t.box(0.4, 0.2, W + 1.3, "lack", F.lackSchwarz, [0, H + 0.16, 0], [0.03, 0, 0]);
            t.box(0.32, 0.14, W + 0.9, "lack", F.lackRot, [0, H - 0.02, 0]);
            t.box(0.24, 0.18, W + 0.2, "lack", F.lackRot, [0, H - 0.7, 0]);
            t.box(0.06, 0.5, 0.34, "lack", F.lackSchwarz, [0, H - 0.38, 0], null, { fein: 1 });
        },
        // ── DER WAFFENHOF ──
        pell: function (t) {
            var F = ARENA_FARBE, i, a;
            t.zyl(0.035, 0.05, 1.65, 12, "holz", F.holz, [0, 0.825, 0]);
            for (i = 0; i < 4; i++) {
                a = (i / 4) * Math.PI * 2;
                t.zyl(0.02, 0.025, 0.5, 8, "holz", F.holz, [Math.cos(a) * 0.16, 0.04, Math.sin(a) * 0.16], [-Math.sin(a) * 0.5, 0, Math.cos(a) * 0.5]);
            }
            t.zyl(0.1564, 0.17, 0.62, 16, "stroh", F.stroh, [0, 1.12, 0]);
            for (i = 0; i < 3; i++) t.ring(0.1717, 0.012, 7, 18, "schnur", F.seil, [0, [1.34, 1.14, 0.92][i], 0], [_AQ, 0, 0], { fein: 1 });
            for (i = -1; i <= 1; i += 2) {
                t.zyl(0.05, 0.06, 0.34, 10, "stroh", F.stroh, [0, 1.33, i * 0.22], [i * 0.5, 0, 0]);
                t.ring(0.052, 0.01, 6, 12, "schnur", F.seil, [0, 1.26, i * 0.3], [0, _AQ, 0], { fein: 1 });
            }
            t.zyl(0.05, 0.07, 0.1, 10, "polster", F.leder, [0, 1.48, 0]);
            t.kugel(0.135, 16, 14, "polster", F.leder, [0, 1.63, 0], [1, 1.12, 1]);
            t.ring(0.118, 0.005, 6, 18, "schnur", F.seilDunkel, [0, 1.63, 0], null, { fein: 1 });
        },
        stechringe: function (t) {
            var F = ARENA_FARBE;
            for (var i = -1; i <= 1; i += 2) t.zyl(0.07, 0.09, 2.5, 10, "holz", F.holz, [i * 1.35, 1.25, 0]);
            t.box(3.0, 0.1, 0.1, "holz", F.holzDunkel, [0, 2.5, 0]);
        },
        stechring: function (t) {
            var F = ARENA_FARBE, L = 0.78;
            t.zyl(0.006, 0.006, L, 4, "schnur", F.seilDunkel, [0, -L / 2, 0]);
            t.ring(0.16, 0.026, 8, 22, "messing", F.messing, [0, -L - 0.16, 0], null, { fuell: 0.12 });
        },
        quintane: function (t) {
            var F = ARENA_FARBE;
            t.zyl(0.3, 0.38, 0.2, 12, "holz", F.holzDunkel, [0, 0.1, 0]);
            t.zyl(0.09, 0.13, 1.32, 12, "holz", F.holz, [0, 0.66, 0]);
            t.zyl(0.08, 0.08, 0.14, 10, "holz", F.holzDunkel, [0, 1.32, 0]);
        },
        quintanenarm: function (t) {
            var F = ARENA_FARBE;
            t.box(2.0, 0.08, 0.08, "holz", F.holz, [0, 0, 0]);
            t.zyl(0.33, 0.33, 0.04, 16, "lack", F.lackRot, [1.0, 0, 0], [0, 0, _AQ]);
            t.kugel(0.07, 10, 8, "messing", F.messing, [1.04, 0, 0], null, null, { fuell: 0.2 });
            t.box(0.02, 0.52, 0.05, "lack", F.kreide, [1.028, 0, 0]);
            t.zyl(0.14, 0.17, 0.52, 10, "schnur", F.sack, [-1.0, -0.12, 0], [0, 0, 0.12], { fuell: 0.5 });
            t.kugel(0.15, 10, 8, "schnur", F.sackKappe, [-0.94, -0.35, 0], null, null, { fuell: 0.5 });
        },
        pendelkugel: function (t) {
            var F = ARENA_FARBE, H = 2.7;
            for (var i = -1; i <= 1; i += 2) {
                t.zyl(0.08, 0.1, H, 10, "holz", F.holz, [i * 0.85, H / 2, 0]);
                t.box(0.42, 0.12, 0.55, "holz", F.holzDunkel, [i * 0.85, 0.06, 0]);
                t.box(0.5, 0.5, 0.08, "holz", F.holzDunkel, [i * 0.85 - i * 0.3, H - 0.45, 0], null, { fein: 1 });
            }
            t.box(2.1, 0.17, 0.18, "holz", F.holzDunkel, [0, H, 0]);
            t.ring(0.05, 0.014, 6, 14, "eisen", F.eisen, [0, H - 0.05, 0], [_AQ, 0, 0]);
        },
        pendelball: function (t) {
            var F = ARENA_FARBE, L = 1.26;
            t.zyl(0.016, 0.016, L, 6, "schnur", F.seilDunkel, [0, -L / 2, 0]);
            t.kugel(0.22, 18, 14, "polster", F.ball, [0, -L, 0]);
            t.ring(0.22 * 0.86, 0.02, 6, 18, "polster", F.leder, [0, -L, 0], null, { fein: 1 });
        },
        drehbaum: function (t) {
            var F = ARENA_FARBE;
            t.zyl(0.09, 0.13, 1.5, 12, "holz", F.holz, [0, 0.75, 0]);
            t.zyl(0.34, 0.44, 0.18, 12, "holz", F.holzDunkel, [0, 0.09, 0]);
            t.zyl(0.13, 0.11, 0.1, 12, "holz", F.holzDunkel, [0, 1.55, 0]);
        },
        drehkreuz: function (t) {
            var F = ARENA_FARBE, A = 0.92;
            for (var i = 0; i < 4; i++) {
                var a = (i / 4) * Math.PI * 2;
                t.box(A, 0.075, 0.075, "holz", F.holz, [Math.cos(a) * A / 2, 0, Math.sin(a) * A / 2], [0, -a, 0]);
                t.zyl(0.13, 0.13, 0.18, 12, "polster", F.polster, [Math.cos(a) * A, 0, Math.sin(a) * A], [_AQ, 0, 0]);
                t.ring(0.13, 0.016, 6, 16, "schnur", F.leinen, [Math.cos(a) * A, 0, Math.sin(a) * A], null, { fein: 1 });
            }
        },
        federpfahl: function (t) {
            var F = ARENA_FARBE;
            t.zyl(0.3, 0.4, 0.22, 14, "holz", F.holzDunkel, [0, 0.11, 0]);
            for (var i = 0; i < 3; i++) t.ring(0.18 - i * 0.01, 0.03, 6, 16, "eisen", F.eisen, [0, 0.22 + i * 0.07, 0], [_AQ, 0, 0]);
        },
        federstange: function (t) {
            var F = ARENA_FARBE;
            t.zyl(0.06, 0.08, 1.15, 10, "holz", F.holz, [0, 0.575, 0]);
            for (var i = 0; i < 3; i++) t.ring(0.075, 0.016, 6, 14, "holz", F.holzDunkel, [0, [0.45, 0.75, 1.05][i], 0], [_AQ, 0, 0], { fein: 1 });
            t.kugel(0.16, 14, 11, "polster", F.polster, [0, 1.15, 0]);
        },
        trefferfolge: function (t) {
            var F = ARENA_FARBE;
            t.zyl(0.05, 0.07, 1.45, 8, "holz", F.holz, [0, 0.725, 0]);
            t.box(0.42, 0.42, 0.07, "lack", F.schiefer, [0, 1.5, 0]);
            t.ring(0.24, 0.025, 6, 18, "holz", F.holzDunkel, [0, 1.5, 0], null, { fein: 1 });
        },
        streitpuppe: function (t) {
            var F = ARENA_FARBE, i, j;
            t.box(0.8, 0.16, 1.15, "holz", F.holzDunkel, [0, 0.18, 0], null, { fuell: 0.4 });
            for (i = -1; i <= 1; i += 2) for (j = -1; j <= 1; j += 2) t.zyl(0.14, 0.14, 0.08, 12, "eisen", F.eisenDunkel, [i * 0.33, 0.14, j * 0.42], [0, 0, _AQ], { fuell: 0.15 });
            t.zyl(0.13, 0.16, 1.6, 10, "stroh", F.gambeson, [0, 1.08, 0]);
            t.box(1.15, 0.13, 0.13, "holz", F.holz, [0, 1.52, 0]);
            t.kugel(0.18, 12, 10, "tuch", F.leinen, [0, 1.99, 0]);
            t.zyl(0.28, 0.28, 0.05, 18, "lack", F.lackRot, [0, 1.32, 0.24], [_AQ, 0, 0]);
            t.zyl(0.025, 0.025, 0.5, 6, "holz", F.holz, [0.18, 2.25, 0], null, { fein: 1 });
            t.kegel(0.12, 0.32, 4, "tuch", F.fahneGruen, [0.18, 2.5, 0], [Math.PI, 0, 0], { fein: 1 });
        },
        pendelgasse: function (t) {
            var F = ARENA_FARBE, i, j;
            for (i = -1; i <= 1; i += 2) {
                for (j = -1; j <= 1; j += 2) t.zyl(0.08, 0.1, 3.0, 8, "holz", F.holz, [j * 0.55, 1.5, i * 3.7]);
                t.box(0.12, 0.14, 7.6, "holz", F.holzDunkel, [i * 0.55, 2.94, 0]);
            }
            for (i = 0; i < 4; i++) t.box(1.22, 0.1, 0.1, "holz", F.holzDunkel, [0, 2.94, -2.7 + i * 1.8]);
        },
        gassenball: function (t) {
            var F = ARENA_FARBE, L = 1.35;
            t.zyl(0.014, 0.014, L, 5, "schnur", F.seilDunkel, [0, -L / 2, 0]);
            t.kugel(0.2, 14, 11, "polster", F.ball, [0, -L, 0]);
        },
        // ── DER SCHNITTHOF ──
        bambus: function (t) {
            var F = ARENA_FARBE;
            t.box(2.7, 0.16, 0.45, "holz", F.holzDunkel, [0, 0.08, 0]);
            for (var i = 0; i < 4; i++) t.zyl(0.06, 0.07, 0.18, 8, "holz", F.holzDunkel, [(i - 1.5) * 0.65, 0.13, 0]);
        },
        schnittgasse: function (t) {
            var F = ARENA_FARBE;
            t.box(0.5, 0.16, 4.6, "holz", F.holzDunkel, [0, 0.08, 0]);
            for (var i = 0; i < 7; i++) t.zyl(0.06, 0.07, 0.18, 8, "holz", F.holzDunkel, [0, 0.13, -2.2 + (i * 4.4) / 6]);
        },
        bambusrohr: function (t, p) {
            var F = ARENA_FARBE, h = p.hoeheM, n = Math.max(2, Math.round(h / 0.32));
            t.zyl(0.042, 0.048, h, 10, "holz", F.bambus, [0, h / 2, 0], null, { fuell: 0.35 });
            for (var s = 1; s < n; s++) t.ring(0.047, 0.011, 6, 12, "holz", F.bambusKnoten, [0, (s * h) / n, 0], [_AQ, 0, 0], { fein: 1 });
        },
        tatami: function (t) {
            var F = ARENA_FARBE;
            for (var i = -1; i <= 1; i += 2) t.zyl(0.06, 0.07, 2.4, 8, "holz", F.holzDunkel, [i * 0.75, 1.2, 0]);
            t.zyl(0.05, 0.05, 1.7, 8, "holz", F.holzDunkel, [0, 2.4, 0], [0, 0, _AQ]);
        },
        tatamirolle: function (t, p) {
            var F = ARENA_FARBE, R = p.rolleM, S = p.seilM, y = -S - R / 2;
            if (S > 0.01) t.zyl(0.012, 0.012, S, 5, "schnur", F.seil, [0, -S / 2, 0]);
            t.zyl(0.085, 0.085, R, 12, "stroh", F.tatami, [0, y, 0]);
            for (var i = -1; i <= 1; i++) if (Math.abs(i * 0.34 * R) < R / 2 - 0.02) t.ring(0.09, 0.014, 6, 14, "schnur", F.seilDunkel, [0, y + i * 0.34 * R, 0], [_AQ, 0, 0], { fein: 1 });
        },
        harnisch: function (_t) {
            var F = ARENA_FARBE, t = arenaSammler(0.82), i;
            t.zyl(0.4, 0.5, 0.18, 16, "holz", F.harnischDunkel, [0, 0.09, 0]);
            t.zyl(0.06, 0.07, 0.85, 8, "holz", F.holz, [0, 0.52, 0]);
            for (i = -1; i <= 1; i += 2) t.zyl(0.09, 0.07, 0.7, 10, "stahl", F.harnisch, [i * 0.13, 0.95, 0]);
            t.zyl(0.27, 0.22, 0.78, 22, "stahl", F.harnisch, [0, 1.56, 0], null, { s: [1, 1, 0.72], hs: 9 });
            t.box(0.03, 0.7, 0.16, "stahl", F.harnischDunkel, [0, 1.56, 0.2]);
            t.zyl(0.28, 0.25, 0.46, 18, "tuch", ARENA_WAPPEN.rock[0], [0, 1.42, 0], null, { s: [1, 1, 0.74] });
            for (i = -1; i <= 1; i += 2) t.kugel(0.15, 12, 10, "stahl", F.harnisch, [i * 0.29, 1.95, 0], [1, 0.82, 0.92]);
            t.zyl(0.1, 0.12, 0.12, 10, "stahl", F.harnischDunkel, [0, 2.06, 0]);
            t.kugel(0.17, 14, 12, "stahl", F.harnisch, [0, 2.23, 0], [1, 1.12, 1.05]);
            t.box(0.3, 0.035, 0.06, "stahl", F.harnischDunkel, [0, 2.22, 0.16], null, { fein: 1 });
            t.box(0.03, 0.12, 0.22, "tuch", ARENA_WAPPEN.rock[0], [0, 2.4, 0], null, { fein: 1 });
            return t.teile;
        },
        ritter: function (t, p) {
            var F = ARENA_FARBE, W = ARENA_WAPPEN, rock = W.rock[p.seed % 3], zier = W.zier[p.seed % 3], i;
            t.zyl(0.17, 0.21, 0.1, 12, "holz", F.harnischDunkel, [0, 0.05, 0]);
            for (i = -1; i <= 1; i += 2) t.zyl(0.085, 0.07, 0.92, 10, "stahl", F.harnisch, [i * 0.13, 0.54, 0]);
            t.zyl(0.27, 0.22, 0.78, 22, "stahl", F.harnisch, [0, 1.28, 0], null, { s: [1, 1, 0.72], hs: 9 });
            t.box(0.03, 0.7, 0.16, "stahl", F.harnischDunkel, [0, 1.28, 0.2]);
            t.zyl(0.3, 0.26, 0.46, 18, "tuch", rock, [0, 1.42, 0], null, { s: [1, 1, 0.74] });
            for (i = -1; i <= 1; i += 2) t.kugel(0.15, 12, 10, "stahl", F.harnisch, [i * 0.29, 1.67, 0], [1, 0.82, 0.92]);
            t.zyl(0.1, 0.12, 0.12, 10, "stahl", F.harnischDunkel, [0, 1.78, 0]);
            t.kugel(0.17, 14, 12, "stahl", F.harnisch, [0, 1.95, 0], [1, 1.12, 1.05]);
            t.box(0.3, 0.035, 0.06, "stahl", F.harnischDunkel, [0, 1.94, 0.16], null, { fein: 1 });
            t.box(0.03, 0.13, 0.24, "tuch", zier, [0, 2.13, 0], null, { fein: 1 });
        },
        kaempfer: function (t, p) {
            var F = ARENA_FARBE, rock = ARENA_WAPPEN.rock[3 + (p.seed % 2)], i;
            t.zyl(0.17, 0.21, 0.1, 12, "holz", F.holzDunkel, [0, 0.05, 0]);
            for (i = -1; i <= 1; i += 2) t.zyl(0.085, 0.07, 0.92, 10, "tuch", F.gambeson, [i * 0.13, 0.54, 0]);
            t.zyl(0.29, 0.22, 0.78, 22, "tuch", F.gambeson, [0, 1.28, 0], null, { s: [1, 1, 0.72], hs: 9 });
            t.zyl(0.3, 0.26, 0.7, 18, "tuch", rock, [0, 1.3, 0], null, { s: [1, 1, 0.74] });
            t.zyl(0.1, 0.12, 0.12, 10, "tuch", F.kapuze, [0, 1.78, 0]);
            t.kugel(0.155, 14, 12, "polster", F.haut, [0, 1.93, 0]);
            t.kugel(0.17, 12, 10, "tuch", F.kapuze, [0, 1.99, 0], [1, 0.7, 1], [-0.3, 0, 0]);
        },
        ritterarm: function (t) {
            var F = ARENA_FARBE;
            t.zyl(0.06, 0.055, 0.4, 8, "stahl", F.harnisch, [0.05, -0.17, 0], [0, 0, -0.3]);
            t.zyl(0.02, 0.02, 0.16, 6, "holz", F.holz, [0.12, -0.34, 0.04], [_AQ, 0, 0]);
            t.box(0.2, 0.03, 0.03, "eisen", F.eisen, [0.12, -0.34, 0.14]);
            t.box(0.045, 0.012, 0.82, "stahl", F.klinge, [0.12, -0.34, 0.58]);
        },
        kaempferarm: function (t) {
            var F = ARENA_FARBE;
            t.zyl(0.06, 0.055, 0.4, 8, "tuch", F.gambeson, [0.05, -0.17, 0], [0, 0, -0.3]);
            t.zyl(0.02, 0.02, 0.16, 6, "holz", F.holz, [0.12, -0.34, 0.04], [_AQ, 0, 0]);
            t.box(0.2, 0.03, 0.03, "eisen", F.eisen, [0.12, -0.34, 0.14]);
            t.box(0.045, 0.012, 0.82, "stahl", F.klinge, [0.12, -0.34, 0.58]);
        },
        kampfbanner: function (t, p) {
            var F = ARENA_FARBE, W = ARENA_WAPPEN.banner;
            t.zyl(0.06, 0.07, 3.0, 8, "holz", F.holzDunkel, [0, 1.5, 0]);
            t.box(0.6, 1.2, 0.012, "tuch", W[p.seed % W.length], [0, 2.25, 0.075]);
        },
        // ── DIE SCHIESSBAHN ──
        zielscheibe: function (t, p) {
            var F = ARENA_FARBE, R = p.radiusM, H = p.hoeheM, i;
            t.zyl(0.04, 0.05, H, 8, "holz", F.holzDunkel, [0, H / 2, 0]);
            t.zyl(R * 1.06, R * 1.06, 0.18, 28, "stroh", F.stroh, [0.1, H, 0], [0, 0, _AQ]);
            t.scheibe([0, 0.1 * R, 0.2 * R, 0.32 * R, 0.45 * R, 0.6 * R, 0.8 * R, R], [F.ringSchwarz, F.ringBlau, F.ringBlau, F.ringRot, F.ringRot, F.ringGold, F.ringGold], 40, "lack", [-0.004, H, 0], [0, -_AQ, 0]);
            for (i = -1; i <= 1; i += 2) t.zyl(0.018, 0.022, 1.05, 8, "holz", F.holz, [0.12, H - 0.38, i * 0.3], [-i * 0.26, 0, 0]);
            t.zyl(0.018, 0.022, 1.1, 8, "holz", F.holz, [0.4, H - 0.4, 0], [0, 0, -0.4]);
        },
        kirmes: function (t) {
            var F = ARENA_FARBE;
            t.box(0.3, 2.4, 7.2, "lack", F.kirmesWand, [0.25, 1.2, 0]);
            for (var i = 0; i < 3; i++) t.box(0.08, 0.06, 7.2, "lack", F.kirmesLeiste, [0, [0.8, 1.5, 2.2][i], 0]);
            t.box(0.5, 0.25, 7.4, "lack", F.kirmesDach, [0.1, 2.5, 0]);
        },
        kirmesente: function (t) {
            var F = ARENA_FARBE;
            t.kugel(0.18, 12, 10, "lack", F.ente, [0, 0.18, 0], [1.3, 1, 0.6], null, { fuell: 0.3 });
            t.kugel(0.1, 10, 8, "lack", F.ente, [0.17, 0.33, 0], null, null, { fuell: 0.3 });
            t.kegel(0.04, 0.1, 6, "lack", F.schnabel, [0.27, 0.33, 0], [0, 0, -_AQ]);
            for (var i = 0; i < 3; i++) t.ring(0.05 + i * 0.045, 0.014, 6, 16, "lack", [F.ringGold, F.scheibeWeiss, F.ente][i], [-0.04, 0.18, 0.33], null, i ? { fein: 1 } : null);
        },
        papagei: function (t) {
            var F = ARENA_FARBE;
            t.zyl(0.06, 0.1, 4.6, 10, "holz", F.holz, [0, 2.3, 0]);
            t.box(0.55, 0.05, 0.05, "holz", F.holz, [0, 4.6, 0]);
        },
        papageivogel: function (t) {
            var F = ARENA_FARBE;
            t.kugel(0.12, 12, 10, "lack", F.gruen, [0, 0.13, 0], [1.5, 1, 0.9], null, { fuell: 0.4 });
            t.kugel(0.075, 10, 8, "lack", F.kopfRot, [0.18, 0.21, 0]);
            t.kegel(0.03, 0.1, 6, "lack", F.schnabelGelb, [0.27, 0.21, 0], [0, 0, -_AQ]);
            t.kegel(0.07, 0.34, 6, "lack", F.gruenDunkel, [-0.24, 0.13, 0], [0, 0, _AQ]);
            for (var i = -1; i <= 1; i += 2) t.box(0.12, 0.025, 0.2, "lack", F.gruenHell, [0, 0.16, i * 0.12]);
        },
        weidenrute: function (t) {
            var F = ARENA_FARBE, H = 2.35;
            t.zyl(0.035, 0.055, H, 8, "holz", F.weide, [0, H / 2, 0]);
            for (var i = 0; i < 5; i++) t.zyl(0.065, 0.065, 0.2, 12, "lack", i % 2 ? F.weiss : F.rot, [0, 1.0 + i * 0.2, 0]);
            t.kegel(0.055, 0.16, 8, "holz", F.holzDunkel, [0, H + 0.06, 0]);
            t.box(0.44, 0.28, 0.01, "lack", F.rot, [0.24, H - 0.12, 0], null, { fein: 1 });
            t.zyl(0.16, 0.22, 0.18, 12, "holz", F.holzDunkel, [0, 0.09, 0]);
        },
        clout: function (t) {
            var F = ARENA_FARBE;
            t.zyl(1.5, 1.5, 0.04, 28, "lack", F.cloutGelb, [0, 0.02, 0]);
            t.scheibe([0, 0.5, 1.0, 1.5], [F.cloutSand, F.cloutRot, F.cloutGelb], 28, "lack", [0, 0.041, 0], [-_AQ, 0, 0]);
        },
        cloutfahne: function (t) {
            var F = ARENA_FARBE;
            t.zyl(0.03, 0.03, 1.7, 8, "holz", F.holzDunkel, [0, 0.85, 0]);
            t.box(0.5, 0.3, 0.01, "lack", F.gold, [0.27, 1.45, 0]);
        },
        wurfscheibe: function (t) {
            var F = ARENA_FARBE;
            t.box(0.6, 0.3, 0.6, "eisen", F.eisenDunkel, [0, 0.15, 0]);
            t.box(0.9, 0.04, 0.9, "holz", F.holzDunkel, [0, 0.02, 0]);
            t.zyl(0.035, 0.035, 0.22, 8, "eisen", F.eisen, [0, 0.3, 0], [0, 0, _AQ]); // die Achse des Arms
        },
        wurfarm: function (t) {
            var F = ARENA_FARBE;
            t.box(0.14, 0.8, 0.14, "holz", F.holz, [0, 0.25, 0], [-0.55, 0, 0]);
            t.zyl(0.18, 0.14, 0.1, 12, "eisen", F.eisen, [0, 0.65, 0.22], null, { fuell: 0.15 });
        },
        tontaube: function (t) {
            t.zyl(0.17, 0.17, 0.04, 16, "lack", ARENA_FARBE.ton, [0, 0, 0]);
        },
        pendelziel: function (t) {
            var F = ARENA_FARBE;
            for (var i = -1; i <= 1; i += 2) t.zyl(0.08, 0.1, 3.3, 10, "holz", F.holz, [0, 1.65, i * 1.1]);
            t.box(0.14, 0.14, 2.6, "holz", F.holzDunkel, [0, 3.3, 0]);
        },
        pendelscheibe: function (t) {
            var F = ARENA_FARBE, L = 1.55, cs = [F.pendelHell, F.pendelBlau, F.cloutRot, F.pendelHell];
            t.zyl(0.012, 0.012, L - 0.36, 5, "schnur", F.seilDunkel, [0, -(L - 0.36) / 2, 0]);
            for (var i = 4; i >= 1; i--) t.zyl(i * 0.09, i * 0.09, 0.045 + (4 - i) * 0.004, 20, "lack", cs[4 - i], [0, -L, 0], [0, 0, _AQ]);
        },
    };
    // DIE ARTEN DER ARENA und ihre Glieder (Daten je Gestalt): lab = der Name des Labors · hof = der Hof-Teil der Art (ein Glied
    // nennt seine Art) · salz = der Strom · stoff/metall = der Stoff jeder Seh-Klasse (die Linse urteilt sein Band) · saum = die
    // Gestalt steht auf dem Grund (der Erdsaum dunkelt den Fuß; ein Glied hängt am Gelenk) · gelenk = das Gesetz der Antwort
    // (pendel · dreh · feder · leib; tau die Zeit des Abklingens in s, f die Frequenz der Feder in Hz, max ihr Ausschlag in rad,
    // e die Stoß-Zahl des Paars Klinge × Gerät, mu die Reibung der Kufen) · zonen = ein Leib mit Treffer-Zonen (ARENA.zonen) ·
    // regler = die B4-Zeilen ihrer Maße.
    // prettier-ignore
    var ARENA_ARTEN = {
        dojo: { lab: "Dojo mit Pergola", hof: "hof", salz: 0x101, stoff: "holz", saum: 1 },
        waffentisch: { lab: "Waffentisch", hof: "hof", salz: 0x102, stoff: "holz", saum: 1 },
        torii: { lab: "Torii", hof: "hof", salz: 0x103, stoff: "lack", saum: 1 },
        pell: { lab: "Pell", hof: "waffenhof", salz: 0x111, stoff: "schnur", saum: 1, zonen: 1, gelenk: { art: "feder", f: 1.5, tau: 0.5, max: 0.25, e: 0.1 } },
        stechringe: { lab: "Stechringe", hof: "waffenhof", salz: 0x112, stoff: "holz", saum: 1 },
        quintane: { lab: "Quintane", hof: "waffenhof", salz: 0x113, stoff: "holz", saum: 1 },
        pendelkugel: { lab: "Pendel-Kugel", hof: "waffenhof", salz: 0x114, stoff: "holz", metall: "eisen", saum: 1 },
        drehbaum: { lab: "Drehbaum", hof: "waffenhof", salz: 0x115, stoff: "holz", saum: 1 },
        federpfahl: { lab: "Federpfahl", hof: "waffenhof", salz: 0x116, stoff: "holz", metall: "eisen", saum: 1 },
        trefferfolge: { lab: "Trefferfolge", hof: "waffenhof", salz: 0x117, stoff: "holz", saum: 1, gelenk: { art: "feder", f: 1.6, tau: 0.6, max: 0.3, e: 0.15 } },
        streitpuppe: { lab: "Streitpuppe", hof: "waffenhof", salz: 0x118, stoff: "schnur", metall: "eisen", saum: 1, zonen: 1, gelenk: { art: "leib", mu: 0.35, f: 1.8, tau: 0.6, max: 0.2, e: 0.1 } },
        pendelgasse: { lab: "Pendel-Gasse", hof: "waffenhof", salz: 0x119, stoff: "holz", saum: 1 },
        bambus: { lab: "Bambus-Stand", hof: "schnitthof", salz: 0x121, stoff: "holz", saum: 1 },
        schnittgasse: { lab: "Schnittgasse", hof: "schnitthof", salz: 0x122, stoff: "holz", saum: 1 },
        tatami: { lab: "Tatami-Galgen", hof: "schnitthof", salz: 0x123, stoff: "holz", saum: 1 },
        harnisch: { lab: "Harnisch-Puppe", hof: "schnitthof", salz: 0x124, stoff: "holz", metall: "stahl", saum: 1, zonen: 1, gelenk: { art: "feder", f: 1.4, tau: 0.5, max: 0.12, e: 0.2 } },
        ritter: { lab: "Ritter", hof: "schnitthof", salz: 0x125, stoff: "schnur", metall: "stahl", saum: 1, zonen: 1, gelenk: { art: "feder", f: 1.6, tau: 0.5, max: 0.15, e: 0.2 } },
        kaempfer: { lab: "Kämpfer", hof: "schnitthof", salz: 0x126, stoff: "schnur", saum: 1, zonen: 1, gelenk: { art: "feder", f: 1.6, tau: 0.5, max: 0.2, e: 0.1 } },
        zielscheibe: { lab: "Zielscheibe", hof: "schiessbahn", salz: 0x131, stoff: "lack", saum: 1, gelenk: { art: "feder", f: 2.0, tau: 0.5, max: 0.15, e: 0.1 },
            regler: [{ id: "radiusM", lab: "Radius", min: 0.15, max: 0.6, step: 0.01, def: 0.4 }, { id: "hoeheM", lab: "Höhe", min: 0.8, max: 1.8, step: 0.01, def: 1.42 }] },
        kirmes: { lab: "Kirmes-Enten", hof: "schiessbahn", salz: 0x132, stoff: "lack", saum: 1 },
        papagei: { lab: "Papagei-Stange", hof: "schiessbahn", salz: 0x133, stoff: "holz", saum: 1 },
        weidenrute: { lab: "Weidenrute", hof: "schiessbahn", salz: 0x134, stoff: "lack", saum: 1, gelenk: { art: "feder", f: 1.4, tau: 0.6, max: 0.3, e: 0.15 } },
        clout: { lab: "Clout", hof: "schiessbahn", salz: 0x135, stoff: "lack", saum: 1 },
        wurfscheibe: { lab: "Wurfscheibe", hof: "schiessbahn", salz: 0x136, metall: "eisen", saum: 1 },
        pendelziel: { lab: "Pendelziel", hof: "schiessbahn", salz: 0x137, stoff: "holz", saum: 1 },
        // ── die Glieder (ihr Ursprung ist ihr Gelenk) ──
        stechring: { lab: "Stechring", glied: "stechringe", salz: 0x141, stoff: "schnur", metall: "messing", gelenk: { art: "pendel", tau: 1.0, e: 0.2 } },
        quintanenarm: { lab: "Quintanen-Arm", glied: "quintane", salz: 0x142, stoff: "schnur", metall: "messing", gelenk: { art: "dreh", tau: 1.4, e: 0.2 } },
        pendelball: { lab: "Pendel-Ball", glied: "pendelkugel", salz: 0x143, stoff: "leder", gelenk: { art: "pendel", tau: 1.0, e: 0.1 } },
        drehkreuz: { lab: "Drehkreuz", glied: "drehbaum", salz: 0x144, stoff: "holz", gelenk: { art: "dreh", tau: 1.4, e: 0.15 } },
        federstange: { lab: "Feder-Stange", glied: "federpfahl", salz: 0x145, stoff: "holz", gelenk: { art: "feder", f: 0.8, tau: 0.8, max: 0.6, e: 0.15 } },
        gassenball: { lab: "Gassen-Ball", glied: "pendelgasse", salz: 0x146, stoff: "leder", gelenk: { art: "pendel", tau: 1.0, e: 0.1 } },
        bambusrohr: { lab: "Bambus-Rohr", glied: "bambus", salz: 0x147, stoff: "holz", saum: 1, gelenk: { art: "feder", f: 1.8, tau: 0.6, max: 0.35, e: 0.15 },
            regler: [{ id: "hoeheM", lab: "Höhe", min: 0.05, max: 2.5, step: 0.01, def: 1.4 }] },
        tatamirolle: { lab: "Tatami-Rolle", glied: "tatami", salz: 0x148, stoff: "schnur", gelenk: { art: "pendel", tau: 1.0, e: 0.1 },
            regler: [{ id: "rolleM", lab: "Länge der Rolle", min: 0.04, max: 1.0, step: 0.01, def: 1.0 }, { id: "seilM", lab: "Länge des Seils", min: 0, max: 0.55, step: 0.01, def: 0.55 }] },
        ritterarm: { lab: "Ritter-Arm", glied: "ritter", salz: 0x149, stoff: "holz", metall: "stahl" },
        kaempferarm: { lab: "Kämpfer-Arm", glied: "kaempfer", salz: 0x14a, stoff: "schnur", metall: "stahl" },
        kampfbanner: { lab: "Kampf-Banner", glied: "ritter", salz: 0x14b, stoff: "holz", saum: 1 },
        kirmesente: { lab: "Kirmes-Ente", glied: "kirmes", salz: 0x14c, stoff: "lack", gelenk: { art: "feder", f: 0.9, tau: 0.6, max: 1.3, e: 0.1 } },
        papageivogel: { lab: "Papagei", glied: "papagei", salz: 0x14d, stoff: "lack", gelenk: { art: "feder", f: 1.1, tau: 0.6, max: 0.9, e: 0.15 } },
        cloutfahne: { lab: "Clout-Fahne", glied: "clout", salz: 0x14e, stoff: "lack", saum: 1, gelenk: { art: "feder", f: 1.2, tau: 0.6, max: 0.4, e: 0.15 } },
        wurfarm: { lab: "Wurf-Arm", glied: "wurfscheibe", salz: 0x14f, stoff: "holz", metall: "eisen", gelenk: { art: "feder", f: 1.5, tau: 0.5, max: 0.4, e: 0.2 } },
        tontaube: { lab: "Tontaube", glied: "wurfscheibe", salz: 0x150, stoff: "lack" },
        pendelscheibe: { lab: "Pendel-Scheibe", glied: "pendelziel", salz: 0x151, stoff: "lack", gelenk: { art: "pendel", tau: 1.0, e: 0.1 } },
    };
    // DER SATZ JEDER ART: ihre Gestalten im Rahmen der Art — [Rezept, x, y, z, Gier, ov, Same]; das erste ist die Art selbst,
    // ein Glied steht an seinem Gelenk. Der Plan der Welt setzt den Satz, das Labor setzt ihn (EIN Satz, zwei Leser).
    // prettier-ignore
    var ARENA_SATZ = (function () {
        var S = {}, i, a;
        for (var art in ARENA_ARTEN) if (ARENA_ARTEN[art].hof) S[art] = [[art, 0, 0, 0, 0]];
        for (i = -1; i <= 1; i++) S.stechringe.push(["stechring", i * 0.85, 2.45, 0, 0]);
        S.quintane.push(["quintanenarm", 0, 1.39, 0, _AQ]);
        S.pendelkugel.push(["pendelball", 0, 2.65, 0, 0]);
        S.drehbaum.push(["drehkreuz", 0, 1.55, 0, 0]);
        S.federpfahl.push(["federstange", 0, 0.35, 0, 0]);
        S.trefferfolge = [];
        for (i = 0; i < 5; i++) {
            a = -0.33 * Math.PI + (0.66 * Math.PI * i) / 4;
            S.trefferfolge.push(["trefferfolge", Math.sin(a) * 2.5, 0, Math.cos(a) * 2.5, a + Math.PI]);
        }
        for (i = 0; i < 4; i++) S.pendelgasse.push(["gassenball", 0, 2.88, -2.7 + i * 1.8, 0]);
        for (i = 0; i < 4; i++) S.bambus.push(["bambusrohr", (i - 1.5) * 0.65, 0.16, 0, 0, { hoeheM: 1.1 + (i % 2) * 0.3 }]);
        for (i = 0; i < 7; i++) S.schnittgasse.push(["bambusrohr", 0, 0.16, -2.2 + (i * 4.4) / 6, 0, { hoeheM: 1.25 + (i % 2) * 0.55 }]);
        S.tatami.push(["tatamirolle", 0, 2.4, 0, 0]);
        var rit = [[-2.4, -3.0], [0, -3.6], [2.4, -3.0]], kmp = [[-1.6, -3.2], [1.6, -3.2]];
        S.ritter = [];
        for (i = 0; i < 3; i++) {
            S.ritter.push(["ritter", rit[i][0], 0, rit[i][1], 0, null, i + 1]);
            S.ritter.push(["ritterarm", rit[i][0] + 0.3, 1.6, rit[i][1] + 0.08, 0]);
        }
        S.kaempfer = [];
        for (i = 0; i < 2; i++) {
            S.kaempfer.push(["kaempfer", kmp[i][0], 0, kmp[i][1], 0, null, i + 1]);
            S.kaempfer.push(["kaempferarm", kmp[i][0] + 0.3, 1.6, kmp[i][1] + 0.08, 0]);
        }
        for (i = 0; i < 4; i++) {
            a = (i * Math.PI) / 2 + Math.PI / 4;
            S.ritter.push(["kampfbanner", Math.cos(a) * 4.75, 0, Math.sin(a) * 4.75, 0, null, i + 1]);
            S.kaempfer.push(["kampfbanner", Math.cos(a) * 4.75, 0, Math.sin(a) * 4.75, 0, null, i + 5]);
        }
        for (i = 0; i < 3; i++) S.kirmes.push(["kirmesente", -0.1, [0.85, 1.5, 2.15][i] - 0.18, 0, 0]);
        S.papagei.push(["papageivogel", 0, 4.6, 0, 0]);
        S.clout.push(["cloutfahne", 0, 0, 0, 0]);
        S.wurfscheibe.push(["wurfarm", 0, 0.3, 0, 0]);
        S.pendelziel.push(["pendelscheibe", 0, 3.3, 0, 0]);
        return S;
    })();
    // DER HOF DES LABORS: jede Art an ihrem Ort (x, z, Gier) — Waffenhof (+z), Schnitthof (−z), Schießbahn (+x), der Tisch am
    // Eingang. Die Welt hängt ihn über ihr Ort-Gesetz in den Platz; das Labor liest ihn wie sie.
    // prettier-ignore
    var ARENA_HOF = [
        ["dojo", 3.55, 3.05, 0], ["waffentisch", -3.0, 0, 0], ["torii", 13.0, 0, 0],
        ["pell", 4.0, 5.0, 0], ["stechringe", 8.5, 5.0, 0], ["quintane", 4.0, 10.5, 0], ["pendelkugel", 9.0, 10.0, 0],
        ["drehbaum", 1.0, 8.5, 0], ["federpfahl", 2.0, 2.5, 0], ["trefferfolge", -6.0, 13.0, 0], ["streitpuppe", 5.0, 19.0, 0],
        ["pendelgasse", 10.0, 18.0, 0],
        ["bambus", 4.0, -5.0, 0], ["schnittgasse", 8.5, -5.0, 0], ["tatami", 4.0, -10.0, 0], ["harnisch", 10.0, -9.0, 0],
        ["ritter", 6.0, -18.5, 0], ["kaempfer", -7.0, -18.5, 0],
        ["zielscheibe", 17.0, -0.5, 0], ["zielscheibe", 23.0, 0.4, 0], ["zielscheibe", 31.0, 1.0, 0],
        ["zielscheibe", 20.0, -3.2, 0, { radiusM: 0.2, hoeheM: 1.2 }],
        ["kirmes", 36.0, 0, 0], ["papagei", 16.0, 8.0, 0], ["papagei", 22.0, -8.0, 0], ["papagei", 28.0, 7.0, 0],
        ["papagei", 33.0, -6.0, 0], ["weidenrute", 20.0, 3.0, 0], ["clout", 38.0, 7.0, 0], ["wurfscheibe", 23.0, -8.0, 0],
        ["pendelziel", 30.0, 4.0, 0],
    ];

    // Die Maße einer Gestalt: die B4-Zeilen ihrer Regler (def) unter dem ov (nur bekannte Zahlen; __-Schlüssel sind Steuer-
    // Passagiere) und der Same (die Wahl der Wappen).
    function arenaMasze(id, ov, seed) {
        var A = ARENA_ARTEN[id],
            p = { seed: Math.max(1, Math.round(Number(seed) || 1)) >>> 0 };
        var R = (A && A.regler) || [];
        for (var i = 0; i < R.length; i++) {
            var v = ov && typeof ov[R[i].id] === "number" && isFinite(ov[R[i].id]) ? ov[R[i].id] : R[i].def;
            p[R[i].id] = Math.max(R[i].min, Math.min(R[i].max, v));
        }
        return p;
    }
    // Die Teile einer Gestalt (reine Zahlen) — null: kein Rezept der Arena.
    function arenaTeile(id, ov, seed) {
        if (!ARENA_BAU[id] || !ARENA_ARTEN[id]) return null;
        var t = arenaSammler(1);
        var r = ARENA_BAU[id](t, arenaMasze(id, ov, seed));
        return Array.isArray(r) ? r : t.teile;
    }
    // Die Drehung eines Teils (Euler XYZ, die Reihe von THREE) als Zeilen-Matrix.
    function arenaDrehung(r) {
        var a = Math.cos(r[0]), b = Math.sin(r[0]), c = Math.cos(r[1]), d = Math.sin(r[1]), e = Math.cos(r[2]), f = Math.sin(r[2]);
        var ae = a * e, af = a * f, be = b * e, bf = b * f;
        return [c * e, -c * f, d, af + be * d, ae - bf * d, -b * c, bf - ae * d, be + af * d, a * c];
    }
    // Die halben Maße eines Teils in seinem Rahmen (vor Drehung und Skala).
    function arenaHalb(t) {
        var a = t.a;
        if (t.f === "zyl") return [Math.max(a[0], a[1]), a[2] / 2, Math.max(a[0], a[1])];
        if (t.f === "box") return [a[0] / 2, a[1] / 2, a[2] / 2];
        if (t.f === "kugel") return [a[0], a[0], a[0]];
        if (t.f === "ring") return [a[0] + a[1], a[0] + a[1], a[1]];
        if (t.f === "kegel") return [a[0], a[1] / 2, a[0]];
        return [a[a.length - 1], a[a.length - 1], 0.004]; // die Scheibe
    }
    // Der Kasten eines Teils im Rahmen der Gestalt [x0, y0, z0, x1, y1, z1].
    function arenaKasten(t) {
        var h = arenaHalb(t), R = arenaDrehung(t.r), lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
        for (var i = 0; i < 8; i++) {
            var v = [(i & 1 ? 1 : -1) * h[0] * t.s[0], (i & 2 ? 1 : -1) * h[1] * t.s[1], (i & 4 ? 1 : -1) * h[2] * t.s[2]];
            for (var k = 0; k < 3; k++) {
                var w = t.p[k] + R[k * 3] * v[0] + R[k * 3 + 1] * v[1] + R[k * 3 + 2] * v[2];
                if (w < lo[k]) lo[k] = w;
                if (w > hi[k]) hi[k] = w;
            }
        }
        return [lo[0], lo[1], lo[2], hi[0], hi[1], hi[2]];
    }
    // Das Volumen eines Teils (m³) — die Masse ist Volumen × ρ seines Stoffs.
    function arenaVolumen(t) {
        var a = t.a, sk = t.s[0] * t.s[1] * t.s[2] * (t.fuell || ARENA_FUELL[t.st] || 1);
        if (t.f === "zyl") return ((Math.PI * a[2] * (a[0] * a[0] + a[0] * a[1] + a[1] * a[1])) / 3) * sk;
        if (t.f === "box") return a[0] * a[1] * a[2] * sk;
        if (t.f === "kugel") return ((4 / 3) * Math.PI * a[0] * a[0] * a[0]) * sk;
        if (t.f === "ring") return 2 * Math.PI * Math.PI * a[0] * a[1] * a[1] * sk;
        if (t.f === "kegel") return ((Math.PI * a[0] * a[0] * a[1]) / 3) * sk;
        var r = a[a.length - 1];
        return Math.PI * r * r * 0.004;
    }
    // MASSE UND TRÄGHEIT einer Gestalt um ihren Ursprung (das Gelenk): je Teil sein Massenpunkt in der Mitte seines Kastens und die
    // Eigen-Trägheit des vollen Kastens (m(b² + c²)/12) — m (kg), der Schwerpunkt, I um x · y · z (kg·m²).
    function arenaMasse(teile) {
        var m = 0, s = [0, 0, 0], I = [0, 0, 0];
        for (var i = 0; i < teile.length; i++) {
            var t = teile[i], k = arenaKasten(t), mi = arenaVolumen(t) * arenaRho(t.st);
            if (!(mi > 0)) continue;
            var c = [(k[0] + k[3]) / 2, (k[1] + k[4]) / 2, (k[2] + k[5]) / 2], d = [k[3] - k[0], k[4] - k[1], k[5] - k[2]];
            m += mi;
            for (var j = 0; j < 3; j++) s[j] += mi * c[j];
            I[0] += mi * (c[1] * c[1] + c[2] * c[2]) + (mi * (d[1] * d[1] + d[2] * d[2])) / 12;
            I[1] += mi * (c[0] * c[0] + c[2] * c[2]) + (mi * (d[0] * d[0] + d[2] * d[2])) / 12;
            I[2] += mi * (c[0] * c[0] + c[1] * c[1]) + (mi * (d[0] * d[0] + d[1] * d[1])) / 12;
        }
        return { m: m, schwer: m > 0 ? [s[0] / m, s[1] / m, s[2] / m] : [0, 0, 0], I: I };
    }
    // Die Teile, die zählen (nicht fein), nach ihrem Kasten-Volumen absteigend — die Quelle von Wurf, Fernform, Substanz und
    // Treffer-Kapseln (EINE Wahl, vier Leser).
    function arenaGrosse(teile, n) {
        var L = [];
        for (var i = 0; i < teile.length; i++) {
            if (teile[i].fein) continue;
            var k = arenaKasten(teile[i]);
            L.push({ t: teile[i], k: k, v: (k[3] - k[0]) * (k[4] - k[1]) * (k[5] - k[2]), i: i });
        }
        L.sort(function (a, b) {
            return b.v - a.v || a.i - b.i;
        });
        return L.slice(0, n);
    }
    function _ar(v, q) {
        return Math.round(v * (q || 4096)) / (q || 4096) + 0;
    }
    function arenaLin(hex) {
        return [linKanal(((hex >> 16) & 255) / 255), linKanal(((hex >> 8) & 255) / 255), linKanal((hex & 255) / 255)];
    }
    // Der Kasten k als Box der EINEN Hüllen-Form N5 (Mitte, halbe Weite, die Rolle) — Fernform und Hülle lesen ihn.
    function arenaBox(k, rolle) {
        var c = [_ar((k[0] + k[3]) / 2), _ar((k[1] + k[4]) / 2), _ar((k[2] + k[5]) / 2)];
        return { art: "box", c: c, h: [0, 1, 2].map(function (j) { return _ar(Math.max(0.01, (k[j + 3] - k[j]) / 2)); }), rolle: rolle };
    }
    // DIE HÜLLE einer Gestalt (Welle L, Kollision == Optik): ihre sechs größten Teile als feste Kästen — jede Stufe trägt sie
    // (`__huelle`), der Wirt stellt seine Blocker aus ihr (`_hausHuelleSetzen`), mit Saat und Regler der Instanz.
    function arenaHuelle(id, ov, seed) {
        return { stufe: 0, teile: arenaGrosse(arenaTeile(id, ov, seed) || [], 6).map(function (G) { return arenaBox(G.k, "fest"); }) };
    }
    // DIE SUBSTANZ der Art (B7, die Teile-Form des Wirts): die Kästen der Pell im Welt-Stoff — Klang, Wort und Blocker, bis die
    // Gestalt ihre Hülle liefert.
    function arenaSubstanz(id) {
        var G = arenaGrosse(arenaTeile(id, null, 1) || [], 6),
            parts = [];
        for (var i = 0; i < G.length; i++) {
            var k = G[i].k;
            parts.push({
                shape: "box",
                material: ARENA_WELTSTOFF[G[i].t.st] || "holz",
                position: { x: _ar((k[0] + k[3]) / 2, 1000), y: _ar((k[1] + k[4]) / 2, 1000), z: _ar((k[2] + k[5]) / 2, 1000) },
                size: { x: _ar(Math.max(0.02, k[3] - k[0]), 1000), y: _ar(Math.max(0.02, k[4] - k[1]), 1000), z: _ar(Math.max(0.02, k[5] - k[2]), 1000) },
            });
        }
        return { label: "Arena", parts: parts };
    }
    // DIE TREFFER-KAPSELN einer Gestalt (im Rahmen der Gestalt): je großes Teil die Kapsel längs der längsten Achse seines Kastens,
    // ihr Radius die größere der zwei anderen halben Weiten — die Klinge der Welt fegt gegen sie (`_geraetKontakt`).
    function geraetTreffer(id, ov, seed) {
        var G = arenaGrosse(arenaTeile(id, ov, seed) || [], 8),
            out = [];
        for (var i = 0; i < G.length; i++) {
            var k = G[i].k, h = [(k[3] - k[0]) / 2, (k[4] - k[1]) / 2, (k[5] - k[2]) / 2], c = [(k[0] + k[3]) / 2, (k[1] + k[4]) / 2, (k[2] + k[5]) / 2];
            var ax = h[0] >= h[1] && h[0] >= h[2] ? 0 : h[1] >= h[2] ? 1 : 2;
            var r = Math.max(h[(ax + 1) % 3], h[(ax + 2) % 3]), l = Math.max(0, h[ax] - r);
            var a = c.slice(), b = c.slice();
            a[ax] -= l;
            b[ax] += l;
            out.push({ a: a, b: b, r: r });
        }
        return out;
    }
    // DIE ZONE eines Leibs der Arena (Pell, Harnisch, Ritter, Kämpfer, Streitpuppe): die Höhe des Kontakts gegen die Höhe der
    // Gestalt — Kopf über 85 %, Brust über 65 %, Bauch über 46 %, Bein über 22 % (am Pell gemessen: 1,52 · 1,16 · 0,82 · 0,40 m
    // von 1,78 m), darunter der Fuß. null: kein Leib.
    function geraetZone(id, y, ov, seed) {
        var A = ARENA_ARTEN[id];
        if (!A || !A.zonen) return null;
        var top = 0, T = arenaTeile(id, ov, seed);
        for (var i = 0; i < T.length; i++) top = Math.max(top, arenaKasten(T[i])[4]);
        var u = top > 0 ? y / top : 0;
        return u > 0.85 ? "kopf" : u > 0.65 ? "brust" : u > 0.46 ? "bauch" : u > 0.22 ? "bein" : "fuss";
    }

    // ── DER BAU (B2): je Teil die Geometrie seiner Form in der Teilung der Stufe, gelegt, gefärbt (Vertex = lineare Albedo ×
    //    Tönung aus dem Strom × Erdsaum), je Material seines Stoffs (`ARENA_STOFF`) in EIN Gitter verschmolzen, auf das Raster
    //    gelegt. Die Faltung auf die Zeile `draws` ist das Budget-Gesetz am Studio-Ausgang, nie dieser Bau. ──
    function arenaTeilung(n, stufe, detail, min) {
        var f = (stufe === 1 ? 0.5 : 1) * detail;
        return Math.max(min, Math.round(n * f));
    }
    function arenaGeo(t, stufe, detail) {
        var a = t.a, n = t.n;
        if (t.f === "zyl") return new THREE.CylinderGeometry(a[0], a[1], a[2], arenaTeilung(n[0], stufe, detail, 4), stufe === 0 && t.hs ? t.hs : 1);
        if (t.f === "box") return new THREE.BoxGeometry(a[0], a[1], a[2]);
        if (t.f === "kugel") return new THREE.SphereGeometry(a[0], arenaTeilung(n[0], stufe, detail, 6), arenaTeilung(n[1], stufe, detail, 4));
        if (t.f === "ring") return new THREE.TorusGeometry(a[0], a[1], arenaTeilung(n[0], stufe, detail, 3), arenaTeilung(n[1], stufe, detail, 6));
        if (t.f === "kegel") return new THREE.ConeGeometry(a[0], a[1], arenaTeilung(n[0], stufe, detail, 3));
        // die Scheibe: je Band ein Ring aus Vierecken (die Bänder teilen keine Ecke — jedes trägt seine Farbe)
        var seg = arenaTeilung(n[0], stufe, detail, 8), pos = [], idx = [], band = [], b, i;
        for (b = 0; b + 1 < a.length; b++) {
            var r0 = a[b], r1 = a[b + 1], o = pos.length / 3;
            for (i = 0; i <= seg; i++) {
                var w = (i / seg) * Math.PI * 2, cw = Math.cos(w), sw = Math.sin(w);
                pos.push(cw * r0, sw * r0, 0, cw * r1, sw * r1, 0);
                band.push(b, b);
            }
            for (i = 0; i < seg; i++) {
                var q = o + i * 2;
                if (r0 > 0) idx.push(q, q + 2, q + 1);
                idx.push(q + 1, q + 2, q + 3);
            }
        }
        var g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
        var nrm = new Float32Array(pos.length);
        for (i = 2; i < nrm.length; i += 3) nrm[i] = 1;
        g.setAttribute("normal", new THREE.BufferAttribute(nrm, 3));
        g.setIndex(idx);
        g.userData.band = band;
        return g;
    }
    // DIE REDUKTION der Stufe 1 (B2c, die Quote L1/L0 ≤ ½ der Familie gate:regler-wirkt): die Teile nach Größe, solange sie
    // die Hälfte der Dreiecke der Stufe 0 tragen — das größte immer, ein feines nie.
    function arenaL1(teile) {
        var dreiecke = function (t, stufe) {
            var g = arenaGeo(t, stufe, 1), n = (g.index ? g.index.count : g.attributes.position.count) / 3;
            g.dispose();
            return n;
        };
        var halb = teile.reduce(function (s, t) { return s + dreiecke(t, 0); }, 0) / 2, summe = 0, bleibt = [];
        arenaGrosse(teile, teile.length).forEach(function (G) {
            var n = dreiecke(G.t, 1);
            if (bleibt.length && summe + n > halb) return;
            bleibt.push(G.t);
            summe += n;
        });
        return bleibt;
    }
    function arenaGestalt(id, seed, stufe, ov) {
        var A = ARENA_ARTEN[id], teile = arenaTeile(id, ov, seed), bleibt = stufe === 1 ? arenaL1(teile) : teile;
        var z = arenaStrom(seed, A.salz),
            detail = 1,
            zeile = ARENA_BUDGET[stufe].tris;
        for (var versuch = 0; ; versuch++) {
            z = arenaStrom(seed, A.salz);
            var klassen = {},
                n = 0;
            for (var i = 0; i < teile.length; i++) {
                var t = teile[i],
                    ton = t.st === "lack" ? 0.97 + 0.06 * z() : 0.94 + 0.12 * z();
                if (bleibt.indexOf(t) < 0) continue; // die Tönung zog jedes Teil: die Farbe springt nie zwischen den Stufen
                var mk = ARENA_STOFF[t.st];
                if (!mk) throw new Error("arena " + id + ": der Stoff '" + t.st + "' trägt kein Material (ARENA_STOFF)");
                var g = arenaGeo(t, stufe, detail);
                var q = new THREE.Quaternion().setFromEuler(new THREE.Euler(t.r[0], t.r[1], t.r[2]));
                g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(t.p[0], t.p[1], t.p[2]), q, new THREE.Vector3(t.s[0], t.s[1], t.s[2])));
                var K = klassen[mk] || (klassen[mk] = { pos: [], nrm: [], col: [], idx: [] });
                var P = g.attributes.position, N = g.attributes.normal, o = K.pos.length / 3;
                var basis = arenaLin(t.c), farben = t.farben ? t.farben.map(arenaLin) : null;
                for (var v = 0; v < P.count; v++) {
                    var y = P.getY(v), c = farben ? farben[g.userData.band[v]] : basis;
                    var saum = A.saum && y < 0.45 ? 0.82 + (0.18 * Math.max(0, y)) / 0.45 : 1;
                    K.pos.push(P.getX(v), y, P.getZ(v));
                    K.nrm.push(N.getX(v), N.getY(v), N.getZ(v));
                    K.col.push(c[0] * ton * saum, c[1] * ton * saum, c[2] * ton * saum);
                }
                var ix = g.index ? g.index.array : null;
                if (ix) for (var j = 0; j < ix.length; j++) K.idx.push(o + ix[j]);
                else for (var j2 = 0; j2 < P.count; j2++) K.idx.push(o + j2);
                n += (ix ? ix.length : P.count) / 3;
                g.dispose();
            }
            if (n <= zeile || versuch === 4) break;
            detail *= Math.min(0.97, zeile / n);
        }
        var grp = new THREE.Group(),
            reihe = [];
        for (var st in ARENA_STOFF) if (reihe.indexOf(ARENA_STOFF[st]) < 0) reihe.push(ARENA_STOFF[st]);
        reihe.forEach(function (k) {
            var K = klassen[k];
            if (!K || !K.idx.length) return;
            var geo = new THREE.BufferGeometry();
            var r = function (arr, q) {
                var f = new Float32Array(arr.length);
                for (var u = 0; u < arr.length; u++) f[u] = _ar(arr[u], q);
                return f;
            };
            geo.setAttribute("position", new THREE.BufferAttribute(r(K.pos, 4096), 3));
            geo.setAttribute("normal", new THREE.BufferAttribute(r(K.nrm, 16384), 3));
            geo.setAttribute("color", new THREE.BufferAttribute(r(K.col, 4096), 3));
            geo.setIndex(K.idx);
            var mesh = new THREE.Mesh(geo, hautStoff(M[k]));
            mesh.castShadow = mesh.receiveShadow = true;
            grp.add(mesh);
        });
        return grp;
    }
    // DIE STUFE 3 (NUR-WURF): die vier größten Teile als Kästen in EINEM Gitter mit dem Schatten-Stoff (unsichtbar, beidseitig,
    // `__stoff` "schatten" — die Brücke reicht ihn als kind "schatten") und dieselben Kästen als Fernform `__fern` (die EINE
    // Hüllen-Form N5: box, Mitte, halbe Weite, die lineare Farbe des Teils, rolle "sicht").
    var _arenaWurfStoff = null;
    function arenaWurf(id, seed, ov) {
        if (!_arenaWurfStoff) {
            _arenaWurfStoff = new THREE.MeshBasicMaterial({ visible: false, side: THREE.DoubleSide, alphaTest: 0.5 });
            _arenaWurfStoff.userData.__stoff = "schatten";
            _arenaWurfStoff.userData.__seh = "stoff";
        }
        var G = arenaGrosse(arenaTeile(id, ov, seed), 4),
            pos = [],
            idx = [],
            fern = [];
        for (var i = 0; i < G.length; i++) {
            var k = G[i].k,
                b = new THREE.BoxGeometry(Math.max(0.02, k[3] - k[0]), Math.max(0.02, k[4] - k[1]), Math.max(0.02, k[5] - k[2]));
            b.translate((k[0] + k[3]) / 2, (k[1] + k[4]) / 2, (k[2] + k[5]) / 2);
            var o = pos.length / 3, P = b.attributes.position;
            for (var v = 0; v < P.count; v++) pos.push(_ar(P.getX(v)), _ar(P.getY(v)), _ar(P.getZ(v)));
            for (var j = 0; j < b.index.count; j++) idx.push(o + b.index.array[j]);
            b.dispose();
            var sicht = arenaBox(k, "sicht");
            sicht.farbe = arenaLin(G[i].t.c).map(function (x) { return _ar(x); });
            fern.push(sicht);
        }
        var geo = new THREE.BufferGeometry(), n = pos.length / 3;
        geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
        geo.setAttribute("aDeckt", new THREE.Float32BufferAttribute(new Float32Array(n).fill(1), 1));
        geo.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array(n * 2), 2));
        geo.setIndex(idx);
        geo.computeVertexNormals();
        var mesh = new THREE.Mesh(geo, _arenaWurfStoff);
        mesh.castShadow = true;
        var grp = new THREE.Group();
        grp.add(mesh);
        grp.userData.__fern = { stufe: 3, teile: fern };
        return grp;
    }
    // B2 der Arena: buildInstance(id, seed, lod, ov) → EINE Gruppe — die Stufe ist die größte deklarierte ≤ lod. userData trägt
    // Art, Rezept, Same, Stufe, das Gelenk (Art des Gesetzes, Ursprung), die Hülle und die Fernform.
    function bauGeraet(id, seed, lod, ov) {
        materials();
        var sd = ov && typeof ov === "object" && ov.seed != null ? Number(ov.seed) : Number(seed);
        if (!isFinite(sd)) sd = 1;
        sd = Math.max(1, Math.round(sd)) >>> 0;
        var L = lod | 0,
            stufe = ARENA_STUFEN[0];
        for (var i = 0; i < ARENA_STUFEN.length; i++) if (ARENA_STUFEN[i] <= L) stufe = ARENA_STUFEN[i];
        var g = stufe === 3 ? arenaWurf(id, sd, ov) : arenaGestalt(id, sd, stufe, ov);
        var fern = g.userData.__fern;
        var A = ARENA_ARTEN[id];
        g.userData = { kind: "arena", rezeptId: id, seed: sd, lod: stufe, arena: A.hof || A.glied, gelenk: A.gelenk ? A.gelenk.art : null, __huelle: arenaHuelle(id, ov, sd) };
        if (fern) g.userData.__fern = fern;
        g.updateMatrixWorld(true);
        return g;
    }

    // ═══ DAS GESETZ DES GERÄTS — die Antwort auf den EINEN Stoß ═══
    // DAS EINE IMPULS-GESETZ (0710-2, K-D9; hierher gehoben, der Wirt ruft es — AnazhRealm._stossImpuls): J längs der Normalen
    // A → B bei schließender Geschwindigkeit vRel > 0, J = (1 + e) · vRel / (1/mA + 1/mB); mB = Infinity für einen starren
    // Gegner. Labor und Welt stoßen mit DIESER Funktion.
    function stossImpuls(mA, mB, vRel, e) {
        if (!(vRel > 0) || !(mA > 0) || !(mB > 0)) return 0;
        return ((1 + e) * vRel) / (1 / mA + (Number.isFinite(mB) ? 1 / mB : 0));
    }
    // Die Ruhe: darunter liegt das Gerät still und fällt aus dem Takt (Ausschlag rad · Winkel-Tempo rad/s · Tempo m/s). Die Drehung
    // trägt die Reibung ihres Lagers (rad/s², ohne Rückstellung bringt sie das Kreuz in endlicher Zeit zum Stand); Pendel und
    // Feder dämpfen nur viskos — eine trockene Reibung unter ihrer Rückstellung hielte sie zitternd in der Totzone. Das Pendel
    // schlägt höchstens pendelMaxRad aus; der Teil-Schritt (s) hält die Feder stabil.
    var GERAET_GESETZ = { ruheRad: 0.008, ruheRadS: 0.02, ruheMs: 0.01, drehLagerRadS2: 0.3, pendelMaxRad: 1.3, schrittS: 1 / 240, get schwere() { return schwereErde(); } };
    // Der Zustand eines Geräts: Masse, Trägheit und Schwerpunkt aus der Gestalt, das Gesetz seiner Art, Lage und Tempo 0. Der Leib
    // wankt um seinen Fuß wie eine Feder und gleitet als Ganzes (die Streitpuppe auf ihren Kufen).
    function geraetZustand(id, ov, seed) {
        var A = ARENA_ARTEN[id];
        if (!A) return null;
        var G = A.gelenk || { art: "fest", e: 0.2 },
            ms = arenaMasse(arenaTeile(id, ov, seed));
        var z = { id: id, art: G.art, m: ms.m, I: ms.I, schwer: ms.schwer, e: G.e, tau: G.tau || 1, a: [0, 0], w: [0, 0], phi: 0, om: 0, x: [0, 0], v: [0, 0], ruht: true };
        if (G.art === "pendel") z.d = Math.max(0.01, -ms.schwer[1]);
        if (G.art === "feder" || G.art === "leib") {
            z.w0 = 2 * Math.PI * G.f;
            z.max = G.max;
        }
        if (G.art === "leib") z.mu = G.mu;
        return z;
    }
    function _kreuz(a, b) {
        return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    }
    // DIE WIRKSAME MASSE des Geräts am Kontakt `punkt` (m, im Rahmen der Gestalt) längs der Richtung `n` (Einheit): was der Stoß
    // dort bewegt — die Drehung um das Gelenk (r × n gegen die Trägheit), beim Leib dazu der ganze Leib; fest Infinity.
    function geraetMasse(z, punkt, n) {
        if (!z) return Infinity;
        var k = _kreuz(punkt, n), inv = 0;
        if (z.art === "pendel" || z.art === "feder" || z.art === "leib") inv = (k[0] * k[0]) / z.I[0] + (k[2] * k[2]) / z.I[2];
        else if (z.art === "dreh") inv = (k[1] * k[1]) / z.I[1];
        if (z.art === "leib") inv += (n[0] * n[0] + n[2] * n[2]) / z.m;
        return inv > 1e-12 ? 1 / inv : Infinity;
    }
    // DER STOSS: der Impuls J (N·s) am Kontakt `punkt` längs `n` — der Drall r × J gegen die Trägheit (Pendel, Feder, Leib: um x und
    // z; Drehung: um y), beim Leib dazu J/m in seinen Gang. Gibt den Zustand.
    function geraetStoss(z, J, punkt, n) {
        if (!z || !(J > 0) || z.art === "fest") return z;
        var L = _kreuz(punkt, [n[0] * J, n[1] * J, n[2] * J]);
        if (z.art === "dreh") z.om += L[1] / z.I[1];
        else {
            z.w[0] += L[0] / z.I[0];
            z.w[1] += L[2] / z.I[2];
        }
        if (z.art === "leib") {
            z.v[0] += (J * n[0]) / z.m;
            z.v[1] += (J * n[2]) / z.m;
        }
        z.ruht = false;
        return z;
    }
    // DER SCHRITT (dt s, g die Schwere der Welt): das Pendel I·θ'' = −m·g·d·sin θ − (2I/τ)·θ' (höchstens pendelMaxRad) ·
    // die Feder und das Wanken des Leibs θ'' = −ω0²·θ − (2/τ)·θ' (geklemmt auf ihren Ausschlag) · die Drehung ω' = −ω/τ − Lager ·
    // der Gang des Leibs v' = −μ·g (Kufen auf dem Grund). Rückgabe true, solange das Gerät nachschwingt; in Ruhe stehen Ausschlag
    // und Tempo auf 0 (die Drehung behält ihren Winkel, der Leib seinen Ort).
    function geraetSchritt(z, dt, g) {
        if (!z || z.ruht || !(dt > 0)) return false;
        var GG = GERAET_GESETZ,
            G = g > 0 ? g : GG.schwere,
            n = Math.max(1, Math.ceil(dt / GG.schrittS)),
            h = dt / n,
            i,
            k;
        for (var s = 0; s < n; s++) {
            if (z.art === "dreh") {
                var dw = (z.om / z.tau + (z.om > 0 ? GG.drehLagerRadS2 : -GG.drehLagerRadS2)) * h;
                z.om = Math.abs(dw) >= Math.abs(z.om) ? 0 : z.om - dw;
                z.phi += z.om * h;
                if (z.phi > Math.PI) z.phi -= 2 * Math.PI;
                else if (z.phi < -Math.PI) z.phi += 2 * Math.PI;
                continue;
            }
            for (k = 0; k < 2; k++) {
                var Ik = z.I[k === 0 ? 0 : 2];
                var acc = z.art === "pendel" ? (-z.m * G * z.d * Math.sin(z.a[k])) / Ik : -z.w0 * z.w0 * z.a[k];
                acc -= (2 / z.tau) * z.w[k];
                z.w[k] += acc * h;
                z.a[k] += z.w[k] * h;
                var lim = z.art === "pendel" ? GG.pendelMaxRad : z.max;
                if (Math.abs(z.a[k]) > lim) {
                    z.a[k] = z.a[k] > 0 ? lim : -lim;
                    z.w[k] *= -0.3;
                }
            }
            if (z.art === "leib") {
                var sp = Math.hypot(z.v[0], z.v[1]),
                    ab = z.mu * G * h;
                if (sp <= ab) z.v[0] = z.v[1] = 0;
                else
                    for (i = 0; i < 2; i++) {
                        z.v[i] -= (z.v[i] / sp) * ab;
                        z.x[i] += z.v[i] * h;
                    }
            }
        }
        var ruhig =
            z.art === "dreh"
                ? Math.abs(z.om) < GG.ruheRadS
                : Math.abs(z.a[0]) < GG.ruheRad &&
                  Math.abs(z.a[1]) < GG.ruheRad &&
                  Math.abs(z.w[0]) < GG.ruheRadS &&
                  Math.abs(z.w[1]) < GG.ruheRadS &&
                  !(Math.hypot(z.v[0], z.v[1]) >= GG.ruheMs);
        if (ruhig) {
            z.a[0] = z.a[1] = z.w[0] = z.w[1] = z.om = z.v[0] = z.v[1] = 0;
            z.ruht = true;
        }
        return !z.ruht;
    }
    // DIE POSE des Geräts im Rahmen seiner Gestalt: die Drehung um das Gelenk (der Ursprung) als Quaternion [x, y, z, w] und der
    // Versatz des Leibs [x, 0, z] — das Labor legt sie an das Glied, die Welt an die Instanz-Matrix des Werks.
    function geraetPose(z) {
        var q = [0, 0, 0, 1];
        if (z && z.art === "dreh") q = [0, Math.sin(z.phi / 2), 0, Math.cos(z.phi / 2)];
        else if (z && z.art !== "fest") {
            var cx = Math.cos(z.a[0] / 2),
                sx = Math.sin(z.a[0] / 2),
                cz = Math.cos(z.a[1] / 2),
                sz = Math.sin(z.a[1] / 2);
            q = [sx * cz, -sx * sz, cx * sz, cx * cz]; // Euler XYZ (θx, 0, θz)
        }
        return { q: q, versatz: z && z.art === "leib" ? [z.x[0], 0, z.x[1]] : [0, 0, 0] };
    }

    // ── DAS BUCH DER ARENA: EINE Art „arena" (kindStages, EINE Budget-Zeile), je Gestalt ihr Rezept (B1 — den Ort setzt der Plan
    //    des Platzes, ein Tag ohne Leser deklariert ihn nicht), die Regler der Klasse vereint wie die der Klingen (B4 — die
    //    Spanne deckt jede Gestalt, `arenaMasze` klemmt je Gestalt), die Wirts-Zeile (B7) und ihr Name im Stammbaum (B8). ──
    PORTAL_RENDER_CONFIG.lod.kindStages.arena = ARENA_STUFEN.slice();
    PORTAL_RENDER_CONFIG.lod.budget.arena = JSON.parse(JSON.stringify(ARENA_BUDGET));
    var ARENA_PARAMS = [];
    for (var _ag in ARENA_ARTEN) {
        var _as = {};
        (ARENA_ARTEN[_ag].regler || []).forEach(function (r) {
            _as[r.id] = r.def;
            var d = ARENA_PARAMS.filter(function (x) { return x.id === r.id; })[0];
            if (d) (d.min = Math.min(d.min, r.min)), (d.max = Math.max(d.max, r.max));
            else ARENA_PARAMS.push({ id: r.id, lab: r.lab, min: r.min, max: r.max, step: r.step, def: r.def, grp: "arena" });
        });
        PRESETS[_ag] = { kind: "arena", lab: ARENA_ARTEN[_ag].lab, s: _as };
    }
    var KIND_POLICY = { arena: { prefix: "arena_", substanz: arenaSubstanz("pell") } };

    // W8 — die Gestalten je Rezept (B2c): JEDES Stück trägt GESTALTEN_JE_REZEPT Individuen (ein neues zählt mit).
    for (var _gid in PRESETS) PORTAL_RENDER_CONFIG.lod.budget.gestalten[_gid] = GESTALTEN_JE_REZEPT;

    root.__schmiedeCore = {
        VERSION: VERSION,
        STUDIO_VERTRAG: STUDIO_VERTRAG,
        ARENA: ARENA,
        gueteFaktor: gueteFaktor,
        gueteAnteil: gueteAnteil,
        HAND: HAND,
        handFehler: handFehler,
        kampfMasze: kampfMasze,
        trefferUrteil: trefferUrteil,
        werkUrteil: werkUrteil,
        oeffnetBoden: oeffnetBoden,
        werkStoff: werkStoff,
        bogenEnergie: bogenEnergie,
        zielStoff: zielStoff,
        metallRho: metallRho,
        PFEIL: PFEIL,
        PFEIL_STOFF: PFEIL_STOFF,
        buildPfeil: buildPfeil,
        PORTAL_RENDER_CONFIG: PORTAL_RENDER_CONFIG,
        PRESETS: PRESETS,
        // B4 — die Regler je Art: die Klingen und die Arena (die Maße von Ziel, Bambus und Tatami, vereint)
        PARAMS_BY_KIND: { weapon: PARAMS, arena: ARENA_PARAMS },
        // B7 — die Wirts-Zeile der Art, die ihr Buch mitbringt (die Arena: Präfix arena_ und die Substanz der Klasse)
        KIND_POLICY: KIND_POLICY,
        // B8 — der Stammbaum (studios.K5): wie das Buch sich und seine Arten nennt (der Wirt leitet den EINEN Baum ab)
        STAMMBAUM: { studio: "Schmiede", arten: { weapon: "Klingen", arena: "Arena" } },
        // DIE ARENA (w4-arena-welt): die Arten und ihr Satz, der Hof des Labors, das Gesetz des Geräts und der EINE Stoß
        ARENA_ARTEN: ARENA_ARTEN,
        ARENA_SATZ: ARENA_SATZ,
        ARENA_HOF: ARENA_HOF,
        ARENA_BUDGET: ARENA_BUDGET,
        ARENA_STUFEN: ARENA_STUFEN,
        GERAET_GESETZ: GERAET_GESETZ,
        // DAS SEIL (physik.K4): der EINE Löser, den Labor und Welt rufen, und die Gestalt in der Ruhe-Lage
        SEIL_GESETZ: SEIL_GESETZ,
        seilMasse: seilMasse,
        seilRuhe: seilRuhe,
        seilZustand: seilZustand,
        seilSchritt: seilSchritt,
        seilPosen: seilPosen,
        seilAnker: seilAnker,
        seilGesetz: seilGesetz,
        bauSeil: bauSeil,
        arenaStrom: arenaStrom,
        arenaTeile: arenaTeile,
        arenaMasse: arenaMasse,
        geraetTreffer: geraetTreffer,
        geraetZone: geraetZone,
        geraetZustand: geraetZustand,
        geraetMasse: geraetMasse,
        geraetStoss: geraetStoss,
        geraetSchritt: geraetSchritt,
        geraetPose: geraetPose,
        stossImpuls: stossImpuls,
        LEHREN: LEHREN_B5,
        buildInstance: buildInstance,
        // Mess- & Lehren-Fläche (Shell + Wirt lesen dieselben Gesetze).
        // VERTRAGS-AKT V18.489 (Zensus-Zeile "Tote Kern-Exporte", Lehre 3/11):
        // die zehn toten Mess-Exporte (LEHREN_LAB · MATof · hrc · matHaerte ·
        // matResilienz · greifkraft · pobZiel · ableitenPick/Graben/Klinge)
        // sind aus dem Namensraum gekuerzt — 0 Konsumenten repo-weit (die
        // Shell destrukturiert sie nicht, der Wirt las sie nie; gemessen
        // 17.07.). Die MASCHINEN bleiben intern lebendig (greifkraft/hrc/
        // MATof speisen messen/befund, ableiten* die P-Praeparation);
        // matHaerte/matResilienz/pobZiel waren ganz tot und fielen mit
        // (Def + Export in EINER Welle). buildInstance ist byte-unberuehrt
        // (Goldens gate:asset-contract gruen — kein Re-Mint noetig).
        // BOGENMAT + ableitenBogen LEBEN seit V18.488 im Wirt (der Schuss seit halten.K3 über bogenEnergie, die Gestalt).
        BANDS: BANDS,
        bandFor: bandFor,
        measure: measure,
        messen: messen,
        evalLehren: evalLehren,
        befund: befund,
        stations: stations,
        sectionAt: sectionAt,
        sectionMoments: sectionMoments,
        halfH: halfH,
        klingenProfil: klingenProfil,
        curveY: curveY,
        bladeBeta: bladeBeta,
        headModel: headModel,
        RHO: RHO,
        ZIELMAT: ZIELMAT,
        WERKSTOFF: WERKSTOFF,
        BOGENMAT: BOGENMAT,
        MAT: MAT,
        STOFF_GESETZ: STOFF_GESETZ,
        STOFFSTROM: STOFFSTROM,
        hamonGesetz: hamonGesetz,
        edgeBeta: edgeBeta,
        kantenLast: kantenLast,
        griffD: griffD,
        intentControl: intentControl,
        betaFromMechanik: betaFromMechanik,
        ableitenKeil: ableitenKeil,
        ableitenBogen: ableitenBogen,
        applyTask: applyTask,
        tradWerkstoff: tradWerkstoff,
        werkstoffDerZeit: werkstoffDerZeit,
        werkstoffZeitBruch: werkstoffZeitBruch,
        gestaltDerZeit: gestaltDerZeit,
        gestaltZeitBruch: gestaltZeitBruch,
        blattBauch: blattBauch,
        blattAmplitude: blattAmplitude,
        blattBauchBruch: blattBauchBruch,
        // Gattungs-/Traditions-Fläche (die Shell-UI liest DIESE Daten)
        GATTUNGEN: GATTUNGEN,
        OAKESHOTT_TYPES: OAKESHOTT_TYPES,
        TRADITIONEN: TRADITIONEN,
        REZEPT_ZU_GATTUNG: REZEPT_ZU_GATTUNG,
        PARAMS_BLADE: PARAMS_BLADE,
        PARAMS_IMPACT: PARAMS_IMPACT,
        snapBases: snapBases,
        shapeByTradition: shapeByTradition,
        setTradition: setTradition,
        buildWeaponModel: function (name) {
            materials();
            return buildWeaponModel(name);
        },
        // Bau-Fläche (die Shell baut ihre Ebenen aus DIESER Quelle)
        materials: materials,
        loftBlade: loftBlade,
        buildGuard: buildGuard,
        buildGrip: buildGrip,
        buildPommel: buildPommel,
        buildHaft: buildHaft,
        buildHead: buildHead,
        buildBogen: buildBogen,
        forgeBit: forgeBit,
        bitField: bitField,
        leafFlange: leafFlange,
        grabeBlatt: grabeBlatt,
        chiselZ: chiselZ,
        spikeZ: spikeZ,
        latheX: latheX,
        latheZ: latheZ,
        accentMat: accentMat,
        wrapMat: wrapMat,
        woodColors: woodColors,
        holzHaut: holzHaut,
        stahlHaut: stahlHaut,
        pbrHaut: pbrHaut,
        hnoise: hnoise,
        box: box,
        cyl: cyl,
        B: B,
    };
})(typeof self !== "undefined" ? self : globalThis);
