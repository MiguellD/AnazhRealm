// Stationen der Gruppe II (src/g2.js). Format und Regeln: punkte/punkte.cjs (Kopf).
// Erfasst: (w5-s2-g2) die Staffel 2 von affekt.K4 (GPU-Probe) · affekt.K5 · haar.K4 · luftwasser.K3 · luftwasser.K4 (headless); jedes Kriterium mit Punkten am Kopf (tiere.K1 · tiere.K3 · oekologie.K5 · mensch.K2 · mensch.K3), mensch.K4 (Zweig w3v-leib-menge), luftwasser.K1 (Zweig vogel-zensus), luftwasser.K2#1 (Zweig w3s-schwarm) und #2 (Zweig w3u-leittier), luftwasser.K5 (Zweig schwarm), mensch.K5#1, vegetation.K2#1 (Zweig boe-zeit), vegetation.K1 und K5 (Zweig w3w-wald) und jedes der
// Messschuld M30–M43 (M40 mensch.K1 · M41 vegetation.K4 · M42 tiere.K3); kein Stau-Zweig kippt ein Kriterium der Gruppe II. Dazu
// (p3-stationen-g12) luftwasser.K3 und K4 über die Welt-Probe der Gruppe I, haar.K3 (headless) und haar.K5 (GTX).
// Was sich nicht als Station fassen lässt, steht in `fehlt` (befehl: null, grund beim Namen) — die Liste der Stationen
// bleibt dadurch lauffähig (pruefeStationen verlangt je Eintrag ein argv).
"use strict";
const PW = require("./proben-welt.cjs"); // die Proben der Welt in der Sitzung (tiere.K5#1)
const { jsonZeile } = require("../hilfe.cjs");
const { seiteProbe } = require("./seite.cjs");

// die Zeile „  ✅|❌ <probe> {…}" der Kreatur-Linse (diag-kreatur-takt.cjs, padEnd 9)
const probeZeile = (stdout, probe) => jsonZeile(stdout, new RegExp("^\\s*(✅|❌) " + probe + "\\s"));

// vegetation.K4 #1 + #2 (Zwillinge, EIN Lauf; Zweig proben-leib, stationen/seite.cjs): W9 von gate:haus-welt `--phasen=grund
// --bild` in der Welt der Sitzung — `proben`, die Seiten-Funktion der Linse, mit ihren Phasen grund · bild · start (das Start-Dorf
// erwacht im Takt der Welt, je Box des Körper-Satzes zwei Blicke aus dem Ausgabe-Pfad, je Haus Third, das Haus des Spielers über
// die Werkstatt, See und Fluss der Mess-Wiese je Ego und Third), die Bilder neben {AUS} (<AUS>-grund-<i>-<j>-<art>-<v>.png), das
// JSON nach {AUS} wie die Linse (HAUS_WELT_JSON). Bis 29.10. der eigene Boot der Linse (6–8 Soll-Minuten).
// DER ORT (w4-ssa-C): der Genesis-Ort, wie im eigenen Boot der Linse — nur dort erwacht das Start-Dorf (`_startDorfFaellig`);
// die Sitzung stellt vor dem Deckel um (probeOrt liest das `umstellen` unten), die Probe findet ihn warm. Bis dahin stand sie an der
// Mess-Wiese, 1,1 km davon: die Phase start wartete ihren Deckel ab (1200 Gänge), W9 Waise noch einmal (1800), kein Haus des
// Start-Dorfs stand im Bild — GTX b4bcf19c ≥ 90 s. DIE SCHÜSSE (w4-ssa-C): nur, was eine Zahl liest — je Box-Blick die Maske des
// Bodens (ohne Büschel an der Box ist sie das Bild des Blicks: G und O wären dasselbe Bild, der Halm 0), Third nur mit Büscheln an
// den Boxen, die Gegenprobe und je Wasser-Blick vier; das Innen-Bild (W10) misst siedlung.K1#2. 404 → 112 Aufnahmen (43 Häuser).
// DER SPIEGEL ALS UNTERSCHIED (Vorarbeiter 10, 17.11.; Radeon 7de938ab vegetation.K4#2: Spiegel 0 · Halm 0 · Boden 0 in allen vier
// Wasser-Blicken, die Gegen-Zählung daneben 7 355 / 24 372 / 20 202 / 61 919 px; am 29.10. Spiegel 41 180, seit e6f0cf7e 0): die Maske
// der Linse färbt `state.hydroSurfaceMaterial` (einen Stoff, der das Wasser im Bild nicht mehr zeichnet — es zeichnen `wasserSatz`,
// `farWater`, `chunk-water-*`, die Hydrosphäre) und fand 0 px. Die Station fragt das Wasser so, wie die Klassen-Maske der Abnahme es
// zählt: jedes sichtbare Wasser-Netz (dieselbe Regel wie ausgabe-aufnahme), ein Schuss mit ihm, einer ohne — Spiegel ist jeder Pixel,
// den das Wasser ändert (die Schwelle der Linse, `anders` > 18); dieselben Netze verbirgt der Blick danach (G, O, Maske des Bodens).
// Steht die alte Maske nicht mehr in der Linse, wirft die Probe beim Namen (UNGEMESSEN), nie ein stilles Weiter. (In der Art: die Probe
// trägt keine freien Namen außer H, fs, path, require — seite.cjs `seiteProbe`.)
async function vegetationK4Seite(H) {
    const D = H.quelle("scripts/diag-haus-welt.cjs", ["proben"]);
    const MASKE_ALT = /const Wm = await maske\(s\.hydroSurfaceMaterial, \(\) => TSL\.vec3\(0, 0, 1\), \[\]\);\s*s\.scene\.traverse\(\(m\) => m\.isMesh && m\.material === s\.hydroSurfaceMaterial && wasser\.push\(m\)\);/;
    const MASKE_NEU =
        "s.scene.traverseVisible((m) => m.isMesh && (m.userData.isHydrosphere || m.material === s.hydroSurfaceMaterial || /^(wasserSatz|farWater|chunk-water-)/.test(r._taeterKlasse(m))) && wasser.push(m)); const [Wg, Wo] = [await schuss([], []), await schuss(wasser, [])]; const Wm = new Uint8Array(Wg.length); for (let k = 0; k < Wg.length; k += 4) if (anders(Wg, Wo, k)) Wm[k + 2] = 255;";
    if (!MASKE_ALT.test(String(D.proben))) throw new Error("diag-haus-welt proben: die Wasser-Maske steht nicht mehr, wie die Station sie heilt (MASKE_ALT)");
    const proben = String(D.proben).replace(MASKE_ALT, MASKE_NEU);
    const WA = require(path.resolve("scripts/lib/wasser-linse.cjs")).WASSER_INSTALL;
    await H.ruf("/fenster", { w: 640, h: 360 });
    await H.frist();
    await H.ruf("/umstellen", { ort: "genesis", sicht: "ego" });
    await H.seite("await window.__weltStehtNach(() => { try { r._gameLoopTick(performance.now()); } catch (e) {} });\n" + WA + "\nreturn 1;");
    H.schritt("welt");
    const o = await H.seite("return await (" + proben + ")([\"grund\", \"bild\", \"start\"]);");
    H.schritt("grund");
    const bild = (x, name) => {
        for (const [v, png] of [].concat(x.png || []).entries()) H.WB.pngDatei(H.aus + "-" + name + "-" + v + ".png", png);
        if (x.png) x.png = name;
    };
    const w = (o && o.w9) || {};
    (w.haeuser || []).forEach((h, i) => {
        (h.koerper || []).forEach((b, j) => bild(b, "grund-" + i + "-" + j + "-" + b.art));
        if (h.third) bild(h.third, "grund-" + i + "-third");
    });
    for (const x of w.wasser || []) for (const z of x.blicke || []) bild(z, "wasser-" + x.ort + "-" + z.sicht);
    fs.writeFileSync(H.aus, JSON.stringify(o, null, 1));
    console.log("W9 " + (w.haeuser || []).length + " Häuser · Bild " + w.bild + " · Wasser " + (w.wasser || []).length + " · vom Spieler gesetzt " + (w.haeuser || []).filter((h) => h.spieler).length + (o && o.fehler ? " · " + o.fehler : ""));
    return 0;
}
const VEGETATION_K4 = seiteProbe(90, vegetationK4Seite, {
    mutiert: true,
});

// R6 der Tier-Gesetze (Zweig tier-gesetz-k5): Kern, Kreatur-Stamm, Leben-Feld, Leib und die Kreatur-Linse
const KREATUR = [
    "tetrapoda-core.js",
    "stamm/kreatur-*.js",
    "stamm/feld-leben.js",
    "stamm/daten.js",
    "stamm/koerper-leib.js",
    "scripts/diag-kreatur-takt.cjs",
    "scripts/diag-kreatur-leben.cjs",
    "scripts/lib/kreatur-proben.cjs",
    "scripts/lib/welt-boot.cjs",
];

// DAS URTEIL DES KREISES (tiere.K5#1, proben-welt.cjs `tierKreis`): je Sicht die Zeile `KREIS-<sicht>`; GRÜN nur, wenn JEDE Sicht ≥ 3
// Tiere ≥ 200 px der Klassen-Maske tier zählt, über ≥ 600 Spiel-s, in ihrer Sicht, und keines im Blick erschien
function kreisUrteil(j, lauf) {
    const K = ["ego", "third"].map((s) => [s, jsonZeile(lauf.stdout, new RegExp("^KREIS-" + s + " "))]);
    const fehlt = K.filter(([, k]) => !k || !Array.isArray(k.gesehen));
    if (fehlt.length) return { gruen: false, zahl: "keine KREIS-Zeile in " + fehlt.map(([s]) => s).join(", ") + " (Exit " + lauf.exit + ")" };
    const gut = (s, k) => k.gesehen.length >= 3 && k.imBlick === 0 && k.spielS >= 600 && k.sicht === { ego: "first", third: "third" }[s];
    return {
        gruen: K.every(([s, k]) => gut(s, k)),
        zahl: K.map(([s, k]) => s + " (" + k.sicht + ") " + k.gesehen.length + " Sichtungen in " + k.spielS + " Spiel-s (" + k.gesehen.map((g) => g.join(" ")).join(" · ") +
            "), " + k.pruefungen + " Prüfungen, " + k.masken + " Masken, Bestand bis " + k.max + ", im Blick erschienen " + k.imBlick).join(" | "),
    };
}
// die Roh-Ausgabe des Kreises für die Proben der Station: zwei Zeilen `KREIS-<sicht>`, `f(k, sicht)` verändert je Sicht
function kreisRoh(f = (k) => k) {
    const k0 = {
        ego: { sicht: "first", spielS: 600, pruefungen: 600, masken: 41, imBlick: 0, max: 9, gesehen: [["deer", "412 px", "38 m", "51 s"], ["wolf", "260 px", "44 m", "203 s"], ["deer", "1290 px", "21 m", "388 s"]] },
        third: { sicht: "third", spielS: 601, pruefungen: 600, masken: 57, imBlick: 0, max: 11, gesehen: [["deer", "233 px", "51 m", "17 s"], ["bear", "905 px", "27 m", "160 s"], ["fox", "214 px", "12 m", "322 s"], ["deer", "618 px", "33 m", "540 s"]] },
    };
    return ["ego", "third"].map((s) => "KREIS-" + s + " EXIT=0 (41.2 s Wanduhr, Zeitraffer 10 Takte je Bild, Prüfung je 1 Spiel-s) " + JSON.stringify(f(JSON.parse(JSON.stringify(k0[s])), s))).join("\n");
}

// der Schwarm (luftwasser.K5): das Gesetz, der Takt und sein Zeichner, die Bühne und der Draw-Zähler der Werkbank
const SCHWARM = [
    "tetrapoda-core.js",
    "stamm/kreatur-leben.js",
    "stamm/dirigent-takt.js",
    "stamm/stoff-instanz.js",
    "stamm/siedlung-satz.js",
    "scripts/werkbank.cjs",
    "scripts/lib/welt-boot.cjs",
    "scripts/lib/draw-zaehler.cjs",
    "scripts/lib/ausgabe-aufnahme.cjs",
    "scripts/lib/software-gpu.cjs",
];

// ───────── DIE HERDE AM HANG (tiere.K1 Staffel 2): drei Funktionen, ihr Text geht in den Befehl (und in den Abdruck) ─────────
// In der Seite der Werkbank (`werkbank eval`, r = Welt, T = THREE): o.phase "start" stellt die Bühne (Mittag, Sonne, Sommer), den
// Frieden und das Ego, nimmt jedes Tier der Welt und setzt den Wurf scheuer Hirsche (`_kreaturWurf`, wie die Probe herde) an
// den nächsten trockenen Hang 15–30° um die Mitte o.mitte (der Messort der Probe, die Sitzung stellt ihn vor dem Deckel; das Gesetz
// über ±4 m; die Fall-Linie 50 m bergab bis 60 m bergauf trocken, kein Werk in 70 m), an dem der Wurf seine Glieder trägt: DAS
// GEBURTS-PRÄDIKAT DES SPIELS (w12-proben-s) — jedes Glied nach dem ersten steht nur auf freiem Grund (`_kreaturGrundFrei`: Wildnis,
// kein Grundriss, keine Hülle eines Dorfs) und, liegt der Wurf-Ort im Lebensraum der Gattung, in ihm (`_kreaturWurf`); die Mitte
// und zwei Kreise je acht Orte (8 und 16 m, die Spirale der Geworfenen) tragen beides, die Fall-Linie den freien Grund. Bis hier
// wählte die Szene ohne es: Radeon 8ef49bef der Hang -66,7/115,4 in der Hülle des Start-Dorfs, der Wurf trug 1 Glied von 3–7,
// die Serie fiel an glieder ≥ 3 ohne den Grund. Trägt der Wurf weniger als 3 Glieder, steht das ROT beim Namen (kein Schuss);
// der Spieler geht 60 m über ihr bergab mit 1,4 m/s im Kreatur-Takt der Probe herde (Stoß-Schritt,
// Leib-Kontakte, `updateCreatures`), bis ein Glied flieht, und bleibt stehen; die Alarm-Kette läuft, bis jedes Glied flieht,
// dann eine halbe Sekunde. Der Standort des Blicks steht 43 m quer zur Fall-Linie auf ihrer tieferen Seite (der Hang zeigt die
// Herde im Profil; von oben sah das Ego aus 40 m nur ihr Heck, 4–15 px breit zwischen den Stämmen). "weiter" schreitet o.takte
// Takte. Zurück die Pose des Ego-Schusses (das Auge `EGO_AUGE_M` über dem Boden, der Blick auf das Mittel der Herde), die
// Mitte jedes Leibs (`punkte`, das Ziel der Blick-Wahl) und die Lage der Herde.
function herdeSzene(r, T, o) {
    const s = r.state;
    const A = r.constructor;
    const pm = s.playerMesh.position;
    const H = (x, z) => r.getTerrainHeightAt(x, z);
    const Z = o.phase === "start" ? (window.__herdeHang = { takte: 0 }) : window.__herdeHang;
    const takt = () => {
        pm.set(Z.sx, H(Z.sx, Z.sz) + 0.5, Z.sz);
        r._kreaturStossSchritt(1 / 60);
        r._leibKontakte();
        A.prototype.updateCreatures.call(r, 1 / 60);
        Z.takte++;
    };
    const lebend = () => Z.glieder.filter((c) => s.creatures.includes(c));
    const flieht = (c) => c.userData._motionZustand === "flucht";
    const mitte = (g) => g.reduce((a, c) => a.add(c.position.clone().multiplyScalar(1 / g.length)), new T.Vector3());
    // die Mitte eines Leibs (die Lage um die halbe Höhe seiner Box, wie `herdePulk`): die Punkte des Ziels der Blick-Wahl
    const leibMitte = (c) => {
        const b = new T.Box3().setFromObject(c);
        return [c.position.x, c.position.y + (b.isEmpty() ? 0.5 : Math.min(3, b.max.y - b.min.y) / 2), c.position.z].map((v) => +v.toFixed(2));
    };
    const pose = () => {
        const g = lebend();
        const m = mitte(g);
        const a = Z.auge || pm;
        const ey = H(a.x, a.z) + A.EGO_AUGE_M;
        return {
            kamera: [a.x, ey, a.z, m.x, m.y + 0.6, m.z].map((v) => +v.toFixed(2)),
            abstand: +Math.hypot(m.x - a.x, m.y + 0.6 - ey, m.z - a.z).toFixed(1),
            punkte: g.map(leibMitte),
            glieder: g.length,
            fliehen: g.filter(flieht).length,
            takte: Z.takte,
        };
    };
    // "ende" gibt der Welt der Sitzung zurück, was die Szene lieh (Radeon 6a571e3b 02.11.: die Kappe der Wesen blieb bei den 5 Gliedern
    // der Herde, der Kreatur-Takt am Prototyp vorbei auf der Instanz — die Grundstellung danach brachte 5 von 9 Wesen zurück): die Kappe
    // `maxCreatures` von vor der Szene, `updateCreatures` wieder aus dem Prototyp, die Herde aus dem Fenster
    if (o.phase === "ende") {
        if (Z && Number.isFinite(Z.max)) s.maxCreatures = Z.max;
        const eigen = Object.prototype.hasOwnProperty.call(r, "updateCreatures");
        if (eigen) delete r.updateCreatures;
        delete window.__herdeHang;
        return { ende: true, max: s.maxCreatures, takt: eigen };
    }
    if (o.phase !== "start") {
        for (let k = 0; k < o.takte; k++) takt();
        return pose();
    }
    s.renderer.setAnimationLoop(null);
    window.__buehne();
    r.setGameMode("frieden");
    r.setCameraMode("first");
    for (const c of s.creatures.slice()) r.removeCreature(c);
    const trocken = (x, z) => r._landAt(x, z) && !r._nassAt(x, z);
    // das Geburts-Prädikat des Wurfs (`_kreaturWurf`, kreatur-leben): der freie Grund und der Lebensraum der Gattung des Wurfs
    const gattung = A.TETRAPODA_SOUL_MAP.wesen;
    const LG = A._lebensraumGesetz();
    const lebt = (x, z) => LG.lebensraum(gattung, r._bodenKlasseAt(x, z), LG.L) > 0;
    const traegt = (x, z, imRaum) => trocken(x, z) && r._kreaturGrundFrei(x, z) && (!imRaum || lebt(x, z));
    const wurfOrte = (x, z) => [[x, z], ...[8, 16].flatMap((R) => [...Array(8)].map((_, q) => [x + Math.cos((q * Math.PI) / 4) * R, z + Math.sin((q * Math.PI) / 4) * R]))];
    const M = o.mitte ? { x: o.mitte[0], z: o.mitte[1] } : { x: pm.x, z: pm.z };
    let hang = null;
    // DER OFFENSTE HANG (tiere.masse#1, „10 Glieder: Rudel, Kahlwild“): unter den Hängen, an denen der Wurf trägt, der mit der kleinsten
    // Bestandsdichte des Walds der Saat (`_forestStandDensity`) — die große Herde steht im offenen Land; ihre Kopfzahl ist das Gesetz
    // des Kerns, nie die Szene (bis tier-herde nahm die Szene den ersten Hang, gleich wie dicht der Wald stand)
    // Die Dichte der Szene ist die größte an Hang, Auge (43 m quer) und Mitte der Sichtlinie — das Auge sieht die Herde durch das,
    // was zwischen ihnen steht; die Seite des Auges ist die mit der kleineren (Kopf 0903eb51: die tiefere Seite stand hinter Eichenlaub,
    // Vordergrund 49 % näher als 8 m). Die Suche geht über die 600 m (die Akte nennt suchMs; am Kopf 0903eb51 284 ms für 9 Ringe)
    const offenGenug = () => hang && hang.bestand <= 0;
    const tSuche = performance.now();
    let ring = 0;
    for (; ring < 50 && !offenGenug(); ring++)
        for (let q = 0, n = Math.max(1, ring * 6); q < n && !(hang && hang.bestand <= 0); q++) {
            const a = (q / n) * 2 * Math.PI;
            const x = M.x + Math.cos(a) * ring * 12;
            const z = M.z + Math.sin(a) * ring * 12;
            if (!trocken(x, z) || !r._kreaturGrundFrei(x, z)) continue;
            const sd = r._forestStandDensity(x, z);
            if (hang && !(sd < hang.bestand)) continue;
            const gx = (H(x + 4, z) - H(x - 4, z)) / 8;
            const gz = (H(x, z + 4) - H(x, z - 4)) / 8;
            const t = Math.hypot(gx, gz);
            const grad = (Math.atan(t) * 180) / Math.PI;
            if (!(grad >= 15 && grad <= 30)) continue;
            const [ux, uz] = [gx / t, gz / t];
            const [seite, dichte] = [1, -1]
                .map((v) => [v, Math.max(sd, r._forestStandDensity(x - v * uz * 43, z + v * ux * 43), r._forestStandDensity(x - v * uz * 21.5, z + v * ux * 21.5))])
                .sort((p, q) => p[1] - q[1])[0];
            if (hang && !(dichte < hang.bestand)) continue;
            let frei = true;
            for (let d = -50; d <= 60 && frei; d += 5) frei = trocken(x + ux * d, z + uz * d) && r._kreaturGrundFrei(x + ux * d, z + uz * d);
            if (!frei || (s.architectures || []).some((e) => e && e.position && Math.hypot(e.position.x - x, e.position.z - z) < 70)) continue;
            const imRaum = lebt(x, z);
            if (wurfOrte(x, z).every(([px, pz]) => traegt(px, pz, imRaum))) hang = { x, z, ux, uz, neigung: +grad.toFixed(1), lebensraum: imRaum, bestand: dichte, seite };
        }
    if (!hang) return { fehler: "kein trockener Hang 15–30° in 600 m um " + M.x.toFixed(0) + "/" + M.z.toFixed(0) + ", an dem der Wurf trägt (freier Grund, Lebensraum " + gattung + ")" };
    // der Wurf wie in der Probe herde: der Spieler 140 m fort, sein Blick von ihm weg (der Wurf wirft nur fern und außer Blick)
    pm.set(hang.x + 140, H(hang.x + 140, hang.z) + 0.5, hang.z);
    s.camera.position.set(pm.x, pm.y + 1.6, pm.z);
    s.camera.lookAt(pm.x + 1, pm.y + 1.6, pm.z);
    s.camera.updateMatrixWorld(true);
    r._loopFrustumCulling();
    Z.max = s.maxCreatures;
    Object.assign(s, { maxCreatures: 64, creatureAnimationTime: 100 });
    r._faunaStroeme = null;
    // DER PLATZ DES WURFS ist die Kappe der Szene (64), nie eine eigene Kopfzahl: die Größe der Herde ist das Gesetz des Kerns
    // (tetrapoda HERDE_GESETZ, Art × Offenheit) — bis tier-herde deckelte die Szene mit 7 und maß ihren eigenen Platz
    Z.glieder = r._kreaturWurf({ x: hang.x, z: hang.z }, "wesen", "happy", r._faunaRng("verband"), s.maxCreatures);
    const lage = { x: +hang.x.toFixed(1), z: +hang.z.toFixed(1), neigung: hang.neigung, lebensraum: hang.lebensraum, bestand: +hang.bestand.toFixed(3), suchMs: Math.round(performance.now() - tSuche) };
    if (Z.glieder.length < 3)
        return { fehler: "der Wurf trägt " + Z.glieder.length + " Glied(er) am Hang " + lage.neigung + "° " + lage.x + "/" + lage.z + " — die Serie verlangt ≥ 3", hang: lage, wurf: Z.glieder.length };
    // kein Tier der Welt wächst in das Bild nach
    s.maxCreatures = s.creatures.length;
    // DER SCHUSS HÄLT DIE HERDE (wie `__tiereHalten`): die Aufnahme wartet im Takt der Seite, bis die Welt steht — dort steht
    // jedes Tier an seiner Lage; der eigene Takt oben ruft den Kreatur-Takt am Prototyp vorbei
    r.updateCreatures = function (dt) {
        const fest = this.state.creatures.map((c) => [c, c.position.x, c.position.z]);
        const aus = A.prototype.updateCreatures.call(this, dt);
        for (const [c, x, z] of fest) [c.position.x, c.position.z] = [x, z];
        return aus;
    };
    // der Spieler 60 m ÜBER ihr, er geht bergab: die Herde flieht talwärts, der Blick fällt auf sie (von unten verdeckte der Hang sie)
    let d = 60;
    for (; Z.takte < 3600 && !Z.glieder.some(flieht); d -= 1.4 / 60) {
        [Z.sx, Z.sz] = [hang.x + hang.ux * d, hang.z + hang.uz * d];
        takt();
    }
    if (!Z.glieder.some(flieht)) return Object.assign(pose(), { fehler: "die Herde flieht nicht (der Spieler ging bis " + d.toFixed(0) + " m)" });
    // die Alarm-Kette läuft (≤ 1 s), dann eine halbe Sekunde Flucht: jedes Glied flieht im ersten Schuss
    for (let k = 0; k < 120 && lebend().some((c) => !flieht(c)); k++) takt();
    for (let k = 0; k < 30; k++) takt();
    // DER STANDORT des Blicks: 43 m quer zur Fall-Linie (der Flucht) auf der tieferen Seite, das Auge Ego — der Hang zeigt die
    // Herde im Profil; die Blick-Wahl dreht von dort, bis jedes Glied frei steht
    const m = mitte(lebend());
    // die Seite der Szene (die mit dem kleineren Wald zwischen Auge und Herde, oben)
    Z.auge = { x: m.x - hang.seite * hang.uz * 43, z: m.z + hang.seite * hang.ux * 43 };
    return Object.assign(pose(), { hang: lage, wurf: Z.glieder.length, fluchtBei: +d.toFixed(1) });
}
// DER PULK IM BILD (in der Seite, nach `bild --klasse ^tier`): die Teilung des Schusses (`__letzteTeilung`, werkbank) gegen die
// Glieder der Herde. Je Glied die Tier-Pixel im Kreis seines Leibs am Schirm (Mitte über der Lage um die halbe Höhe seiner Box,
// Radius `_kreaturRaum`) — sichtbar ab 20 Pixeln; die Flecken: alle Tier-Pixel in 4-px-Blöcken, verbunden über einen Leib (den
// Median-Durchmesser der Glieder), gezählt ab 20 Pixeln. EIN Pulk = jedes lebende Glied sichtbar und EIN Fleck.
function herdePulk(r, T, o) {
    const L = window.__letzteTeilung;
    const Z = window.__herdeHang;
    if (!L || !Z) return { fehler: "keine Teilung oder keine Herde in der Seite" };
    const { teil, W, H } = L;
    const cam = r.state.camera.clone();
    const [px, py, pz, lx, ly, lz] = o.kamera;
    cam.position.set(px, py, pz);
    cam.lookAt(lx, ly, lz);
    cam.aspect = W / H;
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld(true);
    const g = Z.glieder.filter((c) => r.state.creatures.includes(c));
    const kreise = g.map((c) => {
        const b = new T.Box3().setFromObject(c);
        const h = b.isEmpty() ? 1 : Math.min(3, b.max.y - b.min.y);
        const v = new T.Vector3(c.position.x, c.position.y + h / 2, c.position.z).project(cam);
        const d = cam.position.distanceTo(c.position);
        const rp = (Math.max(0.5, r._kreaturRaum(c)) / d / Math.tan((cam.fov * Math.PI) / 360)) * (H / 2);
        return { x: ((v.x + 1) / 2) * W, y: ((1 - v.y) / 2) * H, r: Math.max(2, rp), vorn: v.z < 1 };
    });
    const im = kreise.map((k) => {
        let n = 0;
        if (k.vorn)
            for (let y = Math.max(0, Math.floor(k.y - k.r)); y < Math.min(H, Math.ceil(k.y + k.r)); y++)
                for (let x = Math.max(0, Math.floor(k.x - k.r)); x < Math.min(W, Math.ceil(k.x + k.r)); x++)
                    if (teil[y * W + x] && (x - k.x) ** 2 + (y - k.y) ** 2 <= k.r * k.r) n++;
        return n;
    });
    const B = 4;
    const [bw, bh] = [Math.ceil(W / B), Math.ceil(H / B)];
    const voll = new Uint16Array(bw * bh);
    let pixel = 0;
    for (let p = 0; p < W * H; p++)
        if (teil[p]) {
            pixel++;
            voll[Math.floor(Math.floor(p / W) / B) * bw + Math.floor((p % W) / B)]++;
        }
    const rs = kreise.map((k) => k.r).sort((a, b) => a - b);
    const weit = Math.max(1, Math.ceil((2 * (rs[rs.length >> 1] || 2)) / B));
    const marke = new Int32Array(bw * bh).fill(-1);
    const flecken = [];
    for (let i = 0; i < bw * bh; i++) {
        if (!voll[i] || marke[i] >= 0) continue;
        const st = [i];
        let n = 0;
        marke[i] = flecken.length;
        while (st.length) {
            const j = st.pop();
            n += voll[j];
            for (let dy = -weit; dy <= weit; dy++)
                for (let dx = -weit; dx <= weit; dx++) {
                    const x = (j % bw) + dx;
                    const y = Math.floor(j / bw) + dy;
                    const k = y * bw + x;
                    if (x >= 0 && y >= 0 && x < bw && y < bh && voll[k] && marke[k] < 0) {
                        marke[k] = flecken.length;
                        st.push(k);
                    }
                }
        }
        flecken.push(n);
    }
    const gross = flecken.filter((n) => n >= 20);
    return {
        glieder: g.length,
        sichtbar: im.filter((n) => n >= 20).length,
        je: im,
        flecken: gross.length,
        kruemel: flecken.length - gross.length,
        pixel,
        leibPx: +(2 * (rs[rs.length >> 1] || 0)).toFixed(1),
    };
}
// Der Lauf (im Spiel-Baum, cwd): EINE Werkbank headless an der Weiche (die Karte; `[linse-gpu]` nennt sie), Port {PORT}+20000
// (die Seite eins darunter); darin (a)–(d) der Probe herde (`diag-kreatur-takt --werkbank`), dann die Serie im Schirm der Sitzung,
// `herdeSzene`, je Schuss `bild --klasse ^tier --ziel Herde --punkte … --wahl 14` (die Blick-Wahl EINES Rings: Abstand
// und Augenhöhe des Ego bleiben, nur der Azimut dreht, bis JEDES Glied frei steht — die Mitte einer Herde zwischen Stämmen sagt
// nichts über ihre Glieder) mit `herdePulk` an der Pose des Schusses, drei Schüsse je 0,5 s Spielzeit; der Beobachter bleibt an
// der Pose, die die Wahl ihm gab. Bilder und Abnahmen neben {AUS}, das Ergebnis in {AUS}. Die beiden
// Seiten-Funktionen reisen als eigene Argumente (`knapp`): an der Kommandozeile von Windows endet jedes nach 8191 Zeichen.
async function herdeHang() {
    const fs = require("fs");
    const path = require("path");
    const cp = require("child_process");
    const { werkbankRuf } = require(path.resolve("scripts/lib/welt-boot.cjs"));
    const [aus, port, szene, pulk] = process.argv.slice(1);
    const W = Number(process.env.WERKBANK_PORT) || Number(port) + 20000; // über die Ruf-Wache der Sitzung (seite.cjs: der Läufer liest WERKBANK_PORT)
    const B = aus.replace(/\.json$/, "");
    const erg = { serie: [] };
    const t0 = Date.now();
    const ruf = async (src, o) => {
        const a = await werkbankRuf(W, "/eval", { code: "return (" + src + ")(r, T, " + JSON.stringify(o || {}) + ");" });
        if (!a || a.ergebnis === undefined) throw new Error("eval: " + JSON.stringify(a).slice(0, 300));
        return a.ergebnis;
    };
    // die Welt der Sitzung (punkte.cjs fahreSitzung): ihr Log nennt die Karte; sie startet und endet nie hier
    const tor = { log: fs.readFileSync(process.env.PUNKTE_SITZUNG_LOG, "utf8"), bereit: Promise.resolve(), stop: () => {} };
    try {
        await tor.bereit;
        for (const z of tor.log.split(/\r?\n/)) if (/^\[linse-gpu\] /.test(z)) console.log(z);
        const p = cp.spawnSync(process.execPath, ["scripts/diag-kreatur-takt.cjs", "--werkbank", String(W), "--proben", "herde"], {
            encoding: "utf8",
            maxBuffer: 1 << 26,
        });
        process.stdout.write(p.stdout || "");
        process.stderr.write(p.stderr || "");
        // DER SCHIRM DER SITZUNG (w4-stationen-schnell-b): jeder Schuss `bild --klasse` stellt die Leinwand der Soll-Tafel (1920×1080) und
        // danach das Fenster zurück — der Schirm 1280×720 davor kostete je Schuss zwei Fenster-Wechsel und wirkte nirgends (die Szene
        // tickt ohne Bild, der Pulk liest die Teilung des Schusses, 16:9 bleibt das Frustum des Wurfs)
        // DER ORT VOR DEM DECKEL (w12-proben-s; GTX 8ef49bef riss 45,3 s): die Mitte der Hang-Suche ist der Messort der Mess-Wiese aus
        // der EINEN Quelle der Orte — die Sitzung stellt den Spieler vor dem Deckel dorthin (punkte.cjs `probeOrt`), der Ring steht,
        // wenn die Szene sucht; bis hier suchte sie um den Ort, an dem die Probe davor den Spieler ließ (der Ring dort kalt oder warm)
        const M = require(path.resolve("scripts/lib/welt-orte.cjs")).messort("wiese");
        erg.zeiten = { herdeS: +((Date.now() - t0) / 1000).toFixed(1) };
        erg.szene = await ruf(szene, { phase: "start", mitte: [M.x, M.z] });
        erg.zeiten.szeneS = +((Date.now() - t0) / 1000).toFixed(1);
        let auge = null;
        for (let i = 0; i < 3 && !erg.szene.fehler; i++) {
            const q = i ? await ruf(szene, { phase: "weiter", takte: 30 }) : erg.szene;
            const [, , , lx, ly, lz] = q.kamera;
            const [px, py, pz] = auge || q.kamera;
            const datei = B + "-herde-" + (i + 1) + ".png";
            // `nurPixel` (w4-proben-tempo2): das Urteil liest je Klasse die Pixel und die Teilung (Pulk), nie die Klassen-Maße
            const b = await werkbankRuf(W, "/bild", { px, py, pz, lx, ly, lz, klasse: "^tier", ziel: "Herde", punkte: q.punkte, wahl: 14, datei, nurPixel: true });
            const kl = b && b.klasse ? Object.fromEntries(Object.entries(b.klasse.klassen || {}).map(([k, v]) => [k, v.pixel])) : null;
            const kam = b && Array.isArray(b.kamera) ? [...b.kamera, lx, ly, lz] : q.kamera;
            auge = kam;
            erg.serie.push({
                schuss: i + 1,
                abstand: +Math.hypot(kam[0] - lx, kam[1] - ly, kam[2] - lz).toFixed(1),
                spieler: q.abstand,
                glieder: q.glieder,
                fliehen: q.fliehen,
                takte: q.takte,
                kamera: kam,
                abnahme: (b && b.abnahme) || null,
                fehler: (b && b.fehler) || null,
                klassen: kl,
                pulk: kl ? await ruf(pulk, { kamera: kam }) : null,
                datei,
                bisS: +((Date.now() - t0) / 1000).toFixed(1),
            });
        }
    } catch (e) {
        erg.fehler = String((e && e.message) || e).split("\n")[0].slice(0, 400);
    } finally {
        // die Szene gibt zurück, was sie lieh (herdeSzene "ende") — auch nach einem Fehler; ihr Wort steht in der Ausgabe
        erg.ende = await ruf(szene, { phase: "ende" }).catch((e) => ({ fehler: String((e && e.message) || e).split("\n")[0] }));
        tor.stop();
    }
    fs.writeFileSync(aus, JSON.stringify(erg, null, 1));
    const kurz = erg.serie.map((x) => [x.abstand, x.fliehen + "/" + x.glieder, x.pulk, x.fehler, x.bisS]);
    console.log("HERDE AM HANG " + JSON.stringify({ szene: erg.szene, fehler: erg.fehler || null, serie: kurz, zeiten: erg.zeiten || null }));
}

// der Text einer Funktion ohne Einzug und Kommentar-Zeilen (ein Argument des Befehls, s. herdeHang)
const knapp = (fn) => String(fn).replace(/\n\s*\/\/[^\n]*/g, "").replace(/\n\s+/g, "\n");

// ───────── luftwasser.K5 — DER SCHWARM IST FERN EIN AGENT (Zweig schwarm) ─────────
// DIE PRÜFBÜHNE DES SCHWARMS (in der Seite der Werkbank, r = Welt, T = THREE): Mittag · Sonne · Sommer (`__buehne`, das Wort
// des Spielers), Ego; die Schwarm-Karte frisch, die Zelle unter dem Auge trägt den FESTEN Schwarm von o.n Gliedern (ihr Wurf
// der Glieder gesetzt), jede andere Zelle keinen. Je Reihe steht das Auge o.abstand m quer zur Flugrichtung des Zentrums auf
// Augenhöhe über dem Boden, der Blick auf das Zentrum (die Hülle im Blick, nah: die Separation rechnet); ein ungemessener Takt
// legt neue Zellen an (sie tragen keinen Schwarm), dann o.je gemessene Takte des Schwarms auf der Uhr der Welt (1/60 s je
// Takt). Zurück die ms je Takt jeder Reihe und die Lage des Takts (`state.schwarm`) je Reihe, dazu die Pose der letzten Reihe.
function schwarmSzene(r, T, o) {
    const s = r.state;
    const A = r.constructor;
    const VG = A._vogelGesetz();
    const V = VG.V;
    const S = V.schwarm;
    const pm = s.playerMesh.position;
    const H = (x, z) => r.getTerrainHeightAt(x, z);
    s.renderer.setAnimationLoop(null);
    window.__buehne();
    r.setCameraMode("first");
    const sonne = r._sonnenRichtung().y;
    const regen = r._weatherFieldFor(s.weather).rain;
    r._schwarmKarte = null;
    r._vogelSchwarmTakt(sonne, regen);
    const sk = r._schwarmKarte;
    const Z = S.zelleM;
    const c = sk.zellen.get(Math.floor(s.camera.position.x / Z) * 1048576 + Math.floor(s.camera.position.z / Z));
    if (!c) return { fehler: "keine Schwarm-Zelle unter dem Auge" };
    c.revier = true;
    c.wurf[4] = (o.n - S.glieder[0]) / (S.glieder[1] - S.glieder[0]);
    const zt = {};
    let pose = null;
    const stelle = () => {
        if (!VG.schwarmZentrum(c.wurf, s.spielZeit + o.je / 120, sonne, regen, V, zt)) return null;
        const [x, z] = [c.x + zt.dx, c.z + zt.dz];
        const y = r._terrainMacroSurfaceY(x, z) + zt.h;
        const [ex, ez] = [x + Math.cos(zt.gier) * o.abstand, z - Math.sin(zt.gier) * o.abstand];
        pm.set(ex, H(ex, ez) + 0.5, ez);
        s.camera.position.set(ex, H(ex, ez) + A.EGO_AUGE_M, ez);
        s.camera.lookAt(x, y, z);
        s.camera.updateMatrixWorld(true);
        r._loopFrustumCulling();
        r._vogelSchwarmTakt(sonne, regen);
        for (const q of sk.zellen.values()) {
            q.revier = q === c;
            q.frisch = s.spielZeit; // das Revier frischt erst nach frischeS nach: die Reihe hält die Bühne
        }
        const e = s.camera.position;
        return (pose = { kamera: [e.x, e.y, e.z, x, y, z].map((v) => +v.toFixed(2)), abstand: +Math.hypot(x - e.x, y - e.y, z - e.z).toFixed(1) });
    };
    const ms = [];
    const lagen = [];
    for (let b = 0; b < o.reihen; b++) {
        if (!stelle()) return { fehler: "der Schwarm fliegt nicht (Sonne " + sonne.toFixed(2) + ", Regen " + regen + ")" };
        const t0 = performance.now();
        for (let k = 0; k < o.je; k++) {
            s.spielZeit += 1 / 60;
            r._vogelSchwarmTakt(sonne, regen);
        }
        ms.push((performance.now() - t0) / o.je);
        lagen.push(Object.assign({}, s.schwarm));
    }
    const P = s.vogelSchwarmPool;
    return { ms, lagen, pose, instanzen: P ? P.mesh.count : 0, je: V.leib.teile.length + 2 };
}

// Der Lauf (im Spiel-Baum, cwd): EINE Werkbank an der Weiche (`[linse-gpu]` nennt die Karte), Port {PORT}+20000; darin die
// Prüfbühne (60 Reihen × 20 Takte, 100 Glieder, das Auge 40 m quer), dann EIN gezählter Frame (`__drawZensus`, der Draw-Zähler
// am Renderer) an der Pose der letzten Reihe: die Befehle der Klasse vogel je Pass (Sänger und Schwarm zeichnen im Stoff der
// Vogel-Pools). Das Ergebnis in {AUS}, die Zeile „SCHWARM {…}".
async function schwarmLauf() {
    const fs = require("fs");
    const path = require("path");
    const { werkbankRuf } = require(path.resolve("scripts/lib/welt-boot.cjs"));
    const [aus, port, szene] = process.argv.slice(1);
    const W = Number(process.env.WERKBANK_PORT) || Number(port) + 20000; // über die Ruf-Wache der Sitzung (seite.cjs: der Läufer liest WERKBANK_PORT)
    const erg = {};
    // die Welt der Sitzung (punkte.cjs fahreSitzung): ihr Log nennt die Karte; sie startet und endet nie hier
    const tor = { log: fs.readFileSync(process.env.PUNKTE_SITZUNG_LOG, "utf8"), bereit: Promise.resolve(), stop: () => {} };
    try {
        await tor.bereit;
        for (const z of tor.log.split(/\r?\n/)) if (/^\[linse-gpu\] /.test(z)) console.log(z);
        await werkbankRuf(W, "/fenster", { w: 1280, h: 720 });
        const a = await werkbankRuf(W, "/eval", {
            code: "return (" + szene + ")(r, T, " + JSON.stringify({ n: 100, abstand: 40, reihen: 60, je: 20 }) + ");",
        });
        const b = a && a.ergebnis;
        if (!b || b.fehler) throw new Error("Bühne: " + JSON.stringify(b || a).slice(0, 300));
        const z = await werkbankRuf(W, "/eval", {
            code: "const z = await window.__drawZensus({ alle: true }); const k = z.klassen.find((x) => x.klasse === 'vogel') || {}; return { cmd: k.cmd || 0, je: k.je || {}, inst: k.inst || 0, dMin: k.dMin, dMax: k.dMax, gesamt: z.gesamt };",
        });
        const q = b.ms.slice().sort((x, y) => x - y);
        const im = b.lagen.map((l) => (l.imBild === 1 && l.nah === 1 ? l.glieder : 0));
        Object.assign(erg, {
            msMedian: +q[q.length >> 1].toFixed(4),
            msP95: +q[Math.floor(0.95 * (q.length - 1))].toFixed(4),
            imBildMin: Math.min(...im),
            paare: b.lagen.reduce((x, l) => x + l.paare, 0),
            instanzen: b.instanzen,
            teileJe: b.je,
            pose: b.pose,
            vogel: z && z.ergebnis,
        });
    } catch (e) {
        erg.fehler = String((e && e.message) || e).split("\n")[0].slice(0, 400);
    } finally {
        tor.stop();
    }
    fs.writeFileSync(aus, JSON.stringify(erg, null, 1));
    console.log("SCHWARM " + JSON.stringify(erg));
}

// ───────── oekologie.K5 Staffel 2 — DIE ANSTECKUNG GEGEN bond = 0 UND DIE BINDUNG ÜBER DEN RELOAD ─────────
// Null-Renderer, Produktions-Boot, ein Statik-Server auf {PORT} (R3: die Stimmung ist Zustand der Welt, kein Bild). Vier Läufe
// im Wechsel A B A B, jeder in einem frischen Browser-Kontext (kein Lauf erbt Stimmung, Feld-Abdruck oder Speicher des vorigen):
// am Spieler-Ort der Welt (Land, kein Bau in 14 m) ein Fuchs 3 m neben dem Spieler, „happy“ (CONTAGION_TARGET.happy), Gefühle
// und Stimmung des Spielers 0, dann die Geste „folge mir“ (`assignCreatureTask` follow_player: das Gefühl der Geste und der
// Bindungs-Sprung); 120 s Spiel-Takt wie der Loop (updatePlayerEmotions · _loopFixedStep · _loopWeatherAndGrowth, 60 Hz), der
// Spieler steht. A ist die Welt (die Bindung wächst, solange das Tier nah folgt), B der Gegenlauf bond = 0 (EMOTION_CONTAGION
// ohne Sprung und Wachstum, bond vor jedem Takt 0) — sonst gleich. Gemessen die STIMMUNG des Spielers (`_moodValence`, die EMA
// der Emotion über EMOTION_MOOD_TAU) nach 120 s. Nach dem zweiten A im selben Kontext `saveState`, der IDB-Put landet, Reload:
// derselbe Fuchs (beim Namen) trägt bond (Hundertstel) und follow_player. Zeile `BINDUNG {…}`, das Ergebnis in {AUS}.
async function bindungAnsteckung() {
    const fs = require("fs");
    const path = require("path");
    const { statikServer, starteBrowser, warteAufWelt, nullRenderer } = require(path.resolve("scripts/lib/welt-boot.cjs"));
    const [aus, port] = process.argv.slice(1);
    const erg = { sek: 120, laeufe: [], fehler: [] };
    const lauf = async (o) => {
        // erst das Erwachen des Boots samt der Heimat aus dem Faden (die Warte von `__weltDa`): ein Lauf, der vorher setzt, setzt in
        // eine halbe Welt (25.10. unter Last: die Heimat kam nach dem Setzen, der Fuchs stand 30,8 m entfernt)
        while (!(window.anazhRealm && window.anazhRealm.erwacht)) await new Promise((ok) => setTimeout(ok, 50));
        await window.anazhRealm.erwacht;
        const r = window.anazhRealm;
        const s = r.state;
        const p = s.player;
        const pm = s.playerMesh.position;
        s.renderer.setAnimationLoop(null);
        if (typeof r._gliederBestellen === "function") await r._gliederBestellen("fuchs");
        r.setGameMode("pfad");
        r.clearCreatures();
        const P = pm.clone();
        const bau = (e) => Math.hypot(e.position.x - P.x, e.position.z - P.z) < 14;
        for (let i = 0; i < 40 && (s.architectures.some(bau) || !r._landAt(P.x, P.z, 0.2)); i++) P.x += 24;
        P.y = r.getTerrainHeightAt(P.x, P.z) + r.constructor.PLAYER_FOOT_OFFSET;
        pm.copy(P);
        s.playerVel.setValue(0, 0, 0);
        if (o.bondNull) {
            AnazhRealm.EMOTION_CONTAGION = Object.freeze({ ...AnazhRealm.EMOTION_CONTAGION, bondGrowPerSec: 0, bondFollowBump: 0 });
            if (AnazhRealm.EMOTION_CONTAGION.bondGrowPerSec !== 0) throw new Error("die Mutation bond = 0 greift nicht");
        }
        let t = 1e4;
        for (const k in p.emotions) p.emotions[k] = 0;
        p.mood = { joy: 0, awe: 0, sorrow: 0, hope: 0, peace: 0, chaos: 0 };
        p.emotionLastTick = t;
        const f = r.spawnCreatureAt(P.x + 3, P.y, P.z, "happy", "fuchs", { bodySize: 1, precise: true });
        if (!f) throw new Error("kein Fuchs");
        f.position.y = r.getTerrainHeightAt(f.position.x, f.position.z);
        f.userData.name = "K5-Bindung";
        r.assignCreatureTask(f, "follow_player");
        const bond0 = f.userData.bond || 0;
        const ab = [];
        const kurve = [];
        for (let k = 1; k <= o.sek * 60; k++) {
            t += 1 / 60;
            s.spielZeit += 1 / 60;
            if (o.bondNull) for (const c of s.creatures) c.userData.bond = 0;
            r.updatePlayerEmotions(t);
            r._loopFixedStep(1 / 60, t);
            r._loopWeatherAndGrowth(1 / 60);
            if (k % 60 === 0) ab.push(Math.hypot(f.position.x - pm.x, f.position.z - pm.z));
            if (k % 1200 === 0)
                kurve.push([r._moodValence(), p.emotions.joy || 0, p.emotions.peace || 0, f.userData.bond || 0].map((v) => +v.toFixed(4)));
        }
        ab.sort((x, y) => x - y);
        const g = (o2) => Object.fromEntries(Object.entries(o2).map(([k, v]) => [k, +(+v).toFixed(4)]));
        return {
            valenz: +r._moodValence().toFixed(4),
            stimmung: g(p.mood),
            gefuehl: g(p.emotions),
            bond: [+bond0.toFixed(3), +(f.userData.bond || 0).toFixed(3)],
            auftrag: f.userData.task && f.userData.task.name,
            lebt: s.creatures.includes(f),
            abstand: { p50: +ab[ab.length >> 1].toFixed(2), max: +ab[ab.length - 1].toFixed(2) },
            ort: [+P.x.toFixed(1), +P.z.toFixed(1)],
            verschoben: +Math.hypot(pm.x - P.x, pm.z - P.z).toFixed(2),
            kurve,
        };
    };
    const abdruck = () => {
        const f = window.anazhRealm.state.creatures.find((c) => c.userData.name === "K5-Bindung");
        return f ? [Math.round(f.userData.bond * 100) / 100, f.userData.task && f.userData.task.name] : null;
    };
    const server = statikServer();
    await new Promise((ok) => server.listen(Number(port), "127.0.0.1", ok));
    const browser = await starteBrowser({ art: "null", frist: 900000 });
    try {
        for (const art of ["A", "B", "A", "B"]) {
            const kontext = await browser.createBrowserContext();
            try {
                const seite = await kontext.newPage();
                seite.setDefaultTimeout(600000);
                seite.on("pageerror", (e) => erg.fehler.push(art + ": " + String(e.message || e).split("\n")[0].slice(0, 200)));
                await nullRenderer(seite);
                await seite.goto("http://127.0.0.1:" + port + "/index.html", { waitUntil: "networkidle0", timeout: 180000 });
                await warteAufWelt(seite, 300000);
                const e = await seite.evaluate(lauf, { sek: erg.sek, bondNull: art === "B" });
                erg.laeufe.push({ art, ...e });
                console.log("  Lauf " + art + " Stimmung " + e.valenz + " · bond " + e.bond.join(" → ") + " · Abstand p50 " + e.abstand.p50 + " m");
                if (art === "A" && erg.laeufe.length === 3) {
                    const vor = await seite.evaluate(abdruck);
                    await seite.evaluate(() => window.anazhRealm.saveState());
                    await new Promise((ok) => setTimeout(ok, 1500));
                    await seite.reload({ waitUntil: "networkidle0", timeout: 180000 });
                    await warteAufWelt(seite, 300000);
                    await seite.evaluate(async () => {
                        while (!(window.anazhRealm && window.anazhRealm.erwacht)) await new Promise((ok) => setTimeout(ok, 50));
                        await window.anazhRealm.erwacht;
                    });
                    const h = await seite.waitForFunction(abdruck, { timeout: 90000, polling: 500 }).catch(() => null);
                    erg.reload = { vor, nach: h ? await h.jsonValue() : null };
                    console.log("  Reload " + JSON.stringify(erg.reload));
                }
            } finally {
                await kontext.close();
            }
        }
    } catch (e) {
        erg.fehler.push(String((e && e.message) || e).split("\n")[0].slice(0, 400));
    } finally {
        await browser.close();
        server.close();
    }
    fs.writeFileSync(aus, JSON.stringify(erg, null, 1));
    console.log("BINDUNG " + JSON.stringify({ laeufe: erg.laeufe.map((x) => [x.art, x.valenz, x.bond[1]]), reload: erg.reload || null, fehler: erg.fehler }));
    process.exit(erg.fehler.length ? 1 : 0);
}


// ───────── DIE WERTUNG ANTWORTET GANZ (affekt.K1#2, oekologie.K4#2; Zweig affekt-wert): zwei Seiten-Funktionen, ihr Text geht in
// den Befehl (`knapp`), und EIN Lauf (`wertLauf`) ─────────
// DER WERT-GANG (affekt.K1#2), in der Seite der Werkbank (r = Welt, T = THREE): am Baum nächst (o.x, o.z) zur Uhr o.uhr (über das
// Wort des Spielers), in der Sicht o.sicht, im Frieden, der Nexus ruht: fällen (das Fadenkreuz auf den Stamm, der Hieb des Spiels
// tryMouseBreak, bis der Baum fällt), töten (ein Wesen neben dem Spieler, das Schadens-Tor damageCreature von Spieler-Hand),
// pflegen („pflege das land"), je 30 s Spielzeit Abstand; dann 30 min Ruhe (Spielzeit) und wieder pflegen. Je Tat ihr δ und
// Ertrag (das Buch `state.taten`, `_tatWerten`) und die Antwort des Orts im Ausgabe-Pfad: der Graph der Umwelt (`zensus`), sobald
// er die Mischung der Lage nach der Tat trägt (Takte bis dahin, höchstens 2 s), gegen dieselbe Lage ohne Antwort — die Stimme,
// die singt (Vogel-Chor am Tag, Grillen in der Nacht) — und 32 m daneben.
function wertGang(r, T, o) {
    const st = r.state;
    const K = window.__klangCore;
    const pm = st.playerMesh.position;
    const cam = st.camera;
    const y = (x, z) => r._voxelSurfaceY(x, z);
    if (st.renderer && st.renderer.setAnimationLoop) st.renderer.setAnimationLoop(null);
    const takt = (n) => {
        for (let i = 0; i < n; i++) r._gameLoopTick((window.__gangUhr = (window.__gangUhr || 1e6) + 1000 / 60));
    };
    if (!window.__wertGang) {
        window.__wertGang = 1;
        r._loopNexusUpdate = () => {};
        st.worldRules = [];
        st.perfRegulator = false;
        window.__buehne();
        st.weatherEffectTime = 0;
        r._setWeather("sunny", "regler");
        r.initSymphony();
    }
    r.setGameMode("frieden");
    r.setTimeOfDay(o.uhr, "regler");
    r.setCameraMode(o.sicht);
    const um = st.symphony.umwelt;
    const baum = (a) => /baum/.test(a._lodSpecies || a.type) && r._istNatur(a);
    const ab = (a) => Math.hypot(a.position.x - o.x, a.position.z - o.z);
    const B = st.architectures.filter(baum).sort((a, b) => ab(a) - ab(b))[0];
    if (!B) return { fehler: "kein Baum nahe der Wiese" };
    const ziel = { x: B.position.x, y: y(B.position.x, B.position.z) + 1, z: B.position.z };
    const stand = { x: ziel.x + 2.2, z: ziel.z };
    const halte = (n) => {
        for (let i = 0; i < n; i++) (pm.set(stand.x, y(stand.x, stand.z) + 1.8, stand.z), takt(1));
    };
    halte(30);
    const stimme = () => (Number.isFinite(K.umweltMischung(r._umweltLage()).vogel.db) ? "vogel" : "grille");
    // vor jeder Tat singt eine Stimme des Orts (die Vögel kreisen nach der Uhr der Welt): je 5 s Spielzeit, höchstens 24 Schritte
    const singt = () => {
        for (let w = 0; w < 24 && !Number.isFinite(K.umweltMischung(r._umweltLage())[stimme()].db); w++) (st.spielZeit += 5), halte(4);
    };
    const tat = () => {
        const e = st.taten && st.taten[st.taten.length - 1];
        return e ? { op: e.op, delta: +e.delta.toFixed(4), ertrag: +e.ertrag.toFixed(4) } : {};
    };
    const antwort = () => {
        const alt = um.lage;
        um.letzteMischung = -Infinity;
        let takte = 0;
        let a = null;
        let vor = null;
        for (; takte < 120 && !a; takte++) {
            halte(1);
            if (um.lage !== alt && !vor) vor = um.mix;
            const v = stimme();
            const z = um.graph.zensus().find((x) => x.name === v);
            // die Mischung der neuen Lage ist gerechnet und angewandt (die Folge des Takts: Lage → Mischung → Graph)
            if (vor && um.mix !== vor && um.folge !== 2 && z && Number.isFinite(z.db) && Math.abs(z.db - um.mix[v].db) < 0.3)
                a = { stimme: v, db: +(z.db - K.umweltMischung({ ...um.lage, antwort: null })[v].db).toFixed(2) };
        }
        pm.x += 32;
        const l = r._umweltLage();
        pm.x -= 32;
        const v = stimme();
        const nachbar = +(K.umweltMischung(l)[v].db - K.umweltMischung({ ...l, antwort: null })[v].db).toFixed(2) || 0;
        return { ...(a || { stimme: v, db: null }), s: +(takte / 60).toFixed(3), nachbar };
    };
    const pause = () => ((st.spielZeit += 30), halte(4), singt());
    const aus = { uhr: o.uhr, sicht: st.cameraMode, sonne: +r._sonnenRichtung().y.toFixed(2), baum: [+ziel.x.toFixed(1), +ziel.z.toFixed(1)] };
    // DIE ZEHN TATEN (o.zehn; erleben.sinn.ziele S1 der Karte 2): dieselbe Tat 10× am Ort, je 30 s Spielzeit — „pflege das land“ über den
    // echten Weg; je Tat die Antwort im Ausgabe-Pfad (antwort, oben) und 32 m daneben; neu: das Buch trägt eine Tat mehr
    if (o.zehn) {
        aus.zehn = [];
        for (let n = 0, t0 = st.spielZeit; n < 10; n++) {
            st.spielZeit = Math.max(st.spielZeit, t0 + 30 * n);
            halte(4);
            singt();
            const vor = (st.taten || []).length;
            r.processChatCommand("pflege das land");
            aus.zehn.push({ neu: (st.taten || []).length - vor, ...tat(), ...antwort() });
        }
        st.spielZeit += 1800;
        halte(30);
        return aus;
    }
    pause();
    let hiebe = 0;
    for (let i = 0; i < 64 && st.architectures.includes(B); i++) {
        const g = y(stand.x, stand.z);
        pm.set(stand.x, g + 1.8, stand.z);
        cam.position.set(stand.x, g + 1.6, stand.z);
        cam.lookAt(ziel.x, ziel.y, ziel.z);
        cam.updateMatrixWorld(true);
        if ((r._pickArchitectureAtCrosshair() || {}).entry === B) (r.tryMouseBreak(), hiebe++);
        else takt(1);
    }
    if (st.architectures.includes(B)) return { ...aus, fehler: "der Baum fällt nicht (" + hiebe + " Hiebe)" };
    aus.faellen = { hiebe, ...tat(), ...antwort() };
    pause();
    st.maxCreatures = Math.max(st.maxCreatures || 0, st.creatures.length + 2);
    const c = r.spawnCreatureAt(stand.x + 2.5, y(stand.x + 2.5, stand.z + 1), stand.z + 1, "happy", "wesen");
    if (!c) return { ...aus, fehler: "kein Wesen" };
    r.damageCreature(c, 9999, { source: "player", fromPos: { x: pm.x, y: pm.y, z: pm.z } });
    aus.toeten = { ...tat(), ...antwort() };
    pause();
    r.processChatCommand("pflege das land");
    aus.pflegen = { ...tat(), ...antwort() };
    st.spielZeit += 1800;
    halte(4);
    singt();
    r.processChatCommand("pflege das land");
    aus.ruhe = { ...tat(), ...antwort() };
    // der nächste Gang beginnt wieder an der Baseline
    st.spielZeit += 1800;
    halte(30);
    return aus;
}

// DAS RUDEL UND DAS GEFÜHL (oekologie.K4#2), in der Seite der Werkbank: jedes Tier fort, ein Rudel aus dem Wurf (`_kreaturWurf`)
// 45 m westlich vom stehenden Spieler wie in Staffel 1 (Gesundheit voll, der Nexus ruht); im pfad pirscht und umstellt es ihn — der Biss ruht: gemessen
// wird das Umstellen, nicht die Wunde (der Biss stempelt `damage`) —, im Gegenlauf (o.gegen, Frieden) dieselbe Szene ohne Jagd.
// Gelesen werden die Emotion-Achsen des Spielers am echten Takt (`_gameLoopTick`, je 1/60 s): das erste Umstellen wie Staffel 1
// (≥ 3 Jäger näher als 2 × hetzM, die größte Lücke ≤ 540°/n), die Furcht (chaos, sorrow) 20 s danach; dann fallen seine Jäger
// (`_spielerJaeger`) von seiner Hand (damageCreature), der Triumph ist der Gipfel von joy und hope in den 5 s danach über ihrem
// Wert beim Fall. Der Gegenlauf läuft dieselbe Zeit und tötet dieselbe Zahl Wölfe; die Szene räumt ihre Tiere und Risse.
function rudelGefuehl(r, T, o) {
    const s = r.state;
    const pm = s.playerMesh.position;
    const p = s.player;
    const y = (x, z) => r._voxelSurfaceY(x, z);
    if (s.renderer && s.renderer.setAnimationLoop) s.renderer.setAnimationLoop(null);
    const takt = () => r._gameLoopTick((window.__gangUhr = (window.__gangUhr || 1e6) + 1000 / 60));
    window.__buehne();
    s.weatherEffectTime = 0;
    r._loopNexusUpdate = () => {};
    s.worldRules = [];
    s.perfRegulator = false;
    r.setGameMode(o.gegen ? "frieden" : "pfad");
    r.setCameraMode(o.sicht);
    for (const c of [...s.creatures, ...(s.leichname || [])]) r.removeCreature(c);
    s.faunaLifecycle.lastTick = 1e12;
    const n0 = (s.worldMeta.taten ||= []).length;
    p.hp = p.stats.hpMax;
    const heim = { x: o.x - 45, z: o.z };
    pm.set(heim.x + 140, y(heim.x + 140, heim.z) + 1.8, heim.z);
    // DER WURF WIRFT NUR FERN UND AUSSER BLICK (das Gesetz des Geburts-Orts: `_kreaturWurf` verwirft jeden Platz der Spirale
    // im Frustum des Vor-Takts, `_kreaturImBlick`): der Spieler 140 m fort wendet den Blick vom Wurf-Ort, wie Staffel 1
    // (`kamera(1, 0)`) und die Herde am Hang. Bis heil-oekologie-k4 blickte er mit dem Blick der Mess-Wiese nach WSW genau auf
    // ihn — jeder Platz lag im Blick, nur der erste stand: der Wurf gab EINEN Wolf an jedem gemessenen SHA (GTX c351b318,
    // Radeon 3ef20f9f), das Umstellen konnte nie eintreten. Der erste Takt danach stellt die Kamera auf die Gier des Orts zurück.
    s.camera.position.set(pm.x, pm.y + 1.6, pm.z);
    s.camera.lookAt(pm.x + 1, pm.y + 1.6, pm.z);
    s.camera.updateMatrixWorld(true);
    r._loopFrustumCulling();
    s.maxCreatures = Math.max(s.maxCreatures || 0, 12);
    const woelfe = r._kreaturWurf({ x: heim.x, z: heim.z }, "wolf", "happy", r._faunaRng("rudel"), 7);
    for (const c of woelfe) {
        c.userData.emotions = { joy: 0, awe: 0, sorrow: 0, hope: 0, peace: 0, chaos: 0 };
        c.userData.nextHuntStrikeAt = 1e12;
    }
    const steh = () => pm.set(o.x, y(o.x, o.z) + 1.8, o.z);
    steh();
    for (const k in p.emotions) p.emotions[k] = 0;
    p.wohlBaseline = undefined;
    p.appraisalDelta = 0;
    const H = r.constructor._verhaltenGesetz().jagd.hetzM;
    const jaeger = () =>
        woelfe.filter((c) => c.userData._jagdZiel === "spieler" && /^(jagd|hetzen)$/.test(c.userData._motionZustand) && !c.userData.dying);
    const luecke = (R) => {
        const w = R.map((c) => Math.atan2(c.position.x - pm.x, c.position.z - pm.z)).sort((a, b) => a - b);
        return (Math.max(...w.map((a, i) => (i + 1 < w.length ? w[i + 1] : w[0] + 2 * Math.PI) - a)) * 180) / Math.PI;
    };
    const e = () => ({ chaos: +p.emotions.chaos.toFixed(3), sorrow: +p.emotions.sorrow.toFixed(3), joy: +p.emotions.joy.toFixed(3), hope: +p.emotions.hope.toFixed(3) });
    const sit = () => +r._playerSituationWohl(r.auraAt(pm.x, pm.z)).toFixed(3);
    const aus = { woelfe: woelfe.length, gegen: !!o.gegen, sicht: s.cameraMode };
    let k = 0;
    let umstelltK = null;
    const ende = o.gegen ? Math.round(o.dauer * 60) : 36000;
    // DAS URTEIL STEHT FEST (w4-stationen-schnell-b; GTX b4bcf19c 64,2 s, lokal 50,8 s: der Wurf gab EINEN Wolf, Lauf und Gegenlauf gingen
    // je 36 000 Takte ins Leere): das Umstellen verlangt ≥ 3 Jäger aus `woelfe` (die Liste des Wurfs wächst nie, ein sterbendes Glied
    // jagt nie mehr) — tragen weniger als 3 Glieder noch Leben, kann es in keinem Takt mehr eintreten, `umstelltS` bleibt null und die
    // Staffel ROT. Der Lauf endet dort (dauer = seine Takte), der Gegenlauf geht dieselbe Zeit; ein GRÜNER Weg ändert sich um keinen Takt
    for (; k < ende && !(umstelltK !== null && k >= umstelltK + 1200); k++) {
        if (!o.gegen && umstelltK === null && woelfe.filter((c) => !c.userData.dying).length < 3) break;
        steh();
        takt();
        const R = jaeger();
        const nah = R.length >= 3 && R.every((c) => Math.hypot(c.position.x - pm.x, c.position.z - pm.z) < 2 * H);
        if (!o.gegen && umstelltK === null && nah && luecke(R) <= 540 / R.length) umstelltK = k;
    }
    aus.dauer = +(k / 60).toFixed(2);
    aus.umstelltS = umstelltK === null ? null : +(umstelltK / 60).toFixed(2);
    aus.umstellt = +r._spielerUmstellt().toFixed(3);
    aus.furcht = e();
    const opfer = o.gegen ? woelfe.slice(0, o.opfer) : (r._spielerJaeger || []).filter((c) => woelfe.includes(c) && !c.userData.dying);
    aus.opfer = opfer.length;
    aus.situation = [sit(), +(p.wohlBaseline || 0).toFixed(3)];
    for (const c of opfer) r.damageCreature(c, 9999, { source: "player", fromPos: { x: pm.x, y: pm.y, z: pm.z } });
    aus.situation.push(sit());
    const vor = e();
    const gipfel = { joy: vor.joy, hope: vor.hope };
    for (let i = 0; i < 300; i++) {
        steh();
        takt();
        gipfel.joy = Math.max(gipfel.joy, p.emotions.joy);
        gipfel.hope = Math.max(gipfel.hope, p.emotions.hope);
    }
    aus.triumph = { joy: +(gipfel.joy - vor.joy).toFixed(3), hope: +(gipfel.hope - vor.hope).toFixed(3) };
    aus.chaosNach = +p.emotions.chaos.toFixed(3);
    for (const c of [...s.creatures, ...(s.leichname || [])]) r.removeCreature(c);
    s.worldMeta.taten.length = n0;
    return aus;
}

// DIE WITTERUNG FÜHRT DEN JÄGER (Karte 2 erleben.kopplung.wahrnehmung S1, vorrat3-stationen-g2), in der Seite der Werkbank an der
// Mess-Wiese über den Lauf `wertLauf` (art „rudel“: die Szene, dann ihr Gegenlauf o.gegen): je Jagd ein Kitz (Hirsch, bodySize 0,6)
// und vier Wölfe 25 m um es, verbunden zum Rudel (`_kreaturVerbinden`), der Spieler 150 m fern und ruhig, im pfad; der echte
// Kreatur-Takt je 1/60 s (Stoß, Leib-Kontakte, `updateCreatures` — der Takt der Kreatur-Linse, wie jagdkreis die Quote misst) bis
// zum Riss (das Kitz liegt unter den Leichnamen) oder 90 Spiel-Sekunden. Der Wolf findet Beute NUR über die Witterung
// (`_creatureScentHuntDir`: der Leib in jagd.scentRangeM, der Wind trägt `_scentAt`); der Gegenlauf setzt die Reichweite der
// Witterung im Gesetz auf 0 (das Memo des Verhaltens-Gesetzes, wie der Täter jagd-mager der Linse), sonst dieselben Jagden an
// denselben Orten. Gezählt: Jagden mit Hetze, Risse, die Sekunde jedes Risses; die Szene räumt ihre Tiere und das Gesetz
function witterungJagd(r, T, o) {
    const s = r.state, pm = s.playerMesh.position, A = r.constructor;
    if (s.renderer && s.renderer.setAnimationLoop) s.renderer.setAnimationLoop(null);
    window.__buehne();
    s.weatherEffectTime = 0;
    r._loopNexusUpdate = () => {};
    s.worldRules = [];
    s.perfRegulator = false;
    r.setGameMode("pfad");
    r.setCameraMode(o.sicht || "first");
    const raeumen = () => { for (const c of [...s.creatures, ...(s.leichname || [])]) r.removeCreature(c); };
    raeumen();
    s.faunaLifecycle.lastTick = 1e12;
    s.maxCreatures = Math.max(s.maxCreatures || 0, 12);
    A._verhaltenGesetz();
    const V0 = A._verhaltenGesetzMemo;
    if (!V0 || !V0.jagd) return { fehler: "kein Memo des Verhaltens-Gesetzes", gegen: !!o.gegen };
    if (o.gegen) A._verhaltenGesetzMemo = Object.assign({}, V0, { jagd: Object.assign({}, V0.jagd, { scentRangeM: 0 }) });
    const aus = { gegen: !!o.gegen, sicht: s.cameraMode, scentRangeM: A._verhaltenGesetz().jagd.scentRangeM, n: 0, jagden: 0, risse: 0, rissS: [], dauer: 0, opfer: 0 };
    const dt = 1 / 60;
    try {
        for (let i = 0; i < 8; i++) {
            s.creatureAnimationTime = 100;
            r._creatureAiFrame = 0;
            s.emotionField = undefined;
            const w = (2 * Math.PI * i) / 8;
            let ort = null;
            for (let k = 0; k < 12 && !ort; k++) {
                const x = o.x - 60 + Math.cos(w) * (80 + 4 * k), z = o.z + 40 + Math.sin(w) * (80 + 4 * k);
                if (r._landAt(x, z) && r._landAt(x + 25, z) && r._landAt(x - 25, z)) ort = { x, y: r._voxelSurfaceY(x, z), z };
            }
            if (!ort) continue;
            pm.set(ort.x + 150, r._voxelSurfaceY(ort.x + 150, ort.z + 20) + 1.8, ort.z + 20);
            const beute = r.spawnCreatureAt(ort.x, ort.y, ort.z, "happy", "wesen", { precise: true, bodySize: 0.6 });
            if (!beute) return Object.assign(aus, { fehler: "Spawn wesen" });
            beute.userData.emotions = { joy: 0, awe: 0, sorrow: 0, hope: 0, peace: 0, chaos: 0 };
            const woelfe = [];
            for (let j = 0; j < 4; j++) {
                const a = Math.PI + (j - 1.5) * 0.5 + i * 0.7, x = ort.x + Math.cos(a) * 25, z = ort.z + Math.sin(a) * 25;
                const c = r.spawnCreatureAt(x, r._voxelSurfaceY(x, z), z, "happy", "wolf", { precise: true, bodySize: 1 });
                if (!c) return Object.assign(aus, { fehler: "Spawn wolf" });
                c.userData.emotions = { joy: 0, awe: 0, sorrow: 0, hope: 0, peace: 0, chaos: 0 };
                woelfe.push(c);
            }
            r._kreaturVerbinden(woelfe);
            aus.n++;
            let hetze = false;
            let k = 0;
            for (; k < 5400; k++) {
                if (s.player.emotions) Object.assign(s.player.emotions, { joy: 0, awe: 0, sorrow: 0, hope: 0, peace: 0, chaos: 0 });
                r._kreaturStossSchritt(dt);
                r._leibKontakte();
                r.updateCreatures(dt);
                if (woelfe.some((c) => c.userData._motionZustand === "hetzen")) hetze = true;
                if ((s.leichname || []).includes(beute)) { aus.risse++; aus.rissS.push(+(k * dt).toFixed(1)); break; }
            }
            if (hetze) aus.jagden++;
            aus.dauer = +(aus.dauer + k * dt).toFixed(1);
            raeumen();
        }
    } finally {
        A._verhaltenGesetzMemo = V0;
        raeumen();
    }
    return aus;
}

// Der Lauf (im Spiel-Baum, cwd): EINE Werkbank an der Weiche (`[linse-gpu]` nennt die Karte) an der Mess-Wiese, Port {PORT}+20000;
// art „wert“: der Wert-Gang zur Uhr 12 und 22 Uhr (die Wiese hat dann 13,8 °C — um Mitternacht schweigen die Grillen unter
// tStumm 12 °C, Dolbear), je Ego und Third; art „rudel": je Sicht der Lauf im pfad und sein Gegenlauf. Je Ergebnis eine Zeile
// „WERT-GANG {…}" bzw. „RUDEL-GEFUEHL {…}", alle in {AUS}.
// IN DER SITZUNG (29.10.): „wert" läuft die Diagonale — 12 Uhr in Ego, 22 Uhr in Third (Tag und Nacht, Ego und Third: jede Spalte
// der Staffel EINMAL; bis dahin das volle Kreuz, 4 Gänge); „rudel" läuft Ego und seinen Gegenlauf (die Staffel nennt keine Sicht,
// die Furcht liest die Situation, nie die Kamera; bis dahin dazu Third)
const WERT_GAENGE = [[0.5, "first"], [0.92, "third"]];
const RUDEL_SICHTEN = ["first"];
async function wertLauf() {
    const fs = require("fs");
    const path = require("path");
    const { werkbankRuf } = require(path.resolve("scripts/lib/welt-boot.cjs"));
    const M = require(path.resolve("scripts/lib/welt-orte.cjs")).messort("wiese");
    const [aus, port, art, szene] = process.argv.slice(1);
    const W = Number(process.env.WERKBANK_PORT) || Number(port) + 20000; // über die Ruf-Wache der Sitzung (seite.cjs: der Läufer liest WERKBANK_PORT)
    const erg = { art, laeufe: [] };
    const ruf = async (o) => {
        const a = await werkbankRuf(W, "/eval", { code: "return (" + szene + ")(r, T, " + JSON.stringify({ x: M.x, z: M.z, ...o }) + ");" });
        if (!a || a.ergebnis === undefined) throw new Error("eval: " + JSON.stringify(a).slice(0, 300));
        console.log((o.zehn ? "ZEHN-TATEN " : art === "wert" ? "WERT-GANG " : "RUDEL-GEFUEHL ") + JSON.stringify(a.ergebnis));
        erg.laeufe.push(a.ergebnis);
        return a.ergebnis;
    };
    // die Welt der Sitzung (punkte.cjs fahreSitzung): ihr Log nennt die Karte; sie startet und endet nie hier
    const tor = { log: fs.readFileSync(process.env.PUNKTE_SITZUNG_LOG, "utf8"), bereit: werkbankRuf(W, "/umstellen", { ort: "wiese" }).then((a) => { if (!a || a.fehler) throw new Error("umstellen --ort wiese: " + JSON.stringify(a).slice(0, 200)); }), stop: () => {} };
    try {
        await tor.bereit;
        for (const z of tor.log.split(/\r?\n/)) if (/^\[linse-gpu\] /.test(z)) console.log(z);
        // DER ZEHN-GANG ALS EIGENER LAUF (pm-front-f1; GTX 31ea3847: affekt.K1#2 „Gänge 2/2 (Exit 0: der Baum fällt nicht (0 Hiebe))“
        // verschwieg die zehn Taten, die im selben Lauf 9 → −0,62 dB maßen): art „zehn“ fährt NUR die zehn Taten (Station
        // karte2.erleben.sinn.ziele#1), art „wert“ nur die Wert-Gänge (affekt.K1#2)
        if (art === "zehn") await ruf({ uhr: 0.5, sicht: "first", zehn: true });
        else if (art === "wert") {
            for (const [uhr, sicht] of [[0.5, "first"], [0.92, "third"]]) await ruf({ uhr, sicht });
        } else
            for (const sicht of ["first"]) {
                const a = await ruf({ sicht });
                await ruf({ sicht, gegen: true, dauer: a.dauer, opfer: a.opfer });
            }
    } catch (e) {
        erg.fehler = String((e && e.message) || e).split("\n")[0].slice(0, 400);
        console.log("FEHLER " + erg.fehler);
    } finally {
        tor.stop();
        // DER WIRT ZURÜCK (Wirt-Wache w28-probe-wirt, Radeon: wertGang und witterungJagd ließen `r._loopNexusUpdate = () => {}` stehen,
        // der Preis lief ohne Nexus-Takt): der stumme Nexus der Szene ist ein eigenes Feld über der Methode des Prototyps — es fällt, die
        // Marke des Gangs mit ihm (die Uhr des Gangs bleibt: sie läuft nie zurück)
        await werkbankRuf(W, "/eval", { code: "if (Object.prototype.hasOwnProperty.call(r, \"_loopNexusUpdate\") && Object.getPrototypeOf(r)._loopNexusUpdate) delete r._loopNexusUpdate; delete window.__wertGang; return 1;" }).catch(() => {});
    }
    fs.writeFileSync(aus, JSON.stringify(erg, null, 1));
}
// ───────── DIE EMOTION FORMT DIE WELT (affekt.K2#1) und DER NEXUS WÄHLT AUS (affekt.K3#1; Zweig affekt-emotion): zwei Szenen
// der Werkbank, ein Lauf (`affektLauf`) ─────────
// Gemeinsam: der eigene Takt der Szene (`_gameLoopTick` je 0,1 s Ereignis-Uhr, nie die Wanduhr, die Seite steht still), jeder
// Lauf beginnt am selben Anfang (Uhr, Welt-Uhr, Ströme der Welt `bauSame`, Leben- und Gefühls-Feld, Taten, die Wesen und Werke
// des ersten Laufs) — so unterscheidet die Läufe nur ihre Mutante; der Halt der Messung fällt (`weatherEffectTime` 0).
// DIE HOFFNUNG UND DAS WETTER (affekt.K2#1), in der Seite der Werkbank: der Spieler steht an der Mess-Wiese im Frieden, 12 Uhr
// und Sonne über sein Wort, dann gibt er das Wetter frei; der Nexus ruht. Die Tat: alle 30 s Spielzeit baut er einen Felsblock
// aus der Leiste (`confirmBuild`, der Stein dafür im Inventar), 25 min lang; 30 Spielminuten zieht der Wetter-Zug (alle
// `WETTER_ZUG_SEK`) — das Wort, das die Welt sich wünscht, sonst die Front am Ort. Gezählt: je Zug das Wort, der Wunsch und
// seine Quelle, die Front; die Hoffnung über der Schwelle des Spielers; das Feuern des Gesetzes `emotion:hope`. o.mutante
// „starr" friert die Achse hope auf 0, „gesetz-aus" pausiert das Gesetz (`disabled`, der Schalter des Gesetze-Pults).
function gemuetWetter(r, T, o) {
    const s = r.state;
    const p = s.player;
    const pm = s.playerMesh.position;
    const y = (x, z) => r._voxelSurfaceY(x, z);
    if (s.renderer && s.renderer.setAnimationLoop) s.renderer.setAnimationLoop(null);
    const A = window.__affektAnfang || (window.__affektAnfang = {
        u: window.__gangUhr || performance.now(), sz: s.spielZeit, same: JSON.stringify(s.worldMeta.bauSame || {}),
        regel: s.dsl.nextRuleId, wesen: new Set(s.creatures), werke: new Set(s.architectures),
    });
    let u = A.u;
    s.spielZeit = A.sz;
    s.worldMeta.bauSame = JSON.parse(A.same);
    for (const c of [...s.creatures]) if (!A.wesen.has(c)) r.removeCreature(c);
    for (const a of [...s.architectures]) if (!A.werke.has(a)) r.removeArchitecture(a, { still: true });
    r._clearBuildMode();
    p.inventory = new Array(27).fill(null);
    Object.assign(s, { lifeField: new Map(), wohlBaseline: new Map(), emotionField: new Map(), taten: [], tatErwartung: new Map() });
    s.weatherEffectTime = 0;
    s.nexusEvolutionQueue.length = 0;
    s.dsl.pending = [];
    s.perfRegulator = false;
    s.worldRules = s.worldRules.filter((g) => /^emotion:/.test(g.source));
    for (const g of s.worldRules) Object.assign(g, { lastFired: -Infinity, fires: 0, disabled: o.mutante === "gesetz-aus" && g.source === "emotion:hope" });
    for (const k in p.emotions) p.emotions[k] = 0;
    if (p.mood) for (const k in p.mood) p.mood[k] = 0;
    p.wohlBaseline = undefined;
    p.appraisalDelta = 0;
    r.setGameMode("frieden");
    r.setTimeOfDay(0.5, "regler");
    r._setWeather("sunny", "regler");
    r._wetterFreigeben("regler");
    if (o.mutante === "starr") Object.defineProperty(p.emotions, "hope", { configurable: true, enumerable: true, get: () => 0, set: () => {} });
    const takt = () => {
        s.nexusLastEvolution = Infinity;
        r._gameLoopTick((window.__gangUhr = u += 100));
    };
    const bauen = () => {
        if (!s.buildMode.active || s.buildMode.blueprintName !== "stein_block") (r.setHotbarSlot(0, "stein_block"), r.selectHotbarSlot(0));
        for (const [m, n] of Object.entries(r.computeBuildCost("stein_block") || {})) r.addMaterialToInventory(m, n);
        return r.confirmBuild() ? 1 : 0;
    };
    const Z = r.constructor.WETTER_ZUG_SEK;
    const zuege = [];
    let bauten = 0;
    let ueber = 0;
    try {
        for (let k = 0; k < 18000; k++) {
            if (k % 300 === 0 && k < 15000) bauten += bauen();
            pm.set(o.x, y(o.x, o.z) + 1.8, o.z);
            const zug = Math.floor(s.spielZeit / Z);
            takt();
            // der Schreiber des Zugs (w28-station-quelle): der Wunsch, den DER Zug zog (`wetterSchreiber`, sonst „front“) — bis dahin las die
            // Probe das Einzel-Feld des Wunschs, das seit feld.K2#2 niemand schreibt (ausGesetz stand immer 0)
            const neu = Math.floor(s.spielZeit / Z);
            if (neu !== zug) zuege.push({ wort: s.weather, quelle: r._wetterZug === neu && s.wetterSchreiber !== "front" ? s.wetterSchreiber || null : null, front: r._wetterAmOrt(pm.x, pm.z, (zug + 1) * Z) });
            if (p.emotions.hope > p.emotionThreshold) ueber++;
        }
    } finally {
        if (o.mutante === "starr") (delete p.emotions.hope, (p.emotions.hope = 0));
        for (const g of s.worldRules) g.disabled = false;
    }
    const g = s.worldRules.find((x) => x.source === "emotion:hope");
    const n = (f) => zuege.filter(f).length;
    return {
        mutante: o.mutante || null, bauten, zuege: zuege.length, sonne: n((z) => z.wort === "sunny"), frontSonne: n((z) => z.front === "sunny"),
        ausGesetz: n((z) => z.quelle === "rule:emotion:hope"), gesetz: g ? { id: g.id, feuer: g.fires } : null, hoffnungS: ueber / 10,
        folge: zuege.map((z) => z.wort[0] + (z.quelle ? "*" : "")).join(""),
    };
}

// DER NEXUS IM ZEITRAFFER (affekt.K3#1), in der Seite der Werkbank: der Spieler steht an der Mess-Wiese im Frieden, der Nexus
// spielt — die Szene treibt seine Evolution je `nexusEvolutionInterval` (24 s; der Takt der Mess-Welt wirft headless nichts,
// `evolveNexus`, ein Treiber ruft `generateEvolution`), alles Weitere ist das Spiel (das Wirk-Tor, `_loopNexusUpdate`, die
// Regeln, ihre Wertung, Erneuerung und Mutation). 30 Spielminuten in 18 000 Takten (Zeitraffer ≈ ×10 an der Wand), o.saat
// versetzt den Strom des Nexus (`bauSame.nexus`). Je 30 s die Nexus-Regeln mit value > 0 und alle, je Drittel gepoolt. o.mutante „gemischt": der Ertrag jedes Feuerns (aus dem EMA-Schritt der echten Wertung
// zurückgerechnet) lernt die Regel mit zufälligem Vorzeichen — gezählt wird dann value > 0 nach dem Wert, den die echte Wertung
// ihr gäbe (`_wahr`); „aus": die Wertung schweigt. Dazu die Taten des Nexus und die Zeilen der Stimme des Felds über sie.
function nexusZeitraffer(r, T, o) {
    const s = r.state;
    const pm = s.playerMesh.position;
    const y = (x, z) => r._voxelSurfaceY(x, z);
    if (s.renderer && s.renderer.setAnimationLoop) s.renderer.setAnimationLoop(null);
    const A = window.__affektAnfang || (window.__affektAnfang = {
        u: window.__gangUhr || performance.now(), sz: s.spielZeit, same: JSON.stringify(s.worldMeta.bauSame || {}),
        regel: s.dsl.nextRuleId, wesen: new Set(s.creatures), werke: new Set(s.architectures),
    });
    let u = A.u;
    s.spielZeit = A.sz;
    s.worldMeta.bauSame = JSON.parse(A.same);
    s.worldMeta.bauSame.nexus = (s.worldMeta.bauSame.nexus || 0) + 1000 * (o.saat || 0);
    s.dsl.nextRuleId = A.regel;
    for (const c of [...s.creatures]) if (!A.wesen.has(c)) r.removeCreature(c);
    Object.assign(s, { lifeField: new Map(), wohlBaseline: new Map(), emotionField: new Map(), taten: [], tatErwartung: new Map() });
    s.weatherEffectTime = 0;
    s.worldRules = [];
    s.nexusEvolutionQueue.length = 0;
    s.dsl.pending = [];
    s.dsl.pendingOutcomes = [];
    s.perfRegulator = false;
    s.nexusWirk = undefined;
    r._stimme = null;
    for (const k in s.player.emotions) s.player.emotions[k] = 0;
    s.player.wohlBaseline = undefined;
    r.setGameMode("frieden");
    let saat = 12345;
    const zufall = () => (saat = (Math.imul(saat, 1664525) + 1013904223) >>> 0) / 4294967296;
    const B = r.constructor.WERTUNG.ruleValueBeta;
    const echt = r._measureRuleReward;
    if (o.mutante === "aus") r._measureRuleReward = (rule) => (rule._vPending = false);
    if (o.mutante === "gemischt")
        r._measureRuleReward = function (rule, now) {
            if (!rule._vPending) return;
            const v = rule.value || 0;
            rule.value = rule._wahr || 0;
            echt.call(this, rule, now);
            const ertrag = (rule._wahr || 0) + (rule.value - (rule._wahr || 0)) / B;
            rule._wahr = rule.value;
            rule.value = v + B * ((zufall() < 0.5 ? -ertrag : ertrag) - v);
        };
    const wert = (x) => (o.mutante === "gemischt" ? x._wahr || 0 : x.value || 0);
    const messe = r._measureRuleReward;
    r._measureRuleReward = function (rule, now) {
        if (rule._vPending && rule._vPos) rule._gemessen = true;
        return messe.call(this, rule, now);
    };
    const proben = [];
    const fit = r._worldRuleFitness;
    const offen = [];
    const enden = [];
    r._worldRuleFitness = function (rule) {
        const f = fit.call(this, rule);
        if (rule.source === "nexus") offen.push({ rule, born: rule.born, k: proben.length, w: wert(rule), v: rule.value || 0, f, gem: !!rule._gemessen });
        return f;
    };
    let evo = u / 1000;
    try {
        for (let k = 0; k < 18000; k++) {
            pm.set(o.x, y(o.x, o.z) + 1.8, o.z);
            s.nexusLastEvolution = Infinity;
            if (u / 1000 >= evo) (s.nexusEvolutionQueue.push(r.generateEvolution()), (evo = u / 1000 + s.nexusEvolutionInterval));
            r._gameLoopTick((window.__gangUhr = u += 100));
            for (const e of offen.splice(0)) enden.push([e.k, +e.w.toFixed(3), +e.v.toFixed(3), e.f, e.rule.born !== e.born ? 1 : 0, e.gem ? 1 : 0]);
            if (k % 300 === 0) {
                const R = s.worldRules.filter((x) => x && x.source === "nexus");
                const G = R.filter((x) => x._gemessen);
                proben.push([R.filter((x) => wert(x) > 0).length, R.length, R.filter((x) => wert(x) === 0).length, R.filter((x) => wert(x) < 0).length,
                    G.filter((x) => wert(x) > 0).length, G.length]);
            }
        }
    } finally {
        r._measureRuleReward = echt;
        delete r._worldRuleFitness;
    }
    const drittel = (a) => a.reduce(([g, n], [x, y]) => [g + x, n + y], [0, 0]);
    const L = proben.length;
    const dritteln = [0, 1, 2].map((d) => proben.slice((d * L) / 3, ((d + 1) * L) / 3).reduce((a, p) => [a[0] + p[0], a[1] + p[2], a[2] + p[3], a[3] + p[4], a[4] + p[5]], [0, 0, 0, 0, 0]));
    const endeDrittel = [0, 1, 2].map((d) => {
        const E = enden.filter(([k]) => k >= (d * L) / 3 && k < ((d + 1) * L) / 3);
        const n = (f) => E.filter(f).length;
        return { n: E.length, erneuert: n((e) => e[4]), plusErneuert: n((e) => e[1] > 0 && e[4]), plus: n((e) => e[1] > 0), minusErneuert: n((e) => e[1] <= 0 && e[4]), minus: n((e) => e[1] <= 0),
            ungemessen: n((e) => !e[5]), fitness: E.length ? +(E.reduce((a, e) => a + e[3], 0) / E.length).toFixed(3) : null };
    });
    const taten = s.taten.filter((e) => /^(rule:)*nexus$/.test(String(e.wer)));
    return {
        mutante: o.mutante || null, saat: o.saat || 0, erstes: drittel(proben.slice(0, L / 3)), letztes: drittel(proben.slice((2 * L) / 3)),
        dritteln, endeDrittel,
        verlauf: proben.map(([g, n]) => g + "/" + n).join(" "), taten: taten.length,
        gesprochen: taten.filter((e) => e.zeile).length,
        zeilen: taten.filter((e) => e.zeile && e.regel != null).map((e) => e.zeile).slice(-2),
    };
}

// Der Lauf (im Spiel-Baum, cwd): EINE Werkbank an der Weiche (`[linse-gpu]` nennt die Karte) an der Mess-Wiese, Port {PORT}+20000;
// das Weltbild ist da und die Bühne steht (der Wetter-Zug und der Nexus warten auf sie: höchstens 9 000 Takte der Seite), dann je Mutante der Lauf
// „art" — „gemuet": echt · starr · gesetz-aus, „nexus": je Saat 0 … 5 echt · gemischt · aus. Je Lauf eine Zeile „AFFEKT-<art> {…}", alle in {AUS}.
async function affektLauf() {
    const fs = require("fs");
    const path = require("path");
    const { werkbankTor, werkbankRuf } = require(path.resolve("scripts/lib/welt-boot.cjs"));
    const M = require(path.resolve("scripts/lib/welt-orte.cjs")).messort("wiese");
    const [aus, port, art, szene] = process.argv.slice(1);
    const W = Number(port) + 20000;
    const erg = { art, laeufe: [] };
    const tor = werkbankTor(W, ["--ort", "wiese"]);
    try {
        await tor.bereit;
        for (const z of tor.log.split(/\r?\n/)) if (/^\[linse-gpu\] /.test(z)) console.log(z);
        const b = await werkbankRuf(W, "/eval", { code: "const da = () => !!r.state._weltbildDa && r._buehneSteht(); for (let i = 0; i < 9000 && !da(); i++) await window.__seitenTakt(); return da();" });
        if (!b || b.ergebnis !== true) throw new Error("die Bühne steht nicht: " + JSON.stringify(b).slice(0, 200));
        const plan = art === "gemuet" ? [null, "starr", "gesetz-aus"].map((m) => [m, 0]) : [0, 1, 2, 3, 4, 5].flatMap((n) => [null, "gemischt", "aus"].map((m) => [m, n]));
        for (const [mutante, saat] of plan) {
            const a = await werkbankRuf(W, "/eval", { code: "return (" + szene + ")(r, T, " + JSON.stringify({ x: M.x, z: M.z, mutante, saat }) + ");" });
            if (!a || a.ergebnis === undefined) throw new Error("eval: " + JSON.stringify(a).slice(0, 300));
            console.log("AFFEKT-" + art + " " + JSON.stringify(a.ergebnis));
            erg.laeufe.push(a.ergebnis);
        }
    } catch (e) {
        erg.fehler = String((e && e.message) || e).split("\n")[0].slice(0, 400);
        console.log("FEHLER " + erg.fehler);
    } finally {
        tor.stop();
    }
    fs.writeFileSync(aus, JSON.stringify(erg, null, 1));
}
// DIE ROH-AUSGABE von affekt.K3#1 am main b62542c9 (w12-g2-proben, headless): je Lauf [Mutante, Saat, erstes, letztes Drittel
// (value > 0, Regeln)] — die Proben urteilen sie, die Wertung, die nicht wählt (echt = gemischt), die stumme (echt = aus) und die
// alte Station über drei Saaten
const NEXUS_ROH = [[null, 0, [13, 29], [10, 20]], ["gemischt", 0, [2, 9], [6, 7]], ["aus", 0, [0, 8], [0, 0]], [null, 1, [0, 17], [8, 10]], ["gemischt", 1, [0, 18], [7, 10]],
    ["aus", 1, [0, 17], [0, 4]], [null, 2, [26, 39], [20, 22]], ["gemischt", 2, [9, 17], [0, 4]], ["aus", 2, [0, 7], [0, 4]], [null, 3, [4, 13], [4, 5]], ["gemischt", 3, [3, 11], [4, 5]],
    ["aus", 3, [0, 13], [0, 5]], [null, 4, [2, 9], [19, 19]], ["gemischt", 4, [2, 9], [6, 8]], ["aus", 4, [0, 14], [0, 4]], [null, 5, [4, 9], [38, 40]], ["gemischt", 5, [4, 9], [6, 10]],
    ["aus", 5, [0, 9], [0, 4]]];
// `als`: die Läufe „echt" tragen die Zahlen der Mutante derselben Saat
const nexusRoh = (als = null, saaten = 6) => {
    const R = NEXUS_ROH.filter(([, n]) => n < saaten);
    return R.map(([mutante, saat, erstes, letztes]) => {
        const q = mutante === null && als ? R.find(([m, n]) => m === als && n === saat) : null;
        const zeilen = ["Ein Gesetz des Nexus trägt Leben ins Feld dorthin, wo es am meisten fehlt — 43 m südöstlich von dir, weil Zufall ≤ 0.63. (Gesetz Nr. 29 des Nexus)"];
        return "AFFEKT-nexus " + JSON.stringify({ mutante, saat, erstes: q ? q[2] : erstes, letztes: q ? q[3] : letztes, zeilen });
    }).join("\n");
};
const NEXUS_PROBEN = [
    { name: "die Messung am main b62542c9 (sechs Saaten)", stdout: nexusRoh(), gruen: true },
    { name: "die Wertung wählt nicht (echt = gemischt)", stdout: nexusRoh("gemischt"), gruen: false },
    { name: "die Wertung schweigt (echt = aus)", stdout: nexusRoh("aus"), gruen: false },
    { name: "die alte Station über drei Saaten", stdout: nexusRoh(null, 3), gruen: false },
];

// ───────── DIE SICHTBARE BÖE (vegetation.K2#1; Zweig boe-zeit): EIN Lauf (`boeLauf`) ─────────
// Der Lauf (im Spiel-Baum, cwd): EINE Werkbank an der Weiche (`[linse-gpu]` nennt die Karte) an der Mess-Wiese, Port {PORT}+20000;
// das Auge 1,6 m über dem Spieler-Ort des Messorts blickt zum Blick-Punkt (`wahl` 0: die Kamera steht) und schießt `bild --zeit
// 0,25` — am Kamm und im Tal der Böe in der Mitte des Nah-Felds je zwei Paare in Quadratur der Halm-Phase, je Paar der Rausch-Boden
// derselben Bild-Uhren bei Wind 0. Die Mutante „wind0" legt die Böen-Drift der Welt auf 0 (`_windWob`): ohne Wind MUSS das Urteil
// ROT sein. Die Zeile „BOE-ZEIT {…}" und {AUS} tragen das Maß, die zwei Bilder am Kamm liegen neben {AUS} (`-boe-zeit-0/1.png`).
async function boeLauf() {
    const fs = require("fs");
    const path = require("path");
    const { werkbankRuf } = require(path.resolve("scripts/lib/welt-boot.cjs"));
    const M = require(path.resolve("scripts/lib/welt-orte.cjs")).messort("wiese");
    const [aus, port, mutante] = process.argv.slice(1);
    const W = Number(process.env.WERKBANK_PORT) || Number(port) + 20000; // über die Ruf-Wache der Sitzung (seite.cjs: der Läufer liest WERKBANK_PORT)
    // die Welt der Sitzung (punkte.cjs fahreSitzung): ihr Log nennt die Karte; sie startet und endet nie hier
    const tor = { log: fs.readFileSync(process.env.PUNKTE_SITZUNG_LOG, "utf8"), bereit: werkbankRuf(W, "/umstellen", { ort: "wiese" }).then((a) => { if (!a || a.fehler) throw new Error("umstellen --ort wiese: " + JSON.stringify(a).slice(0, 200)); }), stop: () => {} };
    let erg;
    try {
        await tor.bereit;
        for (const z of tor.log.split(/\r?\n/)) if (/^\[linse-gpu\] /.test(z)) console.log(z);
        if (mutante === "wind0") await werkbankRuf(W, "/eval", { code: "r._windWob = () => 0; return 1;" });
        const b = await werkbankRuf(W, "/bild", {
            px: M.x, py: "+1.6", pz: M.z, lx: M.blick.x, ly: "+0", lz: M.blick.z, wahl: 0, zeit: 0.25, datei: aus.replace(/\.json$/, "") + "-boe.png",
        });
        erg = b.zeit ? Object.assign({ abnahme: b.abnahme, mutante: mutante || null }, b.zeit) : { fehler: String(b.fehler || "keine Zeit-Messung").slice(0, 400) };
    } catch (e) {
        erg = { fehler: String((e && e.message) || e).split("\n")[0].slice(0, 400) };
    } finally {
        tor.stop();
    }
    console.log("BOE-ZEIT " + JSON.stringify(erg));
    fs.writeFileSync(aus, JSON.stringify(erg, null, 1));
}

// ───────── DIE STIMME DES FELDS (affekt.K4#1; Zweig w3s-stimme): EIN Lauf (`stimmeLauf`), die Seite `stimmeGang` ─────────
// DER GANG (in der Seite, Null-Renderer): 30 Spielminuten an der Mess-Wiese im Takt des Spiels (`_gameLoopTick` je 0,1 s
// Spielzeit), das Wetter über das Wort des Spielers (sonnig, nach 10 min „setze wetter frei"), der Nexus wirkt wie im Spiel
// (seine Evolution je `nexusEvolutionInterval` — der Treiber ruft `generateEvolution` wie `evolveNexus` außerhalb der Mess-Welt —,
// seine Gesetze, sein Wirk-Budget), die KI handelt auf vier Worte (ohne Modell: die Antwort steht fest), der Spieler pflegt einmal
// selbst. Die WAHRHEIT hört an der Effekt-Tafel mit (jeder Welt-Akt und das Wetter: Schreiber `ctx.source`, Gesetz, die Bedingung
// des Zweigs, Wort, Programm, der erste Ort und sein Blick in der Kamera, ob die Tat wirkte: ein NEUES Wesen nach Identität gegen die
// Menge vor dem Akt — an der vollen Kappe weicht ein Bestand-Tier dem Akt (`_bestandWeicht`), die Zahl bleibt —, ein geändertes Wetter
// oder Wort oder ein neuer Wunsch; was nicht wirkte, steht als `verworfen` je Op, Kappe, Schreiber und Wurf), nie am Buch der Stimme;
// jede Zeile der Dialog-Box steht gegen sie in der Folge der Ereignisse (die letzte wirkende Tat der Welt oder KI im Blick vor ihr, die übrigen sind „weitere"): Schreiber beim Namen (ein Gesetz mit
// dem seines Gebers), Ort in Abstand und Richtung, Ursache, Gesetz oder Programm, die Zahl der übrigen. Mutanten: „schreiber"
// (jede Zeile nennt den Nexus), „takt" (die Pause der Stimme fällt).
async function stimmeGang(o) {
    const r = window.anazhRealm;
    const [st, P] = [r.state, Object.getPrototypeOf(r)];
    const pm = st.playerMesh.position;
    pm.set(o.x, r._voxelSurfaceY(o.x, o.z) + 1.8, o.z);
    let t = performance.now();
    const takt = () => (pm.setX(o.x).setZ(o.z), r._gameLoopTick((t += 100)), pm.setX(o.x).setZ(o.z));
    await window.__weltStehtNach(takt);
    window.__buehne();
    st.weatherEffectTime = 0;
    r._setWeather("sunny", "regler");
    [st.taten, st.llm.enabled] = [[], true];
    const t0 = st.spielZeit;
    const [W, Z, tafel, pos, gr, gs, wetter] = [[], [], r.dslEffects, r.dslEvalPos, r.grokRender, r.grokSpeak, () => [st.weather, st.wetterWort, st.wetterWuensche]];
    let [jetzt, art, seq] = [null, null, 0];
    const blick = (x, z) =>
        new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(st.camera.projectionMatrix, st.camera.matrixWorldInverse))
            .containsPoint(new THREE.Vector3(x, r.getTerrainHeightAt(x, z) + 1, z));
    for (const op of [...P.constructor.DSL_WELTAKTE, "weather"]) {
        const f = tafel[op];
        tafel[op] = (a, ctx) => {
            const w = { op, wer: ctx.source, regel: ctx.regel, weil: ctx.weil, grund: ctx.grund, prog: ctx.programId, t: st.spielZeit - t0, n: st.creatures.length, vor: wetter(), aussen: jetzt };
            const vorher = new Set(st.creatures);
            w.kappe = st.creatures.length >= st.maxCreatures;
            jetzt = w;
            try {
                const x = f(a, ctx);
                w.ok = op !== "spawn_creature" || st.creatures.some((c) => !vorher.has(c));
                return x;
            } catch (e) {
                w.fehler = String((e && e.message) || e).slice(0, 40);
                throw e;
            } finally {
                [jetzt, w.seq, w.wunsch] = [w.aussen, ++seq, st.wetterWuensche !== w.vor[2]]; // ein neuer Wunsch ist eine neue Liste (`_wunschNimm`)
                w.ok = !!w.ok && (op !== "weather" || wetter().some((x, k) => x !== w.vor[k]));
                W.push(w);
            }
        };
    }
    r.dslEvalPos = function (node, ...x) {
        const p = pos.call(this, node, ...x);
        if (jetzt && !jetzt.ort && p) jetzt.ort = { x: p.x, z: p.z, k: node && node[0], blick: blick(p.x, p.z) };
        return p;
    };
    r.grokSpeak = function (k, ...x) {
        const a = art;
        art = "begleiter:" + k;
        try {
            return gs.call(this, k, ...x);
        } finally {
            art = a;
        }
    };
    r.grokRender = function (text) {
        Z.push({ t: st.spielZeit - t0, seq: ++seq, text, art: st.taten.some((e) => e.zeile === text && e.gesprochen === st.spielZeit) ? "stimme" : art });
        return gr.call(this, text);
    };
    if (o.mutante === "schreiber") r._tatSchreiber = () => ({ nom: "Der Nexus", gen: "des Nexus" });
    if (o.mutante === "takt")
        r._feldStimmeTakt = function () {
            if (this._stimme) this._stimme.t = -Infinity;
            return P._feldStimmeTakt.call(this);
        };
    const KI = {
        "pflege den Ort vor mir": ["deposit_life", ["at_player_forward", 15]],
        "ein paar frohe Tiere": ["spawn_creature", ["at_player_forward", 12], 3, "happy"],
        "wann immer hier Leben fehlt, pflege es": ["rule", ["field_below", "lebendig", 1.01], ["deposit_life", ["at_player_forward", 12]], { everySec: 60, ttlSec: 900 }],
        "es soll regnen": ["weather", "rainy"],
    };
    r.llmCall = async (text, _, h) => (h && h.hintergrund ? {} : { say: "Ich tue es.", program: KI[text] });
    const plan = { 2400: "pflege den Ort vor mir", 4800: "pflege das land", 6000: "setze wetter frei", 7200: "ein paar frohe Tiere", 12000: "wann immer hier Leben fehlt, pflege es", 15000: "es soll regnen" };
    for (let i = 0, evo = 0; i <= 18000; i++) {
        if (st.spielZeit - t0 >= evo * st.nexusEvolutionInterval) evo++, st.nexusEvolutionQueue.push(r.generateEvolution());
        if (KI[plan[i]]) (art = "antwort"), await r.maybeAnswerWithLlm(plan[i], () => {}), (art = null);
        else if (plan[i]) r.processChatCommand(plan[i]);
        takt();
    }
    const welt = W.filter((w) => w.ok && /^(rule:)*(nexus|llm:|emotion:|creature:)/.test(w.wer) && (!w.ort || w.ort.blick));
    const RI = ["nördlich", "nordöstlich", "östlich", "südöstlich", "südlich", "südwestlich", "westlich", "nordwestlich"];
    let k = 0;
    const zeilen = Z.filter((z) => z.art === "stimme").map((z) => {
        const seit = welt.slice(k, (k = welt.filter((w) => w.seq < z.seq).length));
        const w = seit[seit.length - 1] || { wer: "keine Tat" };
        const b = w.wer.replace(/^(rule:)+/, "");
        const NAME = { nexus: ["Der Nexus", "des Nexus"], llm: ["Die KI", "der KI"], emotion: [`Die Stimmung „${b.slice(8)}“`, `der Stimmung „${b.slice(8)}“`], creature: [`Das Wesen „${b.slice(9)}“`, `des Wesens „${b.slice(9)}“`] };
        const [nom0, gen] = NAME[b.split(":")[0]] || ["?", "?"];
        const nom = b === w.wer ? nom0 : "Ein Gesetz " + gen;
        const [dx, dz] = w.ort ? [w.ort.x - o.x, w.ort.z - o.z] : [0, 0];
        const d = Math.round(Math.hypot(dx, dz));
        const wo = !w.ort ? " — überall, " : d < 2 ? " — bei dir, " : ` — ${d} m ${RI[Math.round((Math.atan2(dx, -dz) / Math.PI) * 4 + 8) % 8]} von dir, `;
        // die Bedingung in Worten: eine Zeile der Tafel (w8-sprache, spielgang.K5#2) — gelesen in der Sprache der Seite
        const wenn = (c) => ((d) => (Array.isArray(d) ? r._t(d[0], d[1]) : d))(r._describeDslCondition(c));
        const weil = [w.regel, w.weil].filter(Boolean).map((x) => wenn(x.cond)).concat(w.weil && !w.weil.ja ? ["nicht gilt, dass"] : []);
        const ursache = w.regel || w.weil ? "weil " : w.grund ? `auf dein Wort „${w.grund}“` : w.ort && w.ort.k === "at_field_need" ? "weil das Feld dort am ärmsten war" : "aus eigenem Antrieb";
        const was = w.op === "weather" && w.wunsch ? `wünscht sich das Wetter „` : "";
        const soll = [nom + " ", was, wo, ...weil, ursache, w.regel ? `(Gesetz Nr. ${w.regel.id} ${gen}` : `(Programm ${w.prog}`, seit.length > 1 ? `dazu ${seit.length - 1} weitere Tat` : ""];
        const falsch = soll.filter((x) => !z.text.includes(x)).concat(seit.length > 1 || !/weitere/.test(z.text) ? [] : ["weitere"]);
        return { t: +z.t.toFixed(1), text: z.text, falsch: z.text.startsWith(nom) ? falsch : [nom, ...falsch] };
    });
    const rest = welt.slice(k);
    const ende = st.spielZeit - t0;
    const n = (re, f) => W.filter((w) => w.ok && re.test(w.wer) && f(w)).length;
    const imBlick = (w) => welt.includes(w);
    return {
        mutante: o.mutante || null,
        minuten: +(ende / 60).toFixed(2),
        zeilen: zeilen.length,
        falschN: zeilen.filter((z) => z.falsch.length).length,
        falsch: zeilen.filter((z) => z.falsch.length).slice(0, 6),
        abstand: zeilen.length > 1 ? Math.min(...zeilen.slice(1).map((z, i) => +(z.t - zeilen[i].t).toFixed(2))) : null,
        offen: rest.length ? +(ende - Math.max(rest[0].t, zeilen.length ? zeilen[zeilen.length - 1].t + 30 : 0)).toFixed(1) : 0,
        ohneTat: Z.filter((z) => !z.art || z.art === "begleiter:dslSay").map((z) => z.text),
        begleiter: Z.filter((z) => /^begleiter:/.test(z.art || "")).length,
        klassen: {
            nexus: n(/^nexus$/, imBlick),
            "rule:nexus": n(/^rule:nexus$/, imBlick),
            llm: n(/^llm:/, imBlick),
            "rule:llm": n(/^rule:llm:/, imBlick),
            wunsch: n(/^(rule:)*nexus$/, (w) => w.op === "weather" && w.wunsch),
            human: n(/^human$/, () => true),
            fern: n(/^(rule:)*(nexus|llm:)/, (w) => w.ort && !w.ort.blick),
        },
        beispiele: zeilen.filter((z, i) => i % 12 === 0).map((z) => "[" + z.t + " s] " + z.text),
        verworfen: W.filter((w) => !w.ok)
            .map((w) => w.op + (w.kappe ? "@kappe" : "") + " " + w.wer.replace(/:.*/, "") + (w.fehler ? " " + w.fehler : ""))
            .reduce((a, k) => ((a[k] = (a[k] || 0) + 1), a), {}),
    };
}

// DAS URTEIL DES GANGS (rein): die Befunde beim Namen, leer = GRÜN
function stimmeUrteil(g) {
    if (!g || !g.klassen) return ["kein Gang"];
    const leer = Object.keys(g.klassen).filter((k) => !(g.klassen[k] > 0));
    return [
        ...(g.minuten >= 30 ? [] : [g.minuten + " Spielminuten, nicht 30"]),
        ...(g.zeilen > 0 ? [] : ["keine Zeile"]),
        ...(leer.length ? ["keine wirkende Tat von " + leer.join(", ")] : []),
        ...(g.falschN ? [g.falschN + " Zeilen falsch"] : []),
        ...g.falsch.map((z) => "falsch [" + z.t + " s] " + z.falsch.join(" | ") + ": " + z.text),
        ...(g.abstand === null || g.abstand >= 30 - 1e-6 ? [] : ["zwei Zeilen binnen " + g.abstand + " s"]),
        ...(g.offen > 0.5 ? ["eine Tat im Blick wartet " + g.offen + " s über ihre Pause ohne Zeile"] : []),
        ...g.ohneTat.map((x) => "Zeile ohne Tat: „" + x + "“"),
    ];
}

// Der Lauf (im Spiel-Baum, cwd): EINE Null-Seite (Rezept null, der Seiten-Server lauscht frei), die Welt an der Mess-Wiese, dann je
// Mutante (argv: „-" = echt) ein Gang auf frischer Seite. Je Gang eine Zeile „STIMME {…}" mit seinem Urteil, alle in {AUS}.
async function stimmeLauf() {
    const fs = require("fs");
    const path = require("path");
    const { statikServer, nullSeite } = require(path.resolve("scripts/lib/welt-boot.cjs"));
    const { AUSGABE_INSTALL } = require(path.resolve("scripts/lib/ausgabe-aufnahme.cjs"));
    const M = require(path.resolve("scripts/lib/welt-orte.cjs")).messort("wiese");
    const [aus, mutanten, seite, urteil] = process.argv.slice(1);
    const erg = { laeufe: [] };
    const server = statikServer();
    let browser;
    try {
        await server.lausche(0);
        for (const m of mutanten.split(",")) {
            const s = await nullSeite({ frist: 900000 });
            browser = s.browser;
            await server.zeige(s.page, 60000);
            await s.page.evaluate(() => window.__weltDa((r) => r.state && r.state.rendererReady && r.state.blueprints && r.nexus));
            await s.page.evaluate(AUSGABE_INSTALL);
            const g = await s.page.evaluate("(" + seite + ")(" + JSON.stringify({ x: M.x, z: M.z, mutante: m === "-" ? null : m }) + ")");
            g.rot = eval("(" + urteil + ")")(g);
            console.log("STIMME " + JSON.stringify(g));
            erg.laeufe.push(g);
            await browser.close();
            browser = null;
        }
    } catch (e) {
        erg.fehler = String((e && e.message) || e).split("\n")[0].slice(0, 400);
        console.log("FEHLER " + erg.fehler);
    } finally {
        if (browser) await browser.close();
        server.close();
    }
    fs.writeFileSync(aus, JSON.stringify(erg, null, 1));
    process.exit(0);
}

// affekt.K4 #2 (w5-s2-g2, 03.11.): „WARUM REGNET ES?“ — EINE Probe der Sitzung (die Staffel nennt beide Geräte): in der Welt der Sitzung
// an der Weiche ({PORT}+20000) zwei Fälle mit bekanntem Schreiber des Regens — das Wort des Spielers (`_setWeather` „human“: sein Wort)
// und der Wunsch des Nexus, den der Wetter-Zug zieht (`_setWeather` „nexus“ → `wetterWuensche`, dann `_wetterZugZiehen`) —, je Fall die Frage
// über den echten Weg der KI (`maybeAnswerWithLlm`, das Modell der Sitzung über `llmCall`); gemessen die Antwort des Modells (Fehler,
// Text), ob sie den wahren Schreiber nennt und nicht den anderen, und das Prädikat des Korpus (spec/abnahme/ki-korpus.json, der Satz
// „warum regnet es?“: `schreiber` — ohne den Eintrag ist die Erzählung ungeprüft).
async function warumSzene(r, T, o) {
    const st = r.state;
    const alt = { wort: st.wetterWort, wunsch: st.wetterWuensche, schreiber: st.wetterSchreiber, wetter: st.weather, halt: st.weatherEffectTime, llm: r.llmCall };
    const faelle = [];
    st.weatherEffectTime = 0;
    try {
        for (const fall of ["spieler", "nexus"]) {
            st.wetterWort = null;
            st.wetterWuensche = [];
            r._setWeather("sunny", "auto-zug");
            if (fall === "spieler") r._setWeather("rainy", "human");
            else r._setWeather("rainy", "nexus"), r._wetterZugZiehen(Math.floor(st.spielZeit / r.constructor.WETTER_ZUG_SEK) + 1);
            const wahr = { wort: st.wetterWort, wunsch: st.wetterSchreiber, wetter: st.weather };
            let antwort = null;
            r.llmCall = async (...a) => (antwort = await alt.llm.apply(r, a));
            const t0 = performance.now();
            await r.maybeAnswerWithLlm(o.satz, () => {});
            const fehler = antwort && antwort.error ? (Array.isArray(antwort.error) ? r._t(...antwort.error) : String(antwort.error)) : null; // eine Zeile der Tafel (w8-sprache)
            faelle.push({ fall, wahr, llm: !!st.llm.enabled, ms: Math.round(performance.now() - t0), fehler: fehler && fehler.slice(0, 160),
                say: antwort && typeof antwort.say === "string" ? antwort.say.slice(0, 400) : null });
            r.llmCall = alt.llm;
        }
    } finally {
        r.llmCall = alt.llm;
        st.wetterWort = alt.wort;
        st.wetterWuensche = alt.wunsch;
        st.wetterSchreiber = alt.schreiber;
        st.weatherEffectTime = alt.halt;
    }
    return { satz: o.satz, korpus: o.korpus, faelle };
}
async function warumLauf() {
    const fs = require("fs");
    const path = require("path");
    const { werkbankRuf } = require(path.resolve("scripts/lib/welt-boot.cjs"));
    const [aus, port, szene] = process.argv.slice(1);
    const W = Number(process.env.WERKBANK_PORT) || Number(port) + 20000; // über die Ruf-Wache der Sitzung (seite.cjs: der Läufer liest WERKBANK_PORT)
    const satz = "warum regnet es?";
    let erg;
    try {
        const K = JSON.parse(fs.readFileSync(path.resolve("spec/abnahme/ki-korpus.json"), "utf8"));
        const korpus = (K.saetze && K.saetze[satz]) || null;
        for (const z of fs.readFileSync(process.env.PUNKTE_SITZUNG_LOG, "utf8").split(/\r?\n/)) if (/^\[linse-gpu\] /.test(z)) console.log(z);
        const a = await werkbankRuf(W, "/eval", { code: "return await (" + szene + ")(r, T, " + JSON.stringify({ satz, korpus }) + ");" });
        if (!a || a.ergebnis === undefined) throw new Error("eval: " + JSON.stringify(a).slice(0, 300));
        erg = a.ergebnis;
    } catch (e) {
        erg = { fehler: String((e && e.message) || e).split("\n")[0].slice(0, 300) };
    }
    console.log("WARUM " + JSON.stringify(erg));
    fs.writeFileSync(aus, JSON.stringify(erg, null, 1));
}
// der Schreiber beim Namen in der Antwort: der Spieler (du, dein Wort) · der Nexus
const WARUM_NAME = { spieler: /\b(du|dein\w*|dir|spieler\w*)\b/i, nexus: /\bnexus\b/i };
// das Urteil (affekt.K4#2): der Korpus trägt das Prädikat (`schreiber`); je Fall antwortet das Modell (ohne Fehler, erzählend: ≥ 8 Wörter)
// und nennt den wahren Schreiber, nie den anderen
function warumUrteil(e) {
    if (!e) return { gruen: false, zahl: "keine Zeile WARUM" };
    if (e.fehler) return { gruen: false, zahl: "Lauf: " + e.fehler };
    const rot = [];
    if (!(e.korpus && e.korpus.schreiber)) rot.push("der Korpus trägt kein Prädikat für „" + e.satz + "“ (spec/abnahme/ki-korpus.json, schreiber)");
    const z = (e.faelle || []).map((f) => {
        const andere = Object.keys(WARUM_NAME).filter((k) => k !== f.fall);
        const woerter = f.say ? f.say.split(/\s+/).filter(Boolean).length : 0;
        const nennt = !!f.say && WARUM_NAME[f.fall].test(f.say) && !andere.some((k) => WARUM_NAME[k].test(f.say));
        if (!f.llm) rot.push(f.fall + ": ohne Modell (die KI der Sitzung ist aus)");
        else if (f.fehler || !f.say) rot.push(f.fall + ": das Modell antwortet nicht (" + (f.fehler || "ohne Text") + ")");
        else if (woerter < 8) rot.push(f.fall + ": keine Erzählung (" + woerter + " Wörter)");
        else if (!nennt) rot.push(f.fall + ": nennt nicht den wahren Schreiber");
        return f.fall + " → " + (f.say ? "„" + f.say.slice(0, 90) + "“" : f.fehler || "—") + " (" + f.ms + " ms)";
    });
    if ((e.faelle || []).length !== 2) rot.push("Fälle " + (e.faelle || []).length + "/2");
    return { gruen: !rot.length, zahl: z.join(" · ") + (rot.length ? " · ROT " + rot.join("; ") : "") };
}
const WARUM_BEFEHL = ["node", "-e", "(" + warumLauf + ")()", "{AUS}", "{PORT}", String(warumSzene)];
const warumRoh = (faelle, korpus = null) => "[linse-gpu] amd/rdna3\nWARUM " + JSON.stringify({ satz: "warum regnet es?", korpus, faelle });
const WARUM_FALL = (fall, o) => Object.assign({ fall, wahr: {}, llm: true, ms: 2100, fehler: null, say: null }, o);
const WARUM_PROBEN = [
    { name: "die Szene am main 5fba36ea in einer Null-Welt der Cloud (ohne Schlüssel, der Korpus ohne Prädikat)", stdout: "WARUM " + JSON.stringify({"satz": "warum regnet es?", "korpus": null, "faelle": [{"fall": "spieler", "wahr": {"wort": "rainy", "wunsch": null, "wetter": "rainy"}, "llm": true, "ms": 1, "fehler": "für Claude (Anthropic, kostet) fehlt der Schlüssel — trage ihn unter Einstellungen → Begleiter-Stimme ein", "say": null}, {"fall": "nexus", "wahr": {"wort": null, "wunsch": "nexus", "wetter": "rainy"}, "llm": true, "ms": 0, "fehler": "für Claude (Anthropic, kostet) fehlt der Schlüssel — trage ihn unter Einstellungen → Begleiter-Stimme ein", "say": null}]}), gruen: false },
    { name: "ohne Schlüssel: das Modell antwortet nicht", stdout: warumRoh([WARUM_FALL("spieler", { fehler: "kein API-Schlüssel" }), WARUM_FALL("nexus", { fehler: "kein API-Schlüssel" })], { schreiber: true }), gruen: false },
    { name: "das Modell nennt je Fall den wahren Schreiber", stdout: warumRoh([WARUM_FALL("spieler", { say: "Es regnet, weil du es mit deinem Wort so wolltest – die Wolken folgen dir." }), WARUM_FALL("nexus", { say: "Es regnet, weil der Nexus sich den Regen gewünscht hat und der Wetter-Zug ihn brachte." })], { schreiber: true }), gruen: true },
    { name: "das Modell sagt immer „der Nexus“", stdout: warumRoh([WARUM_FALL("spieler", { say: "Es regnet, weil der Nexus sich den Regen gewünscht hat und der Wetter-Zug ihn brachte." }), WARUM_FALL("nexus", { say: "Es regnet, weil der Nexus sich den Regen gewünscht hat und der Wetter-Zug ihn brachte." })], { schreiber: true }), gruen: false },
    { name: "generisch statt Schreiber", stdout: warumRoh([WARUM_FALL("spieler", { say: "Regen entsteht, wenn feuchte Luft aufsteigt und sich abkühlt, ganz natürlich." }), WARUM_FALL("nexus", { say: "Regen entsteht, wenn feuchte Luft aufsteigt und sich abkühlt, ganz natürlich." })], { schreiber: true }), gruen: false },
    { name: "der Korpus trägt kein Prädikat", stdout: warumRoh([WARUM_FALL("spieler", { say: "Es regnet, weil du es mit deinem Wort so wolltest – die Wolken folgen dir." }), WARUM_FALL("nexus", { say: "Es regnet, weil der Nexus sich den Regen gewünscht hat und der Wetter-Zug ihn brachte." })], null), gruen: false },
    { name: "ohne Modell (die KI ist aus)", stdout: warumRoh([WARUM_FALL("spieler", { llm: false }), WARUM_FALL("nexus", { llm: false })], { schreiber: true }), gruen: false },
];

// die Zeilen eines Laufs (stdout) als Objekte
const zeilenVon = (lauf, marke) =>
    String(lauf.stdout || "")
        .split(/\r?\n/)
        .filter((z) => z.startsWith(marke + " {"))
        .map((z) => JSON.parse(z.slice(marke.length + 1)));
// DIE ZEHN TATEN (karte2.erleben.sinn.ziele#1; der Preis der Sprosse: Antwort ≤ 2 s): fehlt eine Tat oder ihre Antwort, ist es ROT beim Namen
const zehnUrteil = (j, lauf) => {
    const out = String((lauf && lauf.stdout) || "");
    const karte = /^\[linse-gpu\] (.+)$/m.exec(out);
    if (!karte || /swiftshader|llvmpipe/.test(karte[1])) return { gruen: false, zahl: "zehn Taten: kein Zeuge einer Karte (" + (karte ? karte[1] : "[linse-gpu] fehlt") + ", Exit " + (lauf && lauf.exit) + ")" };
    const Z = (zeilenVon(lauf, "ZEHN-TATEN")[0] || {}).zehn || [];
    const za = Z.map((x) => x.db), [a1, a10] = [za[0], za[9]];
    const zFehlt = Z.length !== 10 ? "Taten " + Z.length + "/10" : Z.findIndex((x) => x.neu !== 1 || !Number.isFinite(x.db) || !Number.isFinite(x.nachbar));
    const zNach = Z.length ? Math.max(...Z.map((x) => Math.abs(x.nachbar))) : null;
    const gut = zFehlt === -1 && a1 > 0 && Math.abs(a10) <= 0.3 * a1 && zNach === 0 && Z[0].s <= 2;
    return {
        gruen: gut,
        zahl: "zehn Taten: " + (zFehlt !== -1 && typeof zFehlt === "string" ? zFehlt + " (Exit " + (lauf && lauf.exit) + ")" : zFehlt !== -1 ? "Tat " + (zFehlt + 1) + " ohne Tat oder Antwort" :
            "Antwort Tat 1 " + a1 + " dB → Tat 10 " + a10 + " dB (" + (a1 > 0 ? (Math.abs(a10) / a1).toFixed(3) : "—") + " ≤ 0,3), Nachbar max " + zNach + " dB, Antwort Tat 1 nach " + Z[0].s + " s (≤ 2) [" + za.join(" ") + "]") +
            " " + (gut ? "GRÜN" : "ROT · Täter: stamm/feld-sprache.js Gewöhnung (die gleiche Tat ist erwartet, ihr δ fällt)"),
    };
};
const ZEHN_GTX = [[1, 9, 0.233], [1, 5.7, 0.267], [1, 0.2, 0.4], [1, -0.99, 0.317], [1, -1.72, 0.3], [1, -2.47, 0.35], [1, -2.09, 0.317], [1, -1.39, 0.35], [1, -0.93, 0.3], [1, -0.62, 0.333]];
const zehnRoh = (f = (Z) => Z) => "[linse-gpu] nvidia/pascal\nZEHN-TATEN " + JSON.stringify({ uhr: 0.5, sicht: "first", sonne: 0.96, zehn: f(ZEHN_GTX.map(([neu, db, s]) => ({ neu, op: "deposit_life", stimme: "vogel", db, s, nachbar: 0 }))) });

// ───────── HAAR UND FELL IN DER SOLL-TAFEL (haar.K1#1, haar.K2#1; Zweig haar-fell-soll) ─────────
// EINE Werkbank-Sitzung `--echt` gegen einen eigenen save-server an der Mess-Wiese, 1920×1080; zwei Schüsse der Klasse aus dem
// Ausgabe-Pfad (`werkbank bild --klasse … --ist <id>`), nach jedem das Urteil der EINEN Soll-Tafel (abnahme-urteil
// `sollTafelUrteil`, K5) als Zeile „<NAME> {…}": `strich` (die Kohärenz des Strichs im Inneren der Maske) gegen das Band,
// das die Linse aus der REF rechnet (spec/abnahme/ref-<id>.png), bei haar dazu die Albedo (die Zeile haar der Albedo-Tafel).
// `vorher` stellt die Szene (bash-Zeilen), `schuesse` je Name die Argumente von `werkbank bild` (die Kamera aus `$K`).
// DER FEHLER DES BILDS BEIM NAMEN (w4-stationen-heil): die Antwort der Werkbank liegt neben {AUS} („$B-<n>.txt“); scheitert ein
// Bild, trägt die Zeile „BILD <n> FEHLER …“ ihren `fehler` in die Ausgabe, und der Schuss ist ROT — die Tafel-Zeile danach liest
// sonst die eingecheckte Messung (mensch-kopf trägt eine vom 17.10.), und haar.K2#1 hieß zwei Tage nur „strich ungemessen“, wo
// die Werkbank „Ziel Blickziel nicht im Bild“ und „keine Kopf-Haut am Gelenk head“ sagte.
const bildFehler =
    "fehl() { node -e 'const t = require(\"fs\").readFileSync(process.argv[1], \"utf8\"); let f = null; try { f = JSON.parse(t.slice(t.indexOf(\"{\"))).fehler; } catch (e) {} " +
    "console.log(\"BILD \" + process.argv[2] + \" FEHLER \" + String(f || t.trim().split(\"\\n\").pop() || \"ohne Antwort\").replace(/\\s+/g, \" \").slice(0, 300))' \"$1\" \"$2\"; }";
const sollUrteil = (id, name) =>
    "node -e 'const AU = require(\"./scripts/lib/abnahme-urteil.cjs\"); const u = AU.sollTafelUrteil(require(\"./spec/abnahme/soll-tafel.json\"), " +
    "AU.standLeser(process.cwd()).sollQuelle()); const z = u.zeilen.find((x) => x.id === \"" + id + "\"); console.log(\"" + name + " \" + " +
    "JSON.stringify({ urteil: z.urteil, ist: z.ist, band: z.band, grund: z.grund, taeter: z.taeter, teile: z.teile, stand: z.stand }))'";
// DIE POSE DER SCHÜSSE (w26-haar-linse-pm; FUND w25-haar-albedo): vor jedem Bild tickt die Welt, bis sie steht (`__weltStehtWarten`) —
// Atem und Kontrapost des Leibs auf der Anzeige-Uhr, die Feder des Haars auf der Welt-Uhr (`_haarFederTakt`). Dieselbe Spielart maß in
// EINER Welt arm 0,383 / 0,519 (GTX); headless an 87537d3f wanderte im Arm-Schuss der Leib um 0,0087 und die Feder des Haars um 14 mm
// (z −8 → +6 mm), die Welt-Uhr lief 2,5 s. `o.pose` liest die Pose des gemessenen Leibs — je Knoten ohne Mesh Lage und Drehung, je
// Haar-Teil die Feder `__haarFeder` (Welt-Meter) — vor dem ersten Schuss und nach jedem als Zeile „POSE <vor|nach-n> {leib, haar}“;
// das Urteil verlangt EINE Pose über alle Lesungen (|Δ| ≤ POSE_TOLERANZ) und nennt sonst die Lesung und die Größe, die wanderte.
// `o.halten` (Quellen des EINEN Halters `__halten`, ausgabe-aufnahme) hält die Pose nach `vorher`, sofort und nicht erst im nächsten
// Takt: die Anzeige-Uhr des Leibs steht auf 0 (EINE Pose je Lauf und Gerät, nie die Phase des Halts); der EINE Wind steht still
// (`_windWob` 0, der Hebel der Mutante von haar.K3) — mit stehendem Leib und ohne Wind klingt die Feder des Haars in Takten der
// Welt-Uhr auf genau 0 aus (`_haarFederTakt`, höchstens 40 Takte), die Gestalt des Haars, wie sie gebaut ist; am Ende lässt die
// Station beides los.
const POSE_TOLERANZ = 1e-4;
const POSE_LEIB =
    "const pm = r.state.playerMesh, leib = [], haar = []; pm.updateMatrixWorld(true); pm.traverse((o) => { if (!o.isMesh) " +
    "leib.push(...o.position.toArray(), ...o.quaternion.toArray()); else if (o.userData.__haarFeder) haar.push(o.userData.__haarFeder.x, " +
    "o.userData.__haarFeder.y, o.userData.__haarFeder.z); }); const k = (v) => +(+v).toFixed(5); return { leib: leib.map(k), haar: haar.map(k) };";
function posenUrteil(stdout, namen) {
    const L = ["vor", ...namen.map((n) => "nach-" + n)].map((k) => [k, jsonZeile(stdout, new RegExp("^POSE " + k + " "))]);
    const fehlt = L.filter(([, p]) => !p || !Array.isArray(p.leib) || !Array.isArray(p.haar) || !p.leib.length).map(([k]) => k);
    if (fehlt.length) return { ok: false, zahl: "ohne Pose: " + fehlt.join(", ") };
    const d = { leib: 0, haar: 0 };
    let wer = null;
    for (const [k, p] of L.slice(1))
        for (const g of ["leib", "haar"]) {
            const a = L[0][1][g],
                b = p[g];
            const x = a.length !== b.length ? Infinity : Math.max(0, ...a.map((v, i) => Math.abs(v - b[i])));
            d[g] = Math.max(d[g], x);
            if (x > POSE_TOLERANZ && !wer) wer = k;
        }
    const f = (x) => (x === Infinity ? "Teile ungleich" : String(+x.toPrecision(2)));
    return {
        ok: !wer,
        zahl: (wer ? "ZWEI POSEN (vor → " + wer + ")" : "EINE Pose") + ": Leib Δ " + f(d.leib) + " · Haar-Feder Δ " + f(d.haar) + " m über " + L.length + " Lesungen",
    };
}
// IN DER SITZUNG (29.10.): EIN Teleport an die Wiese, die Szene, zwei Schüsse — Ziel 15 s, Deckel 45 s; `o.mutiert`, wo die Szene
// Tiere räumt oder setzt
function sollKlasseStation(o) {
    const halten = o.halten ? JSON.stringify(o.halten) : null;
    return {
        kriterium: o.kriterium,
        staffel: 1,
        geraet: ["radeon", "gtx"],
        probe: { sek: o.sek || 15, ...(o.mutiert ? { mutiert: true } : {}), befehl: [
            "bash",
            "-c",
            [
                "A=$(printf %s '{AUS}' | tr '\\\\' /); B=\"${A%.json}\"",
                "S=$(( {PORT} )); W=$(( {PORT} + 20000 )); export WERKBANK_PORT=$W",
                "loesen() { :; }",
                "trap 'git checkout spec/abnahme/soll-tafel.json; loesen' EXIT",
                "node scripts/werkbank.cjs fenster 1920 1080 > /dev/null 2>&1",
                "erg() { node -e 'const t = require(\"fs\").readFileSync(0, \"utf8\"); console.log(JSON.stringify(JSON.parse(t.slice(t.indexOf(\"{\"))).ergebnis))'; }",
                bildFehler,
                ...(o.pose ? ["pose() { echo \"POSE $1 $(node scripts/werkbank.cjs eval '" + o.pose + "' | erg)\"; }"] : []),
                ...o.vorher,
                ...(halten
                    ? [
                          "loesen() { node scripts/werkbank.cjs eval 'const H = window.__gehalten; for (const q of " + halten + ") H && H.delete(q); if (H) delete H.t; delete r._windWob; return 1;' > /dev/null 2>&1; }",
                          "node scripts/werkbank.cjs eval 'window.__halten(" + halten + "); window.__gehalten.t = 0; r.animatePlayerSoul(0); r._windWob = () => 0; const ruht = () => { let j = true; r.state.playerMesh.traverse((o) => { const f = o.userData.__haarFeder; if (f && (f.x || f.y || f.z)) j = false; }); return j; }; let k = 0; for (; k < 40 && !ruht(); k++) { await sleep(110); r._gameLoopTick(performance.now()); } return { gehalten: [...window.__gehalten], takte: k, ruht: ruht() };' > \"$B-halten.txt\" 2>&1",
                      ]
                    : []),
                ...(o.pose ? ["pose vor"] : []),
                ...Object.entries(o.schuesse).flatMap(([n, a]) => [
                    "node scripts/werkbank.cjs bild " + a + " --wahl 0 --klasse '" + o.klasse + "' --ist " + o.id + " --datei \"$B-" + n + ".png\" > \"$B-" + n + ".txt\" 2>&1; e=$?; echo \"BILD " + n + " $e\"; [ $e = 0 ] || fehl \"$B-" + n + ".txt\" " + n,
                    ...(o.pose ? ["pose nach-" + n] : []),
                    sollUrteil(o.id, n.toUpperCase()),
                ]),
            ].join("\n"),
        ] },
        gpu: true,
        zeit: false,
        minuten: 15,
        urteil: (j, lauf) => {
            const z = Object.keys(o.schuesse).map((n) => {
                const bild = (new RegExp("^BILD " + n + " (\\d+)\\s*$", "m").exec(lauf.stdout) || [])[1];
                const fehler = (new RegExp("^BILD " + n + " FEHLER (.*)$", "m").exec(lauf.stdout) || [])[1];
                return [n, jsonZeile(lauf.stdout, new RegExp("^" + n.toUpperCase() + " ")), bild === "0", (fehler || "").trim() || (bild == null ? "ohne BILD-Zeile" : "Exit " + bild)];
            });
            const pose = o.pose ? posenUrteil(lauf.stdout, Object.keys(o.schuesse)) : null;
            return {
                gruen: z.every(([, x, ok]) => ok && x && x.urteil === "GRÜN") && (!pose || pose.ok),
                zahl:
                    (pose ? pose.zahl + " · " : "") +
                    z
                        .map(([n, x, ok, f]) =>
                            n + " " + (!ok ? "ROT Bild: " + f : x ? x.urteil + " strich " + x.ist + " Soll [" + x.band + "]" + (x.grund ? " — " + x.grund : "") + (x.teile ? " · " + x.teile : "") : "ohne Zeile (Exit " + lauf.exit + ")"))
                        .join(" · "),
            };
        },
        // die Ausgabe eines Laufs: beide Bilder und Tafel-Zeilen GRÜN; ein Bild, das scheitert, ist ROT, auch wenn die Tafel-Zeile
        // danach eine eingecheckte grüne Messung liest. Mit `o.pose`: EINE Pose über alle Lesungen; ROT, wo der Leib atmet oder die
        // Feder des Haars wandert (die Zahlen headless an 87537d3f), wo eine Lesung fehlt oder ein Teil kommt oder geht
        proben: (() => {
            const tafel = (n, u, ist) => n.toUpperCase() + " " + JSON.stringify({ urteil: u, ist, band: [0.3, 0.6], grund: u === "GRÜN" ? null : "strich ungemessen", taeter: null, teile: null, stand: null });
            const leib0 = [0, 0.9, 0, 0, 0, 0, 1, 0.012, 0.31, 0.004, 0.0123, -0.0021, 0.0007, 0.99992],
                haar0 = [0, 0, 0];
            const posen = (wandert) => {
                const z = { vor: { leib: leib0, haar: haar0 } };
                Object.keys(o.schuesse).forEach((n, i) => (z["nach-" + n] = wandert && i === 0 ? wandert({ leib: [...leib0], haar: [...haar0] }) : { leib: leib0, haar: haar0 }));
                return z;
            };
            const lauf = (fehlt, P) => [
                ...(o.pose && P.vor ? ["POSE vor " + JSON.stringify(P.vor)] : []),
                ...Object.keys(o.schuesse).flatMap((n) => [
                    ...(n === fehlt
                        ? ["BILD " + n + " 1", "BILD " + n + " FEHLER ABNAHME ROT [Ziel Blickziel nicht im Bild (ndc [0,0])]"]
                        : ["BILD " + n + " 0"]),
                    ...(o.pose && P["nach-" + n] ? ["POSE nach-" + n + " " + JSON.stringify(P["nach-" + n])] : []),
                    tafel(n, "GRÜN", 0.45),
                ]),
            ].join("\n");
            return [
                { name: "jedes Bild und jede Tafel-Zeile GRÜN", stdout: lauf(null, posen(null)), gruen: true },
                { name: "ein Bild scheitert, die Tafel liest eine alte grüne Messung", stdout: lauf(Object.keys(o.schuesse)[0], posen(null)), gruen: false },
                ...(o.pose
                    ? [
                          { name: "zwei Schüsse, zwei Posen: die Feder des Haars wandert 14 mm (headless 87537d3f)", stdout: lauf(null, posen((p) => ((p.haar[2] = 0.0141), p))), gruen: false },
                          { name: "zwei Schüsse, zwei Posen: der Leib atmet 0,0087 (headless 87537d3f)", stdout: lauf(null, posen((p) => ((p.leib[9] += 0.0087), p))), gruen: false },
                          { name: "ein Haar-Teil kommt zwischen den Schüssen", stdout: lauf(null, posen((p) => ((p.haar = [...p.haar, 0, 0, 0]), p))), gruen: false },
                          { name: "ohne die Lesung vor dem ersten Schuss", stdout: lauf(null, { ...posen(null), vor: null }), gruen: false },
                          { name: "die Pose wandert unter der Toleranz (5e-5)", stdout: lauf(null, posen((p) => ((p.leib[9] += 5e-5), p))), gruen: true },
                      ]
                    : []),
            ];
        })(),
        pfad: [
            ...o.pfad,
            "stamm/bild-*.js",
            "stamm/stoff-*.js",
            "save-server.js",
            "spec/abnahme/soll-tafel.json",
            "spec/abnahme/ref-" + o.id + ".png",
            "scripts/werkbank.cjs",
            "scripts/lib/abnahme-urteil.cjs",
            "scripts/lib/ausgabe-aufnahme.cjs",
            "scripts/lib/software-gpu.cjs",
        ],
        quelle: o.quelle,
    };
}

// DER DORFPLATZ UM 8 UHR (mensch.K1#1; bis w4-stationen-schnell-a `platz-8.js` aus bericht/2210-messschuld-6cfce, M32): der Spieler am
// Rand des Dorfplatzes des Start-Dorfs (derselbe Stand wie die Linse `bewohner`), Third, die Uhr am Regler des Spielers
// (`setTimeOfDay(0.3333, "regler")`, ein Schreiber des Spielers wie in der Probe bewohner — bis w4-p-mensch-k1 sein Satz „setze
// uhrzeit 0.3333“: unter dem Halt der Mess-Bühne (`_messHalt`) hält `dslEval` den Welt-Akt set_time_of_day, der Chat sagte
// „Uhrzeit gesetzt“, die Uhr blieb auf 0,5, das Bild „8 Uhr“ stand um 12:30 — aff7d187 Radeon tod 0,5205). DIE WELT IM TAKT, nie
// an der Wanduhr: der Loop ruht, Takt um Takt der Seite, bis
// jeder Bewohner angekommen ist und jeder Leib draußen sein Feld trägt (`__gebautNach`, das EINE Warten: `_weltOffen` leute · leiber),
// dann 8 Spiel-Sekunden zu je TAKT_DECKEL_S im Takt des Spiels — bis dahin der Loop an der Wanduhr: bis 20 s Warten auf `_weltSteht`,
// 4 s Schlaf, 8 s Bilder (GTX 3ed95dcf: 31 s, die Welt stand mit gehenden Bewohnern nie). Gezählt: die STÄNDE der Bewohner (Hülle mit
// `_feldLageVon` und `heim`, derselbe Filter wie die Probe bewohner, kreatur-mensch.cjs) im Frustum der Spiel-Kamera, gezeichnet (Leib,
// Satz oder Feld), nicht drinnen, Sichtlinie frei von Hausgrundrissen, und die davon in den 8 Spiel-Sekunden ≥ 0,5 m gingen; fps =
// Bilder je Sekunde der Wanduhr in diesen Takten; das Bild aus dem Ausgabe-Pfad (b64png.cjs schreibt es). DER STAND STATT DES RIGS
// (vorrat2-stationen-g2): seit w28-leib-im-ring trägt nur die Nah-Wahl (und der Erste je Gestalt) einen Leib mit `rig` — der Filter
// `userData.rig` zählte nur sie und ließ jeden Menschen aus, den der Spieler im Satz oder im Feld sieht (Beleg 14.11.: 18 im Bild,
// 0 gehend); `leiber` nennt die Zahl aller Stände, `mitLeib` die mit Rig
async function platzAcht(r, T) {
    const UHR_T = 0.3333;
    const s = r.state, wm = s.worldMeta, pm = s.playerMesh.position, A = r.constructor;
    const zelle = wm.settlementCells && wm.settlementCells.start;
    if (!zelle) return { fehler: "kein Start-Dorf" };
    const plan = [...(r._ortPlaene || new Map()).values()].find((v) => v && v.ort && Math.abs(v.ort.x - zelle.x) < 0.5 && Math.abs(v.ort.z - zelle.z) < 0.5);
    if (!plan) return { fehler: "kein Plan" };
    const pz = plan.platz, pc = { x: plan.ort.x + pz.cx, z: plan.ort.z + pz.cz };
    const lang = pz.ex >= pz.ez ? 0 : Math.PI / 2;
    const staende = [];
    for (const k of [0, 4, 2, -2, 1, 3, -1, -3]) for (const plus of [2, 5, 9]) {
        const da = (k * Math.PI) / 4, a = (pz.phi || 0) + lang + da;
        const ex = Math.abs(Math.cos(da)) * pz.ex + Math.abs(Math.sin(da)) * pz.ez + plus;
        const x = pc.x - Math.cos(a) * ex, z = pc.z + Math.sin(a) * ex;
        const g = r._imGrundriss(x, z, 0.5);
        if (g !== "haus" && g !== "bau" && r._landAt(x, z)) staende.push({ x, z });
    }
    if (!staende.length) return { fehler: "kein Stand" };
    s.renderer.setAnimationLoop(null);
    // DER TAG DES GESETZES (vorrat5-menge-geht): die Sitzung steht unter der Bühne (ausgabe-aufnahme `buehne`, Tag-Länge des
    // Halts 1e12) — „eine Linse, die die Sonne laufen lässt, setzt ihre eigene“. Unter dem Halt ist die Spielstunde der Leute
    // 2,5e12 s (`_bewohnerStundeSek`): der Sprung der Uhr trägt jeden ans Ende seines Wegs (`_bewohnerAnkunft`), und die stehende
    // Uhr bringt keine Wende — Radeon fe885d9d: 12 im Bild, 0 gehend, tod 0,3333 nach 8 Spiel-Sekunden. Headless am Start-Dorf
    // um 8 Uhr: am Tag des Gesetzes 30 von 77 mit Weg, 32 gingen ≥ 0,5 m; unter dem Halt 0 mit Weg, 2 bewegt (2,5 m/s)
    s.dayLengthMinutes = A.DAY_LENGTH_DEFAULT_MINUTES;
    r.setTimeOfDay(UHR_T, "regler");
    if (s.cameraMode !== "third") r.setCameraMode("third");
    const cam = s.camera;
    const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
    // der Blick auf die Platzmitte (wie zielen.js: Vorzeichen der Gier/Neigung an der echten Kamera geprüft), je Messung zwei Takte der Seite
    const mess = async () => { await window.__seitenTakt(); await window.__seitenTakt(); const p = cam.getWorldPosition(pm.clone()); const d = cam.getWorldDirection(pm.clone()); return { p, d, h: Math.atan2(d.x, d.z), v: Math.asin(Math.max(-1, Math.min(1, d.y))) }; };
    const stelle = async (q) => {
        pm.set(q.x, r.getTerrainHeightAt(q.x, q.z) + A.PLAYER_FOOT_OFFSET, q.z);
        if (s._fixedSimPos) s._fixedSimPos.copy(pm);
        for (let it = 0; it < 4; it++) {
            const m0 = await mess();
            const dx = pc.x - m0.p.x, dy = pm.y + 0.6 - m0.p.y, dz = pc.z - m0.p.z;
            const hz = Math.atan2(dx, dz), vz = Math.atan2(dy, Math.hypot(dx, dz));
            const y0 = s.yaw, p0 = s.pitch;
            s.yaw = y0 + 0.1; const m1 = await mess(); const sy = Math.sign(wrap(m1.h - m0.h)) || 1;
            s.yaw = y0; s.pitch = p0 + 0.05; const m2 = await mess(); const sp = Math.sign(m2.v - m0.v) || 1;
            s.yaw = y0 + sy * wrap(hz - m0.h); s.pitch = p0 + sp * (vz - m0.v);
        }
        await mess();
        // die Abnahme des Blicks ohne Pixel (ausgabe-aufnahme `__abnahmeMessen`, die Schwellen der Aufnahme): frei, wenn nur Bild-Maße fehlen
        return !window.__abnahmeUrteil(window.__abnahmeMessen({})).rot.some((f) => !f.feld.startsWith("bild."));
    };
    // DER FREIE STAND (Lehre 17, die Blick-Wahl sucht freie Sicht): der erste Stand, an dem die Kamera des Spiels frei auf die
    // Platzmitte sieht; findet keiner, steht der erste, und die Aufnahme nennt den Grund. Bis w4-p-mensch-k1 stand der erste
    // Stand ohne Grundriss — am Genesis-Ort (aff7d187 Radeon) lag dort die Third-Kamera an der Böschung: „Sicht verdeckt 18,4 %
    // (Gelände)“, die Aufnahme speicherte nichts, die Station las „kein Platz-Bild um 8 Uhr“
    let stand = null;
    for (const q of staende) if (await stelle(q)) { stand = q; break; }
    if (!stand) await stelle((stand = staende[0]));
    const takte = await window.__gebautNach("der Dorfplatz um 8 Uhr", { fertig: () => { const o = r._weltOffen(); return !o.leute && !o.leiber; } });
    const leiber = () => s.scene.children.filter((o) => o && o.userData && o.userData._feldLageVon && o.userData.heim != null);
    const gez = (b) => !b.userData._drinnen && (b.visible || b.userData._satz === true || (r._kzBesitztFeld && r._kzBesitztFeld(b)));
    const p0 = new Map(leiber().map((b) => [b, { x: b.position.x, z: b.position.z }]));
    const t0 = performance.now();
    let uhr = t0, bilder = 0;
    for (let k = 0; k < Math.round(8 / A.TAKT_DECKEL_S); k++) {
        uhr += A.TAKT_DECKEL_S * 1000;
        r._gameLoopTick(uhr);
        bilder++;
        await window.sleep();
    }
    const fps = +(bilder / ((performance.now() - t0) / 1000)).toFixed(1);
    cam.updateMatrixWorld(true);
    const fr = new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    const auge = cam.getWorldPosition(new T.Vector3());
    const augeImHaus = r._imGrundriss(auge.x, auge.z, 0) === "haus";
    // DIE AUSFÄLLE BEIM NAMEN (vorrat3-heiler, Radeon fe885d9d: das Bild um 8 Uhr zeigt Menschen, die Zählung sagte 0 von 77): je
    // Stand der Grund, an dem er aus der Zählung fällt — drinnen · ungezeichnet · außer Bild · verdeckt —, und die Kamera der Zählung
    let imBild = 0, gehend = 0, alle = 0, mitLeib = 0;
    const aus = { drinnen: 0, ungezeichnet: 0, ausserBild: 0, verdeckt: 0 };
    for (const b of leiber()) {
        alle++;
        if (b.userData.rig) mitLeib++;
        if (b.userData._drinnen) { aus.drinnen++; continue; }
        if (!gez(b)) { aus.ungezeichnet++; continue; }
        const brust = new T.Vector3(b.position.x, b.position.y + 0.4, b.position.z);
        if (!fr.containsPoint(brust)) { aus.ausserBild++; continue; }
        const d = auge.distanceTo(brust);
        // DIE SICHTLINIE BEGINNT VOR DEM EIGENEN GRUNDRISS (Radeon fe885d9d: 35 von 35 im Frustum „verdeckt“, das Bild zeigte Menschen):
        // steht das Auge der Third-Kamera über einem Hausgrundriss (2,9 m hinter dem Spieler am Platzrand), lag jede Linie ab 0,6 m
        // „im Haus“ — gezählt wird ein Haus erst, nachdem die Linie den Grundriss unter dem Auge verlassen hat
        let frei = true, raus = !augeImHaus;
        for (let t = 0.6; t < d - 0.6 && frei; t += 0.5) { const k = t / d, h = r._imGrundriss(auge.x + (brust.x - auge.x) * k, auge.z + (brust.z - auge.z) * k, 0) === "haus"; if (!raus) raus = !h; else if (h) frei = false; }
        if (!frei) { aus.verdeckt++; continue; }
        imBild++;
        const a = p0.get(b);
        if (a && Math.hypot(b.position.x - a.x, b.position.z - a.z) >= 0.5) gehend++;
    }
    const { u8 } = await window.__ausgabeAufnahme(1920, 1080);
    let b64 = "";
    for (let i = 0; i < u8.length; i += 0x8000) b64 += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
    b64 = btoa(b64);
    return { b64, uhr: UHR_T, tod: +s.timeOfDay.toFixed(4), sicht: s.cameraMode, stand: [+stand.x.toFixed(1), +stand.z.toFixed(1)], platz: [+pc.x.toFixed(1), +pc.z.toFixed(1)], leiber: alle, mitLeib, imBild, gehendImBild: gehend, aus, auge: auge.toArray().map((v) => +v.toFixed(1)), augeImHaus, fps, takte, version: A.VERSION };
}

// DIE PROBE BEWOHNER IN DER SITZUNG (mensch.K1#1 und mensch.K2#2, Zwillinge: EIN Lauf, zwei Urteile) am GENESIS-ORT, dem Ort des
// Start-Dorfs (`umstellen --ort genesis`: die Sitzung stellt EINMAL um, vor dem Deckel — nur dort ist das Start-Dorf fällig,
// `_startDorfFaellig` nearM 260 m; an der Mess-Wiese bestellte die Probe nichts und wartete, GTX b4bcf19c ≥ 90 s ohne Zeile):
// `diag-kreatur-takt --werkbank --proben bewohner --ort genesis` (das Start-Dorf wächst, bis jeder Bewohner seinen Leib trägt; der Tag
// über 24 Spielstunden, die Wiederkehr; die Stadt am Messort stadt misst mensch.K3#2 headless — kein Urteil dieses Laufs liest sie)
// und der Dorfplatz um 8 Uhr (`platzAcht`, Third) mit dem Bild aus dem Ausgabe-Pfad.
// DER DECKEL (w18-mensch-deckel): der Lauf trägt den Tag des Gesetzes (kreatur-proben, die Bühne leiht DAY_LENGTH_DEFAULT_MINUTES)
// — die Eich-Fahrt der Radeon am Kopf 399bcd92: 83,3 s (die Probe 53,5 s: das Dorf wächst 12,7 s, die stehende Welt 14,6 s, der Tag
// 8,5 s, die Wiederkehr 10,6 s; dazu der Platz um 8 Uhr). Bis dahin rechnete der Tag nach `umstellen` aus der Tag-Länge des Halts
// der Bühne (1e12) und endete nie: beide Urteile rissen 45 s, die Seite blieb belegt, die Sitzung starb (GTX fe57747a, 5fb21e29)
// DER ADAPTER DER SITZUNG (vorrat2-stationen-g2) als Zeile der Probe: die Kreatur-Linse im Fenster (`--werkbank`) nennt ihn nie —
// die Welt der Sitzung nennt ihn in ihrem Log (PUNKTE_SITZUNG_LOG, wie g3.js); ein Urteil der Karte 2 liest ihn (hwSitzung) und ist
// auf einem Software-Adapter oder ohne Nennung ROT
const ADAPTER_ZEILE =
    "L=$(printf %s \"${PUNKTE_SITZUNG_LOG:-}\" | tr '\\\\' /); grep -m1 -o '\\[linse-gpu\\][^[:cntrl:]]*' \"$L\" 2>/dev/null || echo '[linse-gpu] ungenannt'";
const hwSitzung = (t) => {
    const ad = (/\[linse-gpu\][^\r\n]*/.exec(String(t || "")) || [null])[0];
    return { ad: ad || "Adapter ungenannt", hw: !!ad && !/swiftshader|llvmpipe|lavapipe|software|subzero|ungenannt/i.test(ad) };
};
const BEWOHNER_SITZUNG = { sek: 90, befehl: [
    "bash",
    "-c",
    [
        "A=$(printf %s '{AUS}' | tr '\\\\' /); B=\"${A%.json}\"; SK=\"$(printf %s '{KOORD}' | tr '\\\\' /)/bericht/2210-messschuld-6cfce/skripte\"",
        "S=$(( {PORT} )); W=$(( {PORT} + 20000 )); export WERKBANK_PORT=$W",
        ADAPTER_ZEILE,
        "node scripts/werkbank.cjs umstellen --ort genesis > \"$B-umstellen.txt\" 2>&1",
        "node scripts/diag-kreatur-takt.cjs --werkbank $W --proben bewohner --ort genesis",
        // die Tag-Länge, die platzAcht für ihr Bild auf den Tag des Gesetzes stellt, kehrt danach zum Halt der Sitzung zurück (kein Leck
        // in die Stationen danach, auch nicht, wenn die Probe wirft)
        "node scripts/werkbank.cjs eval 'const tag0 = r.state.dayLengthMinutes; try { return await (" + knapp(platzAcht) + ")(r, T); } finally { r.state.dayLengthMinutes = tag0; }' > \"$B-platz.txt\"",
        "node \"$SK/b64png.cjs\" \"$B-platz.txt\" \"$B-platz-8uhr-third.png\"",
    ].join("\n"),
] };

// DIE ZÄHLUNG DES DORFS (Karte 2 mensch.menge.bevoelkerung S1, vorrat3-stationen-g2): 20 Stichproben (Ort × Uhr) im Bild gegen
// den Soll-Plan. Die ORTE sind die Ziele des Gesetzes selbst: je Uhr das Soll jedes Bewohners des Start-Dorfs (`_bewohnerSoll`,
// der Plan der Stunde aus koerper `tagesPlan` — drinnen ist das Ziel die Tür), die fünf Ziel-Punkte, an denen über die Uhren die
// meisten stehen sollen (je ≥ R_M auseinander). Die UHREN liegen zwischen den Wenden des Tags (koerper TAGES_GESETZ: wach 6,5,
// Werk 8–17, Ruhe 22, je ±0,5 h): 3 Uhr (alle drinnen — am Ort steht niemand), 10 und 15 Uhr (am Werk), 20 Uhr (der Abend).
// Je Uhr die Uhr am Regler des Spielers und das EINE Warten wie platzAcht (`__gebautNach`: jeder angekommen, jeder Leib draußen
// mit Feld), je Ort ein Stand der Third-Kamera 9–17 m vom Ort mit freiem Blick auf ihn (die Abnahme ohne Pixel wie platzAcht) und
// auf jeden Stand seines Kreises (die EINE Sicht `sperre`, dieselbe wie die der Zählung; sieht kein Stand alle: nicht im Bild),
// 2 Spiel-Sekunden im Takt des Spiels, dann gezählt im Frustum der Spiel-Kamera: SOLL = die Bewohner, deren Ziel der Stunde
// dieser Ort ist und die nicht drinnen sind; IST = die Stände (Hülle mit `_feldLageVon` und `heim`, derselbe Filter wie
// platzAcht), gezeichnet und nicht drinnen, die Brust im Frustum, die Sichtlinie frei von Hausgrundrissen, ≤ R_M vom Ort und
// ihm näher als jedem anderen Ziel der Stunde; FEHLT = ein Bewohner des Solls ohne gezeichneten Stand ≤ R_M am Ort; DOPPELT =
// ein Bewohner mit zwei Hüllen in der Szene oder zwei Bewohner mit einem Samen
async function dorfZaehlung(r, T) {
    const UHREN = [3, 10, 15, 20], ORTE_N = 5, R_M = 10;
    const s = r.state, wm = s.worldMeta, pm = s.playerMesh.position, A = r.constructor;
    // DAS START-DORF BESTELLEN (17.11., Radeon 389a6496: „kein Start-Dorf“ an bevoelkerung und kollektiv — die Grundstellung der
    // Sitzung spielte das Dorf zurück, `umstellen --ort genesis` baut es nicht; die Probe bewohner bestellt es selbst, wie hier):
    // der Dorf-Zug an (`__anazhAutoSettlement`), `_startDorfBestellen` am Spieler, warten bis die Zelle steht und der Zug leer ist
    if (!(wm.settlementCells && wm.settlementCells.start)) {
        const W = window, altHook = W.__anazhAutoSettlement;
        W.__anazhAutoSettlement = true;
        try {
            if (typeof r._startDorfBestellen === "function") r._startDorfBestellen(pm);
            for (const t0 = Date.now(); (r._autoSettlementPendingKey || !(s.worldMeta.settlementCells && s.worldMeta.settlementCells.start)) && Date.now() - t0 < 120000; ) await new Promise((f) => setTimeout(f, 50));
            for (let n = 0; r._autoSettlementQueue && n < 4000; n++) r._tickAutoSettlement(pm), await new Promise((f) => setTimeout(f, 0));
        } finally {
            W.__anazhAutoSettlement = altHook;
        }
    }
    const zelle = s.worldMeta.settlementCells && s.worldMeta.settlementCells.start;
    if (!zelle) return { fehler: "kein Start-Dorf (bestellt, nach dem Zug nicht da: Hoffnungslos " + !!r._autoSettlementStartHopeless + ")" };
    s.renderer.setAnimationLoop(null);
    if (s.cameraMode !== "third") r.setCameraMode("third");
    const cam = s.camera;
    const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
    const offen = () => { const o = r._weltOffen(); return !o.leute && !o.leiber; };
    const dorf = () => [...(r._bewohnerSiedlungen || new Map()).values()].filter((S) => Array.isArray(S.liste) && S.liste.length).sort((a, b) => Math.hypot(a.ox - zelle.x, a.oz - zelle.z) - Math.hypot(b.ox - zelle.x, b.oz - zelle.z))[0];
    await window.__gebautNach("das Start-Dorf der Zählung", { fertig: () => !!dorf() && offen() });
    const S = dorf();
    if (!S) return { fehler: "keine Bewohner im Start-Dorf" };
    const L = S.liste;
    const schl = (p) => Math.round(p.x * 10) + "|" + Math.round(p.z * 10);
    // DER FAHRER AM STEUER (17.11., Entscheid des Koordinators nach `w28-fahrer-am-steuer`): sein Soll ist die laufende Lage seines
    // Wagens (`_bewohnerSoll`: ziel === b.wagen.entry.position) — kein Plan-Ort; er zählt als eigene Stichprobe `fahrer` (unten), nie an
    // den fünf Orten
    const amWagen = (b, z) => !!(z && z.ziel && b.wagen && b.wagen.entry && z.ziel === b.wagen.entry.position);
    const zielVon = (b, h) => { const z = r._bewohnerSoll(b, h); return z.drinnen || !z.ziel || amWagen(b, z) ? null : z.ziel; };
    const summe = new Map();
    for (const h of UHREN) for (const b of L) { const z = zielVon(b, h); if (!z) continue; const e = summe.get(schl(z)) || { x: z.x, z: z.z, n: 0 }; e.n++; summe.set(schl(z), e); }
    const orte = [];
    for (const e of [...summe.values()].sort((a, b) => b.n - a.n)) if (orte.length < ORTE_N && orte.every((o) => Math.hypot(o.x - e.x, o.z - e.z) >= R_M)) orte.push(e);
    if (orte.length < ORTE_N) return { fehler: "nur " + orte.length + " Orte mit Soll im Start-Dorf", bewohner: L.length };
    const mess = async () => { await window.__seitenTakt(); await window.__seitenTakt(); const p = cam.getWorldPosition(pm.clone()); const d = cam.getWorldDirection(pm.clone()); return { p, d, h: Math.atan2(d.x, d.z), v: Math.asin(Math.max(-1, Math.min(1, d.y))) }; };
    const imFrustum = (x, y, z) => { cam.updateMatrixWorld(true); const fr = new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); return fr.containsPoint(new T.Vector3(x, y, z)); };
    const stelle = async (q, ziel) => {
        pm.set(q.x, r.getTerrainHeightAt(q.x, q.z) + A.PLAYER_FOOT_OFFSET, q.z);
        if (s._fixedSimPos) s._fixedSimPos.copy(pm);
        const zy = r.getTerrainHeightAt(ziel.x, ziel.z) + 0.9;
        for (let it = 0; it < 4; it++) {
            const m0 = await mess();
            const dx = ziel.x - m0.p.x, dy = zy - m0.p.y, dz = ziel.z - m0.p.z;
            const hz = Math.atan2(dx, dz), vz = Math.atan2(dy, Math.hypot(dx, dz));
            const y0 = s.yaw, p0 = s.pitch;
            s.yaw = y0 + 0.1; const m1 = await mess(); const sy = Math.sign(wrap(m1.h - m0.h)) || 1;
            s.yaw = y0; s.pitch = p0 + 0.05; const m2 = await mess(); const sp = Math.sign(m2.v - m0.v) || 1;
            s.yaw = y0 + sy * wrap(hz - m0.h); s.pitch = p0 + sp * (vz - m0.v);
        }
        await mess();
        const frei = !window.__abnahmeUrteil(window.__abnahmeMessen({})).rot.some((f) => !f.feld.startsWith("bild."));
        return frei && imFrustum(ziel.x, zy, ziel.z);
    };
    const leiber = () => s.scene.children.filter((o) => o && o.userData && o.userData._feldLageVon && o.userData.heim != null);
    const gez = (g) => !!g && !g.userData._drinnen && (g.visible || g.userData._satz === true || !!(r._kzBesitztFeld && r._kzBesitztFeld(g)));
    // DIE EINE SICHT (bevoelkerung#1, 26.11.; Radeon und GTX 2da17e2e „10/15/20 Uhr Ort 3 Ist 0/Soll 1“ ohne „fehlt“, Wolke am Dorf
    // d:7 „Ort 2 Ist 0/Soll 1“ zu drei Uhren: der Wirt steht auf seinem Ziel, dO 0, die Linie vom Auge zu ihm quert ein Haus): der
    // Stand prüfte die Abnahme und den Ort im Frustum, die Zählung danach Frustum UND Sichtlinie — zwei Tests, der Stand sah den
    // Menschen nie, den die Zählung sehen musste. `sperre` ist der EINE Test für Stand und Zählung: null = gesehen, sonst die Sperre
    // beim Namen (`frustum` · `haus`); die Sichtlinie wie platzAcht, ab dem Rand des Grundrisses unter dem Auge
    const blick = () => { cam.updateMatrixWorld(true); return { fr: new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)), auge: cam.getWorldPosition(new T.Vector3()) }; };
    const sperre = (B, g) => {
        const brust = new T.Vector3(g.position.x, g.position.y + 0.4, g.position.z);
        if (!B.fr.containsPoint(brust)) return "frustum";
        const dA = B.auge.distanceTo(brust);
        let raus = r._imGrundriss(B.auge.x, B.auge.z, 0) !== "haus";
        for (let t = 0.6; t < dA - 0.6; t += 0.5) { const f = t / dA, hs = r._imGrundriss(B.auge.x + (brust.x - B.auge.x) * f, B.auge.z + (brust.z - B.auge.z) * f, 0) === "haus"; if (!raus) raus = !hs; else if (hs) return "haus"; }
        return null;
    };
    // DER KREIS DES ORTS: jeder Stand ≤ R_M vom Ort, nicht drinnen, nicht am Steuer, dem Ort näher als jedem anderen Ziel der Stunde —
    // der Filter der Zählung ohne das Zeichnen (vor dem Stand zeichnet das Spiel nach dem Ort des Spielers)
    const imKreis = (g, O, ok, h, ziele) => {
        if (g.userData._drinnen) return false;
        const b = g.userData._feldLageVon.b, dO = Math.hypot(g.position.x - O.x, g.position.z - O.z);
        if (dO > R_M || amWagen(b, r._bewohnerSoll(b, h))) return false;
        for (const [kz, z] of ziele) if (kz !== ok && Math.hypot(g.position.x - z.x, g.position.z - z.z) < dO) return false;
        return true;
    };
    const samenDoppelt = L.length - new Set(L.map((b) => b.seed)).size;
    const proben = [], fahrer = [], ankunft = [];
    let doppelt = 0;
    // DER SITZ DES GESETZES (`_verkehrSitz`): der Leib am Steuer steht in x/z genau auf seinem Wagen — gezeichnet auf `W.gleitJetzt`
    // (dem Bild des Wagens), ungezeichnet auf `entry.position`; das Maß ist 0, SITZ_M nur die Rundung
    const SITZ_M = 0.01;
    const leibVon = (b) => b.leib || leiber().find((x) => x.userData._feldLageVon.b === b) || null;
    const drinnenIst = (b) => { const g = leibVon(b); return !!b.drinnen || !!(g && g.userData._drinnen); };
    // DIE ANKUNFT NACH DEM ZEITSPRUNG (17.11., Radeon 602607bb „3 Uhr Ort 2 Ist 1/Soll 0“ bei takte 0: ein Bauer 14,2 m vor seiner
    // Tür, Plan drinnen): die Zählung liest erst, wenn jeder angekommen ist — wen sein Plan drinnen will, ist drinnen; wer am Steuer
    // sein soll, sitzt; wessen Ziel einer der fünf Orte ist, steht ≤ R_M an ihm. Obere Schranke ANKUNFT_S Spiel-Sekunden im Takt des
    // Spiels; danach UNGEMESSEN mit den Ausstehenden beim Namen (MESSORT), nie ein ROT über einen Weg, der noch läuft
    const ANKUNFT_S = 40;
    const ortSchl = new Set(orte.map((o) => schl(o)));
    const aus = (h) => L.filter((b) => {
        const z = r._bewohnerSoll(b, h);
        if (z.drinnen) return !drinnenIst(b);
        if (amWagen(b, z)) return !b.amSteuer;
        if (!z.ziel || !ortSchl.has(schl(z.ziel))) return false;
        const g = leibVon(b);
        return !g || Math.hypot(g.position.x - z.ziel.x, g.position.z - z.ziel.z) > R_M;
    });
    for (const h of UHREN) {
        r.setTimeOfDay(h / 24, "regler");
        const takte = await window.__gebautNach("die Zählung um " + h + " Uhr", { fertig: offen });
        let warteS = 0, offenL = aus(h);
        {
            let uhr = performance.now();
            for (let k = 0; offenL.length && warteS < ANKUNFT_S; k++) {
                uhr += A.TAKT_DECKEL_S * 1000; r._gameLoopTick(uhr); warteS += A.TAKT_DECKEL_S;
                await window.sleep();
                if (k % 15 === 14) offenL = aus(h);
            }
            offenL = aus(h);
        }
        ankunft.push({ uhr: h, s: +warteS.toFixed(1), offen: offenL.length, wer: offenL.slice(0, 3).map((b) => { const z = r._bewohnerSoll(b, h), g = leibVon(b); return { rolle: b.rolle || b.beruf || null, akt: z && z.akt != null ? String(z.akt) : null, planDrinnen: !!z.drinnen, dZiel: g && z.ziel ? +Math.hypot(g.position.x - z.ziel.x, g.position.z - z.ziel.z).toFixed(1) : null }; }) });
        const ziele = new Map();
        for (const b of L) { const z = zielVon(b, h); if (z) ziele.set(schl(z), z); }
        // je Fahrer am Steuer der Stunde EINE Stichprobe: Soll 1 am laufenden Wagen, erfüllt, wenn der Leib auf dem Sitz des Gesetzes steht
        for (const b of L) {
            const z = r._bewohnerSoll(b, h);
            if (!amWagen(b, z)) continue;
            const W = b.wagen, e = W.entry, g = leibVon(b);
            const q = W.gleitJetzt || e.position;
            const d = g ? Math.min(Math.hypot(g.position.x - q.x, g.position.z - q.z), Math.hypot(g.position.x - e.position.x, g.position.z - e.position.z)) : null;
            fahrer.push({ uhr: h, rolle: b.rolle || b.beruf || null, amSteuer: !!b.amSteuer, leib: !!g, d: d == null ? null : +d.toFixed(2), sitzt: !!b.amSteuer && d != null && d <= SITZ_M });
        }
        for (let oi = 0; oi < orte.length; oi++) {
            const O = orte[oi], ok = schl(O);
            // DER STAND SIEHT DEN KREIS: der Blick auf die Mitte des Orts und seines Kreises; Stand ist der erste freie (die Abnahme ohne
            // Pixel, die Mitte im Frustum), an dem `sperre` für JEDEN des Kreises null ist. Sieht keiner alle, steht der mit den
            // wenigsten Gesperrten, und der Ort ist nicht im Bild — nie ein Ist 0 an einem Menschen, den die Kamera nicht sehen konnte
            const kreisL = leiber().filter((g) => imKreis(g, O, ok, h, ziele));
            const mitte = kreisL.length ? { x: (O.x + kreisL.reduce((a, g) => a + g.position.x, 0)) / (kreisL.length + 1), z: (O.z + kreisL.reduce((a, g) => a + g.position.z, 0)) / (kreisL.length + 1) } : O;
            let stand = null, best = null, versuche = 0;
            for (const d of [9, 13, 17]) { for (let w = 0; w < 8 && !stand; w++) { const a = (w * Math.PI) / 4, q = { x: O.x + Math.cos(a) * d, z: O.z + Math.sin(a) * d }; const g = r._imGrundriss(q.x, q.z, 0.5); if (g === "haus" || g === "bau" || !r._landAt(q.x, q.z)) continue; versuche++; if (!(await stelle(q, mitte))) continue; const B = blick(), n = kreisL.filter((x) => sperre(B, x)).length; if (!n) stand = q; else if (!best || n < best.n) best = { q, n }; } if (stand) break; }
            if (!stand && best) await stelle(best.q, mitte);
            let uhr = performance.now();
            for (let k = 0; k < Math.round(2 / A.TAKT_DECKEL_S); k++) { uhr += A.TAKT_DECKEL_S * 1000; r._gameLoopTick(uhr); await window.sleep(); }
            const B = blick();
            const je = new Map();
            let ist = 0, fahrerImKreis = 0;
            const amOrt = new Set(),
                gezaehlt = [],
                gesperrt = [];
            for (const g of leiber()) {
                const b = g.userData._feldLageVon.b;
                je.set(b, (je.get(b) || 0) + 1);
                if (!gez(g)) continue;
                const dO = Math.hypot(g.position.x - O.x, g.position.z - O.z);
                if (dO > R_M) continue;
                // DER FAHRER ZÄHLT AN SEINEM WAGEN, NIE AM ORT (pm-fahrer-soll, 22.11.): wessen Soll der Stunde sein laufender Wagen
                // ist, trägt seine EINE Stichprobe in `fahrer` (Soll 1 am Sitz) — fährt oder hält sein Wagen im Kreis eines der fünf
                // Orte, ist er dort kein Ist (bis hier zählte ihn der Ort als Ist ohne Soll: „Ist 2/Soll 1“ an einem Ort, an dem
                // jeder des Solls stand). Lesewert `fahrerImKreis`: wie viele am Steuer im Kreis des Orts gezeichnet waren
                if (amWagen(b, r._bewohnerSoll(b, h))) { fahrerImKreis++; continue; }
                let naechst = true;
                for (const [kz, z] of ziele) if (kz !== ok && Math.hypot(g.position.x - z.x, g.position.z - z.z) < dO) naechst = false;
                if (!naechst) continue;
                amOrt.add(b);
                const sp = sperre(B, g);
                if (!sp) ist++, gezaehlt.push(b);
                else gesperrt.push({ rolle: b.rolle || b.beruf || null, sperre: sp, dO: +dO.toFixed(1) });
            }
            doppelt = Math.max(doppelt, [...je.values()].filter((n) => n > 1).length);
            const sollL = L.filter((b) => { const z = zielVon(b, h); return z && schl(z) === ok; });
            const fehlt = sollL.filter((b) => !amOrt.has(b)).length;
            // WER FEHLT (Lesewert, 17.11.: Ort 0 und 1 trugen zu JEDER Uhr Soll 1, Ist 0 — auch um 3 Uhr, wenn alle drinnen sind): je
            // Fehlender sein Leib in der Szene, sein Abstand zum Ort, gezeichnet, drinnen, und das Wort des Plans (Rolle, Ziel)
            const wer = sollL.filter((b) => !amOrt.has(b)).slice(0, 3).map((b) => {
                const g = leiber().find((x) => x.userData._feldLageVon.b === b), z = r._bewohnerSoll(b, h);
                return { rolle: b.rolle || b.beruf || b.role || null, leib: !!g, dO: g ? +Math.hypot(g.position.x - O.x, g.position.z - O.z).toFixed(1) : null, gez: gez(g), drinnen: g ? !!g.userData._drinnen : null, plan: z && (z.tat || z.was || z.art || null), posten: !!(z && z.posten) };
            });
            // WER ZU VIEL STEHT (Lesewert, 17.11., Radeon 602607bb: „3 Uhr Ort 2 Ist 1/Soll 0“ ohne den Menschen): je Gezähltem
            // außerhalb des Solls dieses Orts Rolle, Akt, ob sein Plan ihn drinnen will, ob das Spiel ihn drinnen führt, und sein
            // Abstand zum eigenen Ziel der Stunde (ein Weg nach Hause oder ein Mensch am falschen Ort)
            const imSoll = new Set(sollL);
            const mehr = gezaehlt.filter((b) => !imSoll.has(b)).slice(0, 3).map((b) => {
                const g = leiber().find((x) => x.userData._feldLageVon.b === b), z = r._bewohnerSoll(b, h);
                return { rolle: b.rolle || b.beruf || null, akt: z && z.akt != null ? String(z.akt) : null, planDrinnen: !!(z && z.drinnen), drinnen: !!b.drinnen, dZiel: g && z && z.ziel ? +Math.hypot(g.position.x - z.ziel.x, g.position.z - z.ziel.z).toFixed(1) : null };
            });
            // DIE SICHT BEIM NAMEN (Lesewerte): `kreis` die Stände, die der Stand sehen musste, `versuche` die geprüften Stände, `gesperrt`
            // je Stand am Ort, den die Zählung nicht sah, seine Sperre (frustum · haus) — der Richter verlangt `gesperrt` leer
            proben.push({ uhr: h, ort: oi, tod: +s.timeOfDay.toFixed(4), soll: sollL.length, ist, fehlt, imBild: !!stand, stand: stand ? [+stand.x.toFixed(1), +stand.z.toFixed(1)] : null, kreis: kreisL.length, versuche, gesperrt, takte, ...(fahrerImKreis ? { fahrerImKreis } : {}), ...(wer.length ? { wer } : {}), ...(mehr.length ? { mehr } : {}) });
        }
    }
    const spaet = ankunft.filter((a) => a.offen > 0);
    const messort = spaet.length ? "die Ankunft nach dem Zeitsprung stand nach " + ANKUNFT_S + " s nicht: " + spaet.map((a) => a.uhr + " Uhr " + a.offen + " unterwegs (" + a.wer.map((w) => (w.rolle || "?") + " " + (w.akt || "?") + (w.planDrinnen ? " Plan drinnen" : "") + (w.dZiel != null ? " " + w.dZiel + " m vom Ziel" : "")).join(", ") + ")").join(" · ") : null;
    return { bewohner: L.length, orte: orte.map((o) => [+o.x.toFixed(1), +o.z.toFixed(1), o.n]), rM: R_M, samenDoppelt, doppelt, sicht: s.cameraMode, proben, fahrer, ankunft, ...(messort ? { messort } : {}), version: A.VERSION };
}
// DIE ZEUGEN DER TAT (Karte 2 mensch.menge.kollektiv S1, vorrat3-stationen-g2): der Spieler geht um 10 Uhr (Uhr am Regler) in Third
// längs der langen Achse des Dorfplatzes des Start-Dorfs durch die Menge (1,4 m/s, im Takt des Spiels, nach dem EINEN Warten wie
// platzAcht), je Bewohner draußen sein kleinster Abstand zum Spieler; dann an der Platzmitte DIE TAT: er schlägt ein Kitz
// (`damageCreature`, source player — der EINE Schadens-Weg ruft `_bewohnerZeuge`: wer draußen ≤ BEWOHNER.zeugeM steht, erinnert die
// Gewalt und lässt ihm mehr Raum, `_bewohnerSpielerAbstand`); die Zeugen sind die Bewohner draußen ≤ zeugeM am Opfer in diesem
// Augenblick. Dann derselbe Gang noch einmal. Gezählt je Zeuge der kleinste Abstand vor und nach der Tat, ihr Median, dazu die
// erinnerte Furcht der Zeugen vor und nach dem Schlag (Lesewert)
async function zeugenGang(r, T) {
    const UHR = 10 / 24, V = 1.4;
    const s = r.state, wm = s.worldMeta, pm = s.playerMesh.position, A = r.constructor;
    // DAS START-DORF BESTELLEN (17.11., Radeon 389a6496: „kein Start-Dorf“ an bevoelkerung und kollektiv — die Grundstellung der
    // Sitzung spielte das Dorf zurück, `umstellen --ort genesis` baut es nicht; die Probe bewohner bestellt es selbst, wie hier):
    // der Dorf-Zug an (`__anazhAutoSettlement`), `_startDorfBestellen` am Spieler, warten bis die Zelle steht und der Zug leer ist
    if (!(wm.settlementCells && wm.settlementCells.start)) {
        const W = window, altHook = W.__anazhAutoSettlement;
        W.__anazhAutoSettlement = true;
        try {
            if (typeof r._startDorfBestellen === "function") r._startDorfBestellen(pm);
            for (const t0 = Date.now(); (r._autoSettlementPendingKey || !(s.worldMeta.settlementCells && s.worldMeta.settlementCells.start)) && Date.now() - t0 < 120000; ) await new Promise((f) => setTimeout(f, 50));
            for (let n = 0; r._autoSettlementQueue && n < 4000; n++) r._tickAutoSettlement(pm), await new Promise((f) => setTimeout(f, 0));
        } finally {
            W.__anazhAutoSettlement = altHook;
        }
    }
    const zelle = s.worldMeta.settlementCells && s.worldMeta.settlementCells.start;
    if (!zelle) return { fehler: "kein Start-Dorf (bestellt, nach dem Zug nicht da: Hoffnungslos " + !!r._autoSettlementStartHopeless + ")" };
    const plan = [...(r._ortPlaene || new Map()).values()].find((v) => v && v.ort && Math.abs(v.ort.x - zelle.x) < 0.5 && Math.abs(v.ort.z - zelle.z) < 0.5);
    if (!plan) return { fehler: "kein Plan" };
    const pz = plan.platz, pc = { x: plan.ort.x + pz.cx, z: plan.ort.z + pz.cz };
    const lang = (pz.phi || 0) + (pz.ex >= pz.ez ? 0 : Math.PI / 2);
    const ux = -Math.cos(lang), uz = Math.sin(lang);
    const half = Math.max(6, Math.min(15, Math.max(pz.ex, pz.ez) - 1));
    s.renderer.setAnimationLoop(null);
    r.setTimeOfDay(UHR, "regler");
    if (s.cameraMode !== "third") r.setCameraMode("third");
    const offen = () => { const o = r._weltOffen(); return !o.leute && !o.leiber; };
    const dorf = () => [...(r._bewohnerSiedlungen || new Map()).values()].filter((S) => Array.isArray(S.liste) && S.liste.length).sort((a, b) => Math.hypot(a.ox - zelle.x, a.oz - zelle.z) - Math.hypot(b.ox - zelle.x, b.oz - zelle.z))[0];
    await window.__gebautNach("der Gang durch den Platz", { fertig: () => !!dorf() && offen() });
    const S = dorf();
    if (!S) return { fehler: "keine Bewohner im Start-Dorf" };
    const L = S.liste;
    let uhr = performance.now();
    const takt = async () => { uhr += A.TAKT_DECKEL_S * 1000; r._gameLoopTick(uhr); await window.sleep(); };
    const ruhe = async (sek) => { for (let k = 0; k < Math.round(sek / A.TAKT_DECKEL_S); k++) await takt(); };
    const stelle = (x, z) => { pm.set(x, r.getTerrainHeightAt(x, z) + A.PLAYER_FOOT_OFFSET, z); if (s._fixedSimPos) s._fixedSimPos.copy(pm); };
    const gang = async () => {
        const min = new Map();
        const n = Math.max(1, Math.round((2 * half) / V / A.TAKT_DECKEL_S));
        for (let k = 0; k <= n; k++) {
            const t = -half + (2 * half * k) / n;
            stelle(pc.x + ux * t, pc.z + uz * t);
            await takt();
            for (const b of L) {
                if (!b.leib || b.drinnen) continue;
                const d = Math.hypot(b.leib.position.x - pm.x, b.leib.position.z - pm.z);
                if (!(min.get(b) <= d)) min.set(b, d);
            }
        }
        return min;
    };
    stelle(pc.x - ux * half, pc.z - uz * half);
    await ruhe(2);
    const vor = await gang();
    stelle(pc.x, pc.z);
    await ruhe(1);
    const fx = pm.x + ux * 2, fz = pm.z + uz * 2;
    const opfer = r.spawnCreatureAt(fx, r._voxelSurfaceY(fx, fz), fz, "happy", "wesen", { precise: true, bodySize: 0.6 });
    if (!opfer) return { fehler: "Spawn des Opfers" };
    const R2 = A.BEWOHNER.zeugeM ** 2;
    const zeugen = L.filter((b) => b.leib && !b.drinnen && (b.leib.position.x - opfer.position.x) ** 2 + (b.leib.position.z - opfer.position.z) ** 2 < R2);
    const furcht0 = zeugen.map((b) => r._kreaturFurchtErinnert(b.leib));
    const tat = r.damageCreature(opfer, 9999, { source: "player", fromPos: { x: pm.x, y: pm.y, z: pm.z } });
    const furcht1 = zeugen.map((b) => r._kreaturFurchtErinnert(b.leib));
    stelle(pc.x - ux * half, pc.z - uz * half);
    await ruhe(2);
    const nach = await gang();
    for (const c of [...s.creatures, ...(s.leichname || [])]) if (c === opfer) r.removeCreature(c);
    const med = (a) => { const v = [...a].sort((x, y) => x - y); return v.length ? +(v.length % 2 ? v[(v.length - 1) / 2] : (v[v.length / 2 - 1] + v[v.length / 2]) / 2).toFixed(3) : null; };
    const paare = zeugen.filter((b) => vor.has(b) && nach.has(b)).map((b) => [+vor.get(b).toFixed(2), +nach.get(b).toFixed(2)]);
    return { zeugen: zeugen.length, paare, vorMedian: med(paare.map((p) => p[0])), nachMedian: med(paare.map((p) => p[1])), furcht: [med(furcht0), med(furcht1)], tat: !!(tat && tat.ok), halbM: half, uhr: UHR, tod: +s.timeOfDay.toFixed(4), sicht: s.cameraMode, version: A.VERSION };
}
const ZEUGEN_GANG = { sek: 90, mutiert: true, befehl: [
    "bash",
    "-c",
    [
        "A=$(printf %s '{AUS}' | tr '\\\\' /); B=\"${A%.json}\"",
        "S=$(( {PORT} )); W=$(( {PORT} + 20000 )); export WERKBANK_PORT=$W",
        ADAPTER_ZEILE,
        "node scripts/werkbank.cjs umstellen --ort genesis > \"$B-umstellen.txt\" 2>&1",
        "node scripts/werkbank.cjs eval 'return await (" + knapp(zeugenGang) + ")(r, T);' > \"$B-zeugen.txt\" 2>&1",
        "node -e 'const t = require(\"fs\").readFileSync(process.argv[1], \"utf8\"); let e = null; try { e = JSON.parse(t.slice(t.indexOf(\"{\"))); } catch (x) {} " +
            "console.log(\"ZEUGEN \" + JSON.stringify(e && e.ergebnis ? e.ergebnis : { fehler: String((e && e.fehler) || t.trim().split(\"\\n\").pop() || \"ohne Antwort\").replace(/\\s+/g, \" \").slice(0, 300) }))' \"$B-zeugen.txt\"",
    ].join("\n"),
] };
const DORF_ZAEHLUNG = { sek: 240, mutiert: true, befehl: [
    "bash",
    "-c",
    [
        "A=$(printf %s '{AUS}' | tr '\\\\' /); B=\"${A%.json}\"",
        "S=$(( {PORT} )); W=$(( {PORT} + 20000 )); export WERKBANK_PORT=$W",
        ADAPTER_ZEILE,
        "node scripts/werkbank.cjs umstellen --ort genesis > \"$B-umstellen.txt\" 2>&1",
        "node scripts/werkbank.cjs eval 'return await (" + knapp(dorfZaehlung) + ")(r, T);' > \"$B-zaehlung.txt\" 2>&1",
        "node -e 'const t = require(\"fs\").readFileSync(process.argv[1], \"utf8\"); let e = null; try { e = JSON.parse(t.slice(t.indexOf(\"{\"))); } catch (x) {} " +
            "console.log(\"ZAEHLUNG \" + JSON.stringify(e && e.ergebnis ? e.ergebnis : { fehler: String((e && e.fehler) || t.trim().split(\"\\n\").pop() || \"ohne Antwort\").replace(/\\s+/g, \" \").slice(0, 300) })); " +
            "if (e && e.ergebnis && e.ergebnis.messort) console.log(\"@@PUNKTE@@ MESSORT \" + String(e.ergebnis.messort).replace(/\\s+/g, \" \").slice(0, 280))' \"$B-zaehlung.txt\"",
    ].join("\n"),
] };

// ───────── DIE KREATUR-LINSE IM FENSTER (Karte 2, vorrat2-stationen-g2) ─────────
// Die Proben der Kreatur-Linse fahren unverändert in der Welt der Sitzung: `diag-kreatur-takt --werkbank $W --proben …` ruft
// dieselbe Seiten-Funktion (KREATUR_PROBEN_SRC) über `/eval` der Werkbank — der echte Takt der Tiere (updateCreatures,
// tickFaunaLifecycle) im sichtbaren Fenster der Karte, wie tiere.K2#2 das Mahl fährt. Die Urteile der headless-Stationen gelten
// WÖRTLICH (tiere.K4#2 und tiere.K2#1, oekologie.K1#1/#2 und K2#1), nur ihr Ort wechselt ins Fenster, dazu der Adapter der Sitzung.
// kaskade: EIN Lauf für drei Sprossen (leben.oeko.netz · leben.oeko.dynamik · leben.tiere.lebenszyklus, Zwillinge): je Saat der
// Grundlauf 8 Spielstunden und fünf Szenarien zu 6, 8 Saaten; die Probe stellt den Spieler ganze Regionen westlich der Ankunft
// (das Tal der Wildnis) und räumt die Tiere — sie mutiert. Headless 350 s (DAUER_S). DER DECKEL FOLGT DER DAUER (16.11., Radeon
// fe885d9d: „Deckel 90 s gerissen“ an allen drei Sprossen, die Probe hing nicht — sie rechnet in EINEM `/eval` ohne Zeile, bis sie
// fertig ist, und 90 s trugen ein Viertel ihrer gemessenen Dauer): der Grund-Deckel ist die Dauer headless × 1,2.
const KASKADE_SITZUNG = { sek: 420, mutiert: true, befehl: [
    "bash",
    "-c",
    [
        "S=$(( {PORT} )); W=$(( {PORT} + 20000 )); export WERKBANK_PORT=$W",
        ADAPTER_ZEILE,
        "node scripts/diag-kreatur-takt.cjs --werkbank $W --proben kaskade",
    ].join("\n"),
] };
// tagesbudget und jagdkreis (leben.tiere.verhalten S1) in ZWEI Teilen derselben Welt (probe.teile): Teil 1 das Budget des Tags (72
// Spielstunden gemessen nach 12 eingelaufenen, je Gattung drei Tiere am Ufer), Teil 2 der Jagd-Kreislauf (je Szene die Quote über
// ≥ 10 Jagden; headless 281 s); EIN Urteil über beide
const VERHALTEN_SITZUNG = { sek: 90, mutiert: true, teile: 2, befehl: [
    "bash",
    "-c",
    [
        "S=$(( {PORT} )); W=$(( {PORT} + 20000 )); export WERKBANK_PORT=$W",
        ADAPTER_ZEILE,
        "if [ \"${PUNKTE_TEIL:-1/2}\" = 1/2 ]; then node scripts/diag-kreatur-takt.cjs --werkbank $W --proben tagesbudget; echo '@@PUNKTE@@ TEIL WEITER'; else node scripts/diag-kreatur-takt.cjs --werkbank $W --proben jagdkreis; fi",
    ].join("\n"),
] };
// das Budget des Tags im Fenster (leben.tiere.verhalten S1): der Teil tagesbudget des Urteils von tiere.K4#2, ohne den Bären der
// Gegenprobe (lebensraum fährt seine fremde Welt nur headless)
const VERHALTEN_BUDGET = (j, lauf) => {
    const t = probeZeile(lauf.stdout, "tagesbudget");
    if (!t) return { gruen: false, zahl: "keine Zeile der Probe tagesbudget im Fenster (Exit " + lauf.exit + ")" };
    if (t.fehler || !t.budget || !Array.isArray(t.ruhe)) return { gruen: false, zahl: "Probe-Fehler tagesbudget: " + (t.fehler || "ohne budget oder ruhe") };
    const je = Object.entries(t.soll || {}).flatMap(([g, S]) =>
        Object.entries(S).map(([k, v]) => {
            const ist = (t.budget[g] || {})[k];
            return { ok: v > 0 ? Math.abs(ist / v - 1) <= 0.2 : ist <= 0.01, t: g + " " + k + " " + ist + "/" + v };
        })
    );
    const tr = t.truenke || [];
    const durst = tr.length >= 12 && tr.every((n) => n >= 1) && t.amWasser === tr.reduce((a, b) => a + b, 0) && t.durstAus === 0;
    const ruhe = t.ruhe[0] >= 1000 && t.ruhe[1] < 0.03 * t.ruhe[0];
    // der Umfang „4 Gattungen“ (vorrat3-stationen-g2): je Gattung des Solls ein gemessenes Budget, vier Gattungen
    const gattungen = Object.keys(t.soll || {}).filter((g) => t.budget[g]).length;
    return {
        gruen: gattungen >= 4 && je.length >= 12 && je.every((x) => x.ok) && durst && ruhe,
        zahl:
            gattungen + " Gattungen · Budget " + je.map((x) => (x.ok ? "" : "✗ ") + x.t).join(" · ") + " · Trünke " + tr.join(",") + " (am Wasser " + t.amWasser +
            ", Durst aus " + t.durstAus + ") · Ruhe bewegt " + t.ruhe[1] + "/" + t.ruhe[0],
    };
};
// DER UMFANG DER HERDE (karte2.leben.tiere.masse S1, „10 Glieder: Rudel, Kahlwild“): in jedem der drei Ego-Schüsse der Serie von
// tiere.K1#2 (herdeHang, j.serie) stehen ≥ 10 Glieder im Pulk — neben dem Urteil von tiere.K1#2, das ≥ 3 verlangt
const HERDE_ZEHN = (j) => {
    const S = (j && j.serie) || [];
    const n = S.map((x) => (x && x.pulk && !x.pulk.fehler ? x.pulk.glieder : 0));
    return { gruen: S.length === 3 && n.every((g) => g >= 10), zahl: "Glieder im Pulk je Schuss " + (n.join("/") || "keine Serie") + " (Umfang ≥ 10)" };
};
// DIE PROBEN der Kreatur-Linse im Fenster: die Zeilen in der Form der Linse (`  ✅ <probe> {…}`), die Zahlen der headless-Läufe
// (kaskade d3708675: hirsche +0,448 [0,321; 0,536], jungwuchs −0,279 [−0,325; −0,194], Stunde 8 gegen 2 0,35–1,35×, 17 932 Hungertode
// = die Ältesten; tagesbudget: Hirsch 0,402 · 0,500 · 0,098; jagdkreis: Rudel 18/60), je Bedingung des Richters ein Rot, swiftshader rot
const KREATUR_FENSTER_PROBEN = (() => {
    const ad = "[linse-gpu] amd/rdna-3 (Probe)";
    const zeile = (probe, z) => ad + "\n  ✅ " + probe.padEnd(9) + " " + JSON.stringify(z);
    const soft = (t) => t.replace(ad, "[linse-gpu] google/swiftshader");
    const saat = (o = {}) => ({ deer: [6.1, 7.0], wolf: [1.5, 1.6], fox: [2.2, 2.5], bear: [1.1, 1.0], ...o });
    const kaskade = (o) => {
        const z = {
            saaten: Array.from({ length: 8 }, () => saat()),
            richtungen: {
                nahrung: { grund: 10.9, effekt: -0.36, ki: [-0.45, -0.28] },
                hirsche: { grund: 6.1, effekt: 0.448, ki: [0.321, 0.536] },
                jungwuchs: { grund: 1.2, effekt: -0.279, ki: [-0.325, -0.194] },
                woelfe: { grund: 1.5, effekt: -0.31, ki: [-0.4, -0.2] },
                mutante: { grund: 6.1, effekt: 0.02, ki: [-0.1, 0.12] },
            },
            hungertod: { n: 17932, aeltester: 17932, trauer: 17932, journal: 17932 },
            kappe: 0,
        };
        return zeile("kaskade", o(z) || z);
    };
    const k = (f) => kaskade((z) => (f(z), z));
    const sw = { name: "swiftshader", stdout: soft(k(() => {})), gruen: false };
    const ungenannt = { name: "der Adapter ungenannt", stdout: k(() => {}).replace(ad, "[linse-gpu] ungenannt"), gruen: false };
    const ohne = { name: "keine Zeile der Probe kaskade", stdout: ad + "\nFehler: /eval der Werkbank antwortet nicht", gruen: false };
    const gut = { name: "die Zahlen von d3708675 im Fenster", stdout: k(() => {}), gruen: true };
    const budget = (o = () => {}) => {
        const G = { deer: [0.4, 0.5, 0.1], wolf: [0.55, 0.3, 0.15], fox: [0.5, 0.35, 0.15], bear: [0.6, 0.35, 0.05] };
        const t = {
            soll: Object.fromEntries(Object.entries(G).map(([g, [a, b, c]]) => [g, { ruhen: a, nahrung: b, ziehen: c }])),
            budget: Object.fromEntries(Object.entries(G).map(([g, [a, b, c]]) => [g, { ruhen: +(a * 1.005).toFixed(3), nahrung: b, ziehen: +(c * 0.98).toFixed(3) }])),
            truenke: [3, 2, 4, 3, 2, 3, 3, 2, 4, 3, 2, 3],
            amWasser: 34,
            durstAus: 0,
            ruhe: [1500, 12],
        };
        o(t);
        return "  ✅ tagesbudget " + JSON.stringify(t);
    };
    const jagd = (o = () => {}) => {
        const z = { riss: { quote: { einWolf: { risse: 0, jagden: 20, hp0: 168 }, rudel: { risse: 18, jagden: 60, hp0: 168 }, kitz: { risse: 15, jagden: 20, hp0: 60 } }, rissS: 41.2 } };
        o(z);
        return "  ✅ jagdkreis " + JSON.stringify(z);
    };
    const verhalten = (b, q) => ad + "\n" + b + "\n@@PUNKTE@@ TEIL WEITER\n" + ad + "\n" + q;
    return {
        verhalten: [
            { name: "Budget ±20 %, Rudel 18/60, beide Teile im Fenster", stdout: verhalten(budget(), jagd()), gruen: true },
            { name: "der Hirsch zieht 0,076 (−24 %)", stdout: verhalten(budget((t) => (t.budget.deer.ziehen = 0.076)), jagd()), gruen: false },
            { name: "das Rudel reißt 30/60 (über 40 %)", stdout: verhalten(budget(), jagd((z) => (z.riss.quote.rudel.risse = 30))), gruen: false },
            { name: "das Rudel reißt 6/60 (unter 20 %)", stdout: verhalten(budget(), jagd((z) => (z.riss.quote.rudel.risse = 6))), gruen: false },
            { name: "die Beute ohne Leib (HP 1)", stdout: verhalten(budget(), jagd((z) => (z.riss.quote.rudel.hp0 = 1))), gruen: false },
            { name: "Durst aus trinkt", stdout: verhalten(budget((t) => (t.durstAus = 3)), jagd()), gruen: false },
            { name: "drei Gattungen (der Bär ohne Budget)", stdout: verhalten(budget((t) => delete t.budget.bear), jagd()), gruen: false },
            { name: "der zweite Teil fehlt (kein jagdkreis)", stdout: verhalten(budget(), ""), gruen: false },
            { name: "swiftshader", stdout: soft(verhalten(budget(), jagd())).replace(ad, "[linse-gpu] google/swiftshader"), gruen: false },
        ],
        "leben.oeko.netz": [
            gut,
            { name: "ein Bär bricht aus (1,1 → 4,0, über 3×)", stdout: k((z) => (z.saaten[3] = saat({ bear: [1.1, 4.0] }))), gruen: false },
            { name: "ein Fuchs stirbt aus (2,2 → 0,5, unter ⅓×)", stdout: k((z) => (z.saaten[5] = saat({ fox: [2.2, 0.5] }))), gruen: false },
            { name: "7 Saaten", stdout: k((z) => z.saaten.pop()), gruen: false },
            { name: "ein Takt an der Kappe", stdout: k((z) => (z.kappe = 1)), gruen: false },
            ohne,
            sw,
            ungenannt,
        ],
        "leben.oeko.dynamik": [
            gut,
            { name: "das Intervall der Hirsche schneidet die 0", stdout: k((z) => (z.richtungen.hirsche = { grund: 6.1, effekt: 0.31, ki: [-0.05, 0.5] })), gruen: false },
            { name: "der Jungwuchs fällt nur 10 %", stdout: k((z) => (z.richtungen.jungwuchs = { grund: 1.2, effekt: -0.1, ki: [-0.15, -0.05] })), gruen: false },
            { name: "bejagt: die Wölfe bleiben (Intervall über 0)", stdout: k((z) => (z.richtungen.woelfe = { grund: 1.5, effekt: -0.05, ki: [-0.2, 0.1] })), gruen: false },
            { name: "die Mutante „Fraß-Leser aus“ trägt die Kaskade", stdout: k((z) => (z.richtungen.mutante = { grund: 6.1, effekt: -0.3, ki: [-0.4, -0.25] })), gruen: false },
            ohne,
            sw,
            ungenannt,
        ],
        "leben.tiere.lebenszyklus": [
            gut,
            { name: "eine Saat stirbt fast aus (Grundbestand 3)", stdout: k((z) => (z.saaten[2] = { deer: [1, 1], wolf: [0.5, 0.5], fox: [1, 1], bear: [0.5, 0.5] })), gruen: false },
            { name: "die halbe Nahrung senkt den Bestand nur 10 %", stdout: k((z) => (z.richtungen.nahrung = { grund: 10.9, effekt: -0.1, ki: [-0.2, 0.02] })), gruen: false },
            { name: "der Hunger nimmt nicht das Älteste", stdout: k((z) => (z.hungertod.aeltester = 17000)), gruen: false },
            { name: "der Bestand bricht aus (Kappe)", stdout: k((z) => (z.kappe = 3)), gruen: false },
            ohne,
            sw,
            ungenannt,
        ],
    };
})();

// ───────── vegetation.K1 · K5 — DIE WIESE BIS ZUM SAUM, DAS JAHR ALS GESTALT (Zweig w3w-wald) ─────────
// EIN Lauf (`vegetationLauf`, im Spiel-Baum; die Werkbank der Sitzung auf {PORT} + 20000) je Station, `plan` = die Schüsse
// [Ort, Sicht, Uhr, Saison, Was]. „wiese“: die Kamera des Spiels (`umstellen --ort … --sicht …`, 30 Takte `_loopCamera`), die
// Teilung der Wiese mit den FESTEN Ringen der Meisterkarte (`bild --klasse '^(nahWiese:.*|streuSatz|bodenSatz)$' --abstand
// --ringe 2,5,10,20,40` — nie der Radius der gemessenen Welt) und der Zähler an derselben Kamera (`zaehlen --alle`). „krone“: der
// nächste Laubbaum (eiche · birke · buche) 15–80 m um den Spieler, das Auge 14 m vor seinem Fuß zum Spieler hin auf 1,7 m, der
// Blick 6 m über den Fuß, die Maske `^f:(eiche|birke|buche):L[01]$` (die Stufen, die das Auge nah zeichnet; die Karte L2 trägt
// den Laubfall nicht — offen benannt im Zweig). Die Jahreszeit über das Wort des Spielers (`bild --saison`: die Phase springt auf
// die Mitte der Jahreszeit — nie durch Warten); jedes Bild 1920 × 1080 aus dem Ausgabe-Pfad, `--wahl 0`. Die Zeile
// „VEGETATION {…}“ trägt je Schuss das Rohe, die Urteile rechnen daraus.
// DAS BLICKZIEL DER WIESE (w4-stationen-heil) ist, wo der Mittel-Strahl der Kamera des Spiels den GEZEICHNETEN Boden trifft
// (`_bodenSichtAt`, Lehre 22; ohne Karte das Gesetz `_voxelSurfaceY`; trifft er keinen binnen 2 km, der Himmel 100 m voraus) —
// bis dahin lag es 100 m voraus auf dem Strahl: die Third-Kamera blickt auf die Wiese hinab, der Punkt lag im Hang, und die
// Abnahme nannte ihn „verdeckt von Gelände in 14,76 m“ (715754fc Radeon, 73bdf938 GTX), das Bild der Wiese entstand nie. Die
// Pose bleibt die Kamera des Spiels (dieselbe Richtung, `posePasst`). DER STAND: umgestellt wird nur, wenn Ort oder Sicht
// wechseln — ein Schuss am selben Stand (die Jahreszeiten der Krone, die Uhren der Wiese) steht an derselben Pose und zahlt das
// Einschwingen des Orts (Mess-Wiese 41,3 s, Radeon 715754fc) einmal. Jeder Ruf an die Werkbank nennt seine Dauer (SCHRITT):
// endet ein Lauf am Deckel, steht in der Roh-Ausgabe, welcher Schritt ihn trug.
async function vegetationLauf() {
    const fs = require("fs");
    const path = require("path");
    const { werkbankRuf } = require(path.resolve("scripts/lib/welt-boot.cjs"));
    // `zaehlen`: "ohne-budget", wo kein Urteil des Laufs das Budget der Nah-Wiese liest — das Jahr (`jahrUrteil`) liest es nie,
    // vegetation.K1 (`wieseUrteil`) immer
    const [aus, port, plan, zaehlen] = process.argv.slice(1);
    const W = Number(process.env.WERKBANK_PORT) || Number(port) + 20000; // über die Ruf-Wache der Sitzung (seite.cjs: der Läufer liest WERKBANK_PORT)
    const B = aus.replace(/\.json$/, "");
    const erg = { schuesse: [] };
    // ein Wurf der Wege, die Ort und Seite stellen, trägt `messort` (punkte.cjs keinUrteil (d): die EINE Marke im catch unten)
    const ruf = async (weg, o) => {
        const t0 = Date.now();
        const a = await werkbankRuf(W, weg, o).catch((e) => ({ fehler: String((e && e.message) || e) }));
        console.log("SCHRITT " + weg + " " + ((Date.now() - t0) / 1000).toFixed(1) + " s");
        if (!a || a.fehler)
            throw Object.assign(new Error(weg + ": " + JSON.stringify(a).slice(0, 300)), /^\/(umstellen|fenster|status|reload)\b/.test(weg) ? { messort: weg + ": " + String((a && a.fehler) || "keine Antwort").replace(/\s+/g, " ").slice(0, 260) } : {});
        return a;
    };
    const SPIEL =
        "const s = r.state; for (let i = 0; i < 30; i++) r._loopCamera(performance.now() + i * 100); const c = s.camera, d = new T.Vector3(); c.getWorldDirection(d); const p = c.position; " +
        "const unter = (t) => { const x = p.x + d.x * t, z = p.z + d.z * t, b = r._bodenSichtAt(x, z), y = b == null ? r._voxelSurfaceY(x, z) : b; return y != null && p.y + d.y * t <= y; }; " +
        "let a = 0, t = 0.5; while (t < 2000 && !unter(t)) { a = t; t += Math.max(0.25, t * 0.01); } " +
        "if (t < 2000) { for (let k = 0; k < 24; k++) { const m = (a + t) / 2; if (unter(m)) t = m; else a = m; } } else t = 100; " +
        // DAS ZIEL AM LETZTEN RING (13.11., pm-ernte; Radeon 12./13.11. zwölfmal vegetation.K5#2 „ABNAHME ROT [Ziel Blickziel verdeckt
        // von baum_tanne in 46 m]“): der Blick traf den Boden weit hinter dem Waldrand, die Abnahme verlangt das Ziel frei — eine Tanne
        // jenseits der Wiese warf den Schuss. Das Urteil liest die Ringe bis 40 m (WIESE_RINGE, die Wand unten); das Ziel liegt auf
        // DEMSELBEN Strahl höchstens dort — Kamera, Blick und Bild bleiben Byte für Byte, nur die Frage der Abnahme reicht so weit wie das Maß
        "t = Math.min(t, 40); " +
        "return [p.x, p.y, p.z, p.x + d.x * t, p.y + d.y * t, p.z + d.z * t].map((v) => +v.toFixed(3));";
    const KRONE = "const p = r.state.playerMesh.position; let e0 = null, d0 = Infinity; for (const e of r.state.architectures) { if (!e || !e.position || !/^(eiche|birke|buche)$/.test(r._foundryPresetForEntry(e) || \"\")) continue; const d = Math.hypot(e.position.x - p.x, e.position.z - p.z); if (d >= 15 && d <= 80 && d < d0) [e0, d0] = [e, d]; } if (!e0) return \"kein Laubbaum 15–80 m um den Spieler\"; const q = e0.position, x = q.x + ((p.x - q.x) / d0) * 14, z = q.z + ((p.z - q.z) / d0) * 14; return [x, r._voxelSurfaceY(x, z) + 1.7, z, q.x, q.y + 6, q.z].map((v) => +v.toFixed(3));";
    for (const z of fs.readFileSync(process.env.PUNKTE_SITZUNG_LOG, "utf8").split(/\r?\n/)) if (/^\[linse-gpu\] /.test(z)) console.log(z);
    try {
        await ruf("/fenster", { w: 1920, h: 1080 });
        let stand = null,
            spiel = null;
        for (const [ort, sicht, uhr, saison, was] of JSON.parse(plan)) {
            const n = [ort, sicht, uhr, saison, was].join("-");
            if (stand !== ort + "|" + sicht) {
                await ruf("/umstellen", { ort, sicht });
                spiel = null;
            }
            stand = ort + "|" + sicht;
            // DIE KAMERA DES SPIELS JE STAND EINMAL (w12-wintergras): sie hängt am Stand, nie an Saison oder Uhr — der erste
            // Wiesen-Schuss rechnet sie, jeder weitere am selben Stand liest sie. Bis dahin rechnete jeder Schuss 30 Takte
            // `_loopCamera` neu, die Höhe wanderte (Radeon 8ef49bef: y 29,704 · 29,709 · 29,495), und der Marsch-Speicher der
            // Werkbank (`__abstandSpeicher`) traf nie: jede Wiese marschierte neu (16,6–18,2 s je Schuss)
            const k = was === "wiese" && spiel ? spiel : (await ruf("/eval", { code: was === "krone" ? KRONE : SPIEL })).ergebnis;
            if (!Array.isArray(k)) throw new Error(n + ": " + JSON.stringify(k));
            if (was === "wiese") spiel = k;
            const [px, py, pz, lx, ly, lz] = k;
            const wiese = was === "wiese";
            const datei = B + "-" + n + ".png";
            const b = await ruf("/bild", {
                px, py, pz, lx, ly, lz, w: 1920, h: 1080, wahl: 0, uhr, saison: saison || undefined, datei, abstand: wiese, nurPixel: true,
                klasse: wiese ? "^(nahWiese:.*|streuSatz|bodenSatz)$" : "^f:(eiche|birke|buche):L[01]$",
            });
            const ab = JSON.parse(fs.readFileSync(datei.replace(/\.png$/, ".abnahme.json"), "utf8"));
            const kl = b.klasse || {};
            const sch = { n, was, kamera: k, pose: ab.pose, leinwand: [ab.bild.w, ab.bild.h], ok: ab.ok, zeile: String(ab.zeile || "").slice(0, 300), pixel: Object.values(kl.klassen || {}).reduce((q, v) => q + (v.pixel || 0), 0) };
            if (wiese) {
                const a = kl.abstand;
                Object.assign(sch, { baender: a.baender, cos: a.cos, klassen: a.klassen, farbton: a.farbton.kacheln });
                if (zaehlen !== "ohne-budget") {
                    const zl = (await ruf("/zaehlen", { px, py, pz, lx, ly, lz, alle: true })).klassen.filter((x) => /^nahWiese:L[12]$/.test(x.klasse));
                    sch.budget = [zl.reduce((q, x) => q + ((x.je || {}).haupt || 0), 0), zl.reduce((q, x) => q + ((x.jeTris || {}).haupt || 0), 0)];
                }
            }
            erg.schuesse.push(sch);
        }
    } catch (e) {
        erg.fehler = String((e && e.message) || e).split("\n")[0].slice(0, 400);
        if (e && e.messort) console.log("@@PUNKTE@@ MESSORT " + e.messort);
    }
    fs.writeFileSync(aus, JSON.stringify(erg, null, 1));
    console.log("VEGETATION " + JSON.stringify(erg));
}
// DIE RINGE EINES WIESEN-SCHUSSES: je fester Ring (die Bänder 2–5 · 5–10 · 10–20 · 20–40 m) der wirksame Blatt-Flächen-Index wie
// abnahme-urteil `laiWirk` (Nilson: P = Grund / (Halm + Grund), LAI = −ln P · cos θ / G, G 0,5; Halm = nahWiese + streuSatz, Grund =
// bodenSatz). Ein Ring mit Halmen und OHNE Grund-Pixel ist geschlossen („satt“): die Lücke 0 misst Nilson nur als untere Schranke
// (−ln(0,5/n) · cos θ / G, unter flachem Blick klein) — er zählt als dicht; sein Sprung zum Nachbarn ist ungemessen, den Nachbarn
// hält dort sein eigenes LAI ≥ 1,7.
// DAS LINEAL (w8-linsen-blick): die Ringe sind die des GESETZES, nie die Bänder der Werkbank — der Ring a–b summiert jedes Band, das
// in ihm liegt (cos θ nach Pixeln gewichtet: je Band zählt die Werkbank jedes Pixel einer Klasse EINMAL in cos und in klassen); trägt
// die Werkbank seine Kanten nicht (die Bänder 0 · 2 · 5 · 10 · 14 · 30 · 80 · 200 bis 8e6262cc: der Radius der gemessenen Welt, das
// Schlupfloch der Staffel), ist er UNGEMESSEN — nie ein Nachbar-Band an seiner Stelle (bis hierher urteilte die Station 10–14 · 14–30
// · 30–80 · 80–200 m, der Saum jenseits 40 m riss sie ROT).
const WIESE_RINGE = [2, 5, 10, 20, 40];
// die Wand des Ziels (vegetationLauf, DAS ZIEL AM LETZTEN RING): der Lauf fährt als eigener Prozess und trägt die Zahl als Text — sie ist der letzte Ring
if (!vegetationLauf.toString().includes("t = Math.min(t, " + WIESE_RINGE[WIESE_RINGE.length - 1] + ");"))
    throw new Error("vegetationLauf: das Ziel der Wiese liegt nicht am letzten Ring " + WIESE_RINGE[WIESE_RINGE.length - 1] + " m (WIESE_RINGE)");
// DER FLACHE RING (w28-wald-saum-pm, Entscheid des Koordinators 11.11.): unter cos θ < WIESE_FLACH ist Nilson fast binär — EIN
// Grund-Pixel unter 122 929 Halm-Pixeln gibt LAI 1,93 (GTX 1050, Mess-Wiese, 20–40 m, cos 0,082; 7 Pixel an Feuerstelle und Fels 1,61),
// der Ring urteilte an einem Pixel. Dort urteilt die DECKUNG: der Grund-Anteil g / (h + g) höchstens so groß, wie LAI 1,7 ihn an der
// Grenze cos WIESE_FLACH lässt (exp(−0,5 · 1,7 / 0,1) = 0,0203 %) — er zählt dann wie ein satter Ring (sein Sprung zum Nachbarn ist
// ungemessen), darüber ist er ROT beim Namen seines Grund-Anteils; ein kahler Fleck von 2 % bleibt ROT.
const WIESE_FLACH = 0.1;
const WIESE_DECKUNG = Math.exp((-0.5 * 1.7) / WIESE_FLACH);
const wieseRinge = (s) =>
    WIESE_RINGE.slice(0, -1).map((von, i) => {
        const bis = WIESE_RINGE[i + 1], b = s.baender || [], js = b.slice(0, -1).map((_, j) => j).filter((j) => b[j] >= von && b[j + 1] <= bis); // prettier-ignore
        const ganz = js.length > 0 && b[js[0]] === von && b[js[js.length - 1] + 1] === bis && js.every((j, k) => !k || j === js[k - 1] + 1);
        let h = 0, g = 0, n = 0, c = 0; // prettier-ignore
        for (const j of js)
            for (const [nm, z] of Object.entries(s.klassen || {})) {
                const v = z[j] || 0;
                if (/^(nahWiese:.*|streuSatz)$/.test(nm)) h += v;
                else if (nm === "bodenSatz") g += v;
                (n += v), (c += v * ((s.cos || [])[j] || 0));
            }
        const cos = n ? c / n : 0;
        const flach = ganz && h > 0 && cos > 0 && cos < WIESE_FLACH;
        const deckung = h + g ? g / (h + g) : null;
        const lai = ganz && h + g && cos > 0 && !flach ? (-Math.log(Math.max(g, 0.5) / (h + g)) * cos) / 0.5 : null;
        return { ring: von + "–" + bis, h, g, lai, satt: ganz && h > 0 && (g === 0 || (flach && deckung <= WIESE_DECKUNG)), ganz, flach, deckung };
    });
// die Farbton-Streuung 2–5 m wie abnahme-urteil `farbtonStreuung` (σh je 2-m-Kachel ab 400 Proben, gewichtet nach Proben)
const wieseFarbton = (s) => {
    const ks = (s.farbton || []).filter((k) => k[1] >= 400);
    const sig = (k) => (Math.sqrt(-2 * Math.log(Math.max(1e-9, Math.min(1, k[4] ? Math.hypot(k[2], k[3]) / k[4] : 1)))) * 180) / Math.PI;
    const n = ks.reduce((a, k) => a + k[1], 0);
    return n ? ks.reduce((a, k) => a + sig(k) * k[1], 0) / n : null;
};
// die Pose des Schusses ist die Kamera, die der Lauf rechnete — Ort UND Blick (die Blick-Wahl verschiebt sie nie, `--wahl 0`)
const posePasst = (s) => {
    const [pk, pb] = [(s.pose && s.pose.kamera) || [], (s.pose && s.pose.blick) || []];
    const d = Math.hypot(s.kamera[3] - s.kamera[0], s.kamera[4] - s.kamera[1], s.kamera[5] - s.kamera[2]) || 1;
    return pk.length === 3 && pb.length === 3 && [0, 1, 2].every((i) => Math.abs(s.kamera[i] - pk[i]) <= 0.05 && Math.abs((s.kamera[i + 3] - s.kamera[i]) / d - pb[i]) <= 0.01);
};
// das Urteil eines Wiesen-Schusses (K1): jeder feste Ring LAI ≥ 1,7 (oder satt), der Sprung zwischen Nachbar-Ringen ≤ 15 % des
// inneren, die Farbton-Streuung 2–5 m ≥ 10,7°, nahWiese im Haupt-Pass ≤ 4 Befehle / 80k Dreiecke (spec/profiband/haushalt.json),
// die Pose = die Kamera des Spiels, 1920 × 1080, die Abnahme des Bilds ok
function wieseUrteil(s) {
    const R = wieseRinge(s);
    const ft = wieseFarbton(s);
    const dicht = R.every((x) => x.satt || (x.lai != null && x.lai >= 1.7));
    const saum = R.slice(1).every((x, i) => x.satt || R[i].satt || (x.lai != null && R[i].lai > 0 && Math.abs(x.lai - R[i].lai) / R[i].lai <= 0.15));
    const budget = !!s.budget && s.budget[0] <= 4 && s.budget[1] <= 80000;
    const bild = s.leinwand[0] === 1920 && s.leinwand[1] === 1080 && s.ok === true && posePasst(s);
    return {
        gruen: dicht && saum && ft != null && ft >= 10.7 && budget && bild,
        zahl:
            s.n + ": LAI " + R.map((x) => x.ring + " " + (x.satt ? (x.g ? "gedeckt, Grund " + (100 * x.deckung).toFixed(3) + " %" : "satt") : x.lai == null ? (x.flach ? "Grund " + (100 * x.deckung).toFixed(3) + " % > " + (100 * WIESE_DECKUNG).toFixed(3) + " %" : x.ganz ? "—" : "UNGEMESSEN") : x.lai.toFixed(2))).join(" · ") + (saum ? "" : " (Saum springt > 15 %)") +
            (R.every((x) => x.ganz) ? "" : " (die Bänder " + (s.baender || []).join("/") + " tragen die festen Ringe nicht)") +
            ", Farbton 2–5 m " + (ft == null ? "ungemessen" : ft.toFixed(2) + "°") + ", nahWiese " + (s.budget ? s.budget[0] + " Befehle / " + s.budget[1] + " Dreiecke" : "ungezählt") +
            (bild ? "" : ", Bild/Pose WEICHT AB (" + s.leinwand.join("×") + ", ok " + s.ok + ", Pose " + posePasst(s) + ")"),
    };
}
// das Rohe der Zeile (stdout, so urteilt auch die Probe des Selbsttests) oder {AUS}
const vegetationRoh = (j, lauf) => jsonZeile(lauf.stdout, /^VEGETATION /) || j;
// DER DECKEL EINES VEGETATIONS-LAUFS aus seinem Plan (w4-stationen-heil, in Sitzungsform w4-sitzung-reif) — die Arbeit, einmal (DIE
// DECKEL der Fahrt: der gemessene Lauf, punkte.cjs): den Ort des ersten Stands stellt die Sitzung VOR dem Deckel (punkte.cjs `probeOrt`
// liest ihn aus dem Plan), er schwingt dort warm ein; ein Stand am selben Ort (eine andere Sicht, der Teleport in den gebauten Ring)
// 5 s, ein Stand an einem anderen Ort 15 s (der Ort der Sitzung: Mess-Wiese 9,2–13,6 s, Genesis 9,5–10,2 s, Radeon eich5/eich6), je
// Schuss 10 s (die Krone im Sommer 10 s, Radeon 715754fc; die Wiese mit Ringen und Zähler ungemessen, ihr Bild ist das der Krone —
// die SCHRITT-Zeilen der Fahrt messen sie). w4-stationen-heil rechnete doppelt und mit dem kalten Ort je Stand (41,3 s, eigener Boot):
// 150/840/210/450 s — über dem Gesetz der Fahrt (≤ 45 s, mit Ausnahme ≤ 90 s). Ein Plan über 90 s ist keine Probe (vegetation.K1#2
// steht in `fehlt`).
const vegetationDeckel = (plan) => {
    let s = 0;
    plan.forEach((p, i) => {
        if (i && p[0] !== plan[i - 1][0]) s += 15;
        else if (!i || p[1] !== plan[i - 1][1]) s += 5;
        s += 10;
    });
    return Math.ceil(s / 5) * 5;
};
// die Ausnahme eines Plans über 45 s beim Namen seiner Arbeit; `zaehlen` "ohne-budget", wo kein Urteil das Budget der Nah-Wiese liest
const vegetationProbe = (plan, zaehlen = "") => {
    const sek = vegetationDeckel(plan);
    const n = (was) => plan.filter((p) => p[4] === was).length;
    return { sek,
        befehl: ["node", "-e", "(" + knapp(vegetationLauf) + ")()", "{AUS}", "{PORT}", JSON.stringify(plan), ...(zaehlen ? [zaehlen] : [])] };
};
// `sek` der Deckel nach seiner Messung (sonst der des Plans; die Ausnahme nur über 45 s)
const wieseStation = (staffel, posen, quelle, sek) => ({
    kriterium: "vegetation.K1",
    staffel,
    geraet: ["radeon", "gtx"],
    probe: ((p) => (sek == null ? p : { befehl: p.befehl, sek }))(vegetationProbe(posen.map((p) => [...p, null, "wiese"]))),
    gpu: true,
    zeit: false,
    minuten: staffel === 1 ? 2 : 6,
    urteil: (j, lauf) => {
        const e = vegetationRoh(j, lauf);
        if (!e || e.fehler || !Array.isArray(e.schuesse) || e.schuesse.length !== posen.length)
            return { gruen: false, zahl: "ohne alle Schüsse: " + ((e && e.fehler) || "kein VEGETATION (Exit " + lauf.exit + ")") };
        const u = e.schuesse.map(wieseUrteil);
        return { gruen: u.every((x) => x.gruen), zahl: u.map((x) => x.zahl).join(" | ") };
    },
    proben: wieseProben(posen),
    pfad: VEGETATION_PFAD,
    quelle,
});
// die Schlupflöcher als Mutanten (der Selbsttest urteilt jede): eine Wiese, die bis 40 m dicht steht, ist GRÜN; ein dünner Ring
// 5–10 m, ein Saum, der bei 20 m abreißt, ein Budget über 4 Befehle, eine verschobene Pose und ein fehlender Schuss sind ROT
function wieseProben(posen) {
    const ring = (h, g) => ({ "nahWiese:L1:0:0": [9, h, h, h, h], bodenSatz: [9, g[0], g[1], g[2], g[3]] });
    const schuss = (o) => ({ n: "probe", was: "wiese", kamera: [0, 1.7, 0, 100, 1.7, 0], pose: { kamera: [0, 1.7, 0], blick: [1, 0, 0] }, leinwand: [1920, 1080], ok: true, baender: [0, 2, 5, 10, 20, 40], cos: [0.9, 0.5, 0.3, 0.15, 0.08], klassen: ring(20000, [400, 0, 0, 0]), farbton: [["0,0", 800, 0.6, 0.55, 1]], budget: [4, 52000], ...o }); // prettier-ignore
    const zeile = (o, n = posen.length) => "VEGETATION " + JSON.stringify({ schuesse: Array.from({ length: n }, () => schuss(o)) });
    return [
        { name: "dicht bis 40 m", stdout: zeile({}), gruen: true },
        { name: "Ring 5–10 m dünn", stdout: zeile({ klassen: ring(20000, [400, 8000, 0, 0]) }), gruen: false },
        { name: "Saum reißt bei 20 m", stdout: zeile({ klassen: ring(20000, [400, 0, 0, 15000]) }), gruen: false },
        { name: "Saum springt 19 %", stdout: zeile({ klassen: ring(20000, [400, 100, 0, 0]) }), gruen: false },
        // der flache Ring (cos 0,08): drei Grund-Pixel unter 20 000 Halmen sind gedeckt (0,015 %; Nilson gäbe 1,41 und ROT),
        // fünf nicht mehr (0,025 % > 0,0203 %), ein kahler Fleck von 2 % nie
        { name: "20–40 m flach: 3 Grund-Pixel sind gedeckt", stdout: zeile({ klassen: ring(20000, [400, 0, 0, 3]) }), gruen: true },
        { name: "20–40 m flach: 5 Grund-Pixel über der Deckung", stdout: zeile({ klassen: ring(20000, [400, 0, 0, 5]) }), gruen: false },
        { name: "20–40 m flach: ein kahler Fleck von 2 %", stdout: zeile({ klassen: ring(20000, [400, 0, 0, 408]) }), gruen: false },
        { name: "5 Befehle", stdout: zeile({ budget: [5, 52000] }), gruen: false },
        { name: "Pose verschoben", stdout: zeile({ kamera: [0.5, 1.7, 0, 100, 1.7, 0] }), gruen: false },
        { name: "ein Schuss fehlt", stdout: zeile({}, posen.length - 1), gruen: false },
        // das Lineal der Werkbank bis 8e6262cc: die Bänder des Radius (14, 30, 80, 200 m) — satt bis 200 m und doch ungemessen
        { name: "die Bänder des Radius statt der festen Ringe", stdout: zeile({ baender: [0, 2, 5, 10, 14, 30, 80, 200], cos: [0.9, 0.5, 0.3, 0.2, 0.15, 0.08, 0.03], klassen: { "nahWiese:L1:0:0": [9, 9, 9, 9, 9, 9, 9], bodenSatz: [9, 1, 0, 0, 0, 0, 0] } }), gruen: false },
        // die festen Kanten zwischen fremden Bändern (der Radius 14 m im Ring 10–20): das Lineal summiert, die Wiese bleibt GRÜN
        { name: "der Radius im Ring 10–20 m", stdout: zeile({ baender: [0, 2, 5, 10, 14, 20, 40, 80, 200], cos: [0.9, 0.5, 0.3, 0.2, 0.15, 0.08, 0.03, 0.01], klassen: { "nahWiese:L1:0:0": [9, 20000, 20000, 9000, 11000, 20000, 0, 0], bodenSatz: [9, 400, 0, 0, 0, 0, 0, 0] } }), gruen: true },
    ];
}
// das Jahr (K5): je Saison die Pixel der Laub-Maske an DERSELBEN Pose; Winter ≤ 0,3 × Sommer, der Frühling dazwischen (der
// Austrieb); die Wiese (Staffel 2): der LAI 2–10 m (Pixel-Mittel der Ringe 2–5 und 5–10 m) im Winter ≤ 0,5 × Sommer, der Frühling
// dazwischen. Ohne Krone im Bild (< 2 000 Pixel im Sommer) misst der Schuss nichts: ROT.
function jahrUrteil(e, zeiten) {
    const je = (was) => Object.fromEntries(e.schuesse.filter((s) => s.was === was).map((s) => [s.n.split("-")[3], s]));
    const [k, w] = [je("krone"), je("wiese")];
    const lai = (s) => {
        const R = wieseRinge(s).slice(0, 2).filter((x) => x.lai != null);
        const n = R.reduce((a, x) => a + x.h + x.g, 0);
        return n ? R.reduce((a, x) => a + x.lai * (x.h + x.g), 0) / n : null;
    };
    const L = Object.fromEntries(Object.entries(w).map(([z, s]) => [z, lai(s)]));
    const P = Object.fromEntries(Object.entries(k).map(([z, s]) => [z, s.pixel]));
    const bild = Object.values({ ...k, ...w }).every((s) => s.ok === true && posePasst(s) && s.leinwand[0] === 1920) && [k, w].every((je) => Object.values(je).every((s) => JSON.stringify(s.kamera) === JSON.stringify(je.sommer && je.sommer.kamera)));
    const krone = P.sommer >= 2000 && P.winter <= 0.3 * P.sommer && (!zeiten.includes("fruehling") || (P.fruehling > P.winter && P.fruehling < P.sommer));
    const wiese = !w.sommer || (L.sommer > 0 && L.winter <= 0.5 * L.sommer && L.fruehling > L.winter && L.fruehling < L.sommer);
    const f = (x, n = 0) => (x == null ? "—" : Number(x).toFixed(n));
    return {
        gruen: bild && krone && wiese && Object.keys(k).length === zeiten.length,
        zahl:
            "Krone " + zeiten.map((z) => z + " " + f(P[z]) + " px").join(" · ") + " → Winter " + (P.sommer ? f(P.winter / P.sommer, 3) : "—") + " × Sommer" +
            (w.sommer ? ", Wiese LAI 2–10 m " + zeiten.map((z) => z + " " + f(L[z], 2)).join(" · ") + " → Winter " + (L.sommer ? f(L.winter / L.sommer, 3) : "—") + " × Sommer" : "") +
            (bild ? "" : ", Bild/Pose WEICHT AB"),
    };
}
// die Schlupflöcher des Jahrs als Mutanten: ein Laubfall auf 0,15 und eine Wiese auf 0,3 ihres Sommers sind GRÜN; ein Winter, der
// nur färbt (die Krone deckt 0,9), ein Frühling ohne Austrieb, eine Wiese, die im Winter steht, und ein Schuss an anderer Pose ROT.
// Die Zeile trägt den ganzen Lauf (`lauf`; die Zwillinge der Sitzung: Staffel 1 urteilt ihre Schüsse aus dem Lauf der Staffel 2), die
// Mutanten treffen, was die Station urteilt (`eigen`); fällt der Lauf nach den Kronen von Sommer und Winter, hält, wer nur sie urteilt
function jahrProben(lauf, eigen) {
    const px = { sommer: 40000, winter: 6000, fruehling: 30000 };
    const ring = (g) => ({ "nahWiese:L1:0:0": [0, 20000, 20000, 0, 0], bodenSatz: [0, g, g, 0, 0] });
    const lg = { sommer: 400, winter: 9000, fruehling: 2500 };
    const schuss = ([, , , z, was], o = {}) => ({ n: "wiese-ego-0.5-" + z + "-" + was, was, kamera: [0, 1.7, 0, 100, 1.7, 0], pose: { kamera: [0, 1.7, 0], blick: [1, 0, 0] }, leinwand: [1920, 1080], ok: true, pixel: px[z], baender: [0, 2, 5, 10, 20, 40], cos: [0.9, 0.5, 0.3, 0.15, 0.08], klassen: ring(lg[z]), ...((o[was] || {})[z] || {}) }); // prettier-ignore
    const zeile = (o, L = lauf, fehler) => "VEGETATION " + JSON.stringify({ schuesse: L.map((p) => schuss(p, o)), ...(fehler ? { fehler } : {}) });
    const mit = [
        { name: "Laub und Wiese fallen", o: {}, gruen: true },
        { name: "der Winter färbt nur", o: { krone: { winter: { pixel: 36000 } } }, gruen: false },
        { name: "die Wiese steht im Winter", o: { wiese: { winter: { klassen: ring(500) } } }, gruen: false },
        { name: "der Winter an anderer Pose", o: { krone: { winter: { kamera: [3, 1.7, 0, 103, 1.7, 0], pose: { kamera: [3, 1.7, 0], blick: [1, 0, 0] } } } }, gruen: false },
        // die Wiese des Jahrs an EINER Pose (w12-wintergras): eine andere Kamera im Winter misst einen anderen Boden, nie das Jahr
        { name: "die Wiese des Winters an anderer Pose", o: { wiese: { winter: { kamera: [0, 1.5, 0, 100, 1.5, 0], pose: { kamera: [0, 1.5, 0], blick: [1, 0, 0] } } } }, gruen: false },
    ];
    if (eigen.some((p) => p[3] === "fruehling")) mit.push({ name: "kein Austrieb", o: { krone: { fruehling: { pixel: 5000 } } }, gruen: false });
    const zwei = lauf.slice(0, 2), nurZwei = eigen.every((p) => zwei.includes(p));
    return [
        ...mit.filter((m) => eigen.some((p) => p[4] === "wiese") || !m.o.wiese).map((m) => ({ name: m.name, stdout: zeile(m.o), gruen: m.gruen })),
        { name: "der Lauf fiel nach den Kronen von Sommer und Winter", stdout: zeile({}, zwei, "/bild: ABNAHME ROT [Ziel Blickziel nicht im Bild]"), gruen: nurZwei },
    ];
}
// der Lauf des Jahrs: die Kronen in Sommer, Winter, Frühling, dann die Wiese — am EINEN Stand (Mess-Wiese, Ego, Mittag)
const JAHR_LAUF = ["krone", "wiese"].flatMap((was) => ["sommer", "winter", "fruehling"].map((z) => ["wiese", "ego", 0.5, z, was]));
// die Kronen der Staffel 1 (Sommer, Winter): ihr eigener Lauf (w4-proben-tempo2)
const JAHR_KRONEN = ["sommer", "winter"].map((z) => JAHR_LAUF.find((p) => p[3] === z && p[4] === "krone"));
// `lauf` der Plan der Probe, `eigen` die Schüsse, die diese Station urteilt, `sek` der Deckel nach seiner Messung (sonst der des
// Plans; die Ausnahme nur über 45 s)
const jahrStation = (staffel, lauf, eigen, zeiten, quelle, sek) => ({
    kriterium: "vegetation.K5",
    staffel,
    geraet: ["radeon", "gtx"],
    probe: ((p) => (sek == null ? p : { befehl: p.befehl, sek }))(vegetationProbe(lauf, "ohne-budget")),
    gpu: true,
    zeit: false,
    minuten: staffel === 1 ? 2 : 6,
    urteil: (j, l) => {
        const e = vegetationRoh(j, l);
        const da = e && Array.isArray(e.schuesse) ? e.schuesse.filter((s) => eigen.some((p) => p.join("-") === s.n)) : [];
        if (!e || da.length !== eigen.length)
            return { gruen: false, zahl: "ohne alle Schüsse: " + ((e && e.fehler) || "kein VEGETATION (Exit " + l.exit + ")") };
        const u = jahrUrteil({ schuesse: da }, zeiten);
        return e.fehler ? { gruen: u.gruen, zahl: u.zahl + " · der Lauf danach: " + String(e.fehler).slice(0, 160) } : u;
    },
    proben: jahrProben(lauf, eigen),
    pfad: VEGETATION_PFAD,
    quelle,
});
// R6 der Vegetation: die Gestalt (Stamm Vegetation · Stoff · Bild · Studio), die Gesetzbücher (Saison und Gras im foundry-core,
// Blatt-Atlas im phyto-core), die Werkbank und ihre Linsen-Hilfen, der Haushalt des Budgets
const VEGETATION_PFAD = [
    "stamm/vegetation-*.js",
    "stamm/stoff-*.js",
    "stamm/bild-*.js",
    "stamm/dirigent-*.js",
    "stamm/studio-*.js",
    "stamm/daten.js",
    "foundry-core.js",
    "phyto-core.js",
    "index.html",
    "spec/profiband/haushalt.json",
    "scripts/werkbank.cjs",
    "scripts/lib/abnahme-urteil.cjs",
    "scripts/lib/ausgabe-aufnahme.cjs",
    "scripts/lib/draw-zaehler.cjs",
    "scripts/lib/software-gpu.cjs",
    "scripts/lib/welt-boot.cjs",
];

// ───────── haar.K4 Staffel 1 — DIE TRACHT DER EPOCHE IM BILD (w4-stationen-a) ─────────
// DIE SZENE (in der Seite, r = Welt, T = THREE): zwei Pläne derselben Saat 7 aus dem Export des Fachwerk-Kerns
// (`_foundryRequestSettlement`, die Epoche aus dem Jahr: `fachwerk:epocheImJahr`, 1320 und 1935), je Plan die erste Gestalt seiner
// Bewohner (`_bewohnerGestalten`: das Genom aus „Same:0“, Schnitt und Farben aus der Tracht des Plans, `_bewohnerTracht`) und ihr Leib
// aus dem EINEN Mensch-Bau (`_buildHumanGroup`, die Ton-Zeile der Gestalt wie bei der Geburt) — dasselbe Genom, nur die Tracht der Epoche
// des Hauses wechselt. Je Leib EIN Schuss aus dem Ausgabe-Pfad an derselben Pose (3,2 m vor dem Ego-Auge der Prüfbühne, Mittag der
// Bühne), die Maske gegen den Schuss ohne Leib (> 18 je Kanal); verglichen über die vereinte Maske: der Anteil der Pixel, die sich um
// > 18 heben, und die Deckung der Umrisse. DIE MUTANTEN: der Ort von 1935 mit der Tracht von 1320 (er gleicht 1320, wenn die Tracht
// des Plans allein den Leib kleidet) und der Schnitt von 1935 in den Farben von 1320 (was der Schnitt der Epoche allein im Bild ändert).
async function trachtSzene(r, T, o) {
    const st = r.state, rend = st.renderer, cam = st.camera, A = r.constructor, kc = window.__koerperCore;
    rend.setAnimationLoop(null);
    window.__buehne({});
    const { x: W, y: H } = rend.getDrawingBufferSize(new T.Vector2());
    const P0 = st.playerMesh.position.clone();
    const kam0 = [cam.position.clone(), cam.quaternion.clone(), cam.fov];
    const fwd = new T.Vector3(0, 0, -1).applyQuaternion(cam.quaternion).setY(0).normalize();
    const boden = (x, z) => r._voxelSurfaceY(x, z);
    const ep = (j) => A.Gesetz("fachwerk:epocheImJahr")(j);
    const schuss = async () => (await window.__ausgabeAufnahme(W, H, 1, { satz: "messung" })).u8;
    const t0 = performance.now();
    const plaene = {};
    for (const j of o.jahre) plaene[j] = await r._foundryRequestSettlement({ seed: o.saat, epoche: ep(j) });
    const [alt, neu] = o.jahre.map((j) => plaene[j]);
    if (!alt || !neu || !alt.kleidung || !neu.kleidung) return { fehler: "der Export trägt keine Tracht: " + o.jahre.map((j) => j + " " + JSON.stringify(plaene[j] && plaene[j].kleidung)).join(" · ") };
    const zeilen = [];
    const baue = (plan) => {
        const G = r._bewohnerGestalten({ plan, key: "haar-k4" })[0];
        const tz = r._tonZeile(kc.menschPalette(G.dK, G.f.skin, G.f.hair));
        zeilen.push(tz);
        const vorher = r._activePeerUebergabe;
        r._activePeerUebergabe = {};
        let g;
        try {
            g = r._buildHumanGroup(G.ov);
        } finally {
            r._activePeerUebergabe = vorher;
        }
        g.userData.__tonZeilen = [tz, tz];
        g.traverse((n) => {
            if (n.isMesh) (n.userData.__ton = [tz, tz]), (n.castShadow = false), (n.frustumCulled = false);
        });
        return { g, ov: { top: G.ov.top, bottom: G.ov.bottom, shoes: G.ov.shoes, farben: [G.ov.topColor, G.ov.bottomColor, G.ov.shoeColor] } };
    };
    const M = P0.clone().addScaledVector(fwd, o.abstand);
    M.y = boden(M.x, M.z);
    const maske = (a, b) => {
        const m = new Uint8Array(W * H);
        for (let p = 0, i = 0; p < W * H; p++, i += 4)
            m[p] = Math.abs(a[i] - b[i]) > 18 || Math.abs(a[i + 1] - b[i + 1]) > 18 || Math.abs(a[i + 2] - b[i + 2]) > 18 ? 1 : 0;
        return m;
    };
    const vergleich = (a, b, ma, mb) => {
        let u = 0, s = 0, anders = 0;
        for (let p = 0, i = 0; p < W * H; p++, i += 4) {
            if (!(ma[p] || mb[p])) continue;
            u++;
            if (ma[p] && mb[p]) s++;
            if (Math.abs(a[i] - b[i]) > 18 || Math.abs(a[i + 1] - b[i + 1]) > 18 || Math.abs(a[i + 2] - b[i + 2]) > 18) anders++;
        }
        return { vereint: u, iou: u ? +(s / u).toFixed(4) : null, anders: u ? +(anders / u).toFixed(4) : null };
    };
    const aus = { schirm: [W, H], plaene: {}, figuren: {}, treue: null, png: {} };
    const leiber = [];
    try {
        cam.fov = A.KAM_FOV_GRAD;
        cam.updateProjectionMatrix();
        cam.position.set(P0.x, boden(P0.x, P0.z) + 1.6, P0.z);
        cam.lookAt(M.x, M.y + 0.9, M.z);
        cam.updateMatrixWorld(true);
        st.playerMesh.visible = false;
        for (const j of o.jahre) aus.plaene[j] = { epoche: ep(j), kleidung: plaene[j].kleidung };
        const fig = {
            alt: baue(alt),
            neu: baue(neu),
            mutante: baue(Object.assign({}, neu, { kleidung: alt.kleidung })),
            schnitt: baue(Object.assign({}, alt, { kleidung: Object.assign({}, alt.kleidung, { top: neu.kleidung.top, bottom: neu.kleidung.bottom, shoes: neu.kleidung.shoes }) })),
        };
        for (const f of Object.values(fig)) leiber.push(f.g), (f.g.visible = false), st.scene.add(f.g);
        const leer = await schuss();
        const bild = {};
        for (const [k, f] of Object.entries(fig)) {
            f.g.position.set(M.x, M.y + A.PLAYER_FOOT_OFFSET, M.z);
            f.g.rotation.y = Math.atan2(fwd.x, fwd.z);
            f.g.visible = true;
            f.g.updateMatrixWorld(true);
            bild[k] = await schuss();
            if (!aus.treue) {
                // DIE TREUE (einmal je Lauf): dieselbe Szene ein zweites Mal — der Vergleich trägt nur, wenn sie Byte für Byte gleich ist
                const b2 = await schuss();
                let n = 0;
                for (let i = 0; i < b2.length; i++) if (b2[i] !== bild[k][i]) n++;
                aus.treue = { fall: k, bytes: n };
            }
            f.g.visible = false;
            f.m = maske(bild[k], leer);
            aus.figuren[k] = { ...f.ov, pixel: f.m.reduce((s, x) => s + x, 0) };
        }
        aus.epochen = vergleich(bild.alt, bild.neu, fig.alt.m, fig.neu.m);
        aus.mutante = vergleich(bild.alt, bild.mutante, fig.alt.m, fig.mutante.m);
        aus.schnitt = vergleich(bild.alt, bild.schnitt, fig.alt.m, fig.schnitt.m);
        if (window.__png) for (const [k, n] of [["alt", o.jahre[0]], ["neu", o.jahre[1]], ["schnitt", "schnitt"]]) aus.png[n] = window.__png(bild[k], W, H);
    } finally {
        for (const g of leiber) (st.scene.remove(g), r._disposeSoulGroup(g));
        for (const z of zeilen) r._tonZeileFrei(z);
        cam.fov = kam0[2];
        cam.updateProjectionMatrix();
        cam.position.copy(kam0[0]), cam.quaternion.copy(kam0[1]), cam.updateMatrixWorld(true);
        st.playerMesh.visible = true;
    }
    aus.ms = Math.round(performance.now() - t0);
    return aus;
}
// DER LAUF (im Spiel-Baum, cwd; headless): EINE Werkbank an der Weiche (swiftshader, die Welt fährt kienspan) auf {PORT}+20000,
// das Fenster 960 × 540, die Prüfbühne (`umstellen --ort buehne`, Ego: die Bühne ohne Wald und Streu), dann die Szene; die Bilder
// neben {AUS} (`-1320.png`, `-1935.png`, `-schnitt.png`), die Zeile „TRACHT {…}“ und {AUS} tragen das Maß.
async function trachtLauf() {
    const fs = require("fs");
    const path = require("path");
    const { werkbankTor, werkbankRuf, pngDatei } = require(path.resolve("scripts/lib/welt-boot.cjs"));
    const [aus, port, szene] = process.argv.slice(1);
    const W = Number(port) + 20000;
    const B = aus.replace(/\.json$/, "");
    let erg;
    const tor = werkbankTor(W, ["--ort", "buehne"]);
    try {
        await tor.bereit;
        for (const z of tor.log.split(/\r?\n/)) if (/^\[linse-gpu\] /.test(z)) console.log(z);
        const f = await werkbankRuf(W, "/fenster", { w: 960, h: 540 });
        if (!f || f.fehler) throw new Error("fenster 960 540: " + JSON.stringify(f).slice(0, 200));
        const u = await werkbankRuf(W, "/umstellen", { ort: "buehne", sicht: "ego" });
        if (!u || u.fehler) throw new Error("umstellen --ort buehne: " + JSON.stringify(u).slice(0, 200));
        const a = await werkbankRuf(W, "/eval", { code: "return await (" + szene + ")(r, T, " + JSON.stringify({ saat: 7, jahre: [1320, 1935], abstand: 3.2 }) + ");" });
        if (!a || !a.ergebnis) throw new Error("eval: " + JSON.stringify(a).slice(0, 300));
        erg = a.ergebnis;
        for (const [k, png] of Object.entries(erg.png || {})) pngDatei(B + "-" + k + ".png", png);
        delete erg.png;
    } catch (e) {
        erg = { fehler: String((e && e.message) || e).split("\n")[0].slice(0, 400) };
    } finally {
        tor.stop();
    }
    console.log("TRACHT " + JSON.stringify(erg));
    fs.writeFileSync(aus, JSON.stringify(erg, null, 1));
}
// DAS URTEIL: zwei Epochen, ihre Tracht im Export verschieden und am Leib, jeder Leib ≥ 2 000 px, die Treue 0 Bytes; im Bild
// unterscheidbar — ≥ 25 % der Leib-Pixel heben sich zwischen den Epochen um > 18, der SCHNITT der Epoche allein (gleiche Farben)
// ≥ 5 % (ein Farbwechsel ohne Schnitt ist ROT: die Epoche des Hauses zieht den Schnitt, Schlupfloch der Staffel); die Mutante (der Ort
// von 1935 mit der Tracht von 1320) gleicht 1320 bis auf ≤ 0,2 % (die Tracht des Plans allein kleidet den Leib)
function trachtUrteil(e) {
    if (!e) return { gruen: false, zahl: "keine Zeile TRACHT" };
    if (e.fehler) return { gruen: false, zahl: "Lauf: " + e.fehler };
    const [ja, jn] = Object.keys(e.plaene || {});
    const [a, n] = [(e.plaene || {})[ja] || {}, (e.plaene || {})[jn] || {}];
    const [ka, kn, F] = [a.kleidung || {}, n.kleidung || {}, e.figuren || {}];
    const px = ["alt", "neu", "mutante", "schnitt"].map((k) => (F[k] && F[k].pixel) || 0);
    const [ep, mu, sc] = [e.epochen || {}, e.mutante || {}, e.schnitt || {}];
    const zwei = !!a.epoche && !!n.epoche && a.epoche !== n.epoche && !!ka.top && ka.top !== kn.top;
    const am = !!F.alt && F.alt.top === ka.top && !!F.neu && F.neu.top === kn.top;
    const gruen = zwei && am && px.every((x) => x >= 2000) && !!e.treue && e.treue.bytes === 0 &&
        ep.anders >= 0.25 && sc.anders >= 0.05 && mu.anders != null && mu.anders <= 0.002;
    const pr = (x) => (x == null ? "—" : (100 * x).toFixed(1) + " %");
    return {
        gruen,
        zahl:
            ja + " " + a.epoche + " " + [ka.top, ka.bottom, ka.shoes].join("/") + " · " + jn + " " + n.epoche + " " + [kn.top, kn.bottom, kn.shoes].join("/") +
            (am ? "" : " (am Leib " + (F.alt && F.alt.top) + "/" + (F.neu && F.neu.top) + ")") + ": im Bild " + pr(ep.anders) + " der Leib-Pixel anders (Soll ≥ 25 %), " +
            "der Schnitt allein " + pr(sc.anders) + " (≥ 5 %), Umriss-Deckung " + ep.iou + ", die Mutante " + pr(mu.anders) + " (≤ 0,2 %) · Leib " +
            px.join("/") + " px (≥ 2 000), Treue " + (e.treue ? e.treue.bytes : "—") + " Bytes",
    };
}
const TRACHT_ROH = {
    schirm: [960, 540],
    plaene: {
        1320: { epoche: "mittelalter", kleidung: { top: "poncho", bottom: "pants", shoes: "boot", farben: ["sand", "olive", "grey", "mustard", "burgundy"] } },
        1935: { epoche: "moderne", kleidung: { top: "tshirt", bottom: "pants", shoes: "sneaker", farben: ["navy", "blue", "grey", "white", "charcoal", "teal", "red", "black"] } },
    },
    figuren: {
        alt: { top: "poncho", bottom: "pants", shoes: "boot", farben: ["olive", "grey", "grey"], pixel: 7689 },
        neu: { top: "tshirt", bottom: "pants", shoes: "sneaker", farben: ["red", "teal", "grey"], pixel: 7413 },
        mutante: { top: "poncho", bottom: "pants", shoes: "boot", farben: ["olive", "grey", "grey"], pixel: 7689 },
        schnitt: { top: "tshirt", bottom: "pants", shoes: "sneaker", farben: ["olive", "grey", "grey"], pixel: 7404 },
    },
    treue: { fall: "alt", bytes: 0 },
    epochen: { vereint: 7706, iou: 0.9598, anders: 0.6308 },
    mutante: { vereint: 7689, iou: 1, anders: 0 },
    schnitt: { vereint: 7690, iou: 0.9627, anders: 0.162 },
    ms: 25065,
};
const trachtRoh = (aendern) => "[linse-gpu] google/swiftshader\nTRACHT " + JSON.stringify(aendern(JSON.parse(JSON.stringify(TRACHT_ROH))));
// affekt.K5 #1 (w4-stationen-b-koord): DIE MUSIK AM ABGRIFF. Eine Welt am Null-Renderer (Mechanik: der Abgriff ist ein
// OfflineAudioContext, kein Pixel), die Lofi-Schicht des Spiels (`_buildLofiLayer`) auf ihm, der Akkord der Stufe 0 über den
// echten Leser (`_lofiPlayChord`), 3 s; je Tonklasse die Goertzel-Leistung über fünf Oktaven ab LOFI_BASE_FREQ/2 (das Chroma, normiert).
// Die Mutation ist die VALENZ von `auraAt.emotion` am Spieler — Freude, Hoffnung, Frieden (+2,2) gegen Trauer, Chaos (−1,6) — auf
// beiden Wegen, die auraAt mischt: global (`state.player.emotions`) und als Feld (der Abdruck der Zelle am Spieler, wie
// `_depositEmotion` ihn hält); je Weg die Valenz, die auraAt dort liest (die Kontrolle: sonst wäre die Probe blind), der
// Chroma-Abstand plus ↔ minus und das Rauschen plus ↔ plus. Spike am main 94c079cb (Cloud): global plus ↔ minus Abstand 0,49 (die
// Hoffnung hebt den zweiten Ton des Akkords, `majorLean`), das Feld mit derselben Valenz am Spieler 0 — die Musik liest
// `state.player.emotions` (stamm/klang.js `_lofiPlayChord`), nie auraAt.
async function affektK5Lauf() {
    const fs = require("fs");
    const path = require("path");
    const [aus, port] = process.argv.slice(1);
    const WB = require(path.resolve("scripts/lib/welt-boot.cjs"));
    const server = WB.statikServer();
    await server.lausche(Number(port));
    const browser = await WB.starteBrowser({ art: "null", headless: true, frist: 300000 });
    const page = await browser.newPage();
    await WB.nullRenderer(page);
    let out = {};
    let code = 2;
    try {
        await server.zeige(page, 120000, "index.html");
        await page.waitForFunction(() => window.r && typeof r._gameLoopTick === "function" && r._foundry && r._foundry.recipes, { timeout: 300000, polling: 250 });
        out = await page.evaluate(async () => {
            const [sy, pm, A] = [st.symphony, st.playerMesh.position, r.constructor];
            const leer = Object.fromEntries(A.EMOTION_AXES.map((a) => [a, 0]));
            const setze = (weg, e) => {
                st.player.emotions = Object.assign({}, leer, weg === "global" ? e : {});
                st.emotionField = new Map(weg === "feld" ? [[r._lifeCellKey(pm.x, pm.z), { axes: Object.assign({}, e), t: st.spielZeit }]] : []);
            };
            const abgriff = async (weg, e) => {
                const [vor, emo0, ef0] = [{ ...sy }, st.player.emotions, st.emotionField];
                const ctx = new OfflineAudioContext(1, 48000 * 3, 48000);
                let valenz = null;
                try {
                    Object.assign(sy, { ctx, masterGain: ctx.destination, enabled: true });
                    sy.lofi = r._buildLofiLayer(ctx, ctx.destination);
                    setze(weg, e);
                    valenz = r._emotionState(r.auraAt(pm.x, pm.z).emotion).valence;
                    r._lofiPlayChord(r._lofiChordFromDegree(0), 0.02);
                } finally {
                    Object.assign(sy, vor);
                    [st.player.emotions, st.emotionField] = [emo0, ef0];
                }
                const d = (await ctx.startRendering()).getChannelData(0).subarray(24000);
                const g = (f) => {
                    const c = 2 * Math.cos((2 * Math.PI * f) / 48000);
                    let [a, b] = [0, 0];
                    for (const x of d) [a, b] = [x + c * a - b, a];
                    return a * a + b * b - c * a * b;
                };
                const roh = Array.from({ length: 12 }, (_, k) => [0, 1, 2, 3, 4].reduce((s, o) => s + g((A.LOFI_BASE_FREQ / 2) * Math.pow(2, o + k / 12)), 0));
                const sum = roh.reduce((s, x) => s + x, 0) || 1;
                return { valenz: +valenz.toFixed(2), chroma: roh.map((x) => +(x / sum).toFixed(4)) };
            };
            const L1 = (a, b) => +a.reduce((s, x, i) => s + Math.abs(x - b[i]), 0).toFixed(4);
            const [PLUS, MINUS] = [{ joy: 1, hope: 1, peace: 1 }, { sorrow: 1, chaos: 1 }];
            const J = {};
            for (const weg of ["global", "feld"]) {
                const [p, m, p2] = [await abgriff(weg, PLUS), await abgriff(weg, MINUS), await abgriff(weg, PLUS)];
                J[weg] = { valenz: [p.valenz, m.valenz], d: L1(p.chroma, m.chroma), rauschen: L1(p.chroma, p2.chroma), plus: p.chroma, minus: m.chroma };
            }
            return J;
        });
        console.log("AFFEKT_K5 " + JSON.stringify(out));
        code = 0;
    } catch (e) {
        out.fehler = String((e && e.message) || e).split("\n")[0];
        console.log("AFFEKT_K5 FEHLER " + out.fehler);
    } finally {
        fs.writeFileSync(aus, JSON.stringify(out, null, 1));
        await browser.close().catch(() => {});
        process.exit(code);
    }
}
// das Urteil über die Zeile `AFFEKT_K5 {global, feld}`: je Weg erreicht die Mutation auraAt (Valenz plus ≥ 1, minus ≤ −1) und
// ändert das Chroma am Abgriff (Abstand ≥ 0,1 und ≥ 10 × Rauschen) — der Weg „feld" ist das Kriterium (die Musik liest das Feld)
function affektK5Urteil(lauf) {
    const t = String(lauf.stdout || "");
    const fehler = (/^AFFEKT_K5 FEHLER (.*)$/m.exec(t) || [])[1];
    const J = jsonZeile(t, /^AFFEKT_K5 \{/);
    if (!J || !J.global || !J.feld) return { gruen: false, zahl: "keine AFFEKT_K5-Zeile" + (fehler ? " — " + fehler : "") + " (Exit " + lauf.exit + ")" };
    const rot = [];
    const weg = (n) => {
        const w = J[n];
        const erreicht = w.valenz[0] >= 1 && w.valenz[1] <= -1;
        const folgt = w.d >= 0.1 && w.d >= 10 * w.rauschen;
        if (!erreicht) rot.push(n + ": die Mutation erreicht auraAt nicht (Valenz " + w.valenz.join(" ↔ ") + ") — die Probe ist blind");
        else if (!folgt) rot.push(n + ": die Musik folgt nicht (Chroma-Abstand " + w.d + ", Rauschen " + w.rauschen + ")");
        return n + " Valenz " + w.valenz.join(" ↔ ") + " → Chroma-Abstand " + w.d + " (Rauschen " + w.rauschen + ")";
    };
    const z = ["feld", "global"].map(weg);
    return { gruen: !rot.length && lauf.exit === 0, zahl: z.join(" · ") + (rot.length ? " · ROT: " + rot.join("; ") : "") + " · Exit " + lauf.exit };
}
const AFFEKT_K5_PROBEN = (() => {
    const c0 = [0.4141, 0, 0, 0, 0, 0.4326, 0, 0.1532, 0, 0, 0, 0];
    const c1 = [0.4684, 0, 0, 0, 0, 0.1894, 0.1711, 0.171, 0, 0, 0, 0];
    const w = (d, o = {}) => Object.assign({ valenz: [2.2, -1.6], d, rauschen: 0, plus: d ? c1 : c0, minus: c0 }, o);
    const z = (J) => "AFFEKT_K5 " + JSON.stringify(J);
    return [
        { name: "das Feld am Spieler führt den Akkord (global wie Feld)", stdout: z({ global: w(0.4866), feld: w(0.4866) }), gruen: true },
        { name: "main 94c079cb: die Musik liest state.player.emotions, das Feld nie", stdout: z({ global: w(0.4866), feld: w(0) }), gruen: false },
        { name: "die Feld-Mutation erreicht auraAt nicht (die Probe ist blind)", stdout: z({ global: w(0.4866), feld: w(0, { valenz: [0, 0] }) }), gruen: false },
        { name: "der Abstand ist Rauschen", stdout: z({ global: w(0.4866), feld: w(0.3, { rauschen: 0.2 }) }), gruen: false },
        { name: "nur das Feld, die globale Stimmung schweigt", stdout: z({ global: w(0), feld: w(0.4866) }), gruen: false },
        { name: "die Welt bootet nicht", stdout: "AFFEKT_K5 FEHLER Waiting failed: 300000ms exceeded", gruen: false },
    ];
})();

// affekt.K5 #2 (w5-s2-g2, 03.11.): DIE MUSIK ÜBER ZEHN MINUTEN AM ABGRIFF. Eine Welt am Null-Renderer (Mechanik: der Abgriff ist ein
// OfflineAudioContext, 8 kHz, zwei Kanäle — 0 die Lofi-Schicht des Spiels (`_buildLofiLayer` auf ihrem eigenen Bus), 1 alles übrige,
// das auf den Master des Klangs geht: Schritt, die Klang-Welt samt Tier-Ruf (`_umweltKlangBauen` auf demselben Kontext; das nächste
// Tier ruft 6 m vor dem Spieler)). Die Uhr
// des Kontexts läuft mit `suspend` in Schritten zu 0,25 s, je Schritt ruft die Probe den echten Planer `_lofiTick` (wie symphonyTick);
// gezählt wird, was er im Graph startet (jede Quelle: Oszillator nach Typ, Puffer), der Einsatz jedes Akkords (`lofi.lastChordAt`) und
// die Phrase, die die Lead-Stimme spielt (`_lofiMelodyNotes`: Stufe + Tonhöhen und Einsätze im Sechzehntel-Raster). Die Achse ist die
// ERREGUNG von `auraAt.emotion` am Spieler (global und als Feld, wie Staffel 1): die Achse der höchsten gegen die der tiefsten Erregung
// (EMOTION_GEOMETRY). Läufe: hoch · tief · hoch mit anderer Saat (das Rauschen) je 60 s, Mittag Sonne; Mittag Sonne · Mittag Sturm ·
// Mitternacht Sonne · Mittag Sonne mit anderer Saat je 60 s (die Schicht: das Spektrum der Quell-Typen je Lauf); 600 s Mittag Sonne
// (die Phrasen); 24 s mit Schritt (8 s), Tier-Ruf (13 s) und Gespräch (`grokRender`, 18 s, die Stimme an) gegen denselben Lauf ohne —
// der Pegel der Musik (Kanal 0, RMS) in den 0,6 s nach jedem Ereignis; das Rauschen bei 4 s.
async function musik2Lauf() {
    const fs = require("fs");
    const path = require("path");
    const [aus, port, seite] = process.argv.slice(1);
    const WB = require(path.resolve("scripts/lib/welt-boot.cjs"));
    const server = WB.statikServer();
    await server.lausche(Number(port));
    const browser = await WB.starteBrowser({ art: "null", headless: true, frist: 900000 });
    const page = await browser.newPage();
    await WB.nullRenderer(page);
    let out = {};
    try {
        await server.zeige(page, 120000, "index.html");
        await page.waitForFunction(() => window.r && typeof r._gameLoopTick === "function" && r._foundry && r._foundry.recipes, { timeout: 300000, polling: 250 });
        await page.evaluate(require(path.resolve("scripts/lib/ausgabe-aufnahme.cjs")).AUSGABE_INSTALL); // der EINE Wetter-Weg (`__wetterSetzen`)
        out = await page.evaluate("(" + seite + ")()");
    } catch (e) {
        out = { fehler: String((e && e.message) || e).split("\n")[0].slice(0, 300) };
    } finally {
        console.log("MUSIK2 " + JSON.stringify(out));
        fs.writeFileSync(aus, JSON.stringify(out, null, 1));
        await browser.close().catch(() => {});
        server.close();
        process.exit(0);
    }
}
async function musik2Seite() {
    const [sy, pm, A] = [st.symphony, st.playerMesh.position, r.constructor];
    const [GEO, AX] = [A.EMOTION_GEOMETRY, A.EMOTION_AXES];
    const ach = (v) => AX.reduce((b, a) => (v * ((GEO[a] || {}).erregung || 0) > v * ((GEO[b] || {}).erregung || 0) ? a : b));
    const [HOCH, TIEF] = [ach(1), ach(-1)];
    const leer = Object.fromEntries(AX.map((a) => [a, 0]));
    const alt = { sy: Object.assign({}, sy), emo: st.player.emotions, ef: st.emotionField, mel: r._lofiMelodyNotes, sprache: st.grok.speechEnabled };
    const setze = (e) => {
        st.player.emotions = Object.assign({}, leer, e);
        st.emotionField = new Map([[r._lifeCellKey(pm.x, pm.z), { axes: Object.assign({}, leer, e), t: st.spielZeit }]]);
    };
    const SR = 8000;
    const ereignisTun = (art) => {
        const p = st.playerMesh.position;
        if (art === "schritt") return !!r._playSchrittOneShot(r._schrittKlangParams(r._schrittMaterialAt(p.x, p.z, p.y), false, 0));
        if (art === "ruf") {
            // das nächste Tier ruft 6 m vor dem Spieler (in Hörweite, `tierRufPegel`), danach steht es, wo es stand
            const c = (st.creatures || []).filter((x) => x.position).sort((a, b) => a.position.distanceTo(p) - b.position.distanceTo(p))[0];
            if (!c) return false;
            const vor = c.position.clone();
            c.position.set(p.x + 6, p.y, p.z);
            try {
                return !!r._tierRuf(c, "freude");
            } finally {
                c.position.copy(vor);
            }
        }
        if (art === "gespraech") {
            st.grok.speechEnabled = true;
            r.grokRender("Hörst du den Bach dort unten?");
            return true;
        }
        return false;
    };
    const fahre = async (L) => {
        const ctx = new OfflineAudioContext(2, Math.ceil(SR * L.sek), SR);
        const quellen = [];
        for (const name of ["createOscillator", "createBufferSource"]) {
            const f = ctx[name].bind(ctx);
            ctx[name] = (...a) => {
                const n = f(...a);
                const s0 = n.start.bind(n);
                n.start = (t = 0, ...b) => (quellen.push([Math.max(t, ctx.currentTime), n.type || "puffer"]), s0(t, ...b));
                return n;
            };
        }
        const zu = ctx.createChannelMerger(2);
        zu.connect(ctx.destination);
        const musik = ctx.createGain();
        musik.connect(zu, 0, 0);
        const welt = ctx.createGain();
        welt.connect(zu, 0, 1);
        // DAS WETTER DES LAUFS über den EINEN Weg einer Probe (`__wetterSetzen`, scripts/lib/ausgabe-aufnahme.cjs): er taut den
        // Mess-Halt für DIESES Wort und hält danach wieder. Bis 03.11. setzte die Probe das Wort selbst und fror den Halt dahinter
        // (`weatherEffectTime` −1e9): ab dem zweiten Lauf verweigerte `_setWeather` jedes Wort, der Sturm lief sonnig (w6-musik 6c4b8f35)
        const wort = L.wetter || "sunny";
        if (window.__wetterSetzen(wort) !== wort) throw new Error("das Wetter des Laufs gilt nicht: " + wort + " (es gilt " + st.weather + ")");
        r.setTimeOfDay(L.uhr == null ? 0.5 : L.uhr, "regler");
        setze(L.emo || {});
        Object.assign(sy, { ctx, masterGain: welt, enabled: true, umwelt: null });
        sy.lofi = r._buildLofiLayer(ctx, musik);
        sy.lofi.rngState = L.saat >>> 0;
        if (L.ereignisse) sy.umwelt = r._umweltKlangBauen(ctx, welt, A._umweltGesetz());
        const akkorde = [];
        const phrasen = [];
        r._lofiMelodyNotes = function (d, dur) {
            const n = alt.mel.call(this, d, dur);
            phrasen.push(d + ":" + n.map((x) => Math.round(12 * Math.log2(x.freq / A.LOFI_BASE_FREQ)) + "@" + Math.round(x.start / (dur / 16))).join(","));
            return n;
        };
        const fehler = [];
        const ereignisse = (L.ereignisse || []).map((e) => Object.assign({}, e));
        const halt = (t) =>
            ctx.suspend(t).then(() => {
                try {
                    r._lofiTick();
                    if (Number.isFinite(sy.lofi.lastChordAt) && sy.lofi.lastChordAt !== akkorde[akkorde.length - 1]) akkorde.push(sy.lofi.lastChordAt);
                    for (const e of ereignisse) if (!e.da && t >= e.t) (e.da = true), (e.ok = ereignisTun(e.art));
                } catch (x) {
                    if (fehler.length < 3) fehler.push(String((x && x.message) || x).slice(0, 160));
                }
                if (t + 0.25 < L.sek - 0.25) halt(t + 0.25);
                ctx.resume();
            });
        halt(0.25);
        const buf = await ctx.startRendering();
        r._lofiMelodyNotes = alt.mel;
        if (sy.umwelt && sy.umwelt.werkstatt) sy.umwelt.werkstatt.terminate();
        const k0 = buf.getChannelData(0);
        const rms = (t) => {
            let s = 0;
            const [a, b] = [Math.floor((t + 0.05) * SR), Math.floor((t + 0.65) * SR)];
            for (let i = a; i < b; i++) s += k0[i] * k0[i];
            return Math.sqrt(s / Math.max(1, b - a));
        };
        const typen = {};
        for (const [, ty] of quellen) typen[ty] = (typen[ty] || 0) + 1;
        const abst = akkorde
            .slice(1)
            .map((x, i) => x - akkorde[i])
            .sort((a, b) => a - b);
        return {
            sek: L.sek,
            wetter: st.weather,
            fehler,
            akkorde: akkorde.length,
            periode: abst.length ? +abst[abst.length >> 1].toFixed(3) : null,
            dichte: +(quellen.length / L.sek).toFixed(3),
            typen,
            phrasen,
            ereignisse: ereignisse.map((e) => ({ art: e.art, t: e.t, ok: !!e.ok })),
            rms: (L.messen || []).map((t) => +rms(t).toExponential(4)),
        };
    };
    const J = { achsen: [HOCH, TIEF] };
    try {
        const erregung = (e) => (setze(e), +r._emotionState(r.auraAt(pm.x, pm.z).emotion).arousal.toFixed(2));
        J.erregung = [erregung({ [HOCH]: 1 }), erregung({ [TIEF]: 1 })];
        J.hoch = await fahre({ sek: 60, saat: 1, emo: { [HOCH]: 1 } });
        J.tief = await fahre({ sek: 60, saat: 1, emo: { [TIEF]: 1 } });
        J.hoch2 = await fahre({ sek: 60, saat: 2, emo: { [HOCH]: 1 } });
        J.sonne = await fahre({ sek: 60, saat: 1 });
        J.sturm = await fahre({ sek: 60, saat: 1, wetter: "stormy" });
        J.nacht = await fahre({ sek: 60, saat: 1, uhr: 0 });
        J.sonne2 = await fahre({ sek: 60, saat: 2 });
        const lang = await fahre({ sek: 600, saat: 3 });
        const zuletzt = new Map();
        const wieder = [];
        lang.phrasen.forEach((p, i) => {
            const zwei = p + "|" + (lang.phrasen[i + 1] || "");
            if (!/@/.test(zwei)) return;
            if (zuletzt.has(zwei)) wieder.push([zuletzt.get(zwei), i]);
            zuletzt.set(zwei, i);
        });
        J.lang = { sek: 600, akkorde: lang.akkorde, phrasen: lang.phrasen.length, mitTon: lang.phrasen.filter((p) => /@/.test(p)).length, wieder: wieder.length, beispiel: wieder.slice(0, 3), fehler: lang.fehler };
        for (const k of ["hoch", "tief", "hoch2", "sonne", "sturm", "nacht", "sonne2"]) delete J[k].phrasen;
        const EV = [{ art: "schritt", t: 8 }, { art: "ruf", t: 13 }, { art: "gespraech", t: 18 }];
        const messen = [4, 8, 13, 18];
        const mit = await fahre({ sek: 24, saat: 4, ereignisse: EV, messen });
        const ohne = await fahre({ sek: 24, saat: 4, messen });
        const db = (a, b) => (a > 0 && b > 0 ? +(20 * Math.log10(b / a)).toFixed(2) : null);
        J.duck = { ereignisse: mit.ereignisse, rauschenDb: db(mit.rms[0], ohne.rms[0]), schrittDb: db(mit.rms[1], ohne.rms[1]), rufDb: db(mit.rms[2], ohne.rms[2]), gespraechDb: db(mit.rms[3], ohne.rms[3]), rms: [mit.rms, ohne.rms], fehler: mit.fehler };
    } catch (e) {
        J.fehler = String((e && e.message) || e).split("\n")[0].slice(0, 300);
    } finally {
        Object.assign(sy, alt.sy);
        [st.player.emotions, st.emotionField, st.grok.speechEnabled] = [alt.emo, alt.ef, alt.sprache];
        r._lofiMelodyNotes = alt.mel;
    }
    return J;
}
// das Urteil (affekt.K5#2), jede Klausel der Staffel beim Namen: TEMPO aus der Erregung (die Akkord-Periode hoch ≤ 0,9 × tief; die Mutation
// erreicht auraAt: Erregung hoch > tief) · DICHTE (Quellen je s hoch ≥ 1,2 × tief) · beides über dem Rauschen (hoch ↔ hoch2 unter der
// Hälfte des Effekts) · WETTER und UHR wechseln die Schicht (L1 der Quell-Typen-Anteile Sonne ↔ Sturm und Sonne ↔ Nacht ≥ 0,2, Sonne ↔
// Sonne2 ≤ 0,1) · 600 s ohne Wiederholung einer Phrase (zwei Akkorde: Stufe + Lead-Töne, mit ≥ 1 Ton; ≥ 20 Phrasen mit Ton) · DUCK:
// Schritt, Ruf und Gespräch geschehen und senken die Musik um ≥ 6 dB, das Rauschen ≤ 1 dB
function musik2Urteil(J) {
    if (!J) return { gruen: false, zahl: "keine Zeile MUSIK2" };
    if (J.fehler || !J.hoch || !J.lang || !J.duck) return { gruen: false, zahl: "Lauf: " + (J.fehler || "unvollständig") };
    const rot = [];
    const { hoch, tief, hoch2, sonne, sturm, nacht, sonne2, lang, duck } = J;
    const anteile = (x) => {
        const n = Object.values(x.typen).reduce((a, b) => a + b, 0) || 1;
        return Object.fromEntries(Object.entries(x.typen).map(([k, v]) => [k, v / n]));
    };
    const l1 = (a, b) => {
        const [p, q] = [anteile(a), anteile(b)];
        return +[...new Set([...Object.keys(p), ...Object.keys(q)])].reduce((s, k) => s + Math.abs((p[k] || 0) - (q[k] || 0)), 0).toFixed(3);
    };
    if (!(J.erregung[0] > J.erregung[1])) rot.push("die Mutation erreicht die Erregung nicht (" + J.erregung.join(" ↔ ") + ")");
    const [ph, pt, p2] = [hoch.periode, tief.periode, hoch2.periode];
    if (!(ph > 0 && pt > 0 && ph <= 0.9 * pt && Math.abs(p2 - ph) < 0.5 * (pt - ph))) rot.push("das Tempo folgt der Erregung nicht (Periode " + ph + " ↔ " + pt + " s, Rauschen " + p2 + ")");
    const [dh, dt, d2] = [hoch.dichte, tief.dichte, hoch2.dichte];
    if (!(dh >= 1.2 * dt && Math.abs(d2 - dh) < 0.5 * (dh - dt))) rot.push("die Dichte folgt der Erregung nicht (" + dh + " ↔ " + dt + " Quellen/s, Rauschen " + d2 + ")");
    // DAS WETTER JEDES LAUFS steht, wie die Probe es setzte (Sturm im Sturm-Lauf, sonst Sonne): ein anderes Wort heißt, die Probe
    // setzte unter dem Mess-Halt (`_setWeather` verweigert, die Schicht des Sturms ist ungemessen) — ROT beim Namen
    const unterHalt = [["hoch", hoch], ["tief", tief], ["hoch2", hoch2], ["sonne", sonne], ["sturm", sturm], ["nacht", nacht], ["sonne2", sonne2]]
        .filter(([k, x]) => x.wetter !== (k === "sturm" ? "stormy" : "sunny")).map(([k, x]) => k + " " + x.wetter);
    if (unterHalt.length) rot.push("die Probe setzt das Wetter unter dem Mess-Halt (" + unterHalt.join(", ") + ")");
    const [ls, ln, lr] = [l1(sonne, sturm), l1(sonne, nacht), l1(sonne, sonne2)];
    if (!(ls >= 0.2 && lr <= 0.1)) rot.push("das Wetter wechselt die Schicht nicht (L1 " + ls + ", Rauschen " + lr + ")");
    if (!(ln >= 0.2 && lr <= 0.1)) rot.push("die Uhr wechselt die Schicht nicht (L1 " + ln + ", Rauschen " + lr + ")");
    if (!(lang.mitTon >= 20)) rot.push("zu wenig Phrasen mit Ton (" + lang.mitTon + ")");
    else if (lang.wieder > 0) rot.push(lang.wieder + " Phrasen wiederholen sich binnen 10 min");
    const ev = Object.fromEntries((duck.ereignisse || []).map((e) => [e.art, e.ok]));
    for (const [art, k] of [["schritt", "schrittDb"], ["ruf", "rufDb"], ["gespraech", "gespraechDb"]]) {
        if (!ev[art]) rot.push(art + ": das Ereignis geschieht nicht");
        else if (!(duck[k] >= 6)) rot.push("die Musik duckt sich nicht unter " + art + " (" + duck[k] + " dB)");
    }
    if (!(duck.rauschenDb !== null && Math.abs(duck.rauschenDb) <= 1)) rot.push("das Rauschen des Ducks " + duck.rauschenDb + " dB");
    return {
        gruen: !rot.length,
        zahl:
            "Erregung " + J.erregung.join(" ↔ ") + " (" + J.achsen.join("/") + "): Periode " + ph + " ↔ " + pt + " s (Rauschen " + p2 + "), Dichte " + dh + " ↔ " + dt + " Quellen/s (" + d2 +
            ") · Schicht L1 Sturm " + ls + ", Nacht " + ln + " (Rauschen " + lr + ") · 600 s: " + lang.phrasen + " Phrasen, " + lang.mitTon + " mit Ton, " + lang.wieder +
            " wiederholt · Duck Schritt " + duck.schrittDb + " · Ruf " + duck.rufDb + " · Gespräch " + duck.gespraechDb + " dB (Rauschen " + duck.rauschenDb + ")" +
            (rot.length ? " · ROT " + rot.join("; ") : ""),
    };
}
const MUSIK2_BEFEHL = ["node", "-e", "(" + musik2Lauf + ")()", "{AUS}", "{PORT}", String(musik2Seite)];
// DIE ROH-AUSGABE am main 5fba36ea (03.11., Cloud, headless, 8 s): die Proben der Station urteilen sie und ihre Mutanten
const MUSIK2_ROH = {"achsen": ["awe", "peace"], "erregung": [0.9, -0.7], "hoch": {"sek": 60, "fehler": [], "akkorde": 19, "periode": 3.248, "dichte": 10.967, "typen": {"sine": 297, "triangle": 114, "puffer": 247}, "ereignisse": [], "rms": []}, "tief": {"sek": 60, "fehler": [], "akkorde": 19, "periode": 3.248, "dichte": 7.783, "typen": {"sine": 182, "triangle": 114, "puffer": 171}, "ereignisse": [], "rms": []}, "hoch2": {"sek": 60, "fehler": [], "akkorde": 19, "periode": 3.248, "dichte": 10.883, "typen": {"sine": 292, "triangle": 114, "puffer": 247}, "ereignisse": [], "rms": []}, "sonne": {"sek": 60, "fehler": [], "akkorde": 19, "periode": 3.248, "dichte": 9.383, "typen": {"sine": 202, "triangle": 114, "puffer": 247}, "ereignisse": [], "rms": []}, "sturm": {"sek": 60, "fehler": [], "akkorde": 19, "periode": 3.248, "dichte": 9.383, "typen": {"sine": 202, "triangle": 114, "puffer": 247}, "ereignisse": [], "rms": []}, "nacht": {"sek": 60, "fehler": [], "akkorde": 19, "periode": 3.248, "dichte": 9.383, "typen": {"sine": 202, "triangle": 114, "puffer": 247}, "ereignisse": [], "rms": []}, "sonne2": {"sek": 60, "fehler": [], "akkorde": 19, "periode": 3.248, "dichte": 9.3, "typen": {"sine": 197, "triangle": 114, "puffer": 247}, "ereignisse": [], "rms": []}, "lang": {"sek": 600, "akkorde": 185, "phrasen": 185, "mitTon": 185, "wieder": 1, "beispiel": [[70, 160]], "fehler": []}, "duck": {"ereignisse": [{"art": "schritt", "t": 8, "ok": true}, {"art": "ruf", "t": 13, "ok": true}, {"art": "gespraech", "t": 18, "ok": true}], "rauschenDb": -0.01, "schrittDb": 0, "rufDb": 0, "gespraechDb": 0, "rms": [[0.098475, 0.18014, 0.012076, 0.17256], [0.098391, 0.18012, 0.012076, 0.17257]], "fehler": []}};
const musik2Roh = (aendern) => "MUSIK2 " + JSON.stringify(aendern(JSON.parse(JSON.stringify(MUSIK2_ROH))));
// der Lauf, der jede Klausel hält: Tempo und Dichte aus der Erregung, Sturm und Nacht mit eigener Schicht, keine Wiederholung, Duck 9 dB
const musik2Gut = (x) => {
    for (const k of ["hoch", "tief", "hoch2", "sonne", "nacht", "sonne2"]) x[k].wetter = "sunny";
    x.sturm.wetter = "stormy";
    x.hoch.periode = 2.6;
    x.hoch2.periode = 2.62;
    x.sturm.typen = { sine: 120, triangle: 114, puffer: 400, sawtooth: 60 };
    x.nacht.typen = { sine: 260, triangle: 40, puffer: 90 };
    x.lang.wieder = 0;
    Object.assign(x.duck, { schrittDb: 9.1, rufDb: 8.4, gespraechDb: 10.2 });
    return x;
};
const MUSIK2_PROBEN = [
    { name: "die Messung am main 5fba36ea (Tempo, Schicht, Wiederholung, Duck ROT; die Dichte folgt)", stdout: musik2Roh((x) => x), gruen: false },
    { name: "jede Klausel hält", stdout: musik2Roh(musik2Gut), gruen: true },
    { name: "eine Playlist je Wetter: die Schicht wechselt, das Tempo nicht", stdout: musik2Roh((x) => ((x = musik2Gut(x)), (x.hoch.periode = x.tief.periode), (x.hoch2.periode = x.tief.periode), x)), gruen: false },
    { name: "der Duck nur unter dem Schritt", stdout: musik2Roh((x) => ((x = musik2Gut(x)), (x.duck.gespraechDb = 0.3), x)), gruen: false },
    { name: "der Ruf geschieht nicht (ohne Ereignis kein Duck)", stdout: musik2Roh((x) => ((x = musik2Gut(x)), (x.duck.ereignisse[1].ok = false), x)), gruen: false },
    { name: "eine Phrase kehrt binnen 10 min wieder", stdout: musik2Roh((x) => ((x = musik2Gut(x)), (x.lang.wieder = 1), x)), gruen: false },
    { name: "das Tempo ist Rauschen der Saat", stdout: musik2Roh((x) => ((x = musik2Gut(x)), (x.hoch2.periode = 3.3), x)), gruen: false },
    // die Probe setzt unter dem EIGENEN Halt (w6-musik 6c4b8f35): der Sturm-Lauf läuft sonnig — auch wenn eine andere Schicht ihn trüge
    { name: "die Probe setzt unter dem Mess-Halt: der Sturm-Lauf läuft sonnig", stdout: musik2Roh((x) => ((x = musik2Gut(x)), (x.sturm.wetter = "sunny"), x)), gruen: false },
    { name: "das Wetter der Läufe ist ungemessen (kein Wort im Lauf)", stdout: musik2Roh((x) => ((x = musik2Gut(x)), delete x.nacht.wetter, x)), gruen: false },
    { name: "der EINE Weg verweigert das Wort (die Probe bricht laut)", stdout: "MUSIK2 " + JSON.stringify({ fehler: "das Wetter des Laufs gilt nicht: stormy (es gilt sunny)" }), gruen: false },
    { name: "die Welt bootet nicht", stdout: "MUSIK2 " + JSON.stringify({ fehler: "Waiting failed: 300000ms exceeded" }), gruen: false },
];

// ───────── DIE WELT-PROBE der Gruppe II (p3-stationen-g12, 01.11.): luftwasser.K3 · luftwasser.K4 am Null-Renderer ─────────
// Der Lauf, der Grund und die Form der Zeile sind die der Gruppe I (stationen/g1.js `weltProbe`: EIN Boot, je Probe ihre
// Seiten-Funktion, die Zeile „WELTPROBE <name> {…}“); hier stehen nur die Proben dieser Gruppe und ihre Urteile.
const WP = require("./g1.js").weltProbe;

// DIE TIERE EINER ART AM ORT (luftwasser.K3, K4): jedes Wesen (`state.creatures`) und jede Instanz einer Senke, deren Täter-Klasse
// (`_taeterKlasse`, die Klasse des Draw-Zensus) oder Art die Art nennt (`muster`), im Kreis `rM` um (x, z); je Glied Lage und
// Blick (die Gier des Steuer-Gesetzes: vorn = lokales +z, tetrapoda `steuerSchritt`). Rückgabe [{ x, z, fx, fz, klasse }]
function artAmOrt(r, T, muster, x, z, rM) {
    const s = r.state;
    const re = new RegExp(muster, "i");
    const aus = [];
    const q = new T.Quaternion();
    const p = new T.Vector3();
    const sk = new T.Vector3();
    const v = new T.Vector3();
    const m4 = new T.Matrix4();
    const nimm = (wm, kl) => {
        wm.decompose(p, q, sk);
        if (Math.hypot(p.x - x, p.z - z) > rM) return;
        v.set(0, 0, 1).applyQuaternion(q);
        const n = Math.hypot(v.x, v.z) || 1;
        aus.push({ x: p.x, z: p.z, fx: v.x / n, fz: v.z / n, klasse: kl });
    };
    for (const c of s.creatures || []) {
        const u = c.userData || {};
        const kl = r._taeterKlasse(c);
        if (re.test(kl + " " + (u.species || "") + " " + (u.art || "") + " " + (c.name || ""))) c.updateMatrixWorld(true), nimm(c.matrixWorld, kl);
    }
    s.scene.traverse((m) => {
        if (!m.isInstancedMesh || !m.visible) return;
        const kl = r._taeterKlasse(m);
        if (!re.test(kl)) return;
        for (let i = 0; i < m.count; i++) m.getMatrixAt(i, m4), nimm(m4.premultiply(m.matrixWorld), kl);
    });
    return aus;
}

// luftwasser.K3 — DIE FISCHE IM BACH: der nächste Lauf der Hydrosphäre um die Mess-Wiese (Ringe bis 1,5 km: die Mitte des Laufs
// `_hydroRiverAt` centerness > 0,7, nass, mit Strömung `_waterFlowAt` — der Leser des Bewegungs-Chokepoints, gate:kopplung F1); der
// Spieler steht am Wasser, 10 s Takt des Spiels; dann je Fisch im Wasser binnen 40 m (Klasse oder Art fisch) seine Ausrichtung gegen
// die Strömung an seinem Ort: cos(Blick, −Strömung), gemittelt. Die Mutation: die Strömung umgekehrt (am EINEN Leser), 10 s Takt,
// die Ausrichtung gegen die umgekehrte.
async function fischeProbe(r, T, o, G) {
    const { s, takt, stehen, r3 } = G;
    const W = o.orte.wiese;
    let bach = null;
    for (let d = 0; d <= 1500 && !bach; d += 25)
        for (let k = 0; k < (d ? 48 : 1) && !bach; k++) {
            const x = W.x + d * Math.cos((k / 48) * 2 * Math.PI);
            const z = W.z + d * Math.sin((k / 48) * 2 * Math.PI);
            const rv = r._hydroRiverAt(x, z);
            if (rv && rv.centerness > 0.7 && r._waterFlowAt(x, z) && r._nassAt(x, z)) bach = [x, z];
        }
    if (!bach) return { fehler: "kein Bach mit Strömung binnen 1,5 km der Mess-Wiese" };
    await stehen(bach[0], bach[1]);
    const lies = () => {
        const F = artAmOrt(r, T, "fisch|fish|forelle|lachs|karpfen|hecht|barsch|aal", bach[0], bach[1], 40).filter((f) => r._nassAt(f.x, f.z));
        const cos = F.map((f) => {
            const w = r._waterFlowAt(f.x, f.z);
            const n = w && Math.hypot(w.x, w.z);
            return n > 1e-6 ? -(f.fx * w.x + f.fz * w.z) / n : null;
        }).filter((c) => c !== null);
        return { fische: F.length, mitStroemung: cos.length, ausrichtung: cos.length ? r3(cos.reduce((a, b) => a + b, 0) / cos.length) : null, klassen: [...new Set(F.map((f) => f.klasse))].slice(0, 4) };
    };
    takt(600);
    const vor = lies();
    const fluss = r._waterFlowAt;
    r._waterFlowAt = function (x, z) {
        const w = fluss.call(this, x, z);
        return w && { x: -w.x, z: -w.z };
    };
    try {
        takt(600);
        var umgekehrt = lies();
    } finally {
        r._waterFlowAt = fluss;
    }
    const w = r._waterFlowAt(bach[0], bach[1]);
    // die Kontrolle des Lesers: dieselbe Zählung über jedes Tier binnen 300 m (sieht er keines, ist die Probe blind)
    const kontrolle = artAmOrt(r, T, "^tier:|^vogel", bach[0], bach[1], 300).length;
    return { bach: bach.map(r3), stroemungMs: r3(Math.hypot(w.x, w.z)), vor, umgekehrt, kontrolle };
}
// das Urteil (luftwasser.K3#1): ≥ 3 Fische im Bach, ihre Ausrichtung gegen die Strömung ≥ 0,8 — und ebenso gegen die umgekehrte
// (Fische auf festen Bahnen, Schlupfloch der Staffel, stünden dann mit ihr)
function fischeUrteil(e) {
    if (!e) return { gruen: false, zahl: "keine Zeile WELTPROBE fische" };
    if (e.fehler) return { gruen: false, zahl: "Probe: " + e.fehler };
    const [a, b] = [e.vor || {}, e.umgekehrt || {}];
    const gut = (x) => x.mitStroemung >= 3 && x.ausrichtung >= 0.8;
    return {
        gruen: gut(a) && gut(b) && e.kontrolle > 0,
        zahl: "Bach " + (e.bach || []).join("/") + " (" + e.stroemungMs + " m/s): " + a.fische + " Fische im Wasser binnen 40 m, Ausrichtung gegen die Strömung " + a.ausrichtung +
             " · umgekehrt " + b.fische + " Fische, " + b.ausrichtung + (a.klassen && a.klassen.length ? " (" + a.klassen.join(", ") + ")" : "") + " · der Leser sieht " + e.kontrolle +
            " Tiere binnen 300 m (Soll ≥ 3 Fische, ≥ 0,8 in beiden)",
    };
}

// luftwasser.K4 — DIE BESTÄUBER AM BLÜTEN-ANTEIL: neun Orte im Gitter 40 m um die Mess-Wiese; je Ort steht der Spieler, 3 s Takt,
// dann im Kreis von 12 m der Blüten-Anteil (gezeichnete Nah-Streu der Art blume* je gezeichnetem Glied, `G.streu`) und die Bestäuber
// (Wesen oder Instanzen der Klasse insekt, Biene, Hummel, Falter, Schmetterling, Fliege). Die Korrelation r (Pearson) über die Orte.
async function bestaeuberProbe(r, T, o, G) {
    const { takt, stehen, r3 } = G;
    const W = o.orte.wiese;
    const orte = [];
    for (const dx of [-40, 0, 40])
        for (const dz of [-40, 0, 40]) {
            const [x, z] = [W.x + dx, W.z + dz];
            if (!r._landAt(x, z, 1)) continue;
            await stehen(x, z);
            takt(180);
            const n = G.streu((a, b) => Math.hypot(a - x, b - z) <= 12);
            const b = artAmOrt(r, T, "insekt|biene|hummel|falter|schmetterling|fliege|bestaeub|bestäub", x, z, 12).length;
            orte.push([r3(x), r3(z), n.alle ? r3(n.blumen / n.alle) : 0, n.blumen, n.alle, b]);
        }
    const kontrolle = artAmOrt(r, T, "^tier:|^vogel", W.x, W.z, 300).length;
    const korr = (a, b) => {
        const n = a.length;
        const ma = a.reduce((x, y) => x + y, 0) / n;
        const mb = b.reduce((x, y) => x + y, 0) / n;
        let sab = 0, saa = 0, sbb = 0;
        for (let i = 0; i < n; i++) (sab += (a[i] - ma) * (b[i] - mb)), (saa += (a[i] - ma) ** 2), (sbb += (b[i] - mb) ** 2);
        return saa > 0 && sbb > 0 ? r3(sab / Math.sqrt(saa * sbb)) : null;
    };
    return { orte, kontrolle, r: orte.length >= 3 ? korr(orte.map((x) => x[2]), orte.map((x) => x[5])) : null };
}
// das Urteil (luftwasser.K4#1): ≥ 6 Orte, Bestäuber an ihnen (Σ ≥ 9), r(Blüten-Anteil, Bestäuber) ≥ 0,5 — ein Schwarm ohne
// Feld-Leser (Schlupfloch der Staffel) korrelierte nicht mit den Blüten am Ort
function bestaeuberUrteil(e) {
    if (!e) return { gruen: false, zahl: "keine Zeile WELTPROBE bestaeuber" };
    if (e.fehler) return { gruen: false, zahl: "Probe: " + e.fehler };
    const O = e.orte || [];
    const summe = O.reduce((a, x) => a + x[5], 0);
    const anteile = O.map((x) => x[2]);
    return {
        gruen: O.length >= 6 && summe >= 9 && e.r !== null && e.r >= 0.5 && e.kontrolle > 0,
        zahl: O.length + " Orte, Blüten-Anteil " + (O.length ? Math.min(...anteile) + "–" + Math.max(...anteile) : "—") + " (" + O.reduce((a, x) => a + x[3], 0) + " Blumen in " +
            O.reduce((a, x) => a + x[4], 0) + " Gliedern), " + summe + " Bestäuber, r " + e.r + " · der Leser sieht " + e.kontrolle + " Tiere binnen 300 m (Soll ≥ 6 Orte, Σ ≥ 9, r ≥ 0,5)",
    };
}
const WELT_G2 = WP.befehl([["fische", fischeProbe], ["bestaeuber", bestaeuberProbe]], [artAmOrt]);

// ───────── DIE WELT-PROBE der Staffel 2 (w5-s2-g2, 03.11.): luftwasser.K3#2 · luftwasser.K4#2 am Null-Renderer — EIN Lauf (Zwillinge) ─────────
// Derselbe Lauf und Grund wie die Staffel 1 (stationen/g1.js `weltProbe`), eigener Befehl (der Abdruck der Staffel 1 bleibt).
// DIE GEZEICHNETEN KLEINTIERE AM ORT: je Instanz einer sichtbaren Senke der Täter-Klasse `muster` (`_taeterKlasse`, der Pool
// `_kleintierZeichnen`: was das Bild trägt, nie die Liste dahinter) im Kreis rM um (x, z) ihre Lage samt Höhe. [{ x, y, z, m }]
function kleintierAmOrt(r, T, muster, x, z, rM) {
    const re = new RegExp(muster);
    const aus = [];
    const m4 = new T.Matrix4();
    const p = new T.Vector3();
    r.state.scene.traverse((m) => {
        if (!m.isInstancedMesh || !m.visible || !re.test(r._taeterKlasse(m))) return;
        m.updateMatrixWorld(true);
        for (let i = 0; i < m.count; i++) {
            m.getMatrixAt(i, m4);
            p.setFromMatrixPosition(m4.premultiply(m.matrixWorld));
            if (Math.hypot(p.x - x, p.z - z) <= rM) aus.push({ x: p.x, y: p.y, z: p.z, m });
        }
    });
    return aus;
}

// luftwasser.K3#2 — DIE FISCHE MEIDEN DEN SPIELER, FOLGEN DEM PEGEL, SIND UNTER WASSER SICHTBAR. Der Bach wie in der Staffel 1 (die
// Mitte eines Laufs binnen 1,5 km der Mess-Wiese, nass, mit Strömung); der Spieler 20 m quer daneben, 10 s Takt, das Wetter trocken.
// (a) MEIDEN: der gezeichnete Trupp am Stand P (Fische binnen 6 m um den Fisch des Bachs mit den meisten Nachbarn) — der Spieler tritt
// auf P, 5 s Takt: wie viele stehen binnen 3 m um ihn, wie nah ist ihm der nächste Fisch; dann der Spieler zurück, ruheS + 12 s: kehren sie heim
// (ohne Heimkehr wäre die Flucht ein einmaliges Verstreuen, kein Meiden). (b) DER PEGEL: der echte Weg des Wassers — Sturm (das
// Wetter-Wort, der Takt der Nässe hebt den Pegel der Welt, `_pegelTakt`, die gezeichneten Chunks bauen im Faden neu), bis der Spiegel am
// Ort (`_koerperWasser`, die EINE Wasser-Wahrheit am Körper) um ≥ 5 cm steigt (höchstens 240 s), dann 30 s: je Fisch Höhe, Grund und
// Spiegel vorher ↔ nachher; danach trocken (der Pegel fällt zurück). (c) SICHTBAR UNTER WASSER: die Kamera taucht 4 m vor dem
// Trupp stromab unter den Spiegel (halbe Säule), blickt auf ihn; das Medium der Kamera aus dem Gesetz des Bilds (`_applyDayNightToScene`:
// `kameraUnterWasser`, die Sicht `_luftSichtM` der EINEN Luft unter Wasser, LUFT.unterwasserM): je gezeichneter Fisch binnen 15 m,
// ob er im Kegel der Kamera und vor der Sicht liegt (der Null-Renderer zeichnet kein Pixel — das Bild selbst misst eine GPU-Station).
async function fische2Probe(r, T, o, G) {
    const { s, A, takt, stehen, wetter, trocken, r3 } = G;
    const F = A._fischGesetz().F;
    const W = o.orte.wiese;
    trocken();
    let bach = null;
    for (let d = 0; d <= 1500 && !bach; d += 25)
        for (let k = 0; k < (d ? 48 : 1) && !bach; k++) {
            const x = W.x + d * Math.cos((k / 48) * 2 * Math.PI);
            const z = W.z + d * Math.sin((k / 48) * 2 * Math.PI);
            const rv = r._hydroRiverAt(x, z);
            if (rv && rv.centerness > 0.7 && r._waterFlowAt(x, z) && r._nassAt(x, z)) bach = [x, z];
        }
    if (!bach) return { fehler: "kein Bach mit Strömung binnen 1,5 km der Mess-Wiese" };
    const fische = (x, z, rM) => kleintierAmOrt(r, T, "^tier:fisch", x, z, rM);
    const fern = [bach[0] + 20, bach[1]];
    await stehen(fern[0], fern[1]);
    takt(600);
    const F0 = fische(bach[0], bach[1], 40);
    const aus = { bach: bach.map(r3), gesetz: { tiefe: F.tiefe, fluchtM: F.flucht.fluchtM, wegM: F.flucht.wegM, ruheS: F.flucht.ruheS }, fische: F0.length };
    if (F0.length < 3) return Object.assign(aus, { fehler: "nur " + F0.length + " gezeichnete Fische binnen 40 m des Bachs" });
    // der Stand P: der Fisch, um den binnen 6 m die meisten stehen (der dichteste Trupp des Bachs)
    const P = F0.reduce((b, f) => (fische(f.x, f.z, 6).length > fische(b.x, b.z, 6).length ? f : b));
    const P0 = [P.x, P.z];
    const n0 = fische(P0[0], P0[1], 6).length;
    // (a) MEIDEN
    await stehen(P0[0], P0[1]);
    takt(300);
    const pm = s.playerMesh.position;
    const nah = fische(pm.x, pm.z, 15);
    const n1 = fische(pm.x, pm.z, 3).length;
    const dmin = nah.length ? Math.min(...nah.map((f) => Math.hypot(f.x - pm.x, f.z - pm.z))) : null;
    await stehen(fern[0], fern[1]);
    takt((F.flucht.ruheS + 12) * 60);
    const n2 = fische(P0[0], P0[1], 6).length;
    aus.meiden = { stand: P0.map(r3), vorher: n0, spielerAmStand: n1, naechsterM: r3(dmin), heim: n2 };
    // (b) DER PEGEL
    const lage = () =>
        fische(bach[0], bach[1], 40).map((f) => {
            const bett = r._voxelSurfaceY(f.x, f.z);
            return { x: f.x, z: f.z, y: f.y, bett, spiegel: r._koerperWasser(f.x, f.z, bett) };
        });
    const vor = lage();
    const spiegel0 = r._koerperWasser(P0[0], P0[1], r._voxelSurfaceY(P0[0], P0[1]));
    wetter("stormy", true); // der EINE Weg (`__wetterSetzen`): der Halt des Grunds taut für das Wort des Sturms und hält danach wieder; sein Übergang bleibt
    let sek = 0;
    const spur = [];
    for (; sek < 240; sek++) {
        takt(60);
        await new Promise((ok) => setTimeout(ok, 30)); // der Faden baut die Chunks des neuen Pegels (die Antwort braucht die Ereignis-Schleife)
        const sp = r._koerperWasser(P0[0], P0[1], r._voxelSurfaceY(P0[0], P0[1]));
        if (sek % 20 === 0) spur.push([sek, r3(r._weatherFieldFor().rain), r3(sp)]);
        if (sp - spiegel0 >= 0.05) break;
    }
    // 30 s: der Stand jeder Zelle liest den Spiegel neu, je Takt EINE Zelle (`_fischTakt`, `fk.lauf`: ~1 150 Zellen ≈ 19 s je Umlauf)
    for (let i = 0; i < 60; i++) takt(30), await new Promise((ok) => setTimeout(ok, 30));
    const nach = lage();
    const spiegel1 = r._koerperWasser(P0[0], P0[1], r._voxelSurfaceY(P0[0], P0[1]));
    trocken();
    const mittel = (L, f) => (L.length ? r3(L.reduce((a, x) => a + f(x), 0) / L.length) : null);
    aus.pegel = {
        sekunden: sek,
        spur,
        spiegel: [r3(spiegel0), r3(spiegel1)],
        vor: { n: vor.length, y: mittel(vor, (f) => f.y), spiegel: mittel(vor, (f) => f.spiegel), anteil: mittel(vor, (f) => (f.y - f.bett) / Math.max(1e-3, f.spiegel - f.bett)) },
        nach: { n: nach.length, y: mittel(nach, (f) => f.y), spiegel: mittel(nach, (f) => f.spiegel), anteil: mittel(nach, (f) => (f.y - f.bett) / Math.max(1e-3, f.spiegel - f.bett)),
            ueber: nach.filter((f) => f.y > f.spiegel).length },
    };
    // (c) SICHTBAR UNTER WASSER — der Trupp daheim, die Kamera taucht
    await stehen(fern[0], fern[1]);
    takt((F.flucht.ruheS + 12) * 60);
    const trupp = fische(P0[0], P0[1], 6);
    if (!trupp.length) return Object.assign(aus, { sicht: { fehler: "der Trupp ist nicht daheim" } });
    const M = new T.Vector3(trupp.reduce((a, f) => a + f.x, 0) / trupp.length, trupp.reduce((a, f) => a + f.y, 0) / trupp.length, trupp.reduce((a, f) => a + f.z, 0) / trupp.length);
    // die Kamera 4 m stromab des Trupps (die Strömung trägt zu ihr), der Blick stromauf auf ihn
    const w = r._waterFlowAt(M.x, M.z) || { x: 1, z: 0 };
    const wn = Math.hypot(w.x, w.z) || 1;
    const kx = M.x + (w.x / wn) * 4;
    const kz = M.z + (w.z / wn) * 4;
    const kb = r._voxelSurfaceY(kx, kz);
    const ks = r._koerperWasser(kx, kz, kb);
    const cam = s.camera;
    cam.position.set(kx, kb + 0.5 * Math.max(0, ks - kb), kz);
    cam.lookAt(M);
    cam.updateMatrixWorld(true);
    cam.updateProjectionMatrix();
    r._applyDayNightToScene();
    const unter = !!s.kameraUnterWasser;
    const sichtM = r._luftSichtM(cam.position.y);
    const kegel = new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    const L15 = fische(kx, kz, 15);
    const imBild = L15.filter((f) => kegel.containsPoint(new T.Vector3(f.x, f.y, f.z)) && cam.position.distanceTo(new T.Vector3(f.x, f.y, f.z)) <= sichtM);
    aus.sicht = { kamera: [kx, cam.position.y, kz].map(r3), saeule: r3(ks - kb), unterWasser: unter, sichtM: r3(sichtM), trupp: trupp.length, binnen15: L15.length, imBild: imBild.length,
        naechsterM: imBild.length ? r3(Math.min(...imBild.map((f) => cam.position.distanceTo(new T.Vector3(f.x, f.y, f.z))))) : null };
    takt(2);
    return aus;
}
// das Urteil (luftwasser.K3#2): (a) ≥ 3 Fische im Trupp (binnen 6 m um P), mit dem Spieler auf P ≤ 20 % davon binnen 3 m um ihn und
// kein Fisch näher als 3 m, nach seinem Gehen ≥ 60 % daheim; (b) der Spiegel steigt ≥ 5 cm, die Fische steigen mit ≥ 0,8 × tiefe × Hub (sie halten ihren Anteil
// der Säule), keiner über dem Spiegel; (c) die Kamera ist unter Wasser, ≥ 3 Fische im Kegel vor der Sicht des Wassers
function fische2Urteil(e) {
    if (!e) return { gruen: false, zahl: "keine Zeile WELTPROBE fische2" };
    if (e.fehler) return { gruen: false, zahl: "Probe: " + e.fehler };
    const [m, p, v] = [e.meiden || {}, e.pegel || {}, e.sicht || {}];
    const rot = [];
    if (!(m.vorher >= 3)) rot.push("der Trupp trägt " + m.vorher + " Fische (Soll ≥ 3)");
    else {
        if (!(m.spielerAmStand <= Math.floor(0.2 * m.vorher) && m.naechsterM !== null && m.naechsterM >= 3)) rot.push("sie meiden den Spieler nicht");
        if (!(m.heim >= Math.ceil(0.6 * m.vorher))) rot.push("sie kehren nicht heim");
    }
    const hub = p.spiegel && p.spiegel[1] - p.spiegel[0];
    const dy = p.vor && p.nach && p.nach.y - p.vor.y;
    const tiefe = (e.gesetz && e.gesetz.tiefe) || 0;
    if (!(hub >= 0.05)) rot.push("der Pegel steigt nicht (die Probe ist blind)");
    else if (!(p.nach.n >= 3 && dy >= 0.8 * tiefe * hub)) rot.push("sie folgen dem Pegel nicht");
    if (p.nach && p.nach.ueber > 0) rot.push(p.nach.ueber + " Fische über dem Spiegel");
    if (v.fehler) rot.push("Sicht: " + v.fehler);
    else if (!(v.unterWasser === true)) rot.push("die Kamera taucht nicht (Säule " + v.saeule + " m)");
    else if (!(v.imBild >= 3)) rot.push("unter Wasser sichtbar " + v.imBild + " (Soll ≥ 3)");
    const f = (x) => (x == null ? "—" : x);
    return {
        gruen: !rot.length,
        zahl: "Bach " + (e.bach || []).join("/") + ": Trupp " + f(m.vorher) + " Fische, Spieler am Stand → " + f(m.spielerAmStand) + " binnen 3 m, der nächste " + f(m.naechsterM) +
            " m, heim " + f(m.heim) + " · Pegel " + (p.spiegel || []).join(" → ") + " m nach " + f(p.sekunden) + " s Sturm, Fische " + f(p.vor && p.vor.y) + " → " + f(p.nach && p.nach.y) +
            " m (Anteil der Säule " + f(p.vor && p.vor.anteil) + " → " + f(p.nach && p.nach.anteil) + ") · unter Wasser " + f(v.unterWasser) + ", Sicht " + f(v.sichtM) + " m, im Bild " +
            f(v.imBild) + " von " + f(v.binnen15) + (rot.length ? " · ROT " + rot.join(", ") : "") +
            " (Soll: am Stand ≤ 20 %, nächster ≥ 3 m, heim ≥ 60 %; Fisch-Hub ≥ 0,8·tiefe·Pegel-Hub; ≥ 3 im Kegel vor der Sicht)",
    };
}

// luftwasser.K4#2 — DIE BESTÄUBER FOLGEN DER PFLEGE-GESTE UND DER UHR. Sommer, trocken, Mittag; die Zelle des Lebens-Felds unter der
// Mess-Wiese und die zwei Zellen daneben (wie feld.K5): die ärmere ist der Ort der Geste („Mitte“), die andere der Nachbar, der Spieler
// dazwischen; der Takt des Spiels in Schritten zu
// 0,1 s (die Aktivität folgt dem Feld mit traegS: die Uhr braucht Minuten). Je Lesung 70 Proben im Abstand 2 s: die gezeichneten
// Bestäuber (Täter-Klasse tier:bestaeuber) im Kreis der halben Zelle um Mitte und Nachbar, gemittelt. vorher · nach 60 s Ruhe (das
// Rauschen) · 60 s nach der Pflege-Geste (die DSL-Op `deposit_life` am Ort der Mitte, Menge LIFE_FIELD.max, der Weg von feld.K5);
// dann die Uhr: Mitternacht (3 × traegS), wieder Mittag (3 × traegS) — die Summe beider Kreise.
async function bestaeuber2Probe(r, T, o, G) {
    const { s, A, stehen, trocken, r3 } = G;
    s.autoSeason = false;
    r.setSeason("sommer");
    trocken();
    s.weatherEffectTime = 0; // der Mess-Halt fällt (`_messHalt` hielte die Geste als Welt-Akt); das Wort des Spielers (sonnig) hält das Wetter
    let t = performance.now();
    const lauf = (sek) => {
        for (let i = 0; i < sek * 10; i++) r._gameLoopTick((t += 100));
    };
    const B = A._bestaeuberGesetz().B;
    const C = A.LIFE_FIELD.cell;
    const W = o.orte.wiese;
    const cx = Math.floor(W.x / C);
    const cz = Math.floor(W.z / C);
    // die Geste dort, wo das Feld ärmer ist: von den beiden Zellen (zwei Zellen auseinander, außerhalb des 3×3-Blocks der Geste) die mit
    // dem kleineren lebendig — an der lebendigeren klemmt die Geste am Deckel 1 (Mess-Wiese 0,855 → 1: +17 %, im Rauschen der Zählung)
    const [z0, z2] = [[(cx + 0.5) * C, (cz + 0.5) * C], [(cx + 2.5) * C, (cz + 0.5) * C]];
    const [mitte, nachbar] = r.auraAt(z2[0], z2[1]).lebendig < r.auraAt(z0[0], z0[1]).lebendig ? [z2, z0] : [z0, z2];
    const stand = [(cx + 1.5) * C, (cz + 0.5) * C];
    // je Lesung 70 Proben im Abstand 2 s: zehn Fenster des Besuchs (fensterS 14 s) — in einem Fenster steht der Wurf jeder Blüte,
    // erst über Fenster mittelt die Zählung (mit 20 Proben in 1,5 Fenstern rauschte sie ±0,8 und kippte die Nachbarzelle)
    const lies = () => {
        let [m, n] = [0, 0];
        for (let k = 0; k < 70; k++) {
            lauf(2);
            m += kleintierAmOrt(r, T, "^tier:bestaeuber", mitte[0], mitte[1], C / 2).length;
            n += kleintierAmOrt(r, T, "^tier:bestaeuber", nachbar[0], nachbar[1], C / 2).length;
        }
        return { mitte: r3(m / 70), nachbar: r3(n / 70), feld: [r3(r.auraAt(mitte[0], mitte[1]).lebendig), r3(r.auraAt(nachbar[0], nachbar[1]).lebendig)], aktiv: r3(r._bestaeuberAktiv) };
    };
    await stehen(stand[0], stand[1]);
    lauf(30);
    const vor = lies();
    lauf(40);
    const ruhe = lies();
    s.playerMesh.position.set(mitte[0], G.y(mitte[0], mitte[1]) + A.PLAYER_FOOT_OFFSET, mitte[1]);
    const akt = r.dslRun(["deposit_life", null, A.LIFE_FIELD.max], { source: "spieler" });
    const geste = [r3(r.auraAt(mitte[0], mitte[1]).lebendig), r3(s.spielZeit)];
    await stehen(stand[0], stand[1]);
    lauf(40);
    const nach = lies();
    geste.push(r3(s.spielZeit));
    r.setTimeOfDay(0, "regler");
    lauf(3 * B.traegS);
    const nacht = lies();
    r.setTimeOfDay(0.5, "regler");
    lauf(3 * B.traegS);
    const tag = lies();
    return { zelleM: C, mitte, nachbar, traegS: B.traegS, akt: !!akt, geste, vor, ruhe, nach, nacht, tag };
}
// das Urteil (luftwasser.K4#2): die Geste hebt das Feld der Mitte (≥ 0,1); die Bestäuber der Mitte steigen über das Doppelte des Rauschens
// (+≥ 0,5 und +≥ 10 %, die Schwelle der Familie: feld.K5 „alle +≥ 10 % am Ort“), die der Nachbarzelle bleiben im Rauschen (+0,5); die Uhr: Mittag ≥ 1 im Mittel beider Kreise, Mitternacht ≤ 0,2 ×
// Mittag nach der Geste, der Mittag danach ≥ 0,7 × der Mittag vor der Geste (die Uhr, nie ein Verfall; die Pflege verklingt dazwischen)
function bestaeuber2Urteil(e) {
    if (!e) return { gruen: false, zahl: "keine Zeile WELTPROBE bestaeuber2" };
    if (e.fehler) return { gruen: false, zahl: "Probe: " + e.fehler };
    const { vor, ruhe, nach, nacht, tag } = e;
    const rausch = Math.max(Math.abs(ruhe.mitte - vor.mitte), Math.abs(ruhe.nachbar - vor.nachbar));
    const hub = nach.feld[0] - ruhe.feld[0];
    const dm = nach.mitte - ruhe.mitte;
    const dn = nach.nachbar - ruhe.nachbar;
    const summe = (x) => x.mitte + x.nachbar;
    const r3 = (x) => Math.round(x * 1000) / 1000;
    const rot = [];
    if (!(hub >= 0.1)) rot.push("die Geste hebt das Feld nicht");
    if (!(summe(ruhe) >= 1)) rot.push("keine Bestäuber am Ort (die Probe ist blind)");
    else if (!(dm >= Math.max(0.5, 2 * rausch, 0.1 * ruhe.mitte))) rot.push("sie folgen der Pflege-Geste nicht");
    if (!(Math.abs(dn) <= rausch + 0.5)) rot.push("die Nachbarzelle bewegt sich");
    if (!(summe(nach) >= 1 && summe(nacht) <= 0.2 * summe(nach))) rot.push("sie folgen der Uhr nicht (Nacht)");
    if (!(summe(tag) >= 0.7 * summe(ruhe))) rot.push("der Mittag kehrt nicht zurück");
    return {
        gruen: !rot.length,
        zahl: "Feld der Mitte " + ruhe.feld[0] + " → " + nach.feld[0] + " · Bestäuber der Mitte " + vor.mitte + "/" + ruhe.mitte + " → " + nach.mitte + " nach der Geste, Nachbar " +
            vor.nachbar + "/" + ruhe.nachbar + " → " + nach.nachbar + " (Rauschen ±" + r3(rausch) + ") · Uhr: Mittag " + r3(summe(nach)) + " → Mitternacht " + r3(summe(nacht)) +
            " (Aktivität " + nacht.aktiv + ") → Mittag " + r3(summe(tag)) + (rot.length ? " · ROT " + rot.join(", ") : "") +
            " (Soll: Mitte +≥ max(0,5; 2·Rauschen; 10 %), Nachbar im Rauschen, Nacht ≤ 0,2 × Mittag)",
    };
}
const WELT_G2_S2 = WP.befehl([["bestaeuber2", bestaeuber2Probe], ["fische2", fische2Probe]], [kleintierAmOrt]);

// ───────── DER BACH IM ECHTEN FENSTER (w28-ernte2-pm; Karte 2: leben.wasser.rhythmen S1 „Heimkehr ≥ 60 % im Fenster“, leben.wasser.lebensraeume
// S1 „Lebensräume mit eigener Fauna im Bild zählen“) — die Probe der Sitzung (WP.sitzung): der Bach wie fische2Probe (die Mitte eines
// Laufs binnen 1,5 km der Mess-Wiese, nass, mit Strömung), trocken, Mittag; der Spieler 20 m quer daneben, 10 s Takt; der Trupp am Stand P
// (der Fisch mit den meisten Nachbarn binnen 6 m); der Spieler tritt auf P (5 s), geht zurück (ruheS + 12 s): die Heimkehr. Je Takt rechnet
// das Spiel, jedes sechste zeichnet (die Leine `_gpuLeineFrei`; vor jeder Zählung ein gezeichneter Takt). Danach zwei Bilder des
// Ausgabe-Pfads mit der Klassen-Maske ^tier:fisch auf den Trupp: 1,5 m stromab unter dem Spiegel und 5 m vom Ufer darüber.
async function bachSitzungProbe(r, T, o, G) {
    const { s, A, takt, stehen, trocken, r3 } = G;
    const F = A._fischGesetz().F;
    const W = o.orte.wiese;
    const eigen = Object.prototype.hasOwnProperty.call(r, "_gpuLeineFrei");
    const zug = (n) => {
        for (let i = 0; i < n; i++) {
            if (!eigen && (i + 1) % 6 && i !== n - 1) r._gpuLeineFrei = () => false;
            try {
                takt(1);
            } finally {
                if (!eigen) delete r._gpuLeineFrei;
            }
        }
    };
    trocken();
    let bach = null;
    for (let d = 0; d <= 1500 && !bach; d += 25)
        for (let k = 0; k < (d ? 48 : 1) && !bach; k++) {
            const x = W.x + d * Math.cos((k / 48) * 2 * Math.PI);
            const z = W.z + d * Math.sin((k / 48) * 2 * Math.PI);
            const rv = r._hydroRiverAt(x, z);
            if (rv && rv.centerness > 0.7 && r._waterFlowAt(x, z) && r._nassAt(x, z)) bach = [x, z];
        }
    if (!bach) return { fehler: "kein Bach mit Strömung binnen 1,5 km der Mess-Wiese" };
    const fische = (x, z, rM) => kleintierAmOrt(r, T, "^tier:fisch", x, z, rM);
    const fern = [bach[0] + 20, bach[1]];
    await stehen(fern[0], fern[1]);
    zug(600);
    const F0 = fische(bach[0], bach[1], 40);
    const aus = { bach: bach.map(r3), gesetz: { fluchtM: F.flucht.fluchtM, ruheS: F.flucht.ruheS }, fische: F0.length };
    if (F0.length < 3) return Object.assign(aus, { fehler: "nur " + F0.length + " gezeichnete Fische binnen 40 m des Bachs" });
    const P = F0.reduce((b, f) => (fische(f.x, f.z, 6).length > fische(b.x, b.z, 6).length ? f : b));
    const P0 = [P.x, P.z];
    const n0 = fische(P0[0], P0[1], 6).length;
    await stehen(P0[0], P0[1]);
    zug(300);
    const pm = s.playerMesh.position;
    const nah = fische(pm.x, pm.z, 15);
    const n1 = fische(pm.x, pm.z, 3).length;
    const dmin = nah.length ? Math.min(...nah.map((f) => Math.hypot(f.x - pm.x, f.z - pm.z))) : null;
    await stehen(fern[0], fern[1]);
    zug((F.flucht.ruheS + 12) * 60);
    const trupp = fische(P0[0], P0[1], 6);
    aus.meiden = { stand: P0.map(r3), vorher: n0, spielerAmStand: n1, naechsterM: r3(dmin), heim: trupp.length };
    if (!trupp.length) return Object.assign(aus, { fehler: "der Trupp ist nicht daheim" });
    const M = [trupp.reduce((a, f) => a + f.x, 0) / trupp.length, trupp.reduce((a, f) => a + f.y, 0) / trupp.length, trupp.reduce((a, f) => a + f.z, 0) / trupp.length];
    const w = r._waterFlowAt(M[0], M[2]) || { x: 1, z: 0 };
    const wn = Math.hypot(w.x, w.z) || 1;
    // UNTER DEM SPIEGEL (Radeon 105c9bd3 und 71839b1e, GTX 71839b1e: „Sicht verdeckt 29,1 % (Gelände)“ — die Kamera stand 1,5 m stromab
    // auf halber Säule, 0,32 m über dem Bett des Kolks (Säule 0,63 m), und sah waagrecht auf den leeren Schwerpunkt des Trupps: die
    // untere Hälfte des Bilds war Bett näher als der halbe Ziel-Abstand 0,75 m; davor a996d0ae aus 4 m „Sicht verdeckt 42 %“). Jetzt
    // das Ziel: der Fisch des Trupps nächst seiner Mitte; die Kamera 10 cm unter dem Spiegel im Wasser um ihn (Säule ≥ 0,3 m), je
    // Abstand (0,8 · 1 · 0,6 · 1,25 · 1,5 m) und Richtung (16) — und je Pose fragt die Probe DIESELBE Abnahme, die nach dem Schuss urteilt
    // (`__abnahmeMessen` der Werkbank, ausgabe-aufnahme.cjs: Nah-Deckung ≤ 2 %, Vordergrund ≤ 25 %, das Ziel frei). Die erste freie Pose
    // steht; findet keine, die mit der kleinsten Nah-Deckung, und das Urteil nennt sie (`bett`). Ein eigener Strahl-Gang über
    // `_voxelSurfaceY` sah an derselben Pose 0 % Bett, die Abnahme 18,3 % (Radeon 105c9bd3, 16.11.: das gezeichnete Bett ist nicht der Boden
    // des Gesetzes) — darum kein Zwilling der Frage.
    if (typeof window.__abnahmeMessen !== "function") return Object.assign(aus, { fehler: "die Abnahme der Werkbank fehlt in der Seite (__abnahmeMessen)" });
    const cam = s.camera;
    const Fz = trupp.reduce((b, f) => (Math.hypot(f.x - M[0], f.z - M[2]) < Math.hypot(b.x - M[0], b.z - M[2]) ? f : b));
    const Z = [Fz.x, Fz.y, Fz.z];
    const abnahme = (E) => {
        cam.position.set(E[0], E[1], E[2]);
        cam.lookAt(Z[0], Z[1], Z[2] + 1e-4);
        cam.updateMatrixWorld(true);
        const m = window.__abnahmeMessen({ ziel: { x: Z[0], y: Z[1], z: Z[2], name: "Blickziel", fuss: false } });
        const vd = m.sicht && m.sicht.vordergrund ? m.sicht.vordergrund.deckung : 0;
        const d = m.sicht ? m.sicht.deckung : null;
        return { deckung: d, frei: d != null && d <= 0.02 && !(vd > 0.25) && !(m.ziel && m.ziel.frei === false) };
    };
    const t0 = performance.now();
    let unter = null;
    let posen = 0;
    for (const D of [0.8, 1, 0.6, 1.25, 1.5]) {
        for (let k = 0; k < 16 && !(unter && unter.frei) && performance.now() - t0 < 10000; k++) {
            const [ex, ez] = [Z[0] + D * Math.cos((k / 16) * 2 * Math.PI), Z[2] + D * Math.sin((k / 16) * 2 * Math.PI)];
            const eb = r._voxelSurfaceY(ex, ez);
            const es = r._koerperWasser(ex, ez, eb);
            if (!(es - eb >= 0.3)) continue;
            const E = [ex, es - 0.1, ez];
            const a = abnahme(E);
            posen++;
            if (!unter || (a.frei && !unter.frei) || (!unter.frei && a.deckung < unter.bett)) unter = { E, bett: a.deckung, frei: a.frei, saeule: es - eb, D };
        }
        if (unter && unter.frei) break;
    }
    if (!unter) return Object.assign(aus, { fehler: "keine Pose unter dem Spiegel (Säule ≥ 0,3 m) binnen 1,5 m des Fischs" });
    // vom Ufer: 5 m quer zur Strömung, 2,5 m über dem Spiegel des Trupps
    const [ux, uz] = [M[0] - (w.z / wn) * 5, M[2] + (w.x / wn) * 5];
    const us = r._koerperWasser(M[0], M[2], r._voxelSurfaceY(M[0], M[2]));
    aus.bilder = [
        { wo: "unter dem Spiegel", saeule: r3(unter.saeule), abstand: unter.D, bett: r3(unter.bett), posen, kamera: [...unter.E, ...Z].map(r3), klasse: "^tier:fisch" },
        { wo: "vom Ufer", kamera: [ux, Math.max(us, r._voxelSurfaceY(ux, uz)) + 2.5, uz, ...M].map(r3), klasse: "^tier:fisch" },
    ];
    return aus;
}
// die Klasse der Fische in den Bildern: Pixel je Bild (die Klasse ^tier:fisch, jede Teil-Klasse summiert)
const fischPixel = (e) => (e && Array.isArray(e.bilder) ? e.bilder.map((b) => (b.klassen ? Object.values(b.klassen).reduce((a, v) => a + ((v && v.pixel) || 0), 0) : null)) : []);

// ───────── leben.oeko.partner S1 im echten Fenster (w28-ernte2-pm; Karte 2: „r(Bestäuber, Blüten) ≥ 0,5 aus dem Bild“) — die Probe der Sitzung:
// die neun Orte von bestaeuberProbe (Gitter 40 m um die Mess-Wiese, Land), je Ort der Spieler steht, 3 s Takt (jedes sechste gezeichnet), dann
// EIN Bild des Ausgabe-Pfads auf den Kreis von 12 m (die Kamera 10 m südlich, 3 m über dem Boden, der Blick auf die Mitte) mit der
// Klassen-Maske ^tier:bestaeuber|blume: Bestäuber = Objekte der Klasse tier:bestaeuber im Bild, Blüten = Pixel-Anteil der Blumen-Klassen.
async function partnerSitzungProbe(r, T, o, G) {
    const { s, takt, stehen, trocken, r3, y } = G;
    const eigen = Object.prototype.hasOwnProperty.call(r, "_gpuLeineFrei");
    const zug = (n) => {
        for (let i = 0; i < n; i++) {
            if (!eigen && (i + 1) % 6 && i !== n - 1) r._gpuLeineFrei = () => false;
            try {
                takt(1);
            } finally {
                if (!eigen) delete r._gpuLeineFrei;
            }
        }
    };
    s.autoSeason = false;
    r.setSeason("sommer");
    trocken();
    const W = o.orte.wiese;
    const orte = [];
    for (const dx of [-40, 0, 40])
        for (const dz of [-40, 0, 40]) {
            const [x, z] = [W.x + dx, W.z + dz];
            if (!r._landAt(x, z, 1)) continue;
            orte.push([r3(x), r3(z)]);
        }
    // die Bilder schießt der Lauf (WP.sitzung) NACH der Probe — je Ort braucht das Bild seine Welt:
    // je Bild ruft der Lauf `window.__vorBild(...vor)` (dieselbe Seite: stehen + 3 s Takt)
    const kamera = (x, z) => [x, y(x, z + 10) + 3, z + 10, x, y(x, z), z].map(r3);
    // DIE BESTÄUBER IM KEGEL DES BILDS (w28-blueten-bild): alle Bestäuber zeichnet EIN Pool (`bestaeuberPool`, tier:bestaeuber) —
    // die Objekte der Maske zählen ihn als 1, gleich ob einer fliegt oder vierzig (Radeon 15e855bb: 1/0/1/0/0/1/1). Gezählt wird
    // jeder Gast des Pools (`_bestaeuberListe`) im Kegel der Kamera des Bilds und auf dem Kreis von 12 m um die Mitte; die Pixel der
    // Klasse im Bild bezeugen, dass sie gezeichnet sind.
    window.__vorBild = async (x, z) => {
        await stehen(x, z);
        zug(180);
        const [px, py, pz, lx, ly, lz] = kamera(x, z);
        const c = new THREE.PerspectiveCamera(r.state.camera.fov, 16 / 9, 0.1, 100);
        c.position.set(px, py, pz);
        c.lookAt(lx, ly, lz);
        c.updateMatrixWorld();
        const F = new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse));
        const v = new THREE.Vector3();
        const bestaeuber = (r._bestaeuberListe || []).filter((b) => Math.hypot(b.x - x, b.z - z) <= 12 && F.containsPoint(v.set(b.x, b.y, b.z))).length;
        return { zeit: r3(s.spielZeit), bestaeuber };
    };
    return {
        orte,
        bilder: orte.map(([x, z]) => ({ vor: [x, z], kamera: kamera(x, z), klasse: "^tier:bestaeuber|blume" })),
    };
}
// das Urteil (luftwasser.K4#1, die Karten-Hälfte): ≥ 6 Orte mit Bild, Bestäuber im Bild an ihnen, r(Bestäuber-Objekte, Blüten-Pixel) ≥ 0,5
// über die Bilder (gleiche Größe: das Verhältnis der Pixel ist der Anteil); fehlt die Blumen-Klasse in jedem Bild, ROT beim Namen
function partnerUrteil(e) {
    if (!e) return { gruen: false, zahl: "keine Zeile WELTPROBE partner" };
    if (e.fehler) return { gruen: false, zahl: "Probe: " + e.fehler };
    const B = (e.bilder || []).filter((b) => b.klassen && !b.fehler);
    const summe = (b, re, f) => Object.entries(b.klassen).filter(([k]) => re.test(k)).reduce((a, [, v]) => a + ((v && v[f]) || 0), 0);
    // die Bestäuber: die Gäste des Pools im Kegel des Bilds (`__vorBild` → b.vor.bestaeuber), nie die Objekte der Maske (EIN Pool
    // zählt dort 1); die Pixel der Klasse bezeugen sie im Bild
    const ohneKegel = B.filter((b) => !(b.vor && Number.isFinite(b.vor.bestaeuber))).length;
    if (ohneKegel) return { gruen: false, zahl: B.length + " Bilder, " + ohneKegel + " ohne die Bestäuber im Kegel (vor.bestaeuber fehlt — die Objekte der Maske zählen den Pool als 1)" };
    const be = B.map((b) => b.vor.bestaeuber);
    const bp = B.map((b) => summe(b, /^tier:bestaeuber/, "pixel"));
    const bl = B.map((b) => summe(b, /blume/, "pixel"));
    const korr = (a, b) => {
        const n = a.length;
        if (n < 3) return null;
        const [ma, mb] = [a.reduce((x, v) => x + v, 0) / n, b.reduce((x, v) => x + v, 0) / n];
        let [sab, saa, sbb] = [0, 0, 0];
        for (let i = 0; i < n; i++) (sab += (a[i] - ma) * (b[i] - mb)), (saa += (a[i] - ma) ** 2), (sbb += (b[i] - mb) ** 2);
        return saa > 0 && sbb > 0 ? Math.round((1000 * sab) / Math.sqrt(saa * sbb)) / 1000 : null;
    };
    const r = korr(bl, be);
    const rot = [];
    if (B.length < 6) rot.push(B.length + " Bilder (Soll ≥ 6 Orte)" + (e.bilder || []).filter((b) => b.fehler).map((b) => ": " + b.fehler).slice(0, 1).join(""));
    if (!bl.some((n) => n > 0)) rot.push("keine Blumen-Klasse im Bild");
    if (!be.some((n) => n > 0) || !bp.some((n) => n > 0)) rot.push("kein Bestäuber im Bild");
    if (!(r !== null && r >= 0.5)) rot.push("r " + r + " < 0,5");
    return {
        gruen: !rot.length,
        zahl: B.length + " Orte im Bild, Bestäuber (im Kegel) " + be.join("/") + " (Pixel " + bp.join("/") + "), Blüten (Pixel) " + bl.join("/") + ", r " + r + " (Soll ≥ 0,5)" + (rot.length ? " · ROT " + rot.join(", ") : ""),
    };
}
// DER DECKEL (Radeon a996d0ae, 15.11.): 60 s rissen vor dem ersten Bild — neun Stände und neun Bilder in voller Puffer-Größe (die Klasse)
const PARTNER_SITZUNG = { befehl: WP.sitzung([["partner", partnerSitzungProbe]]), sek: 90, mutiert: true };
// leben.wasser.rhythmen S1 (luftwasser.K3#2, die Karten-Hälfte): der Trupp trägt ≥ 3 Fische, sie fliehen den Spieler (am Stand ≤ 20 %
// binnen 3 m, kein Fisch näher als 3 m: ohne Flucht ist die Heimkehr geschenkt), nach der Ruhezeit ≥ 60 % daheim; das Bild zeigt sie
function bachHeimUrteil(e) {
    if (!e) return { gruen: false, zahl: "keine Zeile WELTPROBE bach" };
    const m = e.meiden || {};
    const px = fischPixel(e);
    const f = (x) => (x == null ? "—" : x);
    const zahl = "Bach " + (e.bach || []).join("/") + ": Trupp " + f(m.vorher) + " Fische, Spieler am Stand → " + f(m.spielerAmStand) + " binnen 3 m, der nächste " + f(m.naechsterM) +
        " m, heim nach " + f(e.gesetz && e.gesetz.ruheS + 12) + " s " + f(m.heim) + " (" + (m.vorher ? Math.round((100 * m.heim) / m.vorher) : "—") + " %, Soll ≥ 60 %) · Bild tier:fisch " +
        px.map(f).join(" / ") + " px";
    if (e.fehler) return { gruen: false, zahl: "Probe: " + e.fehler + (m.vorher != null ? " · " + zahl : "") };
    const flieht = m.vorher >= 3 && m.spielerAmStand <= Math.floor(0.2 * m.vorher) && m.naechsterM !== null && m.naechsterM >= 3;
    const heim = m.vorher >= 3 && m.heim >= Math.ceil(0.6 * m.vorher);
    // das Bild ist der Beleg des Fensters (ein Schuss auf den heimgekehrten Trupp ohne Fehler); seine Fisch-Pixel sind Lesewert — der Richter
    // dieser Sprosse ist die Heimkehr, das Zählen der Fauna im Bild richtet leben.wasser.lebensraeume (bachRaumUrteil)
    const bild = (e.bilder || []).some((b) => b.datei && !b.fehler);
    return { gruen: flieht && heim && bild, zahl: zahl + (flieht ? "" : " · ROT sie fliehen nicht") + (heim ? "" : " · ROT sie kehren nicht heim") + (bild ? "" : " · ROT kein Bild des Trupps") };
}
// leben.wasser.lebensraeume S1 (luftwasser.K3#1, die Karten-Hälfte): Lebensräume mit eigener Fauna im Bild — der Bach-Kolk zählt, wenn
// ein Bild auf ihn die Klasse ^tier:fisch zeigt (≥ 20 px: ein Glied, wie die Sichtung der Herde); Soll 1 (von 15). DIE KAMERA IM BETT
// (Radeon 105c9bd3 / 71839b1e, GTX 71839b1e: „Sicht verdeckt 29,1 % (Gelände)“): das Bild unter dem Spiegel trägt den Bett-Anteil seines
// Kegels im Nah-Radius, die Nah-Deckung derselben Abnahme an der Pose vor dem Schuss (`bett`, bachSitzungProbe) — ungeprüft oder über
// ihrem Soll 2 % ROT beim Namen
function bachRaumUrteil(e) {
    if (!e) return { gruen: false, zahl: "keine Zeile WELTPROBE bach" };
    if (e.fehler) return { gruen: false, zahl: "Probe: " + e.fehler };
    const px = fischPixel(e);
    const raeume = px.some((n) => n >= 20) ? 1 : 0;
    const pct = (x) => (Math.round(x * 1000) / 10).toFixed(1) + " %";
    const bett = (e.bilder || []).filter((b) => b.wo === "unter dem Spiegel" && !(typeof b.bett === "number" && b.bett <= 0.02));
    return {
        gruen: raeume >= 1 && !bett.length && (e.bilder || []).every((b) => !b.fehler),
        zahl: "Lebensräume mit eigener Fauna im Bild " + raeume + " (Soll 1): Bach-Kolk " + (e.bach || []).join("/") + ", " + e.fische + " Fische binnen 40 m, Bild tier:fisch " +
            px.map((n) => (n == null ? "—" : n)).join(" / ") + " px (" + (e.bilder || []).map((b) => b.wo + (typeof b.bett === "number" ? " Bett " + pct(b.bett) : "") + (b.abstand ? " aus " + b.abstand + " m" : "") + (b.fehler ? " FEHLER " + b.fehler : "")).join(", ") + ")" +
            (bett.length ? " · ROT die Kamera im Bett: unter dem Spiegel " + bett.map((b) => (typeof b.bett === "number" ? "Bett " + pct(b.bett) + " im Nah-Radius (Soll ≤ 2 %)" : "Bett ungeprüft")).join(", ") : ""),
    };
}
// DIE ROH-ZEILE der Station an main 105c9bd3 (Radeon, 16.11.): die Kamera 0,32 m über dem Bett, die Abnahme wies das Bild ab — die Selbsttests
const BACH_ROH_105C = {"bach": [-309.768, -822.525], "gesetz": {"fluchtM": 4.5, "ruheS": 8}, "fische": 27, "meiden": {"stand": [-300.554, -817.23], "vorher": 13, "spielerAmStand": 0, "naechsterM": 4.594, "heim": 12}, "bilder": [{"wo": "unter dem Spiegel", "saeule": 0.633, "kamera": [-300.683, 25.432, -815.578, -301.791, 25.478, -816.589], "klasse": "^tier:fisch", "fehler": "ABNAHME ROT [Sicht verdeckt 29.1 % (Laub · Rinde · Fels · Böschung näher als 0.7503167664393774 m, Bau als 0.3751583832196887 m): Gelände 29.1 %]", "klassen": null}, {"wo": "vom Ufer", "kamera": [-305.161, 28.811, -812.895, -301.791, 25.478, -816.589], "klasse": "^tier:fisch", "fehler": null, "klassen": {}}], "sek": 18.3};
const bachRoh = (aendern) => "WELTPROBE bach " + JSON.stringify(aendern(JSON.parse(JSON.stringify(BACH_ROH_105C))));
const bachFrei = (x) => Object.assign(x.bilder[0], { fehler: null, bett: 0, abstand: 1.25, klassen: { "tier:fisch": { pixel: 1557, objekte: 1 } } }) && x;
// DER DECKEL: Radeon a996d0ae 0,45 min samt zwei Bildern
const BACH_SITZUNG = { befehl: WP.sitzung([["bach", bachSitzungProbe]], [kleintierAmOrt]), sek: 45, mutiert: true };
// KEIN ZWILLING (Radeon a996d0ae, 15.11.): der Strom der Sitzung trägt je Bild den Namen der ERSTEN Station eines Laufs — die Akte des
// Zwillings luftwasser.K3#2 fand im Fenster 0 Bilder (vision/richter-akte.cjs preisImFenster `b.probe === station`); die Heimkehr fährt ihren
// eigenen Lauf derselben Probe (`heim` unterscheidet nur den Befehl)
const BACH_HEIM_SITZUNG = { befehl: WP.sitzung([["bach", bachSitzungProbe, { heim: true }]], [kleintierAmOrt]), sek: 45, mutiert: true };
// DIE ROH-AUSGABE der Welt-Probe der Staffel 2 am main 5fba36ea (03.11., Cloud, headless): die Proben beider Stationen urteilen sie;
// dazu die Bestäuber am Spiel-Zweig w5-s2-g2 (der Nektar liest das Leben des Orts, tetrapoda `bestaeuberBesuch`)
const BESTAEUBER_ZWEIG = {"zelleM": 16, "mitte": [-248, -1048], "nachbar": [-280, -1048], "traegS": 90, "akt": true, "geste": [1, 362.03, 542.531], "vor": {"mitte": 5.443, "nachbar": 5.929, "feld": [0.658, 0.855], "aktiv": 1}, "ruhe": {"mitte": 5.686, "nachbar": 6.571, "feld": [0.658, 0.855], "aktiv": 1}, "nach": {"mitte": 7.829, "nachbar": 6.343, "feld": [0.823, 0.855], "aktiv": 1}, "nacht": {"mitte": 0.2, "nachbar": 0, "feld": [0.664, 0.855], "aktiv": 0.01}, "tag": {"mitte": 5.014, "nachbar": 5.5, "feld": [0.658, 0.855], "aktiv": 0.99}};
const WELT_ROH3 = {"bestaeuber2": {"zelleM": 16, "mitte": [-248, -1048], "nachbar": [-280, -1048], "traegS": 90, "akt": true, "geste": [1, 361.465, 541.966], "vor": {"mitte": 7.7, "nachbar": 7.014, "feld": [0.658, 0.855], "aktiv": 1}, "ruhe": {"mitte": 7.657, "nachbar": 7.857, "feld": [0.658, 0.855], "aktiv": 1}, "nach": {"mitte": 8.271, "nachbar": 7.957, "feld": [0.823, 0.855], "aktiv": 1}, "nacht": {"mitte": 0.229, "nachbar": 0, "feld": [0.664, 0.855], "aktiv": 0.01}, "tag": {"mitte": 8.129, "nachbar": 7.943, "feld": [0.658, 0.855], "aktiv": 0.99}}, "fische2": {"bach": [-309.768, -822.525], "gesetz": {"tiefe": 0.4, "fluchtM": 4.5, "wegM": 10, "ruheS": 8}, "fische": 27, "meiden": {"stand": [-300.436, -817.36], "vorher": 13, "spielerAmStand": 0, "naechsterM": 4.739, "heim": 12}, "pegel": {"sekunden": 3, "spur": [[0, 0.046, 25.823]], "spiegel": [25.823, 26.022], "vor": {"n": 27, "y": 25.167, "spiegel": 25.508, "anteil": 0.355}, "nach": {"n": 27, "y": 25.243, "spiegel": 25.708, "anteil": 0.353, "ueber": 0}}, "sicht": {"kamera": [-298.872, 25.406, -813.812], "saeule": 0.833, "unterWasser": true, "sichtM": 30, "trupp": 12, "binnen15": 16, "imBild": 9, "naechsterM": 4.01}}};
const weltRoh3 = (name, aendern) => "WELTPROBE " + name + " " + JSON.stringify(aendern(JSON.parse(JSON.stringify(WELT_ROH3[name]))));

// haar.K4 #2 (w5-s2-g2, 03.11.; je Stufe w12-g2-proben, 05.11.): DAS TUCH AM LEIB IM GANG. Am Null-Renderer (Welt-Probe der Gruppe I,
// `weltProbe`): ein Bewohner aus dem Ofen der Welt — der Plan des Dorfs (`_foundryRequestSettlement`, Epoche der Tracht), seine Gestalt
// (`_bewohnerGestalten`), sein Leib (`_buildHumanGroup`) —, je Stufe 2 s Gang im Leib-Gesetz des Spiels (`_animateHuman`, je Bild 1/20 s)
// in dem Zustand, in dem das Spiel sie zeichnet (`_gelenkStufe`): die feine nah (der Löser rechnet ihr Tuch, `_tuchTakt`), die grobe
// fern (ihr Tuch ruht in der Pose, `_tuchLoesen`). Je Bild jede Ecke von Haut (die Teile mit dem Seh-Stoff „haut") und Tuch (Seh-Stoff
// „stoff") der Stufe in Welt-Lage, durch das Skelett gerechnet (`getVertexPosition`, die CPU-Haut) — JEDE STUFE ÜBER IHRER HAUT wie im
// Spiel (`_tuchVorlageDrapieren`); quer (das Tuch der Stufe gegen die Haut der anderen) steht als Zahl daneben. (a) DER EINE LÖSER: die
// Funktionen des Körper-Kerns, deren Name einen XPBD- oder Tuch-Löser nennt (xpbd · tuch · cloth), ihre Rufe im Gang. DIE MUTANTE
// „stillgelegt": jede dieser Funktionen gibt zurück, was sie bekam — ein zweiter Leib derselben Gestalt aus einem eigenen Guss (`eigen`,
// vor dem Leib der Welt gegossen: nie aus dem Memo), dessen Tuch weder drapiert noch gerechnet wird, geht dieselben Gänge; was der Löser
// trägt, ist je Stufe die größte Lage-Differenz einer Tuch-Ecke zwischen beiden Leibern. (b) DIE DURCHDRINGUNG: je Bild die Tuch-Ecken
// der Stufe, die hinter ihrer Haut liegen (der Versatz zur nächsten Haut-Ecke des Bilds gegen deren Normale, durch dieselben Knochen
// gedreht, < −2 mm) und es in der Ruhe-Pose des Ofens am Leib der Welt nicht taten (die Ruhe-Zahl steht offen daneben). Bis
// w12-g2-proben mischte die Probe Haut und Tuch beider Stufen in EINEM Gang (an b62542c9 4 319 Durchdringungen; das Tuch der groben
// Stufe folgte dort dem Löser der feinen, ohne Kollision — das Spiel zeichnet es nah nie). (c) LABOR = WELT: `tuchLauf` (unten).
async function tuchProbe(r, T, o, G) {
    const s = r.state;
    const A = r.constructor;
    const kc = window.__koerperCore;
    const loeser = Object.keys(kc || {}).filter((k) => typeof kc[k] === "function" && /xpbd|tuch|cloth/i.test(k));
    const rufe = Object.fromEntries(loeser.map((k) => [k, 0]));
    const echt = Object.fromEntries(loeser.map((k) => [k, kc[k]]));
    const zaehlen = () => {
        for (const k of loeser)
            kc[k] = function (...a) {
                rufe[k]++;
                return echt[k].apply(this, a);
            };
    };
    const stilllegen = () => {
        for (const k of loeser) kc[k] = (x) => x;
    };
    const aus = { loeser, rufe };
    const W = o.orte.wiese;
    await G.stehen(W.x, W.z);
    const ep = A.Gesetz("fachwerk:epocheImJahr")(1320);
    const plan = await r._foundryRequestSettlement({ seed: 7, epoche: ep });
    if (!plan || !plan.kleidung) return Object.assign(aus, { fehler: "der Plan trägt keine Tracht" });
    const Gs = r._bewohnerGestalten({ plan, key: "haar-k4-2" })[0];
    aus.kleidung = plan.kleidung;
    const namen = new Set();
    // ein Leib an der Mess-Wiese, je Stufe (`_gelenk.nah` die feine, `_gelenk.fern` die grobe) seine Haut und sein Tuch
    const leib = (eigen) => {
        const g = r._buildHumanGroup(Gs.ov, eigen ? { eigen: true } : undefined);
        g.position.set(W.x, G.y(W.x, W.z) + A.PLAYER_FOOT_OFFSET, W.z);
        s.scene.add(g);
        const gl = g.userData._gelenk;
        const stufeVon = (n) => {
            for (let p = n; p && gl; p = p.parent) {
                if (p === gl.nah) return "fein";
                if (p === gl.fern) return "grob";
            }
            return null;
        };
        const ST = { fein: { haut: [], tuch: [] }, grob: { haut: [], tuch: [] } };
        g.traverse((n) => {
            if (!n.isMesh || !n.geometry || !n.geometry.attributes.position) return;
            const seh = String((n.userData && n.userData.__seh) || "");
            const sf = stufeVon(n);
            namen.add((sf ? sf + ":" : "") + seh + (n.isSkinnedMesh ? "*" : ""));
            if (!sf) return;
            // die Haut, aus der der Ofen das Tuch hebt (`__stoffAusHaut`): die Hüllen der Klasse „haut“ (die Klasse „skin“ trägt Kopf und Lider)
            if (seh === "haut" && n.userData.__klasse === "haut") ST[sf].haut.push(n);
            else if (seh === "stoff") ST[sf].tuch.push(n);
        });
        return { g, ST };
    };
    stilllegen();
    const M = leib(true);
    zaehlen();
    const L = leib(false);
    aus.teile = [...namen].slice(0, 24);
    const fehlt = ["fein", "grob"].flatMap((sf) => ["haut", "tuch"].filter((k) => !L.ST[sf][k].length).map((k) => (k === "haut" ? "die Haut" : "das Tuch") + " der " + sf + "en Stufe"));
    const gemeinsam = M.ST.fein.tuch.some((m, i) => L.ST.fein.tuch[i] && m.geometry === L.ST.fein.tuch[i].geometry);
    if (fehlt.length || gemeinsam) {
        for (const x of [M, L]) s.scene.remove(x.g);
        for (const k of loeser) kc[k] = echt[k];
        return Object.assign(aus, { fehler: fehlt.length ? "am Leib fehlt " + fehlt.join(", ") : "die Mutante trägt die Vorlage der Welt (der eigene Guss kam aus dem Memo)" });
    }
    const v = new T.Vector3();
    const nv = new T.Vector3();
    const M4 = new T.Matrix4();
    const S4 = new T.Matrix4();
    const N3 = new T.Matrix3();
    // je Ecke die Welt-Lage durch das Skelett (`getVertexPosition`); mit `normalen` auch die Normale, durch dieselben Knochen gedreht
    // (Σ w · Knochen × Bindung, die Drehung davon), in die Welt
    const lage = (meshes, normalen) => {
        const P = [];
        const Nn = [];
        for (const m of meshes) {
            m.updateMatrixWorld(true);
            const geo = m.geometry;
            const n = geo.attributes.position.count;
            const si = geo.attributes.skinIndex;
            const sw = geo.attributes.skinWeight;
            const na = geo.attributes.normal;
            if (m.isSkinnedMesh) m.skeleton.update();
            for (let i = 0; i < n; i++) {
                if (m.isSkinnedMesh) m.getVertexPosition(i, v);
                else v.fromBufferAttribute(geo.attributes.position, i);
                v.applyMatrix4(m.matrixWorld);
                P.push(v.x, v.y, v.z);
                if (!normalen) continue;
                nv.fromBufferAttribute(na, i);
                if (m.isSkinnedMesh) {
                    S4.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
                    for (let k = 0; k < 4; k++) {
                        const w = sw.getComponent(i, k);
                        if (!w) continue;
                        const j = si.getComponent(i, k);
                        M4.multiplyMatrices(m.skeleton.bones[j].matrixWorld, m.skeleton.boneInverses[j]);
                        for (let e = 0; e < 16; e++) S4.elements[e] += w * M4.elements[e];
                    }
                    S4.premultiply(m.bindMatrixInverse).multiply(m.bindMatrix).premultiply(m.matrixWorld);
                } else S4.copy(m.matrixWorld);
                nv.applyMatrix3(N3.setFromMatrix4(S4)).normalize();
                Nn.push(nv.x, nv.y, nv.z);
            }
        }
        return { P: Float32Array.from(P), N: Float32Array.from(Nn) };
    };
    // je Tuch-Ecke die nächste Haut-Ecke DES BILDS (Gitter 4 cm, ±8 cm), gezählt nur in Berührung (≤ 3 cm: unter dem Tuch fällt die
    // Haut, `__stoffAusHaut` — über dem Loch wäre die nächste Ecke ein ferner Rand): liegt sie hinter der Haut (Versatz gegen die
    // Haut-Normale < −2 mm), durchdringt sie; `ruhe` = die Ecken, die es schon in der Ruhe-Pose taten (nicht gezählt)
    const hinter = (H, U, ruhe) => {
        const Z = 0.04;
        const zelle = new Map();
        for (let i = 0; i < H.P.length / 3; i++) {
            const k = Math.floor(H.P[3 * i] / Z) + "," + Math.floor(H.P[3 * i + 1] / Z) + "," + Math.floor(H.P[3 * i + 2] / Z);
            (zelle.get(k) || zelle.set(k, []).get(k)).push(i);
        }
        let n = 0;
        const flag = new Uint8Array(U.length / 3);
        for (let j = 0; j < U.length / 3; j++) {
            const [x, y, z] = [U[3 * j], U[3 * j + 1], U[3 * j + 2]];
            let [b, bd] = [-1, Infinity];
            for (let dx = -2; dx <= 2; dx++)
                for (let dy = -2; dy <= 2; dy++)
                    for (let dz = -2; dz <= 2; dz++)
                        for (const i of zelle.get(Math.floor(x / Z) + dx + "," + (Math.floor(y / Z) + dy) + "," + (Math.floor(z / Z) + dz)) || []) {
                            const d = (H.P[3 * i] - x) ** 2 + (H.P[3 * i + 1] - y) ** 2 + (H.P[3 * i + 2] - z) ** 2;
                            if (d < bd) [b, bd] = [i, d];
                        }
            if (b >= 0 && bd <= 0.0009 && (x - H.P[3 * b]) * H.N[3 * b] + (y - H.P[3 * b + 1]) * H.N[3 * b + 1] + (z - H.P[3 * b + 2]) * H.N[3 * b + 2] < -0.002) {
                flag[j] = 1;
                if (!(ruhe && ruhe[j])) n++;
            }
        }
        return { n, flag };
    };
    const STUFEN = ["fein", "grob"];
    const andere = { fein: "grob", grob: "fein" };
    // die Ruhe (die Pose des Ofens, ohne Leib-Gesetz) am Leib der Welt: was dort schon hinter der Haut liegt, zählt kein Gang
    const ruhe = {};
    aus.ruhe = {};
    L.g.updateMatrixWorld(true);
    for (const sf of STUFEN)
        for (const [k, h] of [[sf, sf], ["quer" + sf, andere[sf]]]) {
            const x = hinter(lage(L.ST[h].haut, true), lage(L.ST[sf].tuch, false).P, null);
            aus.ruhe[k] = x.n;
            ruhe[k] = x.flag;
        }
    // der Gang einer Stufe in ihrem Zustand: die feine nah, die grobe fern (die Wahl des Spiels, `_gelenkStufe` mit erzwungenem Abstand²)
    const gang = (X, sf, bilder) => {
        const dt = 1 / 20;
        const fern = sf === "grob";
        r._gelenkStufe(X.g, fern ? 1e12 : 0);
        const je = { durchdringung: 0, bilderMitDurchdringung: 0, quer: 0, ecken: 0 };
        const spur = [];
        let ms = 0;
        for (let b = 0; b < bilder; b++) {
            r._animateHuman(X.g, b * dt, b * dt * 2 * Math.PI * 1.6, true, false, s.player.emotions, null);
            X.g.updateMatrixWorld(true);
            const U = lage(X.ST[sf].tuch, false).P;
            spur.push(U);
            const n = hinter(lage(X.ST[sf].haut, true), U, ruhe[sf]).n;
            je.durchdringung += n;
            if (n) je.bilderMitDurchdringung++;
            je.quer += hinter(lage(X.ST[andere[sf]].haut, true), U, ruhe["quer" + sf]).n;
            const z = X.g.userData._tuch;
            ms += (z && z.art === "tuch" && z.ms) || 0;
        }
        je.ecken = spur[0].length / 3;
        const z = X.g.userData._tuch;
        if (!fern && z && z.art === "tuch") je.gitter = { stufe: z.stufe, msMittel: +(ms / bilder).toFixed(2) };
        return { je, spur };
    };
    try {
        const echtG = Object.fromEntries(STUFEN.map((sf) => [sf, gang(L, sf, 40)]));
        aus.rufeImGang = Object.assign({}, rufe);
        stilllegen();
        const still = Object.fromEntries(STUFEN.map((sf) => [sf, gang(M, sf, 40)]));
        // was der Löser am Tuch der Stufe trägt: die größte Lage-Differenz einer Tuch-Ecke zwischen dem Leib der Welt und der Mutante
        const traegt = (sf) => {
            let d = 0;
            echtG[sf].spur.forEach((U, b) => {
                const V = still[sf].spur[b];
                for (let k = 0; k + 2 < U.length && k + 2 < V.length; k += 3) d = Math.max(d, Math.hypot(U[k] - V[k], U[k + 1] - V[k + 1], U[k + 2] - V[k + 2]));
            });
            return +d.toFixed(4);
        };
        aus.gang = {};
        aus.stillgelegt = {};
        for (const sf of STUFEN) {
            aus.gang[sf] = Object.assign(echtG[sf].je, { loeserTraegtM: traegt(sf) });
            aus.stillgelegt[sf] = still[sf].je;
        }
    } finally {
        for (const k of loeser) kc[k] = echt[k];
        for (const x of [M, L]) s.scene.remove(x.g);
    }
    return aus;
}
// (c) DAS LABOR IN SEINER EIGENEN SEITE (w12-g2-proben; das Muster von haar.K4#1 `trachtLauf`: der Lauf öffnet die Seite, die zeichnet):
// erst die Welt-Probe (`weltProbeLauf` als eigener Prozess, die Null-Seite), dann das Körper-Studio (worlds/koerperstudio) in einer
// eigenen Seite mit WebGL an der Weiche (Rezept webgl; headless LINSE_GPU=software: swiftshader). Die Löser seines Kerns (dieselben
// Namen wie in der Welt) gezählt, geurteilt am EREIGNIS — `tuchTakt` drei Mal gerufen (je Bild ein Schritt, koerperstudio.js
// `tuchTakt`) —, nie nach einer Wanduhr; eine Seite ohne WebGL-Kontext heißt beim Namen „Labor ohne WebGL“. Bis w12-g2-proben lief das
// Labor als Rahmen der Null-Seite (Rezept null, `--disable-gpu`): `new THREE.WebGLRenderer` warf, das Labor rief nie (0 Rufe nach 4 s).
// Die Zeile „WELTPROBE tuch {…}“ und {AUS} tragen das Maß samt `labor`.
async function tuchLauf() {
    const fs = require("fs");
    const path = require("path");
    const { spawnSync } = require("child_process");
    const { statikServer, starteBrowser } = require(path.resolve("scripts/lib/welt-boot.cjs"));
    const [welt, aus, port, grund, proben] = process.argv.slice(1);
    spawnSync(process.execPath, ["-e", welt, aus, port, grund, proben], { stdio: "inherit" });
    const erg = fs.existsSync(aus) ? JSON.parse(fs.readFileSync(aus, "utf8")) : { proben: {}, fehler: ["die Welt-Probe schrieb nichts"] };
    const L = { kern: false, webgl: null, rufe: {}, fehler: null };
    const server = statikServer();
    let browser = null;
    const t0 = Date.now();
    try {
        await server.lausche(0);
        browser = await starteBrowser({ art: "webgl", frist: 300000, viewport: { width: 640, height: 360 } });
        const seite = await browser.newPage();
        const fehler = [];
        seite.on("pageerror", (e) => fehler.push(String((e && e.message) || e).split("\n")[0].slice(0, 160)));
        await server.zeige(seite, 120000, "worlds/koerperstudio/index.html", "load");
        Object.assign(
            L,
            await seite.evaluate(() => {
                const c = document.createElement("canvas");
                const webgl = !!(c.getContext("webgl2") || c.getContext("webgl"));
                const kc = window.__koerperCore;
                if (!kc) return { kern: false, webgl };
                const rufe = (window.__laborRufe = {});
                for (const k of Object.keys(kc))
                    if (typeof kc[k] === "function" && /xpbd|tuch|cloth/i.test(k)) {
                        const f = kc[k];
                        rufe[k] = 0;
                        kc[k] = function (...a) {
                            rufe[k]++;
                            return f.apply(this, a);
                        };
                    }
                return { kern: true, webgl };
            })
        );
        if (!L.webgl) L.fehler = "Labor ohne WebGL";
        else if (L.kern) {
            await seite.waitForFunction(() => (window.__laborRufe.tuchTakt || 0) >= 3, { timeout: 120000, polling: 100 }).catch(() => {});
            L.rufe = await seite.evaluate(() => window.__laborRufe);
        }
        if (fehler.length) L.fehler = L.fehler || fehler[0];
    } catch (e) {
        L.fehler = String((e && e.message) || e).split("\n")[0].slice(0, 300);
    } finally {
        if (browser) await browser.close().catch(() => {});
        server.close();
    }
    L.sek = Math.round((Date.now() - t0) / 100) / 10;
    erg.proben.tuch = Object.assign(erg.proben.tuch || { fehler: "die Welt-Probe trug keine Zeile tuch" }, { labor: L });
    fs.writeFileSync(aus, JSON.stringify(erg, null, 1));
    console.log("WELTPROBE tuch " + JSON.stringify(erg.proben.tuch));
}
// das Urteil (haar.K4#2): (a) der Kern trägt einen Tuch-Löser, die Welt ruft ihn im Gang, und er trägt das Tuch JEDER Stufe (die Mutante
// liegt mit einer Tuch-Ecke ≥ 1 cm anders — sonst folgt es nur der Haut); (b) der Gang drückt in keinem Bild eine Tuch-Ecke einer Stufe
// hinter IHRE Haut (quer steht daneben, nie im Urteil: das Spiel zeichnet keine Stufe über der Haut der anderen); (c) das Labor ruft den
// Schritt desselben Lösers (`tuchTakt` ≥ 3). Die Mutante ist je Stufe ROT: ihr Leib trägt dieselben Klauseln nicht (die Proben unten)
const TUCH_STUFEN = ["fein", "grob"];
function tuchUrteil(e) {
    if (!e) return { gruen: false, zahl: "keine Zeile WELTPROBE tuch" };
    if (e.fehler) return { gruen: false, zahl: "Probe: " + e.fehler + (e.teile ? " (Teile " + e.teile.join(", ") + ")" : "") };
    const [g, L, M] = [e.gang || {}, e.labor || {}, e.stillgelegt || {}];
    const rot = [];
    const imGang = Object.values(e.rufeImGang || {}).reduce((a, b) => a + b, 0);
    if (!e.loeser.length) rot.push("kein Tuch-Löser im Körper-Kern (xpbd · tuch · cloth)");
    else if (!imGang) rot.push("die Welt ruft den Löser im Gang nicht");
    for (const sf of TUCH_STUFEN) {
        const x = g[sf] || {};
        if (!(x.loeserTraegtM >= 0.01)) rot.push("der Löser trägt das Tuch der " + sf + "en Stufe nicht (die Mutante weicht " + x.loeserTraegtM + " m ab: es folgt nur der Haut)");
        if (!(x.ecken > 0 && e.ruhe && x.durchdringung === 0))
            rot.push("der Gang drückt " + x.durchdringung + " Tuch-Ecken der " + sf + "en Stufe hinter ihre Haut (in " + x.bilderMitDurchdringung + " von 40 Bildern)");
    }
    const takte = (L.rufe && L.rufe.tuchTakt) || 0;
    if (L.fehler === "Labor ohne WebGL") rot.push("Labor ohne WebGL");
    else if (!L.kern) rot.push("das Labor lädt den Körper-Kern nicht" + (L.fehler ? ": " + L.fehler : ""));
    else if (!(takte >= 3)) rot.push("das Labor ruft tuchTakt " + takte + "× (Labor ≠ Welt)" + (L.fehler ? ": " + L.fehler : ""));
    const stufe = (sf) => {
        const x = g[sf] || {};
        return sf + "/" + sf + " " + x.durchdringung + " (" + x.bilderMitDurchdringung + " Bilder, Ruhe " + (e.ruhe ? e.ruhe[sf] : "—") + ", trägt " + x.loeserTraegtM +
            " m, Mutante " + (M[sf] || {}).durchdringung + ", quer " + x.quer + ")";
    };
    const gi = (g.fein || {}).gitter;
    return {
        gruen: !rot.length,
        zahl: "Tracht " + [e.kleidung && e.kleidung.top, e.kleidung && e.kleidung.bottom].join("/") + ", " + TUCH_STUFEN.map((sf) => (g[sf] || {}).ecken).join("/") + " Tuch-Ecken · Löser [" +
            e.loeser.join(", ") + "] " + imGang + " Rufe im Gang" + (gi ? " (Gitter-Stufe " + gi.stufe + ", " + gi.msMittel + " ms je Takt)" : "") + " · Durchdringung " +
            TUCH_STUFEN.map(stufe).join(" · ") + " · Labor " + (L.kern && L.webgl !== false ? "tuchTakt " + takte + "× in " + L.sek + " s" : L.fehler || "—") + (rot.length ? " · ROT " + rot.join("; ") : ""),
    };
}
const WELT_TUCH = ["node", "-e", "(" + knapp(tuchLauf) + ")()", ...WP.befehl([["tuch", tuchProbe]]).slice(2)];
// DIE ROH-AUSGABE am Kopf von w12-g2-spiel 2042ef47 (05.11., headless; die feine Stufe 0, die grobe in der Ferne 543 — am main b62542c9
// trug die feine 3 057): die Proben der Station urteilen sie und ihre Mutanten
const TUCH_ROH = {"loeser": ["xpbdSchritt", "xpbdKette", "tuchGitter", "tuchZustand", "tuchTakt", "tuchRuhe", "tuchDrapieren"], "rufe": {"xpbdSchritt": 0, "xpbdKette": 0, "tuchGitter": 1, "tuchZustand": 1, "tuchTakt": 40, "tuchRuhe": 1, "tuchDrapieren": 2}, "kleidung": {"top": "poncho", "bottom": "pants", "shoes": "boot", "farben": ["sand", "olive", "grey", "mustard", "burgundy"]}, "teile": ["fein:haar", "fein:haut*", "fein:stoff*", "fein:*", "grob:haut*", "grob:auge*", "grob:haar*", "grob:stoff*"], "ruhe": {"fein": 12, "querfein": 89, "grob": 6, "quergrob": 35}, "rufeImGang": {"xpbdSchritt": 0, "xpbdKette": 0, "tuchGitter": 1, "tuchZustand": 1, "tuchTakt": 40, "tuchRuhe": 1, "tuchDrapieren": 2}, "gang": {"fein": {"durchdringung": 0, "bilderMitDurchdringung": 0, "quer": 2177, "ecken": 8245, "gitter": {"stufe": 0, "msMittel": 15.82}, "loeserTraegtM": 0.1036}, "grob": {"durchdringung": 543, "bilderMitDurchdringung": 40, "quer": 835, "ecken": 2877, "loeserTraegtM": 0.0381}}, "stillgelegt": {"fein": {"durchdringung": 7339, "bilderMitDurchdringung": 40, "quer": 5093, "ecken": 8245}, "grob": {"durchdringung": 2396, "bilderMitDurchdringung": 40, "quer": 1882, "ecken": 2877}}, "labor": {"kern": true, "webgl": true, "rufe": {"xpbdSchritt": 0, "xpbdKette": 0, "tuchGitter": 0, "tuchZustand": 0, "tuchTakt": 4, "tuchRuhe": 0, "tuchDrapieren": 0}, "fehler": null, "sek": 16.7}};
const tuchRoh = (aendern) => "WELTPROBE tuch " + JSON.stringify(aendern(JSON.parse(JSON.stringify(TUCH_ROH))));
// der Lauf, der jede Klausel hält: dazu liegt das ruhende Tuch der groben Stufe in der Ferne über seiner Haut
const tuchGut = (x) => ((x.gang.grob.durchdringung = 0), (x.gang.grob.bilderMitDurchdringung = 0), x);
// die Mutante als Leib der Welt: die Stufe trägt die Zahlen des Leibs ohne Löser, und er weicht nicht von ihr ab
const tuchStill = (sf) => (x) => ((x = tuchGut(x)), (x.gang[sf] = Object.assign({}, x.stillgelegt[sf], { loeserTraegtM: 0 })), x);
const TUCH_PROBEN = [
    { name: "der Kopf von w12-g2-spiel (die feine Stufe 0, die grobe in der Ferne 543 hinter ihrer Haut)", stdout: tuchRoh((x) => x), gruen: false },
    { name: "die Messung am main b62542c9 (die feine Stufe 3 057 hinter ihrer Haut)", stdout: tuchRoh((x) => ((x.gang.fein.durchdringung = 3057), (x.gang.fein.bilderMitDurchdringung = 40), x)), gruen: false },
    { name: "jede Klausel hält (quer bleibt ungeurteilt)", stdout: tuchRoh(tuchGut), gruen: true },
    { name: "die Mutante an der feinen Stufe (kein Löser)", stdout: tuchRoh(tuchStill("fein")), gruen: false },
    { name: "die Mutante an der groben Stufe (keine Drapierung)", stdout: tuchRoh(tuchStill("grob")), gruen: false },
    { name: "der Löser steht im Kern, die Welt ruft ihn nie", stdout: tuchRoh((x) => ((x = tuchGut(x)), (x.rufeImGang = { tuchTakt: 0 }), x)), gruen: false },
    { name: "Labor ohne WebGL", stdout: tuchRoh((x) => ((x = tuchGut(x)), (x.labor = { kern: true, webgl: false, rufe: {}, fehler: "Labor ohne WebGL" }), x)), gruen: false },
    { name: "das Labor ruft tuchTakt nur zweimal", stdout: tuchRoh((x) => ((x = tuchGut(x)), (x.labor.rufe.tuchTakt = 2), x)), gruen: false },
    { name: "das Labor lädt den Kern nicht", stdout: tuchRoh((x) => ((x = tuchGut(x)), (x.labor = { kern: false, webgl: true, rufe: {} }), x)), gruen: false },
    { name: "der Plan trägt keine Tracht", stdout: "WELTPROBE tuch " + JSON.stringify({ loeser: [], rufe: {}, fehler: "der Plan trägt keine Tracht" }), gruen: false },
];

// ───────── haar.K3 — DAS HAAR IM EINEN WIND (p3-stationen-g12, 01.11.) ─────────
// DIE SZENE (in der Seite der Werkbank, r = Welt, T = THREE): am Ort des Spielers die Bühne (Mittag, Sonne, Sommer), der Spieler steht;
// das Haar = die Teile seines Leibs der Klasse spieler:kopf/hair (`_kopfKlasse`, die Teilung der Werkbank), Third; die Pose des Leibs
// gehalten (`__halten` leib: seine Uhr steht — ohne den Halt trug das Atmen des Leibs 19–27 Luma-Stufen je Bild in beiden Blöcken,
// r −0,5, und verdeckte jedes Wind-Signal), die Welt-Uhr läuft. Die Kamera 0,6 m
// vor der Mitte des Haars, von der Seite der vier (Welt-Achsen), die sein meistes Bild trägt; seine Maske: das Bild mit Haar gegen
// das Bild ohne (> 18 je Kanal, die Bündel neu nach jedem Wechsel). Dann vier Blöcke zu je fünf Bildern im Takt des
// Spiels (je Bild EIN Takt von 1/4 s, `_gameLoopTick` zeichnet selbst): Wind stark · Wind 0 · stark · 0 — die Böen-Drift der
// Wind-Uhr `_windWob` ×4 (die Sonne der Bühne trägt 0,35–0,49 m/s, zu leise für jedes Haar) bzw. 0: der EINE Wind `_windAt` und
// jeder seiner Leser folgen ihr. Je Bild die Bewegung des Haars (mittlere
// Luma-Differenz zum Bild davor in der Maske) und der Wind am Ort (`_windAt(x, z, spielZeit).ms`). r (Pearson) über die Bilder:
// ein Vertex-Sinus ohne Feld (Schlupfloch der Staffel) bewegte sich in beiden Blöcken gleich.
async function haarWindSzene(r, T, o) {
    const st = r.state, rend = st.renderer, cam = st.camera;
    rend.setAnimationLoop(null);
    window.__buehne({});
    r.setCameraMode("third");
    window.__halten(["leib", "tiere"]);
    const { x: W, y: H } = rend.getDrawingBufferSize(new T.Vector2());
    // der Leib des Spielers wächst nach dem Start der Werkbank (der Ofen liefert ihn im Faden): bis 120 s auf sein Haar warten
    const haar = [];
    for (let k = 0; k < 120 && !haar.length; k++) {
        st.playerMesh.traverse((m) => m.isMesh && r._kopfKlasse(m)[1] === "spieler:kopf/hair" && haar.push(m));
        if (!haar.length) r._gameLoopTick(performance.now()), await sleep(1000);
    }
    if (!haar.length) return { fehler: "keine Klasse spieler:kopf/hair am Leib des Spielers nach 120 s" };
    // die Sicht Third zeigt den Kopf erst nach ihrem Takt (Ego blendet ihn aus), der Leib steht nach dem Fall des Starts
    for (let k = 0; k < 4; k++) r.setCameraMode("third"), r._gameLoopTick(performance.now());
    st.playerMesh.updateMatrixWorld(true);
    const box = new T.Box3();
    haar.forEach((m) => box.expandByObject(m));
    const c = box.getCenter(new T.Vector3());
    let blick = null;
    const stellen = () => {
        cam.position.copy(c).addScaledVector(blick, o.abstand);
        cam.lookAt(c);
        cam.updateMatrixWorld(true);
    };
    const schuss = async () => (stellen(), (await window.__ausgabeAufnahme(W, H, 1, { satz: "messung" })).u8);
    const L = (u, i) => 0.2126 * u[i] + 0.7152 * u[i + 1] + 0.0722 * u[i + 2];
    // die Seite mit dem meisten Haar im Bild (der Leib dreht im Third frei gegen die Gier, `_loopCamera`): vier Blicke, je die Maske
    let maske = [];
    let mit = null;
    for (const w of [0, 0.5, 1, 1.5]) {
        blick = new T.Vector3(Math.sin(Math.PI * w), 0, Math.cos(Math.PI * w));
        haar.forEach((m) => (m.visible = false));
        window.__bundlesNeu();
        const ohne = await schuss();
        haar.forEach((m) => (m.visible = true));
        window.__bundlesNeu();
        const mi = await schuss();
        const ma = [];
        for (let p = 0, i = 0; p < W * H; p++, i += 4)
            if (Math.abs(mi[i] - ohne[i]) > 18 || Math.abs(mi[i + 1] - ohne[i + 1]) > 18 || Math.abs(mi[i + 2] - ohne[i + 2]) > 18) ma.push(i);
        if (ma.length > maske.length) [maske, mit, o.seite] = [ma, mi, w];
    }
    blick = new T.Vector3(Math.sin(Math.PI * o.seite), 0, Math.cos(Math.PI * o.seite));
    if (maske.length < 200) return { fehler: "das Haar trägt " + maske.length + " Pixel im Bild (< 200)", pixel: maske.length };
    // das Rauschen des Bilds: derselbe Schuss ohne Takt dazwischen
    const noch = await schuss();
    let rd = 0;
    for (const i of maske) rd += Math.abs(L(noch, i) - L(mit, i));
    const wob = r._windWob;
    let t = performance.now();
    let vor = mit;
    const bilder = [];
    try {
        for (const an of [true, false, true, false]) {
            r._windWob = an ? (u) => o.faktor * wob(u) : () => 0;
            for (let k = 0; k < o.je; k++) {
                r._gameLoopTick((t += 250));
                const u = await schuss();
                let d = 0;
                for (const i of maske) d += Math.abs(L(u, i) - L(vor, i));
                vor = u;
                bilder.push([+r._windAt(c.x, c.z, st.spielZeit).ms.toFixed(3), +(d / maske.length).toFixed(3), an ? 1 : 0]);
            }
        }
    } finally {
        r._windWob = wob;
    }
    const a = bilder.slice(1).map((b) => b[0]);
    const b = bilder.slice(1).map((x) => x[1]);
    const ma = a.reduce((x, y) => x + y, 0) / a.length;
    const mb = b.reduce((x, y) => x + y, 0) / b.length;
    let sab = 0, saa = 0, sbb = 0;
    for (let i = 0; i < a.length; i++) (sab += (a[i] - ma) * (b[i] - mb)), (saa += (a[i] - ma) ** 2), (sbb += (b[i] - mb) ** 2);
    const mittel = (an) => { const x = bilder.slice(1).filter((q) => q[2] === an).map((q) => q[1]); return +(x.reduce((p, q) => p + q, 0) / x.length).toFixed(3); };
    return { pixel: maske.length, seite: o.seite, schirm: [W, H], rauschen: +(rd / maske.length).toFixed(3), bilder, r: saa > 0 && sbb > 0 ? +(sab / Math.sqrt(saa * sbb)).toFixed(3) : null, bewegungAn: mittel(1), bewegungAus: mittel(0) };
}
// DER LAUF (im Spiel-Baum, cwd; headless): EINE Werkbank an der Weiche (swiftshader, kienspan) auf {PORT}+20000; der Spieler steht, wo
// die Welt ihn gebiert (ein `umstellen` an die Mess-Wiese kostete swiftshader 8 min Ring — das Haar braucht keinen Ring, der Wind
// weht an jedem Ort), das Fenster 640 × 360 (ein Bild ≈ 14 s); die Zeile „HAAR-WIND {…}“ und {AUS} tragen das Maß.
async function haarWindLauf() {
    const fs = require("fs");
    const path = require("path");
    const { werkbankTor, werkbankRuf } = require(path.resolve("scripts/lib/welt-boot.cjs"));
    const [aus, port, szene] = process.argv.slice(1);
    const W = Number(port) + 20000;
    let erg;
    const tor = werkbankTor(W, ["--ort", "wiese"]);
    try {
        await tor.bereit;
        for (const z of tor.log.split(/\r?\n/)) if (/^\[linse-gpu\] /.test(z)) console.log(z);
        const f = await werkbankRuf(W, "/fenster", { w: 640, h: 360 });
        if (!f || f.fehler) throw new Error("fenster 640 360: " + JSON.stringify(f).slice(0, 200));
        const a = await werkbankRuf(W, "/eval", { code: "return await (" + szene + ")(r, T, " + JSON.stringify({ abstand: 0.6, je: 5, faktor: 4 }) + ");" });
        if (!a || !a.ergebnis) throw new Error("eval: " + JSON.stringify(a).slice(0, 300));
        erg = a.ergebnis;
    } catch (e) {
        erg = { fehler: String((e && e.message) || e).split("\n")[0].slice(0, 400) };
    } finally {
        tor.stop();
    }
    console.log("HAAR-WIND " + JSON.stringify(erg));
    fs.writeFileSync(aus, JSON.stringify(erg, null, 1));
}
// das Urteil (haar.K3#1): r(Wind am Ort, Bewegung des Haars) ≥ 0,6 über ≥ 20 Bilder, das Haar ≥ 200 Pixel, und es bewegt sich im Wind
// sichtbar (≥ 0,5 Luma-Stufen je Bild über dem Rauschen des Bilds und ≥ 2 × so viel wie ohne Wind)
function haarWindUrteil(e) {
    if (!e) return { gruen: false, zahl: "keine Zeile HAAR-WIND" };
    if (e.fehler) return { gruen: false, zahl: "Lauf: " + e.fehler };
    const n = (e.bilder || []).length;
    const gruen = n >= 20 && e.pixel >= 200 && e.r !== null && e.r >= 0.6 && e.bewegungAn >= 0.5 + (e.rauschen || 0) && e.bewegungAn >= 2 * e.bewegungAus;
    return {
        gruen,
        zahl: "Haar " + e.pixel + " px, " + n + " Bilder: Bewegung im Wind " + e.bewegungAn + " gegen ohne Wind " + e.bewegungAus + " Luma-Stufen je Bild (Rauschen " + e.rauschen + "), r(Wind, Bewegung) " + e.r +
            " (Soll r ≥ 0,6, ≥ 0,5 Stufen und ≥ 2 × ohne Wind)",
    };
}
const HAAR_WIND_BEFEHL = ["node", "-e", "(" + haarWindLauf + ")()", "{AUS}", "{PORT}", String(haarWindSzene)];

// ───────── haar.K5 — DAS FELL ZAHLT AM SCHIRM (p3-stationen-g12, 01.11.) ─────────
// DIE BÜHNE (in der Seite der Sitzung, r = Welt, T = THREE): Mittag · Sonne · Sommer (`__buehne`), jedes Wesen fällt, dann die
// FESTE Herde — acht Wölfe aus dem Gesetz der Tetrapoda (Glieder bestellt) vor dem Auge in 4 · 8 · 15 · 25 · 40 · 60 · 90 · 130 m,
// abwechselnd quer versetzt (die Herde steht in JEDER Distanz: Schlupfloch der Staffel); 40 Takte des Spiels, die Tiere gehalten.
// Je Wolf sein Abstand zum Auge und ob seine Strähnen und Schale zeichnen (das Fell-Bildschirm-Gesetz `_fellBildschirmGesetz`:
// `_fellAn`, darunter trägt die Haut mit FELL_LOOK); dann EIN gezählter Frame (`__drawZensus`, alle Pässe samt Wurf): die Befehle
// jeder Klasse tier* (der Leib `tier:wolf`, der Satz `tier-satz`).
async function fellHaushaltSzene(r, T, o) {
    const s = r.state, cam = s.camera;
    s.renderer.setAnimationLoop(null);
    window.__buehne();
    if (typeof r._gliederBestellen === "function") await r._gliederBestellen("wolf");
    for (const c of [...s.creatures]) r.removeCreature(c);
    const p = s.playerMesh.position;
    const [fx, fz, qx, qz] = [-Math.sin(s.yaw), -Math.cos(s.yaw), Math.cos(s.yaw), -Math.sin(s.yaw)];
    const herde = o.abstaende.map((d, i) => {
        const q = (i % 2 ? 1 : -1) * Math.min(0.25 * d, 8);
        const [x, z] = [p.x + fx * d + qx * q, p.z + fz * d + qz * q];
        return r.spawnCreatureAt(x, r._voxelSurfaceY(x, z) + 0.5, z, "happy", "wolf", { precise: true });
    }).filter(Boolean);
    for (let i = 0; i < 40; i++) {
        window.__buehne();
        r._gameLoopTick(performance.now());
        await sleep(25);
    }
    window.__halten();
    const fell = herde.map((c) => {
        const tB = c.userData._tierBaum;
        return [+Math.hypot(c.position.x - cam.position.x, c.position.z - cam.position.z).toFixed(1), tB ? tB._fellAn !== false : null, tB && tB.straehnen ? tB.straehnen.length : 0];
    });
    const z = await window.__drawZensus({ alle: true });
    const tier = z.klassen.filter((k) => /^tier/.test(k.klasse));
    return { herde: herde.length, fell, tierCmd: tier.reduce((a, k) => a + (k.cmd || 0), 0), klassen: tier.map((k) => [k.klasse, k.cmd || 0, k.je || {}]), gesamt: z.gesamt };
}
// Der Lauf (im Spiel-Baum, cwd): die Welt der Sitzung (punkte.cjs fahreSitzung, ihr Log nennt die Karte), die Bühne über `/eval` an
// Port {PORT}+20000; die Zeile „FELL-HAUSHALT {…}“ und {AUS}.
async function fellHaushaltLauf() {
    const fs = require("fs");
    const path = require("path");
    const { werkbankRuf } = require(path.resolve("scripts/lib/welt-boot.cjs"));
    const [aus, port, szene] = process.argv.slice(1);
    const W = Number(process.env.WERKBANK_PORT) || Number(port) + 20000; // über die Ruf-Wache der Sitzung (seite.cjs: der Läufer liest WERKBANK_PORT)
    let erg;
    try {
        for (const z of fs.readFileSync(process.env.PUNKTE_SITZUNG_LOG, "utf8").split(/\r?\n/)) if (/^\[linse-gpu\] /.test(z)) console.log(z);
        const a = await werkbankRuf(W, "/eval", { code: "return await (" + szene + ")(r, T, " + JSON.stringify({ abstaende: [4, 8, 15, 25, 40, 60, 90, 130] }) + ");" });
        erg = a && a.ergebnis ? a.ergebnis : { fehler: "eval: " + JSON.stringify(a).slice(0, 300) };
    } catch (e) {
        erg = { fehler: String((e && e.message) || e).split("\n")[0].slice(0, 400) };
    }
    console.log("FELL-HAUSHALT " + JSON.stringify(erg));
    fs.writeFileSync(aus, JSON.stringify(erg, null, 1));
}
// das Urteil (haar.K5#1): die Herde steht (8 Wölfe), nah (≤ 8 m) zeichnet jeder Wolf Strähnen und Schale, fern (≥ 40 m) keiner — die
// Haut trägt —, und alle Klassen tier* zusammen ≤ 30 Befehle über alle Pässe (der Haushalt der Klasse tier, spec/profiband/haushalt.json)
function fellHaushaltUrteil(e) {
    if (!e) return { gruen: false, zahl: "keine Zeile FELL-HAUSHALT" };
    if (e.fehler) return { gruen: false, zahl: "Lauf: " + e.fehler };
    const F = e.fell || [];
    const nah = F.filter((x) => x[0] <= 8);
    const fern = F.filter((x) => x[0] >= 40);
    const rot = [];
    if (!(e.herde >= 8)) rot.push("die Herde steht nicht (" + e.herde + " von 8)");
    if (!(nah.length && nah.every((x) => x[1] === true && x[2] > 0))) rot.push("nah ohne Strähnen");
    if (!(fern.length && fern.every((x) => x[1] === false))) rot.push("fern mit Strähnen");
    if (!(e.tierCmd <= 30)) rot.push("tier " + e.tierCmd + " Befehle");
    return {
        gruen: !rot.length,
        zahl: "Herde " + e.herde + ", Fell an je Abstand " + F.map((x) => x[0] + " m " + (x[1] ? "an" : "aus")).join(" · ") + " · tier " + e.tierCmd + " Befehle (" +
            (e.klassen || []).map((k) => k[0] + " " + k[1]).join(", ") + ")" + (rot.length ? " · ROT " + rot.join(", ") : "") + " (Soll nah an, fern aus, ≤ 30 Befehle)",
    };
}
const FELL_HAUSHALT_BEFEHL = ["node", "-e", "(" + fellHaushaltLauf + ")()", "{AUS}", "{PORT}", String(fellHaushaltSzene)];

// DIE ROH-AUSGABE der Welt-Probe der Gruppe II am main 25ac4c0c (01.11., Cloud, headless): die Proben der Stationen urteilen sie und ihre Mutanten
const WELT_ROH2 = {"fische": {"bach": [-309.768, -822.525], "stroemungMs": 1.027, "vor": {"fische": 0, "mitStroemung": 0, "ausrichtung": null, "klassen": []}, "umgekehrt": {"fische": 0, "mitStroemung": 0, "ausrichtung": null, "klassen": []}, "kontrolle": 0}, "bestaeuber": {"orte": [[-320.4, -1085.6, 0.623, 48, 77, 0], [-320.4, -1045.6, 0.576, 38, 66, 0], [-320.4, -1005.6, 0.241, 14, 58, 0], [-280.4, -1085.6, 0.821, 46, 56, 0], [-280.4, -1045.6, 0.829, 68, 82, 0], [-280.4, -1005.6, 0.441, 30, 68, 0], [-240.4, -1085.6, 0.743, 52, 70, 0], [-240.4, -1045.6, 0.667, 50, 75, 0], [-240.4, -1005.6, 0.31, 18, 58, 0]], "kontrolle": 11, "r": null}};
const weltRoh2 = (name, aendern) => "WELTPROBE " + name + " " + JSON.stringify(aendern(JSON.parse(JSON.stringify(WELT_ROH2[name]))));
// die Form der Zeile FELL-HAUSHALT, gefüllt mit den Zahlen des Spikes w4-stationen-a (31.10., main 94c079cb, swiftshader ohne Wurf: tier:wolf 29
// + tier-satz 3 = 32 Befehle; der Fell-Schalter nach FELL_BILDSCHIRM um 8–12 m) — keine Messung dieser Probe, die steht an der GTX aus
const FELL_ROH = {"herde": 8, "fell": [[4.1, true, 212], [8.2, true, 212], [15.3, false, 212], [25.6, false, 212], [40.2, false, 212], [60.4, false, 212], [90.1, false, 212], [130.3, false, 212]], "tierCmd": 32, "klassen": [["tier:wolf", 29, {"haupt": 29}], ["tier-satz", 3, {"haupt": 3}]], "gesamt": null};
const fellRoh = (aendern) => "[linse-gpu] nvidia/pascal\nFELL-HAUSHALT " + JSON.stringify(aendern(JSON.parse(JSON.stringify(FELL_ROH))));

// DIE PROBEN von haar.K3 (die Zeile HAAR-WIND): HAAR_WIND_ROH ist die Messung am main 25ac4c0c (01.11., Cloud, swiftshader, über
// `punkte.cjs run --farm`), die Mutanten die Schlupflöcher der Staffel
const HAAR_WIND_ROH = {"pixel": 7135, "seite": 0, "schirm": [640, 360], "rauschen": 0, "bilder": [[5.212, 20.849, 1], [5.322, 0.024, 1], [5.431, 0.008, 1], [5.54, 0.052, 1], [5.647, 0, 1], [0, 0.233, 0], [0, 0.044, 0], [0, 0.001, 0], [0, 0.001, 0], [0, 0.052, 0], [6.252, 0.559, 1], [6.344, 0.123, 1], [6.434, 0.058, 1], [6.52, 0.011, 1], [6.602, 0.001, 1], [0, 0.346, 0], [0, 0, 0], [0, 0, 0], [0, 0.08, 0], [0, 0.001, 0]], "r": 0.079, "bewegungAn": 0.093, "bewegungAus": 0.076};
const haarWindRoh = (aendern) => "[linse-gpu] google/swiftshader\nHAAR-WIND " + JSON.stringify(aendern(JSON.parse(JSON.stringify(HAAR_WIND_ROH))));
const HAAR_WIND_PROBEN = [
    { name: "die Messung am main 25ac4c0c (das Haar starr)", stdout: haarWindRoh((x) => x), gruen: false },
    { name: "das Haar weht im Wind und ruht ohne ihn", stdout: haarWindRoh((x) => Object.assign(x, { bewegungAn: 3.1, bewegungAus: 0.2, r: 0.91 })), gruen: true },
    { name: "ein Vertex-Sinus ohne Feld (bewegt sich ohne Wind gleich)", stdout: haarWindRoh((x) => Object.assign(x, { bewegungAn: 3.1, bewegungAus: 3.0, r: 0.04 })), gruen: false },
    { name: "das Haar nicht im Bild", stdout: haarWindRoh(() => ({ fehler: "das Haar trägt 73 Pixel im Bild (< 200)", pixel: 73 })), gruen: false },
];

// DAS TIER IM BILD-KEGEL (Vorarbeiter 10, 17.11.; GTX 7de938ab: tiere.K2#2 tier:wolf 110 px bei 4 Wölfen ≤ 4 m am Riss, die Radeon am
// selben Kopf 6 995 px; tiere.K3#2 tier-Pixel 20/8/101/104 statt 2 669/1 081/5 775/3 407): ein Klassen-Maß, dessen Tier nicht vor der
// Kamera steht, urteilt die Pose, nie das Tier. Nach dem Schuss (die Welt ruht zwischen den Befehlen, der Schuss hält die Tiere an
// ihrem Ort — werkbank `bild`, `__halten` tiere) liest die Probe je Tier, ob seine Mitte im Kegel der Kamera des Schusses steht (NDC
// |x|, |y| ≤ 1 vor dem Auge, das Blickfeld des Spiels), seinen Abstand und wie das Spiel es zeichnet: als Leib (Klasse `tier:<art>`)
// oder im Satz (`tier-satz`, ohne Art — `_tickTierSatz`), sichtbar oder nicht. Bleibt die Klasse einer Art unter ihrem Soll und
// steht eines ihrer Tiere nicht im Kegel (oder fehlt), sagt der Läufer MESSORT (UNGEMESSEN beim Namen, nie ROT, nie GRÜN); stehen
// alle im Kegel, bleibt das Urteil der Linse, und die Zahl nennt, wie das Spiel sie zeichnete (Leib/Satz/unsichtbar).
const TIER_KEGEL_JS =
    "const s = r.state, c = s.camera.clone(); c.aspect = 1920 / 1080; c.position.set(K[0], K[1], K[2]); c.lookAt(K[3], K[4], K[5]); c.updateMatrixWorld(true); c.updateProjectionMatrix(); return { tiere: s.creatures.map((t) => { const u = t.userData, p = t.position.clone(); p.y += 0.5 * (t.scale.x || 1); const n = p.clone().project(c), d = p.distanceTo(c.position); return { seele: u.soul, d: +d.toFixed(2), ndc: [+n.x.toFixed(2), +n.y.toFixed(2)], kegel: n.z < 1 && Math.abs(n.x) <= 1 && Math.abs(n.y) <= 1, satz: !!u._satz, sichtbar: t.visible !== false }; }) };";
function tierKegelFehlt(T, j, seelen, soll) {
    const K = (j && j.klasse && j.klasse.klassen) || {};
    const t = (T && T.tiere) || [];
    return seelen
        .filter((a) => ((K["tier:" + a] || {}).pixel || 0) < soll)
        .map((a) => [a, t.filter((x) => x.seele === a)])
        .filter(([, m]) => !m.length || m.some((x) => !x.kegel))
        .map(([a, m]) => a + " " + (m.length ? m.map((x) => x.d + " m ndc " + x.ndc.join("/")).join(", ") : "fehlt"));
}
const tierKegelZahl = (T, seelen) =>
    !T || !Array.isArray(T.tiere)
        ? " · ohne TIERE-Zeile"
        : " · im Kegel " +
          seelen
              .map((a) => {
                  const m = T.tiere.filter((x) => x.seele === a);
                  const n = (f) => m.filter(f).length;
                  return a + " " + n((x) => x.kegel) + "/" + m.length + (n((x) => x.satz) ? " Satz " + n((x) => x.satz) : "") + (n((x) => !x.sichtbar) ? " unsichtbar " + n((x) => !x.sichtbar) : "");
              })
              .join(", ");
// die Zeilen der Probe nach dem Schuss: Kamera aus der JSON-Zeile in `$<kv>`, die Abnahme an `$A`; die Marke nur, wo das Maß reißt
const tierKegelZeilen = (kv, seelen, soll) => [
    `KAM=$(node -e 'console.log(JSON.parse(process.argv[1]).kamera.join(","))' "$${kv}")`,
    `T=$(node scripts/werkbank.cjs eval "const K = [$KAM]; ${TIER_KEGEL_JS}" | erg); echo "TIERE $T"`,
    `node -e 'const fs = require("fs"); const L = (f) => { try { return JSON.parse(f); } catch (_e) { return null; } }; const f = (${tierKegelFehlt})(L(process.argv[1]), L(fs.existsSync(process.argv[2]) ? fs.readFileSync(process.argv[2], "utf8") : "null"), process.argv[3].split(","), +process.argv[4]); if (f.length) console.log("@@PUNKTE@@ MESSORT nicht im Bild-Kegel der Pose: " + f.join(" · "));' "$T" "$A" ${seelen.join(",")} ${soll}`,
];
// die Roh-Zeilen der GTX-Fahrt am 7de938ab (OMEN, 11:13–11:14) — die Proben der Familie
const K2_MAHL = '  ✅ mahl      {"riss":{"quote":{"einWolf":{"jagden":0,"risse":0,"erschoepft":0},"rudel":{"jagden":5,"risse":1,"erschoepft":4,"hp0":168},"kitz":{"jagden":0,"risse":0,"erschoepft":0}},"rissS":51.8,"fleisch0":56.5,"fleischEnde":0,"fressS":121,"gaeste":[{"seele":"fuchs","kommtS":20,"frissS":37.2},{"seele":"baer","kommtS":17.5,"frissS":35.76}]}}';
const K2_REVIER = 'REVIER {"ort":"wald","kamera":[60.38,91.38,-3.14,52.48,89.66,-4.4],"klasse":"wald","rissS":17.6,"fressen":3,"nah":4,"woelfe":4}';
const tiereZeile = (l) => "TIERE " + JSON.stringify({ tiere: l.map(([seele, d, x, kegel, satz]) => ({ seele, d, ndc: [x, 0.1], kegel, satz: !!satz, sichtbar: true })) });
const k2Abnahme = (px) => ({ ok: true, bild: { w: 1920, h: 1080 }, klasse: { klassen: { "tier:wolf": { pixel: px } } }, zeile: "ABNAHME GRÜN" });
const k3Abnahme = (px) => ({ ok: true, bild: { w: 1920, h: 1080 }, klasse: { klassen: Object.fromEntries(["wolf", "fuchs", "baer", "wesen"].map((a, i) => ["tier:" + a, { pixel: px[i] }])) }, zeile: "ABNAHME GRÜN" });

const stationen = [
    {
        kriterium: "mensch.K3",
        staffel: 1,
        geraet: "headless",
        // die Wege der Bewohner im Start-Dorf am echten Kreatur-Takt (Kontakt-Mechanik, Null-Renderer, R3; Präzedenz Siedlung K1)
        befehl: ["node", "scripts/diag-kreatur-takt.cjs", "--proben", "bewohner"],
        env: { KREATUR_TAKT_PORT: "{PORT}" },
        gpu: false,
        zeit: false,
        minuten: 8,
        urteil: (j, lauf) => {
            const z = jsonZeile(lauf.stdout, /^\s*(✅|❌) bewohner\s/);
            if (!z) return { gruen: false, zahl: "keine Zeile der Probe bewohner (Exit " + lauf.exit + ")" };
            if (z.fehler) return { gruen: false, zahl: "Probe-Fehler: " + z.fehler };
            const w = z.wege || {};
            const gruen = w.wandN === 0 && w.durch > 0 && w.tuer === w.durch && z.huellen === z.haeuser && z.haeuser > 0;
            return {
                gruen,
                zahl:
                    "Durchdringung " + w.wandN + ", Tür " + w.tuer + "/" + w.durch + ", Hüllen " + z.huellen + "/" +
                    z.haeuser + ", Gangzeit auf Wegen " + w.aufWeg,
            };
        },
        pfad: [
            "stamm/siedlung-*.js",
            "stamm/kreatur-*.js",
            "stamm/koerper-*.js",
            "stamm/gelaende-kollision.js",
            "stamm/daten.js",
            "koerper-core.js",
            "fachwerk-core.js",
            "scripts/diag-kreatur-takt.cjs",
            "scripts/lib/kreatur-proben.cjs",
            "scripts/lib/welt-boot.cjs",
        ],
        quelle: "1 = 0 Durchdringung und Eintritt zu 100 % über die Tür im Start-Dorf",
    },
    {
        kriterium: "mensch.K3",
        staffel: 2,
        geraet: "headless",
        // die Wege einer Stadt am echten Kreatur-Takt (Null-Renderer, R3): am Messort `stadt` des Profi-Bands
        // (spec/profiband/haushalt.json) gründet die Probe bewohner das Wort des Spielers mit 30 Häusern (nH ≥ 27), 24
        // Spielstunden mit der Uhr des Spiels; je Takt jeder Leib als Kapsel — Steckenbleiber (ein Ziel, < 1 m in 5
        // Spielminuten), Gangzeit auf Wegen, Weg je Bewohner, Berührung zweier Kapseln, Durchdringung und Tür wie Staffel 1
        befehl: ["node", "scripts/diag-kreatur-takt.cjs", "--proben", "bewohner"],
        env: { KREATUR_TAKT_PORT: "{PORT}" },
        gpu: false,
        zeit: false,
        minuten: 10,
        urteil: (j, lauf) => {
            const z = probeZeile(lauf.stdout, "bewohner");
            if (!z) return { gruen: false, zahl: "keine Zeile der Probe bewohner (Exit " + lauf.exit + ")" };
            const st = z.stadt || {};
            const w = st.wege;
            if (z.fehler || st.fehler || !w) return { gruen: false, zahl: "Probe-Fehler: " + (z.fehler || st.fehler || "keine Stadt") };
            const gruen =
                st.haeuser >= 27 &&
                w.steckenN === 0 &&
                w.aufWeg >= 0.85 &&
                w.kurzN === 0 &&
                w.streckeMin >= 100 &&
                w.beruehrN === 0 &&
                w.wandN === 0 &&
                w.durch > 0 &&
                w.tuer === w.durch;
            return {
                gruen,
                zahl:
                    "Stadt " + st.haeuser + " Häuser: Steckenbleiber " + w.steckenN + ", Gangzeit auf Wegen " + w.aufWeg +
                    ", Strecke min " + w.streckeMin + " m, Berührung " + w.beruehrN + ", Durchdringung " + w.wandN +
                    ", Tür " + w.tuer + "/" + w.durch,
            };
        },
        pfad: [
            "stamm/siedlung-*.js",
            "stamm/kreatur-*.js",
            "stamm/koerper-*.js",
            "stamm/gelaende-kollision.js",
            "stamm/daten.js",
            "koerper-core.js",
            "fachwerk-core.js",
            "scripts/diag-kreatur-takt.cjs",
            "scripts/lib/kreatur-proben.cjs",
            "scripts/lib/welt-boot.cjs",
            "spec/profiband/haushalt.json",
        ],
        quelle:
            "2 = 24 h ohne Steckenbleiber in einer Stadt, Gangzeit auf Wegen ≥ 0,85, ≥ 100 m Weg je Bewohner und Tag, Ausweichen ohne Berührung",
    },
    {
        kriterium: "mensch.K2",
        staffel: 1,
        geraet: "headless",
        // der Tag der Bewohner im Zeitraffer der Spieler-Uhr (`_uhrSetzen`, 24 Spielstunden) am echten Bewohner-Takt — die
        // Tagesablauf-Mechanik (R3), gemessen wie M32 headless (bericht/2210-messschuld-6cfce.md § M32 K2). Strenger als die
        // Staffel: jeder Bewohner ≥ 0,9 (trefferMin, das Soll der Linse); das Schlupfloch Teleport fällt an sprungN, der
        // Plan muss bei gleichem Samen bit-gleich sein.
        befehl: ["node", "scripts/diag-kreatur-takt.cjs", "--proben", "bewohner"],
        env: { KREATUR_TAKT_PORT: "{PORT}" },
        gpu: false,
        zeit: false,
        minuten: 8,
        urteil: (j, lauf) => {
            const z = probeZeile(lauf.stdout, "bewohner");
            if (!z) return { gruen: false, zahl: "keine Zeile der Probe bewohner (Exit " + lauf.exit + ")" };
            if (z.fehler) return { gruen: false, zahl: "Probe-Fehler: " + z.fehler };
            const gruen =
                z.planGleich === true &&
                z.leiber > 0 &&
                typeof z.trefferMin === "number" &&
                z.trefferMin >= 0.9 &&
                sprungVon(z) === 0;
            return {
                gruen,
                zahl:
                    "Soll-Orte über 24 Spielstunden min " + z.trefferMin + " (" + (z.leiber - z.unterN) + "/" +
                    z.leiber + " ≥ 0,9), Plan bit-gleich " + z.planGleich + ", Schmiede 10/2 Uhr " + z.schmiede10 +
                    "/" + z.schmiede2 + ", Sprünge " + sprungVon(z),
            };
        },
        pfad: [
            "stamm/siedlung-*.js",
            "stamm/kreatur-*.js",
            "stamm/koerper-*.js",
            "stamm/gelaende-kollision.js",
            "stamm/bild-himmel.js",
            "stamm/daten.js",
            "koerper-core.js",
            "fachwerk-core.js",
            "scripts/diag-kreatur-takt.cjs",
            "scripts/lib/kreatur-proben.cjs",
            "scripts/lib/welt-boot.cjs",
        ],
        quelle: "1 = ein Bewohner trifft ≥ 0,9 seiner Soll-Orte über 24 Spielstunden",
    },

    // ── breite.mensch ── gate:kreatur-takt, die Probe zielplan an der Metropole (Null-Renderer, Messort stadt-voll des Profi-Bands,
    // „dorf 7 300“; w28-ziel-plan, der Breite-Richter der Staffel Breite §5: „Bewohner folgen Tagesplänen mit Zielen (Arbeit,
    // Markt, Hafen, Heimweg) — beobachtbar, je Ziel ein Ort“): ein Tag an fünf Stunden (6 · 10 · 13 · 18 · 23 Uhr), der Sprung der
    // Uhr stellt jeden, wo sein Tag ihn sieht, dann 5 s Takt. DER RICHTER LIEST DEN PLAN, nie die Liste des Wirts und nie das
    // Soll des Kerns (mensch.K2#1 urteilt am Soll von `tagesPlan` selbst — ein Plan „steh vor deiner Tür“ bestünde es): die Orte
    // sind die Türen der Slots mit ihrer Rolle, der Platz, die Äcker; das Ziel jedes Bewohners fällt in den Ort, in dem es liegt,
    // und passt zur Stunde (nachts das eigene Haus oder die Nachtschicht, zur Arbeit ein Werk-Ort — wer in einem Haus mit Rolle
    // wohnt: ein Haus seiner Rolle —, mittags ein Werk-Ort oder der eigene Tisch, abends jeder Ort). Soll: ≥ 200 Bewohner, zu
    // jeder Stunde ≤ 5 % ohne Ziel (das Ziel passt nicht, oder er kommt nicht voran), um 10 Uhr ≥ 50 % am Werk-Ort angekommen,
    // und JEDE Rolle des Plans hat einen Ort, den ein Fremder am Tag erreicht (eine neue Rolle der Stadt-Grammatik ohne Besucher
    // ist ROT beim Namen). An main 4e2df19b ROT: um 10 Uhr 63,9 % ohne Ziel (der Beruf wählte Platz, Acker oder die eigene Tür),
    // 34,5 % am Werk-Ort, Ziel-Orte 47/58; am Zweig w28-ziel-plan 3,0 %, 89,5 %, 58/58.
    {
        kriterium: "breite.mensch",
        breite: true,
        staffel: 1,
        geraet: "headless",
        befehl: ["node", "scripts/diag-kreatur-takt.cjs", "--proben", "zielplan", "--ort", "stadt-voll"],
        env: { KREATUR_TAKT_PORT: "{PORT}" },
        gpu: false,
        zeit: false,
        minuten: 4,
        urteil: (j, lauf) => {
            const z = probeZeile(lauf.stdout, "zielplan");
            if (!z) return { gruen: false, zahl: "keine Zeile der Probe zielplan (Exit " + lauf.exit + ")" };
            if (z.fehler || !z.je) return { gruen: false, zahl: "Probe-Fehler: " + (z.fehler || "kein Tag") };
            const H = ["6", "10", "13", "18", "23"];
            const ohne = H.map((h) => (z.je[h] && typeof z.je[h].ohne === "number" ? z.je[h].ohne : 1));
            const am10 = (z.je["10"] || {}).am;
            const rollen = Object.entries(z.rollen || {});
            const leer = rollen.filter(([, v]) => !(v[0] > 0)).map(([r]) => r);
            const gruen = z.gesamt >= 200 && ohne.every((o) => o <= 0.05) && am10 >= 0.5 && rollen.length > 0 && !leer.length;
            const pz = (v) => Math.round(v * 1000) / 10 + " %";
            return {
                gruen,
                zahl:
                    z.gesamt + " Bewohner: ohne Ziel " + H.map((h, i) => h + " Uhr " + pz(ohne[i])).join(" · ") + ", um 10 Uhr am Werk-Ort " +
                    pz(am10 || 0) + ", Ziel-Orte " + z.zielOrte + "/" + z.orte +
                    (leer.length ? ", Rollen ohne Ziel-Ort: " + leer.join(", ") : rollen.length ? ", jede der " + rollen.length + " Rollen ein Ziel" : ", der Plan trägt keine Rolle"),
            };
        },
        proben: [
            { name: "der Kopf w28-ziel-plan (stadt-voll)", gruen: true, stdout: "  ✅ zielplan  {\"haeuser\":300,\"gesamt\":1083,\"je\":{\"6\":{\"am\":0.4,\"unterwegs\":0,\"ohne\":0.03,\"wer\":[]},\"10\":{\"am\":0.895,\"unterwegs\":0,\"ohne\":0.03,\"wer\":[]},\"13\":{\"am\":0.91,\"unterwegs\":0,\"ohne\":0.022,\"wer\":[]},\"18\":{\"am\":0.4,\"unterwegs\":0,\"ohne\":0.017,\"wer\":[]},\"23\":{\"am\":0.4,\"unterwegs\":0,\"ohne\":0.003,\"wer\":[]}},\"zielOrte\":58,\"orte\":58,\"rollen\":{\"kirche\":[1,1],\"gasthaus\":[1,1],\"scheune\":[6,6],\"schmiede\":[1,1],\"burg\":[1,1]},\"bruchN\":0,\"bruch\":[]}\n" },
            { name: "main 4e2df19b: um 10 Uhr stehen zwei von drei vor ihrer Tür", gruen: false, stdout: "  ❌ zielplan  {\"haeuser\":300,\"gesamt\":1083,\"je\":{\"6\":{\"am\":0.4,\"unterwegs\":0,\"ohne\":0.03,\"wer\":[]},\"10\":{\"am\":0.345,\"unterwegs\":0,\"ohne\":0.639,\"wer\":[]},\"13\":{\"am\":0.4,\"unterwegs\":0,\"ohne\":0.489,\"wer\":[]},\"18\":{\"am\":0.4,\"unterwegs\":0,\"ohne\":0.03,\"wer\":[]},\"23\":{\"am\":0.4,\"unterwegs\":0,\"ohne\":0.003,\"wer\":[]}},\"zielOrte\":47,\"orte\":58,\"rollen\":{\"kirche\":[1,1],\"gasthaus\":[1,1],\"scheune\":[4,6],\"schmiede\":[1,1],\"burg\":[1,1]},\"bruchN\":0,\"bruch\":[]}\n" },
            { name: "die Mutante: kein Bewohner trägt einen Plan", gruen: false, stdout: "  ❌ zielplan  {\"haeuser\":300,\"gesamt\":1083,\"je\":{\"6\":{\"am\":0.4,\"unterwegs\":0,\"ohne\":0.8,\"wer\":[]},\"10\":{\"am\":0.18,\"unterwegs\":0,\"ohne\":0.82,\"wer\":[]},\"13\":{\"am\":0.4,\"unterwegs\":0,\"ohne\":0.82,\"wer\":[]},\"18\":{\"am\":0.4,\"unterwegs\":0,\"ohne\":0.02,\"wer\":[]},\"23\":{\"am\":0.4,\"unterwegs\":0,\"ohne\":0.82,\"wer\":[]}},\"zielOrte\":1,\"orte\":58,\"rollen\":{\"kirche\":[0,1],\"gasthaus\":[0,1],\"scheune\":[0,6],\"schmiede\":[0,1],\"burg\":[0,1]},\"bruchN\":0,\"bruch\":[]}\n" },
            { name: "jeder Plan nennt den Platz: Rollen ohne Ziel-Ort", gruen: false, stdout: "  ❌ zielplan  {\"haeuser\":300,\"gesamt\":1083,\"je\":{\"6\":{\"am\":0.4,\"unterwegs\":0,\"ohne\":0.0,\"wer\":[]},\"10\":{\"am\":0.92,\"unterwegs\":0,\"ohne\":0.04,\"wer\":[]},\"13\":{\"am\":0.4,\"unterwegs\":0,\"ohne\":0.04,\"wer\":[]},\"18\":{\"am\":0.4,\"unterwegs\":0,\"ohne\":0.0,\"wer\":[]},\"23\":{\"am\":0.4,\"unterwegs\":0,\"ohne\":0.0,\"wer\":[]}},\"zielOrte\":1,\"orte\":58,\"rollen\":{\"kirche\":[0,1],\"gasthaus\":[0,1],\"scheune\":[0,6],\"schmiede\":[1,1],\"burg\":[0,1]},\"bruchN\":0,\"bruch\":[]}\n" },
            { name: "alle gehen, keiner kommt an (um 10 Uhr 20 % am Werk-Ort)", gruen: false, stdout: "  ❌ zielplan  {\"haeuser\":300,\"gesamt\":1083,\"je\":{\"6\":{\"am\":0.4,\"unterwegs\":0,\"ohne\":0.03,\"wer\":[]},\"10\":{\"am\":0.2,\"unterwegs\":0,\"ohne\":0.03,\"wer\":[]},\"13\":{\"am\":0.4,\"unterwegs\":0,\"ohne\":0.02,\"wer\":[]},\"18\":{\"am\":0.4,\"unterwegs\":0,\"ohne\":0.02,\"wer\":[]},\"23\":{\"am\":0.4,\"unterwegs\":0,\"ohne\":0.0,\"wer\":[]}},\"zielOrte\":58,\"orte\":58,\"rollen\":{\"kirche\":[1,1],\"gasthaus\":[1,1],\"scheune\":[6,6],\"schmiede\":[1,1],\"burg\":[1,1]},\"bruchN\":0,\"bruch\":[]}\n" },
            { name: "ein Dorf statt der Stadt (123 Bewohner)", gruen: false, stdout: "  ❌ zielplan  {\"haeuser\":300,\"gesamt\":123,\"je\":{\"6\":{\"am\":0.4,\"unterwegs\":0,\"ohne\":0.0,\"wer\":[]},\"10\":{\"am\":0.96,\"unterwegs\":0,\"ohne\":0.03,\"wer\":[]},\"13\":{\"am\":0.4,\"unterwegs\":0,\"ohne\":0.02,\"wer\":[]},\"18\":{\"am\":0.4,\"unterwegs\":0,\"ohne\":0.0,\"wer\":[]},\"23\":{\"am\":0.4,\"unterwegs\":0,\"ohne\":0.0,\"wer\":[]}},\"zielOrte\":15,\"orte\":15,\"rollen\":{\"kirche\":[1,1],\"gasthaus\":[1,1],\"scheune\":[6,6],\"schmiede\":[1,1],\"burg\":[1,1]},\"bruchN\":0,\"bruch\":[]}\n" },
            { name: "der Plan trägt keine Rolle (ein Ziel-Ort ohne Rollen wäre vakuös)", gruen: false, stdout: "  ❌ zielplan  {\"haeuser\":300,\"gesamt\":1083,\"je\":{\"6\":{\"am\":0.4,\"unterwegs\":0,\"ohne\":0.0,\"wer\":[]},\"10\":{\"am\":0.9,\"unterwegs\":0,\"ohne\":0.0,\"wer\":[]},\"13\":{\"am\":0.4,\"unterwegs\":0,\"ohne\":0.0,\"wer\":[]},\"18\":{\"am\":0.4,\"unterwegs\":0,\"ohne\":0.0,\"wer\":[]},\"23\":{\"am\":0.4,\"unterwegs\":0,\"ohne\":0.0,\"wer\":[]}},\"zielOrte\":1,\"orte\":1,\"rollen\":{},\"bruchN\":0,\"bruch\":[]}\n" },
        ],
        pfad: [
            "stamm/siedlung-*.js",
            "stamm/kreatur-*.js",
            "stamm/koerper-*.js",
            "stamm/gelaende-kollision.js",
            "stamm/daten.js",
            "koerper-core.js",
            "tetrapoda-core.js",
            "fachwerk-core.js",
            "scripts/diag-kreatur-takt.cjs",
            "scripts/diag-kreatur-leben.cjs",
            "scripts/lib/kreatur-proben.cjs",
            "scripts/lib/welt-boot.cjs",
            "spec/profiband/haushalt.json",
        ],
        quelle: "BREITE mensch = Bewohner folgen Tagesplänen mit Zielen (Arbeit, Markt, Hafen, Heimweg) — beobachtbar, je Ziel ein Ort",
    },
    {
        kriterium: "tiere.K1",
        staffel: 1,
        geraet: "headless",
        // (a) Kohäsion des Verbands am ECHTEN Wurf (`_kreaturWurf`, scheue Hirsche) wandernd und fliehend — Verband ist Mechanik
        // (R3: der Null-Renderer beweist Gesetz, Kontakt, Verband); die Probe herde der Kreatur-Linse (Q11), wie S6 (475a446a)
        // „bei jedem Push". Soll aus `messung`: wandernd ≥ 0,9, auf der Flucht ≥ 0,8; das Schlupfloch (klebende Glieder,
        // vakuöse Probe) fällt an Gliedern ≥ 3, Fluchtanteil ≥ 0,1, wandernd 0 Flucht.
        befehl: ["node", "scripts/diag-kreatur-takt.cjs", "--proben", "herde"],
        env: { KREATUR_TAKT_PORT: "{PORT}" },
        gpu: false,
        zeit: false,
        minuten: 3,
        urteil: (j, lauf) => {
            const z = probeZeile(lauf.stdout, "herde");
            if (!z) return { gruen: false, zahl: "keine Zeile der Probe herde (Exit " + lauf.exit + ")" };
            if (z.fehler) return { gruen: false, zahl: "Probe-Fehler: " + z.fehler };
            const V = z.verband || {};
            const W = V.wander || {};
            const F = V.flucht || {};
            const echt = Math.min(W.n, F.n) >= 3 && F.fluchtAnteil >= 0.1 && W.fluchtAnteil === 0;
            const gruen = echt && W.mittel >= 0.9 && F.fluchtMittel !== null && F.fluchtMittel >= 0.8;
            return {
                gruen,
                zahl:
                    "Kohäsion wandernd " + W.mittel + " (" + W.n + " Glieder), fliehend " + F.fluchtMittel + " (min " +
                    F.fluchtMin + ", in Flucht " + F.fluchtAnteil + ")",
            };
        },
        pfad: [
            "stamm/kreatur-*.js",
            "stamm/koerper-*.js",
            "stamm/gelaende-kollision.js",
            "stamm/daten.js",
            "tetrapoda-core.js",
            "gelaende-core.js",
            "scripts/diag-kreatur-takt.cjs",
            "scripts/lib/kreatur-proben.cjs",
            "scripts/lib/welt-boot.cjs",
        ],
        quelle: "1 = (a) Kohäsion an einem Gerät",
    },
    // ───────── tiere.K1 Staffel 2 — der Verband ganz (Zweig tiere-k1-s2, tetrapoda fluchtRadius: fernstes Glied + FURCHT_GESETZ.fluchtWegJeRadius Radien) ─────────
    // (a)–(d) der Probe herde am echten Kreatur-Takt, AUF DER KARTE (die Werkbank headless an der Weiche, `diag-kreatur-takt
    // --werkbank`; Port {PORT}+20000): (a) Kohäsion wandernd ≥ 0,9, fliehend ≥ 0,8; (b) Φ = |Σv̂|/N der laufenden Glieder (ab 1 m/s)
    // ≥ 0,8 über ≥ 60 Flucht-Takte; (c) der letzte Flüchter läuft ≤ 1,0 s nach dem ersten, ≥ 1 Glied aus zweiter Hand; (d) 600 s
    // neben einem fremden Verband derselben Art, beide fliehen ≥ 3 s, die Glieder des Gesetzes bleiben dieselben Leiber;
    // Schlupfloch: Glieder ≥ 3, Fluchtanteil ≥ 0,1, Fluchtweg je Glied ≥ 30 m. Dazu die Bild-Serie „Herde am Hang" in derselben
    // Werkbank (`herdeHang` oben): drei Ego-Schüsse aus dem Ausgabe-Pfad, der erste 40–50 m vom Auge zum Mittel der Herde, je
    // Schuss flieht die Herde (jedes Glied in Flucht), die Abnahme des Bilds hält, und sie steht als EIN Pulk im Bild (jedes
    // lebende Glied ≥ 20 Tier-Pixel in seinem Kreis, die Tier-Pixel EIN Fleck über einen Leib).
    {
        kriterium: "tiere.K1",
        staffel: 2,
        geraet: ["radeon", "gtx"],
        // DAS BUDGET DER SITZUNG (29.10.): die Probe herde läuft ihre Spiel-Sekunden am Kreatur-Takt (headless 37 s, DAUER_S der
        // Linse), dazu drei Schüsse — die Herde bleibt in der Welt (mutiert)
        // DER DECKEL (w4-proben-tempo2): GTX takt27b 94c079cb riss 33 s nach der Probe herde (15 s), Radeon 3ef20f9f 34,2 s; die drei
        // Schüsse jetzt mit `nurPixel` und dem PNG ohne Rückruf je Byte — Radeon 7521ca51 unter fremder Last riss 43 s nach der herde
        // (16 s). 41 s, über dem Gesetz der Zahl, bis die Schüsse der Herde fallen
        // DIE AUSNAHME (w12-proben-s): der Hang, an dem der Wurf trägt (das Geburts-Prädikat, `herdeSzene`), liegt an keinem Messort im
        // warmen Ring — die Suche in der Welt b62542c9: Wiese 312 m (6 757 von 7 351 Orten ohne 15–30°), Genesis 252 m, Dorf 264 m; die
        // drei Schüsse stehen dort im kalten Ring (Radeon b62542c9: die Probe herde 10,5 s, die Szene 0,1 s, Schuss 1 samt Ring 24–32 s,
        // Schuss 2 12–17 s, Schuss 3 7–15 s — gesamt 59 s und 69 s). Der Deckel je Karte in deckel.json
        probe: { sek: 41, befehl: [
            "node",
            "-e",
            "(" + knapp(herdeHang) + ")()",
            "{AUS}",
            "{PORT}",
            knapp(herdeSzene),
            knapp(herdePulk),
        ],  mutiert: true },
        gpu: true,
        zeit: false,
        minuten: 8,
        urteil: (j, lauf) => {
            const z = probeZeile(lauf.stdout, "herde");
            if (!z || z.fehler || !z.alarm || !z.id)
                return { gruen: false, zahl: "keine Zeile (a)–(d) der Probe herde (Exit " + lauf.exit + (z && z.fehler ? ": " + z.fehler : "") + ")" };
            const { wander: W, flucht: F } = z.verband;
            const [R, K, I] = [z.ausrichtung, z.alarm, z.id];
            const echt = Math.min(W.n, F.n, z.fremdN, ...I.fluchtS) >= 3 && F.fluchtAnteil >= 0.1 && W.fluchtAnteil === 0 && K.zweiteHand >= 1;
            const ad =
                echt && W.mittel >= 0.9 && F.fluchtMittel >= 0.8 && R.takte >= 60 && R.mittel >= 0.8 && K.letzterS !== null &&
                K.letzterS <= 1 && z.fluchtWegM >= 30 && !I.bruch;
            const S = (j && j.serie) || [];
            const sz = (j && j.szene) || {};
            const schuss = (x) =>
                !x.fehler && !!x.pulk && !x.pulk.fehler && x.glieder >= 3 && x.fliehen === x.glieder && x.pulk.glieder === x.glieder &&
                x.pulk.sichtbar === x.pulk.glieder && x.pulk.flecken === 1;
            const bild = S.length === 3 && S[0].abstand >= 40 && S[0].abstand <= 50 && S.every(schuss);
            const serie = !j
                ? "ohne Ergebnis in {AUS}"
                : j.fehler || sz.fehler
                  ? "ROT: " + (j.fehler || sz.fehler)
                  : (bild ? "GRÜN" : "ROT") + " am Hang " + (sz.hang ? sz.hang.neigung + "° " + sz.hang.x + "/" + sz.hang.z + (sz.hang.bestand != null ? " (Wald " + sz.hang.bestand + ", Wurf " + sz.wurf + ", Suche " + sz.hang.suchMs + " ms)" : "") : "?") + ", Flucht bei " + sz.fluchtBei +
                    " m: " + S.map((x) => x.abstand + " m " + x.fliehen + "/" + x.glieder + " fliehen" + (x.pulk ? ", " + x.pulk.sichtbar + " sichtbar, " + x.pulk.flecken +
                    " Fleck(en) (" + x.pulk.pixel + " px)" : "") + (x.fehler ? " " + x.fehler : "")).join(" · ");
            return {
                gruen: ad && bild,
                zahl:
                    "(a)–(d) auf der Karte " + (ad ? "GRÜN" : "ROT") + ": Kohäsion " + W.mittel + " / " + F.fluchtMittel + ", Φ " + R.mittel +
                    " über " + R.takte + " Takte, letzter Flüchter " + K.letzterS + " s (" + K.zweiteHand + " aus zweiter Hand), Fluchtweg " +
                    z.fluchtWegM + " m, ID 600 s " + (I.bruch ? "bricht nach " + I.bruch[0] + " s" : "hält") + " (Flucht " + I.fluchtS.join(" / ") +
                    " s) · Bild-Serie „Herde am Hang“ " + serie,
            };
        },
        pfad: [
            "stamm/kreatur-*.js",
            "stamm/koerper-*.js",
            "stamm/gelaende-kollision.js",
            "stamm/bild-*.js",
            "stamm/stoff-*.js",
            "stamm/vegetation-*.js",
            "stamm/gelaende-boden.js",
            "stamm/daten.js",
            "tetrapoda-core.js",
            "gelaende-core.js",
            "phyto-core.js",
            "scripts/diag-kreatur-takt.cjs",
            "scripts/lib/kreatur-proben.cjs",
            "scripts/lib/welt-boot.cjs",
            "scripts/werkbank.cjs",
            "scripts/lib/ausgabe-aufnahme.cjs",
            "scripts/lib/abnahme-urteil.cjs",
            "scripts/lib/kamera-nah.cjs",
            "scripts/lib/software-gpu.cjs",
            "stamm/dirigent-*.js",
            "stamm/dienst.js",
        ],
        quelle: "2 = (a)–(d) auf beiden Geräten mit der Bild-Serie „Herde am Hang“",
    },
    {
        kriterium: "tiere.K3",
        staffel: 1,
        geraet: "headless",
        // der Stand-Fuß gleitet nicht — Kontakt-Mechanik (R3), wie der Beleg die 1 frisch hält: gate:tier-gang, jede Gattung bei
        // v̂ 0,3 · 0,74 · 1,2 · 3,5 als Leib (auch unter Last) UND im Satz (jenseits `nahLeiber`: `_tierSatzGang`, gemessen am
        // Knochen-Puffer, wie der Knoten zeichnet — seit tiere-gang-tastgrad dort statt in der Probe tiersatz der Kreatur-Linse).
        // Gerichtet wird nur der Schlupf der Tiere (Staffel 1), nicht Mensch, Becken, Labor.
        befehl: ["node", "scripts/diag-tier-gang.cjs"],
        env: { TIER_GANG_PORT: "{PORT}" },
        gpu: false,
        zeit: false,
        minuten: 4,
        urteil: (j, lauf) => {
            const zeilen = (re) =>
                String(lauf.stdout || "")
                    .split(/\r?\n/)
                    .map((l) => re.exec(l))
                    .filter(Boolean)
                    .map((m) => ({ seele: m[2], vh: m[3], schlupf: m[4] === "null" ? null : Number(m[4]) }));
            const tiere = zeilen(/^\s*(✅|❌) (\S+)\s+v̂ (\S+) \S+ m\/s(?: \(.*\))? · Hüfte \S+ m · Stand \S+ · Schlupf (\S+)\s*$/);
            const satz = zeilen(/^\s*(✅|❌) satz (\S+)\s+v̂ (\S+) \S+ m\/s · Band \S+ · Hüfte \S+ m · Stand \S+ · Schlupf (\S+)\s*$/);
            const [gL, gS] = [tiere, satz].map((a) => new Set(a.map((t) => t.seele)).size);
            const gleiten = [...tiere, ...satz.map((t) => ({ ...t, seele: "satz " + t.seele }))].filter(
                (t) => !(t.schlupf !== null && t.schlupf <= 0.05)
            );
            const max = (a) => a.reduce((m, t) => (t.schlupf === null ? m : Math.max(m, t.schlupf)), 0);
            const gruen = tiere.length >= 16 && gL >= 4 && satz.length >= 16 && gS >= 4 && gleiten.length === 0;
            return {
                gruen,
                zahl:
                    "Schlupf des Stand-Fußes max " + max(tiere) + " in " + tiere.length + " Läufen als Leib (" + gL +
                    " Gattungen), max " + max(satz) + " in " + satz.length + " im Satz (" + gS + " Gattungen)" +
                    (gleiten.length ? ", über 0,05: " + gleiten.map((t) => t.seele + " v̂ " + t.vh).join(" · ") : ""),
            };
        },
        pfad: [
            "stamm/kreatur-*.js",
            "stamm/koerper-*.js",
            "stamm/stoff-instanz.js",
            "stamm/gelaende-kollision.js",
            "stamm/daten.js",
            "tetrapoda-core.js",
            "koerper-core.js",
            "gelaende-core.js",
            "scripts/diag-tier-gang.cjs",
            "scripts/lib/welt-boot.cjs",
        ],
        quelle: "1 = der Fuß steht (Schlupf ≤ 0,05)",
    },
    // ───────── tiere.K3#2 — der Gang aus Fr in Welt (Leib und Satz) und Labor, am Querhang, im Bild aus 10 m (tiere-gang-tastgrad) ─────────
    // Kern: gate:tier-gang — je Gattung bei v̂ 0,3 · 0,74 · 1,2 · 3,5 Fußfolge und Tastgrad im Band als Leib, im Satz (jenseits
    // `nahLeiber`, gemessen am Knochen-Puffer, wie der Knoten zeichnet) und im Labor; Welt − Labor und Satz − Labor ≤ 0,05 Zyklus
    // über die Phasen (das Aufsetzen je Fuß); die Kreuz-Probe Stimmung × Tempo im lateinischen Quadrat (die Welt-Zeilen tragen
    // Freude · Furcht · Trauer · Jagd), unter Last (30 fps, Raten-Leiter) der Schlupf — dazu gate:kreatur-takt querhang (Hang
    // 20–30° der Welt und Rampe 29,9°: Bein-Lot ≤ 10°, Schlupf ≤ 0,05). Bild: die Gang-Bühne (die vier Gattungen im Schritt
    // v̂ 0,5 nebeneinander auf dem Boden der Welt, der Loop ruht, der Lebenszyklus der Fauna hält — kein Hunger-Tod im Schuss)
    // aus 10 m im Profil; je Tier drei Füße am Boden (BUEHNE-Zeile,
    // derselbe Aufsetz-Punkt wie gate:tier-gang), jede Gattung im Bild (`--klasse '^tier:'`). Ports: save-server {PORT},
    // tier-gang {PORT}+10000, Werkbank {PORT}+20000, Kreatur-Linse {PORT}+30000.
    // IN DER SITZUNG (29.10.): gate:tier-gang und der Querhang sind Mechanik in je eigener Null-Welt (headless, ohne Karte) — sie
    // laufen NEBEN der Bühne der Sitzung (zugleich, ihre Zeilen danach), nie vor ihr; die Bühne räumt die Tiere (mutiert).
    // OFFEN (w4-stationen-schnell-b; GTX b4bcf19c 47,5 s): die Probe dauert so lange wie gate:tier-gang (lokal allein 37,6 s, neben dem
    // Querhang 49,4 s; der Querhang 27,4 s, davon 17 s seine Null-Welt, die Prüfbühne kommt als fremde Welt durch die Tür). Im tier-gang
    // trägt das Körper-Studio (der menschliche Gang, kein Teil von tiere.K3) 10,5 s: ein Schalter `--tiere` maß lokal 40,8 / 39,8 → 27,3 s
    // bei byte-gleichen 90 Tier-Zeilen — ungebaut, die Wachstums-Wand von scripts/ verlangt seine ~47 Atome gestrichen
    // DAS ZIEL IST EIN TIER (richter-hand 13.11.): seit w28-linse-wahr (1b081d73, ausgabe-aufnahme `zielGestalt`) ist ein benanntes
    // Ziel ohne Gestalt binnen 1,5 m ROT — die Bühne zielte auf die Mitte der vier (Lücke, nächstes Tier 1,78 m: „gang fehlt",
    // tier-Pixel 0/0/0/0 an 350e6b11 und 1cd1c408); Auge und Ziel stehen jetzt am Tier nächst der Mitte, die Pose bleibt das Profil aus 10 m
    {
        kriterium: "tiere.K3",
        staffel: 2,
        geraet: ["radeon", "gtx"],
        probe: { sek: 90, befehl: [
            "bash",
            "-c",
            [
                "A=$(printf %s '{AUS}' | tr '\\\\' /); B=\"${A%.json}\"",
                "S=$(( {PORT} )); W=$(( {PORT} + 20000 )); export WERKBANK_PORT=$W",
                "( TIER_GANG_PORT=$(( {PORT} + 10000 )) node scripts/diag-tier-gang.cjs; echo \"TIER-GANG EXIT=$?\" ) > \"$B-tiergang.out\" 2>&1 &",
                "( KREATUR_TAKT_PORT=$(( {PORT} + 30000 )) node scripts/diag-kreatur-takt.cjs --proben querhang; echo \"QUERHANG EXIT=$?\" ) > \"$B-querhang.out\" 2>&1 &",
                "node scripts/werkbank.cjs fenster 1920 1080 > /dev/null 2>&1",
                "erg() { node -e 'const t = require(\"fs\").readFileSync(0, \"utf8\"); console.log(JSON.stringify(JSON.parse(t.slice(t.indexOf(\"{\"))).ergebnis))'; }",
                "G=$(node scripts/werkbank.cjs eval 'const s = r.state, pm = s.playerMesh.position, h = (x, z) => r.getTerrainHeightAt(x, z), V = () => new window.THREE.Vector3(); r.setGameMode(\"pfad\"); for (const c of [...s.creatures, ...s.leichname]) r.removeCreature(c); s.renderer.setAnimationLoop(null); s.faunaLifecycle.lastTick = 1e12; const z0 = pm.z + 24; const tiere = [\"wolf\", \"fuchs\", \"baer\", \"wesen\"].map((seele, n) => { const x0 = pm.x - 5 + n * 3.4; s.maxCreatures = Math.max(s.maxCreatures || 0, s.creatures.length + 4); const c = r.spawnCreatureAt(x0, h(x0, z0) + 0.3, z0, \"happy\", seele, { precise: true, bodySize: 1 }); c.userData.task = { name: \"wait\", args: {}, since: 0 }; c.userData.emotions = null; c.rotation.set(0, Math.PI / 2, 0); c.userData._animFade = 1; const tb = c.userData._tierBaum, T = tb.teile, P = [T.flP, T.frP, T.hlP, T.hrP]; r._tierBaumNeutralStance(c); c.updateMatrixWorld(true); const lokal = P.map((p) => { const w = V().setFromMatrixPosition(p.matrixWorld); w.y = c.position.y; return p.worldToLocal(w); }); const hl = V().setFromMatrixPosition(T.legHL.matrixWorld).y - c.position.y; const v = 0.5 * Math.sqrt(-s.gravity * tb.beinL * (c.scale.x || 1)); c.position.x = x0 - v * 4.3; for (let i = 0, t = 0; i < 258 + n * 7; i++) { c.position.x += v / 60; const y = h(c.position.x, c.position.z); c.position.y = y; c.userData._traegerY = y; c.userData._traegerStruktur = false; r._animateCompoundMotion(c, r._motionRolesForSoul(c.userData.soul), (t += 1 / 60), 0, true, null); } c.updateMatrixWorld(true); const amBoden = P.filter((p, j) => { const w = p.localToWorld(lokal[j].clone()); return w.y - h(w.x, w.z) <= 0.05 * hl; }).length; return { seele, x: +c.position.x.toFixed(1), art: tb._gang.art, amBoden }; }); const xm = tiere.reduce((a, t) => a + t.x, 0) / 4, xc = tiere.reduce((a, t) => (Math.abs(t.x - xm) < Math.abs(a - xm) ? t.x : a), tiere[0].x); return { tiere, kamera: [xc, h(xc, z0 - 10) + 2, z0 - 10, xc, h(xc, z0) + 0.5, z0].map((v) => +v.toFixed(2)) };' | erg); echo \"BUEHNE $G\"",
                "node scripts/werkbank.cjs bild $(node -e 'console.log(JSON.parse(process.argv[1]).kamera.join(\" \"))' \"$G\") --w 1920 --h 1080 --klasse '^tier:' --ziel gang --datei \"$B-gang.png\" > \"$B-bild.txt\" 2>&1",
                "echo \"BILD $(grep -o '\"abnahme\": \"[^\"]*\"' \"$B-bild.txt\")\"",
                "cp \"$B-gang.abnahme.json\" \"$A\"",
                ...tierKegelZeilen("G", ["wolf", "fuchs", "baer", "wesen"], 400),
                "wait",
                "cat \"$B-tiergang.out\" \"$B-querhang.out\"",
            ].join("\n"),
        ],  mutiert: true },
        gpu: true,
        zeit: false,
        minuten: 14,
        urteil: (j, lauf) => {
            const out = String(lauf.stdout || "");
            const z = out.split(/\r?\n/);
            const gang = z.map((l) => /^\s*(✅|❌) Gangart (Welt|Satz|Labor) (\S+)/.exec(l)).filter(Boolean);
            const je = (wo) => gang.filter((m) => m[2] === wo);
            const gat = (wo) => new Set(je(wo).map((m) => m[3])).size;
            const kreuz = z.filter((l) => /^\s*✅ Gangart Welt \S+ \((Freude|Furcht|Trauer|Jagd)\)/.test(l)).length;
            const lab = z.filter((l) => /^\s*(✅|❌) Gangart Labor/.test(l) && /Welt − Labor/.test(l) && /Satz − Labor/.test(l));
            const ab = (wer) => Math.max(0, ...lab.map((l) => Number((new RegExp(wer + " − Labor (\\S+)").exec(l) || [])[1])));
            const kern =
                /TIER-GANG EXIT=0/.test(out) && gang.every((m) => m[1] === "✅") && ["Welt", "Satz", "Labor"].every((w) => je(w).length >= 16 && gat(w) >= 4) &&
                kreuz >= 16 && lab.length >= 16 && ab("Welt") <= 0.05 && ab("Satz") <= 0.05;
            const q = probeZeile(out, "querhang");
            const quer = !!q && !q.fehler && /^\s*✅ querhang\s/m.test(out) && q.hangGrad >= 20;
            const bu = jsonZeile(out, /^BUEHNE /);
            const T = (bu && bu.tiere) || [];
            const K = (j && j.klasse && j.klasse.klassen) || {};
            const px = ["wolf", "fuchs", "baer", "wesen"].map((s) => (K["tier:" + s] || {}).pixel || 0);
            const b = (j && j.bild) || {};
            const bild = T.length === 4 && T.every((t) => t.amBoden >= 3 && t.art === "schritt") && px.every((p) => p >= 400) && b.w === 1920 && b.h === 1080 && j.ok === true;
            const SE = ["wolf", "fuchs", "baer", "wesen"];
            const TK = jsonZeile(out, /^TIERE /);
            const fehlt = tierKegelFehlt(TK, j, SE, 400);
            return {
                gruen: kern && quer && bild && !fehlt.length,
                zahl:
                    "Gangart " + gang.filter((m) => m[1] === "✅").length + "/" + gang.length + " grün (Welt " + je("Welt").length + ", Satz " + je("Satz").length +
                    ", Labor " + je("Labor").length + ", Kreuz " + kreuz + "), Welt − Labor ≤ " + ab("Welt") + ", Satz − Labor ≤ " +
                    ab("Satz") + " Zyklus · Querhang " + (q ? (q.fehler ? "Fehler " + q.fehler : q.hangGrad + "°, Schlupf " + JSON.stringify(q.schlupf)) : "ohne Zeile") +
                    " · Bühne " + (T.length ? T.map((t) => t.seele + " " + t.art + " " + t.amBoden + " Füße").join(", ") : "ohne Zeile") + " · tier-Pixel " + px.join("/") +
                    " in " + b.w + "×" + b.h + tierKegelZahl(TK, SE) + (fehlt.length ? " · nicht im Bild-Kegel: " + fehlt.join(" · ") : "") +
                    ", " + ((j && j.zeile) || "ohne Abnahme-Zeile"),
            };
        },
        proben: (() => {
            const kern = [
                ...["Welt", "Satz", "Labor"].flatMap((wo) => ["wolf", "fuchs", "baer", "wesen"].flatMap((a) => [0.3, 0.74, 1.2, 3.5].map((v) => "  ✅ Gangart " + wo + " " + a + " v̂ " + v + (wo === "Labor" ? " · Welt − Labor 0.02 · Satz − Labor 0.01" : "")))),
                ...["Freude", "Furcht", "Trauer", "Jagd"].flatMap((s) => ["wolf", "fuchs", "baer", "wesen"].map((a) => "  ✅ Gangart Welt " + a + " (" + s + ")")),
                "TIER-GANG EXIT=0",
                '  ✅ querhang  {"hangGrad":20.8,"schlupf":{"wolf":0.036,"hirsch":0.022}}',
                'BUEHNE {"tiere":[{"seele":"wolf","x":1,"art":"schritt","amBoden":3},{"seele":"fuchs","x":4,"art":"schritt","amBoden":3},{"seele":"baer","x":7,"art":"schritt","amBoden":3},{"seele":"wesen","x":10,"art":"schritt","amBoden":4}],"kamera":[4,92,-10,4,90.5,0]}',
            ];
            const vier = (k) => tiereZeile([["wolf", 10.2, -0.6], ["fuchs", 10.5, -0.25], ["baer", 10.1, 0.1], ["wesen", 10.4, 0.45]].map(([a, d, x], i) => [a, d, x, k ? k[i] : true]));
            return [
                { name: "die Radeon am 7de938ab: vier Tiere im Kegel, 2 669/1 081/5 775/3 407 px", stdout: [...kern, vier()].join("\n"), j: k3Abnahme([2669, 1081, 5775, 3407]), gruen: true, zahl: /im Kegel wolf 1\/1, fuchs 1\/1, baer 1\/1, wesen 1\/1/ },
                { name: "die GTX am 7de938ab: vier Tiere im Kegel, 20/8/101/104 px — ROT, die Zahl nennt die Zeichnung", stdout: [...kern, vier()].join("\n"), j: k3Abnahme([20, 8, 101, 104]), gruen: false, zahl: /tier-Pixel 20\/8\/101\/104 in 1920×1080 · im Kegel wolf 1\/1/ },
                { name: "MUTANTE der Fuchs neben dem Kegel, 8 px — die Pose zeigt ihn nicht (der Läufer: MESSORT)", stdout: [...kern, vier([true, false, true, true])].join("\n"), j: k3Abnahme([2669, 8, 5775, 3407]), gruen: false, zahl: /im Kegel wolf 1\/1, fuchs 0\/1, .* · nicht im Bild-Kegel: fuchs 10\.5 m ndc -0\.25\/0\.1,/ },
            ];
        })(),
        pfad: [
            ...KREATUR,
            "stamm/stoff-*.js",
            "stamm/bild-*.js",
            "stamm/gelaende-boden.js",
            "stamm/gelaende-kollision.js",
            "koerper-core.js",
            "gelaende-core.js",
            "worlds/tetrapoda/*",
            "save-server.js",
            "scripts/diag-tier-gang.cjs",
            "scripts/werkbank.cjs",
            "scripts/lib/ausgabe-aufnahme.cjs",
            "scripts/lib/abnahme-urteil.cjs",
            "scripts/lib/software-gpu.cjs",
        ],
        quelle:
            "2 = Fußfolge aus Fr für alle 4 Gattungen, Tastgrad im Band, Querhang 20°, Labor = Welt über die Phasen, Third-Bild aus 10 m",
    },
    {
        kriterium: "mensch.K1",
        staffel: 1,
        geraet: ["radeon", "gtx"],
        // M40 = M32 wiederholt (bericht/2210-messschuld-6cfce.md § M32, skripte/sitzung.sh + m32b-schritte.txt): in der Welt der
        // Sitzung am Genesis-Ort `diag-kreatur-takt --werkbank --proben bewohner --ort genesis` (Quote, gegangene Menschen im Blick)
        // und der Dorfplatz um 8 Uhr (`platzAcht` oben, bis w4-stationen-schnell-a `platz-8.js`: Third am Rand des Dorfplatzes, Uhr 8
        // als Spieler-Wort, 8 Spiel-Sekunden im Takt des Spiels, gezählt im Frustum der Spiel-Kamera, gezeichnet, Sichtlinie frei) mit
        // dem Bild aus dem Ausgabe-Pfad (`b64png.cjs` → <aus>-platz-8uhr-third.png). Ports: save-server {PORT}, Werkbank {PORT}+20000.
        // b64png.cjs lebt im Koord-Baum (R6 sieht es nicht; sein Text steht hier per Pfad im Abdruck).
        // IN DER SITZUNG (29.10.): EIN Lauf der Probe bewohner für mensch.K1#1 und mensch.K2#2 (BEWOHNER_SITZUNG, Zwillinge) —
        // bis dahin fuhr jede ihn ganz
        probe: { ...BEWOHNER_SITZUNG,  mutiert: true },
        gpu: true,
        zeit: false,
        minuten: 8,
        urteil: (j, lauf) => {
            const z = probeZeile(lauf.stdout, "bewohner");
            const p = jsonZeile(lauf.stdout, /^\{"uhr":/);
            if (!z) return { gruen: false, zahl: "keine Zeile der Probe bewohner im Fenster (Exit " + lauf.exit + ")" };
            if (z.fehler) return { gruen: false, zahl: "Probe-Fehler: " + z.fehler };
            if (!p) return { gruen: false, zahl: "kein Platz-Bild um 8 Uhr (platzAcht / b64png, Exit " + lauf.exit + ")" };
            if (p.fehler) return { gruen: false, zahl: "Platz-Bild: " + p.fehler };
            const ib = z.imBlick || {};
            // die Stunde des Bilds (`tod`) gegen ihr Soll (`uhr`, 8 Uhr) auf ±0,02 (29 min): die gemessenen Bilder trugen
            // 0,3377–0,3425 — ein Bild, dessen Uhr nicht griff, heißt beim Namen ROT (aff7d187: 12:30 unter „8 Uhr“)
            const hm = (t) => { const m = Math.round((((t % 1) + 1) % 1) * 1440); return String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0"); };
            const gruen =
                z.leiber > 0 &&
                typeof z.quote === "number" &&
                Math.abs(z.quote - 1) <= 0.05 &&
                z.leerN === 0 &&
                ib.ego >= 10 &&
                ib.third >= 10 &&
                p.imBild >= 10 &&
                p.sicht === "third" &&
                Math.abs(p.tod - p.uhr) <= 0.02;
            return {
                gruen,
                zahl:
                    "Quote " + z.leiber + "/" + z.sollSumme + " = " + z.quote + ", Häuser ohne Bewohner " + z.leerN +
                    ", gegangene im Blick " + ib.ego + " Ego / " + ib.third + " Third; Third-Bild am Dorfplatz um " + hm(p.tod) +
                    " (Soll " + hm(p.uhr) + ") " + p.imBild + " Menschen im Bild, " + p.gehendImBild + " gehend, " + p.fps + " fps",
            };
        },
        pfad: [
            "stamm/siedlung-*.js",
            "stamm/kreatur-*.js",
            "stamm/koerper-*.js",
            "stamm/stoff-instanz.js",
            "stamm/studio-bruecke.js",
            "stamm/gelaende-kollision.js",
            "stamm/daten.js",
            "koerper-core.js",
            "fachwerk-core.js",
            "foundry-bruecke.js",
            "save-server.js",
            "scripts/diag-kreatur-takt.cjs",
            "scripts/werkbank.cjs",
            "scripts/lib/kreatur-proben.cjs",
            "scripts/lib/ausgabe-aufnahme.cjs",
            "scripts/lib/software-gpu.cjs",
            "scripts/lib/welt-boot.cjs",
        ],
        quelle: "1 = Start-Dorf voll: Körper mit Menschen-Leib je Siedlung ÷ Σ leute = 1,0 ±0,05, ≥ 10 Menschen im Bild am Dorfplatz an einem Gerät",
    },
    // KARTE 2 mensch.menge.bild S1 (Tiefe „die Gehenden gehen“, Preis „Dorfplatz 8 Uhr“): der Zwilling von mensch.K1#1 (EIN Lauf der
    // BEWOHNER_SITZUNG) — der Dorfplatz um 8 Uhr in Third (`platzAcht`: die Stände im Frustum der Spiel-Kamera, gezeichnet als Leib,
    // Satz oder Feld, nicht drinnen, Sichtlinie frei), 8 Spiel-Sekunden im Takt des Spiels; GRÜN: ≥ 10 Menschen im Bild und ≥ 3 davon
    // gingen ≥ 0,5 m, die Uhr des Bilds 8 Uhr ±29 min, Third, der Adapter der Sitzung eine Karte. Beleg vor dem Schnitt (14.11., der
    // Filter `rig`): 18 im Bild, 0 gehend — gezählt wurden nur die Nah-Wahl und der Erste je Gestalt
    {
        kriterium: "karte2.mensch.menge.bild",
        karte2: true,
        staffel: 1,
        geraet: ["radeon", "gtx"],
        beide: true,
        probe: { ...BEWOHNER_SITZUNG, mutiert: true },
        gpu: true,
        zeit: false,
        minuten: 8,
        urteil: (j, lauf) => {
            const { ad, hw } = hwSitzung(lauf.stdout);
            const p = jsonZeile(lauf.stdout, /^\{"uhr":/);
            if (!p) return { gruen: false, zahl: "kein Platz-Bild um 8 Uhr (platzAcht / b64png, Exit " + lauf.exit + ") · " + ad };
            if (p.fehler) return { gruen: false, zahl: "Platz-Bild: " + p.fehler + " · " + ad };
            const hm = (t) => { const m = Math.round((((t % 1) + 1) % 1) * 1440); return String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0"); };
            const stand = Number.isFinite(p.leiber) && Number.isFinite(p.mitLeib);
            return {
                gruen: hw && stand && p.imBild >= 10 && p.gehendImBild >= 3 && p.sicht === "third" && Math.abs(p.tod - p.uhr) <= 0.02,
                zahl:
                    p.imBild + " Menschen im Bild, " + p.gehendImBild + " gehend (Soll ≥ 10 · ≥ 3) am Dorfplatz um " + hm(p.tod) + " (Soll " + hm(p.uhr) + "), " + p.sicht +
                    " · Stände " + p.leiber + (stand ? ", davon mit Leib " + p.mitLeib : " (die Zählung am Rig, ohne Stände)") + " · " + p.fps + " fps · " + ad,
            };
        },
        proben: (() => {
            const ad = "[linse-gpu] amd/rdna-3 (Probe)";
            const p = (o) => ad + "\n  ✅ bewohner  {\"leiber\":77}\n" + JSON.stringify({ uhr: 0.3333, tod: 0.3391, sicht: "third", stand: [12.5, -40.1], platz: [20.2, -31.7], leiber: 77, mitLeib: 9, imBild: 21, gehendImBild: 6, fps: 27.4, takte: 140, version: "V18.546.303", ...o });
            return [
                { name: "21 im Bild, 6 gehend, Third um 8 Uhr", stdout: p({}), gruen: true },
                { name: "9 im Bild (unter 10)", stdout: p({ imBild: 9, gehendImBild: 4 }), gruen: false },
                { name: "18 im Bild, 0 gehend (Beleg 14.11.)", stdout: p({ imBild: 18, gehendImBild: 0 }), gruen: false },
                { name: "2 gehend (unter 3)", stdout: p({ gehendImBild: 2 }), gruen: false },
                { name: "die alte Zählung am Rig (ohne Stände)", stdout: p({ mitLeib: undefined }), gruen: false },
                { name: "Ego statt Third", stdout: p({ sicht: "ego" }), gruen: false },
                { name: "die Uhr griff nicht (12:30 unter „8 Uhr“)", stdout: p({ tod: 0.5205 }), gruen: false },
                { name: "kein Platz-Bild", stdout: ad + "\n  ✅ bewohner  {\"leiber\":77}", gruen: false },
                { name: "swiftshader", stdout: p({}).replace(ad, "[linse-gpu] google/swiftshader"), gruen: false },
                { name: "der Adapter ungenannt", stdout: p({}).replace(ad, "[linse-gpu] ungenannt"), gruen: false },
            ];
        })(),
        pfad: [
            "stamm/siedlung-*.js",
            "stamm/kreatur-*.js",
            "stamm/koerper-*.js",
            "stamm/stoff-instanz.js",
            "stamm/studio-bruecke.js",
            "stamm/gelaende-kollision.js",
            "stamm/daten.js",
            "koerper-core.js",
            "fachwerk-core.js",
            "foundry-bruecke.js",
            "save-server.js",
            "scripts/diag-kreatur-takt.cjs",
            "scripts/werkbank.cjs",
            "scripts/lib/kreatur-proben.cjs",
            "scripts/lib/ausgabe-aufnahme.cjs",
            "scripts/lib/software-gpu.cjs",
            "scripts/lib/welt-boot.cjs",
        ],
        quelle: "KARTE2 mensch.menge.bild S1 = ≥ 10 Menschen, ≥ 3 gehend",
    },
    // KARTE 2 mensch.menge.bevoelkerung S1 (Umfang „10² (ein Dorf)“, Tiefe „Tag als Funktion der Uhr, 4–10 Wege“, Preis „P ·
    // Dorfplatz“; vorrat3-stationen-g2): die Zählung des Start-Dorfs (`dorfZaehlung` oben, eigene Probe DORF_ZAEHLUNG am Genesis-Ort)
    // an 5 Orten × 4 Uhren. GRÜN: 20 Stichproben, je Stichprobe der Ort im Bild der Third-Kamera und |Ist − Soll| ≤ 0,1 × Soll (Soll 0
    // verlangt Ist 0) und kein Bewohner des Solls fehlt; kein Bewohner doppelt (Hülle, Same); Σ Soll ≥ 20 (die Zählung ist nicht leer);
    // der Adapter der Sitzung eine Karte. Das Preis-Stück fährt an der Pose der letzten Stichprobe (20 Uhr, ein Ort des Dorfs)
    {
        kriterium: "karte2.mensch.menge.bevoelkerung",
        karte2: true,
        staffel: 1,
        geraet: ["radeon", "gtx"],
        beide: true,
        probe: DORF_ZAEHLUNG,
        gpu: true,
        zeit: false,
        minuten: 8,
        urteil: (j, lauf) => {
            const { ad, hw } = hwSitzung(lauf.stdout);
            const z = jsonZeile(lauf.stdout, /^ZAEHLUNG /);
            if (!z) return { gruen: false, zahl: "keine Zeile ZAEHLUNG (Exit " + lauf.exit + ") · " + ad };
            if (z.fehler) return { gruen: false, zahl: "Zählung: " + z.fehler + " · " + ad };
            const P = Array.isArray(z.proben) ? z.proben : [];
            // DIE EINE SICHT ist Zeuge (bevoelkerung#1, 26.11.): je Stichprobe `gesperrt` — wen am Ort die Zählung nicht sah, mit der
            // Sperre; leer, oder die Stichprobe ist ROT beim Namen (ein Ist, das einen Ungesehenen nicht zählt, ist keine Zählung im Bild)
            const je = P.map((p) => ({ p, ok: p.imBild === true && Math.abs(p.ist - p.soll) <= 0.1 * p.soll && p.fehlt === 0 && Array.isArray(p.gesperrt) && !p.gesperrt.length }));
            // DER FAHRER AM STEUER zählt MIT (17.11., Entscheid des Koordinators): je Uhr und Fahrer Soll 1 an der laufenden Lage seines
            // Wagens, erfüllt, wenn sein Leib auf dem Sitz des Gesetzes steht (`_verkehrSitz`, Abstand x/z 0); die Schranke Σ Soll ≥ 20 bleibt
            const F = Array.isArray(z.fahrer) ? z.fahrer : [];
            const fahrerRot = F.filter((f) => !f.sitzt).map((f) => f.uhr + " Uhr Fahrer " + (f.rolle || "?") + (f.leib ? (f.amSteuer ? "" : " nicht am Steuer,") + " " + f.d + " m neben dem Sitz seines Wagens" : " ohne Leib"));
            const sollSumme = P.reduce((a, p) => a + p.soll, 0) + F.length;
            const paare = new Set(P.map((p) => p.uhr + "@" + p.ort)).size;
            const uhren = new Set(P.map((p) => p.uhr)).size;
            const orte = new Set(P.map((p) => p.ort)).size;
            // JEDE BEDINGUNG BEIM NAMEN (17.11., GTX 602607bb: ROT bei „jede Stichprobe ±10 %, niemand fehlt“ — gerissen war Σ Soll
            // 12 < 20, die Zahl nannte die 12, nie die Schranke): das Urteil ist GRÜN genau dann, wenn diese Liste leer ist
            const reisst = [
                !hw && "Adapter ohne Karte",
                z.sicht !== "third" && "Sicht " + z.sicht + " statt third",
                !(z.bewohner >= 10) && "Bewohner " + z.bewohner + " < 10",
                !(paare >= 20) && "Stichproben " + paare + " < 20",
                !(uhren >= 4) && "Uhren " + uhren + " < 4",
                !(orte >= 5) && "Orte " + orte + " < 5",
                !(sollSumme >= 20) && "Σ Soll " + sollSumme + " < 20 (die Zählung trägt zu wenig Soll)",
                z.doppelt !== 0 && "doppelt " + z.doppelt + " Hüllen ≠ 0",
                z.samenDoppelt !== 0 && "doppelt " + z.samenDoppelt + " Samen ≠ 0",
            ].filter(Boolean);
            // WER ZU VIEL STEHT (Lesewert, 17.11., Radeon 602607bb: „3 Uhr Ort 2 Ist 1/Soll 0“ ohne den Menschen): je Gezähltem außerhalb
            // des Solls Rolle, Akt, Plan drinnen, drinnen im Spiel, Abstand zum eigenen Ziel der Stunde
            const mehrVon = (p) => (Array.isArray(p.mehr) && p.mehr.length ? ", zu viel: " + p.mehr.map((m) => (m.rolle || "?") + " " + (m.akt || "?") + (m.planDrinnen ? " (Plan drinnen" : " (Plan draußen") + (m.drinnen ? ", drinnen" : "") + (m.dZiel != null ? ", " + m.dZiel + " m vom Ziel" : "") + ")").join(", ") : "");
            const sichtVon = (p) => (!Array.isArray(p.gesperrt) ? ", ohne Sicht-Zeuge (gesperrt)" : p.gesperrt.length ? ", gesperrt: " + p.gesperrt.map((g) => (g.rolle || "?") + " " + g.sperre + " " + g.dO + " m vom Ort").join(", ") + " (Kreis " + p.kreis + ", " + p.versuche + " Stände geprüft)" : "");
            const rot = je.filter((x) => !x.ok).map((x) => x.p.uhr + " Uhr Ort " + x.p.ort + " Ist " + x.p.ist + "/Soll " + x.p.soll + (x.p.fehlt ? ", fehlt " + x.p.fehlt : "") + (x.p.imBild ? "" : ", Ort nicht im Bild") + sichtVon(x.p) + mehrVon(x.p));
            // die Ankunft stand nicht (die Probe sagt dazu die Marke MESSORT — der Läufer urteilt UNGEMESSEN): nie GRÜN, nie ein Urteil
            if (z.messort) return { gruen: false, zahl: "Messort: " + z.messort + " · " + ad };
            const gruen = !reisst.length && !rot.length && !fahrerRot.length;
            const ank = Array.isArray(z.ankunft) && z.ankunft.length ? " · Ankunft " + z.ankunft.map((a) => a.uhr + " Uhr " + a.s + " s").join("/") : "";
            // AM STEUER IM KREIS EINES ORTS (Lesewert, pm-fahrer-soll 22.11.): der Fahrer zählt an seinem Wagen (`fahrer`), nie am Ort —
            // die Zahl nennt, an welcher Stichprobe er im Kreis gezeichnet war (GTX 5facf8cf: zwei Nachtfahrer um 3 Uhr an Ort 1)
            const kreisL = P.filter((p) => p.fahrerImKreis > 0).map((p) => p.uhr + " Uhr Ort " + p.ort + " ×" + p.fahrerImKreis);
            const kreis = kreisL.length ? " · am Steuer im Kreis: " + kreisL.join(", ") : "";
            return {
                gruen,
                zahl:
                    z.bewohner + " Bewohner, " + paare + " Stichproben (" + orte + " Orte × " + uhren + " Uhren) + " + F.length + " Fahrer am Steuer (" + (F.length - fahrerRot.length) + " sitzen), Σ Soll " + sollSumme + " · " +
                    (reisst.length ? "✗ " + reisst.join(" · ") + " · " : "") +
                    (fahrerRot.length ? "✗ " + fahrerRot.join(" · ") + " · " : "") +
                    (rot.length ? "✗ " + rot.join(" · ") : "jede Stichprobe ±10 %, niemand fehlt") + ank + kreis + " · doppelt " + z.doppelt + " Hüllen / " +
                    z.samenDoppelt + " Samen · " + z.sicht + " · " + ad,
            };
        },
        proben: (() => {
            const ad = "[linse-gpu] amd/rdna-3 (Probe)";
            const roh = (f = () => {}) => {
                const proben = [];
                for (const uhr of [3, 10, 15, 20])
                    for (let ort = 0; ort < 5; ort++) {
                        const soll = uhr === 3 ? 0 : [12, 7, 5, 4, 3][ort];
                        proben.push({ uhr, ort, tod: +(uhr / 24).toFixed(4), soll, ist: soll, fehlt: 0, imBild: true, stand: [10.5, -30.2], kreis: soll, versuche: 1, gesperrt: [], takte: 40 });
                    }
                const z = { bewohner: 77, orte: [[20.2, -31.7, 34], [5, -12, 21], [40, -2, 15], [-8, 22, 12], [31, 30, 9]], rM: 10, samenDoppelt: 0, doppelt: 0, sicht: "third", proben, version: "V18.546.305" };
                f(z);
                return ad + "\nZAEHLUNG " + JSON.stringify(z);
            };
            return [
                { name: "20 Stichproben, jede gleich dem Soll", stdout: roh(), gruen: true },
                { name: "am Werk 10 Uhr 10 statt 12 (−17 %)", stdout: roh((z) => (z.proben[5].ist = 10)), gruen: false },
                { name: "einer zu viel an einem Ort mit Soll 3", stdout: roh((z) => (z.proben[19].ist = 4)), gruen: false },
                { name: "um 3 Uhr steht einer am Ort (Soll 0)", stdout: roh((z) => (z.proben[0].ist = 1)), gruen: false },
                { name: "ein Bewohner fehlt am Ort (Ist stimmt durch einen Fremden)", stdout: roh((z) => (z.proben[6].fehlt = 1)), gruen: false },
                { name: "ein Bewohner mit zwei Hüllen", stdout: roh((z) => (z.doppelt = 1)), gruen: false, zahl: /✗ doppelt 1 Hüllen ≠ 0/ },
                { name: "zwei Bewohner mit einem Samen", stdout: roh((z) => (z.samenDoppelt = 1)), gruen: false, zahl: /✗ doppelt 1 Samen ≠ 0/ },
                { name: "der Ort nicht im Bild", stdout: roh((z) => (z.proben[12].imBild = false)), gruen: false },
                // DIE EINE SICHT (bevoelkerung#1, 26.11.): die Geräte am 2da17e2e — der Mensch des Solls steht am Ort (fehlt 0), die Linie
                // vom Auge quert ein Haus; kein Stand sah ihn: ROT, die Sperre beim Namen. Und die zwei Attrappen des Zeugen
                { name: "die Geräte am 2da17e2e: der Wirt am Ort hinter einem Haus, kein Stand sieht ihn — ROT, die Sperre beim Namen", stdout: roh((z) => Object.assign(z.proben[13], { soll: 1, ist: 0, kreis: 1, versuche: 22, imBild: false, gesperrt: [{ rolle: "gasthaus", sperre: "haus", dO: 0 }] })), gruen: false, zahl: /✗ .*15 Uhr Ort 3 Ist 0\/Soll 1, Ort nicht im Bild, gesperrt: gasthaus haus 0 m vom Ort \(Kreis 1, 22 Stände geprüft\)/ },
                { name: "ATTRAPPE Ist gleich Soll, aber ein Fremder am Ort ungesehen (gesperrt frustum) — ROT", stdout: roh((z) => Object.assign(z.proben[7], { kreis: z.proben[7].soll + 1, gesperrt: [{ rolle: "bauer", sperre: "frustum", dO: 8.7 }] })), gruen: false, zahl: /✗ 10 Uhr Ort 2 Ist 5\/Soll 5, gesperrt: bauer frustum 8\.7 m vom Ort/ },
                { name: "ATTRAPPE die Zählung ohne die EINE Sicht (kein Zeuge gesperrt) — ROT", stdout: roh((z) => z.proben.forEach((p) => delete p.gesperrt)), gruen: false, zahl: /ohne Sicht-Zeuge \(gesperrt\)/ },
                { name: "19 Stichproben", stdout: roh((z) => z.proben.pop()), gruen: false, zahl: /✗ Stichproben 19 < 20/ },
                { name: "die Zählung leer (Σ Soll 0)", stdout: roh((z) => z.proben.forEach((p) => (p.soll = p.ist = 0))), gruen: false, zahl: /✗ Σ Soll 0 < 20/ },
                // die GTX am 602607bb: jede Stichprobe gleich dem Soll, aber je Ort und Uhr höchstens EIN Mensch — Σ Soll 12; bis hier ROT
                // unter „jede Stichprobe ±10 %, niemand fehlt“ ohne die gerissene Schranke
                { name: "die GTX am 602607bb: Σ Soll 12, jede Stichprobe gleich — ROT, die Zahl nennt die Schranke", stdout: roh((z) => z.proben.forEach((p) => (p.soll = p.ist = p.uhr === 3 ? 0 : [1, 1, 1, 0, 1][p.ort]))), gruen: false, zahl: /Σ Soll 12 · ✗ Σ Soll 12 < 20 .* · jede Stichprobe ±10 %, niemand fehlt/ },
                { name: "die Radeon am 602607bb: um 3 Uhr einer zu viel an Ort 2 — die Zahl nennt ihn", stdout: roh((z) => Object.assign(z.proben[2], { ist: 1, mehr: [{ rolle: "bauer", akt: "heim", planDrinnen: true, drinnen: false, dZiel: 14.2 }] })), gruen: false, zahl: /3 Uhr Ort 2 Ist 1\/Soll 0, zu viel: bauer heim \(Plan drinnen, 14\.2 m vom Ziel\)/ },
                { name: "Ego statt Third", stdout: roh((z) => (z.sicht = "first")), gruen: false, zahl: /✗ Sicht first statt third/ },
                // DER FAHRER AM STEUER zählt mit: die GTX am 602607bb (Σ Soll 12 an den Orten) plus 8 Fahrer, die auf dem Sitz ihres Wagens
                // sitzen — Σ Soll 20, GRÜN; derselbe Fall mit einem Fahrer 2,4 m neben seinem Wagen ist ROT beim Namen
                ...(() => {
                    const gtx = (z) => z.proben.forEach((p) => (p.soll = p.ist = p.uhr === 3 ? 0 : [1, 1, 1, 0, 1][p.ort]));
                    const acht = (z) => (z.fahrer = [10, 15].flatMap((uhr) => ["fischer", "bauer", "haendler", "schmied"].map((rolle) => ({ uhr, rolle, amSteuer: true, leib: true, d: 0, sitzt: true }))));
                    return [
                        { name: "Fahrer am Steuer zählen mit: Σ Soll 12 an den Orten + 8 Fahrer auf dem Sitz = 20 — GRÜN", stdout: roh((z) => (gtx(z), acht(z))), gruen: true, zahl: /\+ 8 Fahrer am Steuer \(8 sitzen\), Σ Soll 20 · jede Stichprobe/ },
                        { name: "MUTANTE ein Fahrer 2,4 m neben seinem Wagen — ROT beim Namen", stdout: roh((z) => (gtx(z), acht(z), Object.assign(z.fahrer[5], { d: 2.4, sitzt: false }))), gruen: false, zahl: /✗ 15 Uhr Fahrer bauer 2\.4 m neben dem Sitz seines Wagens/ },
                        { name: "MUTANTE ein Fahrer aus dem Wagen gestiegen (nicht am Steuer) — ROT beim Namen", stdout: roh((z) => (gtx(z), acht(z), Object.assign(z.fahrer[0], { amSteuer: false, d: 6.1, sitzt: false }))), gruen: false, zahl: /✗ 10 Uhr Fahrer fischer nicht am Steuer, 6\.1 m neben dem Sitz/ },
                        { name: "die Ankunft stand nach 40 s nicht — kein GRÜN, die Zahl nennt den Grund (der Läufer urteilt per MESSORT UNGEMESSEN)", stdout: roh((z) => (z.messort = "die Ankunft nach dem Zeitsprung stand nach 40 s nicht: 3 Uhr 1 unterwegs (bauer heim Plan drinnen 14.2 m vom Ziel)")) + "\n@@PUNKTE@@ MESSORT die Ankunft nach dem Zeitsprung stand nach 40 s nicht", gruen: false, zahl: /^Messort: die Ankunft nach dem Zeitsprung stand nach 40 s nicht: 3 Uhr 1 unterwegs \(bauer heim/ },
                    ];
                })(),
                // DER FAHRER ZÄHLT AN SEINEM WAGEN, NIE AM ORT (pm-fahrer-soll, 22.11.; die GTX am 5facf8cf): je Ort und Uhr EIN Mensch
                // (Σ Soll 15 an den Orten) + 6 Fahrer auf dem Sitz = 21; um 3 Uhr halten zwei Nachtfahrer im Kreis von Ort 1 — die Probe
                // zählt sie dort nicht als Ist (Lesewert fahrerImKreis), GRÜN, die Zahl nennt sie. Derselbe Fall, wie die Probe ihn bis
                // hier zählte (beide als Ist an einem Ort mit Soll 0): ROT beim Namen
                ...(() => {
                    const dorf = (z) => (z.proben.forEach((p) => (p.soll = p.ist = p.uhr === 3 ? 0 : 1)),
                        (z.fahrer = [[3, "nachtfahrer"], [10, "fahrer"], [15, "fahrer"]].flatMap(([uhr, rolle]) => [0, 1].map(() => ({ uhr, rolle, amSteuer: true, leib: true, d: 0, sitzt: true })))));
                    const nacht = { rolle: "nachtfahrer", akt: "arbeit", planDrinnen: false, drinnen: false, dZiel: 0.1 };
                    return [
                        { name: "zwei Nachtfahrer am Steuer im Kreis von Ort 1 um 3 Uhr: kein Ist am Ort, Σ Soll 15 + 6 = 21 — GRÜN, die Zahl nennt sie", stdout: roh((z) => (dorf(z), (z.proben[1].fahrerImKreis = 2))), gruen: true, zahl: /\+ 6 Fahrer am Steuer \(6 sitzen\), Σ Soll 21 · jede Stichprobe ±10 %, niemand fehlt · am Steuer im Kreis: 3 Uhr Ort 1 ×2 · doppelt/ },
                        { name: "MUTANTE die Probe zählt die zwei Nachtfahrer als Ist am Ort (Soll 0) — ROT beim Namen", stdout: roh((z) => (dorf(z), Object.assign(z.proben[1], { ist: 2, mehr: [nacht, nacht] }))), gruen: false, zahl: /✗ 3 Uhr Ort 1 Ist 2\/Soll 0, zu viel: nachtfahrer arbeit \(Plan draußen, 0\.1 m vom Ziel\), nachtfahrer arbeit/ },
                    ];
                })(),
                { name: "die Probe fand die Orte nicht", stdout: ad + "\nZAEHLUNG " + JSON.stringify({ fehler: "nur 3 Orte mit Soll im Start-Dorf", bewohner: 77 }), gruen: false },
                { name: "swiftshader", stdout: roh().replace(ad, "[linse-gpu] google/swiftshader"), gruen: false },
                { name: "der Adapter ungenannt", stdout: roh().replace(ad, "[linse-gpu] ungenannt"), gruen: false },
            ];
        })(),
        pfad: [
            "stamm/siedlung-*.js",
            "stamm/koerper-*.js",
            "stamm/stoff-instanz.js",
            "stamm/studio-bruecke.js",
            "stamm/gelaende-kollision.js",
            "stamm/daten.js",
            "koerper-core.js",
            "fachwerk-core.js",
            "foundry-bruecke.js",
            "save-server.js",
            "scripts/werkbank.cjs",
            "scripts/lib/ausgabe-aufnahme.cjs",
            "scripts/lib/software-gpu.cjs",
            "scripts/lib/welt-boot.cjs",
        ],
        quelle: "KARTE2 mensch.menge.bevoelkerung S1 = Zählung im Bild an 20 Stichproben (Ort × Uhr): Körper am Ort gegen den Soll-Plan ±10 %; niemand fehlt, niemand steht doppelt",
    },
    // KARTE 2 leben.tiere.masse S1 (Umfang „10 Glieder: Rudel, Kahlwild“, Tiefe „Kohäsion wandernd ≥ 0,9, Flucht ≥ 0,8, Ausrichtung
    // Φ ≥ 0,8“, Preis „P · Ego auf 40 m“; vorrat3-stationen-g2): der Zwilling von tiere.K1#2 (EIN Lauf herdeHang: die Probe herde am
    // Kreatur-Takt und die drei Ego-Schüsse der fliehenden Herde am Hang, der erste 40–50 m) — das Urteil von tiere.K1#2 WÖRTLICH
    // (IM_FENSTER unten: Kohäsion, Φ, EIN Fleck je Schuss) und dazu der Umfang: in jedem Schuss ≥ 10 Glieder im Pulk. Die Kopfzahl ist
    // das Gesetz des Kerns (tetrapoda HERDE_GESETZ: Art × Offenheit, Rotwild wald [3, 7] ↔ offen [10, 40]) am offensten Hang der Szene
    {
        kriterium: "karte2.leben.tiere.masse",
        karte2: true,
        staffel: 1,
        geraet: ["radeon", "gtx"],
        beide: true,
        probe: null, // die Probe von tiere.K1#2 (unten zugewiesen, derselbe Abdruck)
        gpu: true,
        zeit: false,
        minuten: 8,
        urteil: null, // IM_FENSTER (unten): tiere.K1#2 und HERDE_ZEHN
        proben: null,
        pfad: null,
        quelle: "KARTE2 leben.tiere.masse S1 = Herde flieht als EIN Pulk im Bild",
    },
    // KARTE 2 erleben.kopplung.wahrnehmung S1 (Umfang „Geruch führt den Jäger zur Beute“, Tiefe „Wind trägt Witterung“, Preis „P“;
    // vorrat3-stationen-g2): `witterungJagd` (oben) über `wertLauf` an der Mess-Wiese — acht Jagden des Rudels auf ein Kitz mit der
    // Witterung des Gesetzes, dieselben acht mit jagd.scentRangeM 0. GRÜN: beide Läufe acht Jagden, der Lauf mit Witterung reißt
    // ≥ 2 (die Jagd findet statt), der Gegenlauf reißt weniger (der Jagderfolg fällt), die Reichweite steht im Lauf > 0 und im
    // Gegenlauf 0, der Adapter der Sitzung eine Karte
    {
        kriterium: "karte2.erleben.kopplung.wahrnehmung",
        karte2: true,
        staffel: 1,
        geraet: ["radeon", "gtx"],
        beide: true,
        probe: { sek: 60, befehl: ["node", "-e", "(" + knapp(wertLauf) + ")()", "{AUS}", "{PORT}", "rudel", knapp(witterungJagd)], mutiert: true },
        gpu: true,
        zeit: false,
        minuten: 8,
        urteil: (j, lauf) => {
            const { ad, hw } = hwSitzung(lauf.stdout);
            const L = zeilenVon(lauf, "RUDEL-GEFUEHL");
            const a = L.find((x) => !x.gegen), g = L.find((x) => x.gegen);
            if (!a || !g) return { gruen: false, zahl: "Läufe " + L.length + "/2 (Exit " + lauf.exit + ") · " + ad };
            const f = [a, g].find((x) => x.fehler);
            if (f) return { gruen: false, zahl: (f.gegen ? "Gegenlauf: " : "Lauf: ") + f.fehler + " · " + ad };
            const q = (x) => x.risse + "/" + x.n + " Risse (" + x.jagden + " Jagden mit Hetze" + (x.rissS.length ? ", bei " + x.rissS.join("/") + " s" : "") + ")";
            return {
                gruen: hw && a.n >= 8 && g.n === a.n && a.scentRangeM > 0 && g.scentRangeM === 0 && a.risse >= 2 && g.risse < a.risse,
                zahl: "mit Witterung " + a.scentRangeM + " m: " + q(a) + " · Witterung aus (" + g.scentRangeM + " m): " + q(g) + " · " + a.sicht + " · " + ad,
            };
        },
        proben: (() => {
            const ad = "[linse-gpu] nvidia/pascal (Probe)";
            const z = (o) => "RUDEL-GEFUEHL " + JSON.stringify({ gegen: false, sicht: "first", scentRangeM: 50, n: 8, jagden: 8, risse: 6, rissS: [12.4, 9.8, 15.1, 11, 20.3, 8.7], dauer: 300, opfer: 0, ...o });
            const roh = (a = {}, g = {}) => ad + "\n" + z(a) + "\n" + z({ gegen: true, scentRangeM: 0, jagden: 0, risse: 0, rissS: [], dauer: 720, ...g });
            return [
                { name: "mit Witterung 6/8, ohne 0/8", stdout: roh(), gruen: true },
                { name: "der Gegenlauf reißt genauso (die Witterung führt nicht)", stdout: roh({}, { risse: 6, jagden: 8, rissS: [12, 10, 15, 11, 20, 9] }), gruen: false },
                { name: "der Lauf reißt nur einmal (die Jagd findet kaum statt)", stdout: roh({ risse: 1, rissS: [30] }, {}), gruen: false },
                { name: "der Gegenlauf trägt die Witterung noch (50 m)", stdout: roh({}, { scentRangeM: 50 }), gruen: false },
                { name: "sieben Jagden im Gegenlauf", stdout: roh({}, { n: 7 }), gruen: false },
                { name: "ohne Gegenlauf", stdout: ad + "\n" + z({}), gruen: false },
                { name: "die Szene fand kein Memo", stdout: roh({ fehler: "kein Memo des Verhaltens-Gesetzes" }), gruen: false },
                { name: "swiftshader", stdout: roh().replace(ad, "[linse-gpu] google/swiftshader"), gruen: false },
            ];
        })(),
        pfad: [...KREATUR, "stamm/feld-sprache.js", "save-server.js", "scripts/werkbank.cjs", "scripts/lib/welt-orte.cjs", "scripts/lib/welt-boot.cjs"],
        quelle: "KARTE2 erleben.kopplung.wahrnehmung S1 = Gegenlauf Witterung aus → Jagderfolg fällt",
    },
    // KARTE 2 mensch.menge.kollektiv S1 (Umfang „Umstehende einer Szene“, Tiefe „nach Gewalt fliehen sie“, Preis „P · Platz“;
    // vorrat3-stationen-g2): `zeugenGang` (oben, eigene Probe ZEUGEN_GANG am Genesis-Ort) — derselbe Gang längs des Dorfplatzes vor
    // und nach der Tat. GRÜN: die Tat traf (damageCreature ok), ≥ 5 Zeugen mit Abstand in beiden Gängen, der Median ihres kleinsten
    // Abstands nach der Tat > vorher, ihre erinnerte Furcht stieg mit dem Schlag (die Ursache, nicht der Lauf der Uhr), Third, der
    // Adapter der Sitzung eine Karte. Das Preis-Stück fährt an der Pose am Ende des zweiten Gangs (am Rand des Platzes)
    {
        kriterium: "karte2.mensch.menge.kollektiv",
        karte2: true,
        staffel: 1,
        geraet: ["radeon", "gtx"],
        beide: true,
        probe: ZEUGEN_GANG,
        gpu: true,
        zeit: false,
        minuten: 6,
        urteil: (j, lauf) => {
            const { ad, hw } = hwSitzung(lauf.stdout);
            const z = jsonZeile(lauf.stdout, /^ZEUGEN /);
            if (!z) return { gruen: false, zahl: "keine Zeile ZEUGEN (Exit " + lauf.exit + ") · " + ad };
            if (z.fehler) return { gruen: false, zahl: "Zeugen-Gang: " + z.fehler + " · " + ad };
            const n = Array.isArray(z.paare) ? z.paare.length : 0;
            const f = Array.isArray(z.furcht) ? z.furcht : [];
            const weiter = n >= 5 && z.nachMedian > z.vorMedian;
            const furcht = f[1] > (f[0] || 0);
            const gruen = hw && z.sicht === "third" && z.tat === true && weiter && furcht;
            return {
                gruen,
                zahl:
                    z.zeugen + " Zeugen, " + n + " in beiden Gängen · Abstand-Median vorher " + z.vorMedian + " m → nachher " + z.nachMedian + " m" +
                    (weiter ? "" : n < 5 ? " ✗ < 5 Zeugen" : " ✗ nicht weiter") + " · Furcht " + f[0] + " → " + f[1] + (furcht ? "" : " ✗ stieg nicht") +
                    (z.tat ? "" : " · ✗ die Tat traf nicht") + " · " + z.sicht + " · " + ad,
            };
        },
        proben: (() => {
            const ad = "[linse-gpu] amd/rdna-3 (Probe)";
            const roh = (f = () => {}) => {
                const z = { zeugen: 7, paare: [[1.2, 2.1], [1.6, 2.4], [2.3, 2.9], [3.1, 3.4], [0.9, 2.2], [4.0, 4.6], [2.8, 3.0]], vorMedian: 2.3, nachMedian: 2.9, furcht: [0, 0.42], tat: true, halbM: 12, uhr: 0.4167, tod: 0.4171, sicht: "third", version: "V18.546.305" };
                f(z);
                return ad + "\nZEUGEN " + JSON.stringify(z);
            };
            return [
                { name: "7 Zeugen weichen nach der Tat weiter", stdout: roh(), gruen: true },
                { name: "nach der Tat gleich nah", stdout: roh((z) => (z.nachMedian = z.vorMedian)), gruen: false },
                { name: "nach der Tat näher", stdout: roh((z) => (z.nachMedian = 1.9)), gruen: false },
                { name: "4 Zeugen", stdout: roh((z) => (z.paare = z.paare.slice(0, 4))), gruen: false },
                { name: "die Furcht stieg nicht (der Abstand aus dem Lauf der Uhr)", stdout: roh((z) => (z.furcht = [0, 0])), gruen: false },
                { name: "die Tat traf nicht", stdout: roh((z) => (z.tat = false)), gruen: false },
                { name: "Ego statt Third", stdout: roh((z) => (z.sicht = "first")), gruen: false },
                { name: "kein Start-Dorf", stdout: ad + "\nZEUGEN " + JSON.stringify({ fehler: "kein Start-Dorf" }), gruen: false },
                { name: "swiftshader", stdout: roh().replace(ad, "[linse-gpu] google/swiftshader"), gruen: false },
                { name: "der Adapter ungenannt", stdout: roh().replace(ad, "[linse-gpu] ungenannt"), gruen: false },
            ];
        })(),
        pfad: [
            "stamm/siedlung-*.js",
            "stamm/kreatur-*.js",
            "stamm/koerper-*.js",
            "stamm/stoff-instanz.js",
            "stamm/gelaende-kollision.js",
            "stamm/daten.js",
            "koerper-core.js",
            "fachwerk-core.js",
            "save-server.js",
            "scripts/werkbank.cjs",
            "scripts/lib/software-gpu.cjs",
            "scripts/lib/welt-boot.cjs",
        ],
        quelle: "KARTE2 mensch.menge.kollektiv S1 = Abstand nach der Tat > vorher",
    },
    // KARTE 2 leben.tiere.verhalten S1 (Tiefe „Zeitbudget ±20 % am Ethogramm; Riss-Quote Rudel gegen Hirsch 20–40 % (MacNulty)“):
    // tagesbudget und jagdkreis der Kreatur-Linse im Fenster (VERHALTEN_SITZUNG, zwei Teile). Das Budget urteilt wie tiere.K4#2 (je
    // Gattung und Tätigkeit ±20 % am Ethogramm, was die Gattung nicht tut ≤ 0,01; ≥ 12 Paare; Trinken aus Durst, der Gegenlauf „Durst
    // aus“ trinkt 0; die Ruhe steht) — ohne ihren Bären am Fluss: der liest die Gegenprobe der fremden Welt, die nur headless fährt
    // (die Sprosse nennt ihn nicht); die Quote urteilt tiere.K2#1 WÖRTLICH (IM_FENSTER unten: die Funktion jener Station)
    {
        kriterium: "karte2.leben.tiere.verhalten",
        karte2: true,
        staffel: 1,
        geraet: ["radeon", "gtx"],
        beide: true,
        probe: VERHALTEN_SITZUNG,
        gpu: true,
        zeit: false,
        minuten: 8,
        urteil: null, // IM_FENSTER (unten): das Budget hier, die Quote aus tiere.K2#1
        proben: KREATUR_FENSTER_PROBEN.verhalten,
        pfad: [...KREATUR, "gelaende-core.js", "phyto-core.js", "stamm/gelaende-boden.js", "stamm/wasser-hydro.js", "stamm/bild-himmel.js", "save-server.js", "scripts/werkbank.cjs"],
        quelle: "KARTE2 leben.tiere.verhalten S1 = Zeitraffer 24 Spielstunden im Fenster",
    },
    // KARTE 2 leben.tiere.wanderung S1 (Umfang „10 m: Leine um den Geburtsort“, Tiefe „Aufenthalt folgt dem Lebensraum“): der Zwilling
    // von leben.tiere.verhalten (VERHALTEN_SITZUNG, Teil 1 tagesbudget — je Gattung drei Tiere am Ufer, 72 Spielstunden am echten Takt,
    // kein GPU-Mehrpreis). Das Urteil liest je Tier `wander` der Zeile tagesbudget: { g, leineM (leashBaseM × bodySize ± leashSpanM
    // über die Mut-Achse, tetrapoda-core.js wandern), punkte (die Lage je Spiel-Minute über ≥ 24 Spielstunden), flaecheM2 (die
    // konvexe Hülle der 95 % ankernächsten Punkte, MCP 95), anteil (der Punkte in der Boden-Klasse der Gattung, _lebensraumGesetz) }.
    // GRÜN: ≥ 4 Gattungen, JEDES Tier ≥ 1440 Punkte, Fläche in [½, 1½] × π · leineM², Anteil ≥ 0,9. DIE PROBE TRÄGT `wander` NOCH
    // NICHT (scripts/diag-kreatur-leben.cjs, Spiel-Baum, fremde Datei): bis zu jenem Schnitt urteilt die Station ROT „ohne wander“
    {
        kriterium: "karte2.leben.tiere.wanderung",
        karte2: true,
        staffel: 1,
        geraet: ["radeon", "gtx"],
        beide: true,
        probe: VERHALTEN_SITZUNG,
        gpu: true,
        zeit: false,
        minuten: 8,
        urteil: (j, lauf) => {
            const { ad, hw } = hwSitzung(lauf.stdout);
            const t = probeZeile(lauf.stdout, "tagesbudget");
            if (!t) return { gruen: false, zahl: "keine Zeile der Probe tagesbudget im Fenster (Exit " + lauf.exit + ") · " + ad };
            if (t.fehler) return { gruen: false, zahl: "Probe-Fehler tagesbudget: " + t.fehler + " · " + ad };
            if (!Array.isArray(t.wander) || !t.wander.length) return { gruen: false, zahl: "die Probe tagesbudget trägt ohne wander keine Aufenthaltsfläche · " + ad };
            const je = t.wander.map((w) => {
                const soll = Math.PI * w.leineM * w.leineM;
                const q = w.flaecheM2 / soll;
                const ok = w.leineM > 0 && w.punkte >= 1440 && q >= 0.5 && q <= 1.5 && w.anteil >= 0.9;
                return { ok, g: w.g, t: (ok ? "" : "✗ ") + w.g + " " + Math.round(w.flaecheM2) + " m² = " + q.toFixed(2) + "× π·" + w.leineM + "², im Lebensraum " + w.anteil + ", " + w.punkte + " Punkte" };
            });
            const gattungen = new Set(je.map((x) => x.g)).size;
            return {
                gruen: hw && gattungen >= 4 && je.every((x) => x.ok),
                zahl: gattungen + " Gattungen · " + je.map((x) => x.t).join(" · ") + " · " + ad,
            };
        },
        proben: (() => {
            const ad = "[linse-gpu] nvidia/pascal (Probe)";
            const W = [["deer", 18.4], ["deer", 21.0], ["wolf", 15.2], ["fox", 11.8], ["bear", 24.6]];
            const z = (f = () => {}) => {
                const wander = W.map(([g, L]) => ({ g, leineM: L, punkte: 4320, flaecheM2: Math.round(Math.PI * L * L * 0.92), anteil: 0.97 }));
                f(wander);
                return ad + "\n  ✅ tagesbudget " + JSON.stringify({ soll: {}, budget: {}, ruhe: [1500, 12], wander });
            };
            return [
                { name: "jedes Tier im Band seiner Leine und im Lebensraum", stdout: z(), gruen: true },
                { name: "der Wolf streift 3× seine Leine (keine Leine)", stdout: z((w) => (w[2].flaecheM2 *= 3)), gruen: false },
                { name: "der Fuchs klebt am Anker (0,2×)", stdout: z((w) => (w[3].flaecheM2 = Math.round(w[3].flaecheM2 * 0.2))), gruen: false },
                { name: "der Bär steht zu 30 % außerhalb seines Lebensraums", stdout: z((w) => (w[4].anteil = 0.7)), gruen: false },
                { name: "nur 6 Spielstunden (360 Punkte)", stdout: z((w) => w.forEach((x) => (x.punkte = 360))), gruen: false },
                { name: "drei Gattungen", stdout: z((w) => w.splice(3, 2)), gruen: false },
                { name: "die Probe ohne wander (heute)", stdout: ad + "\n  ✅ tagesbudget " + JSON.stringify({ soll: {}, budget: {}, ruhe: [1500, 12] }), gruen: false },
                { name: "swiftshader", stdout: z().replace(ad, "[linse-gpu] google/swiftshader"), gruen: false },
            ];
        })(),
        pfad: [...KREATUR, "gelaende-core.js", "phyto-core.js", "stamm/gelaende-boden.js", "stamm/wasser-hydro.js", "save-server.js", "scripts/werkbank.cjs"],
        quelle: "KARTE2 leben.tiere.wanderung S1 = Aufenthaltsfläche eines Individuums über 1 Spieltag im Fenster",
    },
    // KARTE 2 leben.oeko.netz S1 · leben.oeko.dynamik S1 · leben.tiere.lebenszyklus S1: EIN Lauf der Probe kaskade im Fenster
    // (KASKADE_SITZUNG, Zwillinge), je Sprosse das Urteil der headless-Station WÖRTLICH (IM_FENSTER unten) — netz: oekologie.K1#1 (je
    // Saat und Gattung Stunde 8 gegen 2 in [⅓×, 3×], ≥ 8 Saaten, ≥ 16 ansässige Bestände, kein Takt an der Kappe); dynamik:
    // oekologie.K1#2 (Wölfe weg → Hirsche ≥ +30 %, Jungwuchs ≤ −20 %; bejagt → Wölfe hinab; jedes Intervall ohne die 0, die Mutante
    // „Fraß-Leser aus“ ROT); lebenszyklus: oekologie.K2#1 (Grundbestand je Saat ≥ 4 — kein Aussterben —, halbe Nahrung ≤ −30 % mit
    // Intervall < 0, jeder Hungertod das Älteste, kein Ausbruch) über die 8 Spielstunden des Grundlaufs (die Sprosse verlangt 3)
    ...[
        ["leben.oeko.netz", "8 Saaten im Fenster: jede Art in [⅓×, 3×] des Starts über 6 Spielstunden"],
        ["leben.oeko.dynamik", "Kaskaden-Richtungen mit Intervall, das 0 nicht schneidet"],
        ["leben.tiere.lebenszyklus", "Bestand je Revier über 3 Spielstunden im Band, im Fenster"],
    ].map(([leiter, richter]) => ({
        kriterium: "karte2." + leiter,
        karte2: true,
        staffel: 1,
        geraet: ["radeon", "gtx"],
        beide: true,
        probe: KASKADE_SITZUNG,
        gpu: true,
        zeit: false,
        minuten: 8,
        urteil: null, // IM_FENSTER (unten)
        proben: KREATUR_FENSTER_PROBEN[leiter],
        pfad: [...KREATUR, "save-server.js", "scripts/werkbank.cjs"],
        quelle: "KARTE2 " + leiter + " S1 = " + richter,
    })),
    // mensch.K1 Staffel 2 — die Stadt lebt: in `fehlt` (w4-sitzung-reif; die Probe riss in jeder GPU-Fahrt den Deckel)
    {
        kriterium: "vegetation.K4",
        staffel: 1,
        geraet: ["radeon", "gtx"],
        // M41 = M24 wiederholt (bericht/2110-messschuld-radeon/m24-grund-bild.*): W9 aus dem Ausgabe-Bild, echter Renderer —
        // das Start-Dorf (erwacht in Raten) und das gesetzte Haus des Spielers, je Box des Körper-Satzes Halm- und Boden-Pixel,
        // das Büschel am Gesetz, die Gegenprobe vor der Tür. Gerichtet werden die Häuser des Start-Dorfs (Staffel 1); die
        // Phasen Waise/Ausstattung sind im Bild-Lauf blind und machen den Exit 1 (so auch M24) — das Urteil liest das JSON.
        // Eine Box ohne freies Auge (M24: haus_skandinavisch, haupt) steht beim Namen in der Zahl als ungemessen, nie als ROT
        // (wie M24: 26/27 gesehen, die blinde Box offen benannt); gesehen sein müssen ≥ 90 %. Halm- UND Boden-Pixel zählen wie
        // in M24 und im W9 der Linse: der Boden-Pixel ist der Grund IN der Box (grün = die Halm-Schicht des Boden-Stoffs; trägt
        // die Box eine Diele, jeder Grund durch sie) — 23.10. an 7c6f4b49 der Turm des haus_gotisch, Bild grund-41-0-turm-*.png.
        // Jede Box heißt beim Namen wie das Bild der Linse: Haus-Index/Box-Index (seit 29.10. <AUS>-grund-<i>-<j>-<art>-<v>.png).
        // Seit 29.10. die Probe VEGETATION_K4 in der Welt der Sitzung (oben; vorher der eigene Boot, 6 Soll-Minuten).
        probe: VEGETATION_K4,
        gpu: true,
        zeit: false,
        minuten: 2,
        urteil: (j) => {
            const w = j && j.w9;
            if (!w || !Array.isArray(w.haeuser)) return { gruen: false, zahl: "kein W9 im JSON der Linse (HAUS_WELT_JSON)" };
            if (!w.bild) return { gruen: false, zahl: "W9 ohne Bild (der Lauf fuhr nicht --bild)" };
            const dorf = w.haeuser.filter((h) => !h.spieler);
            const boxen = dorf.flatMap((h) => (h.koerper || []).map((b, jb) => ({ ...b, typ: h.typ, wo: w.haeuser.indexOf(h) + "-" + jb })));
            const name = (b) => b.typ + " " + b.wo + " " + b.art;
            const gesehen = boxen.filter((b) => b.blicke > 0);
            const blind = boxen.filter((b) => !(b.blicke > 0));
            const halm = gesehen.filter((b) => b.halm > 0 || b.boden > 0);
            const bueschel = boxen.filter((b) => b.bueschel > 0);
            const gegen = Math.max(0, ...w.haeuser.map((h) => h.gegenprobe || 0));
            const gruen =
                dorf.length >= 10 &&
                gesehen.length >= Math.ceil(0.9 * boxen.length) &&
                halm.length === 0 &&
                bueschel.length === 0 &&
                gegen > 0;
            const sum = (f) => gesehen.reduce((a, b) => a + (b[f] || 0), 0);
            return {
                gruen,
                zahl:
                    dorf.length + " Häuser des Start-Dorfs, " + gesehen.length + "/" + boxen.length + " Boxen im Bild: Halm " +
                    sum("halm") + " px, Boden " + sum("boden") + " px, Büschel am Gesetz " + bueschel.length +
                    " Boxen; Gegenprobe " + gegen + " px" +
                    (halm.length ? "; Halm/Boden in " + halm.map((b) => name(b) + " " + (b.halm || 0) + "/" + (b.boden || 0) + " px").join(" · ") : "") +
                    (bueschel.length ? "; Büschel in " + bueschel.map((b) => name(b) + " " + b.bueschel).join(" · ") : "") +
                    (blind.length ? "; ungemessen (ohne freies Auge) " + blind.map(name).join(" · ") : ""),
            };
        },
        pfad: [
            "stamm/vegetation-*.js",
            "stamm/siedlung-*.js",
            "stamm/gelaende-*.js",
            "stamm/stoff-*.js",
            "stamm/bild-*.js",
            "stamm/daten.js",
            "fachwerk-core.js",
            "foundry-bruecke.js",
            "phyto-core.js",
            "gelaende-core.js",
            "scripts/diag-haus-welt.cjs",
            "scripts/werkbank.cjs",
            "scripts/lib/wasser-linse.cjs",
            "scripts/lib/ausgabe-aufnahme.cjs",
            "scripts/lib/software-gpu.cjs",
            "scripts/lib/welt-boot.cjs",
            "scripts/lib/stamm.cjs",
        ],
        quelle: "1 = Halm- und Büschel-Pixel 0 in jeder Haus-Box des Start-Dorfs an einem Gerät",
    },
    {
        kriterium: "vegetation.K4",
        staffel: 2,
        geraet: ["radeon", "gtx"],
        // Dieselbe Linse wie #1 (Zwilling: ein Lauf je Gerät), seit vegetation-k4-wasser mit der Wasser-Hälfte: das Haus des
        // Spielers setzt die Werkstatt (`confirmBuild`, die Prägung des Rezepts, schöpfer), jedes Haus wird zusätzlich in Third
        // gesehen (5 m vor der Front, 2,6 m hoch: die Büschel jeder Box gegen das Bild ohne sie), und am See und am Fluss der
        // Mess-Wiese (`__wasserOrte`) je Ego und Third: wo das Wasser vorn liegt (Maske des Wasser-Stoffs) ändert die Natur
        // (Nah-Wiese und Nah-Streu, ohne Schattenwurf) das Bild ohne Wasser-Klasse nicht, der Grund trägt dort keine Halm-Schicht,
        // und am Gesetz steht keine Pflanze im gezeichneten Wasser (`__wasserFlora`). Je Wasser-Blick 20 px Saum (die Kante des
        // Spiegels, wie die Bild-Schwelle der Linse), sonst 0. Blind (ROT): ein Wasser ohne Spiegel im Bild (< 500 px) oder ohne
        // Gegenprobe vor dem Spiegel, ein Haus ohne Third, das Haus des Spielers fehlt. Seit 29.10. dieselbe Probe (Zwilling von #1).
        probe: VEGETATION_K4,
        gpu: true,
        zeit: false,
        minuten: 2,
        urteil: (j) => {
            const w = j && j.w9;
            if (!w || !Array.isArray(w.haeuser)) return { gruen: false, zahl: "kein W9 im JSON der Linse (HAUS_WELT_JSON)" };
            if (!w.bild || !Array.isArray(w.wasser)) return { gruen: false, zahl: "W9 ohne Bild oder ohne Wasser (Linse vor vegetation-k4-wasser)" };
            const boxen = w.haeuser.flatMap((h, i) => (h.koerper || []).map((b, jb) => ({ ...b, n: h.typ + " " + i + "-" + jb + " " + b.art })));
            const gesehen = boxen.filter((b) => b.blicke > 0);
            const haus = gesehen.filter((b) => b.halm > 0 || b.boden > 0 || b.bueschel > 0).map((b) => b.n + " " + b.halm + "/" + b.boden + "/" + b.bueschel);
            const third = w.haeuser.map((h, i) => [h.typ + " " + i, h.third ? h.third.halm + h.third.boden : null]);
            const thirdRot = third.filter(([, v]) => v !== 0);
            const gegen = Math.max(0, ...w.haeuser.map((h) => h.gegenprobe || 0));
            // DAS HAUS DES SPIELERS JE SETZEN (w28-station-quelle): `h.spieler` ist das Haus SEINES Setzens (diag-haus-welt `e === sbE`) — bis
            // dahin las das Urteil dazu `j.werkstatt`, das jedes Setzen überschrieb (nach dem Spieler-Haus der Slot w9-slot)
            const spieler = w.haeuser.filter((h) => h.spieler).length;
            const blicke = w.wasser.flatMap((x) => x.blicke.map((z) => ({ ...z, ort: x.ort })));
            const wasserRot = w.wasser.filter(
                (x) => x.wiese + x.streu > 0 || x.blicke.length < 2 || x.blicke.some((z) => z.spiegel < 500 || z.halm + z.boden > 20) || !x.blicke.some((z) => z.gegen > 0)
            );
            const gruen =
                w.haeuser.length >= 11 &&
                spieler === 1 &&
                gesehen.length >= Math.ceil(0.9 * boxen.length) &&
                !haus.length &&
                !thirdRot.length &&
                gegen > 0 &&
                w.wasser.length === 2 &&
                !wasserRot.length;
            return {
                gruen,
                zahl:
                    w.haeuser.length + " Häuser (" + spieler + " vom Spieler über die Werkstatt gesetzt), " + gesehen.length + "/" +
                    boxen.length + " Boxen im Bild" + (haus.length ? ": Halm/Boden/Büschel in " + haus.join(" · ") : " ohne Halm") +
                    "; Third " + (thirdRot.length ? "ROT " + thirdRot.map(([n, v]) => n + " " + v).join(" · ") : "0 px vor " + third.length + " Häusern") +
                    "; Gegenprobe " + gegen + " px; Wasser " + w.wasser.map((x) => x.ort + " Pflanzen im Wasser " + (x.wiese + x.streu)).join(", ") +
                    "; je Blick Spiegel/Halm/Grund/Gegenprobe " + blicke.map((z) => z.ort + "-" + z.sicht + " " + [z.spiegel, z.halm, z.boden, z.gegen].join("/")).join(" · "),
            };
        },
        pfad: [
            "stamm/vegetation-*.js",
            "stamm/siedlung-*.js",
            "stamm/gelaende-*.js",
            "stamm/wasser-*.js",
            "stamm/stoff-*.js",
            "stamm/bild-*.js",
            "stamm/werkstatt-*.js",
            "stamm/daten.js",
            "fachwerk-core.js",
            "foundry-bruecke.js",
            "phyto-core.js",
            "gelaende-core.js",
            "scripts/diag-haus-welt.cjs",
            "scripts/werkbank.cjs",
            "scripts/lib/wasser-linse.cjs",
            "scripts/lib/welt-orte.cjs",
            "scripts/lib/ausgabe-aufnahme.cjs",
            "scripts/lib/software-gpu.cjs",
            "scripts/lib/welt-boot.cjs",
            "scripts/lib/stamm.cjs",
        ],
        quelle: "2 = jedes Haus und jedes Wasser, auch gesetzte Bauten, beide Geräte",
    },

    // ───────── oekologie.K3 — EIN Furcht-Gesetz (Zweig tier-gesetz-k5, tetrapoda FURCHT_GESETZ) ─────────
    // Probe furcht der Kreatur-Linse (Null-Renderer, R3: sie misst ein Gesetz): je Rolle 4 Orte, das Tier reist über
    // `_serializeCreature` → `_restoreCreatureFromSnapshot` (Speichern), dann geht der Spieler auf es zu; Schlag und Gabe über
    // die Chokepoints damageCreature (source player) und activateCreatureConsumable. Staffel 2 dazu (z.ort): ein Riss in der
    // Zelle der Herde gegen den Gegenlauf mit Feld-Furcht 0. An main fehlt die Probe (ROT „keine Zeile").
    ...[1, 2].map((staffel) => ({
        kriterium: "oekologie.K3",
        staffel,
        geraet: "headless",
        befehl: ["node", "scripts/diag-kreatur-takt.cjs", "--proben", "furcht"],
        env: { KREATUR_TAKT_PORT: "{PORT}" },
        gpu: false,
        zeit: false,
        minuten: 4,
        urteil: (j, lauf) => {
            const z = probeZeile(lauf.stdout, "furcht");
            if (!z) return { gruen: false, zahl: "keine Zeile der Probe furcht (Exit " + lauf.exit + ")" };
            if (z.fehler || !z.erinnert || !z.ort) return { gruen: false, zahl: "Probe-Fehler: " + (z.fehler || "ohne erinnert/ort") };
            const { kontrolle: K, geschlagen: G, gefuettert: F } = z.erinnert;
            const O = z.ort;
            const wesen =
                [...G.erinnerungen, ...F.erinnerungen].every((n) => n >= 1) &&
                K.medianM >= 5 &&
                G.medianM >= 2 * K.medianM &&
                F.medianM <= 0.5 * K.medianM &&
                F.naeherM >= 2;
            const ort = O.gegenlauf >= 0.2 && O.aufenthalt <= 0.5 * O.gegenlauf;
            return {
                gruen: wesen && (staffel === 1 || ort),
                zahl:
                    "geschlagen " + G.medianM + " m gegen Kontrolle " + K.medianM + " m · gefüttert " + F.medianM + " m, selbst " +
                    F.naeherM + " m näher · Gedächtnis nach dem Laden " + G.erinnerungen + " / " + F.erinnerungen +
                    " · Riss-Zelle Aufenthalt " + O.aufenthalt + " gegen Gegenlauf " + O.gegenlauf,
            };
        },
        pfad: [...KREATUR],
        quelle:
            staffel === 1
                ? "1 = ein Wesen, das der Spieler schlug, hält bei der nächsten Begegnung Abstand (Median ≥ 2× ein Kontroll-Wesen), ein gefüttertes nähert sich, ohne Modell, über Speichern"
                : "2 = dazu deponiert ein Riss Furcht am Ort, und die Herde meidet die Zelle (Aufenthalt −50 % gegen den Gegenlauf)",
    })),

    // ───────── tiere.K2 — der Jagd-Kreislauf (Zweig tier-gesetz-k5, tetrapoda JAGD_GESETZ) ─────────
    // Probe jagdkreis (A) je Jagd: die Beute trägt die HP aus dem Leib-Gesetz (Hirsch 168, Kitz 60), drei Szenen — 1 Wolf und
    // 4 Wölfe gegen den gesunden Hirsch, das Rudel gegen das Kitz — mit dem Band nach MacNulty (Schlupfloch hp 1e6 / HP 1:
    // das Band hat ein Oben und ein Unten, hp0 ≥ 100 verlangt den Leib). An main zählt die Probe Riss je Ort (ROT „ohne quote").
    {
        kriterium: "tiere.K2",
        staffel: 1,
        geraet: "headless",
        befehl: ["node", "scripts/diag-kreatur-takt.cjs", "--proben", "jagdkreis"],
        env: { KREATUR_TAKT_PORT: "{PORT}" },
        gpu: false,
        zeit: false,
        minuten: 6,
        urteil: (j, lauf) => {
            const z = probeZeile(lauf.stdout, "jagdkreis");
            if (!z) return { gruen: false, zahl: "keine Zeile der Probe jagdkreis (Exit " + lauf.exit + ")" };
            const Q = z.riss && z.riss.quote;
            if (z.fehler || !Q) return { gruen: false, zahl: "Probe-Fehler: " + (z.fehler || "ohne riss.quote") };
            const band = { einWolf: [0, 0.1], rudel: [0.2, 0.4], kitz: [0.6, 1] };
            const je = Object.entries(band).map(([sz, [lo, hi]]) => {
                const q = Q[sz] || {};
                const v = q.jagden ? q.risse / q.jagden : null;
                return { sz, ok: q.jagden >= 10 && v != null && v >= lo && v <= hi, t: sz + " " + q.risse + "/" + q.jagden + " (HP " + q.hp0 + ")" };
            });
            const hp = Q.rudel && Q.rudel.hp0 >= 100;
            return {
                gruen: je.every((x) => x.ok) && hp && z.riss.rissS != null,
                zahl: "Riss je Jagd " + je.map((x) => (x.ok ? "" : "✗ ") + x.t).join(" · ") + " · erster Riss " + z.riss.rissS + " s",
            };
        },
        pfad: [...KREATUR],
        quelle: "1 = Hetze und Riss mit HP aus dem Leib-Gesetz, Quote im Band über ≥ 10 Seeds",
    },

    // ───────── tiere.K4 — Lebensraum (Zweig tier-gesetz-k5, tetrapoda LEBENSRAUM_GESETZ) ─────────
    // Probe lebensraum: neun Orte (Raster 300 m) je 25 natürliche Geburten, je Tier die Boden-Klasse am Ort gegen die Gattung;
    // die Gegenprobe in einer importierten Welt anderer Saat (lebensraum-gegen). Schlupfloch Hand-Setzen: Saat-Wechsel. An
    // main fehlt die Probe (ROT „keine Zeile").
    {
        kriterium: "tiere.K4",
        staffel: 1,
        geraet: "headless",
        befehl: ["node", "scripts/diag-kreatur-takt.cjs", "--proben", "lebensraum"],
        env: { KREATUR_TAKT_PORT: "{PORT}" },
        gpu: false,
        zeit: false,
        minuten: 5,
        urteil: (j, lauf) => {
            const z = probeZeile(lauf.stdout, "lebensraum");
            if (!z) return { gruen: false, zahl: "keine Zeile der Probe lebensraum (Exit " + lauf.exit + ")" };
            if (z.fehler) return { gruen: false, zahl: "Probe-Fehler: " + z.fehler };
            const g = z.gegen || {};
            const gruen =
                z.n >= 150 && Object.keys(z.gattung || {}).length >= 3 && z.anteil >= 0.9 &&
                !g.fehler && g.n >= 150 && g.anteil >= 0.9 && !!g.saat && g.saat !== z.saat;
            return {
                gruen,
                zahl:
                    "im Lebensraum " + z.drin + "/" + z.n + " = " + z.anteil + " (Saat " + z.saat + ", " + JSON.stringify(z.gattung) + ") · Gegenprobe " +
                    (g.fehler ? g.fehler : g.drin + "/" + g.n + " = " + g.anteil + " (Saat " + g.saat + ")"),
            };
        },
        pfad: [
            ...KREATUR,
            "gelaende-core.js",
            "phyto-core.js",
            "stamm/gelaende-boden.js",
            "stamm/vegetation-wiese.js",
            "stamm/wasser-hydro.js",
            "spec/pruefbuehne/welt.json",
        ],
        quelle: "1 = ≥ 0,9 der Geburten in der Boden-Klasse der Gattung, mit Gegenprobe bei anderem Seed",
    },

    // ───────── tiere.K4 Staffel 2 — der Tag (Zweig tiere-k2k4, tetrapoda ETHOGRAMM_GESETZ) ─────────
    // Probe tagesbudget: je Gattung drei Tiere am Ufer, 12 Spielstunden der Spieler-Uhr eingelaufen, 24 gemessen — das Budget
    // ruhen · nahrung · ziehen gegen das Ethogramm (±20 %; was die Gattung nicht tut, ≤ 0,01), jedes Tier trinkt am Wasser, der
    // Gegenlauf „Durst aus“ trinkt 0, die Ruhe steht (< 3 % bewegt); Probe lebensraum: je Wurf der Bär am Fluss gegen abseits in
    // zwei Saaten (Schlupfloch Zeitplan: das Budget kommt aus den Pegeln, die Täter alte Uhr und leerer Ruhe-Pegel sind ROT). An
    // main fehlt die Probe tagesbudget (ROT „keine Zeile“).
    {
        kriterium: "tiere.K4",
        staffel: 2,
        geraet: "headless",
        befehl: ["node", "scripts/diag-kreatur-takt.cjs", "--proben", "lebensraum,tagesbudget"],
        env: { KREATUR_TAKT_PORT: "{PORT}" },
        gpu: false,
        zeit: false,
        minuten: 6,
        urteil: (j, lauf) => {
            const t = probeZeile(lauf.stdout, "tagesbudget");
            const l = probeZeile(lauf.stdout, "lebensraum");
            if (!t || !l) return { gruen: false, zahl: "keine Zeile der Probe " + (t ? "lebensraum" : "tagesbudget") + " (Exit " + lauf.exit + ")" };
            if (t.fehler || l.fehler || !l.baer) return { gruen: false, zahl: "Probe-Fehler: " + (t.fehler || l.fehler || "ohne baer") };
            const je = Object.entries(t.soll || {}).flatMap(([g, S]) =>
                Object.entries(S).map(([k, v]) => {
                    const ist = t.budget[g][k];
                    return { ok: v > 0 ? Math.abs(ist / v - 1) <= 0.2 : ist <= 0.01, t: g + " " + k + " " + ist + "/" + v };
                })
            );
            const tr = t.truenke || [];
            const durst = tr.length >= 12 && tr.every((n) => n >= 1) && t.amWasser === tr.reduce((a, b) => a + b, 0) && t.durstAus === 0;
            const ruhe = t.ruhe[0] >= 1000 && t.ruhe[1] < 0.03 * t.ruhe[0];
            const gb = (l.gegen && l.gegen.baer) || { fluss: [0, 0], sonst: [0, 0] };
            const [F, N] = ["fluss", "sonst"].map((k) => [l.baer[k][0] + gb[k][0], l.baer[k][1] + gb[k][1]]);
            const baer = F[0] >= 10 && N[0] >= 10 && F[1] > 0 && F[1] / F[0] >= (2 * N[1]) / N[0];
            return {
                gruen: je.length >= 12 && je.every((x) => x.ok) && durst && ruhe && baer,
                zahl:
                    "Budget " + je.map((x) => (x.ok ? "" : "✗ ") + x.t).join(" · ") + " · Trünke " + tr.join(",") + " (am Wasser " +
                    t.amWasser + ", Durst aus " + t.durstAus + ") · Ruhe bewegt " + t.ruhe[1] + "/" + t.ruhe[0] + " · Bär am Fluss " +
                    F[1] + "/" + F[0] + " Würfe, abseits " + N[1] + "/" + N[0],
            };
        },
        pfad: [
            ...KREATUR,
            "gelaende-core.js",
            "phyto-core.js",
            "stamm/gelaende-boden.js",
            "stamm/wasser-hydro.js",
            "stamm/bild-himmel.js",
            "spec/pruefbuehne/welt.json",
        ],
        quelle: "2 = dazu das Tages-Budget je Gattung ±20 % am Ethogramm, Trinken aus Durst (Mutante „Durst aus“ → 0), am Fluss Bären-Sichtung ≥ 2× wahrscheinlicher",
    },

    // ───────── tiere.K2 Staffel 2 — das Mahl und das Wolfsrevier im Bild (Zweig tiere-k2k4) ─────────
    // (1) das Mahl, die Probe `mahl` der Kreatur-Linse in der Welt der Sitzung (`diag-kreatur-takt --werkbank $W --proben mahl`): das
    // Rudel gegen den gesunden Hirsch an den Orten der Szene rudel von jagdkreis, Jagd um Jagd bis zum ersten Riss, danach frisst
    // es ≥ 60 s der 120 s (z.riss.fressS), Fuchs oder Bär sind ≤ 120 s am Aas (gaeste[].kommtS) — 120 Spiel-Sekunden sind 7 200 Takte
    // des Kreatur-Takts, nie Wanduhr; (2) das Wolfsrevier: der nächste Ort der Boden-Klasse wald 50–400 m um den Spieler, der Spieler
    // 30 m daneben (`umstellen`), vier Wölfe als Verband reißen am echten Takt ein Kitz und fressen (≥ 2), geschossen aus dem
    // Ausgabe-Pfad 8 m vor dem Riss, 2,2 m hoch, 1920×1080: die Wölfe im Bild (Klasse tier:wolf ≥ 800 px — vier Sichtungen zu
    // 200 px), die Abnahme GRÜN. Ports: save-server {PORT}, Werkbank {PORT}+20000; das Revier räumt die Tiere (mutiert).
    // BIS w4-stationen-schnell-a lief das Mahl als ganze Probe jagdkreis in einer EIGENEN Null-Welt neben der Sitzung (eigener Browser,
    // eigener Boot, 100 Jagden der Quote — GTX b4bcf19c: die BILD-Zeile stand, der Deckel 90 s riss im `wait`); ihr Grund „im Fenster
    // misst die Probe ihren Sprinter am Spieler des Fensters“ fiel mit der Sprinter-Bühne (a1fed083), die Quote misst tiere.K2#1
    {
        kriterium: "tiere.K2",
        staffel: 2,
        geraet: ["radeon", "gtx"],
        probe: { sek: 10, befehl: [
            "bash",
            "-c",
            [
                "A=$(printf %s '{AUS}' | tr '\\\\' /); B=\"${A%.json}\"",
                "S=$(( {PORT} )); W=$(( {PORT} + 20000 )); export WERKBANK_PORT=$W",
                "node scripts/diag-kreatur-takt.cjs --werkbank $W --proben mahl",
                "node scripts/werkbank.cjs fenster 1920 1080 > /dev/null 2>&1",
                "erg() { node -e 'const t = require(\"fs\").readFileSync(0, \"utf8\"); console.log(JSON.stringify(JSON.parse(t.slice(t.indexOf(\"{\"))).ergebnis))'; }",
                "O=$(node scripts/werkbank.cjs eval 'const pm = r.state.playerMesh.position; let O = null; for (let ring = 2; ring <= 16 && !O; ring++) for (let q = 0, n = ring * 6; q < n && !O; q++) { const a = (q / n) * 2 * Math.PI, x = pm.x + Math.cos(a) * ring * 25, z = pm.z + Math.sin(a) * ring * 25; if (r._landAt(x, z) && r._bodenKlasseAt(x, z) === \"wald\" && r._bodenKlasseAt(x + 30, z) !== \"fluss\" && r._kreaturGrundFrei(x, z) && r._kreaturGrundFrei(x + 30, z)) O = [+x.toFixed(1), +z.toFixed(1)]; } return O;' | erg); echo \"ORT $O\"",
                "node scripts/werkbank.cjs umstellen $(node -e 'const o = JSON.parse(process.argv[1]); console.log(o[0] + 30, o[1])' \"$O\") > \"$B-umstellen.txt\" 2>&1",
                "R=$(node scripts/werkbank.cjs eval 'const s = r.state, pm = s.playerMesh.position; r.setGameMode(\"pfad\"); const O = { x: pm.x - 30, z: pm.z }; for (const c of [...s.creatures, ...s.leichname]) r.removeCreature(c); const neu = (x, z, seele, gr) => { const c = r.spawnCreatureAt(x, r.getTerrainHeightAt(x, z) + 0.5, z, \"happy\", seele, { precise: true, bodySize: gr }); c.userData.emotions = { joy: 0, awe: 0, sorrow: 0, hope: 0, peace: 0, chaos: 0 }; return c; }; const kitz = neu(O.x, O.z, \"wesen\", 0.6); const W = [0, 1, 2, 3].map((i) => neu(O.x + Math.cos(Math.PI + (i - 1.5) * 0.5) * 25, O.z + Math.sin(Math.PI + (i - 1.5) * 0.5) * 25, \"wolf\", 1)); r._kreaturVerbinden(W); let rissS = null, k = 0; const frisst = () => W.filter((c) => c.userData._motionZustand === \"fressen\").length; for (; k < 7200 && (rissS === null || (frisst() < 3 && k / 60 < rissS + 20)); k++) { r._kreaturStossSchritt(1 / 60); r._leibKontakte(); r.updateCreatures(1 / 60); if (rissS === null && s.leichname.includes(kitz)) rissS = +(k / 60).toFixed(1); } const fressen = frisst(); const nah = W.filter((c) => Math.hypot(c.position.x - kitz.position.x, c.position.z - kitz.position.z) < 4).length; const K = kitz.position, d = Math.hypot(pm.x - K.x, pm.z - K.z) || 1, ax = K.x + ((pm.x - K.x) / d) * 8, az = K.z + ((pm.z - K.z) / d) * 8; return { ort: r._bodenKlasseAt(O.x, O.z), kamera: [ax, r.getTerrainHeightAt(ax, az) + 2.2, az, K.x, K.y + 0.4, K.z].map((v) => +v.toFixed(2)), klasse: r._bodenKlasseAt(kitz.position.x, kitz.position.z), rissS, fressen, nah, woelfe: W.length };' | erg); echo \"REVIER $R\"",
                "node scripts/werkbank.cjs bild $(node -e 'console.log(JSON.parse(process.argv[1]).kamera.join(\" \"))' \"$R\") --w 1920 --h 1080 --klasse '^tier:' --ziel Riss --datei \"$B-wolfsrevier.png\" > \"$B-bild.txt\" 2>&1",
                "echo \"BILD $(grep -o '\"abnahme\": \"[^\"]*\"' \"$B-bild.txt\")\"",
                "cp \"$B-wolfsrevier.abnahme.json\" \"$A\"",
                ...tierKegelZeilen("R", ["wolf"], 800),
            ].join("\n"),
        ],  mutiert: true },
        gpu: true,
        zeit: false,
        minuten: 12,
        urteil: (j, lauf) => {
            const z = probeZeile(lauf.stdout, "mahl");
            const R = z && z.riss;
            if (!R || z.fehler) return { gruen: false, zahl: "keine Zeile der Probe mahl (Exit " + lauf.exit + (z && z.fehler ? ": " + z.fehler : "") + ")" };
            const rv = jsonZeile(lauf.stdout, /^REVIER /);
            const w = j && j.klasse && (j.klasse.klassen || {})["tier:wolf"];
            const b = (j && j.bild) || {};
            const gaeste = (R.gaeste || []).map((G) => G.seele + " " + G.kommtS + " s");
            const mahl = R.rissS != null && R.fressS >= 60 && (R.gaeste || []).some((G) => G.kommtS != null && G.kommtS <= 120);
            const bild = !!rv && rv.ort === "wald" && rv.rissS != null && rv.fressen >= 2 && !!w && w.pixel >= 800 && b.w === 1920 && b.h === 1080 && j.ok === true;
            const T = jsonZeile(lauf.stdout, /^TIERE /);
            const fehlt = tierKegelFehlt(T, j, ["wolf"], 800);
            return {
                gruen: mahl && bild && !fehlt.length,
                zahl:
                    "Fressen " + R.fressS + " s nach dem Riss bei " + R.rissS + " s, am Aas " + gaeste.join(", ") + " · Wolfsrevier " +
                    (rv ? rv.ort + ", Riss " + rv.rissS + " s, " + rv.fressen + " fressen" : "ohne REVIER-Zeile") + ": tier:wolf " +
                    (w ? w.pixel : 0) + " px in " + b.w + "×" + b.h + tierKegelZahl(T, ["wolf"]) + (fehlt.length ? " · nicht im Bild-Kegel: " + fehlt.join(" · ") : "") +
                    ", " + ((j && j.zeile) || "ohne Abnahme-Zeile"),
            };
        },
        proben: [
            { name: "die Radeon am 7de938ab: vier Wölfe im Kegel, 6 995 px", stdout: [K2_MAHL, K2_REVIER, tiereZeile([["wolf", 8.4, -0.2, true], ["wolf", 9.1, 0.1, true], ["wolf", 7.6, 0.3, true], ["wolf", 10.2, -0.4, true]])].join("\n"), j: k2Abnahme(6995), gruen: true, zahl: /im Kegel wolf 4\/4/ },
            { name: "die GTX am 7de938ab: vier Wölfe im Kegel, 110 px — das Urteil bleibt ROT, die Zahl nennt die Zeichnung", stdout: [K2_MAHL, K2_REVIER, tiereZeile([["wolf", 8.4, -0.2, true, 1], ["wolf", 9.1, 0.1, true, 1], ["wolf", 7.6, 0.3, true], ["wolf", 10.2, -0.4, true]])].join("\n"), j: k2Abnahme(110), gruen: false, zahl: /tier:wolf 110 px in 1920×1080 · im Kegel wolf 4\/4 Satz 2,/ },
            { name: "MUTANTE zwei Wölfe hinter der Kamera, 110 px — die Pose zeigt sie nicht (der Läufer: MESSORT)", stdout: [K2_MAHL, K2_REVIER, tiereZeile([["wolf", 8.4, -0.2, true], ["wolf", 3.1, 1.6, false], ["wolf", 2.2, -3.0, false], ["wolf", 10.2, -0.4, true]])].join("\n"), j: k2Abnahme(110), gruen: false, zahl: /nicht im Bild-Kegel: wolf .*3\.1 m ndc 1\.6\/0\.1/ },
            { name: "die alte Probe ohne TIERE-Zeile, 6 995 px — das Maß hält, die Zahl sagt es", stdout: [K2_MAHL, K2_REVIER].join("\n"), j: k2Abnahme(6995), gruen: true, zahl: /ohne TIERE-Zeile/ },
        ],
        pfad: [
            ...KREATUR,
            "stamm/bild-*.js",
            "stamm/stoff-*.js",
            "stamm/vegetation-*.js",
            "stamm/gelaende-boden.js",
            "gelaende-core.js",
            "phyto-core.js",
            "save-server.js",
            "scripts/werkbank.cjs",
            "scripts/lib/ausgabe-aufnahme.cjs",
            "scripts/lib/abnahme-urteil.cjs",
            "scripts/lib/software-gpu.cjs",
        ],
        quelle: "2 = dazu Fressen ≥ 60 s, der Kadaver lockt Fuchs oder Bär ≤ 120 s, Station Wolfsrevier im Bild beider Geräte",
    },

    // ───────── tiere.K5 Staffel 1 — Begegnung im Bild (Zweig tier-sicht, `werkbank lauf --wandern kreis`) ─────────
    // DIE WELT DER SITZUNG (punkte.cjs fahreSitzung) an der Mess-Wiese, 1280×720 (das Maß der Sichtung), der
    // Bestand des Spiels (`--tiere frei`, das Bestands-Gesetz; keine Tiere der Bühne). Je Sicht (Ego, Third) `umstellen --ort
    // wiese` und der Kreis der Werkbank (`lauf`, `wandern: kreis`): der Spieler GEHT 600 Spiel-s (Taste W, das Tempo des Spiels) eine Runde, der
    // Blick dreht mit; eine Sichtung = ein Tier deckt ≥ 200 px der Klassen-Maske tier im Ausgabe-Bild (G und G2 mit, O ohne Tiere unter
    // der EINEN Uhr, je Pixel das nächste Tier, dessen Körper-Kugel ihn deckt), jedes Tier zählt einmal. GRÜN: in BEIDEN Sichten ≥ 3
    // Sichtungen über ≥ 600 Spiel-s und kein Tier erschien im Blick (`imBlick` 0, das Schlupfloch). Genesis fehlt der Station: der
    // Ring der Tore liegt auf dem Kreis (R 11 m um den Start), der Gang ginge durch ein Tor — die Wiese trägt beide Sichten.
    // IN DER SITZUNG (proben-welt.cjs `tierKreis`): der Kreis im ZEITRAFFER der Schleife (2 Takte zu 0,5 s Spiel-Zeit je Bild) — 600
    // Spiel-s je Sicht sind das Kriterium, die Wanduhr nicht.
    // DIE SICHTUNG JE BEGEGNUNG (w16-tier-blick-pm): bis 8efb6318 zählte die Station nur in ihren Schüssen — je ungesehenem Tier im Blick
    // ein Paar aus drei Aufnahmen zu 33 Bildern mit Abnahme, höchstens alle 2 Spiel-s, geprüft je 250 ms Wanduhr (≈ 1 Prüfung je 17
    // Spiel-s an der Radeon); der Deckel 90 s riss nach 384 Spiel-s Ego (23 Schuss-Paare, gesehen 0), die Null-Renderer-Sonde
    // (w16-tier-blick d8166bb8) zählte an main je 600 Spiel-s Ego Σ15, Third Σ18 in vier Läufen. JETZT prüft der Kreis JEDE Spiel-Sekunde
    // (ein Raffer-Bild) und zeichnet, steht ein ungesehenes Tier im Blick, die Maske aus drei EINZEL-Bildern des Ausgabe-Pfads (je der
    // Neubeginn der Folge, ohne die 32 Bilder der Geschichte, ohne Rücklese der Abnahme): jede Begegnung zählt, solange sie im Blick
    // steht, nicht nur ein Schuss-Treffer; keine Kappe bei der Staffel. EIN Gerät (die Staffel: „an einem Gerät"; w4-fehlt-acht): die
    // Radeon, die schnellere CPU (der Kreis rechnet 12 000 Takte; Bewohner-Takt Radeon 1,98 gegen GTX 3,25 ms, 715754fc).
    // DER RAFFER TAKTET BEI RUHENDEM LOOP (proben-welt.cjs): im alten Raffer trugen 8 von 10 Takten je Raffer-Bild als Zwischen-Takte
    // kein Leben (headless 184 von 200 Takten ausgesetzt) — die Tiere lebten 0,2 Spiel-s je Spiel-Sekunde; jetzt trägt jeder Takt die
    // ganze Welt, und die Uhr läuft ×5 (Takt-Deckel 0,5 s, Fix-Schritte 40): 1 200 Takte je Sicht.
    // DER DECKEL 90 s (die Ausnahme der Fahrt): an der Radeon 94d9c5a6 riss er mit der Uhr ×2 — Ego allein 74,8 s Wanduhr (≈ 0,1 s je
    // Spiel-s ohne Maske, 63 Masken), Third kam nicht mehr dran, UNGEMESSEN. Die Kosten folgen der ZAHL der Takte (jeder trägt Streuen,
    // Wiese, Stufen, Bild und Leben eines ganzen Takts; headless-Profil 14,6 ms je Takt): die Uhr ×5 rechnet 2 400 statt 6 000 Takte,
    // das Gesetz der Tiere im Band der Streuung (proben-welt.cjs, DIE UHR ×5). Reißt er, nennt FORTSCHRITT Spiel-s, Prüfungen, Masken,
    // ihre Sekunden (`maskeS`) und Sichtungen am Deckel.
    // HEADLESS an main 8efb6318 (swiftshader, Fenster 320×180, die Schwelle am Puffer normiert 12,5 px; 06.11., w16-tier-blick-pm):
    // Ego 2 Sichtungen in 600 Spiel-s (Bär 21 m, Wesen 65 m; 601 Prüfungen, 47 Masken), Third 5 (Wolf 23 m, Fuchs 15 m, Wesen 54/55/75 m;
    // 601 Prüfungen, 230 Masken), Bestand bis 20, im Blick erschienen 0 — ROT an Ego (2 < 3); die Vor-Fassung (Prüfung jede zweite
    // Spiel-s) Ego 2 (Bär 19 m, Wesen 49 m). Wanduhr headless 678 s Ego, 1 630 s Third: die Zahl der Radeon steht aus.
    // RADEON an main 94d9c5a6 (Uhr ×2): Ego 4 Sichtungen (Bär 647 px 25 m, Wesen 241/207/246 px 56/47/129 m; 613 Prüfungen, 63 Masken)
    // in 74,8 s Wanduhr, Third ungemessen — der Deckel riss.
    // DER KREIS IM DECKEL (w19-tier-kreis-pm, headless an main 5fb21e29, 320×180): die Uhr ×5 (proben-welt.cjs) — ohne Masken je Sicht
    // 22–36 s Wanduhr (Uhr ×2: 47–52 s; ein Takt zu 1 s brachte nichts mehr, 22–27 s: der Rest folgt der Spiel-Zeit); je Raffer-Bild
    // EIN Bild (die Leine hält das des ersten Takts, `bilder` in der KREIS-Zeile); DIE MASKE BÜNDELT: jede Maske zählt JEDES Tier im
    // Blick, und ein Tier, dessen hochgerechnete Fläche (px der letzten Maske × Wachstum der möglichen Fläche) unter der halben
    // Schwelle bleibt, kehrt erst nach 6 Spiel-s wieder (sonst wie bisher nach 2 Spiel-s oder bei 20 % mehr) — zwei ferne Wesen
    // (90–240 m, 0–0,4 der Schwelle) lösten versetzt alle 3 Spiel-s eine Maske aus. Gemessen voll: Ego 31 Masken, 0 Sichtungen (kein
    // Tier näher als 54 m mit Masken-Chance), Third 30 Masken, 3 Sichtungen (Fuchs 272 px 18 m, Wesen 208 px 63 m und 35 m) — die
    // Masken an swiftshader 212–223 s je Sicht (≈ 7 s je Maske), die Takte ~36 s. Das Urteil bleibt: GRÜN nur ≥ 3 je Sicht über
    // ≥ 600 Spiel-s ohne Tier im Blick; die Radeon-Zahl im Deckel steht aus (FORTSCHRITT nennt `maskeS`).
    {
        kriterium: "tiere.K5",
        staffel: 1,
        geraet: ["radeon", "gtx"],
        probe: {
            befehl: PW.torBefehl(PW.tierKreis),
            // DIE TEILE (w26-deckel-klasse): 1200 Spiel-s (je Sicht 600, „je 10 Spielminuten“) trugen an der Radeon über 90 s — 87537d3f,
            // 77265b04, a7a9d7bf, e84fd1fb am 90-s-Deckel gerissen (Ego 555 Spiel-s nach 50,0 s), e475c6b4 88,9 s. Der Kreis lebt in der
            // Seite und läuft über die Naht der Teile weiter (proben-welt.cjs tierKreis), jeder Teil im Gesetz 45 s
            sek: 45,
            teile: 5,
            mutiert: false,
        },
        gpu: true,
        zeit: false,
        minuten: 30,
        urteil: kreisUrteil,
        proben: [
            { name: "die Begegnung zählt in beiden Sichten (3 und 4 Tiere ≥ 200 px, keines erschien im Blick)", stdout: kreisRoh(), gruen: true },
            { name: "Mutante Bestand 0: keine Geburt, kein Tier — 0 Sichtungen", stdout: kreisRoh((k) => Object.assign(k, { gesehen: [], max: 0, masken: 0 })), gruen: false },
            { name: "Mutante ein Tier erscheint IM Blick (das Schlupfloch)", stdout: kreisRoh((k, s) => (s === "third" && (k.imBlick = 1), k)), gruen: false },
            { name: "der Kreis endet vor 600 Spiel-s (der Deckel der Fahrt)", stdout: kreisRoh((k, s) => (s === "ego" && (k.spielS = 384), k)), gruen: false },
            { name: "zwei Sichtungen in Ego", stdout: kreisRoh((k, s) => (s === "ego" && k.gesehen.splice(2), k)), gruen: false },
            { name: "Third misst in Ego (die Sicht wechselt nicht)", stdout: kreisRoh((k, s) => (s === "third" && (k.sicht = "first"), k)), gruen: false },
            { name: "keine KREIS-Zeile der Third", stdout: kreisRoh().split("\n")[0], gruen: false },
        ],
        pfad: [
            ...KREATUR,
            "stamm/bild-*.js",
            "stamm/koerper-bewegung.js",
            "stamm/dirigent-takt.js",
            "save-server.js",
            "scripts/werkbank.cjs",
            "scripts/lib/ausgabe-aufnahme.cjs",
            "scripts/lib/abnahme-urteil.cjs",
            "scripts/lib/software-gpu.cjs",
        ],
        quelle: "1 = ≥ 3 Tier-Sichtungen im Ausgabe-Bild je 10 Spielminuten an einem Gerät",
    },

    // ───────── affekt.K1 — die Wertung antwortet am Ort (affekt-k1-ort) ─────────
    {
        kriterium: "affekt.K1",
        staffel: 1,
        geraet: "headless",
        // gate:weltakt-wache (T) an der Mess-Wiese, Null-Renderer, der Leib steht — 10× „pflege das land" je 30 s Spielzeit über den
        // echten Weg (processChatCommand → dslEval → _tatWerten), δ aus der Situation (`_playerSituationWohl`), die Antwort im
        // Vogel-Chor der Lage, die der Ausgabe-Pfad abtastet, gegen 32 m daneben; die gestempelte Freude trägt 0 (Schlupfloch)
        befehl: ["node", "scripts/diag-weltakt-wache.cjs"],
        env: { WELTAKT_WACHE_PORT: "{PORT}" },
        gpu: false,
        zeit: false,
        minuten: 5,
        urteil: (j, lauf) => {
            const z = jsonZeile(lauf.stdout, /^\s*(✅|❌) tat-k1 \{/);
            if (!z || !Array.isArray(z.delta) || !z.delta.length || !Array.isArray(z.antwortDb))
                return { gruen: false, zahl: "keine Zeile tat-k1 (Exit " + lauf.exit + ")" };
            const [d1, dn] = [z.delta[0], z.delta[z.delta.length - 1]];
            const st = z.stempel || {};
            const gruen = z.gruen === true && d1 > 0 && Math.abs(dn) <= 0.3 * d1 && z.antwortDb[0] > 0 && z.nachbarDb <= 0.5 && !st.delta && !st.antwort;
            return {
                gruen,
                zahl:
                    "δ Tat 1 " + d1 + " → Tat " + z.delta.length + " " + dn + " (" + (Math.abs(dn) / d1).toFixed(3) + " ≤ 0,3), Vogel-Chor am Ort " +
                    z.antwortDb[0] + " dB, Nachbar " + z.nachbarDb + " dB, Stempel " + st.delta + "/" + st.antwort,
            };
        },
        pfad: ["stamm/feld-sprache.js", "stamm/feld-dsl.js", "stamm/feld-leben.js", "stamm/klang.js", "klang-core.js",
            "stamm/dirigent-takt.js", "scripts/diag-weltakt-wache.cjs", "scripts/lib/welt-boot.cjs", "scripts/lib/ausgabe-aufnahme.cjs"],
        quelle: "1 = Gewöhnung (δ von Tat 10 ≤ 0,3 × Tat 1) und Antwort am Ort (ΔE ≥ 2 am Ort der Tat gegen die Nachbarzelle, oder ein Klang-Parameter am Ort) an einer Pose",
    },

    // ───────── affekt.K4 Staffel 1 — die Stimme des Felds (Zweig w3s-stimme) ─────────
    // Der Gang (`stimmeGang`, oben) auf einer Null-Seite: 30 Spielminuten mit Nexus, KI und Spieler; jede Zeile der Dialog-Box gegen
    // die Wahrheit der Effekt-Tafel (Schreiber, Ort, Ursache, Gesetz, die übrigen Taten), je 30 s höchstens eine Zeile, keine Zeile
    // ohne Tat, keine Tat im Blick ohne Zeile, jede Klasse wirkt (Nexus, sein Gesetz, sein Wetter-Wunsch, KI, ihr Gesetz, Spieler,
    // fern). Headless (Null-Renderer, Zweig w3s-stimme am Kopf 232b6f23, trocken über diesen Befehl): 30 Spielminuten, 55 Zeilen, 0 falsch,
    // Abstand 30 s, 0 ohne Tat, Klassen Nexus 66 · sein Gesetz 214 · sein Wetter-Wunsch 21 · KI 3 · ihr Gesetz 11 · Spieler 2 · fern
    // 86 — GRÜN; Mutante „schreiber" ROT (jede Gesetzes-Zeile „Der Nexus"), Mutante „takt" ROT (243 Zeilen, Abstand 0 s). Vorher
    // (main 557d4aad, derselbe Gang): der Nexus würfelte `say` aus dem Pool (Zeile ohne Tat), sein Wetter war keine Tat (ohne Zeile),
    // die Ursache einer Tat im Zweig eines `when` hieß „aus eigenem Antrieb".
    // DIE WAHRHEIT DES WESENS (w12-g2-proben): seit 12cc6d3e9 weicht an der vollen Kappe ein Bestand-Tier dem Akt (`_bestandWeicht`) —
    // die Zahl der Wesen bleibt, die Tat wirkt; die Probe zählte spawn_creature nur bei wachsender Zahl. Verworfen am main b62542c9 nach
    // der alten Regel 15 spawn_creature an der Kappe (12 davon mit neuem Wesen), dazu Wetter ohne Wechsel, Würfe „Unbekannter Ort“ und
    // zwei Akte an der Kappe ohne Weichenden. Jetzt wirkt ein Akt mit mindestens einem NEUEN Wesen nach Identität: am main b62542c9 57
    // Zeilen, 5 falsch (Farm 4) → 55–57 Zeilen, 0 falsch in drei Gängen; die Mutanten bleiben ROT (schreiber 38 falsch, takt Abstand 0 s).
    {
        kriterium: "affekt.K4",
        staffel: 1,
        geraet: "headless",
        befehl: ["node", "-e", "(" + knapp(stimmeLauf) + ")()", "{AUS}", "-", knapp(stimmeGang), knapp(stimmeUrteil)],
        gpu: false,
        zeit: false,
        minuten: 6,
        urteil: (j) => {
            const g = j && Array.isArray(j.laeufe) ? j.laeufe[0] : null;
            if (!g || j.fehler || g.mutante) return { gruen: false, zahl: "kein Gang" + (j && j.fehler ? ": " + j.fehler : "") };
            const rot = stimmeUrteil(g);
            return {
                gruen: rot.length === 0,
                zahl: g.minuten + " Spielminuten, " + g.zeilen + " Zeilen, " + g.falschN + " falsch, Abstand " + g.abstand + " s, offen " + g.offen +
                    " s, ohne Tat " + g.ohneTat.length + ", Klassen " + JSON.stringify(g.klassen) + ", verworfen " + Object.values(g.verworfen || {}).reduce((a, b) => a + b, 0) +
                    (rot.length ? " · " + rot.slice(0, 3).join(" · ") : ""),
            };
        },
        pfad: ["stamm/feld-sprache.js", "stamm/feld-dsl.js", "stamm/feld-nexus.js", "stamm/feld-leben.js", "stamm/werkstatt-hud.js",
            "stamm/bild-himmel.js", "stamm/dirigent-takt.js", "stamm/kreatur-leben.js", "scripts/lib/welt-boot.cjs", "scripts/lib/ausgabe-aufnahme.cjs"],
        quelle: "1 = jede Tat von Nexus oder KI im Blick schreibt eine Zeile mit Ort, Ursache und Gesetz in die Dialog-Box, Faktentreue gegen state 100 %, ≤ 1 Zeile je 30 s (Vorlage ohne Modell)",
    },
    // ───────── affekt.K4 Staffel 2 (w5-s2-g2) — „warum regnet es?“ (warumSzene, warumLauf, warumUrteil oben): die Staffel nennt beide Geräte —
    // EINE Probe der Sitzung (radeon, gtx), zwei Fragen an das Modell der Sitzung. DIE FAHRT: Radeon 1 783 → 1 798, GTX 1 784 → 1 799 von
    // 1 800 s (der Deckel 15 s: zwei Antworten des Modells, je ~2–5 s). Ungemessen bis zur Fahrt.
    {
        kriterium: "affekt.K4",
        staffel: 2,
        geraet: ["radeon", "gtx"],
        probe: { sek: 15, befehl: WARUM_BEFEHL },
        gpu: true,
        zeit: false,
        minuten: 2,
        urteil: (j, lauf) => warumUrteil(j || jsonZeile(lauf.stdout, /^WARUM /)),
        proben: WARUM_PROBEN,
        pfad: ["stamm/feld-nexus.js", "stamm/dienst.js", "stamm/bild-himmel.js", "stamm/werkstatt-hud.js", "stamm/feld-sprache.js", "spec/abnahme/ki-korpus.json", "scripts/lib/welt-boot.cjs"],
        quelle: "2 = „warum regnet es?“ nennt den wahren Schreiber, mit Modell erzählend (Korpus-Prädikat), beide Geräte",
    },

    // ───────── affekt.K1 Staffel 2 — die schädliche Tat kehrt das Vorzeichen um (Zweig affekt-wert) ─────────
    // Der Wert-Gang (`wertGang`, oben) in EINER Werkbank an der Weiche an der Mess-Wiese, Port {PORT}+20000: vier Gänge (12 und
    // 22 Uhr × Ego und Third) mit den echten Verben — fällen (tryMouseBreak), töten (damageCreature von Spieler-Hand), pflegen
    // („pflege das land") —, dann 30 min Ruhe in Spielzeit und wieder pflegen. GRÜN, wenn in jedem Gang: fällen und töten werten
    // negativ (δ < 0) und die Stimme des Orts im Ausgabe-Pfad verstummt (< 0 dB), pflegen wertet positiv und sie singt auf
    // (> 0 dB), nach der Ruhe wertet pflegen wieder ≥ 0,9 seines Ertrags (die Erwartung des Orts ist vergessen: die Baseline),
    // jede Antwort binnen 2 s, 32 m daneben |Antwort| ≤ 0,5 dB; am Tag antwortet der Vogel-Chor, in der Nacht die Grillen.
    // Headless (Null-Renderer, affekt-wert): fällen δ −0,12 / −4,79 dB, töten −0,03 / −1,2 dB, pflegen +0,25 / +9,0 dB, Ruhe
    // 0,243–0,246 von 0,247–0,25, Antwort 0,05 s, Nachbar 0 — in allen vier Gängen. Vorher (main 19606f2e, derselbe Gang
    // headless) ROT: fällen und töten keine Tat (das Buch nennt keinen Op, 0 dB), nachts 0 dB auch beim Pflegen.
    // IN DER SITZUNG (29.10.): die Diagonale WERT_GAENGE (12 Uhr Ego, 22 Uhr Third) — die Gänge fällen, töten und bauen in der Welt
    // (mutiert)
    // DIE ZEHN TATEN (erleben.sinn.ziele S1 der Karte 2) fahren seit pm-front-f1 als eigene Station karte2.erleben.sinn.ziele#1 (unten)
    {
        kriterium: "affekt.K1",
        staffel: 2,
        geraet: ["radeon", "gtx"],
        // DIE FAHRT (Eichlauf Radeon b3f9ae95 29.10.: 43,2 s GRÜN am Deckel 45 — die GTX risse ihn): der Deckel steht in der Tafel der Fahrt (punkte.cjs DIE DECKEL)
        // DER DECKEL NACH SEINER MESSUNG (w4-fehlt-acht): Radeon eich3–5 (4f098fa6, 00763f54) 3,0 · 3,0 · 2,4 s am selben Abdruck —
        // 10 s, das Mindeste der Fahrt (vorher die Kappe 33 s)
        probe: { sek: 10, befehl: ["node", "-e", "(" + knapp(wertLauf) + ")()", "{AUS}", "{PORT}", "wert", knapp(wertGang)], mutiert: true, },
        gpu: true,
        zeit: false,
        minuten: 10,
        urteil: (j, lauf) => {
            const G = zeilenVon(lauf, "WERT-GANG");
            const kaputt = G.find((g) => g.fehler);
            if (G.length !== WERT_GAENGE.length || kaputt)
                return { gruen: false, zahl: "Gänge " + G.length + "/" + WERT_GAENGE.length + " (Exit " + lauf.exit + (kaputt ? ": " + kaputt.fehler : "") + ")" };
            const am = (x) => x.db !== null && x.s <= 2 && Math.abs(x.nachbar) <= 0.5;
            const gut = (g) => {
                const [f, t, p, ruhe] = [g.faellen, g.toeten, g.pflegen, g.ruhe];
                return (
                    [f, t, p, ruhe].every(am) && f.op === "faellen" && t.op === "toeten" && f.delta < 0 && t.delta < 0 && f.db < 0 && t.db < 0 && p.delta > 0 && p.db > 0 &&
                    ruhe.delta >= 0.9 * ruhe.ertrag && ruhe.delta > 0 && ruhe.db > 0 && f.stimme === (g.sonne > 0 ? "vogel" : "grille")
                );
            };
            const ganz = G.some((g) => g.sonne > 0) && G.some((g) => g.sonne < 0) && new Set(G.map((g) => g.sicht)).size === 2;
            const db = (x) => x.delta + " " + x.db + " dB";
            return {
                gruen: ganz && G.every(gut),
                zahl: G.map((g) => (g.sonne > 0 ? "Tag " : "Nacht ") + g.sicht + " " + (gut(g) ? "GRÜN" : "ROT") + ": fällen " + db(g.faellen) + " · töten " +
                    db(g.toeten) + " · pflegen " + db(g.pflegen) + " · nach 30 min " + db(g.ruhe) + " (Ertrag " + g.ruhe.ertrag + ")").join(" | "),
            };
        },
        pfad: ["stamm/feld-sprache.js", "stamm/feld-dsl.js", "stamm/feld-leben.js", "stamm/klang.js", "klang-core.js", "stamm/werkstatt-bauen.js",
            "stamm/kreatur-leben.js", "stamm/kampf.js", "stamm/dirigent-takt.js", "scripts/werkbank.cjs", "scripts/lib/welt-boot.cjs",
            "scripts/lib/ausgabe-aufnahme.cjs", "scripts/lib/welt-orte.cjs"],
        quelle: "2 = eine schädliche Tat kehrt das Vorzeichen um, nach 30 min Ruhe Baseline, Tag und Nacht, Ego und Third, beide Geräte",
    },

    // ───────── KARTE 2 erleben.sinn.ziele S1 — DIE ZEHN TATEN (w28-ernte2-pm; eigener Lauf seit pm-front-f1) ─────────
    // Wörtlich: „dieselbe Tat 10×: Antwort am Ort (dB) fällt von Tat 1 auf Tat 10 auf ≤ 30 %, Nachbarzelle 0“. Der Zehn-Gang (wertGang
    // mit o.zehn) in der warmen Welt an der Mess-Wiese, 12 Uhr Ego: 10× „pflege das land“ über den echten Weg (processChatCommand), je
    // 30 s Spielzeit; je Tat die Antwort im Ausgabe-Pfad (der Graph der Umwelt-Mischung) und 32 m daneben. Bis pm-front-f1 trug
    // affekt.K1#2 die Sprosse mit: ihr Fäll-Gang („der Baum fällt nicht (0 Hiebe)“, Fadenkreuz-Pick) verschwieg das Urteil der Taten.
    {
        kriterium: "karte2.erleben.sinn.ziele",
        karte2: true,
        staffel: 1,
        geraet: ["radeon", "gtx"],
        beide: true,
        probe: { sek: 10, befehl: ["node", "-e", "(" + knapp(wertLauf) + ")()", "{AUS}", "{PORT}", "zehn", knapp(wertGang)], mutiert: true },
        gpu: true,
        zeit: false,
        minuten: 2,
        urteil: zehnUrteil,
        proben: [
            { name: "die GTX am 31ea3847: 9 → −0,62 dB, Nachbar 0, Antwort 0,233 s", stdout: zehnRoh(), gruen: true },
            { name: "ATTRAPPE die Antwort fällt nicht (Tat 10 = 5 dB)", stdout: zehnRoh((Z) => ((Z[9].db = 5), Z)), gruen: false },
            { name: "ATTRAPPE die Nachbarzelle antwortet (0,4 dB)", stdout: zehnRoh((Z) => ((Z[4].nachbar = 0.4), Z)), gruen: false },
            { name: "ATTRAPPE eine Tat schreibt kein Buch (neu 0)", stdout: zehnRoh((Z) => ((Z[3].neu = 0), Z)), gruen: false },
            { name: "neun Taten", stdout: zehnRoh((Z) => Z.slice(0, 9)), gruen: false },
            { name: "Tat 1 antwortet nicht (0 dB)", stdout: zehnRoh((Z) => ((Z[0].db = 0), Z)), gruen: false },
            { name: "Antwort Tat 1 nach 2,5 s", stdout: zehnRoh((Z) => ((Z[0].s = 2.5), Z)), gruen: false },
            { name: "swiftshader", stdout: zehnRoh().replace("nvidia/pascal", "google/swiftshader"), gruen: false },
            { name: "kein Lauf", stdout: "[linse-gpu] nvidia/pascal\nFEHLER umstellen", gruen: false },
        ],
        pfad: ["stamm/feld-sprache.js", "stamm/feld-dsl.js", "stamm/feld-leben.js", "stamm/klang.js", "klang-core.js", "stamm/dirigent-takt.js",
            "scripts/werkbank.cjs", "scripts/lib/welt-boot.cjs", "scripts/lib/welt-orte.cjs"],
        quelle: "KARTE2 erleben.sinn.ziele S1 = dieselbe Tat 10×: Antwort am Ort (dB, Licht) fällt von Tat 1 auf Tat 10 auf ≤ 30 %, Nachbarzelle 0",
    },

    // ───────── affekt.K2 Staffel 1 — die Emotion formt die Welt über ein Gesetz mit Quelle (Zweig affekt-emotion) ─────────
    // Die Szene `gemuetWetter` (oben) in EINER Werkbank an der Weiche an der Mess-Wiese, Port {PORT}+20000, drei Läufe vom selben
    // Anfang: echt, die Achse hope eingefroren (starr), das Gesetz emotion:hope pausiert (gesetz-aus). GRÜN, wenn alle drei gleich
    // oft bauen (dieselbe Tat), echt die Hoffnung über die Schwelle trägt und ihr Gesetz feuert, mindestens ein Zug den Wunsch
    // mit der Quelle rule:emotion:hope zieht, echt ≥ 3 Züge mehr Sonne zieht als starr, starr der Front folgt (Sonne = Sonne der
    // Front) und gesetz-aus starr gleicht (ohne das Gesetz keine Kopplung — kein fester Trigger daneben).
    // Headless (Werkbank, swiftshader, Stationslauf am Zweig affekt-emotion): 49 Bauten je Lauf; echt Sonne 12/15 (10 Züge aus
    // rule:emotion:hope, Hoffnung 908 s über 0,7, das Gesetz feuert 34×), starr 3/15 = Front, gesetz-aus 3/15. Vorher (main
    // a03b7b06): die Kopplung war ein fester Trigger in updatePlayerEmotions, kein Gesetz emotion:hope — die Station ROT.
    {
        kriterium: "affekt.K2",
        staffel: 1,
        geraet: "headless",
        befehl: ["node", "-e", "(" + knapp(affektLauf) + ")()", "{AUS}", "{PORT}", "gemuet", knapp(gemuetWetter)],
        gpu: false,
        zeit: false,
        minuten: 20,
        urteil: (j, lauf) => {
            const L = zeilenVon(lauf, "AFFEKT-gemuet");
            const [e, st, aus] = [null, "starr", "gesetz-aus"].map((m) => L.find((x) => x.mutante === m));
            if (!e || !st || !aus) return { gruen: false, zahl: "Läufe " + L.length + "/3 (Exit " + lauf.exit + ")" };
            const gleich = e.bauten > 0 && e.bauten === st.bauten && e.bauten === aus.bauten;
            const gruen =
                gleich && e.gesetz && e.gesetz.feuer > 0 && e.hoffnungS > 0 && e.ausGesetz >= 1 && e.sonne - st.sonne >= 3 &&
                st.sonne === st.frontSonne && aus.sonne === st.sonne && st.ausGesetz === 0 && aus.ausGesetz === 0;
            return {
                gruen,
                zahl:
                    "Sonne echt " + e.sonne + "/" + e.zuege + " (" + e.ausGesetz + " Züge aus rule:emotion:hope, das Gesetz feuert " +
                    (e.gesetz ? e.gesetz.feuer : "—") + "×, Hoffnung " + e.hoffnungS + " s über der Schwelle) · starr " + st.sonne +
                    " (Front " + st.frontSonne + ") · Gesetz pausiert " + aus.sonne + " · Bauten " + [e, st, aus].map((x) => x.bauten).join("/"),
            };
        },
        pfad: ["stamm/feld-sprache.js", "stamm/feld-dsl.js", "stamm/feld-leben.js", "stamm/bild-himmel.js", "stamm/dirigent-takt.js",
            "stamm/werkstatt-bauen.js", "stamm/speicher-laden.js", "phyto-core.js", "scripts/werkbank.cjs", "scripts/lib/welt-boot.cjs",
            "scripts/lib/welt-orte.cjs"],
        quelle: "1 = eine getragene Stimmung verschiebt am Ort EINE Größe (Wetter-Wahrscheinlichkeit, Kreatur-Laune, Klang oder Materie-Antwort) gegen den Gegenlauf mit eingefrorener Emotion-Achse",
    },

    // ───────── affekt.K3 Staffel 1 — der Nexus wählt aus: die Wertung δ trägt seine Regeln (Zweig affekt-emotion) ─────────
    // Die Szene `nexusZeitraffer` (oben) in EINER Werkbank an der Weiche an der Mess-Wiese, Port {PORT}+20000: je Saat des
    // Nexus-Stroms (0, 1, 2) drei Läufe zu 30 Spielminuten vom selben Anfang — echt, mit gemischtem δ (zufälliges Vorzeichen,
    // gezählt nach dem Wert der echten Wertung), mit stummer Wertung. Je Variante über die Saaten gepoolt: Regeln mit value > 0
    // durch alle Regeln im ersten und im letzten Drittel. GRÜN, wenn echt im letzten Drittel einen höheren Anteil trägt als im
    // ersten UND als das gemischte δ im letzten, die stumme Wertung nicht steigt, und die Stimme des Felds mindestens eine Tat
    // eines Nexus-Gesetzes im Blick spricht (Ort, Ursache, „Gesetz Nr. … des Nexus").
    // Headless (Werkbank, swiftshader, zwei Stationsläufe am Zweig affekt-emotion; das Wirk-Tor liest die fps, die Läufe streuen):
    // echt 0,493 → 0,761 und 0,302 → 0,795, gemischt 0,233 → 0,286 und 0,317 → 0,100, stumm 0 → 0; die Zeile „Ein Gesetz des
    // Nexus trägt Leben ins Feld an einer Stelle — 48 m südwestlich von dir, weil lebendig am Ort hoch ist (>0.59). (Gesetz Nr. 17
    // des Nexus …)". Vorher (main a03b7b06): unter dem Takt der Szene verfiel jede Nexus-Regel im
    // ersten Takt (die Geburt auf der Wanduhr), und mit der Uhr des Takts erneuerte die Fitness-Summe jede feuernde Regel bis
    // value −0,67 (echt 0,80 → 0,75, gemischt 0,59 → 0,52) — ROT.
    // SECHS SAATEN (w12-g2-proben): an b62542c9 über drei Saaten echt 0,604 < gemischt 0,643, 3 von 8 Läufen GRÜN. Im selben Lauf je
    // Lebens-Fenster gezählt: echt erneuert 98/110 Regeln mit value > 0 und 0/52 ohne, gemischt 12/23 und 0/43 — die Wertung wählt, das
    // gemischte δ würfelt. Nur gemessene Regeln zu zählen trüge kein Urteil: δ < 0 kam in 162 Enden nie vor, beide Läufe stehen im
    // letzten Drittel bei 0,99–1,00 (Gemessen-Anteil in `dritteln`); die Wahl zeigt sich im Überleben (der Anteil über ALLE Regeln).
    // Über sechs Saaten (18 Läufe): echt 0,422 → 0,853, gemischt 0,274 → 0,659, stumm 0 → 0 — GRÜN; die Proben halten die Wertung, die
    // nicht wählt, und die stumme ROT.
    {
        kriterium: "affekt.K3",
        staffel: 1,
        geraet: "headless",
        befehl: ["node", "-e", "(" + knapp(affektLauf) + ")()", "{AUS}", "{PORT}", "nexus", knapp(nexusZeitraffer)],
        gpu: false,
        zeit: false,
        minuten: 35, // 18 Läufe: allein ~31 min (die Farm trug 9 in 15,4 min), unter Last 53–59 min
        urteil: (j, lauf) => {
            const L = zeilenVon(lauf, "AFFEKT-nexus");
            if (L.length !== 18) return { gruen: false, zahl: "Läufe " + L.length + "/18 (Exit " + lauf.exit + ")" };
            const pool = (m) => {
                const q = L.filter((x) => x.mutante === m);
                const s = (k, i) => q.reduce((a, x) => a + x[k][i], 0);
                return { e: s("erstes", 0) / Math.max(1, s("erstes", 1)), l: s("letztes", 0) / Math.max(1, s("letztes", 1)), q };
            };
            const [e, g, a] = [pool(null), pool("gemischt"), pool("aus")];
            const zeile = e.q.flatMap((x) => x.zeilen).find((z) => /Gesetz Nr\. \d+ des Nexus/.test(z));
            const f = (x) => x.toFixed(3);
            // die Wahl am Ende der Lebens-Fenster (`endeDrittel`): erneuert nach dem Wert — die Zahl daneben
            const wahl = (q) => {
                const n = (k) => q.reduce((t, x) => t + (x.endeDrittel || []).reduce((u, d) => u + (d[k] || 0), 0), 0);
                return n("plusErneuert") + "/" + n("plus") + " mit value > 0, " + n("minusErneuert") + "/" + n("minus") + " ohne";
            };
            return {
                gruen: e.l > e.e && e.l > g.l && !(a.l > a.e) && !!zeile,
                zahl:
                    "value > 0 echt " + f(e.e) + " → " + f(e.l) + " · gemischt " + f(g.e) + " → " + f(g.l) + " · stumm " + f(a.e) + " → " +
                    f(a.l) + " · erneuert echt " + wahl(e.q) + ", gemischt " + wahl(g.q) + " · Stimme: " + (zeile ? zeile.slice(0, 120) : "keine Zeile eines Nexus-Gesetzes"),
            };
        },
        proben: NEXUS_PROBEN,
        pfad: ["stamm/feld-dsl.js", "stamm/feld-nexus.js", "stamm/feld-leben.js", "stamm/feld-sprache.js", "stamm/dirigent-takt.js",
            "stamm/speicher-laden.js", "scripts/werkbank.cjs", "scripts/lib/welt-boot.cjs", "scripts/lib/welt-orte.cjs"],
        quelle: "1 = Selektion gemessen: der Anteil der Regeln mit value > 0 steigt vom ersten zum letzten Drittel UND schlägt den Gegenlauf mit gemischtem δ",
    },

    // ───────── affekt.K5 — die Musik liest das Feld (w4-stationen-b-koord) ─────────
    // Die Probe `affektK5Lauf` (oben): der Lofi-Akkord am Abgriff unter der Valenz-Mutation von auraAt.emotion am Spieler, global und
    // als Feld; headless (Mechanik am OfflineAudioContext — die Staffel 1 verlangt EIN Gerät). An main 94c079cb ROT: das Feld schweigt
    // (Abstand 0, global 0,486); am Spiel-Zweig w4-stationen-b a2f3ec2c GRÜN (die Musik liest die emotion-Achse aus `_lofiWorldField`,
    // auraAt am Spieler: Feld 0,486, global 0,486; Playtest „Alle Invarianten OK").
    {
        kriterium: "affekt.K5",
        staffel: 1,
        geraet: "headless",
        befehl: ["node", "-e", "(" + knapp(affektK5Lauf) + ")()", "{AUS}", "{PORT}"],
        gpu: false,
        zeit: false,
        minuten: 2,
        urteil: (j, lauf) => affektK5Urteil(lauf),
        proben: AFFEKT_K5_PROBEN,
        pfad: ["stamm/klang.js", "klang-core.js", "stamm/feld-leben.js", "stamm/feld-sprache.js", "stamm/studio-bruecke.js", "scripts/lib/welt-boot.cjs"],
        quelle: "1 = ein Leser: Tonart/Modus folgt der Valenz von `auraAt.emotion` am Spieler (die Mutation der Achse ändert die Spektral-Merkmale am Abgriff)",
    },
    // ───────── affekt.K5#2 (w5-s2-g2) — die Musik über zehn Minuten am Abgriff (musik2Lauf, musik2Seite, musik2Urteil oben). Die Staffel nennt
    // kein Gerät: headless (Mechanik am OfflineAudioContext, wie Staffel 1).
    {
        kriterium: "affekt.K5",
        staffel: 2,
        geraet: "headless",
        befehl: MUSIK2_BEFEHL,
        gpu: false,
        zeit: false,
        minuten: 10,
        urteil: (j, lauf) => musik2Urteil(j || jsonZeile(lauf.stdout, /^MUSIK2 /)),
        proben: MUSIK2_PROBEN,
        pfad: ["stamm/klang.js", "klang-core.js", "stamm/feld-leben.js", "stamm/feld-sprache.js", "stamm/werkstatt-hud.js", "stamm/studio-bruecke.js", "stamm/bild-himmel.js", "scripts/lib/welt-boot.cjs", "scripts/lib/ausgabe-aufnahme.cjs"],
        quelle: "2 = Tempo und Dichte aus der Erregung, Wetter und Uhr wechseln die Schicht, keine Phrase wiederholt sich binnen 10 min, die Musik duckt sich unter Schritt, Ruf und Gespräch um ≥ 6 dB",
    },

    // ───────── oekologie.K2 / K1 / K5 — Zweig oeko-bestand-k2 (tetrapoda BESTAND_GESETZ, UMWEG_GESETZ) ─────────
    // Proben der Kreatur-Linse (Null-Renderer, R3: sie messen ein Gesetz). kaskade: der echte Lebenszyklus
    // (tickFaunaLifecycle) im Zeitraffer an EINEM Ort, die Bühne leer, der Spieler ruhig; folgen: „folge mir“ über die
    // Chat-DSL, der Spieler geht 10 min mit W im echten Sim-Schritt um Wand und gedrehtes Haus, über einen Sockel. An main
    // fehlen die Proben (ROT „keine Zeile“).
    {
        kriterium: "oekologie.K2",
        staffel: 1,
        geraet: "headless",
        // seit heim-z29b ein Szenario der Kaskade (die Probe bestand an EINER Saat fiel, Linse ersetzt Linse): das Leben des
        // Felds ab der ersten Stunde halbiert gegen den Grundlauf, je Saat der Bestand der 6. Stunde — Effekt und Intervall
        // [kleinste, größte Differenz] über 8 Saaten; der Grundbestand der 2. Stunde je Saat (nie vakuös), die Hungertode
        befehl: ["node", "scripts/diag-kreatur-takt.cjs", "--proben", "kaskade"],
        env: { KREATUR_TAKT_PORT: "{PORT}" },
        gpu: false,
        zeit: false,
        minuten: 6,
        urteil: (j, lauf) => {
            const z = probeZeile(lauf.stdout, "kaskade");
            if (!z) return { gruen: false, zahl: "keine Zeile der Probe kaskade (Exit " + lauf.exit + ")" };
            const [N, T] = [z.richtungen && z.richtungen.nahrung, z.hungertod];
            if (z.fehler || !N || !T || !Array.isArray(z.saaten))
                return { gruen: false, zahl: "Probe-Fehler: " + (z.fehler || "ohne Richtung nahrung, Hungertod oder Saaten") };
            const grund = Math.min(...z.saaten.map((je) => Object.values(je).reduce((s, [a]) => s + a, 0)));
            const gruen =
                z.saaten.length >= 8 && grund >= 4 && N.effekt <= -0.3 && N.ki[1] < 0 && T.n >= 1 && T.aeltester === T.n &&
                z.kappe === 0;
            return {
                gruen,
                zahl:
                    z.saaten.length + " Saaten · Grundbestand min " + grund.toFixed(2) + " · halbe Nahrung " + N.effekt + " [" +
                    N.ki.join(", ") + "] · " + T.n + " Hungertode, " + T.aeltester + " die Ältesten · Takte an der Kappe " + z.kappe,
            };
        },
        pfad: [...KREATUR],
        quelle: "1 = Geburt und Tod folgen der Nahrung an einem Ort (Mutante Nahrung halbiert → Bestand fällt)",
    },
    // Staffel 2 (Zweig oeko-k2-bestand-neu, neu gesetzt auf main 715754fc): der Teil bestand der Probe kaskade (Familie der Station #1, derselbe Lauf, Null-
    // Renderer) — der Bestand ist das Verzeichnis je Region (Kachel der Revier-Fläche, `state.faunaBestand`), ein Leib nur
    // seine Zeichnung. Je Saat 8 Spielstunden am echten Lebenszyklus, der Spieler an der Ecke von vier Regionen: Grundlauf mit
    // der Kappe des Spiels (20), Mutante „Kappe halbiert“ (der Eingriff ohne Wolf bei Kappe 10 gegen denselben Eingriff bei 20 —
    // Soll: je Takt und naher Region dieselben Tiere, Leiber ≤ Kappe, der Bestand über der Kappe), Mutante „Nahrung halbiert“
    // (Soll: in jeder Region, nah UND fern, Effekt ≤ −15 % mit 95-%-Intervall < 0); vier ferne Regionen als Zahl gelesen (ohne
    // Leib), kein Leib aus einer fernen Region; der Takt des Lebenszyklus p95 ≤ 5,8 ms (der CPU-Takt des Profi-Bands). An main
    // fehlt der Teil (ROT „ohne Bestand“). Am Zweig oeko-k2-bestand-neu (headless, trocken am Lauf der Linse): 0 von 17280
    // Takten andere Tiere, Leiber 20/10 bei Bestand 34,5, halbe Nahrung senkt 8 von 8 Regionen (−0,345 … −0,416); der Takt p95
    // 6,7 ms auf der geteilten Cloud-VM (der alte Zweig d9928c7e am selben Ort 8,0, an seiner eigenen 5,1) — das Urteil der
    // Kosten fällt an der Farm.
    {
        kriterium: "oekologie.K2",
        staffel: 2,
        geraet: "headless",
        befehl: ["node", "scripts/diag-kreatur-takt.cjs", "--proben", "kaskade"],
        env: { KREATUR_TAKT_PORT: "{PORT}" },
        gpu: false,
        zeit: false,
        minuten: 6,
        urteil: (j, lauf) => {
            const z = probeZeile(lauf.stdout, "kaskade");
            if (!z) return { gruen: false, zahl: "keine Zeile der Probe kaskade (Exit " + lauf.exit + ")" };
            const B = z.bestand;
            if (z.fehler || !B || !Array.isArray(B.nahrung) || !Array.isArray(z.saaten) || !(B.ms >= 0))
                return { gruen: false, zahl: "Probe-Fehler: " + (z.fehler || "ohne Bestand, Nahrung, Saaten oder Kosten") };
            const N = B.nahrung;
            const fern = N.slice(B.nah);
            const senkt = N.filter((o) => o.grund >= 1 && o.effekt <= -0.15 && o.ki[1] < 0).length;
            const gruen =
                z.saaten.length >= 8 && B.nah >= 2 && B.takte > 0 && B.anders === 0 && B.leiber[0] <= 20 && B.leiber[1] <= 10 &&
                B.zahl > 20 && B.fremd === 0 && fern.length >= 4 && senkt === N.length && B.ms <= 5.8;
            return {
                gruen,
                zahl:
                    z.saaten.length + " Saaten · Kappe halbiert: " + B.anders + " von " + B.takte + " Takten andere Tiere in " +
                    B.nah + " nahen Regionen, Leiber " + B.leiber.join("/") + " bei Bestand " + B.zahl + " · halbe Nahrung senkt " +
                    senkt + " von " + N.length + " Regionen (" + fern.length + " fern, Effekt " +
                    Math.max(...N.map((o) => o.effekt)) + " … " + Math.min(...N.map((o) => o.effekt)) + ") · Takt p95 " + B.ms +
                    " ms",
            };
        },
        pfad: [...KREATUR],
        quelle: "2 = überall; fern als Zahl, nah als Körper; die Kappe am Schirm ändert nur, wer gezeichnet wird, nie den Bestand; im Profi-Band",
    },
    {
        kriterium: "oekologie.K1",
        staffel: 1,
        geraet: "headless",
        befehl: ["node", "scripts/diag-kreatur-takt.cjs", "--proben", "kaskade"],
        env: { KREATUR_TAKT_PORT: "{PORT}" },
        gpu: false,
        zeit: false,
        minuten: 6,
        urteil: (j, lauf) => {
            const z = probeZeile(lauf.stdout, "kaskade");
            if (!z) return { gruen: false, zahl: "keine Zeile der Probe kaskade (Exit " + lauf.exit + ")" };
            if (z.fehler || !Array.isArray(z.saaten)) return { gruen: false, zahl: "Probe-Fehler: " + (z.fehler || "ohne saaten") };
            const paare = z.saaten.flatMap((je) => Object.values(je));
            const da = paare.filter(([a]) => a >= 1);
            const bruch = paare.filter(([a, e]) => (a >= 1 ? !(e >= a / 3 && e <= 3 * a) : e > 3));
            const q = da.map(([a, e]) => e / a);
            return {
                gruen: z.saaten.length >= 8 && da.length >= 16 && !bruch.length && z.kappe === 0,
                zahl:
                    z.saaten.length + " Saaten · " + da.length + " ansässige Bestände · Stunde 8 gegen 2: " +
                    (q.length ? Math.min(...q).toFixed(2) + "–" + Math.max(...q).toFixed(2) + "×" : "–") + " · außer Band " +
                    bruch.length + " · Takte an der Kappe " + z.kappe,
            };
        },
        pfad: [...KREATUR],
        quelle: "1 = jede Art bleibt in [⅓×, 3×] des Starts, ohne Aussterben und ohne Ausbruch, über ≥ 8 Seeds",
    },
    {
        kriterium: "oekologie.K1",
        staffel: 2,
        geraet: "headless",
        // derselbe Lauf wie Staffel 1 (Zwilling): je Saat 6 Spielstunden je Szenario gegen den Grundlauf — die Wölfe entfernt,
        // die Hirsche bejagt, die Mutante „Fraß-Leser aus“ ohne Wölfe; je Richtung der Effekt (Mittel der Differenzen je Saat
        // durch das Mittel des Grundlaufs) und das Intervall [kleinste, größte Differenz] der Saaten (Ordnungs-Statistik: über
        // 8 Saaten deckt es den Median mit 99,2 %). Gelesen werden die Zahlen, nie das Urteil der Probe.
        befehl: ["node", "scripts/diag-kreatur-takt.cjs", "--proben", "kaskade"],
        env: { KREATUR_TAKT_PORT: "{PORT}" },
        gpu: false,
        zeit: false,
        minuten: 6,
        urteil: (j, lauf) => {
            const z = probeZeile(lauf.stdout, "kaskade");
            if (!z) return { gruen: false, zahl: "keine Zeile der Probe kaskade (Exit " + lauf.exit + ")" };
            const R = z.richtungen;
            if (z.fehler || !R || !R.mutante || !Array.isArray(z.saaten))
                return { gruen: false, zahl: "Probe-Fehler: " + (z.fehler || "ohne Richtungen, Mutante oder Saaten") };
            const traegt = (q, soll) => (soll > 0 ? q.effekt >= soll && q.ki[0] > 0 : q.effekt <= soll && q.ki[1] < 0);
            const mutanteRot = !traegt(R.mutante, -0.2);
            const zu = (k) => k + " " + R[k].effekt + " [" + R[k].ki.join(", ") + "]";
            return {
                gruen:
                    z.saaten.length >= 8 && traegt(R.hirsche, 0.3) && traegt(R.jungwuchs, -0.2) && traegt(R.woelfe, 0) &&
                    mutanteRot,
                zahl:
                    z.saaten.length + " Saaten · " + ["hirsche", "jungwuchs", "woelfe", "mutante"].map(zu).join(" · ") +
                    " · Mutante " + (mutanteRot ? "ROT" : "trägt"),
            };
        },
        pfad: [...KREATUR],
        quelle: "2 = die drei Richtungen (Wölfe weg → Hirsche +≥ 30 % und Jungwuchs −≥ 20 %; Hirsche bejagt → Wölfe nehmen ab) mit Konfidenz-Intervall, das 0 nicht schneidet; die Mutante „Fraß-Leser aus“ ist ROT",
    },
    {
        kriterium: "oekologie.K5",
        staffel: 1,
        geraet: "headless",
        befehl: ["node", "scripts/diag-kreatur-takt.cjs", "--proben", "folgen"],
        env: { KREATUR_TAKT_PORT: "{PORT}" },
        gpu: false,
        zeit: false,
        minuten: 3,
        urteil: (j, lauf) => {
            const z = probeZeile(lauf.stdout, "folgen");
            if (!z) return { gruen: false, zahl: "keine Zeile der Probe folgen (Exit " + lauf.exit + ")" };
            if (z.fehler || !z.hindernisse) return { gruen: false, zahl: "Probe-Fehler: " + (z.fehler || "ohne hindernisse") };
            const W = z.hindernisse.filter((h) => h.art !== "sockel");
            const S = z.hindernisse.find((h) => h.art === "sockel") || {};
            const halt =
                W.length >= 3 && W.every((h) => h.kontakt > 0 && h.drin === 0 && h.quer === 0 && h.vornMinM > 0) &&
                S.ueber >= 30 && !S.imSockel;
            const gruen =
                z.bindung[0] > 0 && z.bindung[1] > z.bindung[0] && z.proben >= 600 && z.aufgabe === z.proben &&
                z.abstand.p95 <= 10 && halt && z.gegenlauf.abstandM >= 30;
            return {
                gruen,
                zahl:
                    z.proben + " s gebunden (bond " + z.bindung.join(" → ") + "): Abstand p50 " + z.abstand.p50 + " · p95 " +
                    z.abstand.p95 + " · max " + z.abstand.max + " m · " + W.length + " Wände ohne Durchdringung, Sockel " +
                    S.ueber + " Takte darüber · Hang > 15° " + z.steilS + " s, nass " + z.nassS + " s · ungebunden " +
                    z.gegenlauf.abstandM + " m",
            };
        },
        pfad: [
            ...KREATUR,
            "stamm/koerper-bewegung.js",
            "stamm/gelaende-kollision.js",
            "stamm/feld-sprache.js",
            "stamm/feld-dsl.js",
        ],
        quelle: "1 = ein gebundenes Tier folgt ≥ 10 min über Hindernisse",
    },
    {
        kriterium: "oekologie.K5",
        staffel: 2,
        geraet: "headless",
        // `bindungAnsteckung` (oben): A B A B je 120 s Spiel-Takt, gebunden gegen bond = 0, dann Speichern → Reload. Messbar heißt:
        // jedes A über jedem B und Δ der Mittel ≥ 3 × das Rauschen der Wiederholung (mindestens 0,01 der Valenz); jedes Tier lebt,
        // folgt und steht im Median ≤ 10 m vom Spieler, der Spieler bleibt ≤ 1 m an seinem Ort (sonst misst der Lauf keine Ansteckung)
        befehl: ["node", "-e", "(" + bindungAnsteckung.toString() + ")()", "{AUS}", "{PORT}"],
        gpu: false,
        zeit: false,
        minuten: 8,
        urteil: (j, lauf) => {
            if (!j || !Array.isArray(j.laeufe)) return { gruen: false, zahl: "kein Ergebnis in {AUS} (Exit " + lauf.exit + ")" };
            const F = j.fehler || [];
            const A = j.laeufe.filter((x) => x.art === "A");
            const B = j.laeufe.filter((x) => x.art === "B");
            if (A.length !== 2 || B.length !== 2)
                return { gruen: false, zahl: "Läufe A " + A.length + " · B " + B.length + " von je 2 (" + F.join("; ").slice(0, 240) + ")" };
            const va = A.map((x) => x.valenz);
            const vb = B.map((x) => x.valenz);
            const delta = (va[0] + va[1]) / 2 - (vb[0] + vb[1]) / 2;
            const rausch = Math.max(Math.abs(va[0] - va[1]), Math.abs(vb[0] - vb[1]));
            const nah = j.laeufe.every((x) => x.lebt && x.auftrag === "follow_player" && x.abstand.p50 <= 10 && x.verschoben <= 1);
            const bondA = A.every((x) => x.bond[0] > 0 && x.bond[1] > x.bond[0]);
            const bondB = B.every((x) => x.bond[0] === 0 && x.bond[1] === 0);
            const rl = j.reload || {};
            const reload =
                Array.isArray(rl.vor) && Array.isArray(rl.nach) && rl.vor[0] > 0 && rl.vor[1] === "follow_player" &&
                JSON.stringify(rl.vor) === JSON.stringify(rl.nach);
            const messbar = Math.min(...va) > Math.max(...vb) && delta >= Math.max(0.01, 3 * rausch);
            return {
                gruen: lauf.exit === 0 && !F.length && nah && bondA && bondB && messbar && reload,
                zahl:
                    "Stimmung nach 120 s gebunden " + va.join("/") + " gegen bond = 0 " + vb.join("/") + " (Δ " + delta.toFixed(4) +
                    ", Rauschen " + rausch.toFixed(4) + ") · bond A " + A.map((x) => x.bond.join(" → ")).join(", ") + " · Abstand p50 " +
                    j.laeufe.map((x) => x.abstand.p50).join("/") + " m, Spieler verschoben " + j.laeufe.map((x) => x.verschoben).join("/") +
                    " m · Reload " + JSON.stringify(rl.vor || null) + " → " +
                    JSON.stringify(rl.nach || null) + (F.length ? " · " + F.join("; ").slice(0, 200) : ""),
            };
        },
        pfad: [
            ...KREATUR,
            "stamm/feld-sprache.js",
            "stamm/koerper-bewegung.js",
            "stamm/gelaende-boden.js",
            "stamm/siedlung-ort.js",
            "stamm/speicher-*.js",
            "stamm/dienst.js",
            "stamm/dirigent-*.js",
            "index.html",
        ],
        quelle:
            "2 = die Ansteckung verschiebt die Stimmung des Spielers messbar gegen einen Gegenlauf mit bond = 0, und die Bindung übersteht den Reload",
    },

    // ───────── oekologie.K4 Staffel 1 — der Spieler als Beute (Zweig ok4-beute: EINE Witterung für Tier und Spieler) ─────────
    // Probe rudel der Kreatur-Linse (Null-Renderer): ein Rudel aus dem Wurf (`_kreaturWurf`, die Leine am Wurf-Ort), der
    // stehende Spieler 45 m vom Wurf-Ort (jenseits der Neugier, in der Witterung jagd.scentRangeM), höchstens 600 s der
    // Kreatur-Uhr, davor je 2 s Frieden und der leere Anker vor dem Guss des Leibs (keine Pirsch). Gelesen werden die
    // Ereignisse, nie das Urteil der Probe: die erste Pirsch auf den Spieler (ein Wolf im Zustand „jagd" mit dem Ziel
    // „spieler") und das erste Umstellen (≥ 3 Jäger näher als 2 × jagd.hetzM, die größte Winkel-Lücke ≤ anderthalb Plätze,
    // 540°/n). An main 9ceeca71 ROT: der Spieler war Ziel nur in jagd.radius 12 m, das Rudel blieb 47–51 m fern, keine
    // Pirsch. „im Bild" zählt diese Station nicht: das Bild bleibt eine Radeon-Schau.
    {
        kriterium: "oekologie.K4",
        staffel: 1,
        geraet: "headless",
        befehl: ["node", "scripts/diag-kreatur-takt.cjs", "--proben", "rudel"],
        env: { KREATUR_TAKT_PORT: "{PORT}" },
        gpu: false,
        zeit: false,
        minuten: 3,
        urteil: (j, lauf) => {
            const z = probeZeile(lauf.stdout, "rudel");
            if (!z) return { gruen: false, zahl: "keine Zeile der Probe rudel (Exit " + lauf.exit + ")" };
            if (z.fehler || !Array.isArray(z.ohnePirsch))
                return { gruen: false, zahl: "Probe-Fehler: " + (z.fehler || "ohne ohnePirsch (die Probe vor ok4-beute)") };
            const im = (t) => t !== null && t <= 600;
            return {
                gruen: im(z.pirschS) && im(z.umstelltS) && z.ohnePirsch.every((n) => n === 0),
                zahl:
                    z.woelfe + " Wölfe aus dem Wurf, der Spieler 45 m im Revier: Pirsch " + z.pirschS + " s · umstellt " +
                    z.umstelltS + " s · Lücke beim ersten Biss " + z.lueckeBeimBiss + "° · Pirsch im Frieden / am leeren Anker " +
                    z.ohnePirsch.join(" / ") + " Takte (Soll ≤ 600 s Kreatur-Uhr, 0 / 0)",
            };
        },
        pfad: [...KREATUR],
        quelle: "1 = im Wolfsrevier wird der Spieler in 10 Spielminuten ≥ 1× gepirscht und umstellt (im Bild)",
    },

    // ───────── oekologie.K4 Staffel 2 — Furcht und Triumph aus der Situation (Zweig affekt-wert) ─────────
    // Das Rudel und das Gefühl (`rudelGefuehl`, oben) in EINER Werkbank an der Weiche an der Mess-Wiese, Port {PORT}+20000: je Sicht
    // (Ego, Third) der Lauf im pfad und sein Gegenlauf (Frieden, dieselbe Zeit, dieselbe Zahl gefallener Wölfe). GRÜN, wenn in
    // beiden Sichten: das Rudel umstellt ihn (≤ 600 s), seine Furcht steht 20 s danach (chaos ≥ 0,3, Gegenlauf ≤ 0,05), ≥ 1 Jäger
    // fällt, und der Triumph steigt (joy + hope in 5 s ≥ 0,1 über dem Wert beim Fall, Gegenlauf ≤ 0,02). Gelesen wird die Emotion,
    // die δ aus der Situation schreibt (`_playerSituationWohl`: das Umstellen der Jäger des Spielers), nie ein Stempel — der
    // Triumph-Stempel fiel mit affekt-wert. Headless (Null-Renderer, frische Seite wie hier, zwei Läufe): Ego umstellt 15,6 /
    // 16,4 s, chaos 0,99 / 1,0, Triumph joy + hope +0,308 / +0,240; Third 14,7 / 15,2 s, chaos 0,93 / 1,0, +0,559 / +0,610; die
    // Gegenläufe 0. Vorher (main 19606f2e, dieselbe Szene headless) ROT: umstellt 16,2–19,9 s, chaos 0.
    // DER WURF AUSSER BLICK (heil-oekologie-k4): an jedem gemessenen GPU-SHA gab der Wurf EINEN Wolf — der Blick der Mess-Wiese (WSW)
    // lag auf dem Wurf-Ort, jeder Platz der Spirale im Blick (Radeon 4b13478b: umstellt null, chaos 0, 0 Jäger). Mit dem Blick fort
    // vom Wurf wie Staffel 1, am selben SHA und Gerät GRÜN: 6 Wölfe, umstellt 16,73 s, chaos 0,886 (Gegenlauf 0), 4 Jäger fallen,
    // Triumph joy + hope +0,409 (Gegenlauf 0), die Probe 4,7 s. Die Jagd des Spiels blieb unberührt: sie jagt Tier und Spieler längst
    // nach EINEM Gesetz, die Szene hatte ihr nur kein Rudel gegeben.
    // IN DER SITZUNG (29.10.): Ego und sein Gegenlauf (RUDEL_SICHTEN) — die Szene schaltet Nexus und Weltgesetze ab (mutiert)
    {
        kriterium: "oekologie.K4",
        staffel: 2,
        geraet: ["radeon", "gtx"],
        // DER DECKEL NACH SEINER MESSUNG (w4-fehlt-acht): Radeon eich3 · eich5 30,6 · 23,4 s am selben Abdruck — 31 s (vorher die
        // Kappe 33 s)
        probe: { sek: 31, befehl: ["node", "-e", "(" + knapp(wertLauf) + ")()", "{AUS}", "{PORT}", "rudel", knapp(rudelGefuehl)],  mutiert: true },
        gpu: true,
        zeit: false,
        minuten: 10,
        urteil: (j, lauf) => {
            const L = zeilenVon(lauf, "RUDEL-GEFUEHL");
            const paare = RUDEL_SICHTEN.map((s) => [L.find((x) => x.sicht === s && !x.gegen), L.find((x) => x.sicht === s && x.gegen)]);
            if (paare.some(([a, g]) => !a || !g)) return { gruen: false, zahl: "Läufe " + L.length + "/" + 2 * RUDEL_SICHTEN.length + " (Exit " + lauf.exit + ")" };
            const tr = (x) => +(x.triumph.joy + x.triumph.hope).toFixed(3);
            const gut = ([a, g]) =>
                a.umstelltS !== null && a.umstelltS <= 600 && a.opfer >= 1 && a.furcht.chaos >= 0.3 && g.furcht.chaos <= 0.05 && tr(a) >= 0.1 && tr(g) <= 0.02;
            // DER WURF BEIM NAMEN (heil-oekologie-k4): das Umstellen verlangt ≥ 3 Jäger aus dem Wurf — gab er weniger, nennt die
            // Zahl ihn zuerst (bis dahin las sie nur „umstellt null s", der Täter blieb ungenannt)
            const wurf = (a) => (a.woelfe < 3 ? "der Wurf gab " + a.woelfe + (a.woelfe === 1 ? " Wolf" : " Wölfe") + " (Umstellen ab 3), " : "Wurf " + a.woelfe + " Wölfe, ");
            return {
                gruen: paare.every(gut),
                zahl: paare.map(([a, g]) => a.sicht + " " + (gut([a, g]) ? "GRÜN" : "ROT") + ": " + wurf(a) + "umstellt " + a.umstelltS + " s, Furcht chaos " + a.furcht.chaos +
                    " (Gegenlauf " + g.furcht.chaos + "), " + a.opfer + " Jäger fallen, Triumph joy+hope " + tr(a) + " (Gegenlauf " + tr(g) + ")").join(" | "),
            };
        },
        // die Roh-Zeilen beim Namen: die GTX-Messung c351b318 (der Wurf im Blick, EIN Wolf) ROT, die Szene mit abgewandtem Blick
        // am main 4b13478b (Null-Renderer an der Mess-Wiese, Blick des Orts) GRÜN
        proben: [
            {
                name: "GTX c351b318: der Wurf im Blick gibt EINEN Wolf",
                stdout: [
                    'RUDEL-GEFUEHL {"woelfe":1,"gegen":false,"sicht":"first","dauer":0,"umstelltS":null,"umstellt":0,"furcht":{"chaos":0,"sorrow":0,"joy":0,"hope":0},"opfer":0,"situation":[0.904,0,0.904],"triumph":{"joy":0,"hope":0.012},"chaosNach":0.079}',
                    'RUDEL-GEFUEHL {"woelfe":1,"gegen":true,"sicht":"first","dauer":0,"umstelltS":null,"umstellt":0,"furcht":{"chaos":0,"sorrow":0,"joy":0,"hope":0},"opfer":0,"situation":[0.839,0,0.839],"triumph":{"joy":0,"hope":0.015},"chaosNach":0}',
                ].join("\n"),
                gruen: false,
            },
            {
                name: "Null-Renderer 4b13478b: der Blick fort vom Wurf, sechs Wölfe umstellen",
                stdout: [
                    'RUDEL-GEFUEHL {"woelfe":6,"gegen":false,"sicht":"first","dauer":37.47,"umstelltS":17.47,"umstellt":0.615,"furcht":{"chaos":1,"sorrow":0,"joy":0.046,"hope":0},"opfer":3,"situation":[0.289,0.524,0.85],"triumph":{"joy":0.38,"hope":0.209},"chaosNach":0.449}',
                    'RUDEL-GEFUEHL {"woelfe":5,"gegen":true,"sicht":"first","dauer":37.47,"umstelltS":null,"umstellt":0,"furcht":{"chaos":0,"sorrow":0,"joy":0,"hope":0.069},"opfer":3,"situation":[0.839,0.839,0.839],"triumph":{"joy":0,"hope":0},"chaosNach":0}',
                ].join("\n"),
                gruen: true,
            },
        ],
        pfad: [...KREATUR, "stamm/feld-sprache.js", "scripts/werkbank.cjs", "scripts/lib/ausgabe-aufnahme.cjs", "scripts/lib/welt-orte.cjs"],
        quelle: "2 = seine Emotion-Achsen antworten (Furcht beim Umstellen, Triumph nach dem Fall des Jägers) gegen einen Gegenlauf, beide Geräte",
    },

    // ───────── mensch.K2 Staffel 2 — die Ankunft der Bewohner (mensch-bewohner-k5 1e4e725a) ─────────
    {
    kriterium: "mensch.K2",
    staffel: 2,
    geraet: ["radeon", "gtx"],
    // die Ankunft (`_bewohnerAnkunft`, mensch-bewohner-k5) im Fenster der echten GPU, wie M40: EINE Werkbank-Sitzung `--echt`
    // gegen einen eigenen save-server, darin `diag-kreatur-takt --werkbank --proben bewohner` — alle Bewohner des Start-Dorfs
    // über 24 Spielstunden je ≥ 0,9 ihrer Soll-Orte (unterN 0), 4–10 Wege je Bewohner und Tag, und je 1,5 h die Lage, die sah,
    // wer blieb, gegen die, die findet, wer 1 h fort war (16 Prüf-Stunden, die Liste neu, die Uhr gesprungen): jeder ±2 m.
    // Das Schlupfloch Teleport fällt an sprungN, der Plan bit-gleich je Same. Ports: save-server {PORT}, Werkbank {PORT}+20000.
    // IN DER SITZUNG (29.10.): der Zwilling von mensch.K1#1 (BEWOHNER_SITZUNG) — EIN Lauf der Probe bewohner, das Urteil liest die
    // Zeile bewohner (die Platz-Zeile daneben liest es nicht)
    probe: { ...BEWOHNER_SITZUNG,  mutiert: true },
    gpu: true,
    zeit: false,
    minuten: 10,
    urteil: (j, lauf) => {
        const z = probeZeile(lauf.stdout, "bewohner");
        if (!z) return { gruen: false, zahl: "keine Zeile der Probe bewohner im Fenster (Exit " + lauf.exit + ")" };
        if (z.fehler) return { gruen: false, zahl: "Probe-Fehler: " + z.fehler };
        const w = z.wege || {};
        const k = z.wiederkehr || {};
        const alle = z.leiber > 0 && z.unterN === 0 && typeof z.trefferMin === "number" && z.trefferMin >= 0.9;
        const wege = w.ausserN === 0 && w.wegeMin >= 4 && w.wegeMax <= 10;
        const zurueck = k.n >= z.leiber && k.ueberN === 0 && k.maxM <= 2;
        // DIE SCHMIEDE (mensch.geist.tag S1 der Karte 2, eigene Zeile des Urteils: „Schmiede 10 Uhr besetzt / 2 Uhr leer“): die Probe zählt
        // die gezeichneten Schmiede-Leiber ≤ 1,5 m vom Werk um 10 und um 2 Uhr (kreatur-mensch.cjs `anStation`); fehlt die Zahl, ROT
        const schmiede = z.stationen > 0 && z.schmiede10 > 0 && z.schmiede2 === 0;
        const gruen = z.planGleich === true && sprungVon(z) === 0 && alle && wege && zurueck && schmiede;
        return {
            gruen,
            zahl:
                "Soll-Orte alle " + (z.leiber - z.unterN) + "/" + z.leiber + " ≥ 0,9 (min " + z.trefferMin +
                "), Wege je Tag " + w.wegeMin + "–" + w.wegeMax + " (außer 4–10: " + w.ausserN + "), Wiederkehr nach 1 h " +
                k.ueberN + " von " + k.n + " Lagen über ±2 m (max " + k.maxM + " m), Sprünge " + sprungVon(z) +
                ", Plan bit-gleich " + z.planGleich + " | Schmiede " + z.stationen + " Werk(e): 10 Uhr " + z.schmiede10 + " am Werk (> 0), 2 Uhr " + z.schmiede2 +
                " (= 0) " + (schmiede ? "GRÜN" : "ROT"),
        };
    },
    pfad: [
        "stamm/siedlung-*.js",
        "stamm/kreatur-*.js",
        "stamm/koerper-*.js",
        "stamm/stoff-instanz.js",
        "stamm/studio-bruecke.js",
        "stamm/gelaende-kollision.js",
        "stamm/bild-himmel.js",
        "stamm/daten.js",
        "koerper-core.js",
        "fachwerk-core.js",
        "foundry-bruecke.js",
        "save-server.js",
        "scripts/diag-kreatur-takt.cjs",
        "scripts/werkbank.cjs",
        "scripts/lib/kreatur-proben.cjs",
        "scripts/lib/software-gpu.cjs",
        "scripts/lib/welt-boot.cjs",
    ],
    quelle: "2 = alle Bewohner einer Siedlung, 4–10 Wege am Tag, Wiederkehr nach 1 h Abwesenheit auf ±2 m",
    },

    // ───────── luftwasser.K1 — DER VOGEL FLIEGT UND RUFT AUS SEINEM KÖRPER (Zweig vogel-zensus) ─────────
    // Der Lauf von klang.K1 (`diag-klang-zensus --json`, derselbe Befehl und dieselbe Umgebung: ein Zwilling, EIN Lauf). Der Vogel
    // ist das Gesetzbuch tetrapoda VOGEL_GESETZ (`_vogelGesetz`, fail-closed), im Spielpfad je Takt `_vogelTakt` (dirigent-takt), sein
    // Leib im Pool `vogelPool` (`_vogelZeichnen`, EIN Befehl). Je Ort misst der Zensus 4,5 s lang Takt für Takt die Lagen der
    // gezeichneten Teile aus dem Pool: ihr Weg je Sekunde (Median der Takte gleicher Zahl) und ihre Höhe über dem Boden (Median) —
    // `zensus.leiber {gehoert, gezeichnet, flug {mps, hoeheM}}`; die Ruf←Leib-Wand der Linse (R) ist ROT an jedem Ruf ohne
    // fliegenden Körper, ihr Selbsttest S12 friert die Bahn auf einer Uhr ein (der stehende Vogel) und lässt das Phantom ohne Leib
    // singen. Staffel 1 an der Wiese: gezeichnete Leiber > 0 rufen (die Stimme vogel spielt), fliegen ≥ 1 m/s ≥ 2 m über Grund, kein
    // Befund R und keiner G an der Wiese. Staffel 2 an jedem Ort: gehört == gezeichnet, wo der Chor singt ≥ 1 Leib, jeder Leib
    // fliegt, kein Befund R; die Mutation `wieseOhneLeib` (das Revier-Gesetz ohne Revier) zeichnet 0 Leiber und der Chor schweigt.
    // Gefahren 27.10. in der Cloud am Zweig vogel-zensus 03f3c822 (headless, Null-Renderer): Wiese 14 Leiber, 5,64 m/s, 11,0 m über Grund,
    // vogel −37,9 dB; an sechs Orten gehört = gezeichnet (6–20), Flug 4,7–5,6 m/s; ohne Leib 0 und still. An main a03b7b06 ROT
    // (die Linse misst keinen Flug).
    {
        kriterium: "luftwasser.K1",
        staffel: 1,
        geraet: "headless",
        befehl: ["node", "scripts/diag-klang-zensus.cjs", "--json", "{AUS}"],
        env: { KLANG_ZENSUS_PORT: "{PORT}" },
        gpu: false,
        zeit: false,
        minuten: 5,
        urteil: (j, lauf) => {
            const w = j && j.daten && j.daten.wiese;
            const L = w && w.zensus && w.zensus.leiber;
            if (!L || !L.flug) return { gruen: false, zahl: "kein Flug der Leiber an der Wiese im Zensus (Exit " + lauf.exit + ")" };
            const ruft = w.zensus.stimmen.some((v) => v.name === "vogel" && v.an);
            const rot = (j.rot || []).filter((t) => /^(R|G) wiese:/.test(t));
            const db = w.mixMitte && w.mixMitte.vogel ? w.mixMitte.vogel.db : -999;
            return {
                gruen: L.gezeichnet > 0 && ruft && L.flug.mps >= 1 && L.flug.hoeheM >= 2 && rot.length === 0,
                zahl:
                    "Wiese " + L.gezeichnet + " Vogel-Leiber gezeichnet (" + L.gehoert + " gehört), Flug " + L.flug.mps + " m/s " +
                    L.flug.hoeheM + " m über Grund, Ruf " + (ruft ? db.toFixed(1) + " dB" : "STUMM") +
                    (rot.length ? " · " + rot.join(" · ") : "") + " (Soll: > 0 Leiber rufen, ≥ 1 m/s, ≥ 2 m)",
            };
        },
        pfad: [
            "klang-core.js",
            "tetrapoda-core.js",
            "stamm/klang.js",
            "stamm/kreatur-*.js",
            "stamm/stoff-instanz.js",
            "stamm/dirigent-takt.js",
            "stamm/gelaende-*.js",
            "stamm/daten.js",
            "scripts/diag-klang-zensus.cjs",
            "scripts/lib/welt-boot.cjs",
            "scripts/lib/welt-orte.cjs",
        ],
        quelle: "1 = ein Vogel-Körper aus einem Gesetzbuch fliegt und ruft",
    },
    {
        kriterium: "luftwasser.K1",
        staffel: 2,
        geraet: "headless",
        befehl: ["node", "scripts/diag-klang-zensus.cjs", "--json", "{AUS}"],
        env: { KLANG_ZENSUS_PORT: "{PORT}" },
        gpu: false,
        zeit: false,
        minuten: 5,
        urteil: (j, lauf) => {
            const d = (j && j.daten) || {};
            const orte = Object.keys(d).filter((o) => o !== "wieseOhneLeib");
            const ohne = d.wieseOhneLeib && d.wieseOhneLeib.zensus;
            if (!["wiese", "seeufer", "wald", "dorf"].every((o) => d[o] && d[o].zensus && d[o].zensus.leiber) || !ohne)
                return { gruen: false, zahl: "kein Zensus der Leiber an den vier Orten und der Mutation (Exit " + lauf.exit + ")" };
            const singt = (z) => z.stimmen.some((v) => v.name === "vogel" && v.an);
            const leer = { gehoert: 0, gezeichnet: 0 };
            const falsch = orte.filter((o) => {
                const L = d[o].zensus.leiber || leer;
                return L.gehoert !== L.gezeichnet || (singt(d[o].zensus) && !(L.gezeichnet > 0)) ||
                    (L.gezeichnet > 0 && !(L.flug && L.flug.mps >= 1 && L.flug.hoeheM >= 2));
            });
            const rot = (j.rot || []).filter((t) => /^R /.test(t));
            const stumm = (ohne.leiber || leer).gezeichnet === 0 && !singt(ohne);
            return {
                gruen: falsch.length === 0 && rot.length === 0 && stumm,
                zahl:
                    orte.map((o) => { const L = d[o].zensus.leiber || leer; return o + " " + L.gehoert + "/" + L.gezeichnet +
                        (L.flug ? " " + L.flug.mps + " m/s" : ""); }).join(" · ") + " (gehört/gezeichnet) · ohne Leib " +
                    (ohne.leiber || leer).gezeichnet + " Leiber, Chor " + (singt(ohne) ? "SINGT" : "still") +
                    (falsch.length ? " · ROT an " + falsch.join(", ") : "") + (rot.length ? " · " + rot.join(" · ") : ""),
            };
        },
        pfad: [
            "klang-core.js",
            "tetrapoda-core.js",
            "stamm/klang.js",
            "stamm/kreatur-*.js",
            "stamm/stoff-instanz.js",
            "stamm/dirigent-takt.js",
            "stamm/gelaende-*.js",
            "stamm/daten.js",
            "scripts/diag-klang-zensus.cjs",
            "scripts/lib/welt-boot.cjs",
            "scripts/lib/welt-orte.cjs",
        ],
        quelle: "2 = jeder Vogel-Pegel im Klang-Zensus hat einen Körper (Konsum-Kette Ruf ← Leib), ohne Körper ROT",
    },

    // ───────── luftwasser.K2 Staffel 1 — der Schwarm aus dem Verbands-Gesetz (Zweig w3s-schwarm: `_schwarmVerband`, tetrapoda verbandZug) ─────────
    // Die Probe schwarm der Kreatur-Linse (Null-Renderer, R3: der Verband ist Mechanik, wie tiere.K1#1): der feste Schwarm von
    // 100 Gliedern im Takt des Spiels (`_vogelTakt`, 60 Hz, 60 s; Mittag und Sonne als Wort des Reglers), das Auge 40 m quer
    // zum Kurs des Zentrums (nah: der Verband fliegt). Gemessen ab 10 s an den Lagen, die der Takt zeichnet: Φ = |Σv̂|/N aus dem
    // Weg je Takt (wie die Herde), die Kohäsion = der Anteil der Glieder im größten Verbund, Glied zu Glied binnen fensterRaum ×
    // Paar-Raum (raumM) — die Zahl der Herde (binnen fensterRaum Paar-Räumen vom Mittel) trägt fünf Leiber, hundert Glieder
    // füllen einen Ball weiter als das Fenster —, und je Takt die Züge je Glied durch DIE Funktion der Herde (`verbandZug`).
    // Soll aus der Staffel: Φ ≥ 0,8 und Kohäsion ≥ 0,9; das Schlupfloch Zwilling (eigener Boid-Code) fällt an 1 Zug je Glied
    // und Takt, vakuös unter 60 Gliedern und 3000 Takten. Gefahren 28.10. in der Cloud am Zweig w3s-schwarm 1e214869: Φ 0,966,
    // Kohäsion 1,0 (min 1,0), 1,0 Züge; die Mutante „Verband aus" (der Zug gibt den Wunsch zurück) Kohäsion 0,143 ROT, der
    // Zwilling (eine Kopie des Zugs) 0 Züge ROT.
    {
        kriterium: "luftwasser.K2",
        staffel: 1,
        geraet: "headless",
        befehl: ["node", "scripts/diag-kreatur-takt.cjs", "--proben", "schwarm"],
        env: { KREATUR_TAKT_PORT: "{PORT}" },
        gpu: false,
        zeit: false,
        minuten: 2,
        urteil: (j, lauf) => {
            const z = probeZeile(lauf.stdout, "schwarm");
            if (!z) return { gruen: false, zahl: "keine Zeile der Probe schwarm (Exit " + lauf.exit + ")" };
            if (z.fehler) return { gruen: false, zahl: "Probe-Fehler: " + z.fehler };
            const echt = z.glieder >= 60 && z.takte >= 3000 && z.zuegeJeGlied >= 0.99;
            return {
                gruen: echt && z.phi >= 0.8 && z.kohaesion >= 0.9,
                zahl:
                    "Φ " + z.phi + ", Kohäsion " + z.kohaesion + " (min " + z.kohaesionMin + ", Glied zu Glied ≤ " + z.fensterM +
                    " m) bei " + z.glieder + " Gliedern, " + z.zuegeJeGlied + " Züge je Glied und Takt durch verbandZug (Soll Φ ≥ 0,8, " +
                    "Kohäsion ≥ 0,9, 1 Zug)",
            };
        },
        pfad: KREATUR,
        quelle: "1 = Vogel- oder Fischschwarm mit Φ ≥ 0,8 und Kohäsion ≥ 0,9 aus `verbandZug`",
    },
    // ───────── luftwasser.K2 Staffel 2 — die Flucht als EIN Pulk, die Landung auf den Bäumen der Welt (Zweig w3u-leittier: tetrapoda
    // schwarmLeittier, `_schwarmLeittier`, der Scheitel der Kronen-Karte `_kronenOben`) ─────────
    // Derselbe Lauf der Probe schwarm (ein Zwilling der Staffel 1, Null-Renderer, R3: Ereignis und Landung sind Mechanik), ihr
    // Akt II nach den 60 s: ein Baum an der Mitte des Kreises (im Bild gebaut), jede Krone der Welt daneben zählt; der Spieler geht
    // dem Leittier mit 5 m/s entgegen, bis es auffliegt, dann steht er. Soll aus der Staffel: der Pulk flieht — das Mittel der
    // Glieder entfernt sich vom Spieler bis zur Ruhe um ≥ 40 m, ≥ 95 % der Glieder ≥ 20 m mit, sein größter Verbund im Flug
    // (Glied zu Glied wie Staffel 1) ≥ 0,9 —, und er landet in der Ruhe auf einer Krone der Welt: das Leittier ± 0,25 m auf dem
    // Scheitel aus der Quelle, die den Baum baut (Eintrag: Fuß + `_lodTreeVisHeight`, Streu-Zelle: Fuß + `_scatterSichtHoehe`),
    // ≥ 99 % der Glieder auf der Krone (binnen Radius, unter dem Scheitel). Schlupflöcher: das Leittier als Funktion der Uhr ohne
    // Ereignis (ROT „flieht nie“), die Landung auf einer zweiten Höhe (ROT „neben dem Scheitel“). Gefahren 29.10. lokal (Laptop,
    // headless) am Zweig w3u-leittier e00c21fb: Flucht nach 5,3 s, Abstand 30,2 → 95,6 m, 1,0 der Glieder mit, Verbund 1,0;
    // Landung nach 25 s auf a:1298, Δ 0,000 m über dem Scheitel 79,0 m, 1,0 auf der Krone; die Mutanten Uhr und Höhe ROT.
    {
        kriterium: "luftwasser.K2",
        staffel: 2,
        geraet: "headless",
        befehl: ["node", "scripts/diag-kreatur-takt.cjs", "--proben", "schwarm"],
        env: { KREATUR_TAKT_PORT: "{PORT}" },
        gpu: false,
        zeit: false,
        minuten: 2,
        urteil: (j, lauf) => {
            const z = probeZeile(lauf.stdout, "schwarm");
            if (!z) return { gruen: false, zahl: "keine Zeile der Probe schwarm (Exit " + lauf.exit + ")" };
            if (z.fehler) return { gruen: false, zahl: "Probe-Fehler: " + z.fehler };
            const [F, L] = [z.flucht || {}, z.landung || {}];
            if (F.ausloesS == null) return { gruen: false, zahl: "das Leittier flieht nie vor dem Spieler (30 s im Gang auf es zu)" };
            const pulk = F.ruheM - F.abstandM >= 40 && F.wegAnteil >= 0.95 && F.kohaesion >= 0.9 && F.kohaesion <= 1;
            const landet = L.nachS != null && L.dyM <= 0.25 && L.aufKrone >= 0.99;
            return {
                gruen: pulk && landet,
                zahl:
                    "Flucht nach " + (+F.ausloesS).toFixed(1) + " s, Abstand " + F.abstandM + " → " + F.ruheM + " m, " + F.wegAnteil +
                    " der Glieder mit, Verbund " + F.kohaesion + "; " +
                    (L.nachS != null
                        ? "Landung nach " + (+L.nachS).toFixed(1) + " s auf " + L.krone + ", Δ " + L.dyM + " m zum Scheitel " +
                          L.scheitelM + " m, " + L.aufKrone + " auf der Krone"
                        : "keine Landung (Modus " + L.modus + ")") +
                    " (Soll + 40 m, 0,95, 0,9; ± 0,25 m, 0,99)",
            };
        },
        pfad: [...KREATUR, "stamm/siedlung-satz.js", "stamm/vegetation-streu.js"],
        quelle: "2 = Flucht vor dem Spieler als EIN Pulk, Landung auf Bäumen der Welt",
    },

    // ───────── luftwasser.K5 — der Schwarm fern EIN Agent (Zweig schwarm: tetrapoda VOGEL_GESETZ.schwarm, `_vogelSchwarmTakt`) ─────────
    // EINE Werkbank an der Weiche (`schwarmLauf` oben, Port {PORT}+20000), die Prüfbühne mit dem festen Schwarm von 100 Gliedern,
    // das Auge 40 m quer zur Flugrichtung (nah: die Separation rechnet mit): 60 Reihen × 20 Takte des Schwarm-Takts auf der Uhr
    // der Welt, je Reihe die ms je Takt (performance.now um die Reihe) und die Lage des Takts; danach EIN gezählter Frame
    // (`__drawZensus`) an der Pose der letzten Reihe. Staffel 1: der Median ≤ 0,3 ms an der GTX-CPU, in JEDER Reihe der Schwarm
    // im Blick (seine Hülle im Frustum des Auges) mit 100 Gliedern. Staffel 2 (die Zwillings-Messung, beide Geräte): die Klasse
    // vogel (Sänger und Schwarm, EIN Stoff) ≤ 10 Befehle über alle Pässe, und der gezählte Frame zeichnet die 100 Glieder
    // (≥ 100 × Teile Instanzen der Klasse). Schlupfloch „Schwärme nur außerhalb des Blicks": die Bühne zählt die Glieder im
    // Blick je Reihe, eine Reihe ohne sie ist ROT. Gefahren 27.10. in der Cloud am Zweig schwarm 08a97885 (headless, swiftshader auf
    // 4 Kernen): 0,135 ms je Takt (Median, p95 0,735), 100 Glieder im Blick in 60/60 Reihen, Klasse vogel 2 Befehle (haupt).
    {
        kriterium: "luftwasser.K5",
        staffel: 1,
        geraet: "gtx",
        // IN DER SITZUNG (29.10.): 60 × 20 Schwarm-Takte und EIN gezählter Frame (Gegenlauf b3f9ae95: 0,04 min); die Bühne legt die
        // Schwarm-Karte neu und stellt das Fenster auf 1280×720 (mutiert) — beide Staffeln EIN Lauf (Zwillinge)
        probe: { sek: 10, befehl: ["node", "-e", "(" + knapp(schwarmLauf) + ")()", "{AUS}", "{PORT}", knapp(schwarmSzene)], mutiert: true }, // DIE FAHRT (Eichlauf Radeon b3f9ae95 29.10.: 0,6 s GRÜN)
        gpu: true,
        zeit: true,
        minuten: 4,
        urteil: (j) => {
            if (!j || j.fehler || !(j.msMedian >= 0))
                return { gruen: false, zahl: "ohne Messung der Prüfbühne" + (j && j.fehler ? ": " + j.fehler : "") };
            return {
                gruen: j.msMedian <= 0.3 && j.imBildMin >= 100,
                zahl:
                    "Schwarm-Takt " + j.msMedian + " ms je Takt (Median, p95 " + j.msP95 + ") bei " + j.imBildMin +
                    " Gliedern im Blick in jeder Reihe, " + j.paare + " Paare der Separation, Auge " + (j.pose && j.pose.abstand) +
                    " m (Soll ≤ 0,3 ms, 100 im Bild)",
            };
        },
        pfad: SCHWARM,
        quelle: "1 = 100 Vögel im Bild ≤ 0,3 ms CPU an der GTX-CPU",
    },
    {
        kriterium: "luftwasser.K5",
        staffel: 2,
        geraet: ["radeon", "gtx"],
        // IN DER SITZUNG (29.10.): 60 × 20 Schwarm-Takte und EIN gezählter Frame (Gegenlauf b3f9ae95: 0,04 min); die Bühne legt die
        // Schwarm-Karte neu und stellt das Fenster auf 1280×720 (mutiert) — beide Staffeln EIN Lauf (Zwillinge)
        probe: { sek: 10, befehl: ["node", "-e", "(" + knapp(schwarmLauf) + ")()", "{AUS}", "{PORT}", knapp(schwarmSzene)], mutiert: true }, // DIE FAHRT (Eichlauf Radeon b3f9ae95 29.10.: 0,6 s GRÜN)
        gpu: true,
        zeit: true,
        minuten: 4,
        urteil: (j) => {
            const v = j && j.vogel;
            if (!j || j.fehler || !v) return { gruen: false, zahl: "ohne gezählten Frame" + (j && j.fehler ? ": " + j.fehler : "") };
            return {
                gruen: v.cmd >= 1 && v.cmd <= 10 && v.inst >= 100 * j.teileJe && j.imBildMin >= 100,
                zahl:
                    "Klasse vogel " + v.cmd + " Befehle " + JSON.stringify(v.je) + ", " + v.inst + " Instanzen (" + j.instanzen +
                    " des Schwarms, " + j.teileJe + " Teile je Glied), " + j.imBildMin + " Glieder im Blick je Reihe (Soll ≤ 10 Befehle)",
            };
        },
        pfad: SCHWARM,
        quelle: "2 = dazu im Haushalt ≤ 10 Befehle, beide Geräte",
    },

    // ───────── mensch.K5 Staffel 1 — die Begegnung ohne Modell (mensch-begegnung) ─────────
    {
    kriterium: "mensch.K5",
    staffel: 1,
    geraet: ["radeon", "gtx"],
    // die Begegnungs-Probe (`diag-kreatur-takt --proben begegnung`, Familie kreatur-proben) im Fenster der echten GPU, wie
    // mensch.K2#2: EINE Werkbank-Sitzung `--echt` gegen einen eigenen save-server. Im Start-Dorf um 10 Uhr (Uhr und Wetter als
    // Wort des Reglers) geht der Spieler in Ego mit 1,4 m/s an einem Stehenden vorbei (2 m daneben, die Peilung auf 3 m 40–90°
    // neben seinem Blick) und dreimal durch seinen Stand; vor dem vierten Gang schlägt er ein Wesen 5 m neben ihm
    // (`damageCreature`, Quelle Spieler). Je Takt der echte Frame (`_loopRender`, Ego-Kamera längs des Wegs), gelesen wird der
    // Kopf-Knoten nach ihm (seine Welt-Matrix, wie das Bild ihn zeichnet; gezeichnet und im Frustum). Grün: je Gang der Kopf auf
    // 10° zum Spieler ≤ 0,5 s ab 3 m (der Vorbeigang ab ≥ 30° am Ereignis — keine geschenkte Zuwendung), als Leib und im Bild;
    // kein Bewohner draußen näher als zwei Kapseln (0,7 m) zum Spieler; die Erinnerung (Furcht > 0) weitet den kleinsten
    // Abstand des vierten Gangs um ≥ 0,3 m gegen den zweiten, die Gegenprobe ohne Erinnerung (der dritte) bleibt auf 0,15 m bei
    // ihm. Ports: save-server {PORT}, Werkbank {PORT}+20000.
    // IN DER SITZUNG (29.10.): die Probe begegnung des Spiels (das Start-Dorf wächst, vier Gänge zu 1,4 m/s, je Takt ein Bild) —
    // das Dorf und das geschlagene Wesen bleiben (mutiert).
    // DER ORT (w4-stationen-schnell-b; GTX b4bcf19c 50,5 s): das Start-Dorf steht um `_genesisMitte` (`_autoSettlementStartInfo`, fällig nur
    // im Nah-Radius des Genesis-Orts, `_startDorfFaellig`) — der Befehl nannte keinen Messort, die Probe lief nach einer Grundstellung an
    // der Mess-Wiese und zog 1,1 km zum Platz des Dorfs: den kalten Ring trug ihr Deckel (GTX: Genesis kalt 18,6 s, ab040980). Jetzt
    // nennt sie Genesis, die Sitzung stellt es VOR dem Deckel (`probeOrt`); dasselbe Dorf aus dem Samen der Welt, derselbe Gang.
    // DER DECKEL (w25-treue-kanten, 09.11.): nach der Grundstellung wächst das Start-Dorf neu — Radeon 35,1–45,7 s (95ba6fd6 bis
    // 28c74a9f), dreimal am Gesetz 45 s gerissen (UNGEMESSEN); die Ausnahme beim Namen, der Deckel der Tafel das Gesetz 90 s
    probe: { sek: 10, befehl: [
        "bash",
        "-c",
        [
            "A=$(printf %s '{AUS}' | tr '\\\\' /); B=\"${A%.json}\"",
            "S=$(( {PORT} )); W=$(( {PORT} + 20000 )); export WERKBANK_PORT=$W",
            "timeout 300 node scripts/werkbank.cjs umstellen --ort genesis --sicht ego > /dev/null 2>&1",
            "node scripts/diag-kreatur-takt.cjs --werkbank $W --proben begegnung",
        ].join("\n"),
    ],  mutiert: true },
    gpu: true,
    zeit: true, // das Urteil fällt an der Wanduhr: die Kopf-Zuwendung in s (pm-fremdlast)
    minuten: 8,
    // DIE FORM DER ZEILE seit mensch-begegnung 03da8f59 (27.10.): je Gang `imBild` = als Leib UND im Bild (das getrennte `nah`
    // fiel), `beruehrt` = die Takte, in denen ein Bewohner draußen näher als zwei Kapseln stand (vorher die Liste der Berührten).
    // Bis w4-stationen-heil las das Urteil die alte Form und warf („z.nah is not iterable“, b3f9ae95 bis 73bdf938 auf beiden
    // Geräten); eine fremde Form ist ein Probe-Fehler beim Namen, nie ein Wurf.
    urteil: (j, lauf) => {
        const z = probeZeile(lauf.stdout, "begegnung");
        if (!z) return { gruen: false, zahl: "keine Zeile der Probe begegnung im Fenster (Exit " + lauf.exit + ")" };
        const fremd = ["zuS", "imBild", "dMin", "beruehrt"].filter((k) => !Array.isArray(z[k]) || z[k].length !== 4);
        if (z.fehler || fremd.length) return { gruen: false, zahl: "Probe-Fehler: " + (z.fehler || "ohne je vier Gänge in " + fremd.join(", ")) };
        const d = z.dMin;
        const kopf = z.zuS.every((t) => t !== null && t <= 0.5) && z.amEreignis >= 30 && z.imBild.every((x) => x === true);
        const ohne = z.beruehrt.every((n) => n === 0) && Math.min(...d) > 0.7;
        const erinnert = z.furcht > 0 && d[3] - d[1] >= 0.3 && Math.abs(d[2] - d[1]) <= 0.15;
        return {
            gruen: kopf && ohne && erinnert,
            zahl:
                z.wer + ": Kopf-Zuwendung ab 3 m " + z.zuS.join(" / ") + " s (Vorbeigang ab " + z.amEreignis +
                "°, als Leib im Bild " + z.imBild.join("/") + ") · Berührung " + z.beruehrt.join("/") + " Takte, kleinster Abstand " +
                d.join(" / ") + " m (Radien 0,7) · ohne Erinnerung " + d[1] + ", Gegenprobe " + d[2] + ", nach der Gewalt " +
                d[3] + " m (Furcht " + z.furcht + ")",
        };
    },
    // die echte Zeile der GTX an 73bdf938 (GRÜN, wie die Probe selbst urteilt) und ihre Schlupflöcher; die alte Form ROT beim Namen
    proben: (() => {
        const echt = { wer: "gasthaus/gasthaus #419347", furcht: 1, zuS: [0.267, 0, 0, 0], amEreignis: 71, imBild: [true, true, true, true], dMin: [2, 1.239, 1.239, 1.897], beruehrt: [0, 0, 0, 0] };
        const zeile = (o) => "  ✅ begegnung " + JSON.stringify({ ...echt, ...o });
        return [
            { name: "73bdf938 GTX", stdout: zeile({}), gruen: true },
            { name: "eine Berührung im dritten Gang", stdout: zeile({ beruehrt: [0, 0, 2, 0] }), gruen: false },
            { name: "der zweite Gang nicht als Leib im Bild", stdout: zeile({ imBild: [true, false, true, true] }), gruen: false },
            { name: "der Vorbeigang schenkt die Zuwendung", stdout: zeile({ amEreignis: 12 }), gruen: false },
            { name: "die Erinnerung lenkt nicht", stdout: zeile({ dMin: [2, 1.239, 1.239, 1.3] }), gruen: false },
            { name: "die alte Form (nah getrennt, Berührte als Liste)", stdout: zeile({ nah: [true, true, true, true], beruehrt: [] }), gruen: false },
        ];
    })(),
    pfad: [
        "stamm/siedlung-*.js",
        "stamm/kreatur-*.js",
        "stamm/koerper-*.js",
        "stamm/stoff-instanz.js",
        "stamm/studio-bruecke.js",
        "stamm/gelaende-kollision.js",
        "stamm/bild-himmel.js",
        "stamm/dirigent-takt.js",
        "stamm/daten.js",
        "koerper-core.js",
        "fachwerk-core.js",
        "tetrapoda-core.js",
        "foundry-bruecke.js",
        "save-server.js",
        "scripts/diag-kreatur-takt.cjs",
        "scripts/werkbank.cjs",
        "scripts/lib/kreatur-proben.cjs",
        "scripts/lib/software-gpu.cjs",
        "scripts/lib/welt-boot.cjs",
    ],
    quelle: "1 = ohne Modell im Bild: Kopf-Zuwendung ≤ 0,5 s auf 3 m, Ausweichen ohne Berührung, die Erinnerung lenkt den Abstand",
    },
    // ───────── vegetation.K2 Staffel 1 — die sichtbare Böe nah (0–15 m) an einem Gerät (Zweig boe-zeit) ─────────
    // Der Lauf `boeLauf` (oben): `werkbank bild --zeit 0,25` an der Mess-Wiese. GRÜN, wenn das Nah-Feld (0–15 m aus der Tiefe des
    // Schusses) ≥ 5 % des Bilds trägt, die zeitliche Luma-Varianz am Kamm der Böe ≥ 2× über dem Rausch-Boden liegt (dieselben Uhren
    // bei Wind 0, nie unter 1 Stufe²) und der Kamm ≥ 2× so viel bewegt wie das Tal (Varianz über dem Boden) — die EINE wandernde
    // Böe (WIND_BOE, λ ≈ 164 m, ≈ 10,4 m/s) erreicht den Ort zu ihrer Laufzeit; TAAU-Flimmern und ein eigener Sinus je Schicht
    // heben Kamm und Tal gleich. Dazu die Abnahme des Bilds GRÜN. Headless (Werkbank, swiftshader, Mess-Wiese, Zweig boe-zeit 572ca42e):
    // Kamm 2999 über Boden 0,001, Tal 878 — Kamm/Tal 3,42, Nah-Feld 53,6 % GRÜN; die Mutante wind0 ROT (Kamm 0,0 = Boden, ueber · lauf).
    {
        kriterium: "vegetation.K2",
        staffel: 1,
        geraet: ["radeon", "gtx"],
        // IN DER SITZUNG (29.10.): EIN Teleport an die Wiese (der zweite fiel), EIN Schuss `bild --zeit` — Ziel 15 s
        // DER DECKEL NACH SEINER MESSUNG (w4-fehlt-acht): Radeon eich3–6 10,2 · 10,2 · 10,2 · 13,2 s am selben Abdruck — 14 s
        probe: { sek: 16, befehl: ["node", "-e", "(" + knapp(boeLauf) + ")()", "{AUS}", "{PORT}"] },
        gpu: true,
        zeit: false,
        minuten: 10,
        urteil: (j) => {
            if (!j || j.fehler || !j.kamm || !j.tal) return { gruen: false, zahl: "ohne Zeit-Messung: " + ((j && j.fehler) || "kein {AUS}") };
            const [K, T] = [j.kamm, j.tal];
            const z = { nah: j.nahAnteil * 40, ueber: K.v / Math.max(K.boden, 1), lauf: (K.v - K.boden) / Math.max(T.v - T.boden, 1e-3) };
            const rot = Object.keys(z).filter((k) => !(z[k] >= 2)).concat(/ABNAHME GRÜN/.test(j.abnahme || "") ? [] : ["abnahme"]);
            const r = (x, n) => Number(x).toFixed(n);
            return {
                gruen: !rot.length,
                zahl:
                    "Kamm " + r(K.v, 1) + " über Rausch-Boden " + r(K.boden, 3) + " (×" + r(z.ueber, 1) + "), Tal " + r(T.v, 1) + " — Kamm/Tal " + r(z.lauf, 2) +
                    " bei Böe " + r(K.boe, 2) + "/" + r(T.boe, 2) + " (t " + r(K.t, 1) + "/" + r(T.t, 1) + " s), Nah-Feld " + r(j.nahAnteil * 100, 1) + " % in 0–15 m, Δt " +
                    j.dt + " s" + (rot.length ? " · ROT " + rot.join(",") : ""),
            };
        },
        pfad: ["stamm/stoff-material.js", "stamm/stoff-instanz.js", "stamm/dirigent-takt.js", "stamm/daten.js", "phyto-core.js", "stamm/vegetation-*.js",
            "scripts/werkbank.cjs", "scripts/lib/abnahme-urteil.cjs", "scripts/lib/ausgabe-aufnahme.cjs", "scripts/lib/welt-boot.cjs", "scripts/lib/welt-orte.cjs"],
        quelle: "1 = nah (0–15 m) an einem Gerät: zeitliche Luma-Varianz über dem Rausch-Boden mit Böen-Laufzeit",
    },
    // ───────── mensch.K4 Staffel 1 — der Kopf des Spielers an der Kamera des Spiels (Zweig w3v-leib-menge, Messschuld M7) ─────────
    // Im Stand umkreist die Third-Kamera den Leib frei (`_loopCamera`: er dreht erst beim Gehen, Springen, Reiten oder einer
    // gehaltenen Aktion auf die Gier). Die Pose des Spiels: an der Mess-Wiese in Third die Gier um π gedreht, 30 Bilder des
    // echten Takts — der Leib bleibt (`leib` ≤ 0,01 rad), die Kamera steht vor dem Gesicht (`vorn`); dann die Soll-Tafel
    // mensch-kopf aus dieser Pose: an DER Kamera, die `_loopCamera` setzte (`kam`: ihr Ort und ihr Blick, die Schulter und die
    // Höhe des Arms mit), die Klasse spieler:kopf/ (abnahme-urteil `sollTafelUrteil`, KOPF_SOLL im Bild). Bis w12-gesicht stand
    // eine zweite Kamera `cameraThirdDistance` waagrecht vor dem Kopf (`werkbank bild --gesicht <d>`) — die des Spiels steht
    // 1,2 m höher und 0,6 m zur Schulter (Meisterkarte: „Kamera aus `_loopCamera`"). Die Tafel trägt keine REF dieser Klasse
    // (die Kopf-Züge stehen im Gesetz): ihr Pfad fällt aus der Liste. GPU: an der Station.
    (() => {
        const st = sollKlasseStation({
            kriterium: "mensch.K4",
            id: "mensch-kopf",
            sek: 28,
            klasse: "^spieler:kopf/",
            vorher: [
                "node scripts/werkbank.cjs umstellen --ort wiese --sicht third > \"$B-umstellen.txt\" 2>&1",
                "K=$(node scripts/werkbank.cjs eval 'const s = r.state, pm = s.playerMesh, y0 = pm.rotation.y; s.yaw = y0 + Math.PI; for (let i = 0; i < 30; i++) { window.__buehne(); r._gameLoopTick(performance.now()); await sleep(30); } let k = null; pm.traverse((o) => { if (!k && o.name === \"head\") k = o; }); const h = k.getWorldPosition(new T.Vector3()), fw = new T.Vector3(0, 0, 1).applyQuaternion(pm.getWorldQuaternion(new T.Quaternion())), c = s.camera.position, b = c.clone().addScaledVector(s.camera.getWorldDirection(new T.Vector3()), s.cameraThirdDistance); return { leib: +Math.abs(Math.atan2(Math.sin(pm.rotation.y - y0), Math.cos(pm.rotation.y - y0))).toFixed(3), vorn: (c.x - h.x) * fw.x + (c.z - h.z) * fw.z > 0, abstand: +h.distanceTo(c).toFixed(2), d: s.cameraThirdDistance, kam: [c.x, c.y, c.z, b.x, b.y, b.z].map((x) => +x.toFixed(4)) };' | erg); echo \"KAMERA $K\"",
            ],
            schuesse: { third: "$(node -e 'console.log(JSON.parse(process.argv[1]).kam.join(\" \"))' \"$K\") --spieler" },
            pfad: ["koerper-core.js", "foundry-core.js", "stamm/koerper-*.js", "stamm/studio-bruecke.js"],
            quelle: "1 = mensch-kopf GRÜN im Third an der Kamera des Spiels an einem Gerät, frisch am Kopf",
        });
        const tafel = st.urteil;
        st.urteil = (j, lauf) => {
            const k = jsonZeile(lauf.stdout, /^KAMERA /);
            const u = tafel(j, lauf);
            const pose = !!k && k.vorn === true && k.leib <= 0.01;
            return {
                gruen: pose && u.gruen,
                zahl: (k ? "Spiel-Pose: Leib " + k.leib + " rad, Kamera " + (k.vorn ? "vor" : "hinter") + " dem Gesicht auf " + k.abstand + " m" : "ohne Spiel-Pose") + " · " + u.zahl,
            };
        };
        st.pfad = st.pfad.filter((p) => !p.startsWith("spec/abnahme/ref-"));
        // die Proben der Soll-Klasse an der Spiel-Pose (die Zeile KAMERA wie an 73bdf938 GTX), dazu die Kamera hinter dem Gesicht ROT
        const kamera = (vorn) => "KAMERA " + JSON.stringify({ leib: 0, vorn, abstand: 6.12, d: 6 }) + "\n";
        st.proben = [
            ...st.proben.map((p) => ({ ...p, stdout: kamera(true) + p.stdout })),
            { name: "die Kamera hinter dem Gesicht", stdout: kamera(false) + st.proben[0].stdout, gruen: false },
        ];
        return st;
    })(),
    // ───────── mensch.K4 Staffel 2 — die Menge: 50 Bewohner aus 50 Samen (Zweig w3v-leib-menge) ─────────
    // Headless (Null-Renderer, 1920×1080): die Linse `bewohner --ort stadt-voll` (die Metropole, der Spieler am Markt, 7 Uhr, 600
    // Takte) liefert roh die 50 Nächsten draußen — je Bewohner [Same, Typ, Höhe, Breite, Tiefe, nah] (die Matrix seines
    // Satzes: das eigene Genom über der Gestalt seines Typs, `_bewohnerGenome`), je Typ Dials, Maße der Vorlage in m und die
    // Dreiecke seiner Senken (Leib · Wurf), die Bildpunkte je m am Rand der Nah-Wahl, die Kaskaden, den Takt; danach
    // misst die Anatomie-Linse (`messe`) die Gesichtsmaße jedes Typs, dazu die Zeilen 2 und 3 des Kerns (Zeile GESICHT). Grün: 50 aus 50 Samen; keine zwei gleich
    // (die Gestalt-Distanz je Paar: gleicher Typ und gleiche Farben — dann der größte Unterschied der Maße in Bildpunkten — unter
    // 1 px ist gleich); die Höhe ±8 % um ihre Mitte, ihre Spanne ≥ 8 %; jedes Gesichtsmaß in MENSCH_SOLL (die Breiten × der Breite
    // des Bewohners); je Typ Leib ≤ Zeile 2, Wurf ≤ Zeile 3; die 50 ≤ 150k Dreiecke (im Auge der Leib jedes, der Wurf je
    // Kaskade; die Nah-Wahl trägt ihren Leib für sich); der Takt je 50 Bewohner ≤ 1 ms. Am Kopf des Zweigs (Cloud, 29.10.):
    // 50 aus 50 Samen, Höhe 1,703–1,951 m um 1,82, Gesicht 50 von 50, Leib/Wurf je Typ 1700/360, die 50: 132 200 Dreiecke,
    // 0,253 ms je 50 — ROT nur an „keine zwei gleich" (14 von 1 225 Paaren unter 1 px, je desselben Typs, min 0,284 px): die Farbe
    // je Person verlangt den Knoten des Gang-Satzes (stoff-instanz `_gangSatzKnoten`). Mutanten ROT: zwei gleiche Samen
    // (samen, gleich), die Zeile 2 halbiert (budget). w7-gesicht (Cloud, 03.11.): seit 98177d01 endete die Station an jedem Kopf
    // „ohne Menge oder Gesicht" (A.ladeWelt fehlte, die Wand EXPORT nennt es jetzt beim Namen); die siebte Spalte trägt seit
    // mensch.K4 die eigenen Farben jedes Bewohners, die Station las die seines Typs (min 0,164 px, 4–7 Paare unter 1 px) — mit
    // ihnen am Kopf von w7-gesicht GRÜN: 50 aus 50, 0 Paare unter 1 px, Höhe 1,684–1,927 m um 1,816, Gesicht 50 von 50 (die Typen
    // tragen ihr Gesicht aus dem Genom: Iris 0,00615–0,00671 Hk statt 0,00621–0,00625), 132 200 Dreiecke, 0,063 ms je 50.
    {
        kriterium: "mensch.K4",
        staffel: 2,
        geraet: "headless",
        befehl: [
            "bash",
            "-c",
            [
                "A=$(printf %s '{AUS}' | tr '\\\\' /); B=\"${A%.json}\"",
                "export KREATUR_TAKT_PORT=$(( {PORT} ))",
                "node scripts/diag-kreatur-takt.cjs --proben bewohner --ort stadt-voll | tee \"$B-probe.txt\"",
                "node -e 'const t = require(\"fs\").readFileSync(process.argv[1], \"utf8\").split(\"\\n\").find((z) => /^\\s*(✅|❌) bewohner\\s/.test(z)); const m = JSON.parse(t.slice(t.indexOf(\"{\"))).stadt.menge; const A = require(\"./scripts/diag-mensch-anatomie.cjs\"), sb = A.ladeWelt(); const K = sb.__koerperCore; console.log(\"GESICHT \" + JSON.stringify({ typ: m.typ.map((x) => A.messe(sb, null, x.dials)), soll: K.MENSCH_SOLL, zeile: [2, 3].map((l) => K.PORTAL_RENDER_CONFIG.lod.budget.koerper[l].tris) }))' \"$B-probe.txt\"",
            ].join("\n"),
        ],
        gpu: false,
        zeit: true,
        minuten: 6,
        urteil: (j, lauf) => {
            const z = probeZeile(lauf.stdout, "bewohner");
            const g = jsonZeile(lauf.stdout, /^GESICHT /);
            const m = z && z.stadt && z.stadt.menge;
            if (!m || !g) return { gruen: false, zahl: "ohne Menge oder Gesicht (Exit " + lauf.exit + ")" };
            const r3 = (x) => Math.round(x * 1000) / 1000;
            const T = m.typ;
            // je Bewohner seine Maße (m) und sein Kleid: die Vorlage seines Typs × Breite · Höhe · Tiefe; seine Farben sind seine eigenen
            // (die siebte Spalte, `_bewohnerGenome` → Ton-Tafel: Stoff, Gang-Satz und Feld zeichnen sie), ohne sie die seines Typs —
            // bis w7-gesicht las die Station nur die des Typs: zwei Bewohner eines Typs in verschiedenen Farben hießen gleich
            const B = m.je.map(([seed, t, h, b, d, nah, farben]) => ({ seed, t, nah, b, farben, mass: [b * h, h, d * h].map((x, e) => x * T[t].mass[e]) }));
            const farbe = (x) => ["skinTone", "hairColor", "topColor", "bottomColor", "shoeColor"].map((k) => (x.farben || T[x.t].dials)[k]).concat(T[x.t].dials.gender).join();
            let [min, paar, gleich] = [Infinity, null, 0];
            for (let i = 0; i < B.length; i++)
                for (let k = i + 1; k < B.length; k++) {
                    const d = farbe(B[i]) === farbe(B[k]) ? Math.max(...B[i].mass.map((x, e) => Math.abs(x - B[k].mass[e]))) * m.pxM : 99;
                    if (d < 1) gleich++;
                    if (d < min) [min, paar] = [d, B[i].seed + "/" + B[k].seed];
                }
            const H = B.map((x) => x.mass[1]);
            const mitte = H.reduce((a, h) => a + h, 0) / H.length;
            const [hMin, hMax] = [Math.min(...H), Math.max(...H)];
            const aus = [];
            for (const k of ["kopfH", "kopfB", "augenAbstand", "augapfel", "iris", "mund"])
                for (const x of B) {
                    const v = g.typ[x.t][k] * (k === "kopfH" ? 1 : x.b);
                    if (v < g.soll[k][0] || v > g.soll[k][1]) aus.push(k + " " + r3(v) + " (Typ " + x.t + ")");
                }
            const zeile = g.zeile;
            const dreiecke = B.reduce((a, x) => a + T[x.t].dreiecke[1] * m.kaskaden + (x.nah ? 0 : T[x.t].dreiecke[0]), 0);
            const takt50 = (m.takt[0] / z.stadt.ring.gesamt) * 50;
            const rot = {
                samen: !(B.length === 50 && new Set(B.map((x) => x.seed)).size === 50),
                gleich: !(min >= 1),
                hoehe: !(hMax <= 1.08 * mitte && hMin >= 0.92 * mitte && hMax - hMin >= 0.08 * mitte),
                gesicht: aus.length > 0,
                budget: !T.every((x) => x.dreiecke[0] <= zeile[0] && x.dreiecke[1] <= zeile[1]),
                dreiecke: !(dreiecke <= 150000),
                takt: !(takt50 <= 1),
            };
            const fehlt = Object.keys(rot).filter((k) => rot[k]);
            return {
                gruen: !fehlt.length,
                zahl:
                    B.length + " Bewohner aus " + new Set(B.map((x) => x.seed)).size + " Samen, " + T.length + " Typen · Gestalt-Distanz min " + r3(min) + " px (" + paar + "; " + gleich + " Paare unter 1 px) · Höhe " +
                    r3(hMin) + "–" + r3(hMax) + " m um " + r3(mitte) + " · Gesicht " + (aus.length ? "außerhalb: " + aus.slice(0, 3).join(", ") : "50 von 50 in MENSCH_SOLL") + " · Leib/Wurf je Typ " +
                    T.map((x) => x.dreiecke.join("/")).join(" ") + " (Zeilen " + zeile + ") · die 50: " + Math.round(dreiecke) + " Dreiecke · Takt " + m.takt[0] + " ms für " + z.stadt.ring.gesamt +
                    " → " + r3(takt50) + " ms je 50" + (fehlt.length ? " · ROT " + fehlt.join(",") : ""),
            };
        },
        pfad: [
            "stamm/siedlung-bewohner.js",
            "stamm/koerper-*.js",
            "stamm/stoff-instanz.js",
            "koerper-core.js",
            "foundry-core.js",
            "fachwerk-core.js",
            "scripts/diag-kreatur-takt.cjs",
            "scripts/diag-mensch-anatomie.cjs",
            "scripts/lib/kreatur-proben.cjs",
            "scripts/lib/welt-boot.cjs",
            "spec/profiband/haushalt.json",
        ],
        quelle: "2 = 50 Bewohner aus 50 Seeds ohne zwei gleiche, Körperhöhe ±8 %, Gesichtsmaße in MENSCH_SOLL, ≤ 150k Dreiecke und ≤ 1 ms CPU, beide Geräte",
        // die Proben: eine Menge wie am Kopf von w7-gesicht (zwei Typen, jeder Bewohner in seinen Farben), die Farben der Typen
        // (die Spalte fehlt: der Stand vor mensch.K4 — zwei Bewohner eines Typs, 0,3 px auseinander, sind gleich) und zwei
        // Bewohner in denselben eigenen Farben und Maßen; dazu der Lauf ohne Gesicht (der Export der Linse fehlt)
        proben: (() => {
            const toene = ["hell", "sand", "bronze", "umbra"], haar = ["black", "brown", "grey", "blond"], tuch = ["sand", "teal", "red", "white"];
            const roh = (f) => {
                const je = [...Array(50)].map((_, i) => ["7:" + i + ":0", i & 1, 0.93 + (0.14 * i) / 49, 1 + 0.0003 * i, 1, i < 5,
                    { skinTone: toene[i & 3], hairColor: haar[(i >> 2) & 3], topColor: tuch[(i >> 4) & 3], bottomColor: tuch[i % 3], shoeColor: tuch[(i >> 1) & 3] }]); // prettier-ignore
                const dials = (gender) => ({ skinTone: "sand", hairColor: "brown", topColor: "red", bottomColor: "teal", shoeColor: "sand", gender });
                const typ = [0.9, 0.1].map((g) => ({ dials: dials(g), mass: [0.6, 1.8, 0.43], dreiecke: [1700, 360] }));
                const gesicht = (s) => ({ kopfH: 0.1334, kopfB: 0.0924, augenAbstand: 0.0368, augapfel: 0.0133 * s, iris: 0.0062 * s, mund: 0.03 });
                const x = f({ menge: { je, typ, pxM: 87.97, kaskaden: 3, takt: [1.4, 3] }, gesicht: { typ: [gesicht(0.99), gesicht(1.07)], soll: { kopfH: [0.12, 0.138], kopfB: [0.078, 0.096], augenAbstand: [0.031, 0.039], augapfel: [0.012, 0.016], iris: [0.0058, 0.0076], mund: [0.025, 0.033] }, zeile: [1700, 360] } }); // prettier-ignore
                return "  ❌ bewohner  " + JSON.stringify({ stadt: { haeuser: 254, ring: { gesamt: 1094 }, menge: x.menge } }) + "\n" + (x.gesicht ? "GESICHT " + JSON.stringify(x.gesicht) + "\n" : "");
            };
            return [
                { name: "die Menge in eigenen Farben (w7-gesicht)", stdout: roh((x) => x), gruen: true },
                { name: "die Farben des Typs (vor mensch.K4: die siebte Spalte fehlt)", stdout: roh((x) => ((x.menge.je = x.menge.je.map((r) => r.slice(0, 6))), x)), gruen: false },
                { name: "zwei Bewohner in denselben eigenen Farben und Maßen", stdout: roh((x) => ((x.menge.je[3] = [...x.menge.je[1].slice(0, 1).map(() => "7:3:0"), ...x.menge.je[1].slice(1)]), x)), gruen: false },
                { name: "ohne Gesicht (die Linse exportiert ladeWelt nicht)", stdout: roh((x) => ((x.gesicht = null), x)), gruen: false },
            ];
        })(),
    },
    // haar.K1 Staffel 1 — der Wolf aus dem Gesetz der Tetrapoda (fellStreu) 3 m vor dem Ego-Auge, gehalten; arm: die Kamera 0,7 m
    // vor seinem Fell quer zum Leib, 0,5 m über seiner Mitte; third: 4 m quer, 1 m darüber (der Blick des Third). Soll: strich der REF
    // ref-fell.png ± 20 % = [0,4358; 0,6538]. Headless/swiftshader (kienspan, 1920×1080, Spawn) am Kopf haar-fell-soll: arm
    // 0,3026 (vor dem Strich der Schale 0,2804), third 0,2518 — ROT erwartet, bis die Strähne Kontrast gegen die Unterwolle trägt.
    sollKlasseStation({
        kriterium: "haar.K1",
        id: "fell",
        sek: 35,
        klasse: "^tier:wolf$",
        mutiert: true,
        vorher: [
            "node scripts/werkbank.cjs umstellen --ort wiese --sicht ego > \"$B-umstellen.txt\" 2>&1",
            "K=$(node scripts/werkbank.cjs eval 'const s = r.state, p = s.playerMesh.position; for (const c of [...s.creatures]) r.removeCreature(c); const x = p.x - Math.sin(s.yaw) * 3, z = p.z - Math.cos(s.yaw) * 3; const c = r.spawnCreatureAt(x, r._voxelSurfaceY(x, z) + 0.5, z, \"happy\", \"wolf\", { precise: true }); for (let i = 0; i < 60; i++) { window.__buehne(); r._gameLoopTick(performance.now()); await sleep(50); } window.__halten(); const b = new T.Box3().setFromObject(c), m = b.getCenter(new T.Vector3()), g = b.getSize(new T.Vector3()), q = g.x > g.z; const kam = (d, h) => [m.x + (q ? 0 : d), m.y + h, m.z + (q ? d : 0), m.x, m.y, m.z].map((v) => +v.toFixed(2)); return { arm: kam(0.7 + Math.min(g.x, g.z) / 2, 0.5), third: kam(4 + Math.min(g.x, g.z) / 2, 1) };' | erg); echo \"WOLF $K\"",
        ],
        schuesse: {
            arm: "$(node -e 'console.log(JSON.parse(process.argv[1]).arm.join(\" \"))' \"$K\")",
            third: "$(node -e 'console.log(JSON.parse(process.argv[1]).third.join(\" \"))' \"$K\")",
        },
        pfad: ["tetrapoda-core.js", "foundry-core.js", "stamm/kreatur-*.js", "stamm/studio-bruecke.js"],
        quelle: "1 = Klasse fell in der Soll-Tafel (Soll aus externer REF), GRÜN auf Armlänge (0,7 m) und im Third (4 m) an einem Gerät",
    }),
    // haar.K2 Staffel 1 — das Haar des Spielers (haarStreu, Genom START_PARAMS): arm die Kamera 0,7 m vor dem Gesicht
    // (`--gesicht 0.7`), third 4 m hinter dem Kopf (`--gesicht -4`, der Blick des Third); der Kopf in Stoffen, die Klasse
    // spieler:kopf/hair. Soll: strich der REF ref-haar.png ± 20 % = [0,3554; 0,533] UND die Albedo der Zeile haar der Albedo-Tafel
    // im Natur-Band [0,01; 0,3] — die Zeile fehlt (die Tafel misst nur ganz auf der Karte), ROT „albedo: … ohne Ist“ bis sie steht.
    // DIE POSE STEHT (w26-haar-linse-pm): der EINE Halter hält den Leib (`__halten` leib, die Anzeige-Uhr auf 0), der Wind steht
    // still, die Feder des Haars ruht; beide Schüsse messen EINE Pose (POSE-Zeilen, `posenUrteil`) — bis dahin streute der Arm ±0,07
    // bei halber Bandbreite 0,089 (GTX, dieselbe Spielart in einer Welt); headless an 87537d3f ROT „ZWEI POSEN … Haar-Feder Δ 3,3 mm“.
    sollKlasseStation({
        kriterium: "haar.K2",
        id: "haar",
        sek: 32,
        klasse: "^spieler:kopf/hair$",
        pose: POSE_LEIB,
        halten: ["leib"],
        vorher: ["node scripts/werkbank.cjs umstellen --ort wiese --sicht third > \"$B-umstellen.txt\" 2>&1"],
        schuesse: { arm: "0 0 0 0 0 0 --gesicht 0.7 --spieler", third: "0 0 0 0 0 0 --gesicht -4 --spieler" },
        pfad: ["koerper-core.js", "stamm/koerper-*.js", "stamm/studio-bruecke.js", "spec/farbe/albedo-tafel.json"],
        quelle: "1 = Klasse haar (Strähnen-Kohärenz gegen REF, Albedo-Band) an einem Gerät",
    }),
    // haar.K4 Staffel 1 (w4-stationen-a): die Tracht der Epoche des Hauses am Leib im Bild (trachtSzene, trachtLauf, trachtUrteil oben).
    // Die Staffel nennt kein Gerät: headless (swiftshader). Am main 94c079cb in der Cloud (swiftshader, 960 × 540, Prüfbühne): 1320
    // mittelalter poncho/pants/boot gegen 1935 moderne tshirt/pants/sneaker — 63,1 % der Leib-Pixel anders, der Schnitt allein 16,2 %,
    // Umriss-Deckung 0,96, die Mutante 0 %, Treue 0 Bytes, die Szene 25 s (Umstellen auf die Bühne 74 s) — GRÜN.
    {
        kriterium: "haar.K4",
        staffel: 1,
        geraet: "headless",
        befehl: ["node", "-e", "(" + knapp(trachtLauf) + ")()", "{AUS}", "{PORT}", knapp(trachtSzene)],
        gpu: false,
        zeit: false,
        minuten: 6,
        urteil: (j, lauf) => trachtUrteil(j || jsonZeile(lauf.stdout, /^TRACHT /)),
        proben: [
            { name: "die Messung am main 94c079cb (swiftshader)", stdout: trachtRoh((x) => x), gruen: true },
            { name: "nur die Farbe wechselt, der Schnitt nicht (die Epoche zieht ihn nie)", stdout: trachtRoh((x) => ((x.schnitt.anders = 0.004), (x.schnitt.iou = 1), x)), gruen: false },
            { name: "die Mutante weicht ab (nicht die Tracht des Plans kleidet den Leib)", stdout: trachtRoh((x) => ((x.mutante.anders = 0.41), x)), gruen: false },
            { name: "eine Epoche, eine Tracht", stdout: trachtRoh((x) => ((x.plaene[1935] = x.plaene[1320]), (x.figuren.neu = x.figuren.alt), x)), gruen: false },
            { name: "der Leib zu klein im Bild", stdout: trachtRoh((x) => ((x.figuren.neu.pixel = 640), x)), gruen: false },
            { name: "zwei Aufnahmen derselben Szene weichen ab", stdout: trachtRoh((x) => ((x.treue.bytes = 1312), x)), gruen: false },
            { name: "der Lauf bricht", stdout: "TRACHT " + JSON.stringify({ fehler: "umstellen --ort buehne: {\"fehler\":\"die Welt der Prüfbühne ließ sich nicht importieren\"}" }), gruen: false },
        ],
        pfad: [
            "fachwerk-core.js",
            "foundry-core.js",
            "foundry-bruecke.js",
            "koerper-core.js",
            "stamm/siedlung-bewohner.js",
            "stamm/siedlung-ort.js",
            "stamm/koerper-*.js",
            "stamm/studio-bruecke.js",
            "stamm/stoff-*.js",
            "stamm/bild-*.js",
            "spec/pruefbuehne/**",
            "scripts/werkbank.cjs",
            "scripts/lib/welt-boot.cjs",
            "scripts/lib/ausgabe-aufnahme.cjs",
            "scripts/lib/software-gpu.cjs",
        ],
        quelle: "1 = Bewohner tragen Kleidung aus der Epoche ihres Hauses (zwei Epochen im Bild unterscheidbar)",
    },
    // haar.K4 Staffel 2 (w5-s2-g2): das Tuch am Leib im Gang (tuchProbe, tuchLauf, tuchUrteil oben). Die Staffel nennt kein Gerät: headless
    // (Null-Renderer, die CPU-Haut von three; das Labor in eigener Seite, swiftshader). JE STUFE (w12-g2-proben): am main b62542c9 die feine
    // Stufe 3 057 Tuch-Ecken hinter ihrer Haut (der Mischwert beider Stufen hieß 4 319), die grobe in der Ferne 543, das Labor 3× tuchTakt
    // in 17 s (vorher 0 Rufe: ohne WebGL); am Kopf von w12-g2-spiel (die Freiheit der Ruhe fällt im Kern) die feine 0, die grobe 543 — ROT
    // bleibt die grobe Stufe in der Ferne (ihr Tuch ruht in der Pose, die Mischung der Knochen drückt es in die Haut).
    {
        kriterium: "haar.K4",
        staffel: 2,
        geraet: "headless",
        befehl: WELT_TUCH,
        gpu: false,
        zeit: false,
        minuten: 6,
        urteil: (j, lauf) => tuchUrteil(WP.zeile(j, lauf, "tuch")),
        proben: TUCH_PROBEN,
        pfad: ["koerper-core.js", "foundry-core.js", "foundry-bruecke.js", "fachwerk-core.js", "stamm/koerper-*.js", "stamm/siedlung-bewohner.js", "stamm/studio-bruecke.js",
            "worlds/koerperstudio/**", "scripts/lib/welt-boot.cjs", "scripts/lib/welt-orte.cjs"],
        quelle: "2 = Tuch des EINEN XPBD-Lösers, 0 Durchdringung beim Gang, Labor = Welt",
    },
    // ───────── vegetation.K1 — die Wiese bis zum Saum (Zweig w3w-wald): Staffel 1 EINE Pose (Mess-Wiese, Third, Mittag),
    // Staffel 2 Mess-Wiese UND Genesis × Ego UND Third × Uhr 0,5 und 0,3 (vegetationLauf, wieseUrteil) ─────────
    // (Staffel 2 — Mess-Wiese UND Genesis × Ego UND Third × Uhr 0,5 und 0,3 — steht in `fehlt`: acht Schüsse an zwei Orten sind
    // 150 s Arbeit, über dem Gesetz der Fahrt)
    // DER DECKEL NACH SEINER MESSUNG (w4-proben-tempo2): der Plan schätzte 15 s, der Wiesen-Schuss trägt mehr — Radeon 7521ca51 unter fremder
    // Last (eine Werkbank swiftshader auf ~10 Kernen) `/bild` 39,5 s, die Zeile VEGETATION stand am 45-s-Deckel; an der ruhigen Radeon
    // (2134b209) der Wiesen-Schuss 21 s, davon der Abstands-Marsch 9,3 s, die Klassen-Maße 2,9 s (fallen mit `nurPixel`) und das PNG
    // 0,6 s (fällt); GTX e0139769 38,1 s mit Maßen und PNG. Der Deckel 45 s, das Gesetz der Zahl (⌈1,5 × s⌉ ≤ 45 s) hält er erst, wenn
    // der Abstands-Marsch fällt
    wieseStation(1, [["wiese", "third", 0.5]], "1 = eine Pose (Ort × Sicht × Uhr) grün in allen festen Ringen, im Budget", 45),
    // ───────── vegetation.K5 — das Jahr als Gestalt (Zweig w3w-wald): Staffel 1 die Laub-Maske an EINER Pose im Sommer und Winter,
    // Staffel 2 dazu der Frühling und die Wiese an der Kamera des Spiels (Ego, Mittag) in allen drei (vegetationLauf, jahrUrteil) ─────────
    // DIE ARBEIT GETEILT (w4-sitzung-reif, bis w4-proben-tempo2): beide Staffeln waren EIN Lauf (Zwillinge) — seine ersten Schüsse sind die Kronen von Sommer und
    // Winter am Stand der Staffel 1; sie urteilt nur sie (der Rest des Laufs, auch sein Fehler, ist Sache der Staffel 2). Getrennt kosteten
    // sie 25 s + 65 s der Fahrt, so 65 s
    // DAS TEMPO (w4-proben-tempo, 30.10.; GTX 379e5f56 ≥ 90 s am Eich-Deckel, „zuletzt: SCHRITT /eval“): DIE TÄTER je Schuss — die
    // Klassen-Maße je Teil-Klasse mit dem ganzen Bild (Luma, Spiegel-Projektion; abnahme-urteil `klassenMasse` jetzt mit `pass`, Node
    // 567 → 242 ms je Klasse), der Licht-Pool fest 20 × 50 ms (`bild --uhr`, jetzt bis zu seinem Fixpunkt), der Zähler je Wiesen-Schuss
    // (`/zaehlen`, sein Budget liest nur vegetation.K1 — das Jahr läuft „ohne-budget“). Offen beim Namen: der Abstands-Marsch der Wiese
    // (je 2×2-Block ein Strahl bis 200 m, ~20 Mio. Rufe `_bodenSichtAt`, 6–11 s je Wiesen-Schuss) — der EINE Boden-Leser im Spiel
    // DIE STAFFEL 1 FÄHRT ALLEIN (w4-proben-tempo2, 31.10.; Radeon 2134b209, je Schuss die Phasen der Werkbank): der Lauf der Zwillinge
    // trug sechs Schüsse — Kronen 12,6 · 7,9 · 11,1 s, Wiesen 21,0 · 19,5 s (davon der Abstands-Marsch 9,3 · 8,7 s), Σ ≈ 93 s —, und riss
    // jeden Deckel (Radeon 65 s, GTX 90 s): die Staffel 1, deren zwei Kronen nach 20 s standen, war nie gemessen. Jetzt fährt sie ihre
    // zwei Kronen allein; die Staffel 2 bleibt der ganze Plan, über dem Gesetz der Fahrt (≥ 90 s an beiden Geräten) — 10 s, UNGEMESSEN
    // beim Namen wie die übrigen, bis der Abstands-Marsch fällt. DER DECKEL NACH SEINER MESSUNG: Radeon 7521ca51 (`bild` mit `nurPixel`, das
    // PNG ohne Rückruf je Byte) 20,4 s GRÜN, Winter 0,111 × Sommer — unter fremder Last (eine Werkbank swiftshader auf ~10 Kernen) —, die
    // GTX geschätzt × 1,3: ⌈1,5 × 26,5⌉ = 40 s
    jahrStation(1, JAHR_KRONEN, JAHR_KRONEN, ["sommer", "winter"], "1 = Kronen-Deckung der Laubbäume (Maske f:eiche|birke|buche) im Winter ≤ 0,3 × Sommer, an einer Pose", 23),
    // der Deckel 90 s (w12-proben-frist): sechs Bilder an einem Stand, je Krone 7,5–7,7 s, die Wiese 16,9 s (Radeon 8ef49bef: vier Bilder in
    // 40 s, dann der Deckel 45 s; die Eich-Fahrt ≥ 65,3 s) — die Ausnahme des Plans (vegetationProbe) trägt sie. Seit w12-wintergras
    // marschiert nur die erste Wiese (EINE Kamera je Stand, der Abdruck nach dem Inhalt des Bodens): Radeon e1a34d42 die Wiesen
    // 19,4 · 9,3 · 9,5 s, die Station 64,5 s (vorher 76 s, 8ef49bef)
    jahrStation(2, JAHR_LAUF, JAHR_LAUF, ["sommer", "winter", "fruehling"], "2 = dazu Wiesen-LAI im Winter ≤ 0,5 × Sommer und der Austrieb im Frühling, beide Geräte", 90),

    // ───────── DIE WELT-PROBE der Gruppe II (p3-stationen-g12): luftwasser.K3 · luftwasser.K4 — EIN Lauf (Zwillinge), die Proben und
    // Urteile oben (fischeProbe, bestaeuberProbe; Lauf und Grund stationen/g1.js). Gefahren 01.11. in der Cloud am main 25ac4c0c
    // (headless, Null-Renderer): der Lauf 62 s.
    // luftwasser.K3 — an main 25ac4c0c ROT: der Bach 223 m nördlich der Mess-Wiese (1,03 m/s) trägt 0 Fische, auch nach der Umkehr.
    {
        kriterium: "luftwasser.K3",
        staffel: 1,
        geraet: "headless",
        befehl: WELT_G2,
        gpu: false,
        zeit: false,
        minuten: 8,
        urteil: (j, lauf) => fischeUrteil(WP.zeile(j, lauf, "fische")),
        proben: [
            { name: "die Messung am main 25ac4c0c", stdout: weltRoh2("fische", (x) => x), gruen: false },
            { name: "zwölf Fische stehen gegen die Strömung, auch gegen die umgekehrte", stdout: weltRoh2("fische", (x) => Object.assign(x, { vor: { fische: 12, mitStroemung: 12, ausrichtung: 0.91, klassen: ["tier:forelle"] }, umgekehrt: { fische: 12, mitStroemung: 12, ausrichtung: 0.88, klassen: ["tier:forelle"] }, kontrolle: 14 })), gruen: true },
            { name: "Fische auf festen Bahnen (die Umkehr zieht nicht)", stdout: weltRoh2("fische", (x) => Object.assign(x, { vor: { fische: 12, mitStroemung: 12, ausrichtung: 0.91, klassen: ["tier:forelle"] }, umgekehrt: { fische: 12, mitStroemung: 12, ausrichtung: -0.9, klassen: ["tier:forelle"] }, kontrolle: 14 })), gruen: false },
            { name: "zwei Fische", stdout: weltRoh2("fische", (x) => Object.assign(x, { vor: { fische: 2, mitStroemung: 2, ausrichtung: 1, klassen: [] }, umgekehrt: { fische: 2, mitStroemung: 2, ausrichtung: 1, klassen: [] }, kontrolle: 2 })), gruen: false },
        ],
        pfad: ["stamm/wasser-*.js", "stamm/kreatur-*.js", "stamm/dirigent-*.js", "tetrapoda-core.js", "gelaende-core.js", "voxel-worker.js", "scripts/lib/welt-boot.cjs", "scripts/lib/welt-orte.cjs", "spec/profiband/haushalt.json"],
        quelle: "1 = Fische stehen gegen die Strömung des Kerns (Ausrichtung zur Strömung ≥ 0,8)",
    },
    // luftwasser.K4 — an main 25ac4c0c ROT: neun Orte der Mess-Wiese, Blüten-Anteil 0,241–0,829 (344 Blumen in 610 gezeichneten Gliedern),
    // 0 Bestäuber (der Leser sieht 11 Tiere binnen 300 m), r ohne Wert.
    {
        kriterium: "luftwasser.K4",
        staffel: 1,
        geraet: "headless",
        befehl: WELT_G2,
        gpu: false,
        zeit: false,
        minuten: 8,
        urteil: (j, lauf) => bestaeuberUrteil(WP.zeile(j, lauf, "bestaeuber")),
        proben: [
            { name: "die Messung am main 25ac4c0c", stdout: weltRoh2("bestaeuber", (x) => x), gruen: false },
            { name: "die Bestäuber folgen den Blüten", stdout: weltRoh2("bestaeuber", (x) => ((x.orte = x.orte.map((o) => [...o.slice(0, 5), Math.round(o[2] * 10)])), (x.r = 0.97), x)), gruen: true },
            { name: "ein Schwarm ohne Feld-Leser (überall gleich viele)", stdout: weltRoh2("bestaeuber", (x) => ((x.orte = x.orte.map((o) => [...o.slice(0, 5), 4])), (x.r = null), x)), gruen: false },
            { name: "die Bestäuber meiden die Blüten", stdout: weltRoh2("bestaeuber", (x) => ((x.orte = x.orte.map((o) => [...o.slice(0, 5), Math.round((1 - o[2]) * 10)])), (x.r = -0.97), x)), gruen: false },
        ],
        pfad: ["stamm/vegetation-*.js", "stamm/kreatur-*.js", "stamm/feld-*.js", "stamm/dirigent-*.js", "tetrapoda-core.js", "phyto-core.js", "scripts/lib/welt-boot.cjs", "scripts/lib/welt-orte.cjs", "spec/profiband/haushalt.json"],
        quelle: "1 = die Dichte der Bestäuber korreliert mit dem Blüten-Anteil am Ort (r ≥ 0,5)",
    },
    // ───────── luftwasser.K3#2 · luftwasser.K4#2 (w5-s2-g2) — DIE WELT-PROBE der Staffel 2 (fische2Probe, bestaeuber2Probe oben), EIN Lauf
    // (Zwillinge). Die Staffel nennt kein Gerät: headless (Null-Renderer).
    {
        kriterium: "luftwasser.K3",
        staffel: 2,
        geraet: "headless",
        befehl: WELT_G2_S2,
        gpu: false,
        zeit: false,
        minuten: 12,
        urteil: (j, lauf) => fische2Urteil(WP.zeile(j, lauf, "fische2")),
        proben: [
            { name: "die Messung am main 5fba36ea", stdout: weltRoh3("fische2", (x) => x), gruen: true },
            { name: "der Trupp bleibt beim Spieler (kein Meiden)", stdout: weltRoh3("fische2", (x) => ((x.meiden.spielerAmStand = 9), (x.meiden.naechsterM = 0.6), x)), gruen: false },
            { name: "die Flucht verstreut den Trupp für immer (keine Heimkehr)", stdout: weltRoh3("fische2", (x) => ((x.meiden.heim = 2), x)), gruen: false },
            { name: "der Stand ist fest: der Pegel steigt, die Fische nicht", stdout: weltRoh3("fische2", (x) => ((x.pegel.nach.y = x.pegel.vor.y), x)), gruen: false },
            { name: "der Pegel steigt nicht (die Probe ist blind)", stdout: weltRoh3("fische2", (x) => ((x.pegel.spiegel = [x.pegel.spiegel[0], x.pegel.spiegel[0]]), x)), gruen: false },
            { name: "Fische schweben über dem Spiegel", stdout: weltRoh3("fische2", (x) => ((x.pegel.nach.ueber = 4), x)), gruen: false },
            { name: "die Kamera taucht nicht", stdout: weltRoh3("fische2", (x) => ((x.sicht.unterWasser = false), x)), gruen: false },
            { name: "unter Wasser liegt kein Fisch vor der Sicht", stdout: weltRoh3("fische2", (x) => ((x.sicht.imBild = 0), x)), gruen: false },
            { name: "kein Bach", stdout: weltRoh3("fische2", () => ({ fehler: "kein Bach mit Strömung binnen 1,5 km der Mess-Wiese" })), gruen: false },
        ],
        pfad: ["stamm/wasser-*.js", "stamm/kreatur-*.js", "stamm/dirigent-*.js", "stamm/bild-himmel.js", "tetrapoda-core.js", "gelaende-core.js", "voxel-worker.js", "scripts/lib/welt-boot.cjs", "scripts/lib/welt-orte.cjs", "spec/profiband/haushalt.json"],
        quelle: "2 = sie meiden den Spieler, folgen dem Pegel und sind unter Wasser sichtbar (Leib K3)",
    },
    // ───────── luftwasser.K4#1 — DIE BESTÄUBER IM ECHTEN FENSTER (w28-ernte2-pm, partnerSitzungProbe oben): die Karten-Hälfte der Staffel 1,
    // der Richter der Karte 2 leben.oeko.partner S1
    {
        kriterium: "luftwasser.K4",
        staffel: 1,
        geraet: ["radeon", "gtx"],
        probe: PARTNER_SITZUNG,
        gpu: true,
        zeit: false,
        minuten: 4,
        urteil: (j, lauf) => partnerUrteil(WP.zeile(j, lauf, "partner")),
        // die Zeilen der Radeon (Blüten-Pixel und Bestäuber-Objekte 15e855bb) und die beiden blinden Formen beim Namen
        proben: (() => {
            const px = [1104, 422, 1560, 867, 3243, 1262, 606];
            const bild = (i, kegel, alt) => ({ datei: "p" + i + ".png", fehler: null, vor: alt === "objekte" ? undefined : { zeit: 1, bestaeuber: kegel }, klassen: Object.assign(alt === "maske" ? {} : { "streuNah:blume": { pixel: px[i], objekte: 8 } }, kegel ? { "tier:bestaeuber": { pixel: 3 * kegel, objekte: 1 } } : {}) }); // prettier-ignore
            const zeile = (f) => "WELTPROBE partner " + JSON.stringify({ orte: px.map(() => [0, 0]), bilder: px.map((_, i) => f(i)) });
            return [
                { name: "mehr Blüten, mehr Gäste im Kegel", stdout: zeile((i) => bild(i, Math.round(px[i] / 300))), gruen: true, zahl: /r 0\.\d+ \(Soll/ },
                { name: "die Gäste ohne die Blüten", stdout: zeile((i) => bild(i, [3, 4, 0, 5, 1, 2, 6][i])), gruen: false, zahl: /ROT r -?[\d.]+ < 0,5/ },
                { name: "die blinde Maske (die Takt-Wache fehlt: keine Blumen-Klasse, Radeon 105c9bd3)", stdout: zeile((i) => bild(i, Math.round(px[i] / 300), "maske")), gruen: false, zahl: /keine Blumen-Klasse im Bild/ },
                { name: "die Objekte der Maske als Bestäuber (EIN Pool zählt 1, kein Kegel)", stdout: zeile((i) => bild(i, [1, 0, 1, 0, 0, 1, 1][i], "objekte")), gruen: false, zahl: /vor\.bestaeuber fehlt/ },
            ];
        })(),
        pfad: ["stamm/vegetation-*.js", "stamm/kreatur-*.js", "stamm/feld-*.js", "stamm/dirigent-*.js", "stamm/bild-*.js", "tetrapoda-core.js", "phyto-core.js", "scripts/werkbank.cjs", "scripts/lib/abnahme-urteil.cjs", "scripts/lib/welt-boot.cjs", "scripts/lib/welt-orte.cjs"],
        quelle: "1 = die Dichte der Bestäuber korreliert mit dem Blüten-Anteil am Ort (r ≥ 0,5)",
    },
    {
        kriterium: "luftwasser.K4",
        staffel: 2,
        geraet: "headless",
        befehl: WELT_G2_S2,
        gpu: false,
        zeit: false,
        minuten: 12,
        urteil: (j, lauf) => bestaeuber2Urteil(WP.zeile(j, lauf, "bestaeuber2")),
        proben: [
            { name: "die Messung am main 5fba36ea: die Uhr ja, die Geste nicht (Mitte +0,61 bei Rauschen ±0,84)", stdout: weltRoh3("bestaeuber2", (x) => x), gruen: false },
            { name: "die Messung am Spiel-Zweig w5-s2-g2: der Nektar liest das Leben (Mitte +2,14, Soll 1,28)", stdout: "WELTPROBE bestaeuber2 " + JSON.stringify(BESTAEUBER_ZWEIG), gruen: true },
            { name: "die Bestäuber folgen der Geste in ihre Zelle", stdout: weltRoh3("bestaeuber2", (x) => ((x.nach.mitte = 13.9), x)), gruen: true },
            { name: "die Geste zieht alle Zellen gleich (kein Ort)", stdout: weltRoh3("bestaeuber2", (x) => ((x.nach.mitte = 13.9), (x.nach.nachbar = 14.2), x)), gruen: false },
            { name: "die Geste hebt das Feld nicht (der Mess-Halt hält den Welt-Akt)", stdout: weltRoh3("bestaeuber2", (x) => ((x.nach.mitte = 13.9), (x.nach.feld = x.ruhe.feld.slice()), x)), gruen: false },
            { name: "nachts fliegen sie wie am Tag", stdout: weltRoh3("bestaeuber2", (x) => ((x.nach.mitte = 13.9), (x.nacht = Object.assign({}, x.nach)), x)), gruen: false },
            { name: "nach der Nacht kehrt der Mittag nicht zurück (ein Verfall, keine Uhr)", stdout: weltRoh3("bestaeuber2", (x) => ((x.nach.mitte = 13.9), (x.tag.mitte = 1), (x.tag.nachbar = 1), x)), gruen: false },
        ],
        pfad: ["stamm/vegetation-*.js", "stamm/kreatur-*.js", "stamm/feld-*.js", "stamm/dirigent-*.js", "stamm/bild-himmel.js", "tetrapoda-core.js", "phyto-core.js", "scripts/lib/welt-boot.cjs", "scripts/lib/welt-orte.cjs", "spec/profiband/haushalt.json"],
        quelle: "2 = sie folgen der Pflege-Geste (Feld K5) und der Uhr",
    },
    // ───────── luftwasser.K3 — DER BACH IM ECHTEN FENSTER (w28-ernte2-pm, bachSitzungProbe oben): die Karten-Hälften der Staffeln 1 und 2,
    // je ein Lauf in der Sitzung (BACH_HEIM_SITZUNG: kein Zwilling) — die Richter der Karte 2 leben.wasser.lebensraeume S1 (#1) und leben.wasser.rhythmen S1 (#2)
    {
        kriterium: "luftwasser.K3",
        staffel: 1,
        geraet: ["radeon", "gtx"],
        probe: BACH_SITZUNG,
        gpu: true,
        zeit: false,
        minuten: 4,
        urteil: (j, lauf) => bachRaumUrteil(WP.zeile(j, lauf, "bach")),
        proben: [
            { name: "die Messung an main 105c9bd3: die Kamera im Bett, die Abnahme weist ab", stdout: bachRoh((x) => x), gruen: false, zahl: /ROT die Kamera im Bett: unter dem Spiegel Bett ungeprüft/ },
            { name: "die Pose sieht das Bett im Nah-Radius (29 %), der Fisch steht im Bild", stdout: bachRoh((x) => ((x = bachFrei(x)), (x.bilder[0].bett = 0.29), x)), gruen: false, zahl: /ROT die Kamera im Bett: unter dem Spiegel Bett 29\.0 %/ },
            { name: "die Pose knapp unter dem Spiegel, das Bett frei, der Fisch im Bild", stdout: bachRoh(bachFrei), gruen: true },
            { name: "das Bett frei, kein Fisch im Bild", stdout: bachRoh((x) => ((x = bachFrei(x)), (x.bilder[0].klassen = {}), x)), gruen: false },
        ],
        pfad: ["stamm/wasser-*.js", "stamm/kreatur-*.js", "stamm/dirigent-*.js", "stamm/bild-*.js", "tetrapoda-core.js", "gelaende-core.js", "scripts/werkbank.cjs", "scripts/lib/welt-boot.cjs", "scripts/lib/welt-orte.cjs"],
        quelle: "1 = Fische stehen gegen die Strömung des Kerns (Ausrichtung zur Strömung ≥ 0,8)",
    },
    {
        kriterium: "luftwasser.K3",
        staffel: 2,
        geraet: ["radeon", "gtx"],
        probe: BACH_HEIM_SITZUNG,
        gpu: true,
        zeit: false,
        minuten: 4,
        urteil: (j, lauf) => bachHeimUrteil(WP.zeile(j, lauf, "bach")),
        pfad: ["stamm/wasser-*.js", "stamm/kreatur-*.js", "stamm/dirigent-*.js", "stamm/bild-*.js", "tetrapoda-core.js", "gelaende-core.js", "scripts/werkbank.cjs", "scripts/lib/welt-boot.cjs", "scripts/lib/welt-orte.cjs"],
        quelle: "2 = sie meiden den Spieler, folgen dem Pegel und sind unter Wasser sichtbar (Leib K3)",
    },
    // ───────── haar.K3 — das Haar im EINEN Wind (haarWindLauf, haarWindSzene oben). Die Staffel nennt kein Gerät: headless (swiftshader).
    // An main 25ac4c0c ROT (Cloud, 4,6 min): das Haar 7 135 px, im Wind ×4 (5,2–6,6 m/s am Ort) 0,093 Luma-Stufen je Bild gegen 0,076
    // ohne Wind, r 0,079 — die Strähnen tragen keinen Wind-Term.
    {
        kriterium: "haar.K3",
        staffel: 1,
        geraet: "headless",
        befehl: HAAR_WIND_BEFEHL,
        gpu: false,
        zeit: false,
        minuten: 15,
        urteil: (j, lauf) => haarWindUrteil(j || jsonZeile(lauf.stdout, /^HAAR-WIND /)),
        proben: HAAR_WIND_PROBEN,
        pfad: ["koerper-core.js", "stamm/koerper-*.js", "stamm/stoff-material.js", "stamm/studio-bruecke.js", "stamm/dirigent-*.js", "phyto-core.js", "scripts/werkbank.cjs",
            "scripts/lib/welt-boot.cjs", "scripts/lib/ausgabe-aufnahme.cjs", "scripts/lib/software-gpu.cjs", "scripts/lib/welt-orte.cjs"],
        quelle: "1 = Mähne bzw. Haar korreliert mit dem Wind am Ort (r ≥ 0,6)",
    },
    // ───────── haar.K5 — das Fell zahlt am Schirm (fellHaushaltLauf, fellHaushaltSzene oben): eine Probe der Sitzung auf der GTX (die
    // Staffel 1 verlangt EIN Gerät; der Wurf der Kaskaden zählt nur an der Karte, kienspan zeichnet ihn nie — darum keine headless-Station).
    // DIE FAHRT: GTX 1 785 → 1 795 von 1 800 s (der Deckel 10 s: acht Wölfe, 40 Takte, EIN gezählter Frame). Ungemessen bis zur Fahrt.
    {
        kriterium: "haar.K5",
        staffel: 1,
        geraet: "radeon",
        probe: { sek: 10, befehl: FELL_HAUSHALT_BEFEHL, mutiert: true },
        gpu: true,
        zeit: false,
        minuten: 3,
        urteil: (j, lauf) => fellHaushaltUrteil(j || jsonZeile(lauf.stdout, /^FELL-HAUSHALT /)),
        proben: [
            { name: "der Spike w4-stationen-a (swiftshader, ohne Wurf): 32 Befehle", stdout: fellRoh((x) => x), gruen: false },
            { name: "im Haushalt, nah an, fern aus", stdout: fellRoh((x) => ((x.tierCmd = 24), (x.klassen = [["tier:wolf", 21, {}], ["tier-satz", 3, {}]]), x)), gruen: true },
            { name: "Strähnen in jeder Distanz", stdout: fellRoh((x) => ((x.tierCmd = 24), (x.fell = x.fell.map((f) => [f[0], true, f[2]])), x)), gruen: false },
            { name: "die Herde steht nicht", stdout: fellRoh((x) => ((x.tierCmd = 6), (x.herde = 2), (x.fell = x.fell.slice(0, 2)), x)), gruen: false },
        ],
        pfad: ["tetrapoda-core.js", "foundry-core.js", "stamm/kreatur-*.js", "stamm/studio-bruecke.js", "stamm/stoff-instanz.js", "spec/profiband/haushalt.json", "scripts/lib/draw-zaehler.cjs", "scripts/werkbank.cjs"],
        quelle: "1 = Strähnen nah, Schale/Karte fern, im Haushalt der Klasse (tier ≤ 30 Befehle) an einem Gerät",
    },
];

// Nicht als Station fassbar (heute): je Kriterium und Staffel der Grund beim Namen. Sie tragen keine Punkte der Maschine;
// was hier steht, bucht weiter die Hand oder bleibt 0, bis das Werkzeug steht.
const fehlt = [
    // vegetation.K3 (Zweig w3w-wald, 29.10.): das Band der REF real-mischwald (Stämme je Bildbreite, Unterholz-Deckung 0–2 m) steht
    // nirgends — weder im Spiel-Baum (spec/abnahme) noch hier. Staffel 1 misst seit p3-stationen-g3 die Probe DIE NEUN (stationen/g3.js):
    // die Licht-Flecken und ihr Wandern, ROT beim Namen der fehlenden REF.
    {
        kriterium: "vegetation.K3",
        staffel: 2,
        befehl: null,
        grund: "dieselbe fehlende REF real-mischwald wie Staffel 1, dazu fehlt das Gesetz der Strahlen: Volumen-Licht über die EINE Luft gibt es nicht (Strahl-Kontrast im Gegenlicht ungemessen)",
    },
    // DER SPIKE w4-stationen-a (31.10., am main 94c079cb): Kriterien ohne jede Station — was dem Spiel fehlt, beim Namen
    // vegetation.K1#2 (w4-sitzung-reif, 30.10.): die Staffel verlangt acht Schüsse an zwei Orten — die Arbeit ihres Plans (vegetationDeckel:
    // Mess-Wiese Ego und Third warm 2 × 5 s, Genesis kalt 15 s und Third 5 s, je Wiesen-Schuss 15 s) ist 150 s, über dem Gesetz der Fahrt
    {
        kriterium: "vegetation.K1",
        staffel: 2,
        befehl: null,
        grund: "nicht in der Fahrt (w4-fehlt-acht, 30.10.): DER TÄTER BEIM NAMEN — ein Wiesen-Schuss (`/bild` mit abstand und klasse, scripts/werkbank.cjs) trägt ≈ 18–29 s, die meiste Zeit in der CPU der Seite: der Abstands-Marsch (je 2×2-Block ein Strahl bis 200 m, ~20 Mio. Rufe `_bodenSichtAt`, 6–11 s), die Klassen-Maße der vier Teil-Klassen samt Spiegel-Partner (5–8 s, `wieseUrteil` liest sie nicht), acht Aufnahmen zu 33 Bildern (≈ 4–7 s GPU), je Schuss 20 × 50 ms am Licht-Pool — der Plan (acht Schüsse, vier Stände) ≈ 155–250 s, das Deckel-Modell rechnete 10 s je Schuss. Die Schnitte liegen im Spiel-Baum (der EINE Boden-Leser schneller, die Bild-Pässe der Maße einmal je Bild, der Pool zum Fixpunkt in `/bild`) — mit ihnen ≈ 85–145 s, über dem Deckel der Fahrt (≤ 90 s). DAS LINEAL (geheilt in w8-linsen-blick): die Bänder der Werkbank tragen die festen Ringe 2 · 5 · 10 · 20 · 40 m als Kanten, `wieseRinge` summiert je Ring des Gesetzes und nennt einen Ring ohne seine Kanten UNGEMESSEN. Die Fahrt trägt sie nicht: jede Karte steht bei 1 800 von 1 800 s. Die Probe (vegetationLauf, wieseUrteil) misst heute Staffel 1",
    },
    // DIE ZAHL ERSETZT DIE SCHÄTZUNG (w4-sitzung-reif, 30.10.; punkte.cjs DIE DECKEL: „die GPU-Fahrt nennt, wer warm am Deckel fällt“):
    // zwei Proben rissen in JEDER GPU-Fahrt ihren Deckel — am 90-s-Deckel des Gegenlaufs b3f9ae95 und an 99/100 s in den Eichläufen 1–6
    // (gegenlauf/eich*.json, Radeon) —, ihre Arbeit liegt über dem Gesetz der Fahrt; ihre 66 s trugen nie eine Messung (und jeder Riss eine
    // Tür samt neuem Ring). Sie trugen keinen Punkt.
    {
        kriterium: "mensch.K1",
        staffel: 2,
        befehl: null,
        grund: "nicht in der Fahrt (w4-fehlt-acht, 30.10.): DIE TÄTER BEIM NAMEN — (i) das zweite `umstellen --ort stadt-voll --sicht third` der Probe geht erst an den Anlauf [400, 400] (scripts/werkbank.cjs `/umstellen`), 438 m vom Ursprung der Stadt: die Bewohner gehen (`_bewohnerFort`), zwei kalte Ringe, die Stadt bevölkert sich neu (≈ 35–60 s); (ii) nach dem Uhr-Sprung backt `uhrAuf` die Felder der Leiber unter dem Regler mit 4 statt 16 Fits je Wand-Sekunde (scripts/lib/kreatur-proben.cjs, der Takt über Budget) — die Linse `stadtTag` dauerte an Radeon und GTX gleich 61–68 s; dazu `haenger 10` (10 s Einschwingen, 10 s Fenster). Der Ort stadt-voll allein 87,4–119,1 s vor dem Deckel (eich3–6). DER SCHNITT: nur die Sicht statt des zweiten Umstellens, das Backen unter Regler voll — geschätzt 45–62 s je Probe. DAS URTEIL liest `z.voll`, die Linse liefert seit 8dd1227c `stadt.ring` (gesamt, ring, nah, nahGang): jede Messung hieß „Probe-Fehler: keine volle Stadt“ (715754fc, 98ef98bb, je Radeon und GTX: 1 089 Bewohner, 149–150 nah, 67–70 im Gang — im Soll). Die Fahrt trägt sie nicht: jede Karte steht nach den gemessenen Deckeln und den fünf Neuen bei 1 800 von 1 800 s. Die Station (Befehl, Urteil) steht in w4-koord-sitzung bdc3c14a",
    },
];
// die Sprünge der Bewohner-Probe: seit z36 unter `wege`, davor oben (beide Köpfe bleiben buchbar)
const sprungVon = (z) => (z.wege && z.wege.sprungN !== undefined ? z.wege.sprungN : z.sprungN);

// IM FENSTER (vorrat2-stationen-g2): die Urteile der Karte-2-Stationen der Kreatur-Linse sind die Urteile ihrer headless-Stationen,
// WÖRTLICH — EINE Quelle je Urteil, kein Zwilling. Das Urteil entsteht hier aus dem TEXT jener Funktionen (direktes eval im Modul:
// probeZeile und hwSitzung sind sichtbar), damit der Abdruck der Station (String(urteil)) jede Änderung an ihnen trägt und eine alte
// Messung nicht mehr zählt; dazu der Adapter der Sitzung (hwSitzung) — swiftshader oder ungenannt ist ROT
const imFenster = (...quellen) =>
    eval(
        "(j, lauf) => { const { ad, hw } = hwSitzung(lauf.stdout); const u = [" + quellen.map(String).join(", ") +
            "].map((f) => f(j, lauf)); return { gruen: hw && u.every((x) => x.gruen), zahl: u.map((x) => x.zahl).join(\" · \") + \" · \" + ad }; }"
    );
for (const [k2, quellen] of Object.entries({
    "karte2.leben.tiere.verhalten": [VERHALTEN_BUDGET, "tiere.K2#1"],
    "karte2.leben.oeko.netz": ["oekologie.K1#1"],
    "karte2.leben.oeko.dynamik": ["oekologie.K1#2"],
    "karte2.leben.tiere.lebenszyklus": ["oekologie.K2#1"],
    "karte2.leben.tiere.masse": ["tiere.K1#2", HERDE_ZEHN],
})) {
    const st = stationen.find((s) => s.kriterium === k2 && s.staffel === 1);
    // die Quelle: die headless-Station des Schlüssels, sonst die eine Station des Schlüssels (tiere.K1#2 misst selbst im Fenster)
    const von = (q) => stationen.find((s) => s.kriterium + "#" + s.staffel === q && s.geraet === "headless") || stationen.find((s) => s.kriterium + "#" + s.staffel === q);
    const fn = quellen.map((q) => (typeof q === "function" ? q : von(q).urteil));
    st.urteil = imFenster(...fn);
}
// der Zwilling von tiere.K1#2 (karte2.leben.tiere.masse): dieselbe Probe, derselbe Pfad, seine Proben mit dem Adapter der Sitzung
// und dem Umfang (≥ 10 Glieder je Schuss) — die Roh-Zeile herde und die Serie wie tiere.K1#2 sie liest
(() => {
    const st = stationen.find((s) => s.kriterium === "karte2.leben.tiere.masse");
    const K1 = stationen.find((s) => s.kriterium === "tiere.K1" && s.staffel === 2);
    st.probe = K1.probe;
    st.pfad = K1.pfad;
    const ad = "[linse-gpu] nvidia/pascal (Probe)";
    const herde = (o = {}) => ({
        verband: { wander: { mittel: 0.94, n: 10, fluchtAnteil: 0 }, flucht: { fluchtMittel: 0.86, fluchtMin: 0.71, fluchtAnteil: 0.42, n: 10 } },
        ausrichtung: { takte: 140, mittel: 0.88 },
        alarm: { letzterS: 0.6, zweiteHand: 3 },
        id: { fluchtS: [4.2, 3.8], bruch: null },
        fremdN: 6,
        fluchtWegM: 41,
        ...o,
    });
    const serie = (n = [10, 10, 10]) => ({
        szene: { hang: { neigung: 21, x: 260, z: -120 }, fluchtBei: 28 },
        serie: n.map((g, i) => ({ abstand: [44, 36, 30][i], glieder: g, fliehen: g, pulk: { glieder: g, sichtbar: g, flecken: 1, pixel: 3100 } })),
    });
    const roh = (z = herde()) => ad + "\n  ✅ herde     " + JSON.stringify(z);
    st.proben = [
        { name: "zehn Glieder fliehen als EIN Pulk, (a)–(d) grün", stdout: roh(), j: serie(), gruen: true },
        { name: "der Wurf von heute: 7 Glieder (Kahlwild [3, 7])", stdout: roh(), j: serie([7, 7, 7]), gruen: false },
        { name: "zwei Flecken im zweiten Schuss", stdout: roh(), j: ((s) => ((s.serie[1].pulk.flecken = 2), s))(serie()), gruen: false },
        { name: "der erste Schuss 55 m (über 50)", stdout: roh(), j: ((s) => ((s.serie[0].abstand = 55), s))(serie()), gruen: false },
        { name: "Kohäsion auf der Flucht 0,7", stdout: roh(herde({ verband: { wander: { mittel: 0.94, n: 10, fluchtAnteil: 0 }, flucht: { fluchtMittel: 0.7, fluchtMin: 0.5, fluchtAnteil: 0.42, n: 10 } } })), j: serie(), gruen: false },
        { name: "Φ 0,6", stdout: roh(herde({ ausrichtung: { takte: 140, mittel: 0.6 } })), j: serie(), gruen: false },
        { name: "ohne Zeile herde", stdout: ad, j: serie(), gruen: false },
        { name: "swiftshader", stdout: roh().replace(ad, "[linse-gpu] google/swiftshader"), j: serie(), gruen: false },
    ];
})();

module.exports = stationen;
module.exports.fehlt = fehlt;

// ─────────── DAS MASS DER ZEIT-STATIONEN (das Gesetz der Fremd-Last, punkte.cjs fremdUrteil; stationen/mass.cjs) ───────────
// je Zeit-Station ein Feld NEBEN ihrem Urteil, nie im Abdruck: aus derselben Ausgabe die Zahlen, an denen ihr Urteil fällt, gegen ihr Soll
require("./mass.cjs").massAn(module.exports, {
    "luftwasser.K5#1": (j) => (!j || j.fehler || !(j.msMedian >= 0) ? [] : [{ wort: "Schwarm-Takt Median ms", wert: j.msMedian, soll: 0.3 }]),
    // die Befehle der Klasse vogel hebt die Last nie: fest
    "luftwasser.K5#2": (j) => {
        const v = j && j.vogel;
        return !j || j.fehler || !v ? [] : [{ wort: "Befehle der Klasse vogel", wert: v.cmd, soll: 10, fest: true }];
    },
    "mensch.K5#1": (j, lauf) => {
        const z = probeZeile(lauf.stdout, "begegnung");
        if (!z || z.fehler || ["zuS", "imBild", "dMin", "beruehrt"].some((k) => !Array.isArray(z[k]) || z[k].length !== 4)) return [];
        const zu = z.zuS.filter((t) => t !== null);
        return zu.length ? [{ wort: "Kopf-Zuwendung s (die langsamste)", wert: Math.max(...zu), soll: 0.5 }] : [];
    },
    // der Takt je 50 Bewohner und die Dreiecke der 50 (fest: die Vorlagen ihrer Typen) wie das Urteil sie rechnet
    "mensch.K4#2": (j, lauf) => {
        const z = probeZeile(lauf.stdout, "bewohner"), g = jsonZeile(lauf.stdout, /^GESICHT /), m = z && z.stadt && z.stadt.menge;
        if (!m || !g) return [];
        const T = m.typ, dreiecke = m.je.reduce((a, [, t, , , , nah]) => a + T[t].dreiecke[1] * m.kaskaden + (nah ? 0 : T[t].dreiecke[0]), 0);
        return [{ wort: "Takt je 50 Bewohner ms", wert: (m.takt[0] / z.stadt.ring.gesamt) * 50, soll: 1 }, { wort: "Dreiecke der 50", wert: dreiecke, soll: 150000, fest: true }];
    },
});
