#!/usr/bin/env node
// ─────────────────────────────────────────────────────────────────────────
// diag-wasser-leben.cjs — DIE WASSER-WAND der Leben-Prüfung (Klassen Q6 + Q7 — jede Zahl zuerst ROT am Vorher, die
// Täter mit ihren Zahlen stehen im Selbsttest, die Chronik in git):
//   F (Q7-Gestalt)  der Fluss-Spiegel steigt stromab nie und liegt quer waagrecht; ein Wasserfall steht EINMAL je Ort.
//   K (Q6-Körper)   wer in den See geht, geht nie am Grund; in Ruhe treibt er an der Brustkorb-Linie; Kraulen hält das
//                   Gesetz; das Eintauchen klingt; die Kamera taucht nur unter dem Spiegel; ein Tier liegt an seiner
//                   Wasserlinie, auch ohne Gestalt-Baum; ein Mitspieler lehnt sich ins Wasser.
//   B (Q7-Bild)     das Wasser-Material zerfällt mit der Wasser-Uhr nicht (kein weißes Zebra), der ruhige Fluss schäumt
//                   nicht, der Sturm-Regen zeichnet Schlieren; das Rauschen rechnet ohne sin (B6); unter Wasser kennt das
//                   Licht Tag und Nacht, der Tauchgang färbt den Himmel nicht; das Wasser-Programm liest keine Variable,
//                   die nur ein Zweig rechnet (B7, das TSL-Leck); die offene See trägt Weißkappen nach dem Wind (B8: in der Flaute
//                   keine, bei Wind 0,8 der Anteil des Gesetzes, Monahan) — die Kurve des Gesetzes trifft den Anteil an der Dünung
//                   des Kerns (B8 KURVE, ohne Browser); der Glanz der Sonne fällt hinter dem Grat (B9, `_sonnenSicht`);
//                   der Spiegel-Pass deckt die See auch ohne Feld (B10, `wasserImBild`: Sprung, Ferne, Gezeit); am Mess-Ort
//                   `ufer` ist der Fluss um 12:30 dunkler als der Himmel über ihm (B16, `wasserHimmel`, Luma 709 — im Holz
//                   kienspan der Wand und im Holz des Geräts, Sommer und Frühling), sein Eis trägt nur den Schnee des Gesetzes
//                   (B16 EIS: ohne Decke dunkler als unter Neuschnee). Ohne Browser:
//                   B13 der Fisch folgt der Primärproduktion (Ryther, r ≥ 0,6 über 72 Säulen), B14 Lachs und Wal kommen in
//                   ihrem Monat ±1 (der Feldkalender) und der Lauf zeichnet das Fenster, B15 das Größenspektrum vom Plankton
//                   bis zum Wal fällt mit −1 ±0,2 (Sheldon, 72 Säulen), der Faden und der Satz der Reise lesen es.
//   U (Q7-Gestalt)  die Ufer-Farbe quer zum Fluss springt nie, Worker und Main färben gleich; der Schilf-Bezug springt nie (U3).
//   K10 · K11 · W2  die Decke über trockenen Höhlen (Spieler, Kamera, Tier, Wagen lesen dort kein Wasser); der Wagen watet,
//                   das Boot treibt ohne Nicken mit dem Grund, auch im Rand-Streifen des Sees.
//   F5 · F8 · F10   jede Quelle ein Rinnsal aus der Hülle des Gesetzes; Körper und Bild je Punkt gleich nass (Quelle, Bach,
//                   See-Fenster) — Breite gegen Breite, nie je Querschnitt. F9: keine Pflanze im gezeichneten Wasser.
//   F7 · K12        die Bank nie steiler als der Fels; Klang und Küsten-Sheet lesen die EINE Wahrheit, und an 50 Zufalls-Punkten
//                   folgt ihrer Mutation jeder Leser (K12 M: Leib, Tier, Wagen, Scheu, Trink-Ziel, Klang, Natur), am See der
//                   Mess-Wiese und überall (K4). K8: keine Ufer-Flut nach dem Wecken des Automaten.
//   K4 LÄUFE        jeder Lauf endet in See oder Meer, jede Senke ist nass, Sohle und Spiegel steigen nie; K4 STRÖMUNG: an 4
//                   Fluss-Orten treiben Schwimmer, Boot und Tier > 0,5 m in 90 Takten, ohne Strömung nicht.
//   E (stoffe.K3)   im Winter trägt das Eis den Gang und die Tiere am Spiegel (±5 cm); das Feld +10 °C bricht ihn ein.
//   S · L · P · H   (stoffe.K3-2) der Schnee schmilzt über 0 °C, die Lava erstarrt am Wasser schneller; die Schmelze hebt See
//                   und Fluss (der Körper liest das gezeichnete Wasser gehoben); der Stahl der Esse glüht und erkaltet am Feld;
//                   P4 (wetter.K3) 20 min Sturm heben den Bach ≥ 0,2 m, das gehaltene Regen-Feld nichts.
//   G (F3)          der Graben am Fluss (1 m und 3 m jenseits der Krone, der Weg des Grabe-Hiebs): EINE Wasser-Fläche, nie über
//                   dem Spiegel, in Ruhe auf ihm; der Automat ruht binnen Takten; die Wiese daneben fällt nie.
//   G6 · G7 · G8    der Damm aus dem Verb (gelaende.K2 (b), (d)): stromauf steht der Stausee auf der Überlaufhöhe (±0,1 m),
//                   stromab fließt der Fluss auf seinem Spiegel; der Fern-Ring trägt den Edit aus dem Faden und am neuen Anker (--bild).
//   G9              der Halter der Hydro-Kacheln (wasser-halter): solange ein Wartender fragt (± 2 048 m, 150 m neben dem Fluss),
//                   wirft der Räum-Gang keine Kachel seines Kastens, keine kommt zweimal, keine Frage findet eine Lücke.
//   R (leben-formt-planet#2) der Hang unter dem Regen (--selftest, der Wirt in node): 12 h Sturm reißen den offenen Hang —
//                   Abriss und Fuß in der EINEN Edit-Karte, `_rutschung` > 0 —, kein Wald geht, trocken geht nichts.
//   R2              die Rutschung reist (gate:mp-sync (e)): je Rutschung EIN Feld-Akt „hang“, die Seite, die ihn empfängt,
//                   trägt dieselbe Edit-Karte Byte für Byte, ein zweiter Akt derselben Zelle schreibt nichts.
// Die Proben rufen die Chokepoints selbst (scripts/lib/wasser-linse.cjs): den Spiegel (`_atlasWaterLevelAt`), den
// Sim-Schritt `_stepFixedSim`, den Schritt-Klang `_schrittKlangTick`, das ECHTE Wasser-Material.
//
//   node scripts/diag-wasser-leben.cjs              F + K (Null-Renderer, Mess-Wiese)      npm run gate:wasser-leben
//   node scripts/diag-wasser-leben.cjs --bild       B (WebGPU: swiftshader; --echt die Hardware-GPU)
//   node scripts/diag-wasser-leben.cjs --selftest   das Urteil gegen jeden Täter, ohne Browser (in `npm run check`)
// Port: WASSER_LEBEN_PORT (Standard 4623).
// ─────────────────────────────────────────────────────────────────────────
"use strict";
const { fehlerText, statikServer, starteBrowser, nullRenderer, taeterFaelle, selbsttestEnde, pngDatei, argOpt, jsonKlon, stammLib, SELBSTTEST } = require("./lib/welt-boot.cjs");
const { quellTeileVereinen, QUELL_KACHELN, WASSER_INSTALL, wasserHimmelMass } = require("./lib/wasser-linse.cjs");
const { tslLecks } = require("./lib/shader-kosten.cjs");

const SCHWELLE = {
    steigend: 0, // Anteil der 2-m-Schritte, deren Lauf-Fläche > 5 cm steigt
    buckelP90: 0.05, // m — Wölbung des Querschnitts: Mitte gegen das Mittel der Ränder (p90 der Fluss-Punkte)
    lageToleranz: 0.15, // m — Füße unter dem Spiegel in Ruhe gegen die Brustkorb-Linie des Gesetzes
    kraulAnteil: 0.9, // Kraul-Tempo gegen speed × schwimmen.speedMul
    tierLinie: 0.1, // m — Sohle unter dem Spiegel gegen die Wasserlinie der Gestalt (Schultergelenk)
    kantenVerhaeltnis: 1.3, // Kanten-Dichte der Stromschnelle bei Wasser-Uhr 3600 s gegen 60 s
    kantenRuhig: 5, // Kanten-Dichte des ruhigen Flusses bei 3600 s (mittlere Luma-Stufe je Pixel)
    hellRuhig: 0.05, // Schaum-Deckung des ruhigen Flusses (kein Ufer, kein Steil-Lauf: das Gesetz schäumt dort nicht)
    schaumSchnelle: 0.5, // Schaum-Deckung der Stromschnelle im selben Mass (das Wildwasser schäumt: sonst ist B1 blind)
    sturm: 1.3, // Kanten-Dichte des ruhigen Flusses im Sturm gegen die bei Sonne (das Gesetz: Amplitude × (w0 + w1·Wind))
    // B8 DIE WEISSKAPPE (WASSER_GESETZ.schaum.weisskappe): Schaum-Anteil der offenen See in der Flaute (Wind 0,06: U 1 m/s,
    // Monahan 4·10⁻⁶) und bei Wind 0,8 (U 13,4 m/s: 2,7 %) — die Spanne trägt die Stichprobe von 100 × 56 m Dünung
    kammRuhig: 0.002,
    kammSturm: [0.005, 0.08],
    kammKurve: 0.2, // |Anteil über q(W) − W| / W an der Dünung des Kerns (B8 KURVE)
    // B9 DIE SONNEN-SICHT: der Glanz der Zenit-Sonne (Luma-Mittel der Bild-Mitte) frei mindestens so hell, hinter dem Grat höchstens
    // dieser Anteil davon
    sonneFrei: 2,
    sonneGrat: 0.2,
    // B10 DER SPIEGEL OHNE FELD: der Anteil der See-Texel im mittleren Drittel, die der Spiegel-Pass ohne stehendes Feld deckt
    spiegelDeckt: 0.9,
    // B16 DAS WASSER UNTER DEM HIMMEL: so viele Pixel trägt jede Maske mindestens (640 × 360), sonst prüfte die Probe nichts
    himmelPx: 500,
    // B16 DAS EIS UNTER DEM GESETZ DES SCHNEES: unter diesem Anteil der Decke am Spiegel (das Band der Grenze, `_eisSchneeBand`)
    // ist das Eis blank, und blankes Eis (Albedo 0,255 der Palette `eis` gegen 0,86 des Schnees) steht im Bild höchstens bei
    // diesem Teil der Luma desselben Eises unter Neuschnee
    eisSchnee: 0.5,
    eisBlank: 0.9,
    schlieren: 50, // senkrechte Läufe ≥ 4 lit Pixel des Sturm-Regens allein auf Schwarz (640 × 360)
    neigung: 0.2, // (rechts − links) / (rechts + links) der diagonalen Lauf-Nachbarn quer zum Wind
    bankFels: 0.1, // Anteil der Bank-Profile (6 m ab der Wasserlinie), die steiler als der Fels des Boden-Gesetzes sind
    grabenBauten: 300, // Sheet-Bauten bis zur Ruhe (F3; Bau-Ereignisse, nie Takte — die warten auf den Worker; Basis 2353–2609)
    // K5 KLAR: die Sicht (m) unter Wasser am Bach bei Basis-Abfluss — klare Bäche tragen die schwarze Scheibe 5–20 m und mehr
    // (Davies-Colley & Smith 2001), ihre Secchi-Tiefe liegt unter dem Bett; ein Tieflandfluss ~1–1,5 m
    bachSicht: 5,
};

// B6 HASH: das Rauschen des Wasser-Stoffs (`_ensureHydroSurfaceMaterial`) rechnet ohne sin — WGSL lässt sin außerhalb
// ±π beliebig ungenau (swiftshader rechnet sin genau und sieht nichts). Die Absenz über den EINEN Helfer (stammLib.fehlt: das Glied
// am Namen, Kommentare fallen, ein fehlender Stoff wirft) nennt die Zeile; `quelle` ein Text statt des Stamms (Selbsttest).
const hashSin = (quelle) => (stammLib.fehlt("_ensureHydroSurfaceMaterial", /\bsin\s*\(/, quelle) ? null : stammLib.fehlt.wo);

// Der Täter des Selbsttests: der Hash vor K40, im Gewand des Stoffs.
const HASH_ALT =
    "class A {\n    _ensureHydroSurfaceMaterial(\n        opts = f(1)\n    ) {\n        const hash2 = Fn(([p]) => {\n" +
    "            return fract(sin(dot(p, vec2(41.3, 289.1))).mul(43758.5453));\n        });\n    }\n" +
    "    _naechster() {}\n}\n";

// ── N: DAS EIS an der lebenden Quelle (spiegel-eis, ohne Browser: der Wirt in node, `stammLib.ladeKlasse`) ──
// Die Welt der Saat anazh-realm-seed am Meeresspiegel des Grunds, die Heimat-Hydrosphäre aus dem Gesetz des Kerns (`hydrosphaere`,
// dieselbe Rechnung wie im Faden); `kachel` legt die Kachel um einen fernen Punkt dazu.
function wasserWirt(kachel) {
    const vm = require("vm");
    const { AnazhRealm: A, ctx: W } = stammLib.ladeKlasse(require("path").resolve(__dirname, ".."));
    const r = vm.runInContext("new AnazhRealm()", W);
    const [st, G] = [r.state, W.__gelaendeCore];
    st.worldMeta = Object.assign(st.worldMeta || {}, { seed: "anazh-realm-seed", voxelTerrain: true, genVersion: 2 });
    [st.waterLevel, st.terrainBaseHeight] = [G.GRUND.basis - G.GRUND.meerUnterBasis, G.GRUND.basis];
    st.playerMesh = { position: { x: 40, y: 0, z: -30 } };
    const hyd = (o) => G.hydrosphaere(r._gelaende(), A.HYDROSPHERE, (x, z) => r._voxelSurfaceY(x, z), o);
    st.hydrosphere = Object.assign(hyd(null), { ready: true });
    if (kachel) {
        const [size, half] = [A.HYDROSPHERE.regionSize, A.HYDROSPHERE.regionSize / 2];
        const [rx, rz] = kachel.map((v) => Math.floor((v + half) / size));
        st.hydroTiles = new Map([[rx + "," + rz, hyd({ x: rx * size - half, z: rz * size - half })]]);
    }
    return { r, G };
}

// R DER HANG UNTER DEM REGEN (Karte 2 leben.kopplung.leben-formt-planet#2, „Wurzeln halten den Hang", ohne Browser: der Wirt in
// node): der Spieler am Stand des Wirts, der Ring des Hangs (`_hangTakt`, alle Zellen je
// Schritt) über `stunden` Welt-Stunden in Schritten unter dem Sprung der Welt-Uhr (59 s), der Regen am Ort gestellt (`regen`, die
// Stärke des Sturms 1 = 10 mm/h — der Eingang, nie das Gesetz; das Wetter-Wort selbst prüft gate:wetter-wache). Gelesen wird,
// was jeder Leser liest: die Höhe `_voxelSurfaceY` am Abriss und am Fuß der ersten Rutschung (der Ort kommt aus der Welt) gegen
// den unberührten Wirt, `_rutschung`, die Bestandsdichte am Abriss.
// `mutiere(r)` gibt die Mutante (Object.create über dem Wirt), `deckel` endet nach so vielen Rutschungen (die Mutante ohne
// Deckung reißt 231 Hänge, 24 s — ihr Urteil braucht einen Wald). → { fehler, zahl }
let hangNull = null; // der unberührte Wirt: die Höhe vor jeder Rutschung
// `fremd`: die Akte einer anderen Seite ({ w, feld }), jeder zu ihrem Stempel empfangen wie über den dsl-Kanal (`_feldAktFremd`)
function hangLauf({ regen, stunden = 12, mutiere, deckel = Infinity, fremd = [] } = {}) {
    const { r: w } = wasserWirt(null);
    const r = mutiere ? mutiere(w) : w;
    const st = r.state;
    if (typeof w._hangTakt !== "function") return { fehler: "KEIN HANG-GESETZ: der Wirt trägt kein `_hangTakt` — der Hang kennt keinen Regen", zahl: {} };
    const feld = w._wetterFeldAm;
    r._wetterFeldAm = function (x, z, t, aus, rel) {
        const f = feld.call(this, x, z, t, aus, rel);
        f.rain = regen;
        return f;
    };
    // die warme Welt: die nahen Regionen stehen bis zum Stempel — die Rutschung ist ein Feld-Akt (`_feldAkt` art „hang“), am
    // Eingang an der Reihe; ihre Folge hinter den Takten prüft gate:mp-sync, ihr Reisen Teil R2 unten
    w._feldFolgeSteht = () => true;
    const gesandt = [];
    w._aktSenden = (m) => gesandt.push(jsonKlon(m));
    const kommt = fremd.slice();
    let ging = 0;
    const voll = () => ging >= deckel;
    const takt = () => {
        while (kommt.length && kommt[0].w <= (st.spielZeit || 0)) r._feldAktFremd(kommt[0].feld, kommt.shift().w);
        return r._hangTakt(Infinity) ? 1 : 0;
    };
    for (let i = 0; i < 4 && !voll(); i++) ging += takt();
    const ende = (st.spielZeit || 0) + (stunden * r._kalender().tagS) / 24;
    while ((st.spielZeit || 0) < ende && !voll()) {
        r._weltUhrNimm(Math.min(ende, (st.spielZeit || 0) + 59));
        ging += takt();
    }
    for (let i = 0, n = 1; i < 200 && (n || kommt.length) && !voll(); i++) ging += n = takt();
    const Z = r._hangStand || { rutsche: [] };
    hangNull = hangNull || wasserWirt(null).r;
    const waldSd = w.constructor._lebensraumGesetz().L.waldSd;
    const rutsche = Z.rutsche.map((q) => ({ x: q.x, z: q.z, V: q.V, sd: r._forestStandDensity(q.x, q.z), fuss: q.fuss }));
    const wald = rutsche.filter((q) => q.sd >= waldSd);
    const ort = rutsche[0];
    const dy = ort ? r._voxelSurfaceY(ort.x, ort.z) - hangNull._voxelSurfaceY(ort.x, ort.z) : 0;
    const fussDy = ort ? r._voxelSurfaceY(...ort.fuss) - hangNull._voxelSurfaceY(...ort.fuss) : 0;
    const zahl = {
        rutsche: rutsche.length,
        wald: wald.length,
        sdMax: +Math.max(0, ...rutsche.map((q) => q.sd)).toFixed(2),
        m3: Math.round(rutsche.reduce((q, s) => q + s.V, 0)),
        ortDy: +dy.toFixed(2),
        fussDy: +fussDy.toFixed(2),
        rutschungM3: ort ? Math.round(r._rutschung(ort.x, ort.z)) : 0,
        edits: (st.worldMeta.voxelEdits || []).length,
        ging,
    };
    return { zahl, wald, gesandt, wirt: r };
}
// das Urteil des Hangs: im Sturm geht der offene Hang ab (≥ 1 Rutschung, am Ort ≥ 0,3 m tiefer, der Fuß höher, `_rutschung` > 0),
// KEIN Wald (sd ≥ waldSd des Lebensraum-Gesetzes) geht; trocken geht nichts (die Ankunft rutscht nie)
function hangUrteil(sturm, trocken) {
    if (sturm.fehler) return sturm.fehler;
    const z = sturm.zahl;
    if (z.wald > 0) return "WURZEL OHNE HALT: " + z.wald + " Rutschungen im Wald (sd bis " + z.sdMax + ") " + JSON.stringify(z);
    if (!(z.rutsche >= 1 && z.ortDy <= -0.3 && z.rutschungM3 > 0)) return "KEIN ABTRAG: der offene Hang geht im Sturm nicht ab " + JSON.stringify(z);
    if (!(z.fussDy > 0)) return "KEIN FUSS: das Abgegangene liegt nicht am Fuß " + JSON.stringify(z);
    if (trocken && trocken.gesandt && trocken.gesandt.length) return "ANKUNFT RUTSCHT: ohne Regen gehen " + trocken.gesandt.length + " Hänge ab";
    return null;
}
// R2 DIE RUTSCHUNG REIST (gate:mp-sync (e) an e8edac5c: „edits VERSCHIEDEN · boden VERSCHIEDEN“): der Regen am Hang trägt den
// Eingriff des eigenen Spielers, also ist jede Rutschung ein Feld-Akt ihrer Seite. Die Seite im Sturm (`sturm`) sendet je
// Rutschung EINEN Akt „hang“; die trockene Seite (`trocken`, sie empfing die Akte zu ihren Stempeln) trägt danach dieselbe
// Edit-Karte, Byte für Byte; jeder Akt ein zweites Mal (nachgeholt, über den Stand) schreibt nichts — auch nicht, wenn die
// Seite vergaß, dass sie ihn wirkte (`_feldAktGewirkt` leer): der Abriss über der Mitte ist der Grund (`_hangGrund`).
// `wirkt` (optional) ist die Mutante der Seite, an der das zweite Wirken geprüft wird (Object.create über `trocken.wirt`).
function hangReistUrteil(sturm, trocken, wirkt) {
    const akte = sturm.gesandt.filter((m) => m && m.feld && m.feld.art === "hang");
    if (!(sturm.zahl.rutsche >= 1) || akte.length !== sturm.zahl.rutsche)
        return "RUTSCHUNG REIST NICHT: " + sturm.zahl.rutsche + " Rutschungen, " + akte.length + " Akte „hang“ gesandt (`_hangTakt` → `_feldAkt`)";
    const kette = (r) => JSON.stringify(r.state.worldMeta.voxelEdits || []);
    const [a, b] = [kette(sturm.wirt), kette(trocken.wirt)];
    if (a !== b) return "ZWEI WELTEN: A " + sturm.zahl.edits + " Edits ↔ B " + (trocken.wirt.state.worldMeta.voxelEdits || []).length + " nach denselben Akten (`_hangWirkt`)";
    const r = wirkt || trocken.wirt;
    for (const m of akte) if (r._feldAktFremd(m.feld, m.w)) return "DOPPELT EMPFANGEN: der Akt " + m.feld.x + "/" + m.feld.z + " trat zweimal in die Folge (`_feldAkt`)";
    r._feldAktGewirkt = new Map();
    for (const m of akte) r._feldAktFremd(m.feld, m.w);
    const n = (r.state.worldMeta.voxelEdits || []).length;
    if (kette(r) !== b) return "ZWEI ABRISSE: derselbe Akt ein zweites Mal gewirkt → " + n + " statt " + sturm.zahl.edits + " Edits (`_hangWirkt` ohne Grund)";
    return null;
}

// N1 DER ANLEGER (Karte 2 planet.kopplung.siedlungslage#1, fahrzeug-gattung): am ersten Ufer des Meers auf dem Strahl der Station
// (Spieler 40/−30, je 40 m nach außen, goldener Winkel) der Ort des Anlegers (`_anlegerOrt`: der Steg reicht, bis das Wasser das
// Boot trägt; die Welle aus der Streichlänge). Das Boot liegt nach dem Takt (`_anlegerTakt`) auf seiner Lage (`_anlegerLage`: der
// Spiegel − der Tiefgang seines Gesetzes), ein zweiter Takt ohne Hebung rührt es nicht, der Spiegel + 1 m hebt es samt Bild um 1 m
// (± 3 cm) — der Steg steht auf seinen Jochen. `wirt` darf eine Mutante sein (Object.create über dem Wirt). → { fehler, zahl }
function anlegerFolgt(wirt) {
    const r = wirt;
    const st = r.state;
    const p = st.playerMesh.position;
    let a = null;
    for (let k = 0; k < 60 && !a; k++) {
        const ang = k * 2.39996;
        for (let d = 150, vor = null; d <= 20000; d += 40) {
            const [x, z] = [p.x + Math.cos(ang) * d, p.z + Math.sin(ang) * d];
            if (r._terrainMacroSurfaceY(x, z) < st.waterLevel) {
                if (vor) a = r._anlegerOrt(...vor);
                break;
            }
            vor = [x, z];
        }
    }
    if (!a) return { fehler: "kein Anleger auf 60 Strahlen der Station" };
    const boot = { position: { x: 0, y: 0, z: 0 }, mesh: { position: { y: 0 } } };
    r._anleger = new Map([["probe", { a, felder: [], boot }]]);
    const lage = () => [boot.position.y, boot.mesh.position.y + 0.5];
    const wl = st.waterLevel;
    r._anlegerTakt();
    const vor = lage();
    const soll = r._anlegerLage(a.boot);
    r._anlegerTakt();
    const gegen = lage();
    let nach;
    try {
        st.waterLevel = wl + 1;
        r._anlegerTakt();
        nach = lage();
    } finally {
        st.waterLevel = wl;
        r._anlegerTakt();
    }
    const hub = nach.map((y, i) => Math.round((y - vor[i]) * 1000) / 1000);
    const f = [];
    if (!(Math.abs(vor[0] - soll) <= 0.005)) f.push("das Boot liegt nicht auf seiner Lage " + JSON.stringify([vor, soll]));
    if (gegen.some((y, i) => y !== vor[i])) f.push("ohne Hebung bewegt sich das Boot " + JSON.stringify([vor, gegen]));
    if (hub.some((h) => !(Math.abs(h - 1) <= 0.03))) f.push("der Spiegel + 1 m hebt Boot und Bild um " + JSON.stringify(hub) + " m (Soll 1 ± 0,03)");
    const r3 = (v) => Math.round(v * 1000) / 1000;
    return { fehler: f[0] || null, zahl: { hub, tiefgang: r3(a.boot.T), welle: r3(a.hs), streichM: Math.round(a.F), felder: a.felder, bahnUeberSpiegel: r3(a.y - (soll - 0.5 + a.boot.T)) } };
}

// Die gepflanzte Mutante des Eis-Gesetzes über seinen Eingang, den Stoff (`_wasserStoff`): die Schmelzwärme L × f lässt dasselbe
// Gesetz um 1/f schneller wachsen — f = 0,695 ist die Summe des alten Übergangs H = 20 (10,9 statt 15,65 K·d), f = 0,22 die des
// einfachen Stefan ohne Übergang ((5/2,7)² = 3,4 K·d). Der Kern bleibt unberührt; `_eisDickeAt` und `_eisAt` lesen den Stoff.
function eisMutante(r, f) {
    return Object.assign(Object.create(r), {
        _wasserStoff() {
            const s = r._wasserStoff();
            return Object.assign({}, s, { eis: Object.assign({}, s.eis, { L: s.eis.L * f }) });
        },
    });
}

// N2 DAS EIS SETZT NACH DER FELDREGEL EIN (Karte 2 planet.wasser.eis#2): am See 1816/−6168 je Tag das Tagesmittel der Luft über dem Spiegel
// (vier Stunden, `temperaturAus`), dann stündlich vom ersten Eis (die Dicke des Gesetzes `_eisDickeAt` > 1 mm) bis zum tragenden
// (`_eisAt`, die Dicke ≥ `EIS.traegt`) die Frostgrad-Summe — Soll EIS_FELDREGEL_KD ± 20 % (liest den Kern NICHT); das Eis trägt im
// Frost und bricht im Tauwetter. `tauTag`: der erste Tag nach dem tragenden, an dem es nicht mehr trägt. → { fehler, zahl }
// Das Soll: Gold 1971 (80 kg, P = A·h², A = 3,5 kg/cm²) trägt auf 4,8 cm; die Feldregel — ist die erste Decke da, wächst das Eis
// 1 Zoll je 15 °F·d = 2,54 cm je 8,33 K·d — gibt 4,8 / 2,54 · 8,33 = 15,7 K·d.
const EIS_FELDREGEL_KD = (4.8 / 2.54) * ((15 * 5) / 9);
function eisEinsatz(wirt, G) {
    const r = wirt;
    const st = r.state;
    const S = [1816, -6168];
    const spiegel = r._koerperWasser(S[0], S[1], -Infinity);
    const tiefe = spiegel - r._voxelSurfaceY(S[0], S[1]);
    if (!(tiefe > 0.5)) return { fehler: "kein See an 1816/−6168 (Säule " + tiefe + " m)" };
    const [alt, wf, n] = [st.seasonPhase, r._weatherFieldFor(), 365];
    const T = [];
    const E = [];
    let summe = 0;
    let an = null;
    let traegt = null;
    try {
        for (let d = 0; d < n; d++) {
            st.seasonPhase = d / n;
            const F = r._temperaturFeld(spiegel, 0);
            let t = 0;
            for (let h = 0; h < 4; h++) t += G.temperaturAus(F, d / n, (h + 0.5) / 4, wf) / 4;
            T.push(t);
            E.push(r._eisAt(S[0], S[1]) !== null);
        }
        const warm = T.indexOf(Math.max(...T));
        for (let k = 1; k <= n * 24 && traegt === null; k++) {
            const hd = warm * 24 + k;
            st.seasonPhase = (hd % (n * 24)) / (n * 24);
            if (an === null && r._eisDickeAt(spiegel, tiefe) > 0.001) an = hd;
            if (an === null) continue;
            if (r._eisAt(S[0], S[1]) !== null) traegt = hd;
            else summe += Math.max(0, -T[Math.floor(hd / 24) % n]) / 24;
        }
    } finally {
        st.seasonPhase = alt;
        r._eisLinien();
    }
    const soll = EIS_FELDREGEL_KD;
    const tb = traegt === null ? -1 : Math.floor(traegt / 24);
    let tauTag = null;
    for (let k = 1; k <= n && tb >= 0 && tauTag === null; k++) if (!E[(tb + k) % n]) tauTag = (tb + k) % n;
    const fdd = Math.round(summe * 1000) / 1000;
    const zahl = { fdd, soll: Math.round(soll * 1000) / 1000, stunden: traegt - an, tauTag, traegtTage: E.filter(Boolean).length, brichtTage: E.filter((e, d) => !e && T[d] > 0).length };
    const f = [];
    if (an === null || traegt === null) f.push("der See friert nie oder trägt nie " + JSON.stringify(zahl));
    else if (!(Math.abs(fdd - soll) <= 0.2 * soll)) f.push(`das Eis trägt nach ${fdd} K·d vom ersten Eis (Soll ${zahl.soll} ± 20 %, Gold 1971 durch die Feldregel)`);
    if (!(zahl.traegtTage > 0 && zahl.brichtTage > 0)) f.push("das Eis trägt nicht im Frost oder bricht nicht im Tauwetter " + JSON.stringify(zahl));
    return { fehler: f[0] || null, zahl };
}

// N3 DAS FREIBORD (B18): am See 1816/−6168 der Tag mit dem dicksten Eis des Jahres (`_eisDickeAt`), dort die Oberkante des Körpers
// (`_eisAt`) über dem Spiegel gegen die Dicke — Soll f/h 0,083 ± 20 % (Süßwasser, Archimedes); das Meer am Kern f/h 0,108 ± 20 %
// (EOS-80 1981); der Nerv feuert an f = 0. → { fehler, zahl }
function freibordUrteil(r, G) {
    const S = [1816, -6168];
    const st = r.state;
    const spiegel = r._koerperWasser(S[0], S[1], -Infinity);
    const tiefe = spiegel - r._voxelSurfaceY(S[0], S[1]);
    const alt = st.seasonPhase;
    let best = { h: 0, d: 0 };
    let oben = null;
    try {
        for (let d = 0; d < 365; d += 5) {
            st.seasonPhase = d / 365;
            const h = r._eisDickeAt(spiegel, tiefe);
            if (h > best.h) best = { h, d };
        }
        st.seasonPhase = best.d / 365;
        best.h = r._eisDickeAt(spiegel, tiefe);
        oben = r._eisAt(S[0], S[1]);
    } finally {
        st.seasonPhase = alt;
        r._eisLinien();
    }
    const stoff = r._wasserStoff();
    const wl = r._gelaende().waterLevel;
    const see = oben === null ? NaN : (oben - spiegel) / best.h;
    const meer = G.eisFreibord(r._gelaende(), wl, G.EIS.meerSchicht, stoff, 1);
    const nerv = [G.freibordHaelt(0, 1), G.freibordHaelt(0.1, 1)];
    const zahl = { tag: best.d, h: +best.h.toFixed(3), freibord: oben === null ? null : +(oben - spiegel).toFixed(4), seeFh: +see.toFixed(4), meerFh: +meer.toFixed(4) }; // prettier-ignore
    const f = [];
    if (oben === null) f.push("das Eis trägt am dicksten Tag nicht " + JSON.stringify(zahl));
    else if (!(Math.abs(see - 0.083) <= 0.2 * 0.083)) f.push(`der Körper steht ${zahl.freibord} m über dem Spiegel auf ${zahl.h} m Eis = ${zahl.seeFh} h (Soll 0,083 h ± 20 %, Archimedes)`); // prettier-ignore
    if (!(Math.abs(meer - 0.108) <= 0.2 * 0.108)) f.push(`das Meer trägt ${zahl.meerFh} h (Soll 0,108 h ± 20 %, EOS-80 1981)`);
    if (!nerv[0] || nerv[1]) f.push(`der Nerv freibordHaelt: f = 0 → ${nerv[0] || "still"} · f = 0,1 h → ${nerv[1] || "still"}`);
    return { fehler: f[0] || null, zahl };
}

// Das Urteil über einen Befund: Liste der Verstöße (leer = grün). Rein — im Selbsttest wie im Lauf. Jeder Verstoß nennt den
// Täter beim Namen (Klasse und Wort) und trägt die Zahlen seines Befunds (`rot`: der Name und das Stück des Befunds, das ihn trägt).
function urteil(b) {
    const v = [];
    const S = SCHWELLE;
    const rot = (name, o) => v.push(`${name}: ${JSON.stringify(o)}`);
    const fehl = (name, o) => o.fehler && v.push(`${name}: ${o.fehler}`); // der Befund trägt seinen Fehler beim Namen
    if (b.hashSin) rot("B6 HASH", b.hashSin); // das Wasser-Rauschen rechnet mit sin — auf echter GPU ungenau
    // F9 — die Pflanzen im gezeichneten Wasser (Nah-Streu ohne Ufer-Band, Nah-Wiese): je Gebiet ihre Zahl und das Wasser
    // über dem Fuß; LEER, wenn das Gebiet weniger Pflanzen trägt, als dort stehen (die Probe prüfte nichts)
    const florUrteil = (wo, fl, minStreu, minWiese) => {
        if (!fl || fl.fehler) return v.push(`F9: ${wo} ${fl ? fl.fehler : "die Pflanzen-Probe lief nicht"}`);
        const [st, wi] = [fl.streu || {}, fl.wiese || {}];
        if (!(st.pflanzen >= minStreu && wi.bueschel >= minWiese)) rot(`F9 LEER: ${wo}`, fl);
        if (st.imWasser > 0) rot(`F9 STREU: ${wo}`, st);
        if (wi.imWasser > 0) rot(`F9 WIESE: ${wo}`, wi);
    };
    // UNSICHTBAR · PHANTOM (F5 die Quell-Läufe, F8 der Bach): Körper-Wasser, das die Welt nicht zeichnet (`unsichtbarBreite`),
    // und gezeichnetes Wasser, in dem der Körper trocken steht (`phantomBreite`) — als Breite (Summe je Punkt)
    const quer = (F, wo, k) => {
        if (!(k.unsichtbarBreite <= 0)) rot(`${F} UNSICHTBAR: ${wo}`, k);
        if (!(k.phantomBreite <= 0)) rot(`${F} PHANTOM: ${wo}`, k);
    };
    if (b.fluss) {
        const f = b.fluss;
        if (!fehl("F", f)) {
            if (!(f.schritte > 1000)) rot("F LEER", f);
            if (!(f.anteilSteigend <= S.steigend)) rot("F1 BERGAUF", f);
            if (!(f.buckelP90M <= S.buckelP90)) rot("F2 BUCKEL", f);
            if (f.wasserfaelle !== f.wasserfallOrte) rot("F4 DOPPEL", f);
        }
    }
    if (b.quelle) {
        const q = b.quelle;
        // F5 KACHELN: die Probe misst genau ihre Kacheln (`QUELL_KACHELN`) — eine fehlende ist ein Schrumpfen, nie grün
        const gemessen = Array.isArray(q.kacheln) ? q.kacheln : [];
        const fehlen = QUELL_KACHELN.filter((k) => !gemessen.includes(k));
        const fremd = gemessen.filter((k) => !QUELL_KACHELN.includes(k));
        if (q.fehler) v.push(`F5: ${q.fehler}`);
        else if (fehlen.length || fremd.length || gemessen.length !== QUELL_KACHELN.length) rot("F5 KACHELN", { fehlen, fremd });
        else if (!(q.quellen >= 30)) rot("F5 LEER", q.quellen);
        else {
            // SPRUNG: breiter oder tiefer als die Hülle des Gesetzes (`huelle0` am Ursprung); BUCKEL: ein Zufluss im Kanal eines
            // breiteren Flusses hebt dessen Spiegel (er nahm den Spiegel seiner ungefrästen Ufer)
            if (q.spruenge > 0) rot("F5 SPRUNG", q);
            if (q.trocken > 0) rot("F5 TROCKEN", q); // `trocken` Quellen tragen auf ihren ersten 16 m kein Wasser
            if (!(q.buckel <= 0)) rot("F5 BUCKEL", q);
            quer("F5", "auf den Quell-Läufen", q);
        }
    }
    // F8 = der Bach der Mess-Wiese: das gezeichnete Wasser gegen den Körper
    if (b.bach) {
        const k = b.bach;
        if (k.fehler) v.push(`F8: ${k.fehler}`);
        else if (!(k.querschnitte >= 80 && k.koerperNass >= 80)) rot("F8 LEER", k);
        else quer("F8", "der Bach der Mess-Wiese", k);
        florUrteil("am Bach", k.flora, 100, 30);
    }
    if (b.see) {
        const k = b.see;
        if (k.fehler) v.push(`F10: ${k.fehler}`);
        else if (!(k.koerperM2 >= 1000)) rot("F10 LEER", k.koerperM2);
        else {
            // PHANTOM: die Welt zeichnet Wasser, in dem der Körper trocken steht; UNSICHTBAR: umgekehrt (je ein Beispiel)
            if (!(k.phantomM2 <= 0)) rot("F10 PHANTOM", k);
            if (!(k.unsichtbarM2 <= 0)) rot("F10 UNSICHTBAR", k);
        }
        florUrteil("im See-Fenster", k.flora, 300, 500);
    }
    if (b.bank) {
        const k = b.bank;
        if (k.fehler) v.push(`F7: ${k.fehler}`);
        else if (!(k.profile >= 20)) rot("F7 LEER", k.profile);
        else if (!(k.felsAnteil <= SCHWELLE.bankFels)) rot("F7 STEILWAND", k); // steiler als der Fels des Boden-Gesetzes
    }
    if (b.uferFarbe) {
        const u = b.uferFarbe;
        if (!fehl("U", u)) {
            if (!(u.schritte > 5000)) rot("U LEER", u.schritte);
            if (u.spruenge > 0) rot("U1 UFER-SPRUNG", u); // die Boden-Farbe springt quer zum Fluss (Luma-Stufe je 2 cm)
            const sf = u.schilf;
            if (!sf || sf.fehler) v.push(`U3: ${sf ? sf.fehler : "die Schilf-Probe lief nicht"}`);
            else if (!(sf.schritte > 5000)) rot("U3 LEER", sf.schritte);
            else if (sf.spruenge > 0) rot("U3 SCHILF-SPRUNG", sf); // das Ufer-Band der Nah-Streu springt (Gewicht-Stufe je 2 cm)
            const p = u.paritaet;
            if (!p || !(p.vertices > 1000)) rot("U2 LEER", p || null); // die Farb-Parität verglich keinen Ufer-Chunk
            else if (p.abweichend > 0) rot("U2 ZWEI FARBEN", p); // der Worker färbt Ufer-Vertices anders als der Main
        }
    }
    if (b.regen) {
        const g = b.regen;
        if (g.fehler) v.push(`B4: ${g.fehler}`);
        else if (!(g.schlieren >= S.schlieren)) rot("B4 REGEN", g);
        else if (!(Math.abs(g.neigung) >= S.neigung)) rot("B5 SENKRECHT", g); // quer zum Sturm fallen die Schlieren senkrecht
    }
    if (b.hoehle) {
        const hh = b.hoehle;
        if (!fehl("K10", hh)) {
            // trockene Höhlen unter und neben dem See: keine Probe trägt Körper-Wasser, Spieler, Kamera, Tier und Wagen trocken
            if (!(hh.proben >= 20)) rot("K10 LEER", hh.proben);
            else if (hh.nass > 0) rot("K10 HÖHLE", hh);
            const [sp, ka, ti] = [hh.spieler || {}, hh.kamera || {}, hh.tier || {}];
            if (!(sp.proben > 0 && ka.proben > 0 && ti.proben > 0)) rot("K10 LEER", hh);
            if (sp.schwimmFrames > 0) rot("K10 SPIELER", sp);
            if (ka.unterWasser > 0) rot("K10 KAMERA", ka);
            if (ti.schwimmt > 0) rot("K10 TIER", ti);
            // der Wagen (wasser-wahrheit): die Tiefe des Fahr-Schritts am Höhlen-Boden (`_fahrTiefe`)
            const wa = hh.wagen;
            if (!wa) rot("K10 WAGEN LEER", null); // keine Tiefe am Wagen (`_fahrTiefe`) im Stand
            else if (wa.nass > 0) rot("K10 WAGEN", wa);
        }
    }
    if (b.wagen) {
        const w = b.wagen;
        if (!fehl("K11", w)) {
            const [g, bo, rd, ba] = [w.wagen || {}, w.boot || {}, w.rand || {}, w.bugAb];
            if (g.fehler) v.push(`K11: ${g.fehler}`);
            else if (g.afloat) rot("K11 STRASSENWAGEN SCHWIMMT", g); // der GT treibt im See
            if (bo.fehler) v.push(`K11: ${bo.fehler}`);
            else if (!bo.afloat) rot("K11 BOOT SINKT", bo); // das Holz-Boot steht im See am Grund
            // im Rand-Streifen des Sees (1–7 m Wasser über Atlas-Land) treibt das Boot an jeder Probe
            if (!(rd.proben >= 5)) rot("W2 LEER", rd);
            else if (rd.treibt < rd.proben) rot("W2 RAND-STREIFEN", rd);
            if (!ba || ba.fehler) rot("K11 LEER", ba || null);
            else if (ba.afloat && !(Math.abs(ba.nickZielGrad) <= 1 && Math.abs(ba.wankZielGrad) <= 1)) rot("K11 BUG-AB", ba);
        }
    }
    if (b.leser) {
        const l = b.leser;
        if (!fehl("K12", l)) {
            // der Klang (`_nassAt`) hört Wasser, wie der Körper es trägt; das Sheet des Küsten-Aquifers trägt den Körper
            if (!(l.spalten >= 5000 && l.nass >= 500)) rot("K12 LEER", l);
            if (l.klang > 0) rot("K12 KLANG", l);
            const k = l.kueste || {};
            if (!(k.sichtbar >= 20)) rot("K12 LEER", k);
            else if (k.trocken > 0) rot("K12 KÜSTE", k);
        }
    }
    // K12 bei Ebbe: die Linse steht, der Spiegel ohne die Gezeit fällt (sonst sieht die Linse die Tide nicht)
    if (b.leserEbbe) {
        const e = b.leserEbbe;
        const ke = (e.echt && e.echt.kueste) || {};
        const km = (e.mutant && e.mutant.kueste) || {};
        if (!(ke.sichtbar >= 20)) rot("K12 EBBE LEER", ke);
        else if (ke.trocken > 0) rot("K12 EBBE KÜSTE", ke);
        if (!(km.trocken > 0)) rot("K12 SELBSTTEST: der Spiegel ohne Tide fällt nicht", km);
    }
    // K12 M — die Mutation der EINEN Wahrheit (Gelände K4): jeder Leser liest vorher trocken und folgt im Takt danach (am See
    // der Mess-Wiese, K4 ÜBERALL an Zufalls-Orten der Karte); die Kontrolle folgt nie (sonst trifft die Mutation den Kern nicht)
    const mutation = (m, wo) => {
        if (m.fehler) return v.push(`${wo}: ${m.fehler}`);
        if (!(m.punkte >= 50)) rot(`${wo} LEER`, m.punkte);
        for (const [k, l] of Object.entries(m.leser)) {
            const was = `${k.toUpperCase()}: ${l.wer}`;
            if (!(l.n >= m.punkte)) rot(`${wo} LEER: ${was}`, l);
            else if (k === "kontrolle") {
                if (l.nach > 0) rot(`${wo} BLIND: ${was}`, l);
            } else if (l.vor > 0 || l.nach < l.n) rot(`${wo} ${was} liest eine eigene Fläche`, l);
        }
        const [fv, fn] = [m.flora.vor || {}, m.flora.nach || {}];
        if (!(fv.wiese >= 20 && fv.streu >= 10)) rot(`${wo} LEER`, m.flora);
        for (const art of ["wiese", "streu"]) if (fn[art] > 0) rot(`${wo} ${art.toUpperCase()}`, m.flora);
    };
    if (b.mutation) mutation(b.mutation, "K12 M");
    const wo = (t) => `${t.ort.map(Math.round)}`;
    if (b.ueberall) {
        if (!(b.ueberall.length >= 5)) rot("K4 ÜBERALL LEER", b.ueberall.length);
        for (const m of b.ueberall) mutation(m, `K4 ÜBERALL ${wo(m)}`);
    }
    if (b.laeufe) {
        // jeder Lauf endet in See oder Meer, jede Senke ist nass, Sohle und Spiegel steigen stromab nie
        const l = b.laeufe;
        if (!(l.laeufe >= 100 && l.schritte > 10000)) rot("K4 LÄUFE LEER", l);
        if ((l.ende.see || 0) + (l.ende.meer || 0) !== l.laeufe) rot("K4 LÄUFE", l);
        if (l.nass !== l.senken) rot("K4 SENKE TROCKEN", l);
        if (l.steigt > 0) rot("K4 BERGAUF", l);
    }
    if (b.treibt) {
        if (!(b.treibt.length >= 4)) rot("K4 STRÖMUNG LEER", b.treibt.length);
        for (const t of b.treibt) {
            if (t.fehler) v.push(`K4 STRÖMUNG ${wo(t)}: ${t.fehler}`);
            // > 0,5 m in 90 Takten mit Strömung, ohne sie keine (sonst eine zweite Quelle)
            for (const k of t.fehler ? [] : ["schwimmer", "boot", "tier"]) {
                const d = t[k] || {};
                if (!(d.mit > 0.5)) v.push(`K4 STRÖMUNG ${wo(t)}: ${k} treibt ${d.mit}`);
                if (!(Math.abs(d.ohne) < 0.05)) v.push(`K4 STRÖMUNG ${wo(t)}: ${k} treibt ohne ${d.ohne}`);
            }
        }
    }
    if (b.ufer) {
        const u = b.ufer;
        if (u.fehler) v.push(`K8: ${u.fehler}`);
        else if (!(u.trocken > 20)) rot("K8 LEER", u.trocken);
        else if (u.geflutet > 0) rot("K8 UFER-FLUT", u); // trockene Ufer-Proben tragen Körper-Wasser
    }
    if (b.koerper) {
        const k = b.koerper;
        if (!fehl("K", k)) {
            // K1 nie geerdet unter der Brustkorb-Linie · K2 in Ruhe an ihr · K3 Kraulen hält das Gesetz · K4 das Eintauchen klingt ·
            // K6 jedes Tier an seiner Wasserlinie (auch ohne Gestalt-Baum) · K7 der Mitspieler lehnt sich · K5 die Kamera taucht
            const [h, l, c, e] = [k.hinein || {}, k.lage || {}, k.kraulen || {}, k.eintauchen || {}];
            if (!(h.schwimmFrames > 0)) rot("K LEER", h); // der Gang erreichte kein Wasser (die Probe prüfte nichts)
            if (h.tiefGeerdet > 0 || h.augenUnterGeerdet > 0) rot("K1 AM GRUND", h);
            if (!(Math.abs(l.fussUnterSpiegelP50 - l.sollFussUnterSpiegel) <= S.lageToleranz)) rot("K2 ZELL-DACH", l);
            if (l.augenUnter > 0) rot("K2 UNTERGEHEN", l);
            if (!(c.anteil >= S.kraulAnteil)) rot("K3 KRIECHEN", c);
            if (!e.landung || e.landung.material !== "wasser") rot("K4 STUMM", e);
            const tiere = Array.isArray(k.tier) ? k.tier : [];
            if (tiere.length < 8) rot("K6 LEER", tiere.length);
            for (const t of tiere)
                if (t.amGrund) rot("K6 AM GRUND", t);
                else if (!(Math.abs(t.sohleUnterSpiegel - t.wasserlinie) <= S.tierLinie)) rot("K6 LAGE", t);
            const bl = k.baumlos;
            if (!bl || !Number.isFinite(bl.sohleUnterSpiegel)) rot("K6 LEER", bl || null); // das Wesen ohne Gestalt-Baum lief nicht
            else if (!(Math.abs(bl.sohleUnterSpiegel - bl.soll) <= S.tierLinie)) rot("K6 BAUMLOS", bl);
            const { winter: w = {}, mutation: mu = {}, tier: et = [], uebergang: ue = {}, meer: me = {} } = k.eis || {};
            // E LEER: < 120 Schritte über dem See oder nicht 3 Tiere · E1: unter 0 °C schwimmt, fliegt oder sinkt der Gang (Füße
            // > 5 cm vom Spiegel) · E3: ein Tier schwimmt im Eis · E2: +10 °C bricht nicht ein
            if (!(w.seeFrames >= 120 && et.length === 3)) rot("E LEER", [w.seeFrames, et.length]);
            else if (!(w.temperatur < 0) || w.schwimmFrames || w.luft || !(w.maxM <= 0.05)) rot("E1 EINBRUCH", w);
            for (const t of et) if (t.schwimmt || !(Math.abs(t.sohleUnterSpiegel) <= 0.05)) rot("E3 TIER", t);
            if (!(mu.temperatur >= 0 && mu.schwimmFrames > 0)) rot("E2 BLIND", mu);
            if (!(ue.erster >= 0) || !(ue.traegt - ue.erster >= 2) || ue.wechsel !== 2 || Math.max(...ue.tagesgang)) rot("E4 KANTE", ue);
            if (!(me.kalt > 0) || me.traegt || !(me.tiefst > me.gefrier)) rot("E5 MEER", me);
            // E6: das Eis trägt am Ufer, wo der Grund über dem Spiegel liegt (keine Säule friert) — der Täter `_eisAt`
            const uf = (k.eis || {}).ufer || {};
            if (!(uf.proben > 0) || uf.traegt) rot("E6 OHNE SÄULE (_eisAt)", uf);
        }
    }
    // E7 DAS EIS TRÄGT AM SPIEGEL (same.physik.feuer#1, `__wasserEis`): je Gewässer der Fuß des Spielers und der Grund jedes
    // anderen Körpers ±5 cm am Spiegel des Eises, das Eis nie über einem Grund, der über dem Spiegel liegt; LEER unter 3
    // Gewässern mit Eis. Der Täter beim Namen: der Ort und |Fuß − Spiegel| in cm.
    if (b.eis) {
        const orte = b.eis.orte || [];
        const mitEis = orte.filter((o) => !o.fehler);
        if (mitEis.length < 3) rot("E7 LEER", orte.map((o) => o.name + (o.fehler ? ": " + o.fehler : "")));
        for (const o of mitEis)
            if (!(o.fussCm <= 5 && o.koerperCm <= 5 && o.grundCm < 0))
                rot(`E7 EIS NEBEN DEM SPIEGEL (_eisAt): ${o.name} Fuß ${o.fussCm} cm · Körper ${o.koerperCm} cm · Grund ${o.grundCm} cm`, o.eis);
    }
    if (b.koerper) {
        const k = b.koerper;
        if (!k.fehler) {
            // stoffe.K3-2: der Schnee schmilzt über 0 °C und die Grenze liest ihn; die Lava erstarrt, am Wasser schneller
            const sm = k.schmelze || {};
            if (!(sm.pegel > 0.01 && sm.schmilzt > 0) || sm.gegen || !(sm.halt <= 0.001)) rot("S1 EINGEFROREN", sm);
            if (!(sm.versatz >= 20 && sm.weiss >= 0.3 && sm.neuBau > 0)) rot("S2 GRENZE", sm);
            const [la, ls] = (k.erstarrung || []).map((o) => [o.ab, o.frei, o.reihe[0], o.reihe[o.reihe.length - 1]]);
            if (!la || !(la[2].glut >= 0.95 && la[2].stoff === "glut" && la[2].licht && !la[2].dampf && la[0] > 0) || la[3].stoff !== "stein" || la[3].licht || la[3].glut > la[1] + 0.01)
                rot("L1 ERSTARRT NIE", la);
            else if (!(ls[2].dampf && ls[0] >= 0 && ls[0] < la[0])) rot("L2 WASSER", ls);
            // P die Schmelze speist See und Fluss, der Körper liest das gezeichnete Wasser · H der Stahl glüht in der Esse
            const { pegel: p = {}, gluehen: g = {} } = k;
            if (!(p.hub >= 0.1 && p.wochen > 0 && p.fluss > 0) || p.gegen > 1) rot("P1 STARR", p);
            else if (!(p.flut[0] >= p.hub - 0.03 && p.flut[2] === p.flut[0] && p.ruhe[0] <= 0.03 && p.flut[1] > p.ruhe[1])) rot("P2 BLIND", p);
            // ohne Jahres-Welle hält das Feld den Spiegel gegen den Lauf mit stehendem Jahr bis auf EINE Stufe des Hubs (gelaende-core
            // `PEGEL.stufe` 0,01 m: der Lauf des Regens geht im Tag des Kalenders, zeit-ein-kalender, und kippt an der Stufe)
            if (!(p.post > 0 && p.neuBau > 0) || p.halt > 0.01 + 1e-9) rot("P3 TAKT", p);
            const rg = p.regen || {}; // wetter.K3: 20 min Sturm heben Bach und gezeichneten See ≥ 0,2 m, das gehaltene Regen-Feld nichts
            if (!(rg.hub >= 0.2 && rg.koerper >= rg.hub - 0.03 && rg.post > 0 && rg.fest <= 0.001)) rot("P4 REGEN", rg);
            // P5 die Knoten des Regens: der Weg von main, die Rampe an ihrem Knoten; der Zug ohne Wechsel legt keinen, der Lauf
            // des Pegels bleibt byte-gleich
            const kn = p.knoten || {};
            if (!(kn.weg && kn.weg === kn.main && kn.lauf && kn.zug === 6 && kn.zugLauf)) rot("P5 KNOTEN", kn);
            const [f, kt] = [g.feuer || {}, g.kalt || {}];
            if (!(f.wechsel > 0 && f.glut >= 0.5 && f.kelvin > 798 && f.esse)) rot("H1 KALT", g);
            else if (kt.glut || kt.kelvin || !(kt.wechsel > 0 && kt.T - kt.luft < 50) || !(g.feld >= 5)) rot("H2 GLUT", g);
            if (!k.peer || !(Math.abs(k.peer.lehne) > 0.05)) rot("K7 MITSPIELER", k.peer || null);
            // K5 die Kamera 3 m unter dem Spiegel des Sees, im Bach und im Meer sieht Unterwasser, 10 m darüber die Luft; TRÜBUNG
            // (w13-bach-klar, unter-wasser): unter Wasser liest das Medium der Welt das Gewässer, das die Hydrosphäre dem Ort gibt
            // (gelaende-core `gewaesserAm`) — der See ein See, der Bach ein Bach, das Meer ein Meer (Welt und Kern), je die Sicht
            // des Gesetzes (`gewaesserOptik`, ± 1 %), der Bach klar (die Literatur unabhängig vom Gesetz); EIN KÖRPER: zwei Typen
            // mit derselben Strahl-Schwächung c sind ein Wasser (bis unter-wasser zeichnete der Körper des Sees das Meer)
            const typen = ["see", "bach", "meer"];
            const M = k.medium || {};
            if (!typen.every((t) => M[t] && M[t].unter) || !M.oben || M.oben.unter !== false) rot("K5 MEDIUM", k.medium || null);
            else if (typen.some((t) => M[t].art !== t || M[t].kern !== t || !(Math.abs(M[t].sichtM / M[t].soll - 1) <= 0.01)) || !(M.bach.sichtM >= S.bachSicht))
                rot("K5 TRÜBUNG", k.medium);
            // K5 JAHR (plankton-gesetz): das Chlorophyll des Mediums ist das des Kerns am selben Ort und Monat (± die 2-%-Stufe
            // des Lesers), der Bach trägt keins — ein Wirt, der das Plankton nicht liest oder es einfriert, fällt beim Namen
            else if (typen.some((t) => (M[t].chlKern == null ? M[t].chl != null : !(Math.abs(Math.log(M[t].chl / M[t].chlKern)) <= 0.015))))
                rot("K5 JAHR", typen.map((t) => [t, M[t].chl, M[t].chlKern]));
            else if (new Set(typen.map((t) => JSON.stringify(M[t].c))).size < typen.length || typen.some((t) => !Array.isArray(M[t].c)))
                rot("K5 EIN KÖRPER", typen.map((t) => [t, M[t].c]));
        }
    }
    // K9 DAS LICHT AM WASSER: mit dem echten Renderer (der Himmel der EINEN Atmosphäre lebt auf der GPU, D3) — im Bild-Lauf:
    // unter Wasser ist die Mitternacht dunkler als die Luft darüber, der Mittag heller als die Nacht, der Tauchgang färbt die
    // Himmels-Umgebung nicht (linear, D3: die Equirekt-Tafel der EINEN Atmosphäre folgt der Augen-Höhe in 10-m-Stufen; 1 % des
    // hellsten Kanals)
    if (b.bild) {
        const li = b.licht;
        if (!li || !li.himmelVor || !li.himmelGetaucht)
            rot("K9 LEER", li || null); // die Licht-Probe lief nicht, oder Luft oder Himmels-Umgebung fehlt
        else {
            if (!(li.nachtUnten < li.nachtOben)) rot("K9 NACHT", li);
            if (!(li.mittagUnten > li.nachtUnten * 2)) rot("K9 LITERAL", li);
            const dh = Math.max(...li.himmelVor.map((x, i) => Math.abs(x - li.himmelGetaucht[i])));
            if (dh > 0.01 * Math.max(...li.himmelVor)) rot("K9 HIMMEL", li);
        }
    }
    // B DAS WASSER-MATERIAL: kein Zebra mit der Wasser-Uhr (Stromschnelle 3600 s gegen 60 s, der ruhige Fluss), der Sturm bewegt
    // es, der ruhige Fluss schäumt nicht ohne Gesetz-Grund; B1 LEER: das Bild ohne Schaum nimmt der Stromschnelle ihren Schaum
    // (das Wildwasser schäumt nach dem Gesetz) — sonst sähe B1 keinen
    if (b.bild) {
        const g = b.bild;
        if (!fehl("B", g)) {
            const [a, z] = [g.uhr60 || {}, g.uhr3600 || {}];
            if (!(a.ruhig && a.ruhig.pixel > 1000 && a.schnelle && a.schnelle.pixel > 1000))
                rot("B LEER", null); // der Fluss-Bogen deckt keine Pixel (die Probe prüfte nichts)
            else {
                if (!(g.kantenVerhaeltnis <= S.kantenVerhaeltnis) || !(z.ruhig.kantenDichte <= S.kantenRuhig)) rot("B2 ZEBRA", g);
                if (!(g.sturmVerhaeltnis >= S.sturm)) rot("B3 STURM", g);
                // die Mutante „Wind ohne Wirkung" (derselbe Sturm-Frame, der Stoff liest den Wind nicht) fällt unter dieselbe Schwelle
                if (!(g.sturmWindlos < S.sturm)) rot("B3 SELBSTTEST: der Stoff ohne Wind fällt nicht", g.sturmWindlos);
                if (!(a.ruhig.hellAnteil <= S.hellRuhig)) rot("B1 SCHAUM", a.ruhig);
                if (!(a.schnelle.hellAnteil >= S.schaumSchnelle)) rot("B1 LEER", a.schnelle);
            }
            // B8 DIE WEISSKAPPE: die See von oben in der Flaute ohne Kamm, bei Wind 0,8 mit dem Anteil des Gesetzes
            const k = g.kamm;
            if (!(k && k.ruhig && k.sturm && k.ruhig.pixel > 1000)) rot("B8 LEER", k || null);
            else {
                if (!(k.ruhig.hellAnteil <= S.kammRuhig)) rot("B8 FLAUTE", k.ruhig);
                if (!(k.sturm.hellAnteil >= S.kammSturm[0] && k.sturm.hellAnteil <= S.kammSturm[1])) rot("B8 STURM", k.sturm);
            }
            // B9 DIE SONNEN-SICHT: der Glanz der Sonne im Zenit fällt hinter dem Grat des Gesetzes (`_sonnenSicht` am Ort des Wassers)
            const so = g.sonne;
            if (!(so && so.frei >= S.sonneFrei)) rot("B9 LEER", so || null);
            else if (!(so.grat <= S.sonneGrat * so.frei)) rot("B9 SCHATTEN", so);
            // B10 DER SPIEGEL OHNE FELD (seegang#1): der Pass erkennt die See im Bild, nie nur im Feld — sonst liest die Bucht den Himmel
            const sp = g.spiegel;
            if (!(sp && sp.texel > 0)) rot("B10 LEER", sp || null);
            else if (!(sp.deckt >= S.spiegelDeckt)) rot("B10 OHNE FELD", sp);
            // B16 DAS WASSER UNTER DEM HIMMEL (leben.wasser.bild#1): am Ufer bei Tag ist das Wasser im Bild dunkler als der Himmel
            // über ihm — Fresnel wirft nur einen Teil des Himmels zurück, der Rest ist die Körper-Farbe; heller ist der weiße Spiegel
            // — je Lage (`bei`: das Holz der Seite und die Jahreszeit); 10eafeca an der GTX 1060: kienspan Sommer 81 < 105 grün, das
            // Bild des Spiels (Holz des Geräts, Frühling) trug den Wasser-Satz mit Luma 212
            // — über tragendem Eis (`eis.tragend`, das Gesetz am Ort) zeigt das Bild kein Wasser: die Lage urteilt B16 nicht, sie
            // steht in der Zeile; offenes Wasser muss mindestens eine Lage tragen
            const lagen = Array.isArray(g.himmel) ? g.himmel : [];
            const offen = lagen.filter((hi) => !(hi && hi.eis && hi.eis.tragend));
            if (!offen.length) rot("B16 LEER", g.himmel || null);
            for (const hi of offen)
                if (!(hi && hi.wasserPx >= S.himmelPx && hi.himmelPx >= S.himmelPx)) rot("B16 LEER", hi || null);
                else if (!(hi.wasser.luma < hi.himmel.luma)) rot(`B16 WASSER HELLER ALS HIMMEL (${hi.bei})`, hi);
            // — über tragendem Eis trägt das Eis den Schnee, den das Gesetz am Spiegel hält (`eis.schnee`); hält es keinen, steht das
            // Eis dunkler als sein Neuschnee (`neuschnee`, derselbe Schuss mit dem Schnee auf jedem Eis). fa543eef an der GTX 1060:
            // das Ufer im Frühling, die Grenze 33,6 m über dem Meer, das Eis Luma 199,7 — der Neuschnee der Palette auf grünem Land
            for (const hi of lagen.filter((x) => x && x.eis && x.eis.tragend))
                if (!(Number.isFinite(hi.eis.schnee) && hi.wasser && hi.neuschnee && hi.wasserPx >= S.himmelPx))
                    rot("B16 EIS LEER", hi);
                else if (hi.eis.schnee < S.eisSchnee && !(hi.wasser.luma < S.eisBlank * hi.neuschnee.luma))
                    rot(`B16 EIS TRÄGT DEN NEUSCHNEE (${hi.bei})`, hi);
            // B7 DAS TSL-LECK (scripts/lib/shader-kosten.cjs `tslLecks`): das Wasser-Programm liest keine Variable, die nur
            // ein Zweig rechnet; BLIND: kein Programm des Bogens gelesen
            if (!(g.fragmente > 0)) rot("B7 BLIND", g.fragmente);
            else if (g.lecks.length) rot("B7 TSL-LECK", g.lecks);
        }
    }
    // G — DER GRABEN AM FLUSS (F3): EINE Fläche (G1), nie > 10 cm über dem Spiegel (G2), in Ruhe auf ihm (G3), die Ruhe binnen
    // Sheet-Bauten (G4), die Wiese daneben fällt nie (G5)
    for (const g of b.graben ? b.graben.graeben || [b.graben] : []) {
        const wo = `der Graben ${g.abstand} m jenseits der Krone (${g.ort})`;
        if (g.fehler || !(g.nass > g.vor) || !(g.bueschel[1] > 0))
            v.push(g.fehler ? `G: ${g.fehler}` : `G LEER: ${wo}`); // er zeichnet kein neues Wasser oder trägt keine Wiese daneben
        if (!g.fehler) {
            if (g.doppelt > 0) rot(`G1 ZWEI FLÄCHEN: ${wo}`, g); // an `doppelt` Punkten zwei Wasser-Flächen übereinander
            if (g.ueber > 0) rot(`G2 ÜBER DEM SPIEGEL: ${wo}`, g); // `ueber` Punkte > 10 cm über dem Spiegel (bis `ueberM`)
            if (g.abseits > 0) rot(`G3 ZWEITE FLÄCHE: ${wo}`, g);
            if (!(g.ruhe >= 0 && g.sheets <= SCHWELLE.grabenBauten)) rot(`G4 UNRUHE: ${wo}`, g);
            if (g.wieseFaelle > 0 || g.bueschel[0] !== g.bueschel[1]) rot(`G5 FLACKERN: ${wo}`, g);
        }
    }
    // G6 · G7 · G8 — DER DAMM (gelaende.K2 (b), (d)): der Stausee steht auf der Überlaufhöhe (±0,1 m) über dem Fluss von
    // vorher, stromab fließt der Fluss auf seinem Spiegel; am Fern-Ring trägt jeder Punkt unter den Säulen den Edit nach der
    // Antwort des Fern-Fadens und am neuen Anker die Krone
    const d = b.damm;
    if (d && (d.fehler || !(d.saeulen >= 3))) v.push(`G6: ${d.fehler || d.saeulen + " Säulen"}`);
    for (const u of d && !d.fehler ? d.stromauf : [])
        if (!(Math.abs(u.wasser - u.ueberlauf) <= 0.1 && u.ueberlauf > u.fluss + 0.1)) rot("G6 KEIN STAU", u);
    for (const u of d && !d.fehler ? d.stromab : []) if (!(Math.abs(u.wasser - u.fluss) <= 0.1)) rot("G7 KEIN ABFLUSS", u);
    // ein Feld der Ferne, das der Befund nicht trägt, heißt beim Namen (z43 an der Radeon: „Ring undefined/undefined“)
    const f = b.ferne && b.ferne.ring;
    const fehlt = f ? ["punkte", "anders", "hubM", "faden"].filter((k) => !Number.isFinite(f[k])) : [];
    if (b.ferne && !f) rot("G8 FERNE", b.ferne); // der Befund trägt keinen Ring
    else if (fehlt.length) v.push(`G8 FERNE: das Feld ${fehlt.map((k) => "ferne.ring." + k).join(", ")} fehlt`);
    else if (b.ferne && !(f.punkte >= 3 && f.anders === f.punkte && f.hubM >= 1 && f.faden === f.punkte))
        rot("G8 FERNE", f);
    // G9 — DER HALTER DER HYDRO-KACHELN (wasser-halter): solange ein Wartender fragt, fällt keine Kachel seines Kastens, keine
    // wird zweimal bestellt, keine Frage nach dem Strom findet eine Lücke
    const h = b.halter;
    if (h && (h.fehler || !(h.kasten >= 1))) v.push(`G9: ${h.fehler || "der Kasten trägt keine Kachel"}`);
    else if (h && h.geworfen > 0) rot("G9 GEWORFEN", h);
    else if (h && h.bestelltMax > 1) rot("G9 NEU BESTELLT", h);
    else if (h && h.luecken > 0) rot("G9 LÜCKE", h);
    return v;
}

// DAS WASSER-GESETZ AUS DEM KERN: foundry-core im Scope eines Fadens (`fadenScope`, derselbe Weg wie jede Kern-Linse)
const wasserGesetzQuelle = () => require("./lib/welt-boot.cjs").fadenScope(["foundry-core.js"]).__terrainCore.WASSER_GESETZ;
// DIE KURVE DER WEISSKAPPE gegen die Dünung (B8 KURVE): die normierte Höhe h = Σ (Wert − ½)·d_i / (½·Σ d) aus drei Oktaven
// Wertrauschen (gleichverteilte Gitterwerte, Smoothstep-Interpolation, je Oktave ihr Gitter — dasselbe Rauschen wie `oceanSwell`
// bei ihren Frequenzen `welle.frequenz` — die Oktaven teilen nie ein Gitter: teilten sie es, trügen sie dieselben Interpolations-
// Gewichte, und die Verteilung der Summe wäre eine andere), 200 000 Proben aus fester Saat; je W der Anteil über q(W) gegen W.
// → die Abweichungen beim Namen
function kammKurve(duenung, f, quantil) {
    let z = 0x9e3779b9;
    const zufall = () => ((z = (Math.imul(z ^ (z >>> 15), 0x2c1b3c6d) + 0x6d2b79f5) >>> 0), z / 4294967296);
    const gitter = new Map();
    const wert = (i, j, o) => {
        const k = (i * 7919 + j) * 4 + o;
        if (!gitter.has(k)) gitter.set(k, zufall());
        return gitter.get(k);
    };
    const rausch = (x, y, o) => {
        const [i, j] = [Math.floor(x), Math.floor(y)];
        const [u, v] = [x - i, y - j].map((f) => f * f * (3 - 2 * f));
        const a = wert(i, j, o) * (1 - u) + wert(i + 1, j, o) * u;
        return a * (1 - v) + (wert(i, j + 1, o) * (1 - u) + wert(i + 1, j + 1, o) * u) * v;
    };
    const S = 0.5 * duenung.reduce((a, b) => a + b, 0);
    const h = new Float64Array(200000);
    for (let n = 0; n < h.length; n++) {
        const [x, y] = [zufall() * 3000, zufall() * 3000];
        h[n] = duenung.reduce((s, d, o) => s + (rausch(x * f[o], y * f[o], o) - 0.5) * d, 0) / S;
    }
    const aus = [];
    for (const W of [0.001, 0.01, 0.03, 0.1, 0.3]) {
        const s = Math.sqrt(-Math.log(W));
        const q = quantil[0] + quantil[1] * s + quantil[2] * s * s;
        let ueber = 0;
        for (const x of h) if (x > q) ueber++;
        const anteil = ueber / h.length;
        if (!(Math.abs(anteil - W) / W <= SCHWELLE.kammKurve)) aus.push(`W ${W}: über q ${q.toFixed(3)} liegen ${(anteil * 100).toFixed(2)} %`);
    }
    return aus;
}

// B11 DIE STREICHLÄNGE (planet.wasser.seegang, ohne Browser): der Seegang aus dem Wind ist fetch-begrenzt — das Band Sverdrup–
// Munk–Bretschneider (SPM 1984): Hs = min(1,6·10⁻³·U·√(F/g), 0,243·U²/g), das Gesetz vehicle-core `bootWelle`. Der Kern
// (`streichLaenge`) misst am gestellten Ufer: die offene See trägt fRef, der runde See von 435 m Halbmesser in seiner Mitte 435 m
// (± 10 %); der Anteil des Stoffs k = min(f, U/U_voll)/min(1, U/U_voll) trifft bootWelle(F, U)/bootWelle(fRef, U) (± 0,5 %) bei 3, 10 und 17 m/s; die
// offene See behält k = 1. Am Stamm: der Seegang des Wasser-Stoffs trägt die Streichlänge (`seegangF`: die Dünung × f, die See des
// Winds × k; `.mul(seegangF)`), beide Blatt-Zwillinge lesen den Kern
// (`seegangStreich`). `quelle` (ein Wandel des Stamms) ist die Mutante „Fetch ohne Wirkung". → die Abweichungen beim Namen
function streichUrteil(quelle) {
    const G = require("./lib/welt-boot.cjs").fadenScope(["gelaende-core.js"]).__gelaendeCore;
    const S = G.STREICH;
    const v = [];
    const offen = G.streichLaenge({}, 0, 0, () => false);
    if (!(offen >= S.fRef * 0.999)) v.push(`die offene See trägt F ${offen.toFixed(0)} m statt ${S.fRef}`);
    const see = G.streichLaenge({}, 0, 0, (x, z) => Math.hypot(x, z) > 435);
    if (!(Math.abs(see - 435) / 435 <= 0.1)) v.push(`der See von 435 m Halbmesser trägt F ${see.toFixed(0)} m`);
    // das Band ist EIN Gesetz: vehicle-core `bootWelle` (das Boot am Anleger liest dieselbe Welle)
    const V = require("./lib/welt-boot.cjs").fadenScope(["vehicle-core.js"]).__vehicleCore,
        hs = V.bootWelle;
    for (const U of [3, 10, 17]) {
        const f = Math.sqrt(Math.min(see, S.fRef) / S.fRef),
            s = U / G.streichUvoll(V.FAHR.G);
        const k = Math.min(f, s) / Math.min(1, s),
            band = hs(see, U) / hs(S.fRef, U);
        if (!(Math.abs(k - band) / band <= 0.005)) v.push(`U ${U} m/s: k ${k.toFixed(4)} gegen das Band ${band.toFixed(4)} (bootWelle)`);
        const fo = Math.sqrt(Math.min(offen, S.fRef) / S.fRef);
        if (!(Math.abs(Math.min(fo, s) / Math.min(1, s) - 1) < 1e-3)) v.push(`U ${U} m/s: die offene See verliert ihre Dünung (k ${(Math.min(fo, s) / Math.min(1, s)).toFixed(4)})`);
    }
    if (
        stammLib.fehlt("_ensureHydroSurfaceMaterial", /oceanSwell\(xz\)[^;]*\.mul\(seegangF\)/, quelle) ||
        stammLib.fehlt("_ensureHydroSurfaceMaterial", /const seegangF = [^;]*mul\(aStreichV\)[^;]*mul\(streichK\)/, quelle)
    )
        v.push("Fetch ohne Wirkung: der Seegang des Wasser-Stoffs trägt die Streichlänge nicht (`oceanSwell(xz)… .mul(seegangF)`)");
    if (stammLib.fehlt("_computeWaterSheetData", /seegangStreich\(/)) v.push("das Blatt des Mains liest die Streichlänge nicht");
    if (stammLib.fehlt(null, /seegangStreich\(state,/, { datei: "voxel-worker.js" })) v.push("das Blatt des Fadens liest die Streichlänge nicht");
    return { v, see, k10: Math.sqrt(see / S.fRef) };
}

// B12 DAS PLANKTON (karte2.leben.wasser.netz#2, rhythmen#2, ohne Browser): das EINE Gesetz des Kerns (gelaende-core
// `planktonJahr`) blüht im Frühjahr — der Monat des Chlorophyll-Maximums der offenen Säule (3 682 m) bei 50,5° S und 50° N liegt
// ±1 Monat am Monat der Ozeanfarben-Zeitreihe (Dandonneau et al. 2004, SeaWiFS: 50° S Dezember = 2,76, 50° N Mai = 1,81 Monate
// nach dem lokalen Frühlings-Äquinoktium), das Jahr hebt das Chlorophyll mindestens auf das Doppelte; die Streuschicht
// (`streuSchicht`) hebt sich von Mittag zu Mitternacht um ≥ 200 m (Aksnes 2017: Tagestiefe 200–1 000 m); die Optik
// (`gewaesserOptik` mit `chl`) trübt den See mit dem Plankton und hält am Band (chl = chlRef) ihre Bytes; der Wirt liest das
// Gesetz (`_wasserMedium` → `planktonTyp`) und der Wasser-Stoff folgt ihm (`_dayNightApplyLuft` → `_wasserTypTakt`).
// `quelle` (ein Wandel des Stamms) die Mutante „der Wirt ohne Plankton“, `kern` (ein Wandel des Kerns) die Mutante „ein Jahr
// ohne Jahreszeit“. → die Abweichungen beim Namen
// DER KÖRPER DER ERDE (planet-core `PLANET_ERDE`, E5): Schwere und Schiefe liest die Wache beim Planeten — bis einheit5 hielt sie
// g 9,80665 und die Schiefe 0,4091 selbst (die Norm-Schwere neben der Schwere des Planeten 9,81)
let _erde = null;
const ERDE = () => (_erde ||= require("./lib/welt-boot.cjs").fadenScope(["planet-core.js"]).__planetCore.PLANET_ERDE);
function planktonUrteil(quelle, kern) {
    const G0 = require("./lib/welt-boot.cjs").fadenScope(["gelaende-core.js", "schmiede-core.js"]);
    const G = kern ? kern(G0.__gelaendeCore) : G0.__gelaendeCore;
    const v = [];
    if (typeof G.planktonJahr !== "function") return { v: ["gelaende-core trägt kein Plankton-Gesetz (planktonJahr fehlt) — die Trübe ist eine Konstante des Typs"] };
    const RAD = Math.PI / 180;
    const g = ERDE().g;
    const aus = {};
    for (const [b, ref] of [[-50.5, 2.76], [50, 1.81]]) {
        const J = G.planktonJahr(b * RAD, ERDE().neigungRad, 3682, 0, g);
        let i = 0;
        let j = 0;
        J.chl.forEach((x, k) => ((i = x > J.chl[i] ? k : i), (j = x < J.chl[j] ? k : j)));
        const monat = ((i + 0.5) / J.chl.length) * 12;
        const abw = Math.abs(((((monat - ref + 6) % 12) + 12) % 12) - 6);
        aus[b] = { monat: Math.round(monat * 100) / 100, hub: Math.round((J.chl[i] / Math.max(J.chl[j], 1e-9)) * 10) / 10 };
        if (!(J.chl[i] >= 2 * J.chl[j])) v.push(`keine Blüte bei ${b}°: das Chlorophyll des Jahrs ${J.chl[j].toFixed(3)} … ${J.chl[i].toFixed(3)} mg/m³`);
        else if (!(abw <= 1)) v.push(`die Blüte bei ${b}° im Monat ${monat.toFixed(2)} gegen ${ref} der Ozeanfarben (±1)`);
    }
    // die Schwere ist ein Wert der Welt (die DSL `gravity` setzt 0 … 30, die Fahr-Linse fährt g = 0): das Gesetz antwortet bei
    // g = 0 (kein Auftrieb, die Schicht steht), nur eine fehlende Schwere wirft (plankton-gesetz Kopf 1: der Wurf im Spiel-Takt)
    try {
        const J0 = G.planktonJahr(-50.5 * RAD, ERDE().neigungRad, 3682, 0, 0);
        if (!Number.isFinite(J0.mittel)) v.push(`das Gesetz ohne Antwort bei g = 0 (mittel ${J0.mittel})`);
    } catch (e) {
        v.push(`das Gesetz wirft in einer Welt ohne Schwere (g = 0): ${String(e.message || e).slice(0, 90)}`);
    }
    const tag = G.streuSchicht(-50.5 * RAD, ERDE().neigungRad, 0, 0.5, 3682, 0, g).tiefeM;
    const nacht = G.streuSchicht(-50.5 * RAD, ERDE().neigungRad, 0, 0, 3682, 0, g).tiefeM;
    aus.hubM = Math.round(tag - nacht);
    if (!(tag - nacht >= 200)) v.push(`die Streuschicht hebt sich nur ${(tag - nacht).toFixed(0)} m (Mittag ${tag.toFixed(0)}, Mitternacht ${nacht.toFixed(0)} m; Soll ≥ 200)`);
    const SG = G0.__schmiedeCore.STOFF_GESETZ;
    const optik = (chl) => G.gewaesserOptik("see", (salz) => SG.medium("wasser", salz), SG.KANAL.map((l) => l * 1e9), 1, 0.008, chl);
    const ref = G.planktonRef("see");
    if (JSON.stringify(optik(ref)) !== JSON.stringify(optik())) v.push("die Optik verlässt am Band (chl = chlRef) ihre Bytes");
    if (!(optik(4 * ref).c[1] > optik(ref).c[1] * 1.2)) v.push(`das Plankton trübt den See nicht: c(550) ${optik(ref).c[1].toFixed(3)} → ${optik(4 * ref).c[1].toFixed(3)} 1/m bei 4 × chlRef`);
    // DAS MEER IST CASE 1 (meer-klar): seine Sicht folgt seinem Chlorophyll — die Secchi-Tiefe des Gesetzes Γ/(c + K_d) bei 550 nm
    // (Γ 5,5) liegt an Chl 0,3 … 10 mg/m³ binnen ±25 % am gedruckten Band (Morel et al. 2007, Gl. 17; gemessen 0,92 … 1,08 — im
    // klaren Ende weicht der EINE 550-nm-Kanal von der photopischen Faltung ab: 0,79 bei 0,1, 0,61 bei 0,03, OFFEN), und die Trophie des Meers ist der offene Ozean
    // des Gesetzes (`planktonAnker` = Jahresmittel der Säule 3 682 m), nie ein Band
    const A = G.GEWAESSER_OPTIK.arten.meer;
    const meer = (chl) => G.gewaesserOptik("meer", (salz) => SG.medium("wasser", salz), SG.KANAL.map((l) => l * 1e9), 1, 0.008, chl);
    aus.meer = [0.3, 1, 3, 10].map((chl) => {
        const o = meer(chl);
        const sd = A.gamma / (o.c[1] + o.kd[1]);
        const soll = G.secchiFall1("meer", chl);
        if (!(soll > 0 && Math.abs(Math.log(sd / soll)) <= Math.log(1.25)))
            v.push(`das Meer ist kein Case 1: bei Chl ${chl} sieht es ${sd.toFixed(1)} m gegen ${soll && soll.toFixed(1)} m (Morel 2007, ±25 %)`);
        return [chl, Math.round((sd / soll) * 1000) / 1000];
    });
    const offen = G.planktonJahr(-50.5 * RAD, ERDE().neigungRad, 3682, 0, g).mittel;
    const anker = G.planktonAnker("meer", -50.5 * RAD, ERDE().neigungRad, g);
    if (!(Math.abs(anker / offen - 1) < 1e-9)) v.push(`die Trophie des Meers ist ${anker} mg/m³, nicht der offene Ozean des Gesetzes ${offen.toFixed(3)}`);
    if (stammLib.fehlt("_wasserMedium", /\.planktonTyp\(/, quelle)) v.push("der Wirt ohne Plankton: `_wasserMedium` liest `planktonTyp` nicht");
    if (stammLib.fehlt("_dayNightApplyLuft", /this\._wasserTypTakt\(\)/, quelle)) v.push("der Wasser-Stoff folgt dem Plankton nicht (`_dayNightApplyLuft` ruft `_wasserTypTakt` nicht)");
    return { v, aus };
}

// DER PLANET-FADEN IM FADEN (vm, wie diag-phyto-tree die Kasse): `planktonAmOrt` aus voxel-worker.js mit denselben Kernen —
// der EINE Leser seiner Quelle für B13 und B15; `quelle` wandelt den Text (die Mutante des Fadens), `kern` den tetrapoda-Kern.
// → der Scope mit `planktonAmOrt`, oder null ohne die Funktion
function planktonFaden(quelle, kern) {
    const WB = require("./lib/welt-boot.cjs");
    const vw = (quelle || ((x) => x))(WB.ausDatei("voxel-worker.js"));
    const i = vw.indexOf("function planktonAmOrt(");
    if (i < 0) return null;
    const sb = WB.fadenScope(["gelaende-core.js", "tetrapoda-core.js"]);
    sb.G = sb.__gelaendeCore;
    sb.importScripts = () => {};
    if (kern) sb.__tetrapodaCore = kern(sb.__tetrapodaCore);
    require("vm").runInContext(vw.slice(i, vw.indexOf("\n}\n", i) + 2), sb, { filename: "voxel-worker.planktonAmOrt.js" });
    return sb;
}

// B13 DAS NETZ (karte2.leben.wasser.netz#3, ohne Browser): der Fisch folgt der Primärproduktion — gelaende-core `planktonJahr`
// trägt die Produktion der Säule (`pp`, gC m⁻² a⁻¹), tetrapoda `fischNetz` führt sie über die Stufen der Provinz (Ryther 1969:
// 50 · 100 · 300 gC → 5 · 3 · 1,5 Stufen zu 10 · 15 · 20 %) zum Schwarm und zum Räuber; über 72 Säulen (8 Breiten × 3 Tiefen ×
// 3 Auftriebe) korreliert log Schwarm mit log Produktion zu r ≥ 0,6 (Chassot et al. 2010), der Auftrieb trägt ≥ 100 × den Fisch
// des offenen Ozeans; der Wirt liest es (`_fischZelle` → `_fischNetzAt` → `produktionTyp`), der Planet-Faden auch
// (`planktonAmOrt` → `fischNetz`). `quelle` (ein Wandel des Stamms) die Mutante „der Schwarm ohne Netz“, `kern` (ein Wandel der
// Kerne) die Mutante „ein Netz ohne Produktion“. → die Abweichungen beim Namen
function netzUrteil(quelle, kern) {
    const K0 = require("./lib/welt-boot.cjs").fadenScope(["gelaende-core.js", "tetrapoda-core.js"]);
    const { G, T } = kern ? kern({ G: K0.__gelaendeCore, T: K0.__tetrapodaCore }) : { G: K0.__gelaendeCore, T: K0.__tetrapodaCore };
    const v = [];
    if (typeof T.fischNetz !== "function" || !(T.FISCH_GESETZ && T.FISCH_GESETZ.netz))
        return { v: ["tetrapoda-core trägt kein Netz (fischNetz / FISCH_GESETZ.netz fehlt) — die Dichte ist der Wurf der Zelle"] };
    const RAD = Math.PI / 180;
    const J0 = G.planktonJahr(0, ERDE().neigungRad, 3682, 0, ERDE().g);
    if (!(J0.pp > 0)) return { v: ["planktonJahr trägt keine Primärproduktion (pp) — der Fisch hat nichts, dem er folgt"] };
    const F = T.FISCH_GESETZ;
    for (const [pp, n, e] of [[50, 5, 0.1], [300, 1.5, 0.2]]) {
        const N = T.fischNetz(pp, F);
        if (!(Math.abs(N.stufen - n) < 1e-9 && Math.abs(N.transfer - e) < 1e-9)) v.push(`die Provinz bei ${pp} gC trägt ${N.stufen} Stufen zu ${N.transfer} (Ryther 1969: ${n} zu ${e})`);
    }
    const X = [];
    const Y = [];
    for (const b of [0, 10, 20, 30, 40, 50, 60, 70])
        for (const t of [100, 1000, 3682])
            for (const z of [0, 0.5 / 30, 1 / 30]) {
                const J = G.planktonJahr(b * RAD, ERDE().neigungRad, t, z, ERDE().g);
                const N = T.fischNetz(J.pp, F);
                if (J.pp > 0 && N.schwarmG > 0) X.push(Math.log10(J.pp)), Y.push(Math.log10(N.schwarmG));
            }
    const m = (A) => A.reduce((q, x) => q + x, 0) / A.length;
    const [mx, my] = [m(X), m(Y)];
    let [sxy, sxx, syy] = [0, 0, 0];
    X.forEach((x, k) => ((sxy += (x - mx) * (Y[k] - my)), (sxx += (x - mx) ** 2), (syy += (Y[k] - my) ** 2)));
    const r = sxx > 0 && syy > 0 ? sxy / Math.sqrt(sxx * syy) : 0;
    const offen = T.fischNetz(G.planktonJahr(0, ERDE().neigungRad, 3682, 0, ERDE().g).pp, F).schwarmG;
    const auf = T.fischNetz(G.planktonJahr(0, ERDE().neigungRad, 3682, 1 / 30, ERDE().g).pp, F).schwarmG;
    const aus = { r: Math.round(r * 1000) / 1000, saeulen: X.length, offen, auf };
    if (!(X.length >= 50 && r >= 0.6)) v.push(`der Schwarm folgt der Produktion nicht: r ${r.toFixed(3)} über ${X.length} Säulen (Soll ≥ 0,6 an ≥ 50)`);
    if (!(auf >= 100 * offen)) v.push(`der Auftrieb trägt ${auf.toPrecision(3)} g/m² gegen ${offen.toPrecision(3)} im offenen Ozean (Soll ≥ 100 ×)`);
    if (stammLib.fehlt("_fischZelle", /this\._fischNetzAt\(/, quelle)) v.push("der Schwarm ohne Netz: `_fischZelle` liest `_fischNetzAt` nicht");
    if (stammLib.fehlt("_fischNetzAt", /\.produktionTyp\(/, quelle)) v.push("der Schwarm ohne Netz: `_fischNetzAt` liest die Produktion (`produktionTyp`) nicht");
    // der Planet-Faden IM FADEN (vm, wie diag-phyto-tree die Kasse): `planktonAmOrt` aus voxel-worker.js läuft mit denselben
    // Kernen; sein Schwarm ist das Netz der Produktion SEINER Säule (`ppGC`), und der Auftrieb trägt ≥ 100 × den offenen Ozean
    const sb = planktonFaden(quelle);
    if (!sb) v.push("der Planet-Faden ohne Netz: voxel-worker trägt kein `planktonAmOrt`");
    else {
        const K = { neigungRad: ERDE().neigungRad, g: ERDE().g };
        const [o, a] = [0, 1].map((z) => sb.planktonAmOrt(0, K, 3682, z));
        const soll = (p) => sb.__tetrapodaCore.fischNetz(p.ppGC, sb.__tetrapodaCore.FISCH_GESETZ).schwarmG;
        const nah = (p) => p && p.fisch && Math.abs(p.fisch.schwarmG - soll(p)) <= 0.01 * soll(p) + 1e-9;
        aus.faden = { offen: o.fisch && o.fisch.schwarmG, auf: a.fisch && a.fisch.schwarmG };
        if (!(nah(o) && nah(a) && a.fisch.schwarmG >= 100 * o.fisch.schwarmG))
            v.push(`der Planet-Faden ohne Netz: \`planktonAmOrt\` sagt Schwarm ${aus.faden.offen} (offen) / ${aus.faden.auf} g/m² (Auftrieb) — nicht das Netz seiner Produktion ${o.ppGC} / ${a.ppGC} gC`);
    }
    return { v, aus };
}

// B15 DAS GRÖSSENSPEKTRUM (karte2.leben.wasser.netz#4, ohne Browser): tetrapoda `fischSpektrum` trägt jede Säule mit Produktion
// in Klassen vom Phytoplankton der Mischschicht (gelaende-core `planktonJahr` .phytoC) bis zum Wal; das normalisierte Biomasse-
// Spektrum (Biomasse ÷ Breite der Klasse über der Masse, log-log) fällt an jeder der 72 Säulen mit −1 ±0,2 (Sheldon et al. 1972),
// an der Stufe des Schwarms trägt es dessen Biomasse (`fischNetz` schwarmG); der Planet-Faden (`planktonAmOrt` → `spektrum`, im vm)
// antwortet mit demselben Spektrum, der Satz der Reise auf das Meer liest es. `quelle` (ein Wandel von Stamm und Faden) die
// Mutanten „der Faden ohne Spektrum“ und „der Satz ohne Spektrum“, `kern` „eine Größenklasse“ und „die Kette ohne Verlust“.
// → die Abweichungen beim Namen
function nbssSteigung(S) {
    const q = Math.sqrt(S.ppmr);
    const X = S.klassen.map(([m]) => Math.log10(m));
    const Y = S.klassen.map(([m, b]) => Math.log10(b / (m * (q - 1 / q))));
    const mx = X.reduce((a, x) => a + x, 0) / X.length;
    const my = Y.reduce((a, x) => a + x, 0) / Y.length;
    let [sxy, sxx] = [0, 0];
    X.forEach((x, k) => ((sxy += (x - mx) * (Y[k] - my)), (sxx += (x - mx) ** 2)));
    return sxx > 0 ? sxy / sxx : NaN;
}
function spektrumUrteil(quelle, kern) {
    const K0 = require("./lib/welt-boot.cjs").fadenScope(["gelaende-core.js", "tetrapoda-core.js"]);
    const G = K0.__gelaendeCore;
    const T = kern ? kern(K0.__tetrapodaCore) : K0.__tetrapodaCore;
    const v = [];
    const F = T.FISCH_GESETZ;
    if (typeof T.fischSpektrum !== "function" || !(F && F.spektrum))
        return { v: ["tetrapoda-core trägt kein Spektrum (fischSpektrum / FISCH_GESETZ.spektrum fehlt) — eine Größenklasse im Wasser"] };
    const RAD = Math.PI / 180;
    const st = [];
    let kurz = null;
    for (const b of [0, 10, 20, 30, 40, 50, 60, 70])
        for (const t of [100, 1000, 3682])
            for (const z of [0, 0.5 / 30, 1 / 30]) {
                const J = G.planktonJahr(b * RAD, ERDE().neigungRad, t, z, ERDE().g);
                const S = J.pp > 0 ? T.fischSpektrum(J.pp, J.phytoC, F) : null;
                if (!S) continue;
                const k = S.klassen;
                if (!kurz && !(k.length >= 4 && k[0][0] <= 1e-6 && k[k.length - 1][0] * Math.sqrt(S.ppmr) >= F.spektrum.walG)) kurz = { b, t, z, n: k.length, von: k[0][0], bis: k[k.length - 1][0] };
                st.push(nbssSteigung(S));
            }
    const aus = { saeulen: st.length, min: Math.min(...st), max: Math.max(...st), median: rang(st.slice().sort(aufsteigend)) };
    if (st.length < 50) v.push(`das Spektrum steht an ${st.length} von 72 Säulen (Soll ≥ 50)`);
    if (kurz) v.push(`das Spektrum reicht nicht vom Plankton bis zum Wal: ${kurz.n} Klassen von ${kurz.von.toPrecision(2)} bis ${kurz.bis.toPrecision(2)} g (Breite ${kurz.b}°, Säule ${kurz.t} m)`);
    const raus = st.filter((x) => !(Math.abs(x + 1) <= 0.2));
    if (raus.length) v.push(`das Spektrum fällt nicht mit −1 ±0,2: an ${raus.length} von ${st.length} Säulen, Steigung ${aus.min.toFixed(3)} … ${aus.max.toFixed(3)} (Sheldon 1972)`);
    // an der Stufe des Schwarms (der offene Ozean: 5 Stufen) trägt das Spektrum die Biomasse des Netzes
    const J5 = G.planktonJahr(0, ERDE().neigungRad, 100, 0, ERDE().g);
    const S5 = T.fischSpektrum(J5.pp, J5.phytoC, F);
    const N5 = T.fischNetz(J5.pp, F);
    if (S5 && Number.isInteger(N5.stufen) && S5.klassen[N5.stufen] && !(Math.abs(S5.klassen[N5.stufen][1] - N5.schwarmG) <= 0.01 * N5.schwarmG))
        v.push(`das Spektrum ohne den Schwarm: Klasse ${N5.stufen} trägt ${S5.klassen[N5.stufen][1].toPrecision(3)} g/m², das Netz ${N5.schwarmG.toPrecision(3)}`);
    // der Planet-Faden IM FADEN (vm, wie B13): `planktonAmOrt` antwortet mit dem Spektrum seiner Säule
    const sb = planktonFaden(quelle, kern);
    if (sb) {
        const o = sb.planktonAmOrt(0.7, { neigungRad: ERDE().neigungRad, g: ERDE().g }, 3682, 0);
        const J = G.planktonJahr(0.7, ERDE().neigungRad, 3682, 0, ERDE().g);
        const S = T.fischSpektrum(J.pp, J.phytoC, F);
        const gleich = o.spektrum && S && o.spektrum.klassen.length === S.klassen.length && o.spektrum.klassen.every(([m, b], k) => Math.abs(m / S.klassen[k][0] - 1) < 1e-3 && Math.abs(b / S.klassen[k][1] - 1) < 1e-3);
        aus.faden = o.spektrum ? o.spektrum.klassen.length : 0;
        if (!gleich) v.push(`der Planet-Faden ohne Spektrum: \`planktonAmOrt\` antwortet mit ${o.spektrum ? o.spektrum.klassen.length + " Klassen" : "keinem"} (das Gesetz: ${S ? S.klassen.length : 0})`);
    } else v.push("der Planet-Faden ohne Spektrum: voxel-worker trägt kein `planktonAmOrt`");
    if (stammLib.fehlt("chatSystemPatterns", /pl\.spektrum\b/, quelle)) v.push("der Satz ohne Spektrum: die Reise auf das Meer liest `spektrum` nicht");
    return { v, aus };
}

// B14 DIE ZÜGE (karte2.leben.wasser.rhythmen#3, ohne Browser, der Wirt in node): tetrapoda `fischZug` liest das Temperatur-Feld des
// Wassers (gelaende-core `temperaturFeld` mit der Trägheit des Körpers, `wasserKoerper`) — der Lachs steigt, wenn der Lauf fallend
// in sein Laich-Band tritt (10,6–12,8 °C, Bjornn & Reiser 1991), der Bartenwal frisst im warmen Halbjahr des Meers und zieht
// 41 Tage in die Tropen (Noad & Cato 2007). Am Wirt (Heimat, ein Bach 0,5 m tief) liegt jede Ankunft ±1 Monat
// am Feldkalender (Monate nach dem lokalen Frühlings-Äquinoktium): Rotlachs am Laichgrund Anfang–Mitte Oktober 6,7 (Quinn 2005),
// Buckelwal am Futtergrund Dez.–Jan. 3,3 und an den Brutgründen im August 10,8 (Dawbin 1966) — der Bach des Tieflands 5 m über dem
// Meer (die Kühlung der Höhe ist steil: 0,11 K je m, die Schneelinie der Heimat bei 140–185 m); im Fenster steht der Lachs-Leib im
// Lauf (`_fischTakt` liest stand.lachs und `lachsMass`), der Satz der Reise auf das Meer nennt die Wale. `quelle` die Mutante „der
// Lauf ohne Zug“, `kern` die Mutante „ein Zug ohne Jahreszeit“. → die Abweichungen beim Namen
function zugUrteil(quelle, kern) {
    const v = [];
    const { r, G } = wasserWirt(null);
    const W = require("./lib/welt-boot.cjs").fadenScope(["tetrapoda-core.js"]).__tetrapodaCore;
    const T = kern ? kern(W) : W;
    if (typeof T.fischZug !== "function" || !(T.FISCH_GESETZ && T.FISCH_GESETZ.zug)) return { v: ["tetrapoda-core trägt keinen Zug (fischZug / FISCH_GESETZ.zug fehlt) — jeder Bestand steht an seinem Anker"] };
    const L = r._gelaende();
    const stoff = r._wasserStoff();
    const wl = r.state.waterLevel;
    const yB = wl + 5;
    const fluss = G.temperaturFeld(L, yB, G.wasserKoerper(L, yB, 0.5, stoff).traegTage);
    const meer = G.temperaturFeld(L, wl, G.wasserKoerper(L, wl, G.EIS.meerSchicht, stoff).traegTage);
    const Z = T.fischZug(fluss, meer, r._kalender().jahrTage, T.FISCH_GESETZ);
    const an = { lachs: Z.lachs ? Z.lachs.an * 12 : NaN, walPol: Z.walPol * 12, walTropen: Z.walTropen * 12 };
    const FELD = { lachs: 6.7, walPol: 3.3, walTropen: 10.8 };
    const aus = {};
    for (const k of Object.keys(FELD)) {
        const abw = Number.isFinite(an[k]) ? Math.abs(((an[k] - FELD[k] + 18) % 12) - 6) : NaN;
        aus[k] = Math.round(an[k] * 100) / 100;
        if (!(abw <= 1)) v.push(`kein Zug in seinem Monat: ${k} kommt ${Number.isFinite(an[k]) ? "im Monat " + an[k].toFixed(2) : "nie"} gegen ${FELD[k]} des Feldkalenders (±1)`);
    }
    if (stammLib.fehlt("_fischZelle", /this\._fischZugAt\(/, quelle)) v.push("der Lauf ohne Zug: `_fischZelle` liest `_fischZugAt` nicht");
    if (stammLib.fehlt("_fischTakt", /S\.lachs\b/, quelle)) v.push("der Lauf ohne Zug: `_fischTakt` zeichnet das Fenster des Lachses nicht");
    if (stammLib.fehlt("chatSystemPatterns", /this\._fischZugAt\(/, quelle)) v.push("der Satz der Reise ohne Wale: der Befehl `reise` (`chatSystemPatterns`) liest `_fischZugAt` nicht");
    return { v, aus };
}

// ── SELBSTTEST: ein grüner Befund bleibt grün, jeder Täter fällt beim Namen rot ──
function selbsttest() {
    const gut = {
        fluss: {
            schritte: 3800,
            steigend: 0,
            anteilSteigend: 0,
            anstiegM: 0,
            maxAnstiegM: 0,
            querP90M: 0.01,
            querMaxM: 0.04,
            buckelP90M: 0.01,
            buckelMaxM: 0.03,
            wasserfaelle: 9,
            wasserfallOrte: 9,
        },
        quelle: {
            quellen: 64,
            gespeist: 19,
            imKanal: 5,
            buckel: 0,
            buckelMax: 0,
            huelle0: [2.83, 0.35],
            spruenge: 0,
            trocken: 0,
            querschnitte: 1322,
            unsichtbar: 0,
            phantom: 0,
            unsichtbarBreite: 0,
            phantomBreite: 0,
            breiteP50: 2,
            breiteMax: 2.75,
            tiefeP50: 0.31,
            tiefeMax: 0.33,
            kacheln: QUELL_KACHELN.slice(),
        },
        bach: {
            querschnitte: 104,
            koerperNass: 104,
            gezeichnet: 104,
            breiteKoerper: 506,
            breiteBild: 506,
            phantomBreite: 0,
            unsichtbarBreite: 0,
            mitPhantom: 0,
            mitUnsichtbar: 0,
            flora: {
                streu: { pflanzen: 150, ufer: 50, imWasser: 0, maxM: 0, jeArt: {} },
                wiese: { bueschel: 60, imWasser: 0, maxM: 0 },
            },
        },
        see: {
            punkte: 25700,
            koerperM2: 3330,
            bildM2: 3330,
            phantomM2: 0,
            unsichtbarM2: 0,
            bspP: [],
            bspU: [],
            flora: {
                streu: { pflanzen: 2400, ufer: 300, imWasser: 0, maxM: 0, jeArt: {} },
                wiese: { bueschel: 1500, imWasser: 0, maxM: 0 },
            },
        },
        bank: { profile: 60, felsGrad: 54.5, winkelP50: 30, winkelP90: 45, winkelMax: 60, fels: 2, felsAnteil: 0.033 },
        hoehle: {
            proben: 3500,
            unter: 760,
            neben: 2740,
            nass: 0,
            nassUnter: 0,
            nassNeben: 0,
            maxM: 0,
            spieler: { proben: 6, schritte: 120, schwimmFrames: 0 },
            kamera: { proben: 6, unterWasser: 0 },
            tier: { proben: 6, schwimmt: 0 },
            wagen: { proben: 3500, nass: 0, maxM: 0 },
        },
        wagen: {
            wagen: { afloat: false, tiefe: 8.2, unterkanteUeberGrund: 0, unterkanteUnterSpiegel: 8.2 },
            boot: { afloat: true, tiefe: 8.2 },
            rand: { proben: 13, treibt: 13 },
            bugAb: { afloat: true, nickZielGrad: 0, wankZielGrad: 0, grundGrad: 29.3 },
        },
        ufer: { trocken: 180, geflutet: 0, maxFlutM: 0 },
        eis: {
            orte: [
                ["see", [1866, -6162, 0.93], -68.53],
                ["mess", [-261.7, -1133.6, 25.78], -28.26],
                ["fluss", [-258.4, -1132.8, 25.73], -60.05],
                ["bach", [-269.2, -1127.4, 25.97], -42.13],
            ].map(([name, eis, grundCm]) => ({ name, eis, fussCm: 0, grundCm, koerperCm: 0 })),
        },
        leser: {
            spalten: 26000,
            nass: 6000,
            klang: 0,
            kueste: { sichtbar: 110, trocken: 0 },
            beispiele: { klang: [], kueste: [] },
        },
        leserEbbe: { echt: { kueste: { sichtbar: 96, trocken: 0, stufe: -35 } }, mutant: { kueste: { sichtbar: 220, trocken: 124, stufe: -35 } } },
        mutation: {
            punkte: 50,
            versuche: 546,
            leser: Object.fromEntries(
                ["leib", "kamera", "tier", "wagen", "scheu", "trinken", "klang", "schritt", "wand", "land", "kontrolle"].map(
                    (k) => [k, { wer: k, n: 50, vor: 0, nach: k === "kontrolle" ? 0 : 50, bsp: null }]
                )
            ),
            flora: { vor: { wiese: 603, streu: 137 }, nach: { wiese: 0, streu: 0 } },
        },
        laeufe: { laeufe: 293, ende: { see: 291, meer: 2 }, senken: 9, nass: 9, trocken: [], schritte: 59638, steigt: 0 },
        treibt: [1, 2, 3, 4].map((i) => ({
            ort: [i * 900, -i * 700],
            ...Object.fromEntries(["schwimmer", "boot", "tier"].map((k) => [k, { mit: 1.2, ohne: 0 }])),
        })),
        uferFarbe: {
            proben: 24,
            schritte: 48000,
            spruenge: 0,
            maxSprung: 0.01,
            beispiele: [],
            paritaet: { vertices: 6500, abweichend: 0, maxDiff: 0 },
            schilf: { art: "schilf", schritte: 48000, spruenge: 0, maxSprung: 0.04, beispiele: [] },
        },
        regen: { litAnteil: 0.13, schlieren: 800, neigung: 0.56 },
        graben: {
            graeben: [1, 3].map((abstand) => ({ abstand, ort: [-256, -1130], vor: 378, nass: 524, bueschel: [9, 9], ruhe: 4, sheets: 110 })),
        },
        damm: {
            saeulen: 21,
            stromauf: [6, 12].map((d) => ({ d, wasser: 25.25, ueberlauf: 25.24, fluss: 24.88 })),
            stromab: [6, 12].map((d) => ({ d, wasser: 24.63, fluss: 24.63 })),
        },
        ferne: { saeulen: 21, ring: { punkte: 5, anders: 5, hubM: 2.84, faden: 5 } },
        // am Fluss −258 | −1133 mit dem Halter (main 9551b2fb + wasser-halter): 20 s gefragt, nichts fiel
        halter: { kasten: 8, reichweiteM: 1280, stromS: 7.05, luecken: 0, geworfen: 0, bestelltMax: 1 },
        koerper: {
            hinein: { tiefGeerdet: 0, augenUnterGeerdet: 0, maxTiefeGeerdetM: 0, schwimmFrames: 400 },
            lage: { fussUnterSpiegelP50: 1.2, sollFussUnterSpiegel: 1.224, augenUnter: 0 },
            kraulen: { mps: 0.97, soll: 0.977, anteil: 0.99 },
            eintauchen: { landung: { material: "wasser" }, eintauchVy: -10.6 },
            medium: {
                see: { unter: true, art: "see", kern: "see", abfluss: 1, sichtM: 2.891, soll: 2.891, chl: 3.004, chlKern: 2.998, c: [1.523, 1.354, 1.915] }, // prettier-ignore
                oben: { unter: false },
                bach: { unter: true, art: "bach", kern: "bach", abfluss: 1, sichtM: 9.033, soll: 9.033, chl: null, chlKern: null, c: [0.548, 0.433, 0.881] }, // prettier-ignore
                meer: { unter: true, art: "meer", kern: "meer", abfluss: 1, sichtM: 2.754, soll: 2.754, chl: 2.611, chlKern: 2.605, c: [1.635, 1.421, 1.402] }, // prettier-ignore
            },
            tier: ["wesen", "wolf", "fuchs", "baer"].flatMap((seele) =>
                [8, 120].map((abstand) => ({
                    seele,
                    abstand,
                    sohleUnterSpiegel: 0.6,
                    wasserlinie: 0.6,
                    amGrund: false,
                }))
            ),
            baumlos: { sohleUnterSpiegel: 0.5, soll: 0.5 },
            peer: { lehne: 0.4, meshKind: "soul" },
            eis: {
                winter: { temperatur: -4.7, seeFrames: 1152, schwimmFrames: 0, luft: 0, maxM: 0 },
                tier: ["wolf", "fuchs", "baer"].map((seele) => ({ seele, sohleUnterSpiegel: 0 })),
                mutation: { temperatur: 5.3, schwimmFrames: 900 },
                uebergang: { erster: 19, traegt: 26, wechsel: 2, tagesgang: [0, 0] },
                meer: { tiefst: 1.3, gefrier: -1.89, traegt: 0, kalt: 46 },
                ufer: { proben: 651, traegt: 0, hochCm: 0 },
            },
            schmelze: { pegel: 0.16, schmilzt: 3, gegen: 0, versatz: 178, weiss: 0.5, neuBau: 81, halt: 0 },
            erstarrung: [
                { ab: 2, frei: 0.4, reihe: [{ glut: 1, stoff: "glut", licht: true }, { glut: 0.4, stoff: "stein" }] },
                { ab: 1, reihe: [{ dampf: true }] },
            ],
            pegel: { hub: 0.2, wochen: 3, gegen: 0, post: 31, neuBau: 9, fluss: 0.2, flut: [0.2, 185, 0.2], ruhe: [0, 182, 0], halt: 0, regen: { hub: 0.2, post: 20, koerper: 0.2, fest: 0 }, knoten: { weg: "0,0,200,0,245,0.6", main: "0,0,200,0,245,0.6", lauf: true, zug: 6, zugLauf: true } },
            gluehen: { feuer: { wechsel: 17, glut: 0.55, kelvin: 1373, esse: "esse" }, kalt: { wechsel: 119, T: 25, luft: -1, glut: 0 }, feld: 9.8 },
        },
        licht: {
            nachtOben: 0.03,
            nachtUnten: 0.004,
            mittagOben: 0.9,
            mittagUnten: 0.5,
            himmelVor: [191, 218, 237],
            himmelGetaucht: [191, 218, 237],
        },
        bild: {
            uhr60: {
                ruhig: { kantenDichte: 1, hellAnteil: 0, pixel: 20000 },
                schnelle: { kantenDichte: 20, hellAnteil: 0.98, pixel: 20000 },
            },
            uhr3600: { ruhig: { kantenDichte: 1 }, schnelle: { kantenDichte: 21 } },
            kantenVerhaeltnis: 1.05,
            sturmVerhaeltnis: 1.8,
            sturmWindlos: 1,
            fragmente: 1,
            lecks: [],
            kamm: { ruhig: { hellAnteil: 0, pixel: 147456 }, sturm: { hellAnteil: 0.024, pixel: 147456 } },
            sonne: { frei: 40, grat: 1 },
            spiegel: { deckt: 1, texel: 30000 },
            himmel: ["kienspan sommer", "geraet sommer", "geraet fruehling"].map((bei, i) =>
                Object.assign(
                    { bei, wasserPx: 9000, himmelPx: 20000, wasser: { luma: 80, satt: 0.2 }, himmel: { luma: 160, satt: 0.3 } },
                    // der Frühling am Ufer: tragendes Eis ohne Schnee des Gesetzes, das blanke Eis unter seinem Neuschnee
                    i === 2 ? { eis: { tragend: true, schnee: 0 }, wasser: { luma: 120, satt: 0.1 }, neuschnee: { luma: 200, satt: 0.1 } } : {}
                )
            ),
        },
    };
    gut.ueberall = [1, 2, 3, 4, 5].map((i) => ({ ort: [i * 900, i * 700], ...gut.mutation }));
    const kopie = () => jsonKlon(gut);
    const taeter = [
        ["F1 BERGAUF", ["fluss", { steigend: 551, anteilSteigend: 0.142, anstiegM: 133.2 }]],
        ["F2 BUCKEL", ["fluss", { buckelP90M: 1.2, querP90M: 9.65 }]],
        ["F4 DOPPEL", ["fluss.wasserfaelle=", 19]],
        ["F LEER", ["fluss.schritte=", 0]],
        ["F5 SPRUNG", ["quelle", { spruenge: 43, breiteMax: 12.75, tiefeMax: 1.73 }]],
        ["F5 TROCKEN", ["quelle.trocken=", 1]],
        // K16: 4 von 5 Quellen im Kanal eines breiteren Flusses hoben dessen Spiegel (−312/1688 um 1,0 m, 664/9032 um 1,36 m)
        ["F5 BUCKEL", ["quelle", { buckel: 4, buckelMax: 1.36 }]],
        ["F5 UNSICHTBAR", ["quelle", { unsichtbar: 487, unsichtbarBreite: 1200.5 }]],
        ["F5 PHANTOM", ["quelle", { phantom: 2, phantomBreite: 0.5 }]],
        ["F5 LEER", ["quelle.quellen=", 16]],
        // K61, zweite Prüfung: die Teil-Welten trugen 9 der 12 Kacheln (38646124674) — 66 Quellen still ungeprüft, grün
        [
            "F5 KACHELN",
            ["quelle.kacheln=", ["0,0", "-1,-1", "-1,0", "0,-1", "1,-3", "1,4", "1,5", "2,4", "2,5"]],
        ],
        ["F8 UNSICHTBAR", ["bach", { gezeichnet: 54, unsichtbarBreite: 177.5, mitUnsichtbar: 39 }]],
        // d9f39b4f: 257 Punkte in 41 Querschnitten — das alte Urteil je Querschnitt (mit Nachbar-Toleranz) meldete 0
        ["F8 PHANTOM", ["bach", { phantomBreite: 64.25, mitPhantom: 41, breiteBild: 576.25 }]],
        ["F8 PHANTOM: der Bach", ["bach", { phantomBreite: 0.25, mitPhantom: 1 }]],
        ["F8 LEER", ["bach.querschnitte=", 0]],
        ["F9 STREU", ["bach.flora.streu", { imWasser: 11, maxM: 0.99, jeArt: { farn: 8 } }]],
        ["F9 WIESE", ["bach.flora.wiese", { imWasser: 21, maxM: 1.32 }]],
        ["F9 LEER", ["see.flora.wiese.bueschel=", 0]],
        ["F9: am Bach", ["bach.flora=", { fehler: "die Nah-Streu hat keine Arten (das Buch fehlt)" }]],
        ["F10 PHANTOM", ["see", { phantomM2: 80.25, bspP: [[-876.5, -690, 0.4]] }]],
        ["F10 UNSICHTBAR", ["see", { unsichtbarM2: 7.25, bspU: [[-874.5, -624, 0.47]] }]],
        ["F10 LEER", ["see.koerperM2=", 0]],
        ["F7 STEILWAND", ["bank", { fels: 18, felsAnteil: 0.429, winkelP90: 68.9 }]],
        ["F7 LEER", ["bank.profile=", 0]],
        ["K10 HÖHLE", ["hoehle", { nass: 3511, nassUnter: 766, nassNeben: 2745, maxM: 54.3 }]],
        ["K10 SPIELER", ["hoehle.spieler.schwimmFrames=", 120]],
        ["K10 KAMERA", ["hoehle.kamera.unterWasser=", 6]],
        ["K10 TIER", ["hoehle.tier.schwimmt=", 6]],
        ["K10 WAGEN", ["hoehle.wagen", { nass: 766, maxM: 8.2 }]],
        ["K10 WAGEN LEER", ["hoehle.wagen=", null]],
        ["K10 LEER", ["hoehle.proben=", 0]],
        [
            "K11 STRASSENWAGEN SCHWIMMT",
            ["wagen.wagen", { afloat: true, unterkanteUeberGrund: 7.3, unterkanteUnterSpiegel: 0.9 }],
        ],
        ["K11 BOOT SINKT", ["wagen.boot.afloat=", false]],
        ["K11 BUG-AB", ["wagen.bugAb", { nickZielGrad: 7.3, wankZielGrad: 29.5 }]],
        ["K11 LEER", ["wagen.bugAb=", null]],
        ["W2 RAND-STREIFEN", ["wagen.rand.treibt=", 0]],
        ["W2 LEER", ["wagen.rand.proben=", 0]],
        ["K1 AM GRUND", ["koerper.hinein", { tiefGeerdet: 966, maxTiefeGeerdetM: 4.68 }]],
        ["K2 ZELL-DACH", ["koerper.lage.fussUnterSpiegelP50=", 0.352]],
        ["K3 KRIECHEN", ["koerper.kraulen", { mps: 0.141, anteil: 0.144 }]],
        ["K4 STUMM", ["koerper.eintauchen.landung=", null]],
        ["K LEER", ["koerper.hinein.schwimmFrames=", 0]],
        ["K5 MEDIUM", ["koerper.medium.oben.unter=", true]],
        // w12-unterwasser an main 3f1d4a5b: der Leser entschied die Art selbst („im Kanal → fluss") — der Bach der Mess-Wiese
        // (4,2 m) trug die Trübung eines Tieflandflusses, Sicht 1,118 m statt 19,56 (luftwasser.K3#2: 0 von 16 Fischen); dazu
        // der Bach, den das Gesetz selbst trüb nennt (die Art „fluss", Sicht = Soll)
        ["K5 TRÜBUNG", ["koerper.medium.bach.sichtM=", 1.118]],
        ["K5 TRÜBUNG", ["koerper.medium.bach", { art: "fluss", kern: "fluss", sichtM: 1.118, soll: 1.118 }]],
        // unter-wasser an main ff88b82d: jedes stehende Wasser war „see" — das Meer vor der Küste trug den Körper des Sees
        // (Welt und Kern nannten es „see", Sicht 8,32 m); dazu das Meer, das die Welt als See liest, während der Kern es Meer nennt
        ["K5 TRÜBUNG", ["koerper.medium.meer", { art: "see", kern: "see", sichtM: 8.32, soll: 8.32 }]],
        ["K5 TRÜBUNG", ["koerper.medium.meer.art=", "see"]],
        ["K5 MEDIUM", ["koerper.medium.meer.unter=", false]],
        // plankton-gesetz: der Wirt friert das Plankton am Band ein (chl = chlRef des Sees 1,571, das Gesetz sagt im Monat 2,998) —
        // die Sicht folgt dem eingefrorenen Wert, Sicht = Soll: das JAHR fällt beim Namen; dazu der Bach mit Plankton
        ["K5 JAHR", ["koerper.medium.see", { chl: 1.571, sichtM: 3.688, soll: 3.688 }]],
        ["K5 JAHR", ["koerper.medium.bach.chl=", 1.2]],
        // die Mutante der Bahn: alle drei Gewässer gleich trüb (eine Zeile des Gesetzes für jedes Wasser — Sicht = Soll, die Arten
        // stimmen, der Bach klar): EIN KÖRPER beim Namen
        [
            "K5 EIN KÖRPER",
            (b) => {
                for (const t of ["see", "bach", "meer"]) Object.assign(b.koerper.medium[t], { sichtM: 9.033, soll: 9.033, c: [0.548, 0.433, 0.881] });
            },
        ],
        ["K6 AM GRUND", ["koerper.tier.1", { amGrund: true, sohleUnterSpiegel: 8 }]],
        ["K6 LAGE", ["koerper.tier.0", { sohleUnterSpiegel: 0.3, wasserlinie: 0.87 }]],
        ["K6 LEER", ["koerper.tier=", []]],
        ["K7 MITSPIELER", ["koerper.peer.lehne=", 0]],
        // stoffe.K3 an der Basis 6f8a2c66: kein Eis
        ["E1 EINBRUCH", ["koerper.eis.winter", { schwimmFrames: 60, maxM: 1.227 }]],
        ["E2 BLIND", ["koerper.eis.mutation.schwimmFrames=", 0]],
        ["E3 TIER", ["koerper.eis.tier.0", { sohleUnterSpiegel: 0.599, schwimmt: true }]],
        ["E LEER", ["koerper.eis=", null]],
        // die Kante an main 206b395a (die Null-Linie als Stufe, jedes Wasser mit τ = 2 d): der See trug vom ersten Eis an (Tag
        // 11), der Tagesgang kippte das Tragen, das Meer fror in 15 von 52 Wochen (sein Wasser bis −4,25 °C)
        ["E4 KANTE", ["koerper.eis.uebergang", { erster: 11, traegt: 11, wechsel: 1, tagesgang: [0, 1] }]],
        ["E5 MEER", ["koerper.eis.meer", { tiefst: -4.25, traegt: 15 }]],
        ["E5 MEER", ["koerper.eis.meer.kalt=", 0]],
        // same.physik.feuer#1 an main 9f24b5b8: das Ufer-Blatt trug Eis ohne Säule — 651 von 651 Uferpunkten, bis 79,85 cm
        // über dem Grund (die Station: der Fuß 33,66 cm über dem Spiegel)
        ["E6 OHNE SÄULE (_eisAt)", ["koerper.eis.ufer", { proben: 651, traegt: 651, hochCm: 79.85 }]],
        ["E6 OHNE SÄULE (_eisAt)", ["koerper.eis.ufer.proben=", 0]],
        // same.physik.feuer#1 am alten `_eisAt` (vor 129e7074, ohne Säulen-Probe): an der Mess-Wiese der Station stand der Fuß
        // 33,66 cm über dem Spiegel auf dem Grund (33,98 cm), am See 138,03 cm (Grund 146,66 cm); Fluss und Bach trugen
        ["E7 EIS NEBEN DEM SPIEGEL (_eisAt): mess", ["eis.orte.1", { eis: [-261.7, -1127.5, 25.843], fussCm: 33.66, grundCm: 33.98, koerperCm: 33.98 }]],
        ["E7 EIS NEBEN DEM SPIEGEL (_eisAt): see", ["eis.orte.0", { eis: [1866, -6168, 0.15], fussCm: 138.03, grundCm: 146.66, koerperCm: 138.05 }]],
        // der Körper eines Tiers liest einen eigenen Grund neben dem Eis, der Spieler trägt
        ["E7 EIS NEBEN DEM SPIEGEL (_eisAt): bach", ["eis.orte.3.koerperCm=", 42.13]],
        ["E7 LEER", ["eis.orte=", [{ name: "see", fehler: "kein tragendes Eis binnen 150 m im Winter" }]]],
        // stoffe.K3-2 an der Basis b2c6c627: die Schneegrenze war Höhe allein (der Pegel stand), die glut-Achse eingefroren
        ["S1 EINGEFROREN", ["koerper.schmelze", { pegel: 0, schmilzt: 0 }]],
        ["S1 EINGEFROREN", ["koerper.schmelze.halt=", 0.16]],
        ["S2 GRENZE", ["koerper.schmelze", { versatz: 0, neuBau: 0 }]],
        ["L1 ERSTARRT NIE", ["koerper.erstarrung.0.ab=", -1]],
        ["L2 WASSER", ["koerper.erstarrung.1.ab=", 3]],
        // stoffe.K3-2 an der Basis e7a28b06: der Spiegel eine Funktion ohne Zeit, die Esse las keine Temperatur
        ["P1 STARR", ["koerper.pegel", { hub: 0, wochen: 0, fluss: 0 }]],
        ["P2 BLIND", ["koerper.pegel.flut=", [0, 182, 0.2]]],
        ["P3 TAKT", ["koerper.pegel.halt=", 0.2]],
        // wetter.K3 an der Basis ea07267e: der Abfluss trug nur die Schmelze — der Sturm hob den Bach nicht
        ["P4 REGEN", ["koerper.pegel.regen", { hub: 0, post: 0 }]],
        ["P4 REGEN", ["koerper.pegel.regen.fest=", 0.2]],
        ["P4 REGEN", ["koerper.pegel.regen.koerper=", 0]],
        // w28-halter-register am 545894d3: der Weg verwarf den Knoten am Beginn der Rampe aus gehaltenem Wetter — der Regen stieg ab
        // dem letzten alten Knoten
        ["P5 KNOTEN", ["koerper.pegel.knoten", { weg: "0,0,245,0.6", lauf: false }]],
        ["P5 KNOTEN", ["koerper.pegel.knoten.zugLauf=", false]],
        ["H1 KALT", ["koerper.gluehen.feuer", { wechsel: 0, glut: 0, kelvin: null }]],
        ["H2 GLUT", ["koerper.gluehen.feld=", 0]],
        ["K9 NACHT", ["licht", { nachtUnten: 0.17 }]],
        ["K9 LITERAL", ["licht", { nachtUnten: 0.17, mittagUnten: 0.17, nachtOben: 0.5 }]],
        ["K9 HIMMEL", ["licht.himmelGetaucht=", [81, 132, 170]]],
        ["K9 LEER", ["licht"]],
        ["K8 UFER-FLUT", ["ufer", { geflutet: 37, maxFlutM: 3.15 }]],
        ["K12 KLANG", ["leser.klang=", 163]],
        ["K12 KÜSTE", ["leser.kueste.trocken=", 110]],
        ["K12 LEER", ["leser.kueste.sichtbar=", 0]],
        // K12 bei Ebbe (Richter-Entscheid 25.11.): die Linse am Ruhe-Spiegel zählte 124 von 164 Spalten trocken; der Mutant ohne die
        // Gezeit, der nicht fällt, ist eine blinde Linse
        ["K12 EBBE KÜSTE", ["leserEbbe.echt.kueste.trocken=", 124]],
        ["K12 SELBSTTEST: der Spiegel ohne Tide fällt nicht", ["leserEbbe.mutant.kueste.trocken=", 0]],
        ["K6 BAUMLOS", ["koerper.baumlos.sohleUnterSpiegel=", 0]],
        // K12 M an der Basis e3dd2b67: die Spalten-Probe las ihre Obergrenze selbst — Klang, Trink-Ziel, Natur-Wand und Land
        // blieben im See der Wahrheit an 50 von 50 Punkten trocken
        ["K12 M KLANG", ["mutation.leser.klang.nach=", 0]],
        ["K12 M TRINKEN", ["mutation.leser.trinken.nach=", 0]],
        ["K12 M WAND", ["mutation.leser.wand", { vor: 3 }]],
        ["K12 M BLIND", ["mutation.leser.kontrolle.nach=", 50]],
        ["K12 M WIESE", ["mutation.flora.nach.wiese=", 12]],
        ["K12 M LEER", ["mutation.punkte=", 31]],
        ["K12 M LEER: TIER", ["mutation.leser.tier.n=", 0]],
        ["K4 ÜBERALL 1800,1400 KLANG", ["ueberall.1.leser.klang.nach=", 0]],
        ["K4 ÜBERALL LEER", (b) => b.ueberall.pop()],
        ["K4 LÄUFE:", ["laeufe", { ende: { see: 233, meer: 2, verloren: 58 } }]],
        ["K4 SENKE TROCKEN", ["laeufe.nass=", 8]],
        ["K4 BERGAUF", ["laeufe.steigt=", 551]],
        ["K4 STRÖMUNG 2700,-2100: tier treibt 0.31", ["treibt.2.tier.mit=", 0.31]],
        ["K4 STRÖMUNG 900,-700: schwimmer treibt ohne", ["treibt.0.schwimmer.ohne=", 0.4]],
        ["U3 SCHILF-SPRUNG", ["uferFarbe.schilf", { spruenge: 12, maxSprung: 0.61 }]],
        ["U3 LEER", ["uferFarbe.schilf.schritte=", 0]],
        ["K8 LEER", ["ufer.trocken=", 0]],
        [
            "U1 UFER-SPRUNG",
            ["uferFarbe", { spruenge: 34, maxSprung: 0.223, beispiele: [[607.8, -840, 8.24]] }],
        ],
        ["U LEER", ["uferFarbe.schritte=", 0]],
        ["U2 ZWEI FARBEN", ["uferFarbe.paritaet", { abweichend: 2137, maxDiff: 0.056 }]],
        ["U2 LEER", ["uferFarbe.paritaet=", null]],
        ["B4 REGEN", ["regen", { schlieren: 0, litAnteil: 0.002 }]],
        ["B5 SENKRECHT", ["regen.neigung=", 0.02]],
        ["B2 ZEBRA", ["bild", { kantenVerhaeltnis: 5.8 }]],
        ["B1 SCHAUM", ["bild.uhr60.ruhig.hellAnteil=", 0.6]],
        ["B1 LEER", ["bild.uhr60.schnelle.hellAnteil=", 0.02]],
        ["B3 STURM", ["bild.sturmVerhaeltnis=", 1]],
        // die Mutante ohne Wind: fällt sie nicht unter die Schwelle, misst B3 nicht den Wind; fehlt sie, lief sie nicht
        ["B3 SELBSTTEST", ["bild.sturmWindlos=", 1.5]],
        ["B3 SELBSTTEST", ["bild.sturmWindlos"]],
        // B3 an der Radeon (seegang-spiegel 3): der erste Ruf der Probe las eine nie gezeichnete Himmels-Sicht (die Pipeline von Ψ_ms
        // übersetzte noch) — der Fluss ohne Spiegel, sturmVerhaeltnis 1,196; heute treibt die Probe den Takt und nennt ihn beim Namen
        ["B: B HIMMEL", ["bild", { fehler: "B HIMMEL: die Himmels-Sicht der Probe stand nach 200 Takten nicht (Tafeln frisch false, Himmels-Sicht v0)" }]],
        ["B2 ZEBRA:", ["bild.uhr3600.ruhig.kantenDichte=", 63.4]],
        ["B LEER", ["bild.uhr60.schnelle.pixel=", 0]],
        // B7 an w4-licht-baustein e09ca48e: `_horizontSicht` baute den Wasser-Punkt erst in ihrem Zweig — 10 Lecks, u. a.
        // nodeVar349, gesetzt in `if ( ( nodeVar171 > 0.0 ) )`
        ["B7 TSL-LECK", ["bild.lecks=", [{ name: "nodeVar349" }]]],
        ["B7 BLIND", ["bild.fragmente=", 0]],
        // B8 an main 1b081d73: jede Welle über 0,62 der Wellen-Höhe schäumte mit 0,6, ohne Wind — Kämme in der Flaute
        ["B8 FLAUTE", ["bild.kamm.ruhig.hellAnteil=", 0.031]],
        ["B8 STURM", ["bild.kamm.sturm.hellAnteil=", 0]],
        ["B8 LEER", ["bild.kamm=", null]],
        // B9 an main 1b081d73: das Wasser las sein Licht ohne Ort — der Glanz stand hinter dem Grat wie in der Sonne
        ["B9 SCHATTEN", ["bild.sonne.grat=", 40]],
        ["B9 LEER", ["bild.sonne=", null]],
        // B10 an main 7e73426e: der Pass erkannte Wasser nur im Feld — ohne Feld deckte er die See zu 0, die Bucht las den Himmel
        ["B10 OHNE FELD", ["bild.spiegel.deckt=", 0]],
        ["B10 LEER", ["bild.spiegel=", null]],
        // B16 der Täter des Briefs (ufer, WebGPU, 12:30): der Fluss ein weißer Spiegel über dem blauen Himmel
        ["B16 WASSER HELLER ALS HIMMEL (geraet sommer)", ["bild.himmel.1.wasser.luma=", 212]],
        // B16 an fa543eef (GTX 1060): das Ufer im Frühling trug den Neuschnee der Palette, wo das Gesetz keinen Schnee hält
        ["B16 EIS TRÄGT DEN NEUSCHNEE (geraet fruehling)", ["bild.himmel.2.wasser.luma=", 199.7]],
        // vor dem Schnitt: kein Band des Schnees (`_eisSchneeBand`), kein Schuss unter Neuschnee
        ["B16 EIS LEER", ["bild.himmel.2.neuschnee=", null]],
        ["B16 EIS LEER", ["bild.himmel.2.eis.schnee=", null]],
        ["B16 LEER", ["bild.himmel=", null]],
        ["B16 LEER", ["bild.himmel=", []]],
        ["B16 LEER", ["bild.himmel.1.himmelPx=", 0]],
        // nur Eis im Blick: keine Lage trägt offenes Wasser — die Linse prüfte nichts
        [
            "B16 LEER",
            ["bild.himmel=", ["kienspan", "geraet"].map((bei) => ({ bei, wasserPx: 9000, himmelPx: 9000, eis: { tragend: true } }))],
        ],
        // F3 an der Basis 25f53923: 720 Punkte über dem Spiegel bis 0,76 m, in Ruhe 397 daneben, Ruhe nach 620 Takten
        ["G2 ÜBER DEM SPIEGEL", ["graben.graeben.0", { ueber: 720, ueberM: 0.76 }]],
        ["G3 ZWEITE FLÄCHE", ["graben.graeben.1", { abseits: 397, abseitsM: 0.79 }]],
        ["G4 UNRUHE", ["graben.graeben.0", { ruhe: 594, sheets: 2609 }]],
        ["G5 FLACKERN", ["graben.graeben.1", { wieseFaelle: 3, bueschel: [640, 900] }]],
        ["G1 ZWEI FLÄCHEN", ["graben.graeben.0.doppelt=", 2]],
        ["G LEER", ["graben.graeben.1.nass=", 378]],
        ["G: kein Fluss", ["graben=", { fehler: "kein Fluss am Ort" }]],
        // der Damm an der Basis b2c6c627: stromauf blieb der Fluss auf 24,88/24,98 m (Überlauf 25,24/25,23 m), der Ring las nur 2D
        ["G6 KEIN STAU", ["damm.stromauf.0", { wasser: 24.88 }]],
        ["G7 KEIN ABFLUSS", ["damm.stromab.1.wasser=", null]],
        ["G8 FERNE", ["ferne.ring", { anders: 0, hubM: 0, faden: 0 }]],
        // z43/z44: der Ferne-Teil lieferte Felder, die es nicht gab — die Wand nennt das fehlende beim Namen
        ["G8 FERNE: das Feld ferne.ring.faden fehlt", ["ferne.ring.faden"]],
        // der Täter am main 9551b2fb ohne den Halter: der Räum-Gang warf die Reihe z = −2 dreimal, jede kam zweimal, fünf Fragen
        // fanden die Lücke (20 s; in 60 s neunmal, 4 · 3 · 5-mal bestellt)
        ["G9 GEWORFEN", ["halter", { geworfen: 3, bestelltMax: 2, luecken: 5 }]],
        ["G9 NEU BESTELLT", ["halter", { bestelltMax: 2 }]],
        ["G9 LÜCKE", ["halter.luecken=", 5]],
        ["G9: der Kasten trägt keine Kachel", ["halter.kasten=", 0]],
        ["B6 HASH", ["hashSin=", hashSin(HASH_ALT)]],
        // DIE TEILE: die Quell-Probe in Seiten nebeneinander — ein Teil mit anderen Kacheln bricht beim Namen, ein
        // trockener Ursprung in nur EINEM Teil bleibt rot im Ganzen
        [
            "F5: die Teile der Quell-Probe sehen verschiedene Kacheln",
            (b) =>
                (b.quelle = quellTeileVereinen([
                    Object.assign({}, b.quelle, { teil: { k: 0, n: 2 } }),
                    Object.assign({}, b.quelle, { teil: { k: 1, n: 2 }, kacheln: b.quelle.kacheln.slice(0, 9) }),
                ])),
        ],
        [
            "F5 TROCKEN",
            (b) =>
                (b.quelle = quellTeileVereinen([
                    Object.assign({}, b.quelle, { teil: { k: 0, n: 2 }, breiten0: [2, 2.75], tiefen0: [0.31, 0.33] }),
                    {
                        teil: { k: 1, n: 2 },
                        kacheln: b.quelle.kacheln,
                        quellen: 1,
                        trocken: 1,
                        querschnitte: 20,
                        breiten0: [2.1],
                        tiefen0: [0.32],
                    },
                ])),
        ],
        // ein Teil von dreien fehlt (seine Quellen fielen still aus der Summe, die übrigen Zahlen blieben grün)
        [
            "F5: die Teile der Quell-Probe decken nicht alle Quellen",
            (b) =>
                (b.quelle = quellTeileVereinen([
                    Object.assign({}, b.quelle, { teil: { k: 0, n: 3 } }),
                    Object.assign({}, b.quelle, { teil: { k: 2, n: 3 } }),
                ])),
        ],
    ];
    const fehler = [];
    // B6 an der lebenden Quelle (die Wand der CI, ohne Browser): der Wasser-Stoff rechnet sein Rauschen ohne sin.
    const quelleSin = hashSin();
    console.log(
        `  ${quelleSin ? "❌" : "✅"} B6 HASH an der Quelle: ${quelleSin || "das Wasser-Rauschen rechnet ohne sin"}`
    );
    if (quelleSin) fehler.push("B6 HASH an der Quelle: " + quelleSin);
    // B8 KURVE an der Quelle (ohne Browser): die Quantil-Kurve des Kerns trifft den Weißkappen-Anteil an der Dünung DESSELBEN
    // Gesetzes; die Mutante (eine feste Schwelle, die den Wind nicht kennt — der Kamm davor) fällt beim Namen
    {
        const G = wasserGesetzQuelle();
        const k = kammKurve(G.welle.duenung, G.welle.frequenz, G.schaum.weisskappe.quantil);
        const m = kammKurve(G.welle.duenung, G.welle.frequenz, [0.3, 0, 0]);
        const ok = !k.length && m.length > 0;
        console.log(`  ${ok ? "✅" : "❌"} B8 KURVE an der Quelle: ${k.join(" · ") || "q(W) trägt W"} · Mutante fest 0,3 → ${m[0] || "blieb grün"}`);
        if (!ok) fehler.push("B8 KURVE: " + (k[0] || "die Mutante fiel nicht"));
    }
    // B16 DIE MASKE (ohne Browser): drei gestellte Schüsse 8 × 8 — oben Himmel, links davor ein Baum, unten Boden (B), darin der Fluss
    // (A ≠ B); D ohne die Kuppel (der Himmel schwarz). Die Maske zählt den Fluss und nur den freien Himmel; der weiße Spiegel fällt;
    // der Schuss unter Neuschnee (N) zählt über DERSELBEN Maske des Flusses
    {
        const [W, H] = [8, 8];
        const bild = (f) => Uint8Array.from({ length: W * H * 4 }, (_, i) => (i % 4 === 3 ? 255 : f((i >> 2) % W, Math.floor((i >> 2) / W), i % 4))); // prettier-ignore
        const himmelRgb = [110, 150, 220],
            boden = [90, 80, 60],
            baum = [30, 60, 30];
        const grund = (x, y, k) => (y < 4 ? (x === 0 ? baum[k] : himmelRgb[k]) : boden[k]);
        const B = bild(grund);
        const D = bild((x, y, k) => (y < 4 && x !== 0 ? 0 : grund(x, y, k)));
        const mit = (wf) => bild((x, y, k) => (y >= 5 ? wf[k] : grund(x, y, k)));
        const dunkel = wasserHimmelMass(mit([40, 60, 70]), B, D, W, H);
        const weiss = wasserHimmelMass(mit([235, 235, 235]), B, D, W, H);
        const eis = wasserHimmelMass(mit([120, 120, 120]), B, D, W, H, mit([235, 235, 235]));
        const ok =
            eis.wasserPx === 24 &&
            eis.wasser.luma === 120 &&
            eis.neuschnee.luma === 235 &&
            !("neuschnee" in dunkel) &&
            dunkel.wasserPx === 24 &&
            dunkel.himmelPx === 28 &&
            dunkel.himmel.rgb.join() === himmelRgb.join() &&
            dunkel.wasser.luma < dunkel.himmel.luma &&
            !(weiss.wasser.luma < weiss.himmel.luma) &&
            weiss.wasser.satt === 0;
        console.log(
            `  ${ok ? "✅" : "❌"} B16 DIE MASKE: Fluss ${dunkel.wasserPx} Pixel · freier Himmel ${dunkel.himmelPx} (der Baum fällt heraus) · dunkler Fluss Luma ${dunkel.wasser.luma} < Himmel ${dunkel.himmel.luma} · der weiße Spiegel ${weiss.wasser.luma} fällt · das blanke Eis ${eis.wasser.luma} unter Neuschnee ${eis.neuschnee.luma} auf ${eis.wasserPx} Pixeln`
        );
        if (!ok) fehler.push("B16 DIE MASKE: " + JSON.stringify({ dunkel, weiss, eis }));
    }
    // B11 STREICHLÄNGE an der Quelle (ohne Browser): der Kern misst die Streichlänge, der Stoff trägt ihr Band, beide Blätter lesen
    // sie — die Mutante „Fetch ohne Wirkung" (der Seegang mit der Wind-Zeile allein, `.mul(windF)`) fällt beim Namen
    {
        const s = streichUrteil();
        const m = streichUrteil((t) => t.replace(/\.mul\(seegangF\)/g, ".mul(windF)"));
        const ok = !s.v.length && m.v.some((x) => x.startsWith("Fetch ohne Wirkung"));
        console.log(`  ${ok ? "✅" : "❌"} B11 STREICHLÄNGE an der Quelle: ${s.v.join(" · ") || `der See von 435 m trägt F ${s.see.toFixed(0)} m, k ${s.k10.toFixed(3)} der offenen See`} · Mutante Fetch ohne Wirkung → ${m.v.find((x) => x.startsWith("Fetch")) || "blieb grün"}`); // prettier-ignore
        if (!ok) fehler.push("B11 STREICHLÄNGE: " + (s.v[0] || "die Mutante fiel nicht"));
    }
    // B12 PLANKTON an der Quelle (ohne Browser): das Gesetz blüht im Monat der Ozeanfarben, die Streuschicht wandert, die Optik und
    // der Wirt lesen es — die Mutanten „der Wirt ohne Plankton“ und „ein Jahr ohne Jahreszeit“ fallen beim Namen
    {
        const p = planktonUrteil();
        const m = planktonUrteil((t) => t.replace(/\.planktonTyp\(/g, ".planktonRef("));
        const f = planktonUrteil(null, (G) => Object.assign({}, G, { planktonJahr: (b, n, t, z, g) => { const J = G.planktonJahr(b, n, t, z, g); const c = new Float64Array(J.chl.length).fill(J.mittel); return { chl: c, h: J.h, mittel: J.mittel }; } })); // prettier-ignore
        const w = planktonUrteil(null, (G) => Object.assign({}, G, { planktonJahr: (b, n, t, z, g) => { if (!(g > 0)) throw new Error("keine Schwere der Welt (g)"); return G.planktonJahr(b, n, t, z, g); } })); // prettier-ignore
        // die Mutante „das Meer am Ostsee-Band“ (bis meer-klar: Chl 2,22 aus dem Band jedes Meers, die Optik liest sein Chlorophyll nicht)
        const o = planktonUrteil(null, (G) => Object.assign({}, G, { gewaesserOptik: (a, s, k, q, ko, chl) => G.gewaesserOptik(a, s, k, q, ko, a === "meer" ? 2.22 : chl) })); // prettier-ignore
        const ok = !p.v.length && m.v.some((x) => x.startsWith("der Wirt ohne Plankton")) && f.v.some((x) => x.startsWith("keine Blüte")) && w.v.some((x) => x.startsWith("das Gesetz wirft")) && o.v.some((x) => x.startsWith("das Meer ist kein Case 1")); // prettier-ignore
        console.log(`  ${ok ? "✅" : "❌"} B12 PLANKTON an der Quelle: ${p.v.join(" · ") || `Blüte 50,5° S im Monat ${p.aus[-50.5].monat} (×${p.aus[-50.5].hub}), 50° N im Monat ${p.aus[50].monat}, Streuschicht-Hub ${p.aus.hubM} m`} · Mutante Wirt ohne Plankton → ${m.v.find((x) => x.startsWith("der Wirt")) ? "ist ROT" : "blieb grün"} · Mutante Jahr ohne Jahreszeit → ${f.v.find((x) => x.startsWith("keine Blüte")) ? "ist ROT" : "blieb grün"} · Mutante Wurf bei g = 0 → ${w.v.find((x) => x.startsWith("das Gesetz wirft")) ? "ist ROT" : "blieb grün"} · Meer Case 1 Sicht ÷ Morel ${p.aus.meer ? p.aus.meer.map((x) => x.join(":")).join(" ") : "—"} · Mutante Meer am Ostsee-Band → ${o.v.find((x) => x.startsWith("das Meer ist kein")) ? "ist ROT" : "blieb grün"}`); // prettier-ignore
        if (!ok) fehler.push("B12 PLANKTON: " + (p.v[0] || "eine Mutante fiel nicht"));
    }
    // B13 NETZ an der Quelle (ohne Browser): der Schwarm folgt der Primärproduktion über die Provinzen Rythers, der Wirt und der
    // Planet-Faden lesen das Netz — die Mutanten „der Schwarm ohne Netz“ (der Wirt liest den Bezug statt der Produktion) und „ein
    // Netz ohne Produktion“ (fischNetz bei fester Produktion) fallen beim Namen
    {
        const p = netzUrteil();
        const m = netzUrteil((t) => t.replace(/\.produktionTyp\(/g, ".planktonRef("));
        const f = netzUrteil(null, ({ G, T }) => ({ G, T: Object.assign({}, T, { fischNetz: (pp, F) => T.fischNetz(pp > 0 ? 100 : 0, F) }) })); // prettier-ignore
        const w = netzUrteil((t) => t.replace(/\.fischNetz\(J\.pp/g, ".fischNetz(100"));
        const ok = !p.v.length && m.v.some((x) => x.startsWith("der Schwarm ohne Netz")) && f.v.some((x) => x.startsWith("der Schwarm folgt")) && w.v.some((x) => x.startsWith("der Planet-Faden ohne Netz")); // prettier-ignore
        console.log(`  ${ok ? "✅" : "❌"} B13 NETZ an der Quelle: ${p.v.join(" · ") || `log Schwarm ↔ log Produktion r ${p.aus.r} über ${p.aus.saeulen} Säulen, Auftrieb ${p.aus.auf.toPrecision(3)} gegen offen ${p.aus.offen.toPrecision(3)} g/m², im Faden ${p.aus.faden.auf} gegen ${p.aus.faden.offen}`} · Mutante Schwarm ohne Netz → ${m.v.find((x) => x.startsWith("der Schwarm ohne")) ? "ist ROT" : "blieb grün"} · Mutante Netz ohne Produktion → ${f.v.find((x) => x.startsWith("der Schwarm folgt")) ? "ist ROT" : "blieb grün"} · Mutante Faden ohne Netz → ${w.v.find((x) => x.startsWith("der Planet-Faden ohne")) ? "ist ROT" : "blieb grün"}`); // prettier-ignore
        if (!ok) fehler.push("B13 NETZ: " + (p.v[0] || "eine Mutante fiel nicht"));
    }
    // B14 ZUG an der Quelle (ohne Browser, der Wirt in node): Lachs und Wal kommen in ihrem Monat ±1, der Lauf zeichnet das Fenster,
    // der Satz der Reise nennt die Wale — die Mutanten „der Lauf ohne Zug“ und „ein Zug ohne Jahreszeit“ (das Feld ohne Welle)
    // fallen beim Namen
    {
        const p = zugUrteil();
        const m = zugUrteil((t) => t.replace(/S\.lachs/g, "S.lachsNie"));
        const f = zugUrteil(null, (T) => Object.assign({}, T, { fischZug: (fl, me, j, F) => T.fischZug(fl && { ...fl, jahr: { amp: 0, gipfel: 0, spaet: 0 } }, { ...me, jahr: { amp: 0, gipfel: 0, spaet: 0 } }, j, F) })); // prettier-ignore
        const ok = !p.v.length && m.v.some((x) => x.startsWith("der Lauf ohne Zug")) && f.v.some((x) => x.startsWith("kein Zug in seinem Monat")); // prettier-ignore
        console.log(`  ${ok ? "✅" : "❌"} B14 ZUG an der Quelle: ${p.v.join(" · ") || `Lachs im Monat ${p.aus.lachs} (Feld 6,7), Wal am Futtergrund ${p.aus.walPol} (3,3), in den Tropen ${p.aus.walTropen} (10,8)`} · Mutante Lauf ohne Zug → ${m.v.find((x) => x.startsWith("der Lauf ohne")) ? "ist ROT" : "blieb grün"} · Mutante Zug ohne Jahreszeit → ${f.v.find((x) => x.startsWith("kein Zug")) ? "ist ROT" : "blieb grün"}`); // prettier-ignore
        if (!ok) fehler.push("B14 ZUG: " + (p.v[0] || "eine Mutante fiel nicht"));
    }
    // B15 SPEKTRUM an der Quelle (ohne Browser): vom Plankton bis zum Wal, Steigung −1 ±0,2 an 72 Säulen, der Faden und der Satz
    // lesen es — die Mutanten „eine Größenklasse“, „die Kette ohne Verlust“, „der Faden ohne Spektrum“, „der Satz ohne Spektrum“
    {
        const p = spektrumUrteil();
        const eine = spektrumUrteil(null, (T) => Object.assign({}, T, { fischSpektrum: () => ({ klassen: [[300, 1]], ppmr: 10, zelleUm: 0 }) }));
        const verlust = spektrumUrteil(null, (T) => Object.assign({}, T, { FISCH_GESETZ: Object.assign({}, T.FISCH_GESETZ, { netz: Object.assign({}, T.FISCH_GESETZ.netz, { provinzen: ((T.FISCH_GESETZ.netz || {}).provinzen || []).map((q) => [q[0], q[1], 1, q[3]]) }) }) })); // prettier-ignore
        const faden = spektrumUrteil((t) => t.replace(/spektrum: S &&/g, "spektrum: null &&"));
        const satz = spektrumUrteil((t) => t.replace(/pl\.spektrum\b/g, "pl.spektrumNie"));
        const fiel = (u, w) => u.v.some((x) => x.startsWith(w));
        const ok = !p.v.length && fiel(eine, "das Spektrum reicht nicht") && fiel(verlust, "das Spektrum fällt nicht") && fiel(faden, "der Planet-Faden ohne Spektrum") && fiel(satz, "der Satz ohne Spektrum"); // prettier-ignore
        const m = (u, w) => (fiel(u, w) ? "ist ROT" : "blieb grün");
        console.log(`  ${ok ? "✅" : "❌"} B15 SPEKTRUM an der Quelle: ${p.v.join(" · ") || `Steigung ${p.aus.min.toFixed(3)} … ${p.aus.max.toFixed(3)} (Median ${p.aus.median.toFixed(3)}) über ${p.aus.saeulen} Säulen, der Faden ${p.aus.faden} Klassen`} · Mutante eine Größenklasse → ${m(eine, "das Spektrum reicht nicht")} · Mutante Kette ohne Verlust → ${m(verlust, "das Spektrum fällt nicht")} · Mutante Faden ohne Spektrum → ${m(faden, "der Planet-Faden ohne Spektrum")} · Mutante Satz ohne Spektrum → ${m(satz, "der Satz ohne Spektrum")}`); // prettier-ignore
        if (!ok) fehler.push("B15 SPEKTRUM: " + (p.v[0] || "eine Mutante fiel nicht"));
    }
    // N1 an der lebenden Quelle (ohne Browser, der Wirt in node): das Boot des Anlegers folgt dem Spiegel — und die Mutante fällt
    // beim Namen: der beim Bau eingefrorene Spiegel (die Lage des Boots fest)
    {
        const { r } = wasserWirt(null);
        const n1 = anlegerFolgt(r);
        const fest = n1.zahl ? r._anlegerLage(r._anleger.get("probe").a.boot) : null;
        const m1 = anlegerFolgt(Object.assign(Object.create(r), { _anlegerLage: () => fest }));
        const ok1 = !n1.fehler && !!m1.fehler;
        console.log(`  ${ok1 ? "✅" : "❌"} N1 ANLEGER an der Quelle: ${n1.fehler || "das Boot folgt dem Spiegel " + JSON.stringify(n1.zahl)} · Mutante eingefrorener Spiegel → ${m1.fehler || "blieb grün"}`);
        if (!ok1) fehler.push("N1 ANLEGER (_anlegerLage/_anlegerTakt): " + (n1.fehler || "die Mutante fiel nicht"));
    }
    // N2 an der lebenden Quelle (ohne Browser, der Wirt in node): das Eis setzt nach Stefan mit Übergang ein — und jede Mutante
    // fällt beim Namen: die Summe des alten Übergangs, die des einfachen Stefan
    {
        const { r, G } = wasserWirt([1816, -6168]);
        const n2 = eisEinsatz(r, G);
        // die Mutanten: die Summe des alten Übergangs H = 20 (main bis spiegel-eis 2) und die des einfachen Stefan ohne Übergang
        const m2 = eisEinsatz(eisMutante(r, 0.695), G);
        const m3 = eisEinsatz(eisMutante(r, 0.22), G);
        const ok2 = !n2.fehler && !!m2.fehler && !!m3.fehler;
        console.log(`  ${ok2 ? "✅" : "❌"} N2 EIS an der Quelle: ${n2.fehler || "das Eis trägt nach der Feldregel " + JSON.stringify(n2.zahl)} · Mutante Summe von H = 20 (L × 0,695) → ${m2.fehler || "blieb grün"} · Mutante Summe des Stefan ohne Übergang (L × 0,22) → ${m3.fehler || "blieb grün"}`);
        if (!ok2) fehler.push("N2 EIS (gelaende-core eisDicke · _eisAt): " + (n2.fehler || "die Mutante fiel nicht"));
        // N3 DIE SCHOLLE SCHWIMMT (B18): der Körper steht am dicksten Tag des Sees auf der Oberkante, f/h am See 0,083 ± 20 %, am
        // Meer 0,108 ± 20 % (Archimedes, UNESCO EOS-80 1981: ρ 917 / 1000 / 1028 kg/m³); die Mutante „Körper im Spiegel“ (main bis
        // B18) fällt beim Namen, der Nerv `freibordHaelt` feuert an f = 0 und schweigt am Gesetz
        const n3 = freibordUrteil(r, G);
        const m4 = freibordUrteil(Object.assign(Object.create(r), { _eisAt: (x, z) => (r._eisAt(x, z) === null ? null : r._koerperWasser(x, z, -Infinity)) }), G); // prettier-ignore
        const ok3 = !n3.fehler && !!m4.fehler;
        console.log(`  ${ok3 ? "✅" : "❌"} N3 FREIBORD an der Quelle: ${n3.fehler || "die Scholle schwimmt " + JSON.stringify(n3.zahl)} · Mutante Körper im Spiegel → ${m4.fehler || "blieb grün"}`); // prettier-ignore
        if (!ok3) fehler.push("N3 FREIBORD (gelaende-core eisFreibord · _eisAt): " + (n3.fehler || "die Mutante fiel nicht"));
        // N4 DAS SCHOLLEN-FELD (B18): die Maske des Wasser-Stoffs (wasser-hydro `_eisDeckung`, dieselbe Rechnung in node) lässt an
        // 160 000 Orten die Lücke `meerSchollen` offen (± 35 %); Pfannkuchen, Jungeis, Packeis; der Nerv feuert an Packeis mit 10 % Rinnen
        const PK = require("./lib/welt-boot.cjs").fadenScope(["planet-core.js"]).__planetCore;
        const fr = (v) => v - Math.floor(v);
        const maske = (x, z, s) => {
            const px = x / s.D, pz = z / s.D, cx = Math.floor(px), cz = Math.floor(pz), fx = px - cx, fz = pz - cz;
            let f1 = 8, f2 = 8;
            for (let j = -1; j <= 1; j++)
                for (let i = -1; i <= 1; i++) {
                    const qx = cx + i, qz = cz + j;
                    const ux = fr(Math.sin(qx * 127.1 + qz * 311.7) * 43758.5453), uz = fr(Math.sin(qx * 269.5 + qz * 183.3) * 43758.5453); // prettier-ignore
                    const d = Math.hypot(i + ux * 0.7 + 0.15 - fx, j + uz * 0.7 + 0.15 - fz);
                    f2 = Math.min(f2, Math.max(f1, d));
                    f1 = Math.min(f1, d);
                }
            return (f2 - f1) * 0.5 > s.rand * 0.5 ? 1 : 0;
        };
        const n4 = [0.02, 0.15, 0.68].map((h) => {
            const s = PK.meerSchollen(h);
            let offen = 0;
            for (let k = 0; k < 160000; k++) offen += 1 - maske((k % 400) * s.D * 0.05, Math.floor(k / 400) * s.D * 0.05, s);
            return { h, luecke: +s.luecke.toFixed(3), offen: +(offen / 160000).toFixed(3), D: +s.D.toFixed(1), nerv: PK.schollenHaelt(s, h) }; // prettier-ignore
        });
        const prov = PK.schollenHaelt({ luecke: 0.1, D: 200, rand: 0.05 }, 0.68);
        const ok4 = n4.every((u) => Math.abs(u.offen / u.luecke - 1) <= 0.35 && !u.nerv) && !!prov;
        console.log(`  ${ok4 ? "✅" : "❌"} N4 SCHOLLEN-FELD: ${JSON.stringify(n4)} · Nerv provoziert → ${prov || "still"}`); // prettier-ignore
        if (!ok4) fehler.push("N4 SCHOLLEN-FELD (planet-core meerSchollen · wasser-hydro _eisDeckung)");
    }
    // R DER HANG an der lebenden Quelle (ohne Browser, der Wirt in node): 12 h Sturm reißen den offenen Hang, der Wald hält, trocken
    // geht nichts — und jede Mutante fällt beim Namen: der Bewuchs ohne Deckung (`_hangDeckung` 0: die Wurzel ohne Halt), der Hang
    // ohne Gesetz (`_hangTakt` leer, main bis hang-halt)
    {
        const sturm = hangLauf({ regen: 1 });
        const trocken = hangLauf({ regen: 0, fremd: sturm.gesandt });
        const r0 = hangUrteil(sturm, trocken);
        // R2 die Rutschung reist: B empfängt die Akte von A und trägt A's Edit-Karte; die Mutanten — die Rutschung schreibt direkt
        // (der Hang vor dem Akt: `_feldAkt` „hang“ wirkt nur am Ort, nichts reist) und das Wirken ohne Grund (ein zweiter Akt
        // gräbt einen zweiten Abriss) — fallen beim Namen
        const reist = hangReistUrteil(sturm, trocken);
        const direkt = hangLauf({ regen: 1, deckel: 3, mutiere: (w) => Object.assign(Object.create(w), { _feldAkt(akt, ...a) { return akt.art === "hang" ? this._hangWirkt(akt.x, akt.z, akt.w) : w._feldAkt.call(this, akt, ...a); } }) }); // prettier-ignore
        const mr1 = hangReistUrteil(direkt, trocken);
        const ohneGrund = Object.assign(Object.create(trocken.wirt), {
            _hangWirkt(x, z, w) {
                const aus = {};
                this._terrainSaatY(x, z, true, aus);
                return this._hangRutscht({ x, z, tan: aus.hang || 0 }, w);
            },
        });
        const mr2 = reist ? null : hangReistUrteil(sturm, trocken, ohneGrund);
        // R2 DIE LAGE DER SEITE (heil-mp-akte, gate:mp-sync (e) „edits VERSCHIEDEN“ bei gleicher Zahl): B trägt eine andere Lage als
        // A — die Fläche 0,5 m höher, wie unter einem Erdbau eines Orts oder einer Hydro-Kachel, die nur B schon trägt — und
        // empfängt dieselben Akte; die Rutschung misst auf Saat, Gesetz und Edit-Karte, B trägt A's Edit-Karte Byte für Byte.
        // Die Mutante: die Rutschung misst auf der Lage der Seite (`_voxelSurfaceY`, main bis heil-mp-akte) → ZWEI WELTEN
        const lageB = (w) => Object.assign(Object.create(w), { _voxelSurfaceY: (x, z) => w._voxelSurfaceY(x, z) + 0.5 });
        const anders = hangLauf({ regen: 0, fremd: sturm.gesandt, mutiere: lageB });
        const lage0 = reist ? null : hangReistUrteil(sturm, anders);
        const lage = lage0 && "LAGE DER SEITE: B mit 0,5 m anderer Fläche — " + lage0 + " — Täter `_hangRutscht`: die Rutschung misst auf der Lage der Seite (`_voxelSurfaceY`), nie auf Saat und Edit-Karte"; // prettier-ignore
        const flaecheSeite = (w) => {
            const m = lageB(w);
            m._terrainSaatY = function (x, z, d, aus) {
                return aus ? w._terrainSaatY(x, z, d, aus) : this._voxelSurfaceY(x, z);
            };
            return m;
        };
        const mr3 = reist ? null : hangReistUrteil(sturm, hangLauf({ regen: 0, fremd: sturm.gesandt, mutiere: flaecheSeite }));
        const okR2 = !reist && !lage && /^RUTSCHUNG REIST NICHT/.test(mr1 || "") && /^ZWEI ABRISSE/.test(mr2 || "") && /^ZWEI WELTEN/.test(mr3 || "");
        console.log(`  ${okR2 ? "✅" : "❌"} R2 HANG reist: ${reist || lage || "A " + sturm.zahl.rutsche + " Akte „hang“ → B dieselben " + sturm.zahl.edits + " Edits, Byte für Byte, auch mit 0,5 m anderer Lage; jeder Akt zweimal: nichts"} · Mutante Fläche der Seite → ${mr3 || "blieb grün"} · Mutante Rutschung direkt → ${mr1 || "blieb grün"} · Mutante Wirken ohne Grund → ${mr2 || "blieb grün"}`); // prettier-ignore
        if (!okR2) fehler.push("R2 HANG reist (_hangTakt · _feldAkt „hang“ · _hangWirkt): " + (reist || "die Mutante fiel nicht"));
        const m1 = hangUrteil(hangLauf({ regen: 1, mutiere: (w) => Object.assign(Object.create(w), { _hangDeckung: () => 0 }), deckel: 12 }), null);
        const m2 = hangUrteil(hangLauf({ regen: 1, mutiere: (w) => Object.assign(Object.create(w), { _hangTakt: () => false }) }), null);
        const ok = !r0 && /^WURZEL OHNE HALT/.test(m1 || "") && /^KEIN ABTRAG/.test(m2 || "");
        console.log(`  ${ok ? "✅" : "❌"} R HANG an der Quelle: ${r0 || "12 h Sturm: " + JSON.stringify(sturm.zahl) + " · trocken " + trocken.gesandt.length + " eigene Rutschungen"} · Mutante Bewuchs ohne Deckung → ${m1 || "blieb grün"} · Mutante Hang ohne Gesetz → ${m2 || "blieb grün"}`); // prettier-ignore
        if (!ok) fehler.push("R HANG (gelaende-core HANG · _hangTakt · _hangRutscht): " + (r0 || "die Mutante fiel nicht"));
    }
    // die Teile zusammen urteilen wie das Ganze: der grüne Befund in zwei Teilen bleibt grün, jede Zahl wie vorher (die Zeile
    // trägt [Quellen aus 2 Teilen, Breite p50, max, die abweichenden Felder, die erste Röte])
    {
        const q = gut.quelle;
        const halb = (k) => (k === "huelle0" || k === "regionen" || k === "kacheln" ? q[k] : null);
        const a = {},
            z = {};
        for (const k of Object.keys(q)) if (typeof q[k] === "number") {
                a[k] = Math.ceil(q[k] / 2);
                z[k] = q[k] - a[k];
            } else a[k] = z[k] = halb(k);
        Object.assign(a, { teil: { k: 0, n: 2 }, breiten0: [2, 2.75], tiefen0: [0.31, 0.33], buckelMax: 0 });
        Object.assign(z, { teil: { k: 1, n: 2 }, breiten0: [1.9], tiefen0: [0.3], buckelMax: 0 });
        const m = quellTeileVereinen([a, z]);
        const fehlt = [
            "quellen",
            "gespeist",
            "imKanal",
            "spruenge",
            "trocken",
            "querschnitte",
            "unsichtbar",
            "phantom",
        ].filter((k) => m[k] !== q[k]);
        const v = urteil(Object.assign(kopie(), { quelle: m }));
        const ok = !fehlt.length && !v.length && m.breiteP50 === 2 && m.breiteMax === 2.75 && m.tiefeMax === 0.33;
        console.log(
            `  ${ok ? "✅" : "❌"} die Teile zusammen urteilen wie das Ganze ${JSON.stringify([m.quellen, m.breiteP50, m.breiteMax, fehlt, v[0]])}`
        );
        if (!ok) fehler.push("die Teile urteilen anders als das Ganze");
    }
    taeterFaelle(taeter.map(([n, m]) => [n, m, { test: (x) => x.startsWith(n) }]), urteil, { fehler, gruen: gut });
    selbsttestEnde(fehler);
}

if (SELBSTTEST) selbsttest();
else lauf();

// DIE TEILE DER QUELL-PROBE: so viele Seiten nebeneinander (WASSER_QUELL_TEILE, Vorgabe 3 — am Läufer vier Kerne, die
// Seite der Wand rechnet daneben ihre übrigen Proben); 1 = alles in einer Seite. Jeder Teil k ≥ 1 in einem EIGENEN Kontext:
// die Welt laden, der Strom ans Ufer der Orte der Wand (EINE Quelle der Orte für jede Seite), dann die Quellen seines Teils in
// den Kacheln der Probe (`QUELL_KACHELN`, jede Seite stellt sie selbst her).
const QUELL_TEILE = Math.max(1, Number(process.env.WASSER_QUELL_TEILE) || 3);
async function quellTeil(browser, server, k, orte) {
    const kontext = await browser.createBrowserContext();
    try {
        const pg = await kontext.newPage();
        await nullRenderer(pg);
        await server.zeige(pg, 120000);
        await wasserDa(pg, false);
        await pg.evaluate((u) => window.__wasserStrom(u, 0.6), orte.see.ufer);
        return await quellProbe(pg, orte, { k, n: QUELL_TEILE });
    } finally {
        await kontext.close();
    }
}
// die Welt steht mit ihrer Hydrosphäre (und mit `bild` ihrem Renderer: auf dem Hardware-Adapter steht die Hydrosphäre vor dem
// Backend, und `__wasserBild` riss „render() called before the backend is initialized"), die Proben sind installiert
async function wasserDa(pg, bild) {
    await pg.waitForFunction(
        (bild) =>
            r &&
            typeof r._gameLoopTick === "function" &&
            st.hydrosphere &&
            st.hydrosphere.ready &&
            (!bild || st.rendererReady),
        { timeout: 600000, polling: 250 },
        bild
    );
    await pg.evaluate(WASSER_INSTALL);
    // DAS WETTER DER WAND (Wand 3, R9): das Wort des Spielers „sonnig", trocken — der Regen hebt See und Fluss (wetter.K3, P4
    // misst ihn eigens); nie das Wetter des Starts
    await pg.evaluate(() => (r._setWeather("sunny", "human"), r._naesseTakt(1e6)));
}
// die Quellen eines Teils `teil` ({ k, n }, null: alle) in den Kacheln der Probe
const quellProbe = (pg, orte, teil) =>
    pg.evaluate(
        (o, t, kacheln) => window.__wasserQuelle({ alle: true, bach: o.bach, teil: t, kacheln }),
        orte,
        teil,
        QUELL_KACHELN
    );

async function lauf() {
    const fs = require("fs");
    const path = require("path");
    const BILD = process.argv.includes("--bild");
    const ECHT = process.argv.includes("--echt");
    const annotation = (x) => process.env.GITHUB_ACTIONS && console.log(`::error title=wasser-leben${BILD ? ":bild" : ""}::${x}`);
    const PORT = Number(process.env.WASSER_LEBEN_PORT || 4623);
    const server = statikServer();
    await server.lausche(PORT);
    const browser = await starteBrowser({
        art: BILD ? (ECHT ? "echt" : "linse") : "null",
        headless: !ECHT,
        frist: 900000,
    });
    const page = await browser.newPage();
    if (BILD) await page.setViewport({ width: 640, height: 360 });
    if (!BILD)
        await nullRenderer(page);
    let befund = { hashSin: hashSin() };
    let exit = 1;
    try {
        await server.zeige(page, 120000, `index.html${BILD && !ECHT ? "?holz=kienspan" : ""}`);
        // Das Bild wartet auch auf den Renderer (`rendererReady`, renderer.init() durch)
        await wasserDa(page, BILD);
        if (BILD) {
            const ordner = argOpt("--bilder", null);
            befund.bild = await page.evaluate((png) => window.__wasserBild({ png }), !!ordner);
            // B7: der Befund trägt die Zahl der gelesenen Programme und ihre Lecks, nie das WGSL
            const fr = befund.bild.fragmente || [];
            Object.assign(befund.bild, { fragmente: fr.length, lecks: fr.flatMap(tslLecks) });
            // B10: der Spiegel-Pass über der See ohne stehendes Feld (`__wasserSpiegel`, wasser-linse.cjs)
            befund.bild.spiegel = await page.evaluate(() => window.__wasserSpiegel());
            befund.regen = await page.evaluate(() => window.__wasserRegen({}));
            befund.licht = await page.evaluate(() => window.__wasserLicht({}));
            befund.ferne = await page.evaluate(
                async () => window.__wasserDamm({ fluss: (await window.__wasserOrte({})).fluss, ferne: true })
            );
            // B16: der Fluss am Mess-Ort `ufer` gegen den Himmel über ihm, 12:30, Auge 1,7 m (`__wasserHimmel`) — zuletzt (die
            // Bühne hält Uhr, Wetter und Saison bis zum Ende der Seite). Erst im Holz kienspan dieser Seite, dann in einer Seite mit
            // dem Holz des Geräts (ohne Wort, wie das Spiel startet; 960 × 540 wie `werkbank bild`) im Sommer und im Frühling: an
            // 10eafeca maß kienspan das Wasser grün, das Bild des Spiels am selben Ort (`bild:ufer@0.52`) trug es weiß
            const UFER = require("../spec/profiband/haushalt.json").messorte.find((m) => m.id === "ufer");
            const AUSGABE = require("./lib/ausgabe-aufnahme.cjs").AUSGABE_INSTALL;
            const amUfer = (pg, saison) =>
                pg.evaluate((o) => window.__wasserHimmel(o), {
                    spieler: UFER.spieler,
                    blick: UFER.blick,
                    spiegel: UFER.beleg.spiegel,
                    uhr: 0.52,
                    saison,
                });
            await page.evaluate(AUSGABE);
            befund.bild.himmel = [Object.assign(await amUfer(page, "sommer"), { bei: "kienspan sommer" })];
            const geraet = await browser.newPage();
            try {
                await geraet.setViewport({ width: 960, height: 540 });
                await server.zeige(geraet, 120000, "index.html");
                await wasserDa(geraet, true);
                await geraet.evaluate(AUSGABE);
                for (const saison of ["sommer", "fruehling"])
                    befund.bild.himmel.push(Object.assign(await amUfer(geraet, saison), { bei: "geraet " + saison }));
            } finally {
                await geraet.close();
            }
            for (const k of ["png60", "png3600", "pngKammRuhig", "pngKammSturm"]) {
                if (ordner && befund.bild[k]) {
                    fs.mkdirSync(ordner, { recursive: true });
                    pngDatei(path.join(ordner, `wasser-bild-${k.slice(3).toLowerCase()}.png`), befund.bild[k]);
                }
                delete befund.bild[k];
            }
        } else {
            // DIE ORTE AUS DER WELT (K16, `__wasserOrte`): See, Ostufer, Fluss, Bach und Küste nächst der Mess-Wiese —
            // die Literale der alten Welt (der See −944/−640, der Bach −856/−1160) lagen nach der Landform im Trockenen.
            const ORTE = await page.evaluate(() => window.__wasserOrte({}));
            befund.orte = ORTE;
            console.log("  Orte aus der Welt: " + JSON.stringify(ORTE));
            if (!ORTE.see || !ORTE.fluss || !ORTE.bach || !ORTE.kueste)
                throw new Error("die Welt trägt keinen See, Fluss, Bach oder keine Küste nächst der Mess-Wiese");
            // Die Welt an das Ostufer des Sees streamen (`__wasserStrom`, Sync-Bau, Worker ausgehängt — wie der Playtest):
            // die Wasser-Zellen der Chunks sind ein Leser der Körper-Wahrheit von gestern.
            await page.evaluate((u) => window.__wasserStrom(u, 0.6), ORTE.see.ufer);
            // DIE QUELL-PROBE IN TEILEN (K61 CI-Diät): sie trägt 87 % der Wand (328 Quellen in den 12 Kacheln der Probe, je
            // Quelle der Ring ihrer Chunks synchron gebaut, CI-Median 299 s der ganzen Wand) auf EINEM Faden. Die Teile 1..n-1
            // fahren in eigenen Kontexten nebeneinander (je eine Welt, dieselben Orte, derselbe Strom ans Ufer), Teil 0 in
            // dieser Seite an seinem Platz; jede Seite misst genau `QUELL_KACHELN`, das Ganze urteilt über dieselben Quellen
            // wie EIN Lauf, jeder Teil genau einmal.
            // `--nur a,b`: nur diese Proben (Werkbank-Fragen; das Gate fährt alle)
            const nur = argOpt("--nur", null);
            const NUR = nur && new Set(nur.split(","));
            const soll = (n) => !NUR || NUR.has(n);
            const teilen = soll("quelle") && QUELL_TEILE > 1;
            const helfer = teilen
                ? Array.from({ length: QUELL_TEILE - 1 }, (_, i) =>
                      quellTeil(browser, server, i + 1, ORTE).catch((e) => ({
                          fehler: `Teil ${i + 1}/${QUELL_TEILE} der Quell-Probe: ${fehlerText(e).split("\n")[0]}`,
                      }))
                  )
                : [];
            if (soll("fluss")) befund.fluss = await page.evaluate(() => window.__wasserFluss());
            if (soll("koerper"))
                befund.koerper = await page.evaluate(
                    (o) => window.__wasserKoerper({ see: o.see.mitte, start: o.see.ufer, ziel: o.see.mitte, meer: o.meer, fluss: o.fluss }),
                    ORTE
                );
            // am See der Mess-Wiese: die Höhlen darunter und daneben, das Gefährt (D10, W-W2)
            if (soll("hoehle")) befund.hoehle = await page.evaluate(() => window.__wasserHoehle({}));
            if (soll("wagen"))
                befund.wagen = await page.evaluate(
                    (o) => window.__wasserWagen({ see: o.see.mitte, mitte: o.see.mitte, ufer: o.see.ufer }),
                    ORTE
                );
            if (soll("ufer"))
                befund.ufer = await page.evaluate((o) => window.__wasserUfer({ ort: [o.fluss.x, o.fluss.z] }), ORTE);
            if (soll("uferFarbe")) befund.uferFarbe = await page.evaluate(() => window.__wasserUferFarbe({}));
            // die Bank am Fluss der Mess-Wiese (die Stichprobe ist das Gesetz dort, nie der Streaming-Stand)
            if (soll("bank"))
                befund.bank = await page.evaluate((o) => window.__wasserBank({ ort: [o.fluss.x, o.fluss.z] }), ORTE);
            // (sie stellt die Welt an den See und an die Küste): die Leser der EINEN Wahrheit
            if (soll("leser"))
                befund.leser = await page.evaluate((o) => window.__wasserLeser({ orte: [o.see.ufer, o.kueste], kueste: o.kueste, meer: o.meer }), ORTE);
            if (soll("mutation"))
                befund.mutation = await page.evaluate((o) => window.__wasserMutation({ ort: o.see.ufer }), ORTE);
            // K4 Staffel 2 über die Karte: die Läufe, die Mutation an Zufalls-Orten, die Strömung an Fluss-Orten
            if (soll("laeufe")) befund.laeufe = await page.evaluate(() => window.__wasserLaeufe());
            for (const [art, fluss, n] of [["ueberall", false, 5], ["treibt", true, 4]])
                if (soll(art)) befund[art] = await page.evaluate((fluss, n) => window.__wasserKarte({ fluss, n }), fluss, n);
            // zuletzt (sie bauen die Chunks an jeder Quelle und am Bach selbst): das gezeichnete Wasser gegen den Körper
            if (soll("quelle")) {
                const teil0 = await quellProbe(page, ORTE, teilen ? { k: 0, n: QUELL_TEILE } : null);
                befund.quelle = teilen ? quellTeileVereinen([teil0, ...(await Promise.all(helfer))]) : teil0;
            }
            if (soll("bach"))
                befund.bach = await page.evaluate((o) => window.__wasserBach({ x: o.bach.x, z: o.bach.z }), ORTE);
            if (soll("see"))
                befund.see = await page.evaluate((o) => window.__wasserSee({ fenster: o.see.fenster }), ORTE);
            // E7 vor dem Graben (er schneidet den Fluss): das Eis trägt jeden Körper am Spiegel — an der Mess-Wiese der Station,
            // am See, am Fluss und am Bach
            if (soll("eis"))
                befund.eis = await page.evaluate(
                    (o) =>
                        window.__wasserEis({
                            orte: [["see", o.see.ufer], ["mess", o.mess], ["fluss", [o.fluss.x, o.fluss.z]], ["bach", [o.bach.x, o.bach.z]]],
                        }),
                    ORTE
                );
            // G9 nach den Proben am Meer (sie taktet die Welt 400-mal, die Gezeit der Küste liefe sonst vor E5 und K5 weiter — dort
            // stand das Meer trocken): der Halter der Hydro-Kacheln am Fluss des Damms
            if (soll("halter")) befund.halter = await page.evaluate((f) => window.__wasserHalter({ fluss: f }), ORTE.fluss);
            // ganz zuletzt (sie schneiden und schütten die Welt): der Graben am Fluss (F3), 60 m stromab der Damm (gelaende.K2)
            if (soll("graben")) {
                await page.evaluate((f) => window.__wasserStrom([f.x, f.z], 0.6), ORTE.fluss);
                befund.graben = await page.evaluate((f) => window.__wasserGraben({ fluss: f }), ORTE.fluss);
            }
            if (soll("damm")) befund.damm = await page.evaluate((f) => window.__wasserDamm({ fluss: f }), ORTE.fluss);
            // K12 SELBSTTEST (Richter-Entscheid 25.11.), ganz zuletzt (er stellt den Träger der Gezeit): beim niedrigsten Niedrigwasser
            // des Gesetzes (gelaende-core `GEZEIT_TIEF`) steht die Linse mit trocken 0, und der Spiegel ohne die Gezeit fällt ROT
            if (soll("leser"))
                befund.leserEbbe = await page.evaluate(async (o) => {
                    const r = window.anazhRealm;
                    r._gezeitStand = () => window.__gelaendeCore.GEZEIT_TIEF;
                    r._pegelTakt();
                    try {
                        const a = { orte: [o.kueste], kueste: o.kueste, meer: o.meer };
                        return { echt: await window.__wasserLeser(a), mutant: await window.__wasserLeser(Object.assign({ ohneTide: true }, a)) };
                    } finally {
                        delete r._gezeitStand;
                        r._pegelTakt();
                    }
                }, ORTE);
        }
        const v = urteil(befund);
        console.log(JSON.stringify(befund, null, 1));
        // die Zahlen von B8 und B9 vor dem Urteil (der Probe-Post trägt die letzten Zeilen, nie das JSON)
        const [k, so, sp] = [befund.bild && befund.bild.kamm, befund.bild && befund.bild.sonne, befund.bild && befund.bild.spiegel];
        const lagen = (befund.bild && Array.isArray(befund.bild.himmel) && befund.bild.himmel) || [];
        if (k || so || sp)
            console.log(
                `\n  ${v.some((x) => /^B(8|9|10|16)/.test(x)) ? "❌" : "✅"} B8 Weißkappe: Flaute ${k ? (k.ruhig.hellAnteil * 100).toFixed(2) : "–"} % · Wind 0,8 ${k ? (k.sturm.hellAnteil * 100).toFixed(2) : "–"} % der See` +
                    ` · B9 Glanz der Zenit-Sonne: frei ${so ? so.frei : "–"} · hinter dem Grat ${so ? so.grat : "–"} (Luma-Mittel der Mitte)` +
                    ` · B10 Spiegel ohne Feld: deckt ${sp ? sp.deckt : "–"} der See` +
                    lagen
                        .map(
                            (hi) =>
                                ` · B16 Ufer 12:30 ${hi.bei} (Holz ${hi.holz || "–"}${hi.eis && hi.eis.tragend ? `, EIS trägt ab ${hi.eis.traegtAbM} m, Schnee des Gesetzes ${hi.eis.schnee ?? "–"} ab ${hi.eis.schneeAbM ?? "–"} m, unter Neuschnee Luma ${hi.neuschnee ? hi.neuschnee.luma : "–"}` : ""}): Wasser Luma ${hi.wasser ? hi.wasser.luma : "–"} · Sättigung ${hi.wasser ? hi.wasser.satt : "–"}` +
                                ` gegen Himmel ${hi.himmel ? hi.himmel.luma : "–"} · ${hi.himmel ? hi.himmel.satt : "–"}` +
                                ` (${hi.wasserPx ?? "–"} · ${hi.himmelPx ?? "–"} Pixel${hi.fehler ? ", " + hi.fehler : ""})`
                        )
                        .join("")
            );
        // in der CI auch als Annotation (die Check-Run-API trägt sie ohne Log-Rechte): K16 — das Bild war dort rot
        // und lokal grün, der Täter stand nur im Log
        if (v.length) {
            console.log(`\nWASSER-LEBEN ROT (${v.length}):`);
            for (const x of v) console.log("  ❌ " + x);
            v.forEach(annotation);
        } else console.log("\nWASSER-LEBEN GRÜN");
        exit = v.length ? 1 : 0;
    } catch (e) {
        // der Stapel nennt die Zeile, die las (aus der Seite: die Probe `__wasser*` oder der Stamm), nie nur die Meldung
        console.log("WASSER-LEBEN ABBRUCH:", (e && (e.stack || e.message)) || e);
        annotation(`ABBRUCH ${fehlerText(e).split("\n")[0]}`);
        exit = 1;
    } finally {
        await browser.close().catch(() => {});
        server.close();
    }
    process.exit(exit);
}
