"use strict";
// DIE HEISSEN WEGE DER TÜR (reise1 8.12.; Wort des Schöpfers: „teleportieren über raum und zeit, ferne objekte wie bäume, fahrzeuge
// und personen, und deren bewegungen (und fliessende übergänge beim bewegen, zoomen etc.)“). Die Tür (scripts/werkbank.cjs
// `tuerWegeLader`) lädt dieses Buch bei jedem Ruf eines seiner Wege neu, sobald es sich änderte — eine Landung hier braucht keine
// Übergabe der Tür, `tausch scripts/lib/tuer-wege.cjs --aus <baum>` trägt den Stand eines Machers hinein. Ein Weg ist EIN Akt: er
// bekommt den Kontext der Tür (`T`: page, akt, innen = der Ruf im Akt durch denselben Server, ablage, dingText, pngLesen, log,
// abgebrochen) und das Wort des Rufers (`b`), und hält selbst keinen Zustand (jeder Zustand lebt in der Tür oder in der Welt).
//   /reise — der Sprung durch Raum UND Zeit: Stunde und Jahreszeit stellt die Tür VOR dem Weg (`uhrHin`, die Bühne der Zeit ist eine
//            Eingabe des Akts, nie ein Nachzieher), dann EINE Schau an den Ort mit zwei Schirmen ohne HUD — das erste Bild gleich nach
//            der Ankunft (`erst`) und das gestandene nach dem Warten (`innen`) —, zurück; die Uhr kommt in der Antwort der Tür zurück.
//   /fahrt — die Serie über EINE Achse als EIN Akt: abstand (Kamera auf der Linie Ziel → Ort), uhr (dieselbe Pose zu n Stunden),
//            takt mit Ziel (die Welt läuft je Schritt ihre Spiel-Zeit, die Kamera steht am Ding: die Fahrt folgt seiner Bahn).
//            Ein Ort jenseits der geladenen Welt fährt als EINE Schau dorthin, die Fahrt läuft in ihr.
// Band: Muybridge 1878 (Smithsonian Magazine 2018: 12 Kameras im Abstand von 21 in = 0,53 m entlang der Bahn — die Kamera steht je
// Bild am Ort des Laufs, nie fest); Unreal Sequencer „Camera Cut“ (der Schnitt ist ein Ereignis im selben Bild für alle Systeme);
// Erlang/OTP Code Loading (der Ruf geht an die aktuelle Fassung des Moduls, der Zustand bleibt im Prozess). Die Fassung, die ein Ruf
// las, nennt jede Antwort (`tuerWege`: geladen n× seit, fremd von wem) — wer tauschte, sieht in derselben Antwort, ob sein Text lebt.
const F = require("./fahrt.cjs");
const LW = require("./lebewesen.cjs");
// DAS MASS AN DER TÜR (reise1 9.12., FUND f79a9167fc: `reise` an der OMEN rechnete ΔBild aus Bildern am Gerät des Rufers): die Bilder
// eines Wegs liegen an der Tür, an der er lief — HIER rechnet er sein Maß (fahrt.cjs, dieselbe reine Funktion wie im Studio) und legt
// EINEN Streifen ab, den die Antwort oben trägt (`datei`); über den Raum reisen die Zahl und dieser eine Streifen (wort.cjs `bildVon`
// lässt beim Rufer jeden anderen Pfad der Antwort fallen). Die Tür stempelt sich (`tuer`), der Rufer prüft den Stempel. Band: Dean &
// Ghemawat 2004 (OSDI, MapReduce §3.4): das Rechnen geht zu den Daten — Blöcke zu 64 MB in 3 Kopien, die Eingabe wird lokal gelesen
const tuerName = (T) => {
    const W = require("./wort.cjs");
    return `${W.GERAETE[W.geraetHier()] || W.geraetHier()} :${T.port}`;
};
const pngAn = (T, d) => {
    try {
        return d && T.pngLesen ? T.pngLesen(require("fs").readFileSync(d)) : null;
    } catch {
        return null;
    }
};
const streifenAb = (T, name, bilder, rot) => {
    if (!bilder.some(Boolean) || !T.ablage) return null;
    const d = T.ablage(name);
    require("fs").writeFileSync(d, F.streifen(bilder, rot));
    return d;
};

const WEGE_BAND = Object.freeze({
    warteS: 8, // das Warten der Schau auf Boden und Bauten (hin wie zurück): zwei Warten + Bilder bleiben unter dem Deckel eines Akts (30 s)
    warteMaxS: 20,
    bahnNahM: 60, // (platz3, B3d) der Kreis um den Spieler, in dem Leute als Leib oder Satz im Bild stehen — ferner schaut die Bahn hin
    dingHochM: -0.1, // (abstand mit Ziel) der Ursprung des Leibs steht 0,5 · Größe über der Sohle — das Auge zielt 0,4 m über sie: Fuß und Grund im Bild
    bodenM: 1.2, // das Auge am Ding steht mindestens so hoch über dem Boden unter ihm (nah1 8.12.: das Auge einmal auf y = 64 unter dem Boden)
    taktBilder: 900, // die Bilder, die ein Schritt des Takts höchstens läuft (der EINE Deckel der Seite, `__deckel`)
    gezeitWarteMs: 4000, // (A59) bis der Takt der Gezeit (`_pegelTakt`, je Sekunde der Welt-Uhr) den Träger auf die Stufe des Sprungs hob
    // das Warten des gestandenen Bilds, bis die Ankunft nichts mehr offen hat: hin 3,5 + erst 1,5 + Warten der Schau ≤ 8 + dies + Schirm 1,5 +
    // zurück 2 + Warten ≤ 8 bleibt unter dem Deckel (gemessen an 4496 8.12.: Glieder hin 3,5 · schirm 1,4 · zurück 2)
    stehtS: 5,
    // (platz51, Koordinator 18.12. 12:34) am Auge wartet der Weg bis an die Frist eines Akt-Warts (warteMaxS), bis die Stufen des Bilds
    // stehen — Boden (Äcker, Wege), Bauten, Wald, Werke; bis hier schnitt er nach stehtS 5,2 s mit „offen wald“ und das Feld schoss
    // ohne Galeriewald (abstieg17 kniend). Nielsen 1993 (5.5): über 10 s braucht der Wartende den Grund — der Deckel nennt den Halter
    ankunftS: 20,
    augeNahM: 30, // (platz51 Abstieg) ferner als das steht der Spieler im Abstieg nicht vom Auge — er tritt in der Schau hin (SCHAU_NAH_M)
    stehtTaktMs: 250,
});

// DAS DING DER BAHN (läuft als Text in der Seite): `ziel` „tier <art>“ · „leib <name>“ (vorn optional „<Siedlung>:“), `id` die Kennung
// des Tiers aus dem ersten Schritt (dieselbe Identität über alle Wege der Welt, lebewesen.cjs), `nahe` [x, z] der Ort davor — → { id,
// name, weg, lage, gier, nah, pose } mit dem Auge über dem Boden, oder { fehler }
const BAHN_DING = function (LEBEWESEN, lebewesenPose, ziel, id, nahe, bodenM) {
    const m = /^\s*(?:([^:]+):)?\s*(tier|leib)\s+(.+?)\s*$/i.exec(String(ziel));
    if (!m) return { fehler: `die Bahn folgt „tier <art>“ oder „leib <name>“, nicht „${ziel}“` };
    const p = nahe ? { x: nahe[0], z: nahe[1] } : st.playerMesh.position; // eslint-disable-line no-undef
    const L = LEBEWESEN(r, { art: m[2].toLowerCase(), wer: m[3], sied: m[1] && m[1].trim() }, p); // eslint-disable-line no-undef
    const k = id ? L.find((q) => q.id === id) : L[0];
    if (!k) return { fehler: id ? `das Ziel ${id} steht nicht mehr in der Welt (${L.length} andere)` : `kein ${m[2]} „${m[3]}“ in der Welt` };
    const pose = lebewesenPose(k);
    const g = typeof r.getTerrainHeightAt === "function" ? r.getTerrainHeightAt(pose.px, pose.pz) : NaN; // eslint-disable-line no-undef
    if (Number.isFinite(g) && pose.py < g + bodenM) pose.py = +(g + bodenM).toFixed(2);
    // (platz8, B3d) der Fuß des Gehenden als Zeile zur Uhr dieses Bilds (stoff-gang `_gangSatzFussImGrund`, koerper `wegFussGrund`)
    const fuss = k.art === "leib" && typeof r._gangSatzFussImGrund === "function" ? r._gangSatzFussImGrund(k.ding) : null; // eslint-disable-line no-undef
    return { id: k.id || null, name: k.name, weg: k.weg, lage: [+k.x.toFixed(2), +k.z.toFixed(2)], y: Number.isFinite(k.y) ? +k.y.toFixed(2) : null, fuss, gier: Number.isFinite(k.gier) ? +k.gier.toFixed(3) : null, nah: !!k.nah, pose }; // prettier-ignore
};
const bahnText = (ziel, id, nahe) => `(${BAHN_DING})(${LW.LEBEWESEN}, ${LW.lebewesenPose}, ${JSON.stringify(ziel)}, ${JSON.stringify(id)}, ${JSON.stringify(nahe)}, ${WEGE_BAND.bodenM})`; // prettier-ignore

// DER TAKT DER WELT (in der Seite): der Loop läuft, bis die Spiel-Zeit dt Sekunden weiter steht (oder der Deckel der Bilder fällt),
// danach steht er, wie er stand → die gelaufene Spiel-Zeit
async function taktLaufen(dt, n) {
    const R = st.renderer; // eslint-disable-line no-undef
    const lief = typeof R.getAnimationLoop === "function" && !!R.getAnimationLoop();
    const z0 = st.spielZeit; // eslint-disable-line no-undef
    if (!lief) __loop(true); // eslint-disable-line no-undef
    try {
        for (const weiter = __deckel("die Fahrt läuft ihren Takt", n, false); st.spielZeit - z0 < dt && weiter(); ) await new Promise(requestAnimationFrame); // eslint-disable-line no-undef
    } finally {
        if (!lief) __loop(false); // eslint-disable-line no-undef
    }
    return +(st.spielZeit - z0).toFixed(3); // eslint-disable-line no-undef
}

// DER GANG DER FAHRT (platz5, B3d — Sprosse erleben.spieler.praesenz#1): je Schritt drückt die Tür `tasten` echte Tasten (CDP, die
// Eingabe des Geräts, wie der Spieler sie drückt; W und S im Wechsel, der Spieler bleibt, wo er stand) — jede aus der Ruhe, die das
// Spiel selbst misst (`_leibAntwortZahl.still`), gehalten bis das Bild den Leib zeigt (die Probe fällt: `n` oder `ohne` wächst), dann
// los. Gemessen wird NICHT hier: die Ratschen des Spiels rechnen an jedem Bild ohnehin (dirigent-takt `_leibAntwortBild`, koerper-leib
// `_fussNerv`, die Kamera am Boden), die Fahrt liest ihre Differenz. Band: Ivkovic et al. 2015 (CHI: lokale Latenz ab 41 ms mindert
// die Leistung) → bild_leib_antwort_p95_ms ≤ 50; Prášák, Hoyet & O'Sullivan 2011 (Fuß neben dem Grund sichtbar ab 21 mm) → ≤ 3 cm
const GANG = Object.freeze({ tasten: 8, ruheBilder: 3, ruheMax: 120, trefferMax: 60, keys: [["KeyW", "w", 87], ["KeyS", "s", 83]] }); // prettier-ignore
// der Loop der Seite läuft während der Tasten (in der Seite) → lief er vorher
function gangLoop(an) {
    const R = st.renderer; // eslint-disable-line no-undef
    const lief = typeof R.getAnimationLoop === "function" && !!R.getAnimationLoop();
    if (an !== lief) __loop(an); // eslint-disable-line no-undef
    return lief;
}
// warten in der Seite: `ruhe` (der Leib steht `bilder` gezeichnete Bilder still, die Tafel trägt keinen Weg) oder `treffer` (die Probe
// seit `n0`/`o0` fiel) → { ok, k, n, ohne }
async function gangWarte(art, n0, o0, bilder, max) {
    let [k, ruhig, t, dtMax] = [0, 0, performance.now(), 0];
    const t0 = t;
    for (; k < max; k++) {
        const A = r._leibAntwortZahl || {}; // eslint-disable-line no-undef
        ruhig = A.still && !A.geht ? ruhig + 1 : 0;
        if (art === "ruhe" ? ruhig >= bilder : (A.n || 0) > n0 || (A.ohne || 0) > o0) return { ok: true, k, n: A.n || 0, ohne: A.ohne || 0, ms: Math.round(performance.now() - t0), dtMax: Math.round(dtMax), letzt: A.letzt }; // prettier-ignore
        await new Promise(requestAnimationFrame);
        dtMax = Math.max(dtMax, performance.now() - t);
        t = performance.now();
    }
    const A = r._leibAntwortZahl || {}; // eslint-disable-line no-undef
    return { ok: false, k, n: A.n || 0, ohne: A.ohne || 0, ms: Math.round(performance.now() - t0), dtMax: Math.round(dtMax) };
}
// die Ratschen (in der Seite): `vor` null → ihr Stand; sonst das Maß seit `vor` mit koerper `faecherP` (die EINE Lesung der Fächer)
// (A59) DIE GEZEIT IN DER SEITE: die Stufen des Meers je `dh` Stunden über eine M2-Periode ab jetzt (dieselbe Rechnung wie der Träger,
// gelaende-core `gezeitStufe`, Mond, Hafen und Faktor der Welt), der Kalender und die Seh-Stunde des Starts
function gezeitVor(GF) {
    const G = globalThis.__gelaendeCore;
    const [t, mond, hafen, faktor] = [r._gezeitStunde(), r._gezeitMond(), r._gezeitHafen(), r._gezeitFaktor()]; // eslint-disable-line no-undef
    const k = Array.from({ length: Math.ceil(GF.periodeH / GF.dh) }, (_, i) => G.gezeitStufe(t + i * GF.dh, mond, hafen, faktor));
    const K = r._kalender(); // eslint-disable-line no-undef
    return { z0: st.spielZeit, uhr: st.timeOfDay, K: { tagS: K.tagS, tagStunden: K.tagStunden }, k, faktor }; // eslint-disable-line no-undef
}
// die Welt-Uhr vorwärts auf `z` (der EINE Weg, `_weltUhrNimm`) und warten, bis der Takt der Gezeit den Träger auf die Stufe hob
async function gezeitSpringen(z, warteMs) {
    if (z > st.spielZeit) r._weltUhrNimm(z); // eslint-disable-line no-undef
    // der Takt des Pegels, den die Welt an der nächsten Sekunde ihrer Uhr ruft (`_pegelUhr`) — der ruhende Loop ruft ihn nicht (A59: k 37, Soll -38 nach 4 s)
    r._pegelTakt(); // eslint-disable-line no-undef
    const t0 = performance.now();
    for (;;) {
        const [g, soll] = [r._gezeitTraeger, r._gezeitStand()]; // eslint-disable-line no-undef
        if (g && g.k === soll.k) return { k: g.k, eta: +globalThis.__gelaendeCore.gezeitHubStufe(g.k).toFixed(2), z: +st.spielZeit.toFixed(1), ms: Math.round(performance.now() - t0) }; // eslint-disable-line no-undef
        if (performance.now() - t0 > warteMs) return { fehler: `der Takt der Gezeit hob den Träger nicht in ${warteMs} ms (k ${g ? g.k : "–"}, Soll ${soll.k})` };
        await new Promise((res) => setTimeout(res, 100));
    }
}
// (A239 S10) die Lage der Höhe: der Grund unter dem Ziel (`__augeBoden`, ausgabe-aufnahme) und was die Welt des Orts dort zeichnet —
// die Box der Kacheln (`st.voxelChunks`, je Kachel `_voxelChunkConfig(0).span`) und die innere Schale des fernen Rings (`FERN_RING`,
// r 800 m, Raster 6 m) um den Spieler; die Schalen 3 000 und 8 000 m (Raster 24 und 64 m) sind Horizont: an :4496 (18.12.) zeigt
// 1 673 m Äcker, Fluss, Dorf nur im Kern, rundum braunen Dunst, und 9 000 m eine leere Scheibe — beides ist die Kante
function hoeheLage(auf) {
    const B = window.__augeBoden(auf[0], auf[1], auf[2]); // eslint-disable-line no-undef
    const S = st, span = r._voxelChunkConfig(0).span, p = S.playerMesh.position; // eslint-disable-line no-undef
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    for (const [k, e] of S.voxelChunks || []) {
        if (!e || e.empty || !e.mesh) continue;
        const [cx, cz] = k.split(",").map(Number);
        (x0 = Math.min(x0, cx)), (x1 = Math.max(x1, cx)), (z0 = Math.min(z0, cz)), (z1 = Math.max(z1, cz));
    }
    const nah = Number.isFinite(x0) ? { x0: x0 * span, x1: (x1 + 1) * span, z0: z0 * span, z1: (z1 + 1) * span } : null;
    const FR = window.AnazhRealm && window.AnazhRealm.FERN_RING; // eslint-disable-line no-undef
    const scheibe = S.fernRing && FR && FR.schalen.length ? { x: p.x, z: p.z, r: FR.schalen[0].aussen } : null;
    return { grund: B && Number.isFinite(B.boden) ? B.boden : null, nah, scheibe };
}
// (A241) DIE ZEIT IN DER SEITE: der Tag der Welt jetzt, der Kalender (Raffung des Jahrs) und das Auge des Starts
function zeitVor() {
    const K = r._kalender(); // eslint-disable-line no-undef
    return { tag0: r._weltTag(), K: { tagStunden: K.tagStunden, normS: K.normS, jahrK: K.jahrK }, fov: st.camera.fov, stunde: st.timeOfDay * 24, phase0: r._saisonPhaseZu(st.spielZeit) }; // eslint-disable-line no-undef
}
// die EINE Tür der betrachteten Zeit (A174, koerper-bewegung `_fahrtLos`): die Film-Uhr der Fahrt auf die Rast des Schritts, dann warten,
// bis ihr Takt den Tag der Welt dort stehen hat — die Welt-Uhr selbst setzt niemand, das Jetzt läuft weiter (`_fahrtHalt` führt zurück)
async function zeitStellen(F, s, tag, Z) {
    if (F) r._fahrtLos(F.fahrt, false, F.stunde); // eslint-disable-line no-undef
    const t0 = performance.now();
    for (;;) {
        const f = r._fahrt; // eslint-disable-line no-undef
        if (!f) return { fehler: "die Fahrt der Zeit ist fort (ein anderer hielt sie)" };
        if (f.t0 !== null) f.t0 = performance.now() / 1000 - s;
        if (f.t0 !== null && Math.abs(r._weltTag() - tag) < Z.epsTag) return { tag: +r._weltTag().toFixed(6), ms: Math.round(performance.now() - t0), phase: r._saisonPhaseZu(st.spielZeit) }; // eslint-disable-line no-undef
        if (performance.now() - t0 > Z.warteMs) return { fehler: `der Takt der Fahrt stellte den Tag ${tag.toFixed(4)} nicht in ${Z.warteMs} ms (steht ${r._weltTag().toFixed(4)})` }; // eslint-disable-line no-undef
        // der ruhende Loop (dirigent-takt `_loopRuht`, die Werkbank zwischen ihren Befehlen) bringt keinen Takt: wer dann wartet, tickt selbst
        if (r._loopRuht && r._loopRuht()) r._gameLoopTick(performance.now()); // eslint-disable-line no-undef
        await new Promise((res) => setTimeout(res, 30));
    }
}
async function zeitHalt(warteMs) {
    r._fahrtHalt(); // eslint-disable-line no-undef
    const t0 = performance.now();
    for (; r._fahrt && performance.now() - t0 < warteMs; ) { // eslint-disable-line no-undef
        if (r._loopRuht && r._loopRuht()) r._gameLoopTick(performance.now()); // eslint-disable-line no-undef
        await new Promise((res) => setTimeout(res, 30));
    }
    return { zurueck: !r._fahrt, tag: +r._weltTag().toFixed(6) }; // eslint-disable-line no-undef
}
function gangRatschen(vor) {
    const KL = (typeof AnazhRealm !== "undefined" ? AnazhRealm : r.constructor)._leibTakt(); // eslint-disable-line no-undef
    const [A, N, p] = [r._leibAntwortZahl || {}, r._leibAmBodenZahl || {}, st.playerMesh.position]; // eslint-disable-line no-undef
    const L = (x) => (Array.isArray(x) ? x.slice() : []);
    // die Glieder der Antwort (platz8): in Bildern (`A.inBildern`), je Buch die ms (`A.glied`); die Bewohner: ihr Fuß am Boden
    // (`_leibAmBodenZahl.bewohner`) und ihr Gleiten (`_fussGleitenZahl.bewohner`) — dieselben Ratschen, ihr eigenes Fach
    const [NB, GB] = [N.bewohner || {}, ((r._fussGleitenZahl || {}).bewohner) || {}]; // eslint-disable-line no-undef
    const j = { hist: L(A.hist), warten: L(A.warten), zeichnen: L(A.zeichnen), inBildern: L(A.inBildern), glied: { ...(A.glied || {}) }, gliedTop: { ...(A.gliedTop || {}) }, erst: (A.bilder || [])[1] || 0, n: A.n || 0, ohne: A.ohne || 0, fuss: L(N.hist), fussN: N.fuss || 0, fussBruch: N.fussBruch || 0, kamera: N.kamera || 0, kameraBruch: N.kameraBruch || 0, bewFuss: L(NB.hist), bewFussN: NB.fuss || 0, bewSchritte: GB.schritte || 0, bewGleiten: GB.gleiten || 0, bewGleitenMaxM: GB.maxM || 0, lage: [p.x, p.y, p.z] }; // prettier-ignore
    if (!vor) return j;
    const d = (k) => j[k].map((v, i) => v - (vor[k][i] || 0));
    const q = (H, b) => {
        const v = KL.faecherP(H, b, 0.95);
        return Number.isFinite(v) ? v : v === Infinity ? "über dem letzten Fach" : null;
    };
    const n = j.n - vor.n;
    const fb = KL.LEIB_ANTWORT_BILD.fachMs;
    const dO = (k) => Object.fromEntries(Object.keys(j[k]).map((b) => [b, j[k][b] - (vor[k][b] || 0)]));
    const glieder = KL.leibAntwortGlieder(dO("glied"), dO("gliedTop"), n, 3).map((g) => `${g.buch} ${g.ms} ms/${g.top}×`).join(", "); // prettier-ignore
    return { bild_leib_antwort_p95_ms: q(d("hist"), fb), antwort_bilder_p95: q(d("inBildern"), KL.LEIB_ANTWORT_BILD.bildFach), glieder, bewohner_fuss_p95_cm: q(d("bewFuss"), 0.5), bewohner_fuss_n: j.bewFussN - vor.bewFussN, bewohner_schritte: j.bewSchritte - vor.bewSchritte, bewohner_gleiten: j.bewGleiten - vor.bewGleiten, bewohner_gleiten_max_cm: +(100 * j.bewGleitenMaxM).toFixed(1), n, ohne: j.ohne - vor.ohne, im_ersten_bild: n ? +((j.erst - vor.erst) / n).toFixed(2) : null, warten_p95_ms: q(d("warten"), fb), zeichnen_p95_ms: q(d("zeichnen"), fb), fuss_p95_cm: q(d("fuss"), 0.5), fuss_n: j.fussN - vor.fussN, fuss_bruch: j.fussBruch - vor.fussBruch, bilder_kamera_im_fels: j.kameraBruch - vor.kameraBruch, kamera_bilder: j.kamera - vor.kamera, weg_m: +Math.hypot(j.lage[0] - vor.lage[0], j.lage[2] - vor.lage[2]).toFixed(2) }; // prettier-ignore
}
// die Tasten eines Schritts: der Loop läuft, jede Taste aus der Ruhe bis zur Probe → { gedrueckt, treffer, ohne, unruhe }
async function gangTasten(T, g, k) {
    const z = { gedrueckt: 0, treffer: 0, ohne: 0, unruhe: 0, je: [] }; // je Taste „Antwort ms / Bilder bis zu ihr / längster Bild-Abstand ms / Bild in der Ruhe davor ms“
    const lief = await T.page.evaluate(gangLoop, true);
    try {
        for (let i = 0; i < k && !T.abgebrochen(); i++) {
            const R = await T.page.evaluate(gangWarte, "ruhe", 0, 0, GANG.ruheBilder, GANG.ruheMax);
            if (!R.ok) {
                z.unruhe++;
                continue;
            }
            const [code, key, vk] = GANG.keys[g.tasten++ % GANG.keys.length];
            await g.cdp.send("Input.dispatchKeyEvent", { type: "keyDown", code, key, windowsVirtualKeyCode: vk });
            try {
                const W = await T.page.evaluate(gangWarte, "treffer", R.n, R.ohne, 0, GANG.trefferMax);
                z.gedrueckt++;
                z.je.push(`${Math.round(W.letzt) || "—"}/${W.k}/${W.dtMax}/${Math.round(R.ms / Math.max(1, R.k))}`);
                if (W.n > R.n) z.treffer++;
                else z.ohne++;
            } finally {
                await g.cdp.send("Input.dispatchKeyEvent", { type: "keyUp", code, key, windowsVirtualKeyCode: vk });
            }
        }
    } finally {
        if (!lief) await T.page.evaluate(gangLoop, false);
    }
    for (const q of ["treffer", "ohne", "unruhe"]) g[q] += z[q];
    g.je = (g.je || []).concat(z.je);
    return z;
}
// die Zeile des Gangs (der Rufer druckt das Maß der Fahrt; die Wörter der Sprosse beim Namen)
const gangZeile = (g) => {
    const M = g.mass || {};
    return `GANG ${g.tasten} Tasten (W/S): ${g.treffer} Proben · ${g.ohne} ohne Antwort · ${g.unruhe} ohne Ruhe · bild_leib_antwort_p95_ms ${M.bild_leib_antwort_p95_ms ?? "—"} (n ${M.n ?? 0}, Soll ≤ 50; in Bildern p95 ${typeof M.antwort_bilder_p95 === "number" ? M.antwort_bilder_p95.toFixed(1) : M.antwort_bilder_p95 ?? "—"}, Soll ≤ 3 nach West 2008; Glieder ${M.glieder || "—"}; im ersten Bild ${M.im_ersten_bild ?? "—"}, Warten p95 ${M.warten_p95_ms ?? "—"} ms, Zeichnen p95 ${M.zeichnen_p95_ms ?? "—"} ms) · fuss_p95_cm ${M.fuss_p95_cm ?? "—"} (${M.fuss_n ?? 0} Füße, ${M.fuss_bruch ?? 0} über 3 cm) · Bewohner: Fuß p95 ${M.bewohner_fuss_p95_cm ?? "—"} cm (${M.bewohner_fuss_n ?? 0} Füße), Gleiten ${M.bewohner_gleiten ?? "—"} von ${M.bewohner_schritte ?? 0} Schritten (max ${M.bewohner_gleiten_max_cm ?? "—"} cm) · bilder_kamera_im_fels ${M.bilder_kamera_im_fels ?? "—"} von ${M.kamera_bilder ?? 0} · Netto-Weg ${M.weg_m ?? "—"} m · je Taste Antwort ms/Bilder/längster Abstand ms/Bild in der Ruhe davor ms ${(g.je || []).join(" ")}`; // prettier-ignore
};
// das Auge im Abstand `x` vor dem Ding, über dem Boden (am Hang lag die Linie zum Ding unter dem Grund) → die Pose des Bilds
async function augeAuf(T, von, ding, x) {
    const ort = F.ortImAbstand(von, ding, x);
    const gy = await T.page.evaluate((px, pz) => (typeof window.anazhRealm.getTerrainHeightAt === "function" ? window.anazhRealm.getTerrainHeightAt(px, pz) : NaN), ort[0], ort[2]); // prettier-ignore
    if (Number.isFinite(gy) && ort[1] < gy + WEGE_BAND.bodenM) ort[1] = +(gy + WEGE_BAND.bodenM).toFixed(2);
    return { px: ort[0], py: ort[1], pz: ort[2], lx: ding[0], ly: ding[1], lz: ding[2] };
}

const zahl3 = (v, k) => {
    const x = Array.isArray(v) ? v.map(Number) : String(v || "").split(",").map(Number);
    if (x.length !== 3 || !x.every(Number.isFinite)) throw new Error(`${k} erwartet x,y,z, nicht „${v}“`);
    return x;
};
// trägt die Welt am Ort einen Chunk? (in der Seite; wie die Pforte des Bilds in der Tür)
// der Spieler steht ferner als der Kreis der nahen Leiber vom Ort (die Leute dort stehen dann nur als Funktion, nicht im Bild)
// prettier-ignore
const spielerFern = (T, x, z) => T.page.evaluate((x, z, r) => { const p = st.playerMesh.position; return Math.hypot(p.x - x, p.z - z) > r; }, x, z, WEGE_BAND.bahnNahM); // eslint-disable-line no-undef

// DIE GLIEDER DER REISE MIT IHREN SEKUNDEN (A162, platz3; rein): Ort gesetzt · erstes Bild gezeigt · warten · steht · zurück · warten,
// je Glied seine Dauer, die Sekunde seit dem Start der Schau, an der es endete, und was es hielt — die Summe ist der Akt, ein Rest
// über 0,5 s steht als „ungenannt“. Bis hier fehlte das erste Bild in den Gliedern (der Vorhang bis zu seinem Deckel 10 s): an :4496
// 16.12. hieß eine Reise „hin · warten · reise-steht … = 14,9 s“ in einem Akt von 18,4 s, und keiner las, ob der Vorhang, das
// Warten oder das Gestandene die Sekunden trug. Band: Cerny (Wired 2019) — Schnellreise 0,8 s; das Soll des ersten Bilds ≤ 3 s
// Die Tür trägt ihre zwei Glieder um die Schau (`tuer`): `innenS` die Wand-Uhr des Rufs der Schau (ihr Rahmen = innenS − schauS) und
// `bilderS` das Lesen beider Bilder samt Streifen — ihre Summe mit der Schau ist die Reise, die Rest-Zeile nennt, was keinen Namen trägt
// (OMEN 16.12., -27.1 91.78: Akt 14,5 s, die Glieder der Schau 12,6 s — 1,9 s ohne Namen)
function reiseGlieder(o, tuer = {}) {
    const [H, E, S, Z] = [o.hin || {}, o.erst || {}, o.innen || {}, o.zurueck || {}];
    const g = [];
    let t = 0;
    const glied = (name, s, wie) => {
        if (!Number.isFinite(s)) return;
        t += s;
        g.push(`${name} ${s.toFixed(1)} s (bei ${t.toFixed(1)})${wie ? ` — ${wie}` : ""}`);
    };
    const lang = Object.entries((H.ankunft && H.ankunft.halter) || {}).sort((a, b) => (b[1].s || 0) - (a[1].s || 0))[0];
    const so = S.offen && typeof S.offen === "object" ? S.offen : {};
    glied("Heim gehalten", o.vorS);
    glied("Ort gesetzt", H.umstellenS);
    glied("erstes Bild", E.erstS, Number.isFinite(E.gezeigtS) ? `gezeigt nach ${E.gezeigtS} s, Vorhang ${E.vorhang || "?"}` : E.vorhang || "");
    glied("warten", H.wartS, lang ? `zuletzt ${lang[0]}: ${lang[1].term} bis ${lang[1].s} s` : "");
    glied("steht", o.innenS ?? S.wartS, S.deckel ? `am Deckel, offen ${so.grund || Object.keys(so).join(", ")}${S.zeugen && S.zeugen.length ? ` (${S.zeugen.join(" · ")})` : ""}` : S.fehler ? `ROT ${S.fehler}` : "nichts offen"); // prettier-ignore
    glied("zurück", Z.umstellenS);
    glied("warten", Z.wartS);
    glied("Heim gelassen", o.lassenS);
    const rest = Number.isFinite(o.schauS) ? +(o.schauS - t).toFixed(1) : null;
    if (!g.length) return o.glieder || null;
    const rahmen = Number.isFinite(tuer.innenS) && Number.isFinite(o.schauS) ? +(tuer.innenS - o.schauS).toFixed(1) : null;
    const um = [rahmen != null ? `Rahmen der Tür ${rahmen} s` : "", Number.isFinite(tuer.bilderS) ? `Bilder ${tuer.bilderS} s` : ""].filter(Boolean); // prettier-ignore
    return `${g.join(" · ")}${rest != null ? ` = ${o.schauS} s${rest > 0.5 ? ` (ungenannt ${rest} s)` : ""}` : ""}${um.length ? ` · ${um.join(" · ")}` : ""}`; // prettier-ignore
}

// ── /reise ── → { reise: { ort, erst: { datei, offen, s }, steht: { datei, offen, wartS }, halter, glieder, schauS, fehler } }
async function reise(T, b) {
    const [x, z] = [Number(b.x), Number(b.z)];
    if (!Number.isFinite(x) || !Number.isFinite(z)) return { fehler: "reise: der Ort fehlt oder ist keine Zahl (x, z) — die Welt bleibt unberührt" };
    const warteS = Math.min(WEGE_BAND.warteMaxS, Number(b.warteS) || WEGE_BAND.warteS);
    const datei = (wie) => T.ablage(`reise-${T.port}-${wie}.png`);
    // DAS AUGE DER REISE BLICKT AUF IHR ZIEL (A60, Fund 3f3dba9ac4): `--blick lx,ly,lz` reist als Blickpunkt an die Schau, die Gier und
    // Nick nach der Ankunft vor dem ersten Bild auf ihn stellt — bis hier nahmen beide Bilder den Blick, den der Spieler daheim trug
    const blick = b.blick != null ? zahl3(b.blick, "reise --blick") : null;
    const tA = Date.now();
    const o = await T.innen("/schau", { x, z, warteS, was: "reise", ...(blick && { blick }), erst: { weg: "/reise-erst", last: { datei: datei("erst") } }, innen: { weg: "/reise-steht", last: { datei: datei("steht"), warteS: WEGE_BAND.stehtS } } }); // prettier-ignore
    // eine Stufe trägt eine Zahl, einen Satz oder ein Feld (`terme`: je Term sein Rest) — das Feld reist als Satz seiner offenen Werte,
    // nie als „[object Object]“ beim Rufer (4496 8.12.)
    const satz = (v) => (v && typeof v === "object" ? Object.entries(v).filter((e) => e[1]).map(([k, w]) => `${k} ${w && typeof w === "object" ? Object.values(w).filter(Boolean).join(" · ") : w}`).join(", ") : v); // prettier-ignore
    const offen = (a) => (a && typeof a === "object" && !a.fehler ? Object.fromEntries(Object.entries(a).map(([k, v]) => [k, satz(v)])) : {});
    const E = o.erst || {};
    const S = o.innen || {};
    const halter = Object.entries((o.hin && o.hin.ankunft && o.hin.ankunft.halter) || {}).map(([k, h]) => `${k}: ${h.term} bis ${h.s} s (max ${h.max}) — ${h.halter}`); // prettier-ignore
    const [innenS, tB] = [+((Date.now() - tA) / 1000).toFixed(1), Date.now()];
    const [pE, pS] = [pngAn(T, E.datei), pngAn(T, S.datei)];
    const dBild = pE && pS ? F.bildDelta(F.daumen(pE.u8, pE.W, pE.H), F.daumen(pS.u8, pS.W, pS.H)) : null;
    const sprung = dBild != null && dBild >= F.FAHRT.bodenBild;
    const tuer = tuerName(T);
    const streifen = streifenAb(T, `reise-${T.port}-streifen.png`, [pE, pS], new Set(sprung ? [0] : []));
    const glieder = reiseGlieder(o, { innenS, bilderS: +((Date.now() - tB) / 1000).toFixed(1) });
    T.log(`reise ${x} ${z}: erst ${E.datei ? "ja" : "—"} · gestanden ${S.datei ? "ja" : "—"} · ΔBild ${dBild ?? "—"} an ${tuer} · ${glieder || ""}`);
    return {
        datei: streifen,
        tuer,
        reise: {
            dBild,
            sprung,
            tuer,
            ort: [x, z],
            heim: o.heim || null,
            // das erste GEZEIGTE Bild (`/reise-erst`, ankunft2): `s` die Sekunde vom Sprung bis zu ihm aus der Uhr der Ankunft (`gezeigt`),
            // ohne Vorhang die Dauer des Schusses; `offen` das, was der Schirm in ihm offen trug — gelesen im Augenblick des Schusses
            erst: { datei: E.datei || null, offen: offen(E.offenGezeigt || E.offen), s: E.gezeigtS ?? E.erstS ?? null, vorhang: E.vorhang || null, fehler: E.fehler || null }, // prettier-ignore
            // das gestandene Bild mit DEMSELBEN Leser wie das erste (`_ankunftOffen`; 4496 8.12.: das erste nannte „wald 14, grund 14“, das
            // gestandene las das Warten der Schau — nur Boden und Bauten — und hieß „nichts offen“ nach 0 s); die Zeit ist beider Warten
            steht: { datei: S.datei || null, offen: offen(S.offen), wartS: +(((o.hin && o.hin.wartS) || 0) + (S.wartS || 0)).toFixed(1), deckel: !!S.deckel, fehler: S.fehler || null }, // prettier-ignore
            halter,
            glieder,
            schauS: o.schauS ?? null,
            fehler: o.fehler || null,
            zurueckRot: o.zurueckRot || null,
        },
    };
}

// ── /reise-steht ── (das Innen-Glied der Reise, im Akt der Schau): wartet, bis die Ankunft nichts mehr offen hat — derselbe Leser wie das
// erste Bild (`_ankunftOffen`), höchstens `warteS` —, und nimmt dann den Schirm ohne HUD → { datei, offen, wartS, deckel }. Ein Feld
// (`terme`: je Term sein Rest) ist offen, solange einer seiner Werte es ist (4496 8.12.: das leere Feld hielt das Bild bis an den Deckel)
const ANKUNFT_OFFEN = () => Object.fromEntries(Object.entries((typeof r._ankunftOffen === "function" && r._ankunftOffen()) || {}).filter((e) => e[1] && (typeof e[1] !== "object" || Object.values(e[1]).some((v) => v && (typeof v !== "object" || Object.values(v).some(Boolean)))))); // eslint-disable-line no-undef
// DIE ANKUNFT AM AUGE (platz51, Koordinator 18.12. 12:34): die Stufen, die ein Bild trägt — Boden (mit den Äckern der Wege-Karte, Term
// `wege`), Bauten, Wald, Werke (`nach.werke`, nicht aufzählbar) — je Stufe die offene Zahl; Leute, `sonst` und die Summen-Felder
// `grund`/`terme` halten das Auge nicht (abstieg17: „offen wald, grund, terme“ las sich als drei Stufen); je offener Stufe ihr Halter
// beim Namen (der Term mit der größten Zahl, ANKUNFT_TERME ordnet ihn der Stufe zu): „wald 196 (pflanzung.plan …)“
const ANKUNFT_AM_AUGE = () => { const A = (typeof r._ankunftOffen === "function" && r._ankunftOffen()) || {}, T = (typeof AnazhRealm !== "undefined" && AnazhRealm.ANKUNFT_TERME) || {}, H = {}; for (const [k, t] of Object.entries(Object.assign({}, A.terme, A.nach && A.nach.terme))) { const st = T[k]; if (st && t && t.n > 0 && !(H[st] && H[st].n >= t.n)) H[st] = { n: t.n, halter: String(t.halter || k).slice(0, 100) }; } return Object.fromEntries(Object.entries({ boden: A.boden | 0, bauten: A.bauten | 0, wald: A.wald | 0, werke: (A.nach && A.nach.werke) | 0 }).filter((e) => e[1] > 0).map(([k, n]) => [k, H[k] ? `${n} (${H[k].halter})` : n])); }; // eslint-disable-line no-undef
// das Warten, bis die Ankunft nichts mehr offen hat (höchstens `warteS`; `leser` der Zähler, sonst jedes offene Feld) → { offen, wartS,
// deckel, zeugen } — die Reise und der Ort des Griffs
async function stehtAm(T, warteS, leser = ANKUNFT_OFFEN) {
    const t0 = Date.now();
    const bisMs = 1000 * Math.min(WEGE_BAND.warteMaxS, Number(warteS) || WEGE_BAND.stehtS);
    let offen = {};
    for (;;) {
        offen = (await T.page.evaluate(leser).catch((e) => ({ fehler: String(e.message).split("\n")[0] }))) || {};
        if (offen.fehler || !Object.keys(offen).length || Date.now() - t0 >= bisMs || T.abgebrochen()) break;
        await new Promise((ja) => require("timers").setTimeout(ja, WEGE_BAND.stehtTaktMs));
    }
    const wartS = +((Date.now() - t0) / 1000).toFixed(1);
    const deckel = !offen.fehler && Object.keys(offen).length > 0;
    // am Deckel der Zeuge je offenem Term (`_ankunftOffen` → `still`: das erste Ding, das ihn hält — für „zeichnung“ das Programm)
    const zeugen = deckel ? (await T.page.evaluate(ANKUNFT_ZEUGEN).catch(() => null)) || [] : [];
    return { offen, wartS, deckel, zeugen };
}
async function reiseSteht(T, b) {
    const St = await stehtAm(T, b.warteS);
    const s = await T.innen("/schirm", { datei: b.datei, ohneHud: true });
    return Object.assign({}, s, St);
}

// ── /fahrt-ort ── (Koordinator 17.12. 23:22: „der Griff schießt die neun Felder von einem Auge, das 11,9 km vom Spieler steht, wo Wald,
// Ring, Wasser-Netz und Stufen nicht geladen sind; der SPIELER reist an den Ort, bevor ein Feld geschossen wird“): steht der Spieler
// ferner als der Ring der Chunks um ihn (`SPIELER_RING`) von x z, trägt EINE Schau ihn hin; dort wartet der Weg, bis die Ankunft
// nichts mehr offen hat (`stehtAm`), und ruft dann den Schuss (`/bild` oder `/fahrt`) mit dem Spieler am Ort. Bis hier reiste die
// Fahrt nur, wenn am Ziel KEIN Chunk stand, und das Welt-Bild nur, wenn am Auge keiner stand — ein Chunk eines früheren Besuchs
// genügte, und das Bild stand im Fernen ohne Wald, Wasser und Stufen → { …der Schuss, amOrt: { spielerM, ringM, augeM, wartS, offen, gereist } }
// prettier-ignore
const SPIELER_RING = (x, z, ax, az) => { const p = st.playerMesh.position, c = r._voxelChunkConfig(0); return { m: Math.round(Math.hypot(p.x - x, p.z - z)), augeM: Number.isFinite(ax) ? Math.round(Math.hypot(p.x - ax, p.z - az)) : null, ringM: Math.round(Math.max(1, c.ringRadius) * c.span) }; }; // eslint-disable-line no-undef
const spielerRing = (T, x, z, auge) => T.page.evaluate(SPIELER_RING, x, z, auge && Number.isFinite(auge[0]) ? auge[0] : null, auge && Number.isFinite(auge[2]) ? auge[2] : null); // prettier-ignore
const augeImRing = (r) => r.augeM <= r.ringM; // das Auge steht in der Welt, die um den Spieler geladen ist
const ORT_SCHUESSE = ["/bild", "/fahrt", "/vorkommen"];
// ── /vorkommen ── (platz51, Koordinator 18.12. 17:20: „das Auge der EINSTELLUNG steht 3,4 cm über dem Boden des ORTS, aber vor KEINEM
// Vorkommen … die Pose muss an EINEM gegossenen Polster hängen, Anker = sein Fuss“): die Zellen des Belags um x z in der Folge ihres
// Abstands (`_belagSpirale`), je Zelle DIESELBE Funktion, mit der die Welt gießt (`_entwurfBelagZelle`: Fuß, Drehung, Maß, Gewicht) —
// kein Zwilling. Gewählt wird die NÄCHSTE tragende Zelle ≤ weitM, deren Drehung in der Weite `tol` um die Drehung `phi` des Blicks zur
// Sonne liegt (einstellungDrehWeite: dort hält die Sonne 14° UND die EINSTELLUNG blickt im Rahmen DIESES Werks); trägt keine, die mit
// der nächsten Drehung, bei Gleichstand die nähere (der Rest der Sonne steht dann ROT in der Zeile). Am gewählten Werk das Auge der
// Seite an SEINEM p (samen-core entwurfAugeAmP, Koordinator
// 18.12. 18:44: die Pose der Seite gilt für IHR p, das Werk der Welt ist grösser) — null, wo die Seite kein einstellung(p) trägt
// Eine Zelle, deren Scheitel (Fuß + H) unter dem Spiegel liegt (`_nassAt`, derselbe Leser wie die Kamera unter Wasser), trägt kein
// Auge (Koordinator 18.12. 20:54: der Fuß stand 0,28 m unter dem Spiegel eines Laufs, das kniende Auge im Wasser warf die Welt).
// → { fuss: {x,y,z}, dreh, einstellung, einstellungMs, abGrad, ab, H, R, gw, zellen, traeger, luecke, leer, nass, ms } | { fehlt }
// prettier-ignore
const VORKOMMEN = (g, x, z, phi, weitM, fristMs, tol) => { const R = r._entwurfFlaeche && r._entwurfFlaeche.get(g); if (!R) return { fehlt: `der Rufer der Fläche trägt ${g} nicht` }; if (typeof R.wo !== "function" || !(R.breite > 0)) return { fehlt: `das Werk ${g} trägt keinen Leser seines Orts (wo) oder keine Breite` }; if (typeof r._nassAt !== "function") return { fehlt: "die Welt trägt keinen Leser des Wassers (_nassAt)" }; const b = 2 * R.breite, S = AnazhRealm._belagSpirale(Math.ceil(weitM / b)), i0 = Math.round(x / b), j0 = Math.round(z / b), GK = globalThis.__gelaendeCore, t0 = performance.now(), wrap = (a) => ((((a + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) - Math.PI, r3 = (v) => Math.round(v * 1000) / 1000; let q = 0, luecke = 0, leer = 0, nass = 0, traeger = 0, best = null; for (; q < S.length / 2 && performance.now() - t0 < fristMs; q++) { const Z = r._entwurfBelagZelle(R, R.wo, GK, i0 + S[2 * q], j0 + S[2 * q + 1]); if (Z === undefined) { luecke++; continue; } if (!Z) { leer++; continue; } const ab = Math.hypot(Z.x - x, Z.z - z); if (ab > weitM) continue; if (r._nassAt(Z.x, Z.z, 0, Z.y + Z.H)) { nass++; continue; } traeger++; const d = Math.abs(wrap(Z.dreh - phi)); if (d <= tol) { best = { Z, ab, d }; break; } if (!best || d < best.d - 1e-6 || (d <= best.d + 1e-6 && ab < best.ab)) best = { Z, ab, d }; } const ms = Math.round(performance.now() - t0); if (!best) return { fehlt: `keine tragende Zelle von ${g} in ${weitM} m um ${Math.round(x)} ${Math.round(z)} (${q} Zellen, ${luecke} ohne gezeichneten Boden, ${leer} ohne Gewicht, ${nass} unter dem Spiegel, ${ms} ms)` }; const Z = best.Z, tE = performance.now(), E = globalThis.__samenCore.entwurfAugeAmP(R.K, (R.W.bindung || R.K.bindung)(Z.w)); return { fuss: { x: r3(Z.x), y: r3(Z.y), z: r3(Z.z) }, dreh: Z.dreh, einstellung: E, einstellungMs: Math.round(performance.now() - tE), abGrad: Math.round((best.d * 1800) / Math.PI) / 10, ab: Math.round(best.ab * 10) / 10, H: r3(Z.H), R: r3(Z.R), gw: r3(Z.gw), zellen: q, traeger, luecke, leer, nass, ms }; }; // eslint-disable-line no-undef
async function vorkommen(T, b) {
    const [x, z, phi] = [Number(b.x), Number(b.z), Number(b.phi) || 0];
    if (!b.g || !Number.isFinite(x) || !Number.isFinite(z)) return { fehler: "vorkommen: g, x, z fehlen — die Welt bleibt unberührt" };
    const V = await T.page.evaluate(VORKOMMEN, String(b.g), x, z, phi, Math.min(60, Number(b.weitM) || 30), Math.min(4000, Number(b.fristMs) || 2000), Math.max(0.002, ((Number(b.tolGrad) || 0) * Math.PI) / 180)); // prettier-ignore
    return { vorkommen: V || { fehlt: "die Seite gab nichts zurück" } };
}
async function fahrtOrt(T, b) {
    const [x, z] = [Number(b.x), Number(b.z)];
    if (!Number.isFinite(x) || !Number.isFinite(z)) return { fehler: "fahrt-ort: der Ort fehlt oder ist keine Zahl (x, z) — die Welt bleibt unberührt" };
    if (!ORT_SCHUESSE.includes(b.weg)) return { fehler: `fahrt-ort: der Schuss am Ort ist ${ORT_SCHUESSE.join(" oder ")}, nicht „${b.weg}“` };
    const last = Object.assign({}, b.last, b.weg === "/fahrt" ? { amOrt: true } : {});
    const v3 = (v) => ((a) => (a.length === 3 && a.every(Number.isFinite) ? a : null))((Array.isArray(v) ? v : v == null ? [] : String(v).split(",")).map(Number)); // prettier-ignore
    const auge = b.weg === "/fahrt" ? v3(last.von) : [last.px, last.py, last.pz].map(Number);
    const vor = (await spielerRing(T, x, z, auge)) || {};
    if (!b.gereist && (b.reisen || !(vor.m <= vor.ringM))) {
        const o = await T.innen("/schau", { x, z, warteS: Math.min(WEGE_BAND.warteMaxS, Number(b.warteS) || WEGE_BAND.warteS), was: `fahrt-ort ${b.weg.slice(1)}`, innen: { weg: "/fahrt-ort", last: { ...b, gereist: true } } }); // prettier-ignore
        const innen = o.innen || {};
        return Object.assign({}, innen, { fehler: innen.fehler || o.fehler || (o.innen ? undefined : "die Schau gab keinen Schuss zurück"), schau: { heim: o.heim || null, glieder: o.glieder || null, schauS: o.schauS ?? null, fehler: o.fehler || null, zurueckRot: o.zurueckRot || null } }); // prettier-ignore
    }
    const St = b.gereist ? await stehtAm(T, WEGE_BAND.ankunftS, ANKUNFT_AM_AUGE) : { offen: {}, wartS: 0, deckel: false, zeugen: [] };
    const S = WEGE[b.weg] ? await WEGE[b.weg](T, last) : await T.innen(b.weg, last);
    return Object.assign({}, S, { amOrt: { spielerM: vor.m ?? null, augeM: vor.augeM ?? null, ringM: vor.ringM ?? null, gereist: !!b.gereist, wartS: St.wartS, offen: St.offen, deckel: St.deckel, zeugen: St.zeugen } }); // prettier-ignore
}
const ANKUNFT_ZEUGEN = () => Object.entries(((typeof r._ankunftOffen === "function" && r._ankunftOffen()) || {}).still || {}).filter((e) => e[1] && e[1].n > 0 && e[1].zeuge).slice(0, 3).map(([k, S]) => `${k} ${S.n}: ${JSON.stringify(S.zeuge).slice(0, 140)}`); // eslint-disable-line no-undef

// ── /reise-erst ── (das erste Glied der Reise, im Akt der Schau gleich nach dem Sprung; ankunft2): das erste GEZEIGTE Bild — steht der
// Vorhang des Sprungs (`_sprungVorhang`, stamm/dirigent-ankunft.js), wartet es, bis er fällt (höchstens sein Deckel + 2 s), dann der
// Schirm ohne HUD; ohne Vorhang sofort. → { datei, gezeigtS (die Sekunde der Uhr der Ankunft, null ohne Vorhang), offenGezeigt (was
// der Schirm im Schuss offen trug, derselbe Leser wie das gestandene Bild), vorhang }. Bis hier schoss die Reise den Schirm gleich nach
// dem Umstellen — das Bild unter einem Vorhang hätte als „erstes Bild“ gegolten, das der Spieler nie sah
const VORHANG_STAND = () => {
    const L = r._ankuenfte || []; // eslint-disable-line no-undef
    const A = L[L.length - 1];
    // `hielt`: die Terme der Stufen des Vorhangs, die im Augenblick seines Falls noch offen waren (`A.terme[k].s` ≥ gezeigt − 0,5 s), mit
    // ihrem Halter — „offen wald 4“ nannte bis hier nur die Stufe, nie den Term (4496 16.12.: gezeigt 10,1 s, wer hielt den Wald?)
    const V = AnazhRealm.ANKUNFT_VORHANG, TT = AnazhRealm.ANKUNFT_TERME || {}; // eslint-disable-line no-undef
    const hielt = A && A.vorhang && V ? Object.entries(A.terme || {}).filter(([k, t]) => V.stufen.includes(TT[k]) && t.s >= A.gezeigt - 0.5).map(([k, t]) => `${k} ${t.max} (${String(t.halter || "").slice(0, 120)})`) : []; // prettier-ignore
    return { steht: !!r._sprungVorhang, deckelS: V ? V.deckelS : 0, gezeigt: A && A.vorhang ? A.gezeigt : null, gezeigtOffen: A && A.vorhang ? A.gezeigtOffen : null, weitM: A && A.vorhang ? A.vorhang.weitM : null, hielt }; // eslint-disable-line no-undef
};
async function reiseErst(T, b) {
    const t0 = Date.now();
    let V = (await T.page.evaluate(VORHANG_STAND).catch((e) => ({ fehler: String(e.message).split("\n")[0] }))) || {};
    while (V.steht && Date.now() - t0 < 1000 * ((V.deckelS || 0) + 2) && !T.abgebrochen()) {
        await new Promise((ja) => require("timers").setTimeout(ja, WEGE_BAND.stehtTaktMs));
        V = (await T.page.evaluate(VORHANG_STAND).catch((e) => ({ fehler: String(e.message).split("\n")[0] }))) || {};
    }
    const offenGezeigt = (await T.page.evaluate(ANKUNFT_OFFEN).catch((e) => ({ fehler: String(e.message).split("\n")[0] }))) || {};
    const s = await T.innen("/schirm", { datei: b.datei, ohneHud: true });
    const vorhang = V.fehler ? `ROT ${V.fehler}` : V.steht ? `stand noch nach ${((Date.now() - t0) / 1000).toFixed(1)} s` : V.gezeigt != null ? `fiel nach ${V.gezeigt} s (Sprung ${V.weitM} m)${V.gezeigtOffen && V.gezeigtOffen.length ? `, offen ${V.gezeigtOffen.join(", ")}` : ""}${V.hielt && V.hielt.length ? `, hielt ${V.hielt.join(" · ")}` : ""}` : "keiner (der Schirm stand am neuen Ort)"; // prettier-ignore
    return Object.assign({}, s, { gezeigtS: V.gezeigt ?? null, offenGezeigt, vorhang });
}

// ── /fahrt ── → { fahrt: { achse, werte, schritte: [{ x, datei, s, ort, ding?, rot? }], bahn?, s, deckelS, nichtGefahren } }
const FAHRT_GLIEDER = Object.freeze(["achse", "schritte", "zeitTage", "zeitStationen", "zeitStunde", "hoeheBraucht", "zeitBraucht", "phaseImSchritt", "abstieg", "ortImAbstand", "augeUeber", "schrittWarten", "schrittBlind", "nahKacheln", "bildFeinheit", "feldTraegt", "fahrtMass", "daumen", "fahrtFrist", "schrittPasst", "schrittBis", "schrittFristRiss", "deckelGrund"]); // prettier-ignore
async function fahrt(T, b) {
    let a;
    try {
        a = F.achse(b.achse);
    } catch (e) {
        return { fehler: e.message };
    }
    if (!["abstand", "hoehe", "zeit", "uhr", "gezeit", "takt", "gang"].includes(a.name)) return { fehler: `fahrt ${a.name}: die Welt fährt abstand (die Kamera auf das Ziel), hoehe (das Auge senkrecht über --auf, Meter im Logarithmus), zeit (die Zeit der Welt mit Einheit s h d a ka: zeit=0h>24h:6, durch die Tür der Fahrt, danach zurück ins Jetzt),uhr (die Seh-Stunde 0–24), gezeit (Stunden nach dem nächsten Hochwasser: die Welt-Uhr springt vorwärts, das Meer folgt), takt mit Ziel (die Bahn eines Dings) und gang (echte Tasten, die Kamera im Abstand auf den Spieler); Regler und Alter fährt das Studio` }; // prettier-ignore
    if (a.name === "gezeit" && !(a.von >= 0 && a.bis > a.von && a.bis <= F.GEZEIT_FAHRT.maxH)) return { fehler: `fahrt gezeit: Stunden nach dem nächsten Hochwasser, aufsteigend von 0 bis ${F.GEZEIT_FAHRT.maxH} — die Welt-Uhr geht nur vorwärts (Flut gegen Ebbe: gezeit=0>6.21:2)` }; // prettier-ignore
    if (a.name === "gang" && !(Math.min(a.von, a.bis) > 0)) return { fehler: "fahrt gang: die Achse ist der Abstand der Kamera zum Spieler in Metern (gang=12>3:3)" };
    if (a.name === "uhr" && !(Math.min(a.von, a.bis) >= 0 && Math.max(a.von, a.bis) <= 24)) return { fehler: "fahrt uhr: die Stunde gilt von 0 bis 24" };
    if (a.name === "takt" && !b.ziel) return { fehler: "fahrt takt: die Welt läuft ihren Takt nur mit einem Ziel, dem die Kamera folgt (--ziel \"tier hirsch\")" }; // prettier-ignore
    if (a.n > F.FAHRT.weltMax) return { fehler: `fahrt ${a.name}: ${a.n} Schritte in der geteilten Welt — höchstens ${F.FAHRT.weltMax}` };
    // (A239, :4496 18.12. „ES FÄHRT NICHT“) der Weg und sein Gesetz tauschen ZUSAMMEN: trägt die Tür ein fahrt.cjs ohne die Glieder, die
    // dieser Weg ruft, warf der erste Schritt nach seinem Bild („F.schrittWarten is not a function“) — 0 von 9 Feldern ohne Grund im Bogen
    const fFehlt = FAHRT_GLIEDER.filter((k) => typeof F[k] !== "function");
    if (fFehlt.length) return { fehler: `fahrt: das fahrt.cjs der Tür trägt ${fFehlt.join(", ")} nicht — tausch scripts/lib/tuer-wege.cjs scripts/lib/fahrt.cjs zusammen (--aus <baum>); die Welt bleibt unberührt` }; // prettier-ignore
    // (platz51, Koordinator 18.12. 11:50 „der Bogen ist ein Abstieg, kein Springen“) `augen: [{ raum, von, auf }]` — EINE Ankunft am Auge des
    // nächsten Raums, dann die Räume im Abstieg (fahrt.cjs abstieg: Satellit → ganz → kniend, das Grobe zuerst, das Auge sinkt) am selben
    // Ort; bis hier rief der Bogen je Raum eine eigene Fahrt, jede reiste hin und heim (Reisen je Bogen 3)
    if (Array.isArray(b.augen) && b.augen.length) {
        let A, ort;
        try {
            ort = b.ort == null ? null : zahl3(b.ort, "ort");
            const roh = b.augen.map((e) => ({ raum: String((e && e.raum) || ""), von: zahl3(e && e.von, "augen von"), auf: zahl3(e && e.auf, "augen auf") }));
            A = F.abstieg(roh.map((e) => e.raum)).map((r) => roh.find((e) => e.raum === r));
        } catch (e) {
            return { fehler: `fahrt augen: ${e.message} — die Welt bleibt unberührt` };
        }
        // die Ankunft ist `ort`, sonst das Auge des ERSTEN Raums im Abstieg. Steht ein Auge jenseits des Rings um den Spieler, trägt
        // EINE Schau (`reisen`) den Spieler und hält sein Heim; in ihr TRITT er an jedes Auge (Koordinator 18.12. 12:13: ganz 3 von 3 rot,
        // „das Auge stand 384 m vom Spieler, außerhalb seines Rings 173 m“ — die Gestalt der Nähe entsteht am Spieler, nie an der Kamera)
        const k = ort || A[0].von;
        if (!b.amOrt) {
            let fern = false;
            for (const e of A) fern = fern || !augeImRing((await spielerRing(T, e.von[0], e.von[2], e.von)) || {});
            return fahrtOrt(T, { x: k[0], z: k[2], weg: "/fahrt", last: { ...b, schauTraegt: fern }, warteS: b.warteS, reisen: fern });
        }
        const je = {};
        for (const e of A) {
            let ring = (await spielerRing(T, e.von[0], e.von[2], e.von)) || {}, tritt = null;
            if (b.schauTraegt && !(ring.augeM <= (T.nahM ?? WEGE_BAND.augeNahM))) {
                const t0 = Date.now(), u = await T.innen("/umstellen", { x: e.von[0], z: e.von[2], schau: true }); // prettier-ignore
                if (u && u.fehler) {
                    je[e.raum] = { fehler: `fahrt augen ${e.raum}: der Spieler trat nicht ans Auge (${u.fehler})` };
                    continue;
                }
                const St = await stehtAm(T, WEGE_BAND.ankunftS, ANKUNFT_AM_AUGE);
                tritt = { m: ring.augeM, s: +((Date.now() - t0) / 1000).toFixed(1), wartS: St.wartS, offen: St.offen, deckel: St.deckel, zeugen: St.zeugen }; // prettier-ignore
                ring = (await spielerRing(T, e.von[0], e.von[2], e.von)) || {};
            }
            const o = await fahrt(T, { ...b, augen: null, amOrt: true, raum: e.raum, von: e.von.join(","), auf: e.auf.join(",") });
            je[e.raum] = Object.assign({}, o, { amOrt: { spielerM: ring.m ?? null, augeM: ring.augeM ?? null, ringM: ring.ringM ?? null, gereist: false, getretenM: tritt ? tritt.m : 0, trittS: tritt ? tritt.s : 0, wartS: tritt ? tritt.wartS : 0, offen: tritt ? tritt.offen : {}, deckel: tritt ? tritt.deckel : false, zeugen: tritt ? tritt.zeugen : [] } }); // prettier-ignore
        }
        return { augen: je, folge: A.map((e) => e.raum) };
    }
    let auf, von;
    try {
        auf = zahl3(b.auf, "--auf");
        von = a.name === "takt" || a.name === "hoehe" ? null : zahl3(b.von, "--von");
    } catch (e) {
        // (Koordinator 18.12.) ohne `--auf` nennt die Tür den Griff, nicht „undefined“: einen „Ort des Spielers“ als Ziel gibt es nicht
        const griff = b.auf == null ? " — `--auf x,y,z` ist der Ort, auf den die Kamera schaut, `--von x,y,z` das Auge (fahrt abstand=300>2:3 --auf 200,60,0 --von 0,62,0; hoehe und takt ohne --von)" : ""; // prettier-ignore
        return { fehler: `fahrt: ${e.message}${griff} — die Welt bleibt unberührt` };
    }
    // DER FERNE ORT: EINE Schau dorthin, die Fahrt läuft in ihr (im Akt gerufen, `amOrt`) — nie eine Schau je Schritt
    // (platz3, B3d) DIE BAHN SUCHT AM ZIEL: ein Ding mit Ziel (`abstand`, `takt`) wird am Ort `--auf` gesucht, nicht am Spieler, und
    // steht der Spieler ferner als der Kreis der Leiber, schaut die Fahrt hin — bis hier fand `fahrt abstand --auf <Hang> --ziel "leib a"`
    // den Gänger im Dorf am Spieler (OMEN 12.12., Ding -2,2 -6,3 statt -1158 -642): 0 von 3 Bildern am Hang, obwohl der Hang geladen stand
    // `gang` geht mit dem Leib des Spielers: er steht am Ort `--auf` oder die Schau trägt ihn hin (am Hang wohnt niemand, alle
    // Siedlungen liegen 1 330 m fern — der Gänger am Hang ist der Spieler)
    const amZiel = (!!b.ziel && (a.name === "abstand" || a.name === "takt")) || a.name === "gang";
    // (platz51, A239 S11, Koordinator 17.12. 23:22) der Ort gilt nah, wenn der SPIELER im Ring der Chunks um den Ort steht — nicht, wenn
    // nur der Chunk am Ort geladen ist: so schoss der Griff die Felder 11 881 m vom Spieler, ohne Wald, Wasser-Netz und Stufen
    // — der Ort ist das AUGE (`--von`; der Vordergrund des Bilds steht um die Kamera), mit Ziel oder ohne Auge das Ziel `--auf`
    // (fahrtOrt misst den Ring, reist wenn nötig und ruft diese Fahrt mit `amOrt` — jede Fahrt trägt so Spieler ↔ Auge in der Antwort)
    if (!b.amOrt) {
        const o = !amZiel && von ? von : auf;
        return fahrtOrt(T, { x: o[0], z: o[2], weg: "/fahrt", last: b, warteS: b.warteS, reisen: amZiel && (await spielerFern(T, auf[0], auf[2])) }); // prettier-ignore
    }
    // (S11) die Werte darf der Rufer nennen (die Zeiten der Felder einer Seite: 0 · 2 · 50 a), sonst die Schritte der Achse
    const werte = Array.isArray(b.werte) && b.werte.length && b.werte.every((x) => Number.isFinite(+x)) ? b.werte.slice(0, F.FAHRT.weltMax).map(Number) : F.schritte(a); // prettier-ignore
    // (A239 S10) die Frist ist eine Funktion der Schritte UND der gemessenen Bildzeit der Welt (fahrt.cjs fahrtFrist, n · (10 s + 80 Bilder ·
    // frameMs)) — fest n · 10 s schnitt bei 160 ms je Bild 2 von 3 Schritten (Koordinator 18.12.)
    const bildMs = await T.page.evaluate(() => (st.perfSense && Number.isFinite(st.perfSense.frameMs) ? st.perfSense.frameMs : null)); // eslint-disable-line no-undef
    // (platz51, Koordinator 18.12. 08:46) und NIE über den Rest des Akts: die Tür reicht ihn (`T.restMs`, Umzug 180 s) — ohne ihn fährt die
    // Fahrt nicht (eine alte Tür lädt die Welt nach 180 s frisch, die Fahrt bei 1 200 ms je Bild brauchte 318 s)
    if (typeof T.restMs !== "function") return { fehler: "fahrt: die Tür reicht den Rest des Akts nicht (T.restMs) — ohne ihn liefe die Fahrt über die Frist des Umzugs und die Welt lüde frisch; `uebergabe` an der Tür, die Welt bleibt unberührt" }; // prettier-ignore
    const restS = T.restMs() / 1000;
    const deckelS = F.fahrtFrist(werte.length, bildMs, restS, Number(b.deckelS) || null);
    const deckelWarum = F.deckelGrund(F.fahrtFrist(werte.length, bildMs, null, Number(b.deckelS) || null), deckelS, restS);
    const t0 = Date.now();
    const schritte = [];
    const masken = new Map(); // je Schritt die Kacheln des Bilds im Fußabdruck der Voxel und des Rings (fahrt.cjs nahKacheln) — nicht im Bericht
    // (platz8, B3d) `abstand` mit Ziel: die Kamera steht je Schritt im Abstand vor dem Ding, wo es JETZT ist (der Gehende läuft davon)
    const bahn = a.name === "takt" || (a.name === "abstand" && b.ziel) ? { ziel: String(b.ziel), id: null, lage: [], takt: [] } : null; // prettier-ignore
    const uhrVor = a.name === "uhr" || a.name === "gezeit" || a.name === "zeit" ? await T.page.evaluate(() => (typeof window.__uhrVor === "function" ? window.__uhrVor() : null)) : null; // eslint-disable-line no-undef
    // (platz5, B3d) `gang`: die Tasten gehen als Eingabe des Geräts (CDP, wie der Spieler sie drückt) — der Klick fängt den Zeiger
    const gang = a.name === "gang" ? { cdp: await T.page.target().createCDPSession(), vor: null, tasten: 0, treffer: 0, ohne: 0, unruhe: 0 } : null; // prettier-ignore
    // (A59) `gezeit`: die Stufen des Meers über eine M2-Periode ab jetzt → das nächste Hochwasser (rein, fahrt.cjs) → je Schritt die
    // Welt-Uhr vorwärts auf Hochwasser + x; die Seh-Stunde bleibt die des Starts (das Paar unterscheidet nur das Meer)
    const gez = a.name === "gezeit" ? await T.page.evaluate(gezeitVor, F.GEZEIT_FAHRT) : null;
    if (gez) gez.hochH = F.gezeitHochH(gez.k);
    // (A241) `zeit`: die Stationen der Fahrt (je Schritt eine Rast am Tag tag0 + x) rein in node (fahrt.cjs `zeitStationen`), die Seite
    // fährt sie durch die EINE Tür der betrachteten Zeit (A174) und kehrt am Ende ins Jetzt; `hoehe`: das Fenster der Kamera für das Braucht
    const zt = a.name === "zeit" ? await T.page.evaluate(zeitVor) : null;
    // (S11) die Seh-Stunde und die Öffnung der EINSTELLUNG, wenn der Rufer sie nennt — bis hier fuhr die Zeit in der Stunde der Welt
    // (der Fluss 17.12. 20:31: beide Bilder Nacht); ohne Wort bleibt es die Stunde der Welt
    if (zt && b.stunde != null && Number.isFinite(+b.stunde)) zt.stunde = +b.stunde;
    if (zt && Number(b.fov) > 0) zt.fov = +b.fov;
    // (platz51 A239) DIE ZEIT IM PAAR: nennt der Rufer den Jahres-Bruchteil der Seite (`saison`, Phase der Welt, fahrt.cjs jahrDerSeite),
    // steht die Uhr der Welt vor der ersten Spalte um den Versatz vorwärts, der ihre Phase dorthin stellt — die ganzen Jahre danach halten
    // ihn (bis hier stand die Welt im Bruchteil ihres Jetzt: Sommer der Seite neben Winter der Welt)
    if (zt) zt.saison = Number.isFinite(+b.saison) && b.saison !== null && b.saison !== "" ? +b.saison : null;
    if (zt) zt.versatz = zt.saison === null ? 0 : F.zeitImPaar(zt.saison, zt.phase0, zt.K.jahrK / zt.K.normS);
    if (zt) zt.tage = werte.map((x) => zt.tag0 + zt.versatz + F.zeitTage(x, a.einheit, zt.K));
    if (zt) Object.assign(zt, F.zeitStationen(von, auf, zt.fov, zt.tage));
    const fovH = a.name === "hoehe" ? await T.page.evaluate(() => st.camera.fov) : null; // eslint-disable-line no-undef
    // (A239 S10) `hoehe`: der Grund unter dem Ziel (das Braucht rechnet über ihm, nie über der Achse) und der Ring der Nähe um den
    // Spieler (der Anteil der Welt im Bild, fahrt.cjs weltAnteil) — einmal gelesen, beide stehen während der Fahrt
    const lage = fovH ? await T.page.evaluate(hoeheLage, auf) : null;
    // (A239 S10, Koordinator 18.12.) JEDES Bild der Fahrt steht unter klarem Himmel — die Bedingung jedes Paars vorher ↔ nachher an der Welt
    // (die Bühne stellt das Wort je Bild und gibt es zurück — ein Ereignis mit Zeit, kein Halten). Bis hier bat nur `hoehe` um die Sonne:
    // `abstand` schoss unter dem foggy der Welt, die Zeile sagte „Bild sunny“ (2 von 2 Bildern bedeckt). Der Rufer nennt ein anderes Wort
    // oder `welt` (das Wetter der Welt am Ort); unter Wolke urteilt der Anteil nicht; je Bild zählt das Wort, das die Bühne trug
    const wetterBild = b.wetter === "welt" ? null : b.wetter ? String(b.wetter) : F.FAHRT.klar;
    const wetter = { welt: await T.page.evaluate(() => st.weather || null), bild: wetterBild, bilder: [] }; // eslint-disable-line no-undef
    let nichtGefahren = [],
        jetzt = null;
    try {
        if (gang) {
            // (platz8) nur ein Zeiger, der noch frei ist, braucht den Klick: mit gefangenem Zeiger ist der Klick des Spielers die Tat
            // (abbauen, stamm/dirigent-ankunft.js mousedown) — drei Fahrten am Hang gruben drei Krater r 3,5 m (andon 10.12., Akt 1370–1372)
            const frei = await T.page.evaluate(() => !document.pointerLockElement); // eslint-disable-line no-undef
            const vp = (T.page.viewport && T.page.viewport()) || { width: 640, height: 360 };
            if (frei) for (const type of ["mousePressed", "mouseReleased"]) await gang.cdp.send("Input.dispatchMouseEvent", { type, x: vp.width / 2, y: vp.height / 2, button: "left", clickCount: 1 }); // prettier-ignore
            gang.vor = await T.page.evaluate(gangRatschen, null);
        }
        // das Maß des Augenblicks (fahrt.cjs feldTraegt): die erste Zeit einer Fahrt der Zeit, oder der Rufer nennt es (`augenblick`
        // { sigma, mittel } — die Fahrt des Rests nach dem Deckel misst gegen den Augenblick der ersten; `null`: kein Vergleich)
        let augenblick = b.augenblick !== undefined ? b.augenblick || null : undefined;
        for (const [i, x] of werte.entries()) {
            const s = (Date.now() - t0) / 1000;
            if (!F.schrittPasst(s, i, deckelS)) {
                nichtGefahren = werte.slice(i);
                break;
            }
            if (T.abgebrochen()) throw new Error("der Rufer ist fort");
            jetzt = { x };
            const ts = Date.now();
            let pose;
            const schritt = { x };
            if (bahn) {
                if (i && a.name === "takt") bahn.takt.push(await T.page.evaluate(taktLaufen, x - werte[i - 1], WEGE_BAND.taktBilder));
                const D = await T.page.evaluate(bahnText(bahn.ziel, bahn.id, bahn.lage.length ? bahn.lage[bahn.lage.length - 1] : [auf[0], auf[2]])); // prettier-ignore
                if (D.fehler) throw new Error(`Schritt ${i + 1}: ${D.fehler}`);
                if (!bahn.id) Object.assign(bahn, { id: D.id, name: D.name, weg: D.weg });
                bahn.lage.push(D.lage);
                pose = D.pose;
                if (a.name === "abstand") pose = await augeAuf(T, von, [D.lage[0], (Number.isFinite(D.y) ? D.y : auf[1]) + WEGE_BAND.dingHochM, D.lage[1]], x); // prettier-ignore
                schritt.ding = { lage: D.lage, gier: D.gier, nah: D.nah, weg: D.weg, fuss: D.fuss || null };
            } else if (gang) {
                schritt.tasten = await gangTasten(T, gang, Number(b.tasten) || GANG.tasten);
                const P = await T.page.evaluate(() => { const p = st.playerMesh.position; return [p.x, p.y, p.z]; }); // eslint-disable-line no-undef
                pose = await augeAuf(T, von, [P[0], P[1] + WEGE_BAND.dingHochM, P[2]], x);
            } else {
                const H = lage ? F.hoeheSchritt(auf, x, lage.grund, fovH, Number(b.h) || 360) : null;
                const ort = a.name === "abstand" ? F.ortImAbstand(von, auf, x) : H ? H.ort : von;
                pose = { px: ort[0], py: ort[1], pz: ort[2], lx: auf[0], ly: auf[1], lz: auf[2] };
                const asp = (Number(b.w) || 640) / (Number(b.h) || 360);
                if (H) Object.assign(schritt, { braucht: H.braucht, ueberGrund: H.ueberGrund, anteil: F.weltAnteil(auf, H.ueberGrund, fovH, asp, { boxen: lage.nah ? [lage.nah] : [], scheiben: lage.scheibe ? [lage.scheibe] : [] }), nah: F.weltAnteil(auf, H.ueberGrund, fovH, asp, { boxen: lage.nah ? [lage.nah] : [] }) }); // prettier-ignore
                if (H && lage.nah) masken.set(schritt, [{ boxen: [lage.nah] }, { boxen: [lage.nah], scheiben: lage.scheibe ? [lage.scheibe] : [] }].map((w) => F.nahKacheln(auf, H.ueberGrund, fovH, asp, w))); // die Kacheln allein · Kacheln und Ring: zwei Grenzen, zwei mögliche Kanten
                if (zt) {
                    // (S11) das Braucht im Abstand des Auges wie in der Höhe (Cesium 16 px / 2 px): bis hier wartete ein Zeit-Schritt auf jede
                    // Stufe der Ankunft, auch auf den Wald, der nach 40 Tagen Sprung neu wuchs — 26,1 s für einen Schritt am Fluss
                    // (platz51, Koordinator 18.12. 11:50) und den Boden in jeder Höhe (fahrt.cjs zeitBraucht): ganz·augenblick schoss mit 5 926
                    // offenen Kacheln — der Boden lag als „fern“ außerhalb des Braucht, kein Warten, das Bild rot
                    schritt.braucht = F.zeitBraucht(Math.max(1, Math.hypot(von[0] - auf[0], von[1] - auf[1], von[2] - auf[2])), zt.fov, Number(b.h) || 360); // prettier-ignore
                    // die Phase des Jahrs dieses Schritts (fahrt.cjs phaseImSchritt) — die Bühne des Bilds stellt sie (`saison` als Zahl), nie „sommer“
                    schritt.phase = F.phaseImSchritt(zt.phase0, zt.tag0, zt.tage[i], zt.K.jahrK / zt.K.normS);
                    // je Zeit EIN Sprung der Uhr; die erste Zeit startet die Fahrt der Stationen
                    schritt.zeit = await T.page.evaluate(zeitStellen, i ? null : { fahrt: zt.fahrt, stunde: zt.stunde }, zt.s0[i] + F.ZEIT_FAHRT.inS, zt.tage[i], F.ZEIT_FAHRT); // prettier-ignore
                    if (schritt.zeit && schritt.zeit.fehler) throw new Error(`Schritt ${i + 1}: ${schritt.zeit.fehler}`);
                    if (zt.saison !== null) schritt.jahr = Object.assign(F.jahrImPaar(zt.saison, schritt.zeit.phase), { versatzTage: +zt.versatz.toFixed(4) }); // prettier-ignore
                }
                if (gez) {
                    schritt.meer = await T.page.evaluate(gezeitSpringen, gez.z0 + F.gezeitSprungS(gez.hochH + x, gez.K), WEGE_BAND.gezeitWarteMs); // prettier-ignore
                    if (schritt.meer.fehler) throw new Error(`Schritt ${i + 1}: ${schritt.meer.fehler}`);
                }
                // die Stunde des Schritts trägt das Bild selbst (`uhr`, die Bühne stellt sie und gibt die Uhr zurück) — ein `setTimeOfDay` davor
                // wurde die Stunde, die die Bühne als „vor“ las: nach `fahrt uhr=10>16:3` stand die OMEN auf 10 h statt in ihrer Nacht (reise1 9.12.)
            }
            // (A239 ABSTIEG) je Raum eine eigene Ablage: die drei Augen einer Ankunft fahren nacheinander, keines überschreibt das vorige
            const datei = T.ablage(`fahrt-${T.port}-${a.name}-${/^[a-z]{1,12}$/.test(String(b.raum || "")) ? `${b.raum}-` : ""}${i}.png`);
            // (platz51, Koordinator 18.12. 09:13) DIE FRIST DES SCHRITTS geht ins Bild (`bisUm`, fahrt.cjs schrittBis): bis hier trug das Bild
            // den Rest des AKTS als Kappe seiner Ankunft, der erste Schritt wartete 127,9 s auf einen rieselnden Boden, 2 von 3 nicht gefahren
            const bisUm = F.schrittBis(t0, deckelS, i, werte.length, ts);
            schritt.bisS = +((bisUm - ts) / 1000).toFixed(1);
            // der Schuss mit seinem Braucht → die Felder des Schritts (Bild, Urteil, Warten, Maß des Bilds); ein zweiter Schuss ersetzt sie
            const schuss = async (braucht) => {
                // am fernen Ort ist `/bild` eine Schau (hin · innen · zurück): ihr Bild liegt in `innen` (wie `porträt` es liest) — bis hier
                // stand der erste Schritt jeder Fahrt, deren Auge fern vom Spieler steht, ohne Bild („kein Bild“, A241 Vulkan 0/6 → 5/6)
                const tB = Date.now();
                const oo = await T.innen("/bild", { ...pose, datei, w: Number(b.w) || 640, h: Number(b.h) || 360, wahl: 0, regler: "frei", bisUm, ...(a.name === "uhr" ? { uhr: x / 24 } : gez ? { uhr: gez.uhr } : zt ? { uhr: F.zeitStunde(zt.stunde, a.einheit, zt.tage[i] - zt.tag0), ...(schritt.phase !== null ? { saison: String(schritt.phase) } : {}) } : {}), ...(braucht ? { braucht } : {}), ...(Number(b.fov) > 0 ? { fov: +b.fov } : {}), ...(wetterBild ? { wetter: wetterBild } : {}), ...(b.fuss != null ? { fuss: String(b.fuss) } : {}) }); // prettier-ignore
                const o = oo && !oo.datei && !oo.fehler && oo.innen ? oo.innen : oo;
                // ein Bild, das die Abnahme der Tür ROT urteilt, ist in der Fahrt ein Bild wie jedes — das Urteil steht beim Schritt
                const rotBild = o && o.fehler ? (/ROT-Bild (\S+\.png)/.exec(String(o.fehler)) || [])[1] || null : null;
                const q = { datei: rotBild || (o && o.datei) || null, s: +((Date.now() - ts) / 1000).toFixed(1), kamera: [pose.px, pose.py, pose.pz], rot: undefined, boden: undefined, ankunft: undefined, frist: undefined, schwarz: undefined, bild: undefined }; // prettier-ignore
                if (o && o.fehler) q.rot = (/ABNAHME ROT \[([^\]]+)\]/.exec(String(o.fehler)) || [])[1] || String(o.fehler).slice(0, 200);
                else if (!q.datei) q.rot = `kein Bild von /bild: ${JSON.stringify(o).slice(0, 200)}`;
                // DAS WARTEN BEIM NAMEN (A239, fahrt.cjs schrittWarten): der Boden des Bilds (`bodenAbwarten`) und die Ankunft im Blick aus dem
                // Begleit des Bilds (`buehne.ankunft`: je Stufe die letzte offene Sekunde und ihr Halter) — bis hier trug der Schritt nur seine Sekunden
                if (o && o.boden) q.boden = o.boden;
                const begleit = q.datei ? q.datei.replace(/\.png$/i, "") + ".abnahme.json" : null;
                const ab = begleit && require("fs").existsSync(begleit) && require("fs").statSync(begleit).mtimeMs >= tB ? (() => { try { return JSON.parse(require("fs").readFileSync(begleit, "utf8")); } catch { return null; } })() : null; // prettier-ignore
                if (ab && ab.buehne && ab.buehne.ankunft) q.ankunft = ab.buehne.ankunft;
                q.wetter = ab && ab.buehne ? ab.buehne.wetter || null : null; // das Wort, das die Bühne WIRKLICH stellte (nie das erbetene)
                // die Phase des Jahrs, die die Bühne WIRKLICH stellte (die Welt trägt sie nach dem Bild) — der Nerv der Zeit im Paar vergleicht
                // sie, nicht die erbetene und nicht die vor der Bühne gelesene
                if (zt && zt.saison !== null) q.jahr = Object.assign(F.jahrImPaar(zt.saison, await T.page.evaluate(() => st.seasonPhase).catch(() => null)), { versatzTage: +zt.versatz.toFixed(4), bild: true }); // eslint-disable-line no-undef
                // die Frist des Schusses (`stroemte`: Erst-Zeichnung, Geschichte k von N, ms der Welt) und das Schwarz des Bilds — der Täter
                // eines schwarzen Felds nach dem Sprung der Uhr ist das Bild selbst, nicht die Stufe, die zuletzt offen stand
                if (ab && ab.buehne && ab.buehne.stroemte) q.frist = String(ab.buehne.stroemte).slice(0, 300);
                if (ab && ab.bild && Number.isFinite(ab.bild.schwarz)) q.schwarz = ab.bild.schwarz;
                // das Maß des Inhalts (die Streuung der Luma, fahrt.cjs feldTraegt) — das Feld der Jahre gegen seinen Augenblick
                if (ab && ab.bild && Number.isFinite(ab.bild.sigma)) q.bild = { sigma: ab.bild.sigma, mittel: ab.bild.mittel };
                return q;
            };
            Object.assign(schritt, await schuss(schritt.braucht));
            // NERV (fahrt.cjs schrittFristRiss): lief der Schritt über seine Frist + Reserve, las das Bild sie nicht — ROT beim Schritt
            const riss = F.schrittFristRiss(schritt.s, bisUm, ts);
            if (riss) (schritt.rot = [schritt.rot, riss].filter(Boolean).join(" · ")), T.log && T.log(`NERV ${riss}`);
            // (A239, Koordinator 18.12. 01:30) EIN FELD DER JAHRE GILT ERST, WENN ES TRÄGT, WAS SEIN AUGENBLICK TRÄGT: ein leereres ist nicht
            // geladen — warten, bis die Ankunft steht, und noch einmal mit dem Boden im Braucht; trägt es dann nicht, ROT mit dem Halter. Bis
            // hier zählte die leere grüne Fläche des Satelliten nach 3,8 s „im Paar“ (σ 7,5 gegen 26,6; das Bild wartete nur auf die Werke)
            if (zt && augenblick === undefined) augenblick = schritt.bild || null;
            else if (zt && !schritt.rot) {
                let U = F.feldTraegt(augenblick, schritt.bild);
                if (U.traegt === false) {
                    const St = await stehtAm(T, WEGE_BAND.stehtS);
                    const braucht = [...new Set([...(schritt.braucht || ["werke"]), "boden"])];
                    Object.assign(schritt, await schuss(braucht), { braucht, nachgeschossen: { vorher: U.q, wartS: St.wartS, offen: St.offen } });
                    if (!schritt.rot) U = F.feldTraegt(augenblick, schritt.bild);
                }
                schritt.traegt = U;
                if (!schritt.rot && U.traegt !== true) {
                    const A = schritt.ankunft || {};
                    const zahlen = (o) => Object.entries(o || {}).filter((e) => +e[1] > 0).map(([w, v]) => `${w} ${v}`).join(", "); // prettier-ignore
                    const halter = [`das Bild wartete auf ${(schritt.braucht || []).join("+") || "–"} (hoeheBraucht, scripts/lib/fahrt.cjs:88)`, zahlen(A.offen) && `offen ${zahlen(A.offen)}`, zahlen(A.fern) && `fern ${zahlen(A.fern)}`, ...Object.entries(A.taeter || {}).map(([w, v]) => `${w}: ${String(v).slice(0, 90)}`)].filter(Boolean).join(" · "); // prettier-ignore
                    schritt.rot = `${U.traegt === false ? "leerer als sein Augenblick" : "ohne Vergleich mit dem Augenblick"}: ${U.zeile} — Halter ${halter}`;
                }
            }
            schritt.warten = F.schrittWarten(schritt);
            schritte.push(schritt);
        }
    } catch (e) {
        // der Schritt, in dem die Fahrt brach, trägt Zeit und Raum: ohne sie fiel der Fehler beim Rufer aus jedem Feld („kein Schritt“)
        schritte.push({ ...(jetzt || {}), fehler: String((e && e.message) || e).split("\n")[0].slice(0, 300) });
    } finally {
        // erst ins Jetzt (die Fahrt der Zeit gibt die Welt-Uhr zurück), dann die Stunde, die ohne den Akt jetzt stünde (`__uhrZurueck`)
        if (zt) zt.halt = await T.page.evaluate(zeitHalt, F.ZEIT_FAHRT.warteMs).catch((e) => ({ zurueck: false, fehler: String(e.message || e) })); // prettier-ignore
        if (uhrVor) await T.page.evaluate((v) => window.__uhrZurueck && window.__uhrZurueck(v), uhrVor).catch(() => {}); // eslint-disable-line no-undef
        if (gang) await gang.cdp.detach().catch(() => {});
    }
    // der Gang: das Maß der Ratschen seit dem ersten Schritt, gelesen in der Seite mit koerper `faecherP` (die Wörter der Sprosse)
    if (gang) Object.assign(gang, { mass: gang.vor ? await T.page.evaluate(gangRatschen, gang.vor) : null, cdp: undefined, vor: undefined });
    // die Bahn: der Weg des Dings je Schritt in Metern (die Bewegung, der die Kamera folgte)
    if (bahn) bahn.wegM = bahn.lage.slice(1).map((p, i) => +Math.hypot(p[0] - bahn.lage[i][0], p[1] - bahn.lage[i][1]).toFixed(2));
    const sGesamt = +((Date.now() - t0) / 1000).toFixed(1);
    T.log(`fahrt ${a.name} ${a.von} → ${a.bis}: ${schritte.filter((q) => q.datei).length} Bilder in ${sGesamt} s${bahn ? ` · Bahn ${bahn.name || bahn.ziel} ${bahn.wegM.join(" · ")} m` : ""}`); // prettier-ignore
    const gefahren = schritte.filter((q) => !q.fehler).map((q) => q.x);
    const gut = schritte.filter((q) => !q.fehler);
    const bilder = gut.map((q) => pngAn(T, q.datei));
    const m = F.fahrtMass(a, gefahren, bilder.map((p) => (p ? F.daumen(p.u8, p.W, p.H) : null)), [], { nicht: nichtGefahren, anteil: fovH ? bilder.map((p, i) => (p ? F.bildFeinheit(p.u8, p.W, p.H, masken.get(gut[i])) : null)) : [], blind: schritte.filter((q) => !q.fehler).map((q, i) => ({ i, warum: F.schrittBlind(q) })).filter((q) => q.warum), wetter: { ...wetter, bilder: gut.map((q) => q.wetter) } }); // prettier-ignore
    const tuer = tuerName(T);
    const meer = schritte.filter((q) => q.meer).map((q) => q.meer.eta);
    const zusatz = zt ? `\n  ZEIT (die Tür der Fahrt, A174): Tag der Welt ${schritte.filter((q) => q.zeit).map((q) => q.zeit.tag.toFixed(3)).join(" → ")} · zurück im Jetzt ${zt.halt && zt.halt.zurueck ? `ja (Tag ${zt.halt.tag.toFixed(3)}, Start ${zt.tag0.toFixed(3)})` : `NEIN ${(zt.halt && zt.halt.fehler) || ""}`}` : fovH ? `\n  HÖHE (Braucht je Schritt über dem Grund ${lage && lage.grund != null ? lage.grund.toFixed(1) : "–"} m, Cesium 16 px; Welt = Kacheln ${lage && lage.nah ? `${Math.round(lage.nah.x1 - lage.nah.x0)} m` : "–"} + ferner Ring r ${lage && lage.scheibe ? lage.scheibe.r : "–"} m): ${schritte.filter((q) => q.braucht).map((q) => `${Math.round(q.x)} m (Auge ${q.ueberGrund} m über Grund) ${q.braucht.join("+")} · Geometrie ${Math.round(q.anteil * 100)} % (Nähe ${Math.round(q.nah * 100)} %)`).join(" · ")} — die Zeile „Ferne ÷ Nähe“ urteilt am Bild (bildFeinheit: Kontrast der Kacheln außerhalb ÷ innerhalb des Fußabdrucks)` : gang ? `\n  ${gangZeile(gang)}` : gez ? `\n  MEER (Welt-Uhr, Seh-Stunde ${(gez.uhr * 24).toFixed(2)} h gehalten): Hochwasser in ${gez.hochH} h · η ${meer.join(" → ")} m · |Δη| ${meer.length > 1 ? Math.abs(meer[meer.length - 1] - meer[0]).toFixed(2) : "–"} m (Faktor der Bucht ${gez.faktor})` : a.name === "uhr" ? "\n  uhr stellt nur die Seh-Stunde — das Meer folgt der Welt-Uhr (`_gezeitStunde`), Ebbe gegen Flut fährt `gezeit`" : ""; // prettier-ignore
    const mass = { dBild: m.dBild, spruenge: m.spruenge, zeile: m.zeile + zusatz, fehlen: bilder.filter((p) => !p).length + nichtGefahren.length, tuer }; // prettier-ignore
    return { datei: streifenAb(T, `fahrt-${T.port}-${a.name}-streifen.png`, bilder, new Set(m.spruenge.map((q) => q.i + 1))), tuer, fahrt: { achse: a, werte: gefahren, auf, von, schritte, ...(bahn ? { bahn } : {}), ...(gang ? { gang } : {}), ...(gez ? { gezeit: { hochH: gez.hochH, faktor: gez.faktor, uhr: gez.uhr, z0: gez.z0 } } : {}), ...(zt ? { zeit: { tag0: zt.tag0, tage: zt.tage, einheit: a.einheit, halt: zt.halt } } : {}), s: sGesamt, deckelS, ...(deckelWarum && nichtGefahren.length ? { deckelGrund: deckelWarum } : {}), restS: +restS.toFixed(1), nichtGefahren, mass } }; // prettier-ignore
}

// ── /dsl ── DER INNERE AKT DER WELT (platz8 10.12., Schlange C8; Fund an raum-halter.cjs: kein Griff konnte über die Hand an einem
// fernen Gerät eine Tat der Welt tun — der Guss einer Lava-Zelle lief nur als eval am eigenen Gerät). Der Akt nimmt NUR ein Programm
// der Spiel-DSL als DATEN (Listen aus Text, Zahl, Wahrheit, schlichte Objekte aus Daten; keine Funktion, kein Code) und gibt es dem EINEN Leser des
// Spiels, `dslRun` (stamm/feld-dsl.js) mit der Quelle des Menschen — derselbe Weg wie ein Satz im Chat; jeder Kopf des Programms
// (das Op, bei `chain` jedes Glied) muss ein benanntes Op des Spiels (`dslEffects`) sein, sonst verweigert die Seite vor der ersten
// Tat. Ein freies eval gibt es hier nie. Band: OWASP Injection Prevention (2021) — Allow-List der Befehle, Daten nie als Code
const DSL_BAND = Object.freeze({ tiefe: 8, zeichen: 4000, op: /^[a-z_][a-z0-9_]*$/, schluessel: /^[A-Za-z_][A-Za-z0-9_]{0,31}$/, verboten: ["__proto__", "constructor", "prototype"] }); // prettier-ignore
// (rein) die Worte des Rufers → das Programm: `lava -40 0 8 lava -24 0 8` (ein Wort, das keine Zahl ist, beginnt ein Op; mehr als
// eines wird `chain`) oder EIN Wort, das mit `[` beginnt (JSON)
function dslAusWorten(w) {
    const a = (w || []).map(String);
    if (a.length === 1 && a[0].trim().startsWith("[")) return JSON.parse(a[0]);
    const ops = [];
    for (const x of a) {
        const n = Number(x);
        if (x.trim() !== "" && Number.isFinite(n) && ops.length) ops[ops.length - 1].push(n);
        else ops.push([x]);
    }
    return ops.length === 1 ? ops[0] : ["chain", ...ops];
}
// (rein) das Programm → null (es taugt) | der Grund der Absage
function dslProgrammPruefen(p) {
    if (!Array.isArray(p) || !p.length) return "das Programm ist eine Liste, das Op zuerst";
    let zeichen = 0;
    try {
        zeichen = JSON.stringify(p).length;
    } catch {
        return "das Programm ist kein JSON";
    }
    if (zeichen > DSL_BAND.zeichen) return `das Programm trägt ${zeichen} Zeichen > ${DSL_BAND.zeichen}`;
    const geh = (x, t) => {
        if (t > DSL_BAND.tiefe) return `tiefer als ${DSL_BAND.tiefe}`;
        if (x === null || typeof x === "boolean" || typeof x === "string") return null;
        if (typeof x === "number") return Number.isFinite(x) ? null : `die Zahl ${x} ist nicht endlich`;
        if (Array.isArray(x)) {
            for (const y of x) {
                const g = geh(y, t + 1);
                if (g) return g;
            }
            return null;
        }
        // (A134) ein Ereignis mit Alter trägt seine Optionen als Objekt aus Daten (`["spawn_studio", "sukzession", {"jahre": 10}]`,
        // feld-dsl liest `ov.jahre`): nur ein schlichtes Objekt, jeder Schlüssel ein Name, kein Schlüssel der Prototyp-Kette
        if (typeof x === "object" && Object.getPrototypeOf(x) === Object.prototype) {
            for (const [k, y] of Object.entries(x)) {
                if (!DSL_BAND.schluessel.test(k) || DSL_BAND.verboten.includes(k)) return `der Schlüssel ${JSON.stringify(k)} ist kein Name der DSL`;
                const g = geh(y, t + 1);
                if (g) return g;
            }
            return null;
        }
        return `ein ${typeof x} ist kein Wort der DSL (nur Liste, Objekt aus Daten, Text, Zahl, Wahrheit)`;
    };
    const g = geh(p, 0);
    if (g) return g;
    const koepfe = p[0] === "chain" ? p.slice(1).map((s) => (Array.isArray(s) ? s[0] : s)) : [p[0]];
    const schlecht = koepfe.filter((k) => typeof k !== "string" || !DSL_BAND.op.test(k));
    return schlecht.length ? `kein Name eines Ops: ${schlecht.map((k) => JSON.stringify(k)).join(", ")}` : null;
}
// in der Seite: die Köpfe gegen die Ops des Spiels, dann EIN Lauf des Spiel-Lesers (`r` ist die Welt der Seite)
const DSL_LAUF = (p) => {
    const R = typeof r !== "undefined" ? r : null; // eslint-disable-line no-undef
    if (!R || typeof R.dslRun !== "function" || !R.dslEffects) return { fehler: "die Seite trägt keinen Leser der DSL (dslRun)" };
    const koepfe = p[0] === "chain" ? p.slice(1).map((s) => (Array.isArray(s) ? s[0] : s)) : [p[0]];
    const fremd = koepfe.filter((k) => k === "chain" || !Object.prototype.hasOwnProperty.call(R.dslEffects, k));
    if (fremd.length) return { fehler: `kein Op des Spiels: ${fremd.join(", ")}` };
    const t0 = performance.now();
    const e = R.dslRun(p, { source: "human" }) || {};
    return { ok: !!e.ok, log: JSON.parse(JSON.stringify((e.log || []).slice(0, 40))), programId: e.programId || null, feldWand: !!e.feldWand, ms: +(performance.now() - t0).toFixed(1) }; // prettier-ignore
};
async function dsl(T, b) {
    let p = b.program;
    try {
        if (!p && b.worte) p = dslAusWorten(b.worte);
    } catch (e) {
        return { fehler: `dsl: die Worte sind kein Programm (${e.message})` };
    }
    const nein = dslProgrammPruefen(p);
    if (nein) return { fehler: `dsl: ${nein}` };
    const e = (await T.page.evaluate(DSL_LAUF, p).catch((x) => ({ fehler: String(x.message).split("\n")[0] }))) || { fehler: "die Seite antwortete nicht" };
    T.log(`dsl ${JSON.stringify(p).slice(0, 120)} → ${e.fehler ? `ROT ${e.fehler}` : `${(e.log || []).length} Ereignisse in ${e.ms} ms`}`);
    return Object.assign({ dsl: Object.assign({ program: p }, e) }, e.fehler ? { fehler: `dsl: ${e.fehler}` } : {});
}

// ── /satz ── (A40): ein Satz des Spiels als Griff — durch das EINE Tor des Chats (`chatSatzReise`, dieselbe Wahl wie
// `_chatDispatchLegacyCommand`), nur wenn sein Muster `reise: true` trägt; ob ein Satz reist, sagt der Satz, hier steht keine Liste.
// Der Text kommt nie als Code in die Seite: eine Zeile, ≤ 200 Zeichen, die Muster des Spiels sind die Erlaubt-Liste (OWASP 2021).
const SATZ_BAND = Object.freeze({ zeichen: 200, laufS: 25, standM: 1 });
function satzPruefen(satz) {
    if (typeof satz !== "string") return "der Satz ist kein Text";
    const t = satz.trim();
    if (!t) return "der Satz ist leer";
    if (/[\r\n]/.test(t)) return "der Satz trägt mehr als eine Zeile";
    if (t.length > SATZ_BAND.zeichen) return `der Satz trägt ${t.length} Zeichen > ${SATZ_BAND.zeichen}`;
    return null;
}
// nach dem Stehen: die Zeilen, die der Lauf des Satzes NACH der Frist noch schrieb, und die Lage dann (`_satzLage` legt SATZ_LAUF)
const SATZ_NACH = () => ({ zeilen: (r._satzZeilen || []).slice(0, 24), nachher: r._satzLage() }); // eslint-disable-line no-undef
// in der Seite: Lage vorher (der Spieler [x, y, z] und der Ort auf dem Planeten [Breite, Länge], der Teil des Geländes), der Satz durch das Tor (seine Chat-Zeilen gesammelt und übersetzt), sein Lauf bis zur Frist, Lage nachher
const SATZ_LAUF = async ([satz, laufMs]) => {
    const R = typeof r !== "undefined" ? r : null; // eslint-disable-line no-undef
    if (!R || typeof R.chatSatzReise !== "function") return { fehler: "die Seite trägt das Tor des Satzes nicht (chatSatzReise)" };
    // (platz6 A134) DIE LAGE LIEST DEN ZUSTAND DER WELT, NIE EINEN GEHALTENEN: `r.state` (das Spiel), der Spieler oder sonst die Kamera
    // (wie die Reise selbst, feld-leben `chat.befehl.reise.meer`) — ohne beide null statt eines Wurfs. Bis hier las sie `st.playerMesh`
    // ohne Wache: `satz 'reise -22 170'` an der Meister-Welt (15.12. 01:30) warf „reading 'position'“ nach 9,6 s, die Reise lief ungesehen
    const lage = (R._satzLage = () => {
        const S = R.state || {}, k = S.playerMesh || S.camera, t = ((R._gelaende && R._gelaende().ort) || {}).teil; // prettier-ignore
        if (!k || !k.position) return null;
        const p = k.position;
        return [+p.x.toFixed(1), +p.y.toFixed(1), +p.z.toFixed(1), ...(t ? [+t.breite.toFixed(4), +t.laenge.toFixed(4)] : [])]; // prettier-ignore
    });
    const zeilen = (R._satzZeilen = []);
    const append = (z) => zeilen.push(Array.isArray(z) ? { k: z[0], t: R.constructor._tIn("de", z[0], z[1]) } : { t: String(z) });
    const vorher = lage();
    if (!vorher) return { fehler: "die Welt trägt weder Spieler noch Kamera (r.state.playerMesh und camera null: vor dem Einrichten) — der Satz liefe von keinem Ort aus und läuft nicht", ohneLage: true }; // prettier-ignore
    const t0 = performance.now();
    const w = R.chatSatzReise(satz, append);
    if (w.fehler) return { fehler: w.fehler, satz: w.satz || null };
    let frist = false;
    if (w.lauf && typeof w.lauf.then === "function")
        await Promise.race([w.lauf.catch(() => null), new Promise((ja) => setTimeout(() => ja((frist = true)), laufMs))]);
    return { satz: w.satz, zeilen: zeilen.slice(0, 24), vorher, nachher: lage(), laufS: +((performance.now() - t0) / 1000).toFixed(1), frist };
};
// das Bleiben, das das Spiel selbst nennt (der Spieler steht schon am Ziel · ist daheim · das Ziel ist Meer · „spule“: eine Reise in der
// Zeit, die Zeile nennt ihre Tage): kein Rot, die Zeile sagt es
const SATZ_BLEIBT = /^chat\.befehl\.(reise\.(schon|daheim|meer)|spule|fahrt(\.halt)?)$/; // die Fahrt (A174): eine Reise in der Zeit, das Auge kehrt zurück
// (platz6 A134) DIE ABSAGE DES SPIELS ist jede Zeile, mit der ein Satz nicht geht (feld-leben „reise heim“: heim-fehlt · welt.wechsel-verweigert,
// „reise B L“: reise.nicht · reise.form) — bis hier las der Griff nur ohne-ort|fehler: `satz 'reise heim'` an der Meister-Welt (15.12. 02:20)
// hieß „reist nicht (Weg 0.0 m, keine Absage)“, während das Spiel den Grund schrieb; die Antwort nennt ihn jetzt mit seinem Text
const SATZ_ABSAGE = /ohne-ort|fehler|-fehlt$|verweigert|^chat\.befehl\.(reise\.(nicht|form)|spule\.nichts)$/;
// der Zeuge der Reise: ein Satz mit `reise: true`, der ohne Absage und ohne genanntes Bleiben antwortet und den Spieler doch nicht bewegt, reist nicht
function satzReisteNicht(e) {
    const absage = (e.zeilen || []).some((z) => SATZ_ABSAGE.test(z.k || "") || SATZ_BLEIBT.test(z.k || ""));
    // (platz6 A134) nach dem Stand ohne Spieler und Kamera: die Reise kam an keinem Ort an — ROT mit Grund, nie ein Wurf am Vergleich
    if (!e.nachher || !e.vorher) return `nach dem Satz „${e.satz}“ trägt die Welt weder Spieler noch Kamera (Lage ${JSON.stringify(e.vorher)} → ${JSON.stringify(e.nachher)})`; // prettier-ignore
    const weg = Math.hypot(e.nachher[0] - e.vorher[0], e.nachher[2] - e.vorher[2]);
    // ein anderer Teil des Planeten ist Reise — auch sein Gehen (platz6 A134: „reise heim“ lässt den Spieler am Ort, die Heimat trägt keinen Teil)
    const teil = e.nachher.slice(3).join() !== e.vorher.slice(3).join();
    return !absage && !e.frist && !teil && weg < SATZ_BAND.standM ? `der Satz „${e.satz}“ reist nicht (Weg ${weg.toFixed(1)} m < ${SATZ_BAND.standM} m, keine Absage)` : null; // prettier-ignore
}
// die Zeile des Stands nach dem Satz: „steht nach n s“ nur ohne offenen Term, sonst „NOCH OFFEN nach n s: <Term> <Zahl> (<Halter>)“
function satzStandZeile(s, steht) {
    if (!steht) return `ohne Stand nach ${s} s`;
    const o = steht.offen || {};
    if (o.fehler) return `NOCH OFFEN nach ${s} s: die Seite antwortete nicht (${o.fehler})`;
    if (!steht.deckel) return `steht nach ${s} s`;
    const T = o.terme && typeof o.terme === "object" ? Object.entries(o.terme).filter((t) => t[1] && t[1].n > 0) : [];
    const was = T.length ? T.map(([k, t]) => `${k} ${t.n}${t.halter ? ` (${String(t.halter).slice(0, 60)})` : ""}`) : Object.keys(o).filter((k) => k !== "terme").map((k) => `${k} ${typeof o[k] === "number" ? o[k] : JSON.stringify(o[k]).slice(0, 40)}`); // prettier-ignore
    return `NOCH OFFEN nach ${s} s: ${was.join(" · ") || "ein Term ohne Namen"}`;
}
// DAS AUGE DER REISE (platz52 A162, Koordinator 17.12.: „die Reise legt in ihren Streifen ein Bild je halbe Sekunde vom Abheben bis
// gestanden … steigt das Auge, steht unter ihm die Kugel oder ein Loch, sinkt es auf gebauten Boden?“): solange Satz und Stand laufen,
// nimmt der Schirm MIT HUD (der Ladeschirm ist ein Element neben der Leinwand) je `ms` ein Bild und liest dazu die Höhe des Auges,
// den Ladeschirm und den Zoom; der Streifen rahmt jedes Bild unter dem Ladeschirm rot. Ein Bild je 0,5 s: Muybridge 1878 (12 Kameras
// über 0,5 s Galopp) — die Bewegung liest sich aus Kacheln, nie aus zwei Endbildern
// (Koordinator 17.12.: „Nacht an beiden Orten, der Streifen ist schwarz … 11 Bilder über 26,6 s sind nicht eins je 0,5 s“) die Seh-Stunde
// des Auges steht auf Tag (`stunde`, derselbe Regler wie `bild --uhr`: strom-wache `uhrHin`, nach dem Stand `uhrZurueck`), und der Takt
// wartet nie auf ein Bild: je `ms` feuert ein Schuss am Fenster (nicht der Akt `/schirm` der Tür, der hinter Quittung und Leib-Messung
// wartet), auch wenn der vorige noch hängt; kommt ein Schuss mehr als `spaetMs` nach seinem Takt, stand er hinter einem langen Bild —
// die Welt hielt, seine Kachel rahmt gelb. Die Kacheln liegen zu `je` in Zeilen (Muybridge 1878: 12 Kameras je Reihe)
const AUGE_BAND = Object.freeze({ ms: 500, max: 120, kachelH: 120, je: 12, stunde: 12, massstab: 0.25, spaetMs: 1000, nachS: 8 });
// prettier-ignore
const REISE_GLIEDER = () => { const R = r, G = R._reiseGlieder, M = (R._uhr || R).gliedMax || {}; if (!G) return null; const am = Object.keys(M).filter((k) => /^Reise:/.test(k) || M[k] > 1000).sort((a, b) => M[b] - M[a]).slice(0, 8).map((k) => `${k.replace(/^Reise:/, "")} ${M[k]}`).join(" · "); return `GLIEDER ${G.ms} ms — ${G.glieder.map(([n, m, x]) => `${n} ${m}${x ? ` (${String(x).slice(0, 80)})` : ""}`).join(" · ")}${am ? ` · am Stück ${am} ms` : ""}`; }; // eslint-disable-line no-undef
// DIE GIPFEL DES FADENS (rein): ein Profil des V8 (CDP `Profiler.stop`, Knoten mit Eltern, Proben mit Abständen) → die Funktionen
// mit der meisten Zeit am Faden, eigen und mit allem darunter (je Stapel jede Funktion einmal), `datei:zeile` — was in den Sekunden
// der Reise baut, beim Namen statt geraten (A162; Quelle: Chrome DevTools Protocol, Profiler.Profile, Abtastung 1 ms)
function profilGipfel(P, n = 6) {
    if (!P || !P.nodes || !P.samples) return null;
    const K = new Map(), eltern = new Map(), selbst = new Map(), ganz = new Map(); // prettier-ignore
    for (const k of P.nodes) {
        const c = k.callFrame || {};
        K.set(k.id, `${c.functionName || "(anonym)"} ${String(c.url || "").split("/").pop()}:${(c.lineNumber | 0) + 1}`);
        for (const j of k.children || []) eltern.set(j, k.id);
    }
    const leer = /^\((program|idle|garbage collector|root)\)|^\(anonym\) :/;
    P.samples.forEach((id, i) => {
        const dt = (P.timeDeltas && P.timeDeltas[i]) || 0;
        const f = K.get(id);
        selbst.set(f, (selbst.get(f) || 0) + dt);
        const schon = new Set();
        for (let x = id; x != null; x = eltern.get(x)) {
            const g = K.get(x);
            if (!schon.has(g)) (schon.add(g), ganz.set(g, (ganz.get(g) || 0) + dt));
        }
    });
    const top = (M) => [...M].filter(([f]) => !leer.test(f)).sort((a, b) => b[1] - a[1]).slice(0, n).map(([f, us]) => `${f} ${(us / 1e6).toFixed(1)} s`).join(" · "); // prettier-ignore
    // die KETTE je Gipfel (bottom-up wie DevTools „Heavy“): der schwerste Weg der Rufer über einer eigenen Zeit — WER rief sie im Faden
    const kette = new Map();
    P.samples.forEach((id, i) => {
        const f = K.get(id);
        const weg = [];
        for (let x = eltern.get(id); x != null && weg.length < 9; x = eltern.get(x)) if (K.get(x) !== f) weg.push(K.get(x).split(" ")[0] + ":" + K.get(x).split(":").pop()); // prettier-ignore
        const W = kette.get(f) || kette.set(f, new Map()).get(f), w = weg.join(" < "); // prettier-ignore
        W.set(w, (W.get(w) || 0) + ((P.timeDeltas && P.timeDeltas[i]) || 0));
    });
    const ketten = [...selbst].filter(([f]) => !leer.test(f)).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([f]) => { const [w, us] = [...kette.get(f)].sort((a, b) => b[1] - a[1])[0]; return `${f.split(" ")[0]} ${(us / 1e6).toFixed(1)} s < ${w}`; }).join(" ‖ "); // prettier-ignore
    // die LÄNGSTE AUFGABE: der längste Lauf von Proben ohne (idle) — das längste Bild beim Namen, mit allem darunter
    let a = 0, best = [0, 0, 0], t0 = 0, t = 0; // prettier-ignore
    P.samples.forEach((id, i) => {
        t += (P.timeDeltas && P.timeDeltas[i]) || 0;
        if (/^\(idle\)/.test(K.get(id))) (a = i + 1), (t0 = t);
        else if (t - t0 > best[2]) best = [a, i, t - t0];
    });
    const lang = new Map();
    for (let i = best[0]; i <= best[1]; i++) {
        const schon = new Set(), dt = (P.timeDeltas && P.timeDeltas[i]) || 0; // prettier-ignore
        for (let x = P.samples[i]; x != null; x = eltern.get(x)) { const g = K.get(x); if (!schon.has(g)) (schon.add(g), lang.set(g, (lang.get(g) || 0) + dt)); } // prettier-ignore
    }
    const allg = /^(e three|takt |_loopLeib |_ladeTakt |\(anonym\))/;
    const aufgabe = [...lang].filter(([f]) => !leer.test(f) && !allg.test(f)).sort((x, y) => y[1] - x[1]).slice(0, 24).map(([f, us]) => `${f.replace(/\?v=[\d.]+/, "")} ${(us / 1e6).toFixed(2)}`).join(" · "); // prettier-ignore
    return `FADEN eigen: ${top(selbst)} | mit allem darunter: ${top(ganz)} | KETTE ${ketten} | LÄNGSTE AUFGABE ${(best[2] / 1e6).toFixed(1)} s: ${aufgabe}`;
}
async function profilAn(T) {
    const c = await T.page.target().createCDPSession().catch(() => null);
    if (!c) return async () => null;
    const an = await Promise.all([c.send("Profiler.enable"), c.send("Profiler.setSamplingInterval", { interval: 1000 })]).then(() => c.send("Profiler.start")).then(() => true, () => false); // prettier-ignore
    return async () => {
        const p = an ? await c.send("Profiler.stop").then((x) => x.profile, () => null) : null;
        await c.detach().catch(() => {});
        return profilGipfel(p);
    };
}
// prettier-ignore
const AUGE_LAGE = () => { const R = r, S = R.state || {}, k = S.camera, pm = S.playerMesh; let g = null, bn = null; try { g = pm ? +globalThis.__gelaendeCore.hoehe(R._gelaende(null), pm.position.x, pm.position.z, true).toFixed(1) : null; const rr = Number.isFinite(S.architectureCullingRadius) ? S.architectureCullingRadius : 150, nR = rr * AnazhRealm.ANKUNFT_NAH_ANTEIL, a = []; R._blockerUmPlatz(pm.position.x, pm.position.z, rr, a); bn = 0; for (const e of a) if (e && e.position && Math.hypot(e.position.x - pm.position.x, e.position.z - pm.position.z) <= nR && R._archImBild(e)) bn++; } catch (e) { bn = bn == null ? "w" : bn; } let wb = null; try { const T3 = globalThis.THREE, fr = new T3.Frustum().setFromProjectionMatrix(new T3.Matrix4().multiplyMatrices(k.projectionMatrix, k.matrixWorldInverse)), v = new T3.Vector3(), kf = S.kronenKarte, kk = kf && kf.kand; wb = 0; for (const e of S.architectures || []) if (e && e._waldDart === true && e.position && fr.containsPoint(e.position)) wb++; if (kk && kf.netz && kf.netz.visible) for (let i = 0; i < kk.n; i++) { if (kf.steht && kf.steht.has(kk.ort[i])) continue; v.set(kk.w[i * 20 + 12], kk.w[i * 20 + 13], kk.w[i * 20 + 14]); if (fr.containsPoint(v)) wb++; } } catch (e) { wb = null; } return { bn, wb, gier: k ? Math.round((k.rotation.y * 180) / Math.PI) : null, y: k ? +k.position.y.toFixed(1) : null, leib: pm ? +pm.position.y.toFixed(1) : null, grund: g, bau: typeof R._reiseBaut === "function" ? R._reiseBaut() : null, lade: typeof R._ladeschirmSteht === "function" ? R._ladeschirmSteht() : null, zoom: !!S._reiseZoom }; }; // eslint-disable-line no-undef
// das Urteil des Auges (rein): je Bild { s, y, lade, zoom, warteMs } → Bilder, Bilder unter dem Ladeschirm (rot), Bilder hinter einem
// langen Bild (gelb, `warteMs` > spaetMs), Höhe des Auges min → max → am Ende
function augeUrteil(L, B = AUGE_BAND) {
    const ys = L.map((q) => q.y).filter(Number.isFinite);
    const rot = new Set(L.map((q, i) => (q.lade ? i : -1)).filter((i) => i >= 0));
    const gelb = new Set(L.map((q, i) => (q.warteMs > B.spaetMs ? i : -1)).filter((i) => i >= 0));
    const halt = Math.max(0, ...L.map((q) => q.warteMs || 0));
    // (platz52 A162, Schöpfer 17.12.: „sehe wie einzeln jeder baum wächst“) DER WALD NACH DER ANKUNFT: ab dem ersten Bild, nach dem
    // weder Zoom noch Ladeschirm mehr steht, zählt jedes Bild, in dem mehr Bäume im Schirm stehen als im vorigen (`wb`: Körper und
    // Kronen der Mitte im Kegel des Auges) — der Ort steht im ersten Bild ganz, Soll 0
    const ab = L.reduce((a, q, i) => (q.zoom || q.lade ? i + 1 : a), 0);
    const W = L.slice(ab).map((q) => q.wb);
    // ein Urteil über das Wachsen braucht Bäume im Blick: steht am Ende keiner, ist „0 von n“ ein falsches Grün — dann nicht geurteilt
    const wEnde = W.filter(Number.isFinite).pop();
    const wald = wEnde > 0 ? W.slice(1).filter((x, i) => Number.isFinite(x) && Number.isFinite(W[i]) && x > W[i]).length : null;
    const waldZ = wald === null ? `Bäume neu nach Ankunft nicht geurteilt: kein Baum im Blick (${W.length ? `${W[0]} → ${W[W.length - 1]}` : "—"})` : `Bäume neu nach Ankunft in ${wald} von ${Math.max(0, W.length - 1)} Bildern (${W[0]} → ${W[W.length - 1]})`; // prettier-ignore
    const zeile = `AUGE ${L.length} Bilder je ${B.ms / 1000} s · ${waldZ} · hinter langem Bild ${gelb.size} (längstes ${(halt / 1000).toFixed(1)} s) · Ladeschirm in ${rot.size} · Auge y ${ys.length ? `${Math.min(...ys)} → ${Math.max(...ys)} → ${ys[ys.length - 1]}` : "—"} m · Zoom in ${L.filter((q) => q.zoom).length} · je Bild s Auge/Leib/Grund/Bauten-nah/Bäume°Gier${L.map((q) => ` ${q.s}:${q.y}/${q.leib}/${q.grund}/${q.bn}/${q.wb}°${q.gier}${q.bau ? "b" : ""}${q.zoom ? "z" : ""}`).join("")}`; // prettier-ignore
    return { n: L.length, lade: rot.size, rot, gelb, haltMs: halt, wald, zeile };
}
// das Raster des Auges (rein): die Kacheln zu `je` je Zeile, rot gerahmt unter dem Ladeschirm, gelb hinter einem langen Bild
function augeRaster(bilder, rot, gelb, h = AUGE_BAND.kachelH, je = AUGE_BAND.je) {
    const RAND = 6, b0 = bilder.find(Boolean); // prettier-ignore
    const w = b0 ? Math.max(1, Math.round((b0.W * h) / b0.H)) : Math.round(h * 1.78);
    const W = RAND + Math.min(je, Math.max(1, bilder.length)) * (w + RAND), H = RAND + Math.max(1, Math.ceil(bilder.length / je)) * (h + RAND); // prettier-ignore
    const u8 = new Uint8Array(W * H * 3).fill(17);
    bilder.forEach((b, j) => {
        const x0 = RAND + (j % je) * (w + RAND), y0 = RAND + Math.floor(j / je) * (h + RAND); // prettier-ignore
        const rahmen = rot.has(j) ? [240, 60, 60] : gelb.has(j) ? [240, 200, 40] : null;
        for (let y = 0; y < h; y++)
            for (let x = 0; x < w; x++) {
                const o = 3 * ((y0 + y) * W + x0 + x);
                const i = b ? 4 * (Math.min(b.H - 1, Math.floor((y * b.H) / h)) * b.W + Math.min(b.W - 1, Math.floor((x * b.W) / w))) : 0;
                const c = rahmen && (x < 4 || y < 4 || x >= w - 4 || y >= h - 4) ? rahmen : b ? [b.u8[i], b.u8[i + 1], b.u8[i + 2]] : [90, 30, 30];
                (u8[o] = c[0]), (u8[o + 1] = c[1]), (u8[o + 2] = c[2]);
            }
    });
    return F.pngRgb(u8, W, H);
}
async function augeDerReise(T, name, B = AUGE_BAND) {
    if (!T.ablage || !T.pngLesen) return async () => null; // ohne Ablage (der Selbsttest) kein Auge
    const SW = require("./strom-wache.cjs");
    const fehler = (e) => ({ fehler: String(e.message).split("\n")[0] });
    const uhr = await T.page.evaluate(SW.uhrHin, { h: B.stunde, nr: null, autor: "auge" }, SW.UHR_BAND).catch(fehler);
    const vp = T.page.viewport() || { width: 1280, height: 720 };
    // nie über das Fenster hinaus: `captureBeyondViewport` (Puppeteer-Standard) stellt je Schuss die Maße des Fensters um — die Leinwand
    // baut ihre Ziele neu, die zeitliche Auflösung verliert ihre Geschichte (OMEN 17.12.: der Akt hielt 60 s, längstes Bild 15267 ms)
    const clip = { x: 0, y: 0, width: vp.width, height: vp.height, scale: B.massstab };
    const shot = { clip, captureBeyondViewport: false };
    const [t0, L, P] = [Date.now(), [], []];
    let offen = false; // ein Schuss zur Zeit: hält ein Bild die Seite, stauen sich keine Schüsse dahinter (der lange Schuss IST das Zeugnis)
    const schuss = () => {
        const i = P.length, t = Date.now(), datei = T.ablage(`${name}-${i}.png`); // prettier-ignore
        if (offen || i >= B.max || T.abgebrochen()) return;
        offen = true;
        P.push(
            Promise.all([T.page.evaluate(AUGE_LAGE).catch(() => null), T.page.screenshot({ path: datei, ...shot }).then(() => datei, () => null)]).then(([lage, d]) => {
                L[i] = { s: +((t - t0) / 1000).toFixed(1), ...(lage || {}), warteMs: Date.now() - t, datei: d };
                offen = false;
            })
        );
    };
    schuss();
    const takt = require("timers").setInterval(schuss, B.ms);
    return async (behalten = true) => {
        require("timers").clearInterval(takt);
        await Promise.all(P);
        const zurueck = uhr && !uhr.fehler ? await T.page.evaluate(SW.uhrZurueck, uhr).catch(fehler) : null;
        const Lz = L.filter(Boolean);
        const bilder = Lz.map((q) => pngAn(T, q.datei));
        for (const q of Lz) if (q.datei) require("fs").rmSync(q.datei, { force: true });
        if (!behalten || !Lz.length) return null;
        const u = augeUrteil(Lz, B);
        const d = T.ablage(`${name}-streifen.png`);
        require("fs").writeFileSync(d, augeRaster(bilder, u.rot, u.gelb, B.kachelH, B.je));
        const stunde = uhr && uhr.fehler ? `Stunde ROT ${uhr.fehler}` : `Stunde ${B.stunde}${zurueck && zurueck.fehler ? ` · Uhr zurück ROT ${zurueck.fehler}` : ""}`; // prettier-ignore
        return { datei: d, zeile: `${u.zeile} · ${stunde}`, n: u.n, lade: u.lade, haltMs: u.haltMs, bilder: Lz.map(({ s, y, lade, zoom, warteMs }) => [s, y, lade ? 1 : 0, zoom ? 1 : 0, warteMs]) }; // prettier-ignore
    };
}
async function satz(T, b) {
    const nein = satzPruefen(b.satz);
    if (nein) return { fehler: `satz: ${nein}` };
    const t0 = Date.now();
    const auge = await augeDerReise(T, `satz-${T.port}-auge`);
    const faden = T.ablage ? await profilAn(T) : async () => null;
    const e = (await T.page.evaluate(SATZ_LAUF, [b.satz.trim(), 1000 * SATZ_BAND.laufS]).catch((x) => ({ fehler: String(x.message).split("\n")[0] }))) || { fehler: "die Seite antwortete nicht" }; // prettier-ignore
    if (e.fehler) {
        await Promise.all([auge(false), faden()]);
        T.log(`satz „${b.satz}“ → VERWEIGERT ${e.fehler}`);
        return { satz: e, fehler: `satz: ${e.fehler}` };
    }
    const absage = (e.zeilen || []).find((z) => SATZ_ABSAGE.test(z.k || ""));
    const steht = absage ? null : await reiseSteht(T, { datei: b.datei, warteS: Math.max(1, WEGE_BAND.warteMaxS - e.laufS) });
    const tSteht = Date.now();
    // das Auge sieht nach dem Stand noch `nachS` weiter: was danach im Schirm neu erscheint (ein Baum, der einzeln wächst), steht im Streifen
    if (!absage) await new Promise((ja) => require("timers").setTimeout(ja, 1000 * AUGE_BAND.nachS));
    const gipfel = await faden();
    const A = await auge(!absage);
    if (A) e.auge = { zeile: A.zeile, n: A.n, lade: A.lade, bilder: A.bilder };
    const n = steht ? await T.page.evaluate(SATZ_NACH).catch(() => null) : null; // die Zeilen nach der Frist (Ort und Akt) und die Lage am Stand
    if (n && "nachher" in n) Object.assign(e, { zeilen: n.zeilen, nachher: n.nachher }); // die stehende Welt ohne Spieler heißt null, nie die Lage mitten im Wechsel
    // (platz3 A162) STEHT NUR, WAS STEHT: am Deckel von `reiseSteht` ist ein Term noch offen — bis hier schrieb der Griff die verstrichene
    // Zeit als „steht nach 21.7 s“, während `_weltbildLuecken` boden 18 · reise · zeichnung 9 offen nannte (Koordinator :4496 16.12. 07:05)
    const stand = !!steht && !steht.deckel && !(steht.offen && steht.offen.fehler);
    // (platz52 A162) DIE ZAHL DES STANDS TRÄGT NUR, WAS STAND: `stehtS` druckt jeder Leser als „steht nach n s“ (der Griff `satz`,
    // werkbank-schau-selbsttest.cjs:82) — am Deckel hieß die Reise heim an OMEN 18.12. „steht nach 26,2 s“ bei boden 39 · pflanzung 79
    // offen (Probe 250 ms, die Kacheln schlossen 29 s später). Offen heißt die Zeit `offenS`, und die Zeile nennt den Term beim Namen
    const S = +((tSteht - t0) / 1000).toFixed(1);
    Object.assign(e, { stehtS: stand ? S : null, offenS: stand ? null : S, steht: stand, offen: steht ? steht.offen : null, bild: steht ? steht.datei || null : null }); // prettier-ignore
    if (steht && !stand) e.zeilen = [{ k: "stand", t: satzStandZeile(S, steht) }, ...(e.zeilen || [])];
    // der Streifen reist zum Rufer: der Griff druckt die Zeilen, `griffBild` liest das erste `BILD <pfad>` (wacheBefehl → rufDatei)
    if (A) e.zeilen = [...(e.zeilen || []), { k: "auge", t: `BILD ${A.datei} · ${A.zeile}` }];
    // die Glieder des Baus (`_reiseGlieder`, netz-portal.js `_ortTausch`) und ihr längstes Stück am Faden (`_uhr.gliedMax`): was in den
    // Sekunden der Reise baut, steht beim Namen in der Antwort (A162, Tür 24 → 8 s)
    const gl = steht ? await T.page.evaluate(REISE_GLIEDER).catch(() => null) : null;
    if (gl) e.zeilen = [...(e.zeilen || []), { k: "glieder", t: gl }];
    if (gipfel) e.zeilen = [...(e.zeilen || []), { k: "faden", t: gipfel }];
    const zeuge = absage ? `das Spiel sagte ab: ${absage.t}` : satzReisteNicht(e);
    const bleibt = (e.zeilen || []).find((z) => SATZ_BLEIBT.test(z.k || ""));
    if (bleibt) e.bleibt = bleibt.t;
    T.log(`satz „${b.satz}“ → ${e.satz} · ${(e.vorher || ["-"]).join(",")} → ${(e.nachher || ["-"]).join(",")} · ${satzStandZeile(e.stehtS, steht)}${A ? ` · ${A.zeile}` : ""}${zeuge ? ` · ROT ${zeuge}` : bleibt ? ` · BLEIBT ${bleibt.t}` : ""}`); // prettier-ignore
    return Object.assign({ satz: e }, A ? { datei: A.datei, tuer: tuerName(T) } : {}, zeuge ? { fehler: `satz: ${zeuge}` } : {});
}

// DIE PACHT DER TÜR (A48, GLIED D9/Schlange): das Paar eines Machers — Vorher, Tausch, Ankunft, Nachher, Zurück — ist EIN Glied der
// Reihe. Bis hier wählte `tuerWahl` je AKT, also trat zwischen Tausch und Nachher ein fremder Tausch oder Sprung ein (11.12. 17:10–17:40:
// drei verlorene Nachher — 139 Würfe in fremder Blickrichtung, 1785 Würfe nach fremdem Sprung, ein Bild 12,8 s im fremden Kaltaufbau).
// Tausch, Sprung oder `paar auf` eines Machers öffnen die Pacht, jeder eigene Akt verlängert sie um die Gnade, `tausch --zurueck`,
// `paar zu` oder die Frist schließen sie; ein fremder Akt wartet dahinter und liest Halter und Rest (`/akt` glied, die Wache).
// Quelle: Gray & Cheriton 1989 (SOSP, Leases): ein Schreiber wartet höchstens die Frist der Pacht, kurze Fristen (10 s) nahezu optimal.
// (platz8 A159, Koordinator 16.12.: „/probe wartet auf das Paar von platz8 … Rest ≤ 89 s“, platz5 wartete 549 s) DAS PAAR IST KEINE
// RESERVIERUNG AUF VERDACHT: die Gnade galt 90 s nach jedem Akt, auch wenn kein Prozess des Autors mehr lief — jetzt trägt sie nur den
// Prozess, der seine Akte am Stück fährt (der nächste Ruf folgt in ms); wer in zwei Befehlen fährt, stellt sich zweimal an.
// Soll leere Tür je Paar ≤ 1 s (Gray & Cheriton 1989: kurze Fristen kosten den Halter nur die Erneuerung, nie den Wartenden)
const PAAR_BAND = Object.freeze({ gnadeS: 1, fristS: 240, wartenMittelS: 120, verlorenJeStunde: 0, leerS: 1, alt: Object.freeze({ gnadeS: 90, fristS: 240 }) }); // prettier-ignore
const GLIED_MACHER = /^[a-z][a-z-]*\d+[a-z]?$/i; // platz6, werkzeug1, tuer11 — nie folge, uebergabe, werkbank, koordinator
// dieselben wie TUER_IMMER_VORN: die Tür selbst und ihre Folge gehen nie hinter ein Paar — (A134 platz5, Koordinator 14.12. 21:28) der Kopf
// der Linie ist die Voraussetzung jedes Griffs, kein Griff unter vielen: hinter einem Paar wartete die Folge bis zur Frist (240 s), die Tür
// stand so lange hinter der Linie, und die Hand wies jeden Griff ab (Kubernetes 2024: ein Knoten bleibt NoSchedule, bis er Ready meldet)
// (platz8, A134) dazu die Stimmen der Heilung (`weltTat`: schwarz · ankunft · vorhang, `zugOhneRuferTat`: tuer) — der Rücktausch des
// Heil-Falls geht vor jede Reihe und jedes Paar (`HEIL_VORN`, werkbank-ankunft-still-selbsttest.cjs)
const GLIED_IMMER = new Set(["uebergabe", "werkbank", "folge", "schwarz", "ankunft", "vorhang", "tuer"]);
const gliedOffen = (g, jetzt) => !!g && jetzt < g.bis;
// (A53) `/satz` ist ein Akt an der Welt wie Tausch und Sprung: `weltReisen` (werkbank-blick-befehl.cjs) reist per „reise B L“, die Pacht hält bis zum Paar
const gliedAendert = (a) => a.weg === "/tausch" || a.weg === "/satz" || /^\/reise/.test(a.weg || "");
// das Glied NACH dem Ende eines Akts (eine reine Funktion: altes Glied, der Akt { autor, weg, zurueck, zu }, die Uhr in ms)
function gliedNach(glied, akt, jetzt, band = PAAR_BAND) {
    const g = gliedOffen(glied, jetzt) ? glied : null;
    const autor = akt && akt.autor;
    if (!autor || akt.tuer) return g; // ein Tausch am Code der Tür (`b.tuer`) ändert die Welt nicht
    if (g && g.autor === autor) {
        if (akt.zu || (akt.weg === "/tausch" && akt.zurueck)) return null;
        return { ...g, bis: Math.min(g.seit + band.fristS * 1000, jetzt + band.gnadeS * 1000), akte: g.akte + 1 };
    }
    const oeffnet = GLIED_MACHER.test(autor) && !akt.zu && !akt.zurueck && (gliedAendert(akt) || akt.weg === "/paar");
    return !g && oeffnet ? { autor, seit: jetzt, bis: jetzt + band.gnadeS * 1000, akte: 1, weg: akt.weg } : g;
}
// DAS GLIED FÄLLT MIT SEINEM MACHER (platz8, A134; OMEN 14.12.: `glied platz4 /tausch` hielt die Tür 187 s, nachdem sein Agent endete —
// die Pacht kannte nur Gnade und Frist, nie das Urteil tot/lebt, scripts/lib/platz-leben.cjs). `ende` { um, grund } kommt als Wort
// (`/schritt lande`: Landung, `schritt A`, `platzEnde` des Wächters) oder als Urteil seines Transkripts (`platzEndeGrund`, geweckt lebt
// er wieder) — die Pacht fällt mit dem Wortlaut des Grunds, auch wenn seine letzten Akte sie bis zur Frist trugen. Die Tür fragt, solange
// einer hinter der Pacht wartet, je `pruefMs`. Quelle: Gray & Cheriton 1989 (SOSP, Leases): stirbt der Halter, endet seine Pacht spätestens mit ihrer
// Frist — weiß der Verwalter den Tod, gibt er sie sofort frei; Kubernetes Node Lease 2024: Erneuerung 10 s → Soll ≤ 15 s nach dem Ende
const GLIED_ENDE = Object.freeze({ pruefMs: 10e3, sollS: 15 });
function gliedEndet(glied, ende, jetzt) {
    if (!gliedOffen(glied, jetzt) || !ende || !ende.grund) return null;
    return `GLIED FÄLLT: die Pacht von ${glied.autor} (${String(glied.weg || "/?").slice(1)}, seit ${Math.round((jetzt - glied.seit) / 1000)} s, Rest ${Math.ceil((glied.bis - jetzt) / 1000)} s) gibt Tür und Dateien frei — ${ende.grund}`; // prettier-ignore
}
// DER LESER GEHT VOR (A60): ein Bild, ein Blick, ein Schirm, ein erklärtes Lese-eval ändern die Welt nicht (die Sicht und die Uhr gehen
// zurück, `UHR_WEG`) — die Pacht hält nur Schreiber; vorher wartete ein `bild` 149,9 s hinter dem Paar von werkzeug2 (75–90 s) und zwei
// fremden Tauschen (≥ 16 s). Die Schau (das ferne Bild) reist und baut kalt: sie ist ein Schreiber — AUSSER der Schau des Auto-Ziels
// (A127, `bild --wo <ding>`, werkbank-blick-befehl.cjs amOrt: „schau auto-ziel“): sie hält das Heim (`_stromHalten`), stellt Spieler, Blick
// und Uhr zurück und baut daheim nichts neu — ein Leser; vorher wartete sie 42,8–191,8 s Frage bis Bild hinter fremden Paaren (Frist 240 s).
// Ob sie das Heim wirklich hielt, sagt ihr Nerv `leserSchauHaelt` am Ende jeder Schau.
// Quelle: Gray & Cheriton 1989 (SOSP, Leases): Leser lesen ohne Warten auf die Pacht, Schreiber warten ihre Frist; Soll Lese-Wartezeit ≤ 10 s.
const REIHE_BAND = Object.freeze({ leserWartetS: 10, paarMs: 1000 });
const LESE_SCHAU = /^schau auto-ziel\b/;
// DIE EINE FRIST DES SCHUSSES (A60; Gray & Cheriton 1989: eine Frist ist länger als der längste legitime Halter und endet vor dem Recht,
// das sie trägt — hier die Tür, 60 s): bis hier zählten zwei Uhren gegeneinander — die Erst-Zeichnung wartete 120 s ohne Fortschritt
// (ausgabe-aufnahme `erstRuhe`), die Tür beendete den Akt nach 60 s, und die Frist des Schusses (`__bildBisUm`) stand nur an der
// lebenden Welt scharf: an der Tür der OMEN riss jedes Bild an B20 bei 60,8 s, die Seite wartete auf „spiegel 15“, PNG 0 von 1.
// Jetzt gilt EINE Frist, aus der Restfrist des Rufers abgeleitet (Fristen pflanzen sich fort, nie wachsen sie): schussMs = min(Schuss,
// Rest − Reserve); scharf an JEDER Welt, `--ist` (die Tafel) wartet auf Ruhe bis an dieselbe Grenze. Reserve = Rückgabe + PNG + Weg
// `getragen` (platz3 B3d): die Schau trug ihr Plateau schon (`SCHAU_RUHT`) — ihr Schuss wartet keine zweite Ruhe (am Hang 4 s auf „Bauten 1 · Leute 1“).
// Die Frist steht dabei SCHARF (1 ms, `getragenMs`), nie aus: `ruheMs` 0 schaltet den Schuss auf die strenge Ruhe der ganzen Welt
// (ausgabe-aufnahme `__weltStehtNach`, dann der Wurf) — am Hang warf `bild` so „DIE WELT STEHT NICHT … Welt-Regung“ nach 0,6 s, PNG 0 von 1
// `ankunftMs` (A118, Glied D9 Ankunft/Schlange): die Ruhe-Frist zählt ab dem letzten FORTSCHRITT im Blick (Boden · Bauten · Auge,
// `_ankunftOffen`), die Grenze der Ankunft ist Nielsens 10 s (1993, 5.5: die Aufmerksamkeit) — bis hier schnitt die Ruhe nach 4 s, was
// noch ankam, und das Bild nahm GRÜN ab (4496: „Bauten offen“ nach 4,1 s, Ruf 8,4 s)
// DIE FRIST IST EINE FUNKTION DES GERÄTS (platz6 A134, Koordinator 14.12. 21:29: an OMEN :4851 kam nach `schau … -- bild` viermal kein
// Bild, „auge 1 seit 5,6 s — die Ruhe-Frist schnitt“, das Gerät zeichnete bis 941 ms je Bild): eine Frist in ms allein sieht an einem
// Bild von 941 ms vier Bilder — die Ankunft hatte keine Gelegenheit zu fallen. Die Ruhe schneidet erst, wenn seit dem letzten
// FORTSCHRITT im Blick `ruheMs` UND `ruheTakte` Bilder vergingen, die Grenze erst nach `ankunftMs` UND `ankunftTakte` Bildern ab der
// Pose — an 60 Hz sind 4 s 240 Bilder, die Takte greifen nie, an OMEN (941 ms) ruht sie 9,4 s und grenzt 23,5 s; nie über `kappeMs`
// (die Restfrist des Rufers abzüglich Reserve, Gray & Cheriton 1989). Band: Android vitals (Google 2019, „frozen frames“: ein Bild über
// 700 ms ist eingefroren — darüber trägt keine Frist in ms) · Nielsen 1993 (10 s an der Referenz) · Takte im Verhältnis 4 : 10 der ms
const BILD_FRIST_BAND = Object.freeze({ ruheMs: 4000, schussMs: 8000, ankunftMs: 10000, reserveMs: 12000, mindestMs: 1000, getragenMs: 1, ruheTakte: 10, ankunftTakte: 25, kappeOhneRestMs: 5 * 60000 }); // prettier-ignore
// DIE FRIST DES RUFERS (platz51, Koordinator 18.12. 09:13; gRPC Deadlines: Rest − verstrichene Zeit in jeden inneren Ruf): `bisMs` ist der
// Rest bis zur Frist, die der Rufer dem Bild gab (die Fahrt je Schritt, fahrt.cjs schrittBis) — es gilt der kleinere Rest; bis hier kappte
// der Rest des AKTS die Ankunft eines Schritts der Fahrt (127,9 s auf einen rieselnden Boden, 2 von 3 Schritten nicht gefahren)
function bildFrist({ lebt, ist, restMs, getragen, bisMs } = {}) {
    const B = BILD_FRIST_BAND;
    const rest = Number.isFinite(restMs) ? Math.max(0, restMs) : Infinity;
    const grenze = Math.max(B.mindestMs, rest - B.reserveMs);
    const schussMs = Math.round(ist ? (Number.isFinite(grenze) ? grenze : B.kappeOhneRestMs) : Math.min(B.schussMs, grenze));
    // die Ankunft endet so, dass der Schuss noch vor der Frist des Rufers steht (bisMs − Schuss); die Reserve des Akts gilt nur dem Akt
    const kappe = Math.min(grenze, Number.isFinite(bisMs) ? Math.max(B.mindestMs, bisMs - schussMs) : Infinity);
    const ruheMs = getragen && !ist ? B.getragenMs : lebt && !ist ? Math.min(B.ruheMs, schussMs) : 0;
    const wartet = !!(lebt && !ist && !getragen);
    const ankunftMs = wartet ? Math.round(Math.max(ruheMs, Math.min(B.ankunftMs, kappe))) : ruheMs;
    const [ruheTakte, ankunftTakte] = wartet ? [B.ruheTakte, B.ankunftTakte] : [0, 0];
    const kappeMs = Math.round(Number.isFinite(kappe) ? kappe : B.kappeOhneRestMs);
    return { ruheMs, schussMs, ankunftMs, ruheTakte, ankunftTakte, kappeMs, restMs: Number.isFinite(rest) ? Math.round(rest) : null, bisMs: Number.isFinite(bisMs) ? Math.round(bisMs) : null }; // prettier-ignore
}
// DIE ANKUNFT DER SCHAU IST DAS AUGE (platz3 12.12., Schlange B3d, Glied D9 Ankunft/Schlange): `bild` an der Hang-Pose kehrte nach
// 27,4 s zurück — hin 12,3 s wartete `umstellen` den GANZEN Ring (bis 12) und die Ruhe der Welt, danach wartete die Schau ihr Plateau
// über das, was die Ankunft im Blick offen hat (`SCHAU_RUHT` über `_ankunftOffen`, 2,1 s), dann der Schuss seine Ruhe (4 s): drei Uhren
// für EINE Ankunft. Eine Schau stellt nur (`ring` und `ruhe` aus), ihr Plateau ist die Ankunft; ein Ort (Spec, Messbedingung) und ein
// bloßes `umstellen` warten wie bisher. Band: Nielsen 1993 (Usability Engineering, 5.5: 10 s hält die Aufmerksamkeit); Epic Games
// 2022 (World Partition: die Quelle ist da, wenn die Zellen in IHREM Ladekreis stehen, nicht die ganze Welt)
const SCHAU_BAND = Object.freeze({ grenzeS: 10 });
// `ring: false` — weder der volle Ring noch die Ruhe der Welt; `speicher: false` — der Halt einer Schau ist keine Reise: sie kehrt heim
// (`_stromHalten`), ihr Akt bucht seinen Speicher wie jeder (`speicherZeile`); bis hier sammelte jeder Halt zweimal den Collector in
// Seite und allen Workern (`speicherGehalten`, Deckel 5 s + Heap 3 s), vier Lesungen je Schau — hin 8,3 · zurück 5,4 s am Hang
const schauAnkunft = (last) => {
    const halt = !!(last && last.schau && !last.ort);
    return { ring: !halt, speicher: !halt };
};
// NERV schauHaelt (O(1), am Ende jeder Schau auf ihren Gliedern, die sie ohnehin zählt): die Schau hielt länger als die Grenze —
// das längste Glied beim Namen, mit der Schau davor an derselben Tür (`vorherS`), still bis zum Bruch
function schauHaelt(aus, vorherS) {
    if (!aus || !Number.isFinite(aus.schauS) || aus.schauS <= SCHAU_BAND.grenzeS) return null;
    const g = [["hin umstellen", aus.hin, "umstellenS"], ["hin warten", aus.hin, "wartS"], ["am Ding", aus.nah, "umstellenS"], [aus.innenWeg || "innen", aus, "innenS"], ["zurück umstellen", aus.zurueck, "umstellenS"], ["zurück warten", aus.zurueck, "wartS"]].filter(([, x, k]) => x && Number.isFinite(x[k])); // prettier-ignore
    const [n, x, k] = g.reduce((a, b) => (b[1][b[2]] > a[1][a[2]] ? b : a), g[0] || ["?", { s: 0 }, "s"]);
    return `NERV schauHaelt: die Schau ${aus.ziel || "?"} hielt ${Number.isFinite(vorherS) ? `${vorherS} → ` : ""}${aus.schauS} s (Schwelle ${SCHAU_BAND.grenzeS} s, Nielsen 1993), das längste Glied ${n} ${x[k]} s · Täter scripts/lib/tuer-wege.cjs schauAnkunft (das Warten der Schau, werkbank-starte.cjs umstellen)`; // prettier-ignore
}
// NERV bildFristHaelt (O(1), am Ende eines Bild-Akts): der Schuss hielt die Tür länger, als seine Frist und die Reserve erlauben — die
// Frist der Seite griff nicht (eine zweite Uhr hielt), still bis zum Bruch
// DAS BILD DES GRIFFS (platz6, A134): SEHEN ist nicht BEWEISEN — der Griff nennt sein Bild als `BILD <pfad>` · `BLICK <tür> <pfad>`,
// die rote Abnahme als `ROT-Bild <pfad>` (werkbank-starte: `*-rot.png` neben seinem `.abnahme.json` mit dem Urteil ROT). Beide reisen
// zum Rufer (`wacheBefehl` → `rufDatei`), das Urteil reist im Beleg mit: an OMEN sah der Macher nach einem Sprung 4 von 4 Bildern nicht
function griffBild(aus, err) {
    const z = /^\s*(?:BILD|BLICK)\b[^\n]*?\s(\S+\.(?:png|jpe?g))(?:\s|$)/m.exec(String(aus || ""));
    if (z) return { pfad: z[1], rot: false };
    const r = /ROT-Bild (\S+\.png)/.exec(`${aus || ""}\n${err || ""}`);
    return r ? { pfad: r[1], rot: true } : null;
}

function bildFristHaelt(a, dauerMs) {
    if (!a || !/^\/bild$/.test(a.weg || "") || !a.frist || !Number.isFinite(dauerMs)) return null;
    // die Ankunft eines langsamen Geräts wartet ihre Takte bis an die Kappe (`kappeMs`): auch sie ist Frist, keine zweite Uhr
    const grenze = Math.max(a.frist.schussMs, a.frist.ankunftTakte ? a.frist.kappeMs || 0 : 0, a.frist.ankunftMs || 0) + BILD_FRIST_BAND.reserveMs; // prettier-ignore
    return dauerMs > grenze ? `NERV bildFristHaelt: Akt ${a.nr || "?"} (${a.autor} · ${a.weg}) hielt ${(dauerMs / 1000).toFixed(1)} s, die Frist des Schusses war ${(a.frist.schussMs / 1000).toFixed(1)} s (Grenze ${(grenze / 1000).toFixed(1)} s, Gray & Cheriton 1989: die Frist endet vor dem Recht der Tür) — eine zweite Uhr hielt den Schuss · Täter scripts/lib/ausgabe-aufnahme.cjs erstRuhe (bildFrist, scripts/lib/tuer-wege.cjs)` : null; // prettier-ignore
}
// DER LESER DER PACHT (A60): was an der Tür wirklich ankommt — `/bild`, `/schirm`, das Lese-eval und der Blick, der als `/eval` mit dem Namen
// `blick-spieler` kommt (werkbank-blick-befehl.cjs rufe, Akt-Zeile „eval blick-spieler“; seine Uhr geht vor der Antwort zurück); einen Weg
// `/blick` gibt es an der Tür nicht — Gray & Cheriton 1989: die Pacht (10 s) hält nur Schreiber, Leser lesen ohne Warten
const LESE_EVAL = /^eval blick-spieler\b/;
const gliedLiest = (a) => !!a && (/^\/(bild|schirm)$/.test(a.weg || "") || (a.weg === "/eval" && (a.art === "liest" || LESE_EVAL.test(a.was || ""))) || (a.weg === "/schau" && LESE_SCHAU.test(a.was || ""))); // prettier-ignore
// NERV leserSchauHaelt (die Ratsche der Lese-Schau, O(1) auf dem, was jede Schau ohnehin zählt: `zurueckRot`, `haltRot`, `heimHalt`):
// die Schau ging als Leser an einer Pacht vorbei und hielt das Heim nicht — ein Bau des Heims fiel oder kam neu, oder der Rückweg brach;
// dann sah der Halter der Pacht eine fremde Welt. Schwelle 0 Bauten (der Halt hält jeden, gelaende-fern.js `_stromHeim`), Gray & Cheriton 1989
function leserSchauHaelt(akt, aus) {
    if (!gliedLiest(akt) || akt.weg !== "/schau" || !aus) return null;
    const b = aus.heimHalt && aus.heimHalt.bauten;
    const bruch = aus.zurueckRot || aus.haltRot || (aus.heimHalt && aus.heimHalt.fehlt) || (b && (b.gehalten < b.vorher || b.neu > 0) && `Bauten des Heims ${b.vorher} → gehalten ${b.gehalten}, neu ${b.neu}`); // prettier-ignore
    return bruch ? `NERV leserSchauHaelt: Akt ${akt.nr || "?"} (${akt.autor} · ${akt.was}) ging als Leser an der Pacht vorbei und hielt das Heim nicht: ${String(bruch).slice(0, 160)} (Schwelle 0 Bauten, Gray & Cheriton 1989: ein Leser ändert nichts) · Täter scripts/lib/werkbank-blick-befehl.cjs amOrt (der Name „auto-ziel“, scripts/lib/tuer-wege.cjs LESE_SCHAU)` : null; // prettier-ignore
}
// die Wahl des Nächsten: die Tür selbst vorn, dann der erste Leser (er hält die Tür Sekunden, kürzester Akt zuerst), offen dann nur der
// Halter, sonst die Reihe wie bisher (`wahl` = tuerWahl); -1 heißt: die Tür wartet bis `glied.bis` (der Rufer stellt die Uhr)
// (platz8, A134) wer hinter einem lebenden Halter wartet (`a.wartet`, werkbank-starte.cjs tuerWeiter), steht nicht zur Wahl — die Wahl
// läuft über die übrigen, ihr Index zählt in der ganzen Reihe
function gliedWahl(reihe, letzter, glied, jetzt, wahl) {
    if (reihe.some((a) => a.wartet)) {
        const frei = reihe.filter((a) => !a.wartet);
        const i = frei.length ? gliedWahl(frei, letzter, glied, jetzt, wahl) : -1;
        return i < 0 ? -1 : reihe.indexOf(frei[i]);
    }
    if (!reihe.length) return -1;
    if (GLIED_IMMER.has(reihe[0].autor)) return 0;
    const leser = reihe.findIndex(gliedLiest);
    if (leser >= 0) return leser;
    if (!gliedOffen(glied, jetzt)) return wahl(reihe, letzter);
    return reihe.findIndex((a) => !a.autor || a.autor === glied.autor || GLIED_IMMER.has(a.autor));
}
// DAS BUCH DER REIHE (A60, reine Funktion): jeder Wartende bucht die Zeit seit seiner letzten Buchung auf den, der ihn hielt — den Halter
// der Tür („<Macher> <Akt>“), sonst die fremde Pacht („<Macher> Paar“), sonst die Tür selbst; gerufen, bevor Halter oder Pacht wechseln
// (A60) die Pacht endet an `glied.bis` ohne Ereignis — die Uhr der Reihe weckt sie danach (werkbank-starte.cjs tuerGliedUhr): die Spanne
// bis `bis` gehört dem Paar, nur der Rest der Tür (vorher buchte das Erwachen die ganze Wartezeit hinter dem Paar auf „Tür“, 69,0 s)
function reiheBuchen(reihe, halter, glied, jetzt) {
    const paar = glied && glied.autor && !halter ? glied : null;
    const buche = (a, grund, ms) => ms > 0 && ((a.halterMs = a.halterMs || {}), (a.halterMs[grund] = (a.halterMs[grund] || 0) + ms));
    for (const a of reihe) {
        const von = a.gebucht || a.ankunft || jetzt;
        a.gebucht = jetzt;
        if (jetzt <= von) continue;
        if (a.wartet) buche(a, a.wartet.grund, jetzt - von); // (A134) die Zeit hinter einem lebenden Halter gehört ihm, nie der Tür
        else if (halter) buche(a, `${halter.autor} ${String(halter.weg || "/?").slice(1)}`, jetzt - von);
        else if (paar && paar.autor !== a.autor && paar.bis > von) {
            const bis = Math.min(jetzt, paar.bis);
            buche(a, `${paar.autor} Paar`, bis - von);
            buche(a, "Tür", jetzt - bis);
        } else buche(a, "Tür", jetzt - von);
    }
}
// die Zeile jeder Antwort: „Reihe X s · Halter <Macher> <Akt>“ — der größte Posten des Buchs, „frei“ ohne Wartezeit
function reiheZeile(warteMs, halterMs) {
    const [grund] = Object.entries(halterMs || {}).sort((x, y) => y[1] - x[1])[0] || [];
    return `Reihe ${(Math.max(0, warteMs || 0) / 1000).toFixed(1).replace(".", ",")} s · Halter ${grund && warteMs >= 100 ? grund : "frei"}`;
}
// (rein; platz1, A60) DIE ZEILE AM RUFER: die Antwort eines Akts (sie trägt `akt` und `wirkung`, werkbank-starte.cjs Antwort der Tür) nennt
// „TÜR Reihe X s · Halter …“; trägt sie keine, ist das der Nerv — Band: Gray & Cheriton 1989, eine Pacht nennt ihren Halter
function reiheAntwort(o) {
    if (!o || o.akt == null) return null;
    if (typeof o.reihe === "string") return { zeile: `TÜR ${o.reihe}` };
    return typeof o.wirkung === "string" ? { nerv: `NERV reiheAntwort: die Antwort des Akts ${o.akt} trägt keine Reihe (Soll 1 Zeile je Akt, Gray & Cheriton 1989) — Täter scripts/lib/werkbank-starte.cjs tuerWeiter (a.reihe)` } : null; // prettier-ignore
}
// NERV reiheHaelt (O(1) je Posten, am Eintritt eines Akts): ein Leser bezahlte eine fremde Pacht — die Wahl hielt ihn hinter dem Paar
function reiheHaelt(a) {
    if (!gliedLiest(a) || !a.halterMs) return null;
    const paar = Object.entries(a.halterMs).find(([g, ms]) => / Paar$/.test(g) && ms > REIHE_BAND.paarMs);
    return paar ? `NERV reiheHaelt: Akt ${a.nr || "?"} (${a.autor} · ${a.weg}) wartete ${(paar[1] / 1000).toFixed(1)} s hinter der Pacht von ${paar[0].replace(/ Paar$/, "")} (Schwelle ${REIHE_BAND.paarMs} ms; Gray & Cheriton 1989: die Pacht hält nur Schreiber) · Täter scripts/lib/tuer-wege.cjs gliedWahl` : null; // prettier-ignore
}
// DIE GRENZE DES LESERS (platz8 A134, Koordinator 15.12. 04:55: an der OMEN :4851 wartete eine Lesung 201 s in der Reihe hinter fremden
// Zügen und riss dann die Frist des Rufers, die Seite lud frisch): der Leser geht an Pacht und wartenden Schreibern vorbei (`gliedWahl`),
// doch hinter einem LAUFENDEN fremden Halter (Tausch, Probe, Reise, Neu-Laden) oder einer Tür ohne Seite stand er stumm bis zur Frist.
// Jetzt (rein): wartete ein Leser `leserWartetS` und hält ihn ein Fremder oder niemand, kehrt er mit dem Halter beim Namen zurück —
// sein eigener Halter hält ihn weiter (sein Zug ist seine Ordnung). Band: Gray & Cheriton 1989 (SOSP, Leases): Lese-Wartezeit ≤ 10 s
function leserGrenze(a, halter, jetzt) {
    if (!gliedLiest(a) || !Number.isFinite(a.ankunft) || jetzt - a.ankunft < REIHE_BAND.leserWartetS * 1000) return null;
    if (halter && halter.autor === a.autor) return null;
    const s = (ms) => `${Math.round(ms / 1000)} s`;
    const wer = halter ? `${halter.autor} · ${halter.was || halter.weg} (Akt ${halter.nr}, hält seit ${s(jetzt - (halter.seit || halter.ankunft || jetzt))})` : `${reiheZeile(jetzt - a.ankunft, a.halterMs).replace(/^Reihe [^·]+· /, "")} (kein Akt hält, die Tür wartet)`; // prettier-ignore
    return `LESER WARTET NICHT: Akt ${a.nr || "?"} (${a.autor} · ${a.was || a.weg}) stand ${s(jetzt - a.ankunft)} in der Reihe hinter ${wer} — die Tür nahm ihn heraus (Schwelle ${REIHE_BAND.leserWartetS} s, Gray & Cheriton 1989); frag nach dem Halter neu oder sprich ihn: \`wort --an ${halter ? halter.autor : "koordinator"} "…"\``; // prettier-ignore
}
const gliedBild = (g, jetzt) => (gliedOffen(g, jetzt) ? { autor: g.autor, weg: g.weg, akte: g.akte, seitS: Math.round((jetzt - g.seit) / 1000), restS: Math.ceil((g.bis - jetzt) / 1000) } : null); // prettier-ignore
// NERV gliedHaelt (O(1), am Eintritt jedes Akts): ein fremder Akt tritt in eine offene Pacht — die Wahl brach das Paar
function gliedHaelt(glied, akt, jetzt) {
    if (!gliedOffen(glied, jetzt) || !akt || !akt.autor || akt.autor === glied.autor || GLIED_IMMER.has(akt.autor) || gliedLiest(akt)) return null;
    return `NERV gliedHaelt: Akt ${akt.nr || "?"} (${akt.autor} · ${akt.weg || "?"}) trat in das offene Paar von ${glied.autor} (Rest ${Math.ceil((glied.bis - jetzt) / 1000)} s, Frist ≤ ${PAAR_BAND.fristS} s, Gray & Cheriton 1989) — sein Nachher sieht eine fremde Welt · Täter scripts/lib/werkbank-starte.cjs tuerWeiter (gliedWahl, scripts/lib/tuer-wege.cjs)`; // prettier-ignore
}
// der Weg `/paar` (auf | zu): die Pacht selbst hält die Tür (`gliedNach` am Ende des Akts), der Weg nennt ihren Stand
async function paar(k, b) {
    return { paar: b && b.zu ? "zu" : "auf", autor: (k.akt && k.akt.autor) || null };
}
// DER WERKTISCH (node, ms): die Reihe vom 11.12. 17:10–17:40 nachgespielt — drei Macher, Denkzeit zwischen ihren Akten; ohne Pacht
// tritt ein fremder Tausch oder Sprung zwischen Tausch (Sprung) und Nachher, mit Pacht nie, und der Wartende wartet im Mittel ≤ 120 s
function paarSpiel(macher, mitPacht, denkS = 20, wahlMutante = false, band = PAAR_BAND) {
    const wahl = (reihe, letzter) => { const i = letzter ? reihe.findIndex((a) => a.autor !== letzter) : 0; return i < 0 ? 0 : i; }; // prettier-ignore
    const lauf = [], reihe = [], weiter = macher.map((m) => ({ m, i: 0, kommt: m.abS })); // prettier-ignore
    let t = 0, glied = null, letzter = null, nerv = 0, leerMaxS = 0; // prettier-ignore
    for (let schritt = 0; schritt < 999; schritt++) {
        for (const w of weiter) if (w.kommt != null && w.kommt <= t) reihe.push({ autor: w.m.autor, weg: w.m.akte[w.i][0].split(" ")[0], was: w.m.akte[w.i][0].slice(1), s: w.m.akte[w.i][1], zurueck: w.m.akte[w.i][2] === "zurueck", ankunft: w.kommt, w }), (w.kommt = null); // prettier-ignore
        const jetzt = t * 1000;
        const i = !mitPacht || wahlMutante ? (reihe.length ? wahl(reihe, letzter) : -1) : gliedWahl(reihe, letzter, glied, jetzt, wahl);
        if (i < 0) {
            const naechst = Math.min(...weiter.filter((w) => w.kommt != null).map((w) => w.kommt), gliedOffen(glied, jetzt) && reihe.length ? glied.bis / 1000 : Infinity); // prettier-ignore
            if (!isFinite(naechst)) break;
            if (reihe.length) leerMaxS = Math.max(leerMaxS, naechst - t); // die Tür steht leer, ein Wartender steht vor ihr
            t = Math.max(t, naechst);
            continue;
        }
        const a = reihe.splice(i, 1)[0];
        if (mitPacht && gliedHaelt(glied, a, jetzt)) nerv++;
        lauf.push({ autor: a.autor, weg: a.weg, was: a.was, von: t, bis: t + a.s, warten: t - a.ankunft });
        t += a.s;
        letzter = a.autor;
        if (mitPacht) glied = gliedNach(glied, a, t * 1000, band);
        a.w.i++;
        a.w.kommt = a.w.i < a.w.m.akte.length ? t + denkS : null;
    }
    // ein Nachher ist verloren, wenn zwischen dem eigenen Tausch/Sprung und dem nächsten eigenen Bild ein fremder Tausch/Sprung lief
    let verloren = 0;
    for (const m of macher) {
        const eigen = lauf.filter((x) => x.autor === m.autor);
        eigen.forEach((x, n) => {
            if (!gliedAendert(x)) return;
            const bild = eigen.slice(n + 1).find((y) => y.weg !== "/schirm" && gliedLiest(y));
            if (bild && lauf.some((y) => y.autor !== m.autor && gliedAendert(y) && y.von >= x.bis && y.von < bild.von)) verloren++;
        });
    }
    const paarWarten = macher.map((m) => lauf.filter((x) => x.autor === m.autor).reduce((s, x) => s + x.warten, 0));
    return { verloren, nerv, leerMaxS, wartenMittelS: paarWarten.reduce((s, x) => s + x, 0) / paarWarten.length, wartenMaxS: Math.max(...lauf.map((x) => x.warten)), lesenMaxS: Math.max(0, ...lauf.filter(gliedLiest).map((x) => x.warten)), dauerS: t }; // prettier-ignore
}
// 11.12. 17:10–17:40: werkzeug1 C76 (Tausch, Blick), platz9 B1d (Sprung, Bild), platz6 B17 (Tausch planet-core.js, Kaltaufbau, Bild);
// der Blick steht, wie er an der Tür ankommt: `/eval blick-spieler`
const PAAR_REIHE_1112 = Object.freeze([
    { autor: "werkzeug1", abS: 0, akte: [["/bild", 4], ["/tausch", 8], ["/eval blick-spieler", 4], ["/tausch", 6, "zurueck"]] },
    { autor: "platz9", abS: 6, akte: [["/bild", 4], ["/reise", 6], ["/bild", 4], ["/reise", 6], ["/bild", 4]] },
    { autor: "platz6", abS: 3, akte: [["/bild", 4], ["/tausch", 30], ["/bild", 13], ["/tausch", 8, "zurueck"]] },
]); // prettier-ignore
function paarSelbsttest() {
    const f = [];
    const ohne = paarSpiel(PAAR_REIHE_1112, false);
    // (A159) der Prozess, der seine Akte am Stück fährt (0,3 s zwischen den Rufen), hält das Paar; zwei Befehle mit Denkzeit nicht mehr
    const mit = paarSpiel(PAAR_REIHE_1112, true, 0.3);
    const mutante = paarSpiel(PAAR_REIHE_1112, true, 20, true, PAAR_BAND.alt);
    const vorher = paarSpiel(PAAR_REIHE_1112, true, 20, false, PAAR_BAND.alt);
    const nachher = paarSpiel(PAAR_REIHE_1112, true, 20);
    console.log(`PAAR 16.12. (zwei Befehle, 20 s Denkzeit, die Reihe vom 11.12.): Sekunden leerer Tür je Paar ${vorher.leerMaxS} → ${nachher.leerMaxS} (Soll ≤ ${PAAR_BAND.leerS}) · verlorene Nachher am Stück ${mit.verloren}`); // prettier-ignore
    if (vorher.leerMaxS <= PAAR_BAND.leerS) f.push(`die alte Gnade (${PAAR_BAND.alt.gnadeS} s) ließ die Tür nie leer — das Spiel zeigt den 16.12. nicht`); // prettier-ignore
    if (nachher.leerMaxS > PAAR_BAND.leerS) f.push(`die Tür stand ${nachher.leerMaxS} s leer hinter einem Paar ohne angemeldeten Akt (Soll ≤ ${PAAR_BAND.leerS} s)`); // prettier-ignore
    if (ohne.verloren < 3) f.push(`ohne Pacht kein verlorenes Nachher (${ohne.verloren}) — die Reihe spielt den 11.12. nicht nach`);
    if (mit.verloren !== PAAR_BAND.verlorenJeStunde) f.push(`mit Pacht ${mit.verloren} verlorene Nachher am Stück (Soll 0)`);
    if (mit.wartenMittelS > PAAR_BAND.wartenMittelS) f.push(`Wartezeit eines Paars im Mittel ${mit.wartenMittelS} s > ${PAAR_BAND.wartenMittelS} s`); // prettier-ignore
    if (mit.nerv) f.push(`der Nerv gliedHaelt feuerte ohne Bruch (${mit.nerv})`);
    if (mit.lesenMaxS > REIHE_BAND.leserWartetS) f.push(`ein Leser wartete mit Pacht ${mit.lesenMaxS} s > ${REIHE_BAND.leserWartetS} s`);
    if (!mutante.nerv) f.push("die Mutante (die Wahl übergeht die Pacht) und der Nerv schweigt");
    // die Frist: ein Halter, der geht, hält die Tür höchstens die Gnade — danach tritt der Fremde ein
    const g = gliedNach(null, { autor: "platz6", weg: "/tausch" }, 0);
    const reihe = [{ autor: "platz9", weg: "/reise" }];
    const w = (r) => (r.length ? 0 : -1);
    if (gliedWahl(reihe, "platz6", g, 500, w) !== -1) f.push("in offener Pacht trat der Fremde ein");
    if (gliedWahl(reihe, "platz6", g, PAAR_BAND.gnadeS * 1000 + 1, w) !== 0) f.push("nach der Gnade wartet der Fremde weiter");
    let h = g;
    for (let s = 0.5; s <= 600; s += 0.5) h = gliedNach(h, { autor: "platz6", weg: "/bild" }, s * 1000) || h;
    if (h.bis > PAAR_BAND.fristS * 1000) f.push(`die Pacht wuchs über die Frist (${h.bis / 1000} s > ${PAAR_BAND.fristS} s)`);
    if (gliedNach(g, { autor: "platz6", weg: "/tausch", zurueck: true }, 5000) !== null) f.push("tausch --zurueck schloss die Pacht nicht");
    if (gliedNach(null, { autor: "folge", weg: "/tausch" }, 0)) f.push("die Folge öffnete eine Pacht");
    // (A134) die Folge fährt durch jede offene Pacht vor jeden Griff — Mutante ohne „folge“ in GLIED_IMMER: -1, sie wartete bis zur Frist (240 s)
    const fEval = { autor: "folge", weg: "/eval" }, fTausch = { autor: "folge", weg: "/tausch" };
    if (gliedWahl([fTausch, { autor: "werkzeug1", weg: "/tausch" }], "x", g, 500, w) !== 0 || gliedWahl([{ autor: "werkzeug1", weg: "/tausch" }, fEval], "x", g, 500, w) !== 1) f.push(`die Folge wartete hinter der Pacht von ${g.autor} (bis zur Frist ${PAAR_BAND.fristS} s)`); // prettier-ignore
    if (gliedHaelt(g, { ...fTausch, nr: 3 }, 1000)) f.push("gliedHaelt feuerte an der Folge");
    if (!gliedNach(null, { autor: "werkzeug1", weg: "/satz" }, 0)) f.push("die Reise per /satz (weltReisen) öffnete keine Pacht");
    // DIE REIHE DER LESER (A60): der Leser geht durch die Pacht und vor den Schreiber, der Schreiber und die Schau warten weiter
    const bild = { autor: "platz1", weg: "/bild", ankunft: 0 };
    const tausch = { autor: "werkzeug1", weg: "/tausch", ankunft: 0 };
    if (gliedWahl([tausch, bild], "x", g, 500, w) !== 1) f.push("der Leser wartete hinter der fremden Pacht");
    if (gliedWahl([tausch], "x", g, 500, w) !== -1) f.push("der fremde Schreiber trat in die offene Pacht");
    if (gliedWahl([{ autor: "platz1", weg: "/schau" }], "x", g, 500, w) !== -1) f.push("die Schau (ferne Reise) trat in die offene Pacht");
    if (gliedWahl([tausch, { autor: "platz2", weg: "/eval", art: "liest" }], "x", null, 1000, w) !== 1) f.push("das Lese-eval wartete hinter einem Tausch");
    // (A134) wer hinter einem lebenden Halter wartet, tritt nie ein — der Nächste geht vor; sein Buch nennt den Halter, nie die Tür
    const hinter = { autor: "platz4", weg: "/tausch", ankunft: 1, wartet: { grund: "platz7 hält stamm/vegetation-wiese.js (Akt 9660)", auf: ["platz7"] } }; // prettier-ignore
    if (gliedWahl([hinter, { autor: "platz5", weg: "/tausch" }], "x", null, 1000, w) !== 1 || gliedWahl([hinter], "x", null, 1000, w) !== -1) f.push("ein Griff hinter einem lebenden Halter trat in die Tür"); // prettier-ignore
    // (platz8 A134) DAS GLIED FÄLLT MIT SEINEM MACHER — OMEN 14.12.: die Pacht von platz4 (/tausch) trugen seine Akte bis zur Frist
    // (240 s), sein Agent endete nach 53 s, platz5 wartete ab 20 s mit einem Tausch dahinter; die Tür fragt je pruefMs, die Mutante nie
    const endeSpiel = (mutante) => {
        // (A159) seine Probe fährt die Akte am Stück (alle 0,5 s) bis 53 s, dann endet der Agent mitten im offenen Paar
        // die Mutante trägt die alte Gnade (90 s): ohne Frage nach dem Urteil hält sie die Tür bis dahin
        const band = mutante ? PAAR_BAND.alt : PAAR_BAND;
        let gl = gliedNach(null, { autor: "platz4", weg: "/tausch" }, 0, band), zz = null; // prettier-ignore
        for (let s = 500; s <= 53000; s += 500) gl = gliedNach(gl, { autor: "platz4", weg: "/bild" }, s, band);
        for (let t = 53000; t <= 600000; t += 250) {
            const z = mutante ? null : gliedEndet(gl, { um: 53000, grund: "der Agent endete vor 0 min" }, t);
            if (z) (gl = null), (zz = z);
            if (gliedWahl([{ autor: "platz5", weg: "/tausch" }], "platz4", gl, t, w) === 0) return { haltS: t / 1000 - 53, z: zz };
        }
        return { haltS: Infinity, z: null };
    };
    const e0 = endeSpiel(true), e1 = endeSpiel(false); // prettier-ignore
    const wortG = gliedEndet(g, { um: 500, grund: "der Platz von platz6 endet (schritt A)" }, 500);
    console.log(`GLIED 14.12. (platz4 endete, seine Pacht trug bis zur Frist): Sekunden, die das Glied eines geendeten Machers die Tür hält ${e0.haltS} → ${e1.haltS} (Transkript, Soll ≤ ${GLIED_ENDE.sollS}) · ${wortG ? 0 : "?"} (Wort /schritt lande)`); // prettier-ignore
    if (!(e1.haltS <= GLIED_ENDE.sollS) || !/— der Agent endete vor 0 min$/.test(e1.z || "")) f.push(`das Glied eines geendeten Machers hielt die Tür ${e1.haltS} s (Soll ≤ ${GLIED_ENDE.sollS}, Grund „${e1.z}“)`); // prettier-ignore
    if (!/^GLIED FÄLLT: die Pacht von platz6 \(tausch.*— der Platz von platz6 endet \(schritt A\)$/.test(wortG || "")) f.push(`das Wort /schritt lande ließ die Pacht stehen: ${wortG}`); // prettier-ignore
    if (gliedEndet(g, null, 5000) || gliedEndet(g, { grund: "x" }, PAAR_BAND.fristS * 1000 + 1)) f.push("gliedEndet fällt eine Pacht ohne Ende oder eine geschlossene");
    if (e0.haltS < 80) f.push(`Mutante (die Tür fragt das Urteil nie, alte Gnade 90 s): ${e0.haltS} s (Soll 90 — der Fall misst nichts)`);
    reiheBuchen([hinter], null, null, 780000);
    if (!/Halter platz7 hält stamm\/vegetation-wiese\.js \(Akt 9660\)$/.test(reiheZeile(780000, hinter.halterMs))) f.push(`die Reihe nennt den Halter des Wartenden nicht: ${reiheZeile(780000, hinter.halterMs)}`); // prettier-ignore
    // (A60) der Blick kommt als `/eval` mit `was` „eval blick-spieler“ (die Akt-Zeile der Tür): er geht durch die Pacht, ein anderes eval
    // (Werk-Empfang, Code) und ein Weg `/blick`, den es an der Tür nicht gibt, warten; sein Nerv sieht ihn
    const blick = { autor: "platz2", weg: "/eval", was: "eval blick-spieler", ankunft: 0 };
    if (gliedWahl([tausch, blick], "x", g, 500, w) !== 1) f.push("der Blick (eval blick-spieler) wartete hinter der fremden Pacht");
    if (gliedWahl([tausch, { autor: "platz2", weg: "/eval", was: "eval werk-empfang" }], "x", g, 500, w) !== -1) f.push("ein schreibendes eval ging durch die Pacht");
    if (gliedLiest({ autor: "platz2", weg: "/blick" })) f.push("ein Weg /blick, den es an der Tür nicht gibt, zählt als Leser");
    if (!reiheHaelt({ ...blick, halterMs: { "platz7 Paar": 553300 } })) f.push("die Mutante (Blick hinter der Pacht, 553,3 s) und reiheHaelt schweigt");
    if (gliedHaelt(g, { ...blick, nr: 2 }, 1000)) f.push("gliedHaelt feuerte am Blick");
    if (gliedWahl([{ autor: "werkbank", weg: "/heilen" }, bild], "x", g, 500, w) !== 0) f.push("der Leser trat vor die Tür selbst");
    if (gliedHaelt(g, { ...bild, nr: 1 }, 1000)) f.push("gliedHaelt feuerte am Leser");
    // das Buch: 30 s fremder Tausch, dann 60 s Paar — der Halter ist das Paar, die Zeile nennt es
    const wartend = [{ autor: "platz1", weg: "/tausch", ankunft: 0 }];
    reiheBuchen(wartend, { autor: "werkzeug1", weg: "/tausch" }, null, 30000);
    reiheBuchen(wartend, null, { autor: "werkzeug2", seit: 0, bis: 999000 }, 90000);
    const zeile = reiheZeile(90000, wartend[0].halterMs);
    if (zeile !== "Reihe 90,0 s · Halter werkzeug2 Paar") f.push(`die Zeile der Reihe: „${zeile}“ (Soll „Reihe 90,0 s · Halter werkzeug2 Paar“)`);
    // (A60) die Uhr weckt die Reihe 50 ms NACH dem Ende der Pacht (gemessen 13.12.: 69,0 s „Halter Tür“): die Spanne bis `bis` bucht das Paar
    const spaet = [{ autor: "platz2leser", weg: "/schirm", ankunft: 1000 }];
    reiheBuchen(spaet, null, { autor: "platz2", seit: 0, bis: 69000 }, 69100);
    if (reiheZeile(68100, spaet[0].halterMs) !== "Reihe 68,1 s · Halter platz2 Paar" || spaet[0].halterMs["Tür"] !== 100) f.push(`das Erwachen nach der Pacht buchte „${reiheZeile(68100, spaet[0].halterMs)}“ (Soll „Reihe 68,1 s · Halter platz2 Paar“, Tür 100 ms)`); // prettier-ignore
    if (reiheZeile(40, {}) !== "Reihe 0,0 s · Halter frei") f.push(`ohne Warten: „${reiheZeile(40, {})}“`);
    // (A60) die Zeile am Rufer: der Akt mit Reihe nennt sie, der Akt mit Wirkung ohne Reihe feuert den Nerv, ein Lese-Weg ohne Akt schweigt
    if ((reiheAntwort({ akt: 7, wirkung: "w", reihe: "Reihe 0,0 s · Halter frei" }) || {}).zeile !== "TÜR Reihe 0,0 s · Halter frei" || !/^NERV reiheAntwort/.test((reiheAntwort({ akt: 7, wirkung: "w" }) || {}).nerv) || reiheAntwort({ ergebnis: 1 }) || reiheAntwort({ akt: 7 })) f.push("reiheAntwort: Zeile, Nerv oder Stille falsch"); // prettier-ignore
    // der Nerv: provoziert (ein Leser bezahlte 60 s Paar) feuert er, am Schreiber und ohne Paar schweigt er
    if (!reiheHaelt({ ...bild, halterMs: { "werkzeug2 Paar": 60000 } })) f.push("die Mutante (Leser hinter der Pacht) und reiheHaelt schweigt");
    if (reiheHaelt({ ...bild, halterMs: { "werkzeug1 tausch": 16000 } }) || reiheHaelt(wartend[0])) f.push("reiheHaelt feuerte ohne Bruch");
    // (platz8 A134) die Grenze des Lesers: 201 s hinter dem fremden Tausch → heraus mit dem Halter; der eigene Halter, 9 s und ein Schreiber halten
    const fremdH = { autor: "platz2", weg: "/tausch", was: "tausch tetrapoda", nr: 10356, seit: 0 };
    const lg = leserGrenze({ ...bild, nr: 7, ankunft: 0 }, fremdH, 201000);
    if (!/^LESER WARTET NICHT: .*201 s .*platz2 · tausch tetrapoda/.test(lg || "") || !/kein Akt hält/.test(leserGrenze({ ...bild, ankunft: 0, halterMs: { "platz2 Paar": 12000 } }, null, 12000) || "")) f.push(`leserGrenze schweigt am Leser hinter dem Fremden: „${lg}“`); // prettier-ignore
    if (leserGrenze({ ...bild, ankunft: 0 }, fremdH, 9000) || leserGrenze({ ...bild, ankunft: 0 }, { ...fremdH, autor: bild.autor }, 201000) || leserGrenze({ autor: "x", weg: "/tausch", ankunft: 0 }, fremdH, 201000)) f.push("leserGrenze nahm einen Leser unter 10 s, hinter seinem eigenen Halter oder einen Schreiber heraus"); // prettier-ignore
    // DIE EINE FRIST (A60): an der Tür-Welt (lebt false) ist der Schuss scharf, die Ruhe nicht; der Rest der Tür kürzt, nie wächst sie
    const tuerWelt = bildFrist({ lebt: false, restMs: 60000 });
    if (tuerWelt.schussMs !== 8000 || tuerWelt.ruheMs !== 0) f.push(`an der Tür-Welt: ${JSON.stringify(tuerWelt)} (Soll Schuss 8000, Ruhe 0)`);
    const lebend = bildFrist({ lebt: true, restMs: 60000 });
    if (lebend.schussMs !== 8000 || lebend.ruheMs !== 4000) f.push(`an der lebenden Welt: ${JSON.stringify(lebend)} (Soll 8000/4000)`);
    // A118: die Ankunft im Blick wartet an der lebenden Welt bis Nielsens 10 s, nie über die Grenze; der Nerv trägt ihre Frist
    if (lebend.ankunftMs !== 10000) f.push(`die Ankunft der lebenden Welt: ${lebend.ankunftMs} ms (Soll 10000, Nielsen 1993)`);
    if (bildFrist({ lebt: true, restMs: 17000 }).ankunftMs !== 5000) f.push("mit 17 s Rest wächst die Ankunft über die Grenze (Soll 5000)"); // prettier-ignore
    if (tuerWelt.ankunftMs !== 0 || bildFrist({ lebt: true, restMs: 60000, getragen: true }).ankunftMs !== 1) f.push("die Ankunft wartet an der Tür-Welt oder am getragenen Schuss"); // prettier-ignore
    if (bildFristHaelt({ nr: 2, autor: "platz1", weg: "/bild", frist: lebend }, 21000)) f.push("bildFristHaelt feuert an 21 s, obwohl die Ankunft 10 s + Reserve trägt"); // prettier-ignore
    // (platz6 A134) die Frist des Geräts: an der lebenden Welt zählt sie Takte bis an die Kappe (Rest − Reserve), an Tür-Welt und getragenem Schuss keine
    if (lebend.ruheTakte !== 10 || lebend.ankunftTakte !== 25 || lebend.kappeMs !== 48000 || tuerWelt.ruheTakte || bildFrist({ lebt: true, restMs: 60000, getragen: true }).ankunftTakte) f.push(`die Takte der Frist: ${JSON.stringify(lebend)}`); // prettier-ignore
    if (bildFristHaelt({ nr: 3, autor: "platz6", weg: "/bild", frist: lebend }, 30000) || !bildFristHaelt({ nr: 3, autor: "platz6", weg: "/bild", frist: lebend }, 61000)) f.push("bildFristHaelt: die Ankunft eines langsamen Geräts (30 s) feuert oder der Bruch über dem Recht der Tür (61 s) schweigt"); // prettier-ignore
    // (platz6 A134) das rote Bild reist wie das grüne: OMEN 21:29 „ABNAHME ROT [… die Ruhe-Frist schnitt] · ROT-Bild …-rot.png“
    const rotAus = "  ROT: ABNAHME ROT [Ankunft im Blick offen: auge 1 seit 5.6 s] · ROT-Bild artifacts/werkbank/bild-7-rot.png";
    const gb = [griffBild("BILD artifacts/werkbank/bild-7.png\n"), griffBild(rotAus), griffBild("", rotAus), griffBild("Ausgang 1")];
    if (!(gb[0] && !gb[0].rot && gb[1] && gb[1].rot && gb[1].pfad === "artifacts/werkbank/bild-7-rot.png" && gb[2] && gb[2].rot && gb[3] === null)) f.push(`griffBild: das rote Bild reist nicht (${JSON.stringify(gb)})`); // prettier-ignore
    const knapp = bildFrist({ lebt: false, restMs: 15000 });
    if (knapp.schussMs !== 3000) f.push(`mit 15 s Rest: Schuss ${knapp.schussMs} ms (Soll 3000 — Rest minus Reserve)`);
    const tafel = bildFrist({ ist: true, restMs: 60000 });
    if (tafel.schussMs !== 48000 || tafel.ruheMs !== 0) f.push(`die Tafel (--ist): ${JSON.stringify(tafel)} (Soll 48000/0 — sie endet vor der Tür)`);
    if (bildFrist({ lebt: false }).schussMs !== 8000) f.push("im Umzug (ohne Rest) fiel die Frist des Schusses");
    // die Frist des Rufers (Koordinator 18.12. 09:13: Ankunft 127,9 s am Akt-Rest 158 s): ein Schritt mit 13 s bis zur Frist kappt die Ankunft bei 5 s, der Schuss bleibt 8 s
    const schritt = bildFrist({ lebt: true, restMs: 158000, bisMs: 13000 });
    if (schritt.kappeMs !== 5000 || schritt.schussMs !== 8000 || schritt.ankunftMs !== 5000 || bildFrist({ lebt: true, restMs: 158000 }).kappeMs !== 146000) f.push(`die Frist des Rufers kappt die Ankunft nicht: ${JSON.stringify(schritt)}`); // prettier-ignore
    const fa = { nr: 1, autor: "platz1", weg: "/bild", frist: tuerWelt };
    if (!bildFristHaelt(fa, 60800)) f.push("die Mutante (der Schuss hielt 60,8 s, wie an B20) und bildFristHaelt schweigt");
    if (bildFristHaelt(fa, 14000) || bildFristHaelt({ ...fa, weg: "/tausch" }, 60800)) f.push("bildFristHaelt feuerte ohne Bruch");
    // DIE ANKUNFT DER SCHAU (platz3 B3d): die Schau stellt nur, ihr Schuss wartet keine zweite Ruhe; ein Ort und ein bloßes umstellen warten
    // getragen an jeder Welt: die Frist steht scharf auf 1 ms (nie 0 — 0 hieße die strenge Ruhe der ganzen Welt und den Wurf)
    for (const lebt of [true, false]) if (bildFrist({ lebt, restMs: 60000, getragen: true }).ruheMs !== 1) f.push(`der getragene Schuss (lebt ${lebt}) wartet eine zweite Ruhe oder steht ohne Frist`); // prettier-ignore
    const [sa, su, so] = [schauAnkunft({ x: 1, z: 2, schau: true }), schauAnkunft({ x: 1, z: 2 }), schauAnkunft({ ort: "wiese", schau: true })]; // prettier-ignore
    if (sa.ring || sa.speicher || !su.ring || !su.speicher || !so.ring || !so.speicher) f.push("schauAnkunft: Schau, umstellen oder Ort falsch (Ring, Speicher der Reise)"); // prettier-ignore
    // der Nerv: provoziert (die Hang-Pose von vorher, 25,4 s, hin 12,3) feuert er beim längsten Glied, unter der Schwelle schweigt er
    const hang = { ziel: "-1158.4 -641.8", schauS: 25.4, hin: { umstellenS: 12.3, wartS: 2.1 }, innenS: 6.3, innenWeg: "bild", zurueck: { umstellenS: 4.5 } }; // prettier-ignore
    if (!/hin umstellen 12\.3 s/.test(schauHaelt(hang, 27.4) || "")) f.push(`die Mutante (Hang 25,4 s) und schauHaelt schweigt oder nennt das falsche Glied: ${schauHaelt(hang)}`); // prettier-ignore
    if (schauHaelt({ ...hang, schauS: 8.6 }) || schauHaelt(null)) f.push("schauHaelt feuerte ohne Bruch");
    // (A127) DIE LESE-SCHAU DES AUTO-ZIELS: „schau auto-ziel“ geht vor einem Tausch durch die fremde Pacht, jede andere Schau wartet;
    // ihr Nerv feuert, wenn das Heim nicht hielt (ein Bau fiel, der Rückweg brach), und schweigt am gehaltenen Heim und am Schreiber
    const lese = { autor: "platz5", weg: "/schau", was: "schau auto-ziel", nr: 9 };
    if (gliedWahl([tausch, lese], "x", g, 500, w) !== 1) f.push("die Schau des Auto-Ziels wartete hinter der fremden Pacht");
    if (gliedLiest({ ...lese, was: "schau wiese" }) || gliedHaelt(g, lese, 1000)) f.push("eine fremde Schau zählt als Leser, oder gliedHaelt feuerte an der Lese-Schau"); // prettier-ignore
    const heimGut = { heimHalt: { bauten: { vorher: 12, gehalten: 12, neu: 0, jetzt: 12 } } };
    if (!/Bauten des Heims 12 → gehalten 9/.test(leserSchauHaelt(lese, { heimHalt: { bauten: { vorher: 12, gehalten: 9, neu: 3, jetzt: 12 } } }) || "") || !leserSchauHaelt(lese, { ...heimGut, zurueckRot: "zurück an 1 2: x" })) f.push("die Mutante (das Heim fiel, der Rückweg brach) und leserSchauHaelt schweigt"); // prettier-ignore
    if (leserSchauHaelt(lese, heimGut) || leserSchauHaelt({ ...lese, was: "schau wiese" }, { zurueckRot: "x" }) || leserSchauHaelt(lese, null)) f.push("leserSchauHaelt feuerte ohne Bruch"); // prettier-ignore
    return { ok: !f.length, fehler: f, ohne, mit, mutante };
}

const WEGE = Object.freeze({ "/reise": reise, "/reise-erst": reiseErst, "/reise-steht": reiseSteht, "/fahrt": fahrt, "/fahrt-ort": fahrtOrt, "/vorkommen": vorkommen, "/dsl": dsl, "/satz": satz, "/paar": paar }); // prettier-ignore

// DER SELBSTTEST (node, Millisekunden): die Wege gegen eine gestellte Tür — die Reise ist EINE Schau mit zwei Schirmen ohne HUD, die
// Fahrt am Ort je Schritt EIN Bild im Akt und keine Schau, am fernen Ort EINE Schau mit der Fahrt in ihr; das Ding der Bahn ist Text,
// der in der Seite eine Funktion wird, und es hebt das Auge über den Boden. Die Mutante (eine Schau je Schritt) fällt
async function wegeSelbsttest() {
    const f = [];
    const tuer = (geladen, ding, restMs = 180000) => {
        const rufe = [];
        let dort = !!geladen; // der Spieler steht im Ring um den Ort, oder die Schau trug ihn hin
        const T = {
            port: 0,
            ablage: (n) => `/tmp/${n}`,
            log: () => {},
            abgebrochen: () => false,
            ...(restMs === false ? {} : { restMs: () => restMs }), // der Rest des Akts, den die Tür reicht (Umzug 180 s)
            page: { evaluate: async (fn, ...a) => (typeof fn === "string" ? ding(rufe.length) : fn === taktLaufen ? a[0] : fn === SPIELER_RING ? (dort ? { m: 0, augeM: 40, ringM: 173 } : { m: 11881, augeM: 11881, ringM: 173 }) : fn === ANKUNFT_OFFEN ? {} : null) }, // prettier-ignore
            innen: async (weg, last) => {
                rufe.push([weg, last]);
                if (weg === "/schau") dort = true;
                const innenWeg = weg === "/schau" ? (["/fahrt", "/fahrt-ort"].includes(last.innen.weg) ? await WEGE[last.innen.weg](T, last.innen.last) : { datei: last.innen.last.datei }) : null; // prettier-ignore
                if (weg === "/schau") return { heim: "0 0", glieder: "hin 1 = 1 s", schauS: 1, hin: { wartS: 2, ankunft: { offen: {} } }, erst: { datei: last.erst && last.erst.last.datei, offen: { bauten: 3 }, erstS: 0.4 }, innen: innenWeg }; // prettier-ignore
                return { datei: last.datei };
            },
        };
        return { T, rufe };
    };
    const R = tuer(true);
    const ro = await reise(R.T, { x: -1410, z: -418, dateien: { erst: "C:/rufer/e.png", steht: "C:/rufer/s.png" } });
    if (R.rufe.length !== 1 || R.rufe[0][0] !== "/schau" || !R.rufe[0][1].erst || R.rufe[0][1].erst.weg !== "/reise-erst" || R.rufe[0][1].innen.weg !== "/reise-steht") f.push(`reise: ${JSON.stringify(R.rufe).slice(0, 200)}`); // prettier-ignore
    // das erste GEZEIGTE Bild (ankunft2): unter dem Vorhang wartet es, bis er fällt, und trägt die Sekunde der Uhr der Ankunft; die
    // Mutante — ein Schuss, solange der Vorhang steht — fällt an der Zahl der Fragen; ohne Vorhang schießt es sofort, ohne Sekunde
    {
        const V = [{ steht: true, deckelS: 10 }, { steht: true, deckelS: 10 }, { steht: false, deckelS: 10, gezeigt: 2.4, gezeigtOffen: [], weitM: 1768 }]; // prettier-ignore
        const rufe = [];
        const T = { abgebrochen: () => false, page: { evaluate: async (fn) => (fn === VORHANG_STAND ? V.shift() : fn === ANKUNFT_OFFEN ? {} : null) }, innen: async (w, l) => (rufe.push([w, l]), { datei: l.datei }) }; // prettier-ignore
        const e = await reiseErst(T, { datei: "e.png" });
        if (V.length || rufe.length !== 1 || rufe[0][0] !== "/schirm" || rufe[0][1].ohneHud !== true || e.gezeigtS !== 2.4 || !/fiel nach 2.4 s/.test(e.vorhang)) f.push(`reise-erst: ${JSON.stringify({ e, rufe, V })}`); // prettier-ignore
        const T0 = { ...T, page: { evaluate: async (fn) => (fn === VORHANG_STAND ? { steht: false, deckelS: 10, gezeigt: null } : {}) } };
        const e0 = await reiseErst(T0, { datei: "e0.png" });
        if (e0.gezeigtS !== null || !/keiner/.test(e0.vorhang)) f.push(`reise-erst ohne Vorhang: ${JSON.stringify(e0)}`);
    }
    // die Glieder der Reise tragen das erste Bild mit seiner Sekunde und dem Vorhang, das Gestandene mit seinem Halter am Deckel, und
    // ihre Summe ist der Akt; die Mutante — ohne das erste Bild — ließe 10,1 s „ungenannt“
    {
        const o = { schauS: 22.4, hin: { umstellenS: 1.2, wartS: 3, ankunft: { halter: { wald: { term: "pflanzung.plan", s: 12.2 } } } }, erst: { erstS: 10.1, gezeigtS: 9.8, vorhang: "fiel nach 9.8 s" }, innenS: 5.2, innen: { deckel: true, offen: { sonst: 10, grund: "10 Programme des Bilds entstehen" }, zeugen: ["zeichnung 10: {\"programm\":\"boden\"}"] }, zurueck: { umstellenS: 1.1, wartS: 1.8 } }; // prettier-ignore
        const g = reiseGlieder(o);
        if (!/^Ort gesetzt 1\.2 s \(bei 1\.2\) · erstes Bild 10\.1 s \(bei 11\.3\) — gezeigt nach 9\.8 s/.test(g) || !/steht 5\.2 s \(bei 19\.5\) — am Deckel, offen 10 Programme .*programm/.test(g) || !/= 22\.4 s$/.test(g)) f.push(`reise-glieder: ${g}`); // prettier-ignore
        // die Glieder um die Schau: Heim gehalten (vorS) zuerst, Heim gelassen (lassenS) zuletzt, Rahmen und Bilder der Tür dahinter
        const gu = reiseGlieder({ ...o, schauS: 23.4, vorS: 0.6, lassenS: 0.4 }, { innenS: 24.1, bilderS: 0.3 });
        if (!/^Heim gehalten 0\.6 s \(bei 0\.6\) · Ort gesetzt/.test(gu) || !/Heim gelassen 0\.4 s \(bei 23\.4\) = 23\.4 s · Rahmen der Tür 0\.7 s · Bilder 0\.3 s$/.test(gu)) f.push(`reise-glieder um die Schau: ${gu}`); // prettier-ignore
        if (!/ungenannt 10\.1 s/.test(reiseGlieder({ ...o, erst: {} }))) f.push(`reise-glieder ohne erstes Bild nennt den Rest nicht: ${reiseGlieder({ ...o, erst: {} })}`); // prettier-ignore
    }
    // das gestandene Bild wartet mit dem Leser des ersten, bis nichts offen ist, und nimmt den Schirm ohne HUD
    {
        const L = [{ wald: 14 }, { wald: 3 }, {}];
        const rufe = [];
        const T = { abgebrochen: () => false, page: { evaluate: async (fn) => (fn === ANKUNFT_OFFEN ? L.shift() : null) }, innen: async (w, l) => (rufe.push([w, l]), { datei: l.datei }) }; // prettier-ignore
        const s = await reiseSteht(T, { datei: "s.png", warteS: 2 });
        if (L.length || rufe.length !== 1 || rufe[0][0] !== "/schirm" || rufe[0][1].ohneHud !== true || s.deckel || s.datei !== "s.png") f.push(`reise-steht: ${JSON.stringify({ s, rufe, L })}`); // prettier-ignore
        const T2 = { ...T, page: { evaluate: async () => ({ wald: 1 }) } };
        const s2 = await reiseSteht(T2, { datei: "d.png", warteS: 0.3 });
        if (!s2.deckel || s2.offen.wald !== 1) f.push(`reise-steht am Deckel: ${JSON.stringify(s2)}`);
        // der Leser in der Seite: ein leeres Feld ist nicht offen, ein Feld mit einem offenen Term ist es
        const lies = (o) => new Function("r", `return (${ANKUNFT_OFFEN.toString()})()`)({ _ankunftOffen: () => o });
        const a = lies({ wald: 0, grund: 2, terme: { karten: { n: 0, halter: "" } } });
        const b = lies({ terme: { karten: { n: 13, halter: "Karten 13" } } });
        if (JSON.stringify(a) !== '{"grund":2}' || !b.terme) f.push(`der Leser der Ankunft: ${JSON.stringify([a, b])}`);
    }
    // die Tür wählt ihre Pfade (die des Rufers gälten nur an seinem Gerät, FUND f79a9167fc), ohne Bilder kein Maß und kein Streifen
    if (ro.reise.erst.datei !== "/tmp/reise-0-erst.png" || ro.reise.steht.datei !== "/tmp/reise-0-steht.png" || ro.reise.erst.offen.bauten !== 3 || ro.reise.dBild !== null || ro.datei !== null || !/ :0$/.test(ro.tuer)) f.push(`reise Antwort: ${JSON.stringify(ro).slice(0, 200)}`); // prettier-ignore
    // DAS MASS AN DER TÜR: zwei Bilder an der Tür → ΔBild dort und EIN Streifen oben in der Antwort; die Mutante (ein anderes gestandenes
    // Bild) springt über den Boden
    {
        const fs = require("fs"), os = require("os"), path = require("path"); // prettier-ignore
        const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tuer-wege-"));
        const bildAus = (l) => JSON.stringify({ W: 8, H: 8, u8: Array.from({ length: 256 }, (_, i) => (i % 4 === 3 ? 255 : l)) });
        try {
            for (const [steht, soll] of [[40, false], [200, true]]) {
                const M = tuer(true);
                Object.assign(M.T, { ablage: (n) => path.join(dir, n), pngLesen: (b) => JSON.parse(String(b)) });
                fs.writeFileSync(path.join(dir, "reise-0-erst.png"), bildAus(40));
                fs.writeFileSync(path.join(dir, "reise-0-steht.png"), bildAus(steht));
                const rm = await reise(M.T, { x: 1, z: 2 });
                if (rm.reise.sprung !== soll || !(rm.reise.dBild >= 0) || !rm.datei || !fs.existsSync(rm.datei) || rm.reise.tuer !== rm.tuer) f.push(`das Maß an der Tür (gestanden Luma ${steht}): ${JSON.stringify({ datei: rm.datei, tuer: rm.tuer, dBild: rm.reise.dBild, sprung: rm.reise.sprung })}`); // prettier-ignore
            }
        } finally {
            fs.rmSync(dir, { recursive: true, force: true });
        }
    }
    if (!(await reise(R.T, { x: "a" })).fehler) f.push("reise ohne Ort lief");
    const N = tuer(true);
    const fo = await fahrt(N.T, { achse: "abstand=40>5:4", auf: [0, 90, 0], von: [0, 95, 40] });
    if (N.rufe.length !== 4 || N.rufe.some(([w]) => w !== "/bild") || fo.fahrt.schritte.length !== 4) f.push(`fahrt am Ort: ${N.rufe.map(([w]) => w).join(" ")}`);
    // (Koordinator 18.12. 08:46) die Fahrt endet vor der Akt-Frist ROT mit Täter, kein Bild über sie hinaus; ohne den Rest fährt sie nicht
    const Ak = tuer(true, undefined, 20000);
    const fk = await fahrt(Ak.T, { achse: "abstand=40>5:3", auf: [0, 90, 0], von: [0, 95, 40] });
    if (Ak.rufe.length || !fk.fahrt || fk.fahrt.nichtGefahren.length !== 3 || !/ZUG_HART_MS/.test(fk.fahrt.deckelGrund || "")) f.push(`fahrt am Ende des Akts: ${Ak.rufe.length} Bilder, ${JSON.stringify(fk.fahrt && { d: fk.fahrt.deckelS, g: fk.fahrt.deckelGrund })}`); // prettier-ignore
    const Ao = tuer(true, undefined, false);
    if (!/uebergabe/.test((await fahrt(Ao.T, { achse: "abstand=40>5:3", auf: [0, 90, 0], von: [0, 95, 40] })).fehler || "") || Ao.rufe.length) f.push("fahrt ohne den Rest des Akts lief");
    if (!/--auf x,y,z` ist der Ort/.test((await fahrt(N.T, { achse: "abstand=300>2:3", von: [0, 62, 0] })).fehler || "")) f.push("fahrt ohne --auf nennt den Griff nicht");
    const Fe = tuer(false);
    const ff = await fahrt(Fe.T, { achse: "abstand=40>5:3", auf: [0, 90, 0], von: [0, 95, 40] });
    const wege = Fe.rufe.map(([w]) => w).join(" ");
    if (wege !== "/schau /bild /bild /bild" || !ff.fahrt || !ff.schau || !ff.amOrt || !ff.amOrt.gereist || ff.amOrt.augeM !== 40) f.push(`fahrt am fernen Ort: ${wege} ${JSON.stringify(ff.amOrt)}`); // prettier-ignore
    // (A239) ein Schritt, der bricht, trägt Wert und Text — der Bogen nennt ihn; die Mutante (der Bruch fällt aus den Schritten) ließe
    // das Feld ohne Grund leer
    {
        const PB = tuer(false);
        const innen0 = PB.T.innen;
        PB.T.innen = async (w, l) => (w === "/bild" && /-1\.png$/.test(l.datei) ? Promise.reject(new Error("bild brach")) : innen0(w, l));
        const fb = await fahrt(PB.T, { achse: "zeit=0a>50a:3", werte: [0, 2, 50], auf: [0, 90, 0], von: [0, 95, 40] });
        const br = ((fb.fahrt && fb.fahrt.schritte) || []).find((s) => s.fehler);
        if (!br || br.x !== 2 || !/bild brach/.test(br.fehler)) f.push(`fahrt mit gebrochenem Schritt: ${JSON.stringify(br || fb).slice(0, 200)}`); // prettier-ignore
        // trägt das fahrt.cjs der Tür ein Glied nicht (der Tausch nahm nur tuer-wege), sagt die Fahrt es, bevor sie die Welt berührt
        const sw = F.schrittWarten;
        try {
            delete F.schrittWarten;
            const PF = tuer(false);
            const fg = await fahrt(PF.T, { achse: "zeit=0a>50a:3", werte: [0, 2, 50], auf: [0, 90, 0], von: [0, 95, 40] });
            if (PF.rufe.length || !/schrittWarten/.test(fg.fehler || "") || !/fahrt\.cjs.*zusammen/.test(fg.fehler || "")) f.push(`fahrt ohne Glied: ${PF.rufe.length} Rufe · ${fg.fehler || ""}`); // prettier-ignore
        } finally {
            F.schrittWarten = sw;
        }
    }
    // (A239 S11) das Welt-Bild des Griffs: am fernen Ort EINE Schau, dann der Schuss mit dem Spieler im Ring; nah kein Umzug; die
    // Mutante — ein Schuss ohne Reise 11 881 m vom Spieler — fällt an der Zahl der Schauen
    for (const [nah, soll] of [[false, "/schau /bild"], [true, "/bild"]]) {
        const O = tuer(nah);
        const ob = await fahrtOrt(O.T, { x: 10, z: 20, weg: "/bild", last: { datei: "w.png", px: 10, py: 99, pz: 60 } });
        const ow = O.rufe.map(([w]) => w).join(" ");
        if (ow !== soll || ob.datei !== "w.png" || !ob.amOrt || ob.amOrt.gereist === nah || !(ob.amOrt.augeM <= ob.amOrt.ringM)) f.push(`fahrt-ort ${nah ? "nah" : "fern"}: ${ow} ${JSON.stringify(ob)}`); // prettier-ignore
    }
    if (!(await fahrtOrt(tuer(true).T, { x: 1, z: 2, weg: "/schirm" })).fehler) f.push("fahrt-ort schoss einen fremden Weg");
    // (platz51 18.12.) das Vorkommen: unter den tragenden Zellen die, deren Drehung der des Blicks am nächsten steht, bei Gleichstand die
    // nähere; Lücken und leere Zellen gezählt. Die Mutante — die nächste Zelle ohne Blick auf die Drehung (0:0) — fällt am Fuß
    {
        const zellen = { "0:0": { x: 0, y: 1, z: 0, dreh: 3, H: 0.1, R: 0.2, gw: 1 }, "1:0": { x: 0.8, y: 1, z: 0, dreh: 1, H: 0.1, R: 0.2, gw: 1 }, "-1:0": undefined, "0:1": null, "2:0": { x: 1.6, y: 1, z: 0, dreh: 1.02, H: 0.1, R: 0.2, gw: 1 } }; // prettier-ignore
        if (!globalThis.__samenCore) require("../../samen-core.js");
        const K = { einstellung: () => ({ auge: [0.1, 0.03, 0], ziel: [0, 0.01, 0], fov: 15 }), feld: () => ({ hoehe: 0.02 }) };
        const welt = { _nassAt: () => false, _entwurfFlaeche: new Map([["m", { breite: 0.4, wo: () => 1, K, W: { bindung: (w) => w } }]]), _entwurfBelagZelle: (R, W, GK, i, j) => (`${i}:${j}` in zellen ? zellen[`${i}:${j}`] : null) }; // prettier-ignore
        const spirale = { _belagSpirale: () => Int16Array.from([0, 0, 1, 0, -1, 0, 0, 1, 2, 0]) };
        const V = new Function("r", "AnazhRealm", `return (${VORKOMMEN.toString()})("m", 0, 0, 1.01, 30, 500, 0.002)`)(welt, spirale);
        if (!V || V.fuss.x !== 0.8 || V.traeger !== 3 || V.luecke !== 1 || V.leer !== 1 || V.abGrad !== 0.6 || !V.einstellung || V.einstellung.ueberWerk !== 0.01) f.push(`vorkommen: ${JSON.stringify(V)}`); // prettier-ignore
        // in der Weite (0,03 rad) hält die nächste Zelle, deren Drehung trägt, und die Suche endet dort; ohne Weite die mit der nächsten Drehung (1,6)
        const VW = new Function("r", "AnazhRealm", `return (${VORKOMMEN.toString()})("m", 0, 0, 1.02, 30, 500, 0.03)`)(welt, spirale);
        const V0 = new Function("r", "AnazhRealm", `return (${VORKOMMEN.toString()})("m", 0, 0, 1.02, 30, 500, 0.002)`)(welt, spirale);
        if (!VW || VW.fuss.x !== 0.8 || VW.traeger !== 2 || !V0 || V0.fuss.x !== 1.6) f.push(`vorkommen Weite: ${JSON.stringify(VW)} · ${JSON.stringify(V0)}`); // prettier-ignore
        // die Zelle 0,8 steht mit ihrem Scheitel (y 1 + H 0,1) unter dem Spiegel: sie trägt kein Auge, die nächste trockene hält (1,6);
        // die Mutante (ohne den Leser des Wassers) wählte 0,8 und stellte das Auge ins Wasser
        const VN = new Function("r", "AnazhRealm", `return (${VORKOMMEN.toString()})("m", 0, 0, 1.02, 30, 500, 0.03)`)({ ...welt, _nassAt: (x, z, a, y) => x === 0.8 && y < 1.2 }, spirale); // prettier-ignore
        if (!VN || VN.fuss.x !== 1.6 || VN.nass !== 1) f.push(`vorkommen unter dem Spiegel: ${JSON.stringify(VN)}`);
        const O = tuer(true);
        const ov = await fahrtOrt(O.T, { x: 1, z: 2, weg: "/vorkommen", last: { g: "m", x: 1, z: 2 } });
        if (O.rufe.length || !ov.vorkommen || !ov.amOrt) f.push(`fahrt-ort vorkommen: ${JSON.stringify(ov)}`);
    }
    // (platz51 Abstieg, Koordinator 18.12. 12:13) die Augen aller Räume in EINER Schau: Ankunft am Auge des ersten Raums im Abstieg,
    // der Spieler tritt in der Schau an jedes ferne Auge, jedes Auge steht am Schuss im Ring. Die Mutante — kein Tritt — ließ ganz und
    // kniend 384 m vom Spieler (ganz 3 von 3 rot an 4496) und fällt am Abstand
    {
        const AB = tuer(false);
        let p = [5000, 5000];
        const rufe0 = AB.T.innen;
        AB.T.page = { evaluate: async (fn, ...a) => (fn === SPIELER_RING ? { m: Math.round(Math.hypot(p[0] - a[0], p[1] - a[1])), augeM: Number.isFinite(a[2]) ? Math.round(Math.hypot(p[0] - a[2], p[1] - a[3])) : null, ringM: 173 } : fn === ANKUNFT_OFFEN ? {} : fn === taktLaufen ? a[0] : null) }; // prettier-ignore
        AB.T.innen = async (w, l) => {
            if (w === "/schau") p = [l.x, l.z];
            if (w === "/umstellen") return (AB.rufe.push([w, l]), (p = [l.x, l.z]), {});
            return rufe0(w, l);
        };
        const augen = [{ raum: "kniend", von: "0,2,30", auf: "0,1,0" }, { raum: "ganz", von: "384,60,0", auf: "0,1,0" }, { raum: "satellit", von: "0,900,10", auf: "0,1,0" }]; // prettier-ignore
        const fa = await fahrt(AB.T, { achse: "abstand=40>5:3", augen });
        const aw = AB.rufe.map(([w]) => w).join(" "), je = (fa.augen) || {}; // prettier-ignore
        const weit = Object.entries(je).filter(([, o]) => !(o.amOrt && o.amOrt.augeM <= WEGE_BAND.augeNahM)).map(([r, o]) => `${r} ${o.amOrt && o.amOrt.augeM} m`); // prettier-ignore
        if (aw !== "/schau /bild /bild /bild /umstellen /bild /bild /bild /umstellen /bild /bild /bild" || (fa.folge || []).join() !== "satellit,ganz,kniend" || weit.length || !fa.schau) f.push(`fahrt augen (Abstieg): ${aw} · folge ${fa.folge} · fern ${weit.join(", ")} · ${fa.fehler || ""}`); // prettier-ignore
    }
    // die Bahn: das Ding wandert, die Kamera geht mit ihm (je Schritt die Pose am Ding), die Identität des ersten Schritts gilt
    const B = tuer(true, (n) => ({ id: "c1", name: "Hirsch", weg: "leib", lage: [n, 0], gier: 0, nah: true, pose: { px: n + 4, py: 92, pz: 0, lx: n, ly: 91, lz: 0 } })); // prettier-ignore
    const fb = await fahrt(B.T, { achse: "takt=0>2:3", auf: [0, 90, 0], ziel: "tier hirsch" });
    const kam = B.rufe.map(([, l]) => l.px).join(",");
    if (kam !== "4,5,6" || fb.fahrt.bahn.id !== "c1" || fb.fahrt.bahn.wegM.join() !== "1,1") f.push(`die Bahn: Kamera ${kam}, ${JSON.stringify(fb.fahrt.bahn)}`);
    if (!(await fahrt(B.T, { achse: "takt=0>2:3", auf: [0, 90, 0] })).fehler) f.push("der Takt ohne Ziel lief");
    // der Gang: je Schritt `tasten` echte Tasten (keyDown/keyUp gepaart, W/S im Wechsel), jede aus der Ruhe bis zur Probe, EIN Bild je
    // Schritt mit dem Auge am Spieler; das Maß der Ratschen trägt die Zeile. Die Mutante (eine Taste ohne keyUp) fällt am Paar
    {
        const G = tuer(true);
        const tasten = [];
        let [n, loop] = [0, false];
        G.T.page = {
            target: () => ({ createCDPSession: async () => ({ send: async (w, e) => void (w === "Input.dispatchKeyEvent" && tasten.push(`${e.type}:${e.key}`)), detach: async () => {} }) }), // prettier-ignore
            evaluate: async (fn, ...a) => {
                if (fn === gangLoop) return [loop, (loop = a[0])][0];
                if (fn === gangWarte) return a[0] === "ruhe" ? { ok: true, k: 3, n, ohne: 0 } : { ok: true, k: 2, n: ++n, ohne: 0 };
                if (fn === gangRatschen) return a[0] ? { bild_leib_antwort_p95_ms: 17, n: n - a[0].n, weg_m: 0.1 } : { n };
                if (fn === SPIELER_RING) return { m: 0, augeM: 0, ringM: 173 };
                return fn.toString().includes("playerMesh") ? [5, 90, 5] : NaN;
            },
        };
        const fg = await fahrt(G.T, { achse: "gang=12>4:2", tasten: 3, auf: [0, 90, 0], von: [0, 95, 40] });
        const paar = tasten.join(" ");
        const g = fg.fahrt && fg.fahrt.gang;
        if (paar !== "keyDown:w keyUp:w keyDown:s keyUp:s keyDown:w keyUp:w keyDown:s keyUp:s keyDown:w keyUp:w keyDown:s keyUp:s" || G.rufe.filter(([w]) => w === "/bild").length !== 2 || !g || g.treffer !== 6 || g.mass.n !== 6 || !/bild_leib_antwort_p95_ms 17 \(n 6/.test(fg.fahrt.mass ? fg.fahrt.mass.zeile : (fg.mass || {}).zeile || "")) f.push(`der Gang: ${paar} · ${JSON.stringify(g)} · ${JSON.stringify(fg).slice(0, 300)}`); // prettier-ignore
        if (!(await fahrt(G.T, { achse: "gang=0>4:2", auf: [0, 90, 0], von: [0, 95, 40] })).fehler) f.push("der Gang mit Abstand 0 lief");
    }
    // die Mutante: eine Fahrt, die je Schritt eine Schau fährt (der Weg vor reise1), stünde hier mit 3 Schauen — der Fall zählt sie
    if (Fe.rufe.filter(([w]) => w === "/schau").length !== 1) f.push("die ferne Fahrt fuhr mehr als EINE Schau");
    // das Ding der Bahn in der Seite: der Text wird eine Funktion, und das Auge unter dem Boden steigt über ihn
    try {
        const fn = new Function("st", "r", `return ${bahnText("tier hirsch", null, null)}`);
        const welt = { getTerrainHeightAt: () => 100 };
        const L = () => [{ id: "c9", name: "H", weg: "leib", x: 1, y: 100, z: 2, gier: 0, gr: 1, hoch: 1, nah: true }];
        const D = new Function("st", "r", "LEBEWESEN", "lebewesenPose", `return (${BAHN_DING})(LEBEWESEN, lebewesenPose, "tier hirsch", null, null, ${WEGE_BAND.bodenM})`)({ playerMesh: { position: { x: 0, z: 0 } } }, welt, L, () => ({ px: 4, py: 99, pz: 2, lx: 1, ly: 101, lz: 2 })); // prettier-ignore
        if (typeof fn !== "function" || D.pose.py !== 101.2 || D.id !== "c9") f.push(`das Ding der Bahn: ${JSON.stringify(D)}`);
    } catch (e) {
        f.push(`das Ding der Bahn baut nicht: ${e.message}`);
    }
    // der innere Akt /dsl: die Worte werden EIN Programm (mehrere Ops → chain), Daten laufen in den Leser des Spiels, Code und fremde
    // Köpfe nie — die Mutanten (ein Objekt, eine Funktion als Text-Kopf, ein Op außerhalb des Spiels) fallen vor der ersten Tat
    const w = dslAusWorten(["lava", "-56", "0", "-8", "lava", "-40", "0", "-8"]);
    if (JSON.stringify(w) !== '["chain",["lava",-56,0,-8],["lava",-40,0,-8]]') f.push(`dsl: die Worte ${JSON.stringify(w)}`);
    if (dslProgrammPruefen(["lava", -40, 0, 8]) || dslProgrammPruefen(w) || dslProgrammPruefen(["spawn_studio", "sukzession", { jahre: 10 }])) f.push("dsl: ein gültiges Programm fiel"); // prettier-ignore
    for (const m of [{ eval: "x" }, ["lava", JSON.parse('{"__proto__":{"x":1}}')], ["lava", { constructor: 1 }], ["lava", { "a b": 1 }], ["lava", new Date(0)], ["r.dslRun(1)"], ["chain", ["lava", 0, 0, 0], ["process.exit"]], "lava", [], ["lava", Infinity]]) {
        if (!dslProgrammPruefen(m)) f.push(`dsl: die Mutante ${JSON.stringify(m)} lief`);
    }
    const D = [];
    const DT = { log: () => {}, page: { evaluate: async (fn, p) => (D.push(p), fn === DSL_LAUF ? { ok: true, log: [{ event: "lava" }], ms: 1 } : null) } };
    const dz = await dsl(DT, { worte: ["lava", "-40", "0", "8"] });
    const dn = await dsl(DT, { program: [{ code: "1" }] });
    if (!dz.dsl || dz.fehler || D.length !== 1 || !dn.fehler || D.length !== 1) f.push(`dsl: ${JSON.stringify(dz).slice(0, 160)} · ${JSON.stringify(dn).slice(0, 120)}`);
    return f;
}

// DER SELBSTTEST DES SATZES (A40, node): die ECHTE Tafel des Tors aus dem Stamm (`welt` = ein Spiel aus `stammLib.ladeKlasse`) — die
// Reise-Sätze wählen ein Muster mit Marke, jeder System-Akt wird vor seinem Lauf verweigert, ein falscher Text fällt vor der Seite, der
// Weg nennt Ort und Akt, der Zeuge sieht einen Satz, der nicht reist; die Mutante „jeder Satz reist“ MUSS rot werden.
async function satzSelbsttest(welt) {
    const f = [];
    const tafel = welt.chatSystemPatterns;
    const reist = (t, T = tafel) => !welt.chatSatzReise(t, null, T).fehler;
    for (const t of ["krater", "Krater", "reise 47 8", "reise 47 N 8 O 2 ma", "reise heim","​krater "]) if (!reist(t)) f.push(`„${t}“ reist nicht`);
    const SYSTEM = ["speichere zustand", "lade zustand", "lade datei x", "wechsle zu x", "lösche welt x", "optimiere physik", "behebe physik-tunneling", "aktiviere version 2", "spawne neue welt", "liste welten"]; // prettier-ignore
    const offenSys = SYSTEM.filter((t) => welt._chatSatzWahl(welt._chatSatzNorm(t), tafel) && reist(t));
    if (offenSys.length) f.push(`System-Akte über den Griff: ${offenSys.join(" · ")}`);
    const ohneTor = SYSTEM.filter((t) => !welt._chatSatzWahl(welt._chatSatzNorm(t), tafel));
    if (ohneTor.length > 3) f.push(`${ohneTor.length} System-Sätze treffen das Tor gar nicht (die Probe misst nichts): ${ohneTor.join(" · ")}`);
    if (tafel.filter((p) => p.reise === true).length !== 5) f.push(`Muster mit Marke ${tafel.filter((p) => p.reise === true).length} ≠ 5 (krater · reise heim · reise B L, A53 · spule, A153 · fahrt, A174)`); // prettier-ignore
    for (const k of ["chat.befehl.fahrt", "chat.befehl.fahrt.halt"]) if (satzReisteNicht({ satz: "fahrt ausbruch 60", vorher: [0, 0, 0], nachher: [0, 0, 0], zeilen: [{ k }] })) f.push(`die Fahrt heißt rot (${k})`); // prettier-ignore
    const mutante = tafel.map((p) => Object.assign({}, p, { reise: true }));
    if (!SYSTEM.some((t) => reist(t, mutante))) f.push("die Mutante „jeder Satz reist“ blieb still");
    for (const m of [42, "", "  ", "krater\nspeichere zustand", "x".repeat(SATZ_BAND.zeichen + 1)]) if (!satzPruefen(m)) f.push(`die Mutante ${JSON.stringify(m).slice(0, 30)} fiel nicht`); // prettier-ignore
    const rufe = [];
    const stub = (antwort) => ({ log: () => {}, abgebrochen: () => false, innen: async (w, b) => (rufe.push(w), { datei: b.datei }), page: { evaluate: async (fn) => (fn === SATZ_LAUF ? antwort : {}) } }); // prettier-ignore
    const gut = await satz(stub({ satz: "krater", zeilen: [{ k: "chat.befehl.krater.weg", t: "Krater 3 km" }], vorher: [0, 0, 0], nachher: [9000, 40, 120], laufS: 4, frist: false }), { satz: "krater" }); // prettier-ignore
    if (gut.fehler || gut.satz.stehtS == null || rufe[0] !== "/schirm") f.push(`satz krater: ${JSON.stringify(gut).slice(0, 160)}`);
    // (platz52 A162) das Auge der Reise: die Bilder unter dem Ladeschirm rahmen rot, die Zeile nennt sie und den Weg des Auges
    const au = augeUrteil([{ s: 0, y: 2, lade: false }, { s: 0.5, y: 40, lade: true, zoom: true }, { s: 1, y: 900, lade: false, zoom: true }, { s: 1.5, y: 3, lade: false }]); // prettier-ignore
    if (au.lade !== 1 || !au.rot.has(1) || au.rot.size !== 1 || !/Ladeschirm in 1 · Auge y 2 → 900 → 3 m · Zoom in 2/.test(au.zeile)) f.push(`das Auge der Reise: ${au.zeile}`); // prettier-ignore
    if (augeUrteil([{ s: 0, y: 2, lade: false }]).lade !== 0) f.push("das Auge ohne Ladeschirm las einen");
    // der Wald nach der Ankunft: ein Baum, der nach dem letzten Zoom-Bild neu im Schirm steht, zählt; der Zoom selbst zählt nie
    const aw = augeUrteil([{ wb: 0, zoom: true }, { wb: 50, zoom: true }, { wb: 40 }, { wb: 60 }, { wb: 60 }, { wb: 61 }]);
    if (aw.wald !== 2 || !/Bäume neu nach Ankunft in 2 von 3 Bildern \(40 → 61\)/.test(aw.zeile)) f.push(`der Wald nach der Ankunft: ${aw.zeile}`); // prettier-ignore
    if (augeUrteil([{ wb: 9, zoom: true }, { wb: 70 }, { wb: 70 }]).wald !== 0) f.push("der stehende Wald zählte einen Baum");
    // kein Baum im Blick (Fund 18.12.: „0 von 10 Bildern (0 → 0)“ las sich als bestanden): nicht geurteilt, nie 0 von n
    const a0 = augeUrteil([{ wb: 0, zoom: true }, ...Array.from({ length: 11 }, () => ({ wb: 0 }))]);
    if (a0.wald !== null || !/nicht geurteilt: kein Baum im Blick \(0 → 0\)/.test(a0.zeile) || /0 von 10/.test(a0.zeile)) f.push(`der leere Blick urteilte: ${a0.zeile}`); // prettier-ignore
    // der Takt wartet nie: ein Schuss, der 9,6 s nach seinem Takt kam, stand hinter einem langen Bild — gelb, beim Namen in der Zeile
    const ag = augeUrteil([{ s: 0, y: 2, warteMs: 120 }, { s: 0.5, y: 2, warteMs: 9600 }, { s: 1, y: 2, warteMs: 9100 }]);
    if (ag.gelb.size !== 2 || ag.gelb.has(0) || !/hinter langem Bild 2 \(längstes 9\.6 s\)/.test(ag.zeile)) f.push(`das Auge hinter langem Bild: ${ag.zeile}`); // prettier-ignore
    const arP = augeRaster([{ W: 4, H: 2, u8: new Uint8Array(32).fill(200) }, null, null], new Set([1]), new Set([2]), 10, 2);
    const ar = { W: arP.readUInt32BE(16), H: arP.readUInt32BE(20) }; // die Kopf-Zeile IHDR: Breite und Höhe
    if (ar.W !== 6 + 2 * (20 + 6) || ar.H !== 6 + 2 * (10 + 6)) f.push(`das Raster des Auges: ${JSON.stringify(ar)}`);
    // die Gipfel des Fadens: der Takt trägt 3 s, darunter der Weg 2 s (eigen), die Wiese 1 s — der Takt führt „mit allem darunter“
    const pk = (id, fn, ch) => ({ id, callFrame: { functionName: fn, url: "http://x/stamm/a.js", lineNumber: id }, children: ch });
    const pg = profilGipfel({ nodes: [pk(1, "(root)", [2]), pk(2, "takt", [3, 4]), pk(3, "weg", []), pk(4, "wiese", [])], samples: [3, 3, 4], timeDeltas: [1e6, 1e6, 1e6] }); // prettier-ignore
    if (!/eigen: weg a\.js:4 2\.0 s · wiese a\.js:5 1\.0 s/.test(pg || "") || !/darunter: takt a\.js:3 3\.0 s/.test(pg || "")) f.push(`die Gipfel des Fadens: ${pg}`); // prettier-ignore
    // (platz3 A162) am Deckel mit offenem Term nennt der Griff nie „steht“
    const offenZ = satzStandZeile(21.7, { deckel: true, offen: { boden: 18, terme: { boden: { n: 18, halter: "der Boden wächst" } } } });
    if (/steht nach/.test(offenZ) || !/NOCH OFFEN nach 21\.7 s: boden 18/.test(offenZ)) f.push(`der Griff nennt den offenen Boden steht: ${offenZ}`); // prettier-ignore
    if (satzStandZeile(3, { deckel: false, offen: {} }) !== "steht nach 3 s") f.push("der stehende Satz heißt nicht steht");
    // (platz52 A162) am Deckel trägt der Satz keine Zahl des Stands: der Griff druckte `stehtS` als „steht nach n s“ bei boden 39 offen
    const ob = { boden: 39, terme: { boden: { n: 39, halter: "39 Kacheln im Neubau" } } };
    const stubOffen = Object.assign(stub(null), { innen: async (w, b) => ({ datei: b.datei }) }); // eigene Tür: die Absage zählt die Rufe des geteilten Stubs
    stubOffen.page = { evaluate: async (fn) => (fn === SATZ_LAUF ? { satz: "krater", zeilen: [], vorher: [0, 0, 0], nachher: [9000, 40, 120], laufS: 20, frist: false } : fn === ANKUNFT_OFFEN ? ob : {}) }; // prettier-ignore
    const offenSatz = (await satz(stubOffen, { satz: "krater" })).satz || {};
    if (offenSatz.stehtS != null || !(offenSatz.offenS > 0) || !/NOCH OFFEN nach [\d.]+ s: boden 39/.test(((offenSatz.zeilen || [])[0] || {}).t || "")) f.push(`der offene Satz trägt eine Zahl des Stands: ${JSON.stringify(offenSatz).slice(0, 160)}`); // prettier-ignore
    const still = await satz(stub({ satz: "krater", zeilen: [], vorher: [5, 0, 5], nachher: [5, 0, 5], laufS: 1, frist: false }), { satz: "krater" }); // prettier-ignore
    if (!/reist nicht/.test(still.fehler || "")) f.push(`der Zeuge schwieg: ${JSON.stringify(still).slice(0, 120)}`);
    for (const k of ["chat.befehl.spule", "chat.befehl.spule.nichts"]) if (satzReisteNicht({ satz: "spule 12 h", vorher: [0, 0, 0], nachher: [0, 0, 0], zeilen: [{ k }] })) f.push(`die Reise in der Zeit heißt rot (${k})`); // prettier-ignore
    // am Ziel schon (11.12. an der OMEN: „krater“ zum zweiten Mal, 0 km fort) — das Spiel nennt das Bleiben, der Zeuge bleibt still
    const da = await satz(stub({ satz: "krater", zeilen: [{ k: "chat.befehl.reise.schon", t: "schon hier" }, { k: "chat.befehl.krater.weg", t: "0 km" }], vorher: [5, 0, 5, 1, 2], nachher: [5, 0, 5, 1, 2], laufS: 1, frist: false }), { satz: "krater" }); // prettier-ignore
    if (da.fehler || da.satz.bleibt !== "schon hier") f.push(`das genannte Bleiben las sich rot: ${JSON.stringify(da).slice(0, 120)}`);
    const ab = await satz(stub({ satz: "krater", zeilen: [{ k: "chat.befehl.reise.ohne-ort", t: "kein Krater" }], vorher: [5, 0, 5], nachher: [5, 0, 5], laufS: 1 }), { satz: "krater" }); // prettier-ignore
    if (!/sagte ab/.test(ab.fehler || "") || rufe.length !== 3) f.push(`die Absage (${rufe.length} Rufe der Tür, die Absage wartet nicht): ${JSON.stringify(ab).slice(0, 120)}`);
    // (platz6 A134) „reise heim“ ohne Heimat im Speicher (Meister-Welt 15.12. 02:20): das Spiel sagt ab, die Antwort nennt seinen Text;
    // die Mutante (die Absage nur ohne-ort|fehler, der Griff vor A134) hieße es „reist nicht … keine Absage“
    for (const k of ["chat.befehl.reise.heim-fehlt", "chat.befehl.welt.wechsel-verweigert", "chat.befehl.reise.nicht"]) {
        const h = await satz(stub({ satz: "reise heim", zeilen: [{ k, t: "Die Heimat ab12cd34… liegt nicht im Speicher." }], vorher: [0.1, 15.6, -0.3, -22, 170], nachher: [0.1, 15.6, -0.3, -22, 170], laufS: 0 }), { satz: "reise heim" }); // prettier-ignore
        if (!/sagte ab: Die Heimat/.test(h.fehler || "")) f.push(`die Absage ${k} las sich als ${JSON.stringify(h.fehler)}`);
        if (satzReisteNicht({ satz: "reise heim", zeilen: [{ k }], vorher: [0, 0, 0, -22, 170], nachher: [0, 0, 0, -22, 170] })) f.push(`der Zeuge der Reise las ${k} als Stehen`); // prettier-ignore
        if (/ohne-ort|fehler/.test(k)) f.push(`die Mutante „Absage nur ohne-ort|fehler“ fing ${k} schon — der Fall prüft nichts`);
    }
    // (platz6 A134) DER HEIMWEG AM ORT (Meister-Welt 15.12. 03:13, `satz 'reise heim'` reiste und hieß rot): der Spieler bleibt an x, z,
    // die Heimat trägt keinen Teil — das Gehen des Teils ist Reise; die Mutante (der Teil zählte nur, wenn nachher einer stand) hieße es Stehen
    const heimweg = { satz: "reise heim", zeilen: [{ k: "chat.befehl.reise.heim", t: "Heim" }], vorher: [0.1, 15.6, -0.3, -22, 170], nachher: [0.1, 15.6, -0.3] }; // prettier-ignore
    if (satzReisteNicht(heimweg)) f.push(`der Heimweg am Ort las sich als Stehen: ${satzReisteNicht(heimweg)}`);
    const altTeil = (e) => e.nachher.length > 3 && (e.nachher[3] !== e.vorher[3] || e.nachher[4] !== e.vorher[4]);
    if (altTeil(heimweg)) f.push("die Mutante „Teil nur, wenn nachher einer steht“ las den Heimweg schon als Reise — der Fall prüft nichts");
    const bleibtTeil = { satz: "reise -22 170", zeilen: [], vorher: [0, 0, 0, -22, 170], nachher: [0, 0, 0, -22, 170] };
    if (!satzReisteNicht(bleibtTeil)) f.push("derselbe Teil am selben Ort ohne Absage las sich als Reise");
    const nein = await satz(stub({ fehler: "x" }), { satz: "krater\nx" });
    if (!/eine Zeile/.test(nein.fehler || "")) f.push(`der Text vor der Seite: ${JSON.stringify(nein)}`);
    // (platz6 A134) DIE SEITE OHNE SPIELER (Meister-Welt 15.12. 01:30, „reading 'position'“): der Lauf sagt mit Grund ab, nie ein Wurf;
    // mit Kamera ohne Spieler liest er die Kamera; der Stand ohne Spieler heißt ROT. Die Mutante „st.playerMesh“ (der Lauf vor A134) wirft
    const seite = (S) => ({ state: S, chatSatzReise: () => ({ satz: "reise -22 170" }), _gelaende: () => ({ ort: {} }), constructor: { _tIn: (l, k) => k } }); // prettier-ignore
    const lauf = async (R, fn = SATZ_LAUF) => {
        const alt = globalThis.r;
        globalThis.r = R;
        try {
            return await fn(["reise -22 170", 10]);
        } catch (x) {
            return { wurf: x.message };
        } finally {
            if (alt === undefined) delete globalThis.r;
            else globalThis.r = alt;
        }
    };
    const leer = await lauf(seite({ playerMesh: null, camera: null }));
    if (!leer.ohneLage || leer.wurf) f.push(`die Seite ohne Spieler: ${JSON.stringify(leer).slice(0, 120)}`);
    const kam = await lauf(seite({ playerMesh: null, camera: { position: { x: 3, y: 4, z: 5 } } }));
    if (kam.fehler || String(kam.vorher) !== "3,4,5") f.push(`die Seite mit Kamera ohne Spieler: ${JSON.stringify(kam).slice(0, 120)}`);
    const altLauf = async () => [st.playerMesh.position.x]; // eslint-disable-line no-undef
    globalThis.st = { playerMesh: null };
    const mut = await lauf(seite({ playerMesh: null, camera: null }), altLauf);
    delete globalThis.st;
    if (!mut.wurf) f.push("die Mutante „st.playerMesh“ (die Lage vor A134) warf nicht — der Fall misst nichts");
    const weg = await satz(stub({ satz: "reise -22 170", zeilen: [], vorher: [5, 0, 5], nachher: null, laufS: 1, frist: false }), { satz: "reise -22 170" }); // prettier-ignore
    if (!/weder Spieler noch Kamera/.test(weg.fehler || "")) f.push(`der Stand ohne Spieler las sich nicht rot: ${JSON.stringify(weg).slice(0, 120)}`);
    return { f, faelle: 6 + SYSTEM.length + 1 + 1 + 5 + 5 + 4, system: SYSTEM.length - offenSys.length, ohneTor };
}

module.exports = { WEGE, WEGE_BAND, BAHN_DING, wegeSelbsttest, dslAusWorten, dslProgrammPruefen, satzPruefen, satzSelbsttest, SATZ_BAND, PAAR_BAND, PAAR_REIHE_1112, gliedNach, GLIED_ENDE, gliedEndet, gliedWahl, gliedBild, gliedHaelt, gliedOffen, paarSpiel, paarSelbsttest, REIHE_BAND, gliedLiest, reiheBuchen, reiheZeile, reiheAntwort, reiheHaelt, leserGrenze, BILD_FRIST_BAND, bildFrist, bildFristHaelt, griffBild, SCHAU_BAND, schauAnkunft, schauHaelt, leserSchauHaelt }; // prettier-ignore
