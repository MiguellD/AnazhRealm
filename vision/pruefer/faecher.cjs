// faecher.cjs — DER FÄCHER: die EINE Probe-Bauart der Augen-Sprossen (R11, vision/REGELN.md). Eine Station der Punkte-Maschine schießt
// EIN Bild an EINER Pose (Deckel 60 s je Leiter); ein Blind-Blatt braucht ≥ 40 Paare (Isola et al. 2017: 40 Urteile je Sitzung nach
// 10 Übungen). Der Fächer schießt darum je Sprosse ≥ 40 Posen aus dem GESETZ ihrer Station — dieselbe Seiten-Funktion, dieselbe
// Formel der Pose, aufgefächert über die Adressen (Häuser, Äcker), Richtungen und Tageszeiten, die das Gesetz hergibt; gezählt und
// wiederholbar, nie von Hand gesucht. Gibt das Gesetz an < 40 Posen das Motiv her, ist das Urteil „Umfang nicht erzeugbar: n von
// 40“ mit Datei:Zeile — keine gestellte Pose, kein Ersatz-Motiv. Je Bild ≥ 720 Zeilen (am PNG gelesen) und eine Akte (sha, Gerät,
// Ort, Saat, Pose, Uhr).
//
//   node vision/pruefer/faecher.cjs start   --spiel <Spiel-Baum am Kopf> --aus <Ordner außerhalb> [--ort dorf] [--port 4631] [--seite-port 4611]
//   node vision/pruefer/faecher.cjs schiesse --sprosse <leiter#n>[,<leiter#n>…] --spiel <Baum> --aus <Ordner> [--port 4631] [--lauf-s 270]
//   node vision/pruefer/faecher.cjs stop    --aus <Ordner> [--port 4631]
//   node vision/pruefer/faecher.cjs --selftest
//
// `start` fährt den eigenen save-server (eigener Port) und die Werkbank `--echt --seite` an ihm (eigene PIDs in <aus>/sitzung.json),
// stellt an den Messort und prüft Seite, Version und Schirm; zwischen den Befehlen ruht der Loop der Werkbank. `schiesse` nimmt die
// Posen der Sprosse aus der Seite, schießt, was fehlt (ein vorhandenes Bild bleibt), und endet vor `--lauf-s`. Jeder Befehl läuft
// unter dem GPU-Schloss (meisterkarte-quelle/punkte/werkzeug/gpu-lauf.sh, ≤ 5 min); `stop` beendet nur die eigenen PIDs.
// Danach: paare.cjs --spiel <aus>/<leiter.n>/bild.
"use strict";
const fs = require("fs");
const path = require("path");
const http = require("http");
const crypto = require("crypto");
const { spawn, execFileSync } = require("child_process");

const MIN = 40; // Paare je Blatt (pruefer.cjs MIN_PAARE)
const MAX = 44; // der Fächer schießt, bis 44 Bilder das Motiv tragen: Dubletten und dunkle Bilder kosten kein Blatt
// DAS MOTIV IM BILD: die Abnahme der Werkbank (/bild: Blickziel frei, Sicht frei) ist der Richter des Spiels — ein Bild, dessen Ziel
// hinter Gelände liegt oder dessen Sicht Laub verdeckt, trägt das Motiv nicht und zählt nicht (es liegt unter nicht/, mit Akte)
const GRUEN = (abnahme) => /ABNAHME GRÜN/.test(abnahme);
// AN DER POSE: die Werkbank sucht ohne `wahl: 0` bis zu 42 Kameras um ein verdecktes Ziel (scripts/werkbank.cjs `__blickWahl`) und
// schießt dort — „Blick-Wahl N Posen“ mit N ≥ 2 heißt: das Bild steht NICHT an der Pose des Gesetzes (wiese 26.11.: 16 von 45
// tragenden Pflanzen-Bildern, die Kamera 3–18 m näher, die Krone wieder angeschnitten). Ein Rahmen-Bild zählt nur an seiner Pose.
const AN_DER_POSE = (abnahme) => !/Blick-Wahl ([2-9]|\d\d+) Posen/.test(abnahme);
const ZEILEN = 720;
// die Tageszeiten des Fächers: Tag zwischen 07:55 und 16:05 (die Stationen schießen am Mittag oder zur Uhr der Sitzung)
const UHREN = [0.5, 0.4, 0.6, 0.33, 0.67, 0.45, 0.55, 0.36, 0.64];
const STATIONEN = path.join(__dirname, "..", "..", "meisterkarte-quelle", "punkte", "stationen");

// die Seiten-Funktionen einer Stations-Datei (ihr `seite: { … }` je Leiter) — der Fächer ruft das Gesetz der Station, nie eine Abschrift
function stationsSeite(datei) {
    const defs = {};
    const F = new Proxy({}, { get: (_, k) => (k === "leiter" ? (id, def) => ((defs[id] = def), { id }) : () => ({})) });
    const m = require(path.join(STATIONEN, datei));
    if (typeof m === "function") m(F);
    return defs;
}
const seiteVon = (datei, leiter, name) => {
    const d = stationsSeite(datei)[leiter];
    if (!d || !d.seite || typeof d.seite[name] !== "function") throw new Error("Gesetz fehlt: " + datei + " trägt an " + leiter + " keine Seiten-Funktion " + name);
    return String(d.seite[name]);
};
// die Seiten-Funktion STADT mit ihrer eigenen Zählung je Richtung: drei Zeilen ihres Ortsrands, am Wortlaut gefasst (ändert die Station
// sie, wirft der Fächer beim Namen statt still eine andere Zählung zu fahren)
function stadtAlle() {
    let s = seiteVon("k2-mensch-stadt.js", "mensch.stadt.groesse", "STADT");
    for (const [a, b] of [
        ["for (let i = 0; i < 8; i++) {", "for (let i = 0; i < 16; i++) {"],
        ["const a = (i * Math.PI) / 4;", "const a = (i * Math.PI) / 8;"],
        ["if (!best || L.length > best.L.length) best = { P, L, grad: i * 45 };", "if (!best || L.length > best.L.length) best = { P, L, grad: i * 22.5 }; (aus.alle = aus.alle || []).push({ P, n: L.length, grad: i * 22.5 });"],
    ]) {
        if (!s.includes(a)) throw new Error("Gesetz fehlt: k2-mensch-stadt.js trägt die Zeile des Ortsrands nicht mehr („" + a + "“)");
        s = s.replace(a, () => b);
    }
    return s;
}
// die Namen der Arten als Gattung (die Klasse im Blatt; der Schlüssel ist die Art des Gesetzes, k2-leben.js:162)
const PFLANZEN_NAME = { baum_birke: "Birke", baum_buche: "Buche", baum_eiche: "Eiche", baum_erle: "Erle", baum_kiefer: "Kiefer", baum_palme: "Palme", baum_tanne: "Tanne", baum_zypresse: "Zypresse", baum_mammut: "Mammutbaum", baum_totholz: "Totholz", baum_karst: "Karst-Baum", busch_hazel: "Hasel", farn_busch: "Farn", blume_gross: "Blume" };
const SAAT = "const saat = r.state.worldMeta && r.state.worldMeta.seed != null ? r.state.worldMeta.seed : null;";
// die Reise in der Seite: derselbe Weg wie scripts/werkbank.cjs reiseDesOrts (Satz → `_chatDispatchLegacyCommand` → die Welt des Orts
// erwacht → der Faden bereit), der Loop danach wieder aus
const REISE =
    "const reise = async (satz) => { const t0 = performance.now(), [b, l] = satz.split(/\\s+/).slice(1).map((s) => Math.round(Number(s.replace(',', '.')) * 100) / 100);" +
    " const da = () => { const t = r._gelaende().ort.teil; return !!t && t.breite === b && t.laenge === l; }; if (da()) return { neu: false }; const aus = []; window.__loop(1);" +
    " try { r._chatDispatchLegacyCommand(satz, null, (z) => aus.push(z)); await window.__weltDa(() => aus.length > 0);" +
    "  if (!aus.some((z) => Array.isArray(z) && z[0] === 'chat.befehl.reise.ziel')) return { fehler: JSON.stringify(aus).slice(0, 300) };" +
    "  if ((await r.erwacht) === false) return { fehler: 'die Welt des Orts erwacht nicht' }; await window.__weltDa(() => r.state.voxelWorkerReady); } finally { window.__loop(); }" +
    " if (!da()) return { fehler: 'die Seite steht danach nicht an ' + b + ' ' + l }; return { neu: true, welt: r.state.worldMeta.worldId, ms: Math.round(performance.now() - t0) }; };";
// DER RAHMEN DES MOTIVS (die EINE Pose jedes Ding-Motivs: Pflanze, Haus): das ganze Ding im Bild, freie Sicht. Kanonische Ansicht nach
// Palmer, Rosch & Chase 1981 / Blanz, Tarr & Bülthoff 1999: Verdeckung wird gemieden, 30–45° neben der Front, Blick knapp über Grund
// (12–15° Höhe) — Band hier: die Höhe des Dings füllt 1/1,3 der Bildhöhe (15 % Rand je Seite), Blick auf halbe Höhe, Neigung ≤ 30°,
// das Auge 1,7 m über dem Gelände, unter keinem Dach; frei heißt: kein Strahl Auge → Mitte · Scheitel · Fuß trifft Gelände oder Bau
// vor dem Ding (`_fieldRaycast`, die Bauten ohne das Ziel selbst) und keine Krone der Kronen-Karte (`wegeKarte.kronen`, Radius
// `_kronenRadiusFuer`, Scheitel `_kronenOben`) steht im Kegel vom Auge zum Umriss des Dings über dessen unterem Sehstrahl.
// T = { x, z, y0 (Fuß), h (Höhe), rad (halbe Breite), [hx, hz: die Halb-Maße der Hülle — dann misst der Abstand von der Front in
// Blickrichtung, nicht von der Mitte: der erste Bogen der Häuser stand mit der halben Diagonale davor, das Haus füllte ~50 statt
// 77 % der Bildhöhe], ohne (der Eintrag des Ziels) }; mehr = weitere Hindernisse { x, z, rad, oben }
const RAHMEN =
    "const RW = r.state, VF = RW.camera.fov * Math.PI / 180, HF = 2 * Math.atan(Math.tan(VF / 2) * 1280 / 720), RAND = 1.3, NEIG = 30 * Math.PI / 180;" +
    "const KR = []; { const wk = RW.wegeKarte; if (wk && wk.kronen) for (const c of wk.kronen.values()) KR.push({ x: c[0], z: c[1], rad: c[2], oben: r._kronenOben(c) }); }" +
    "const rahmen = (T, az, mehr) => {" +
    " const ca = Math.abs(Math.cos(az)), sa = Math.abs(Math.sin(az)), tief = T.hx != null ? T.hx * ca + T.hz * sa : T.rad, breit = T.hx != null ? T.hx * sa + T.hz * ca : T.rad;" +
    " const d = tief + Math.max(RAND * T.h / (2 * Math.tan(VF / 2)), RAND * breit / Math.tan(HF / 2), 2);" +
    " const ex = T.x + Math.cos(az) * d, ez = T.z + Math.sin(az) * d, ey = r.getTerrainHeightAt(ex, ez) + 1.7, ly = T.y0 + T.h / 2;" +
    " const aus = { frei: false, az, d, pose: { px: +ex.toFixed(2), py: +ey.toFixed(2), pz: +ez.toFixed(2), lx: +T.x.toFixed(2), ly: +ly.toFixed(2), lz: +T.z.toFixed(2) } };" +
    " if (Math.abs(Math.atan2(ly - ey, d)) > NEIG) return Object.assign(aus, { grund: 'Neigung' });" +
    " const dach = r._fieldRaycast(ex, ey + 40, ez, ex, ey + 0.2, ez, { gelaende: false, durchPflanzen: true }); if (dach && dach.hit) return Object.assign(aus, { grund: 'Dach' });" +
    " for (const ty of [ly, T.y0 + T.h * 0.95, T.y0 + Math.min(0.6, T.h * 0.3)]) { const q = r._fieldRaycast(ex, ey, ez, T.x, ty, T.z, { durchPflanzen: true, ohne: T.ohne || null });" +
    "  if (q && q.hit && Math.hypot(q.x - T.x, q.z - T.z) > T.rad + 1) return Object.assign(aus, { grund: 'Strahl' }); }" +
    " const L2 = Math.hypot(T.x - ex, T.z - ez), ux = (T.x - ex) / L2, uz = (T.z - ez) / L2; let n = 0;" +
    " for (const c of (mehr || []).concat(KR)) { if (Math.abs(c.x - T.x) > d + 30 || Math.abs(c.z - T.z) > d + 30 || Math.hypot(c.x - T.x, c.z - T.z) < 0.6) continue;" +
    "  const vx = c.x - ex, vz = c.z - ez, t = vx * ux + vz * uz; if (t <= -c.rad || t >= L2 - T.rad * 0.5) continue;" +
    "  const tt = Math.max(0, t), p = Math.abs(vx * uz - vz * ux); if (p >= c.rad + (tt / L2) * T.rad * 1.15) continue;" +
    "  if (Number.isFinite(c.oben) && c.oben < ey + (T.y0 - ey) * tt / L2) continue; n++; }" +
    " return Object.assign(aus, { frei: n === 0, n, grund: n ? 'Krone' : null }); };" +
    // DAS ZIEL EINDEUTIG (29.11., mensch.bau.bedarf#1 an e80f9c5d: der Prüfer verweigerte an der Schlagseite „Wohnhaus in 14 von 44
    // Antworten, die Wahrheit trägt es in 5“ — der 16:9-Rahmen um ein Haus holt den Nachbarbau gleicher Größe mit ins Bild, die Frage
    // „das Gebäude in der Bildmitte“ hat zwei Antworten; Salienz-Korpora verwerfen solche Bilder statt sie zu raten, Li et al. 2014,
    // arXiv 1412.5027: das salienteste Objekt ist das mit dem höchsten Anteil der Fixationen): eine Ansicht trägt das Ziel nur, wenn
    // kein anderer Bau mit Gestalt (`blockerAABBs`) im waagrechten Bildwinkel steht, dessen scheinbare Höhe (Höhe / Abstand) ≥ 0,6 der
    // des Ziels ist — näher oder bis zum dreifachen Ziel-Abstand dahinter; sonst ist die Ansicht nicht frei (grund „Nachbar“)
    "const NB = []; for (const e of RW.architectures || []) { const BX = e && e.blockerAABBs; if (!BX || !BX.length || !e.position) continue; let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity, top = -Infinity;" +
    " for (const b of BX) { x0 = Math.min(x0, b.minX); x1 = Math.max(x1, b.maxX); z0 = Math.min(z0, b.minZ); z1 = Math.max(z1, b.maxZ); top = Math.max(top, Number.isFinite(b.topY) ? b.topY : b.maxY); }" +
    " NB.push({ e, x: (x0 + x1) / 2, z: (z0 + z1) / 2, h: top - e.position.y, rad: Math.hypot(x1 - x0, z1 - z0) / 2 }); }" +
    "const EINDEUTIG = 0.6, eindeutig = (T, g) => { if (!g.frei) return g; const p = g.pose, dT = Math.hypot(T.x - p.px, T.z - p.pz) || 1, az = Math.atan2(T.z - p.pz, T.x - p.px), hT = T.h / dT;" +
    " for (const q of NB) { if (q.e === T.ohne) continue; const dx = q.x - p.px, dz = q.z - p.pz, dq = Math.hypot(dx, dz); if (dq < 1 || dq > dT * 3) continue;" +
    "  let w = Math.atan2(dz, dx) - az; w = Math.atan2(Math.sin(w), Math.cos(w)); if (Math.abs(w) - Math.atan(q.rad / dq) > HF / 2) continue;" +
    "  if (q.h / dq >= EINDEUTIG * hT) return Object.assign(g, { frei: false, grund: 'Nachbar' }); } return g; };";
// DAS PROFIL-GESETZ DES FORMSCHATZES (k2-planet.js:2662 PROFIL_AN, im Rumpf der Planet-Probe, kein `seite`-Export): am Wortlaut aus der
// Station gefasst — der Querschnitt je Saat × Stelle, die Klasse V-Tal/Trog aus dem Exponenten b; dazu die Richtung des Laufs (talauf)
// und die Lagen der 20 Saaten (k2-planet.js:2610 lagePunkt, :2613 die Land-Orte). Ändert die Station den Wortlaut, wirft der Fächer
function formschatzGesetz() {
    const t = fs.readFileSync(path.join(STATIONEN, "k2-planet.js"), "utf8");
    const a = t.indexOf("const formschatz = {");
    const fang = (von, bis, ab) => {
        const i = t.indexOf(von, ab), j = i < 0 ? -1 : t.indexOf(bis, i);
        if (i < 0 || j < 0) throw new Error("Gesetz fehlt: k2-planet.js trägt „" + von.slice(0, 50) + "“ nicht mehr");
        return t.slice(i, j);
    };
    const p0 = t.indexOf("const PROFIL_AN = ", a);
    if (a < 0 || p0 < 0) throw new Error("Gesetz fehlt: k2-planet.js trägt PROFIL_AN im Formschatz nicht mehr");
    let profil = fang("async (r, T, a, mit) => {", "\n                const zahl = (aus, f)", p0).trim().replace(/;$/, "");
    const alt = "y: R3(h0) };";
    if (!profil.includes(alt)) throw new Error("Gesetz fehlt: PROFIL_AN gibt „" + alt + "“ nicht mehr zurück");
    // dazu der QUERSCHNITT selbst (die Normale nx/nz und die Abstände des Gesetzes, je Seite die Höhe über der Sohle h0): aus ihm stellt
    // QUER die Pose — kein zweiter Gradient
    if (!/const nx = -q\.fz, nz = q\.fx, h0 = /.test(profil) || !/for \(const d of mit\.abstaende\)/.test(profil)) throw new Error("Gesetz fehlt: PROFIL_AN trägt die Normale nx/nz oder die Abstände des Querschnitts nicht mehr");
    profil = profil.replace(alt, () => "y: R3(h0), fx: q.fx, fz: q.fz, nx, nz, prof: mit.abstaende.map((d) => [d, R3(K.hoehe(L, q.x + nx * d, q.z + nz * d, true) - h0), R3(K.hoehe(L, q.x - nx * d, q.z - nz * d, true) - h0)]) };");
    return { profil, punkt: fang("const lagePunkt = (k) =>", "\n", a), orte: fang("for (let k0 = 0; orte.length < 50 && k0 < 2000;", "\n", a) };
}
// DIE POSE AM QUERSCHNITT (29.11., formschatz#1 am 0318bc05: „Ego 8 m über der Sohle, Blick talauf“ zeigte in 4 von 4 Bildern eine flache
// Aue ohne Flanke, V-Tal und Trog gleich): das Ego steht auf der höheren Flanke QUER zur Talachse (die Normale des Gesetzes), dort, wo
// ihr Hang die Höhe F × Rand erreicht (Rand = die niedrigere der beiden Randhöhen des Querschnitts, das Tal trägt beide Flanken bis
// dorthin), Augenhöhe 1,7 m; der Blick geht über die Sohle auf die Gegenflanke an derselben Höhe, gesenkt auf F/2 — im Rahmen stehen
// der eigene Hang, die Sohle und die Gegenflanke bis zum Rand. Kein Meter-Wert: Höhe und Abstand kommen aus dem Querschnitt.
// Die Klasse lebt im Querprofil (Svensson 1959: y = a·x^b, Trog Lapporten b 2,05–2,18; Amerson et al. 2007: fluvial 1,28, glazial 1,54
// im Mittel) — darum steht der Rahmen quer zur Achse, nie talauf
const QUER_F = 0.5;
function QUER(w, F) {
    const P = (w.prof || []).filter((p) => Number.isFinite(p[1]) && Number.isFinite(p[2]));
    if (P.length < 2 || !Number.isFinite(w.nx) || !Number.isFinite(w.nz)) return null;
    const rand = (j) => Math.max(...P.map((p) => p[j]));
    const s = rand(1) >= rand(2) ? 1 : 2, o = 3 - s, H = Math.min(rand(1), rand(2));
    if (!(H > 0)) return null;
    const an = (j, z) => {
        let a = [0, 0];
        for (const p of P) {
            if (p[j] >= z) return a[0] + ((z - a[1]) / (p[j] - a[1] || 1)) * (p[0] - a[0]);
            a = [p[0], p[j]];
        }
        return null;
    };
    const dE = an(s, F * H), dO = an(o, F * H);
    if (!(dE > 0) || !(dO > 0)) return null;
    const sg = s === 1 ? 1 : -1, r2 = (v) => +v.toFixed(2);
    return {
        rand: r2(H), dE: r2(dE), dO: r2(dO), neigung: r2((Math.atan((F * H) / dE) * 180) / Math.PI),
        pose: { px: r2(w.x + sg * w.nx * dE), py: r2(w.y + F * H + 1.7), pz: r2(w.z + sg * w.nz * dE), lx: r2(w.x - sg * w.nx * dO), ly: r2(w.y + (F * H) / 2), lz: r2(w.z - sg * w.nz * dO) },
    };
}

// DAS BODEN-GESETZ DER STATION (k2-planet.js, Leiter planet.relief.boden S1, im Rumpf der Planet-Probe, kein `seite`-Export): am
// Wortlaut aus der Station gefasst — der Boden am Punkt (`BODEN_AN`: Hang, Schutt, Fels/Stoff, Feuchte, Moos, Klasse), die Zufallsposen
// der Saat 12345 (±1 500 m, 3 × 3 Punkte à 10 m; der Fächer nimmt den MITTELPUNKT jeder Pose und reicht den Strom der Saat bis 100
// Posen, die Station misst die ersten 30) und die Pose der Sprosse (`HANG_BLICK`: Ego 1,7 m, Blick auf den nächsten Hang). Ändert
// die Station den Wortlaut, wirft der Fächer
function bodenGesetz() {
    const t = fs.readFileSync(path.join(STATIONEN, "k2-planet.js"), "utf8");
    const fn = (name) => {
        const a = t.indexOf("const " + name + " = ");
        const e = a < 0 ? -1 : t.indexOf("\n                };\n", a);
        if (a < 0 || e < 0) throw new Error("Gesetz fehlt: k2-planet.js trägt " + name + " im Boden nicht mehr");
        return t.slice(a + ("const " + name + " = ").length, e + 18).trim();
    };
    const s = t.indexOf("let sz = 12345;"), g = t.indexOf("for (let p = 0; p < (Number(u1.posen) || 30); p++)", s);
    if (s < 0 || g < 0) throw new Error("Gesetz fehlt: k2-planet.js trägt die Zufallsposen der Saat 12345 (sz, ORTE) im Boden nicht mehr");
    return { an: fn("BODEN_AN"), blick: fn("HANG_BLICK"), posen: t.slice(s, t.indexOf("\n", g)).replace("(Number(u1.posen) || 30)", "N") };
}

// DAS GESETZ DER FELSWAND (planet.geologie.gebirge#1): FELS_AN der Station (k2-planet.js) — Zone des Planet-Fadens, Wände ≥ 40° und
// ihr Einfallen (gelaende-core `felsEinfall`), dazu die zehn steilsten Wände je Lage (≥ 60 m auseinander); der Fächer ruft es wörtlich, nie eine Abschrift
function gebirgeGesetz() {
    const t = fs.readFileSync(path.join(STATIONEN, "k2-planet.js"), "utf8");
    const a = t.indexOf("const FELS_AN = async (r, T, a, mit) => {");
    const e = a < 0 ? -1 : t.indexOf("\n            };\n", a);
    if (a < 0 || e < 0) throw new Error("Gesetz fehlt: k2-planet.js trägt FELS_AN im Gebirge nicht mehr");
    const fn = t.slice(a + "const FELS_AN = ".length, e + 14).trim();
    if (!/bilder: steil/.test(fn)) throw new Error("Gesetz fehlt: FELS_AN gibt die steilsten Wände („bilder: steil“) nicht zurück");
    return fn;
}

// JE SPROSSE: der Messort, die Zeile des Gesetzes, der Rumpf in der Seite (r = Welt, T = THREE) → { saat, posen: [{ pose, wort }], lage }
const SPROSSEN = {
    // der Ortsrand: die Station nimmt von 8 Richtungen die mit den meisten Häusern im Kegel der Kamera (k2-mensch-stadt.js:224–236,
    // ihr `imBlick`) — der Fächer nimmt 16 Richtungen desselben Kreises (R + 20 m, 8 m über Grund, Blick auf die Mitte) und nennt je
    // Richtung dieselbe Zählung. Sie kennt keine Verdeckung (Radeon 26.11.: „10 Häuser im Bild“ bei 67,5°, das Bild zeigt Wald):
    // das Motiv richtet die Abnahme der Werkbank — die Mitte frei, oder ein Haus des Weilers davor
    "mensch.stadt.groesse#1": {
        ort: "dorf",
        gesetz: "meisterkarte-quelle/punkte/stationen/k2-mensch-stadt.js:224",
        faecher: "16 Richtungen um die Mitte der Häuser × Tageszeit",
        mehr: { wahl: 0 },
        motiv: (a) => GRUEN(a) || /Blickziel verdeckt von (an Punkt \d+ )?bauSatz/.test(a),
        rumpf: () =>
            SAAT +
            "const D = await (" + stadtAlle() + ")(r, T, { rand: true });" +
            "if (!D || D.fehler || !D.rand || !D.alle) return { saat, posen: [], lage: (D && D.fehler) || 'kein Ortsrand' };" +
            "const posen = D.alle.map((x) => ({ pose: x.P, wort: 'Ortsrand ' + x.grad + ' Grad, ' + x.n + ' Häuser im Bild' }));" +
            "return { saat, posen, lage: 'R ' + D.rand.R + ' m, stehend ' + D.steht + ' von ' + D.slots + ', Häuser im Bild je Richtung ' + D.alle.map((x) => x.n).join(' ') };",
    },
    // 10 m vor der Tür: die Station nimmt das erste Wohnhaus mit Tür (k2-mensch-bau.js:73–74), der Fächer jedes stehende Haus mit Tür
    // des nächsten Orts (dieselbe Formel: Tür, Richtung Mitte → Tür, Auge 1,7 m, Blick 2,5 m über dem Fuß)
    "mensch.bau.huelle#1": {
        ort: "dorf",
        gesetz: "meisterkarte-quelle/punkte/stationen/k2-mensch-bau.js:74",
        faecher: "jedes stehende Haus mit Tür des nächsten Orts × Tageszeit",
        mehr: {},
        // AN DER POSE (e80f 29.11.: ohne `wahl: 0` wählte die Werkbank an 27 von 44 tragenden Bildern eine andere Kamera — Dachaufsicht
        // aus ~10 m Höhe, einmal IM Haus; das Motiv „10 m vor der Tür, Auge 1,7 m“ stand dort nicht)
        wahl: 0,
        // das Blickziel ist die Mitte des Hauses: seine eigene Wand davor IST das Motiv; Gelände, Laub oder Fels davor nicht
        motiv: (a) => AN_DER_POSE(a) && (GRUEN(a) || /Blickziel verdeckt von (an Punkt \d+ )?bauSatz/.test(a)),
        rumpf: () =>
            SAAT +
            "const s = r.state, pm = s.playerMesh.position, hh = (x, z) => r.getTerrainHeightAt(x, z), steht = new Map();" +
            "for (const e of s.architectures || []) if (e && Number.isFinite(e.seed) && e.position) steht.set((e.seed >>> 0) + '@' + Math.round(e.position.x) + ',' + Math.round(e.position.z), e);" +
            "const orte = [];" +
            "for (const S of (r._bewohnerSiedlungen || new Map()).values()) { if (!S || !S.plan || !Array.isArray(S.plan.slots)) continue; const H = [];" +
            " for (const sl of S.plan.slots) { const wx = S.ox + sl.x, wz = S.oz + sl.z, e = steht.get((sl.seed >>> 0) + '@' + Math.round(wx) + ',' + Math.round(wz)); if (!e || !e.tuer) continue;" +
            "  const c = Math.cos(sl.phi || 0), sn = Math.sin(sl.phi || 0), tu = sl.tuer || { x: 0, z: 0 }, tx = wx + tu.x * c + tu.z * sn, tz = wz - tu.x * sn + tu.z * c;" +
            "  const mx = sl.obb ? S.ox + sl.obb.cx : wx, mz = sl.obb ? S.oz + sl.obb.cz : wz, ul = Math.hypot(tx - mx, tz - mz) || 1, ux = (tx - mx) / ul, uz = (tz - mz) / ul;" +
            "  H.push({ pose: { px: +(tx + ux * 10).toFixed(2), py: +(hh(tx + ux * 10, tz + uz * 10) + 1.7).toFixed(2), pz: +(tz + uz * 10).toFixed(2), lx: +wx.toFixed(2), ly: +(e.position.y + 2.5).toFixed(2), lz: +wz.toFixed(2) }," +
            "   wort: '10 m vor der Tür von ' + e.type + ' (' + (typeof sl.rolle === 'string' ? sl.rolle : 'wohnhaus') + ')' }); }" +
            " if (H.length) orte.push({ d: Math.hypot(S.ox - pm.x, S.oz - pm.z), H, name: S.plan.name || '?' }); }" +
            "orte.sort((a, b) => a.d - b.d); const nah = orte[0];" +
            "return { saat, posen: nah ? nah.H : [], lage: nah ? nah.name + ': ' + nah.H.length + ' Häuser mit Tür' : 'kein Haus mit Tür am Messort' };",
    },
    // der Rand des Ackers: die Station nimmt den nächsten gemalten Acker und schießt nur, wo er Halme der Frucht trägt
    // (k2-mensch-nahrung.js:724 und :746) — der Fächer jeden gemalten Acker, der Frucht trägt, an der Pose der Seiten-Funktion FRUCHT
    "mensch.nahrung.frucht#1": {
        ort: "dorf",
        gesetz: "meisterkarte-quelle/punkte/stationen/k2-mensch-nahrung.js:746",
        faecher: "jeder gemalte Acker mit Halmen der Frucht × Tageszeit",
        mehr: { wahl: 0 },
        rumpf: () =>
            SAAT +
            "const Z = await (" + seiteVon("k2-mensch-nahrung.js", "mensch.nahrung.frucht", "ZENSUS") + ")(r, T, {});" +
            "const F = (Z.felder || []).filter((f) => f.gemalt >= 0.6 && f.rand <= 0.2); const posen = []; let leer = 0;" +
            "for (const f of F) { let R = null; try { R = await (" + seiteVon("k2-mensch-nahrung.js", "mensch.nahrung.frucht", "FRUCHT") + ")(r, T, { feld: f }); } catch (e) { R = null; }" +
            " if (R && R.halme >= 1 && R.pose) posen.push({ pose: R.pose, wort: 'Acker ' + f.x + ',' + f.z + ': ' + R.halme + ' Strecken mit Halmen' }); else leer++; }" +
            "return { saat, posen, lage: (Z.felder || []).length + ' Äcker, gemalt ' + F.length + ', ohne Halme der Frucht ' + leer };",
    },
    // der Erntetag: die Station schießt nur, wo um 10 Uhr ≥ 50 Bewohner am Acker stehen (k2-mensch-nahrung.js:1015–1018) — der Fächer
    // jeden Acker aus seinen vier Diagonalen (12 m), 10 Uhr; unter 50 trägt das Gesetz das Motiv an keiner Pose
    "mensch.nahrung.hand#3": {
        ort: "dorf",
        gesetz: "meisterkarte-quelle/punkte/stationen/k2-mensch-nahrung.js:1016",
        faecher: "jeder Acker × 4 Diagonalen, 10 Uhr",
        mehr: { uhr: 10 / 24 },
        uhren: [10 / 24],
        wahl: 0,
        motiv: (a) => AN_DER_POSE(a) && GRUEN(a),
        rumpf: () =>
            SAAT +
            "const Z = await (" + seiteVon("k2-mensch-nahrung.js", "mensch.nahrung.hand", "ZENSUS") + ")(r, T, {});" +
            "const posen = []; if (Z.feld10 >= 50) for (const f of Z.felder || []) for (const [a, b] of [[12, 12], [-12, 12], [12, -12], [-12, -12]])" +
            " posen.push({ pose: { px: f.x + a, py: '+1.7', pz: f.z + b, lx: f.x, ly: '+1.0', lz: f.z }, wort: 'Acker ' + f.x + ',' + f.z + ' aus ' + a + ',' + b });" +
            "return { saat, posen, lage: 'um 10 Uhr ' + Z.feld10 + ' am Acker (Soll der Station ≥ 50), ' + Z.bewohner + ' Bewohner, ' + (Z.felder || []).length + ' Äcker' };",
    },
    // ═══ ORDNEN × KLASSE (R11: der Prüfer nennt die Klasse eines Bilds, die Wahrheit sagt das Gesetz der Adresse) ═══
    // 50 Bauten nach Funktion: der Zensus der Station (k2-mensch-bau.js:30–49 zensusBau) zählt je Ort die stehenden Häuser seines
    // Plans mit ihrer Rolle (das Los trägt die Funktion, stamm/siedlung-ort.js:483) und setzt das Bild 10 m vor die Tür (:74) — der
    // Fächer nimmt JEDES stehende Haus mit Tür ALLER Orte des Messorts, die Rolle ist die Klasse, und rahmt das GANZE Haus (RAHMEN)
    // von der Tür-Seite 30–45° neben ihrer Achse (erst dann 0°, ±60°). Der erste Bogen „10 m vor der Tür“ (26.11.) zeigte an 13 von 25
    // Bildern kein benennbares Haus: das Auge in der Wand des Nachbarn, unter einem Scheunen-Dach, 20 m über dem Dach am Hang
    "mensch.bau.bedarf#1": {
        ort: "dorf",
        gesetz: "meisterkarte-quelle/punkte/stationen/k2-mensch-bau.js:38",
        faecher: "jedes stehende Haus mit Tür aller Orte, das ganze Haus im Bild (Abstand von der Front: Höhe × 1,3, Blick auf halbe Höhe) von der Tür-Seite, bis 3 freie Ansichten je Haus aus ±30/45/0/60°, kein zweiter Bau im Bildwinkel mit scheinbarer Höhe ≥ 0,6 des Ziels (bis zum dreifachen Abstand), erst die erste Ansicht aller Häuser, Klassen im Wechsel, Mittag",
        ordner: "mensch.bau.bedarf.1-b4",
        uhren: [0.5],
        frage: "Welche Funktion hat das Gebäude in der Bildmitte?",
        je: 20,
        mehr: {},
        wahl: 0,
        // das Haus selbst vor dem Blickziel trägt, nie eine verdeckte Sicht oder ein Vordergrund (dorf 26.11.: eine Wand 1 m vor dem Auge,
        // ABNAHME ROT „Sicht verdeckt 49,5 % bauSatz“, las als Haus vor der Mitte)
        motiv: (a) => AN_DER_POSE(a) && (GRUEN(a) || (/Blickziel verdeckt von (an Punkt \d+ )?bauSatz/.test(a) && !/Sicht verdeckt|Vordergrund/.test(a))),
        rumpf: () =>
            SAAT +
            "const s = r.state, pm = s.playerMesh.position, hh = (x, z) => r.getTerrainHeightAt(x, z), steht = new Map(), gross = (t) => t.charAt(0).toUpperCase() + t.slice(1);" +
            "for (const e of s.architectures || []) if (e && Number.isFinite(e.seed) && e.position) steht.set((e.seed >>> 0) + '@' + Math.round(e.position.x) + ',' + Math.round(e.position.z), e);" +
            RAHMEN +
            "const H = [], orte = [], gruende = {}; let ohneGestalt = 0, ohneFrei = 0;" +
            "for (const S of (r._bewohnerSiedlungen || new Map()).values()) { if (!S || !S.plan || !Array.isArray(S.plan.slots)) continue; let n = 0;" +
            " for (const sl of S.plan.slots) { const wx = S.ox + sl.x, wz = S.oz + sl.z, e = steht.get((sl.seed >>> 0) + '@' + Math.round(wx) + ',' + Math.round(wz)); if (!e || !e.tuer) continue;" +
            "  const rolle = typeof sl.rolle === 'string' ? sl.rolle : 'wohnhaus';" +
            "  const c = Math.cos(sl.phi || 0), sn = Math.sin(sl.phi || 0), tu = sl.tuer || { x: 0, z: 0 }, tx = wx + tu.x * c + tu.z * sn, tz = wz - tu.x * sn + tu.z * c;" +
            "  const mx = sl.obb ? S.ox + sl.obb.cx : wx, mz = sl.obb ? S.oz + sl.obb.cz : wz, ul = Math.hypot(tx - mx, tz - mz) || 1, ux = (tx - mx) / ul, uz = (tz - mz) / ul;" +
            "  const BX = e.blockerAABBs || []; if (!BX.length) { ohneGestalt++; continue; } const B = { min: { x: Infinity, z: Infinity }, max: { x: -Infinity, y: -Infinity, z: -Infinity } }; for (const b of BX) { B.min.x = Math.min(B.min.x, b.minX); B.min.z = Math.min(B.min.z, b.minZ); B.max.x = Math.max(B.max.x, b.maxX); B.max.z = Math.max(B.max.z, b.maxZ); B.max.y = Math.max(B.max.y, Number.isFinite(b.topY) ? b.topY : b.maxY); } if (!(B.max.y > e.position.y + 1)) { ohneGestalt++; continue; }" +
            "  const Z = { x: (B.min.x + B.max.x) / 2, z: (B.min.z + B.max.z) / 2, y0: e.position.y, h: B.max.y - e.position.y, rad: Math.hypot(B.max.x - B.min.x, B.max.z - B.min.z) / 2, hx: (B.max.x - B.min.x) / 2, hz: (B.max.z - B.min.z) / 2, ohne: e }, a0 = Math.atan2(uz, ux);" +
            "  const F = []; for (const w of [-30, 30, -45, 45, 0, -60, 60]) { if (F.length >= 3) break; const g = eindeutig(Z, rahmen(Z, a0 + w * Math.PI / 180)); if (g.frei) F.push(g); else gruende[g.grund] = (gruende[g.grund] || 0) + 1; }" +
            "  if (!F.length) { ohneFrei++; continue; } n++;" +
            "  F.forEach((f, rang) => H.push({ rang, d: Math.hypot(wx - pm.x, wz - pm.z), klasse: gross(rolle), pose: f.pose," +
            "   wort: e.type + ' (' + rolle + ') in ' + (S.plan.name || '?') + ', H ' + Z.h.toFixed(1) + ' m, Auge ' + f.d.toFixed(1) + ' m, ' + Math.round((f.az - a0) * 180 / Math.PI) + '° neben der Tür-Achse, Ansicht ' + (rang + 1) })); }" +
            " if (n) orte.push((S.plan.name || '?') + ' ' + n); }" +
            "H.sort((a, b) => a.rang - b.rang || a.d - b.d); const je = {}; for (const h of H) if (!h.rang) je[h.klasse] = (je[h.klasse] || 0) + 1;" +
            "return { saat, posen: H, lage: H.filter((h) => !h.rang).length + ' Häuser mit Tür gerahmt (' + H.length + ' Ansichten) in ' + orte.length + ' Orten (' + orte.join(', ') + ') · Rollen ' + JSON.stringify(je) + ' · ohne Gestalt ' + ohneGestalt + ' · ohne freien Azimut ' + ohneFrei + ' · Gründe ' + JSON.stringify(gruende) };",
    },
    // der Raum hinter der Tür: die Station zählt die Werk-Bauten der vollen Stadt (jedes Haus mit Tür, dessen Rolle weder Wohnhaus
    // noch Scheune ist, k2-mensch-bau.js:79) und stellt das Auge 1,6 m hinter die Tür, 1,4 m über dem Grund, Blick 7 m ins Haus (:77) —
    // der Fächer nimmt JEDEN Werk-Bau mit Tür an derselben Pose, die Rolle ist die Klasse
    "mensch.bau.innen#3": {
        ort: "stadt-voll",
        gesetz: "meisterkarte-quelle/punkte/stationen/k2-mensch-bau.js:77",
        faecher: "jeder Werk-Bau mit Tür aller Orte, in der Tür (k2-mensch-bau.js:77), Klassen im Wechsel × Tageszeit",
        frage: "Welcher Raum ist das — wozu dient das Haus, in dessen Tür die Kamera steht?",
        je: 12,
        mehr: {},
        wahl: 0,
        // die Kamera steht IN der Tür: die eigene Wand des Hauses (bauSatz) vor dem Blickziel ist das Motiv
        motiv: (a) => AN_DER_POSE(a) && (GRUEN(a) || /Blickziel verdeckt von (an Punkt \d+ )?bauSatz/.test(a)),
        rumpf: () =>
            SAAT +
            "const s = r.state, pm = s.playerMesh.position, steht = new Map(), gross = (t) => t.charAt(0).toUpperCase() + t.slice(1);" +
            "for (const e of s.architectures || []) if (e && Number.isFinite(e.seed) && e.position) steht.set((e.seed >>> 0) + '@' + Math.round(e.position.x) + ',' + Math.round(e.position.z), e);" +
            "const H = []; let werk = 0;" +
            "for (const S of (r._bewohnerSiedlungen || new Map()).values()) { if (!S || !S.plan || !Array.isArray(S.plan.slots)) continue;" +
            " for (const sl of S.plan.slots) { const wx = S.ox + sl.x, wz = S.oz + sl.z, e = steht.get((sl.seed >>> 0) + '@' + Math.round(wx) + ',' + Math.round(wz)); if (!e || !e.tuer) continue;" +
            "  const rolle = typeof sl.rolle === 'string' ? sl.rolle : 'wohnhaus'; if (rolle === 'wohnhaus' || rolle === 'scheune') continue; werk++;" +
            "  const c = Math.cos(sl.phi || 0), sn = Math.sin(sl.phi || 0), tu = sl.tuer || { x: 0, z: 0 }, tx = wx + tu.x * c + tu.z * sn, tz = wz - tu.x * sn + tu.z * c;" +
            "  const mx = sl.obb ? S.ox + sl.obb.cx : wx, mz = sl.obb ? S.oz + sl.obb.cz : wz, ul = Math.hypot(tx - mx, tz - mz) || 1, ux = (tx - mx) / ul, uz = (tz - mz) / ul, y = e.position.y;" +
            "  H.push({ d: Math.hypot(wx - pm.x, wz - pm.z), klasse: gross(rolle), pose: { px: +(tx - ux * 1.6).toFixed(2), py: +(y + 1.4).toFixed(2), pz: +(tz - uz * 1.6).toFixed(2), lx: +(tx - ux * 7).toFixed(2), ly: +(y + 1.2).toFixed(2), lz: +(tz - uz * 7).toFixed(2) }, wort: 'in der Tür von ' + e.type + ' (' + rolle + ') in ' + (S.plan.name || '?') }); } }" +
            "H.sort((a, b) => a.d - b.d); const je = {}; for (const h of H) je[h.klasse] = (je[h.klasse] || 0) + 1;" +
            "return { saat, posen: H, lage: werk + ' Werk-Bauten mit Tür · Rollen ' + JSON.stringify(je) };",
    },
    // die Gattung: die Station zählt den Bestand am Spieler — Bauten der Art baum_/busch_/farn_/blume_ und die Zellen des Streuguts
    // (k2-leben.js:161–170), „10 Bilder je Gestalt“ — der Fächer rahmt jede Pflanze GANZ (RAHMEN: die Höhe aus der Sichthöhe, die das
    // Spiel stempelt, `_lodTreeVisHeight` am Eintrag, `_scatterSichtHoehe` an der Streu-Zelle; die Breite aus der Krone
    // `_kronenRadiusFuer`, ohne Krone die halbe Höhe) aus dem freiesten von 8 Azimuten; ohne freien Azimut fällt die Pflanze aus. Je Art
    // höchstens 10 Bilder; trägt eine Art binnen 250 m weniger als 10 Pflanzen, nimmt der Fächer mehrere freie Azimute derselben.
    // Blatt 1 (Ego 12 m / 4 m zum Spieler) urteilte der Prüfer 7 von 40: die Krone abgeschnitten, fremde Stämme davor — die Pose war der Täter.
    "leben.pflanzen.arten#1": {
        ort: "wiese",
        gesetz: "meisterkarte-quelle/punkte/stationen/k2-leben.js:161",
        faecher: "je Art bis 10 Pflanzen des Bestands binnen 250 m, die ganze Pflanze im Bild (Höhe × 1,3, Blick auf halbe Höhe) aus dem freiesten von 8 Azimuten, seltene Arten mit mehreren Azimuten, Mittag",
        frage: "Welche Pflanzen-Gattung steht in der Bildmitte?",
        ordner: "leben.pflanzen.arten.1-b2",
        je: 10,
        max: 124,
        wahl: 0,
        uhren: [0.5],
        mehr: {},
        // das Ziel ist die Pflanze selbst: ihr eigenes Laub nahe am Ziel IST das Motiv, fremdes Laub oder Gelände davor nicht
        motiv: (a, P) => {
            if (!AN_DER_POSE(a)) return false;
            if (GRUEN(a)) return true;
            const m = /Blickziel verdeckt von (?:an Punkt \d+ )?Laub (\S+) in ([\d.]+) m/.exec(a);
            return !!(m && P && P.ziel && m[1].includes(P.ziel.art) && +m[2] >= P.ziel.d - 5 && !/Sicht verdeckt|Vordergrund/.test(a));
        },
        rumpf: () =>
            SAAT +
            RAHMEN +
            "const p = RW.playerMesh.position, art = (t) => String(t || '').replace(/^grown_/, '').replace(/_v[0-9]+$/, ''), pflanze = /^(baum_|busch_|farn_|blume_)/;" +
            "const NAME = " + JSON.stringify(PFLANZEN_NAME) + ";" +
            "const name = (sp) => NAME[sp] || (sp.split('_').slice(1).join(' ').replace(/^./, (c) => c.toUpperCase()) || sp);" +
            "const kr = (sp, roh, s) => r._kronenRadiusFuer(roh, s) || r._kronenRadiusFuer(sp, s) || null;" +
            "const L = [], gesehen = new Set(), ohneH = {};" +
            "const nimm = (sp, x, y, z, h, rad, ohne) => { const k = Math.round(x) + ',' + Math.round(z); if (gesehen.has(k)) return; gesehen.add(k); const d = Math.hypot(x - p.x, z - p.z); if (d > 250) return;" +
            " if (!(h > 0.1)) { ohneH[sp] = (ohneH[sp] || 0) + 1; return; } L.push({ sp, x, y, z, d, h, rad: rad > 0 ? rad : /^baum_/.test(sp) ? Math.max(0.5, 0.1 * h) : 0.5 * h, ohne }); };" +
            "for (const e of RW.architectures || []) { const sp = art(e._lodSpecies || e.type); if (!pflanze.test(sp) || !e.position) continue; nimm(sp, e.position.x, e.position.y, e.position.z, r._lodTreeVisHeight(e), kr(sp, e._lodSpecies || e.type, e.scale), e); }" +
            "for (const reg of (RW.scatterRegions || new Map()).values()) for (const c of reg.cells || []) { const sp = art(c.species); if (!((c.layer === 'tree' || c.layer === 'under') && pflanze.test(sp))) continue;" +
            " const sl = r._scatterLayerByName && r._scatterLayerByName.get(c.layer); let h = null;" +
            " if (sl) { const tf = r._scatterCellTransform(c.cellX, c.cellZ, c.cellM, sl.scaleBase, sl.scaleVar); h = r._scatterSichtHoehe(sl, c.species, c.cellX, c.cellZ, c.variantIndex, tf); }" +
            " nimm(sp, c.x, c.fuss && Number.isFinite(c.fuss.y) ? c.fuss.y : r.getTerrainHeightAt(c.x, c.z), c.z, h, kr(sp, c.species, c.scale), null); }" +
            // die Pflanzen ohne Krone der Karte (Busch, Farn, Blume) verdecken auch: sie stehen als Hindernis neben den Kronen
            "const NIEDER = L.map((q) => ({ x: q.x, z: q.z, rad: q.rad, oben: q.y + q.h }));" +
            "const sorte = {}; for (const q of L) (sorte[q.sp] = sorte[q.sp] || []).push(q);" +
            "const posen = [], je = {}, ohneFrei = {}, gruende = {};" +
            "const mach = (q, f) => ({ klasse: name(q.sp), ziel: { art: q.sp.split('_').slice(1).join('_'), d: +(f.d - q.rad).toFixed(1) }, pose: f.pose," +
            " wort: q.sp + ' H ' + q.h.toFixed(1) + ' m, Krone ' + q.rad.toFixed(1) + ' m, ' + Math.round(q.d) + ' m vom Spieler, Auge ' + f.d.toFixed(1) + ' m, Azimut ' + Math.round(f.az * 180 / Math.PI) + '°' });" +
            "for (const sp of Object.keys(sorte).sort()) { const Q = sorte[sp].sort((a, b) => a.d - b.d), selten = Q.length < 10, F = []; let n = 0, geprueft = 0;" +
            " for (const q of Q) { if (n >= 10 || geprueft >= 120) break; geprueft++; const T = { x: q.x, z: q.z, y0: q.y, h: q.h, rad: q.rad, ohne: q.ohne }, a0 = Math.atan2(p.z - q.z, p.x - q.x), R = [];" +
            "  for (let k = 0; k < 8; k++) { const f = rahmen(T, a0 + k * Math.PI / 4, NIEDER); if (f.frei) R.push(f); else gruende[f.grund] = (gruende[f.grund] || 0) + 1; }" +
            "  if (!R.length) { ohneFrei[sp] = (ohneFrei[sp] || 0) + 1; continue; }" +
            "  if (selten) F.push({ q, R }); else { n++; posen.push(mach(q, R[0])); } }" +
            " for (let i = 0; selten && n < 10 && i < 8; i++) for (const x of F) if (n < 10 && x.R[i]) { n++; posen.push(mach(x.q, x.R[i])); }" +
            " je[sp] = n + ' von ' + Q.length + (selten ? ' (selten)' : ''); }" +
            "return { saat, posen, lage: L.length + ' Pflanzen binnen 250 m mit Sichthöhe · Bilder je Art ' + JSON.stringify(je) + ' · ohne Sichthöhe ' + JSON.stringify(ohneH) + ' · ohne freien Azimut ' + JSON.stringify(ohneFrei) + ' · Gründe ' + JSON.stringify(gruende) + ' · fov ' + RW.camera.fov };",
    },
    // arm/reich: die Station misst die Wohnfläche der Wohnbauten der vollen Stadt (W × D × Geschosse aus dem Plan, k2-mensch-macht.js:
    // 511–519) und nennt arm das ärmste, reich das reichste Zehntel (:532–533) — der Fächer nimmt JEDES stehende Wohnhaus beider
    // Zehntel, das ganze Haus von der Tür-Seite gerahmt (RAHMEN, wie bau.bedarf#1 — die Fläche liest nur, wer das ganze Haus sieht),
    // das Zehntel ist die Klasse
    "mensch.macht.stand#1": {
        ort: "stadt-voll",
        gesetz: "meisterkarte-quelle/punkte/stationen/k2-mensch-macht.js:533",
        faecher: "jedes stehende Wohnhaus des ärmsten und des reichsten Zehntels, das ganze Haus im Bild (Höhe × 1,3, Blick auf halbe Höhe) von der Tür-Seite, bis 3 freie Ansichten je Haus aus ±30/45/0/60°, kein zweiter Bau im Bildwinkel mit scheinbarer Höhe ≥ 0,6 des Ziels (bis zum dreifachen Abstand), erst die erste Ansicht aller Häuser, Klassen im Wechsel, Mittag",
        ordner: "mensch.macht.stand.1-b3",
        uhren: [0.5],
        frage: "Wohnt in dem Haus in der Bildmitte ein armer oder ein reicher Haushalt?",
        je: 30,
        mehr: {},
        wahl: 0,
        // das Haus selbst vor dem Blickziel trägt, nie eine verdeckte Sicht oder ein Vordergrund (dorf 26.11.: eine Wand 1 m vor dem Auge,
        // ABNAHME ROT „Sicht verdeckt 49,5 % bauSatz“, las als Haus vor der Mitte)
        motiv: (a) => AN_DER_POSE(a) && (GRUEN(a) || (/Blickziel verdeckt von (an Punkt \d+ )?bauSatz/.test(a) && !/Sicht verdeckt|Vordergrund/.test(a))),
        rumpf: () =>
            SAAT +
            "const s = r.state, pm = s.playerMesh.position, hh = (x, z) => r.getTerrainHeightAt(x, z), steht = new Map();" +
            "for (const e of s.architectures || []) if (e && Number.isFinite(e.seed) && e.position) steht.set((e.seed >>> 0) + '@' + Math.round(e.position.x) + ',' + Math.round(e.position.z), e);" +
            RAHMEN +
            "const gruende = {}; let ohneGestalt = 0, ohneFrei = 0;" +
            "const plaene = [...(r._ortPlaene || new Map()).values()].filter((q) => q && q.ort && Array.isArray(q.slots) && Math.hypot(q.ort.x - pm.x, q.ort.z - pm.z) < 1500);" +
            "const WOHN = { wohnhaus: 1, patrizierhaus: 1, wohnturm: 1, pfarrhaus: 1, kontor: 1 }, haus = [];" +
            "for (const q of plaene) for (const sl of q.slots) { if (!WOHN[sl.rolle]) continue; const ov = sl.ov || {}; const fl = (ov.W || 2 * ((sl.obb && sl.obb.ex) || 3)) * (ov.D || 2 * ((sl.obb && sl.obb.ez) || 3)) * (ov.storeys || 1); haus.push({ q, sl, fl }); }" +
            "if (haus.length < 20) return { saat, posen: [], lage: haus.length + ' Wohnbauten in ' + plaene.length + ' Plänen' };" +
            "const f = haus.map((h) => h.fl).sort((a, b) => a - b), n = f.length, lo = f[Math.floor(n * 0.1)], hi = f[Math.ceil(n * 0.9) - 1], H = []; let ohne = 0;" +
            "for (const h of haus) { const k = h.fl <= lo ? 'arm' : h.fl >= hi ? 'reich' : null; if (!k) continue; const sl = h.sl, ox = h.q.ort.x, oz = h.q.ort.z, wx = ox + sl.x, wz = oz + sl.z, e = steht.get((sl.seed >>> 0) + '@' + Math.round(wx) + ',' + Math.round(wz)); if (!e || !e.tuer) { ohne++; continue; }" +
            " const c = Math.cos(sl.phi || 0), sn = Math.sin(sl.phi || 0), tu = sl.tuer || { x: 0, z: 0 }, tx = wx + tu.x * c + tu.z * sn, tz = wz - tu.x * sn + tu.z * c;" +
            " const mx = sl.obb ? ox + sl.obb.cx : wx, mz = sl.obb ? oz + sl.obb.cz : wz, ul = Math.hypot(tx - mx, tz - mz) || 1, ux = (tx - mx) / ul, uz = (tz - mz) / ul;" +
            " const BX = e.blockerAABBs || []; if (!BX.length) { ohneGestalt++; continue; } const B = { min: { x: Infinity, z: Infinity }, max: { x: -Infinity, y: -Infinity, z: -Infinity } }; for (const b of BX) { B.min.x = Math.min(B.min.x, b.minX); B.min.z = Math.min(B.min.z, b.minZ); B.max.x = Math.max(B.max.x, b.maxX); B.max.z = Math.max(B.max.z, b.maxZ); B.max.y = Math.max(B.max.y, Number.isFinite(b.topY) ? b.topY : b.maxY); } if (!(B.max.y > e.position.y + 1)) { ohneGestalt++; continue; }" +
            " const Z = { x: (B.min.x + B.max.x) / 2, z: (B.min.z + B.max.z) / 2, y0: e.position.y, h: B.max.y - e.position.y, rad: Math.hypot(B.max.x - B.min.x, B.max.z - B.min.z) / 2, hx: (B.max.x - B.min.x) / 2, hz: (B.max.z - B.min.z) / 2, ohne: e }, a0 = Math.atan2(uz, ux);" +
            " const F = []; for (const w of [-30, 30, -45, 45, 0, -60, 60]) { if (F.length >= 3) break; const g = eindeutig(Z, rahmen(Z, a0 + w * Math.PI / 180)); if (g.frei) F.push(g); else gruende[g.grund] = (gruende[g.grund] || 0) + 1; } if (!F.length) { ohneFrei++; continue; }" +
            " F.forEach((fr, rang) => H.push({ rang, d: Math.hypot(wx - pm.x, wz - pm.z), klasse: k, pose: fr.pose, wort: 'Ansicht ' + (rang + 1) + ', ' + k + ': ' + sl.rolle + ' ' + Math.round(h.fl) + ' m² (Zehntel ≤ ' + Math.round(lo) + ' / ≥ ' + Math.round(hi) + ' m²), ' + Math.round((fr.az - a0) * 180 / Math.PI) + '° neben der Tür-Achse' })); }" +
            "H.sort((a, b) => a.rang - b.rang || a.d - b.d);" +
            "return { saat, posen: H, lage: n + ' Wohnbauten in ' + plaene.length + ' Plänen, Zehntel ≤ ' + Math.round(lo) + ' m² / ≥ ' + Math.round(hi) + ' m², stehend mit Tür arm ' + H.filter((x) => x.klasse === 'arm').length + ' · reich ' + H.filter((x) => x.klasse === 'reich').length + ', ohne stehendes Haus mit Tür ' + ohne + ', ohne Gestalt ' + ohneGestalt + ', ohne freien Azimut ' + ohneFrei + ' · Gründe ' + JSON.stringify(gruende) };",
    },
    // Meister oder Anfänger: die Station misst je Kunst Meister und Anfänger der Stadt am Rig (k2-mensch-sport.js:1134, `KUNST`: die
    // Schwellen des Gesetzes, Können ≥ 1 / < 0,5 aus `b.uebung`) — der Fächer nimmt JEDEN Bewohner der vollen Stadt, den sein Plan
    // um 10 Uhr draußen in den Akt einer Kunst stellt (`_bewohnerSoll`, koerper LEIB_SATZ.kunst), 3 m vor ihm in seiner
    // Blickrichtung, Augenhöhe; die Klasse ist sein Können in dieser Kunst, die Klassen im Wechsel, nach Abstand
    "mensch.sport.kunst#1": {
        ort: "stadt-voll",
        gesetz: "meisterkarte-quelle/punkte/stationen/k2-mensch-sport.js:1134",
        faecher: "jeder Bewohner der vollen Stadt im Akt einer Kunst um 10 Uhr draußen (Werk, Jagd, Fischfang, Zweikampf, Brett), 3 m vor ihm in seiner Blickrichtung, Augenhöhe 1,6 m, Blick auf 1,5 m, Klassen im Wechsel mit Reserve (bis 2 × je Posen je Klasse, höchstens je tragende Bilder je Klasse), 10 Uhr, je Pose eine Folge von 5 Bildern an derselben Kamera, 0,4 s Spiel dazwischen",
        ordner: "mensch.sport.kunst.1-b3",
        // die Station trennt Meister und Anfänger nur in der BEWEGUNG (k2-mensch-sport.js:1125: Züge, Streuung des Ausschlags,
        // Teilbewegungen, Hüfte) — das Standbild trug sie nicht (29.11. am 0318bc05: 23 von 44, Schlagseite „Anfänger“ 35 von 44):
        // je Pose eine Folge von 5 Bildern an derselben Kamera, 0,4 s Spiel zwischen je zweien (2 s, ein Zug der Kunst)
        folge: { n: 5, ms: 400 },
        uhren: [10 / 24],
        frage: "Ist der Mensch in der Bildmitte ein Meister oder ein Anfänger seiner Kunst?",
        je: 22,
        mehr: {},
        wahl: 0,
        motiv: (a) => AN_DER_POSE(a) && GRUEN(a),
        rumpf: () =>
            SAAT +
            "const KC = window.__koerperCore, KU = KC && KC.LEIB_SATZ && KC.LEIB_SATZ.kunst; if (!KU) return { saat, posen: [], lage: 'der Kern trägt keine Künste (koerper LEIB_SATZ.kunst)' };" +
            "const pm = r.state.playerMesh.position, H = [], je = { Meister: 0, Anfänger: 0 }; let mitte = 0, drinnen = 0;" +
            "for (const S of (r._bewohnerSiedlungen || new Map()).values()) for (const b of S.liste || []) { if (!b.uebung || !b.orte) continue; const s = r._bewohnerSoll(b, 10); if (!s || !KU[s.akt]) continue; if (s.drinnen) { drinnen++; continue; }" +
            " const kunst = KU[s.akt] === 'haupt' ? b.uebung.haupt : KU[s.akt], k = b.uebung[kunst] && b.uebung[kunst].koennen, klasse = k >= 1 ? 'Meister' : k < 0.5 ? 'Anfänger' : null; if (!klasse) { mitte++; continue; }" +
            " const z = s.ziel, y = Number.isFinite(z.blick) ? z.blick : Math.atan2(pm.x - z.x, pm.z - z.z), ex = z.x + Math.sin(y) * 3, ez = z.z + Math.cos(y) * 3, gy = r.getTerrainHeightAt(z.x, z.z); je[klasse]++;" +
            " H.push({ d: Math.hypot(z.x - pm.x, z.z - pm.z), klasse, pose: { px: +ex.toFixed(2), py: +(r.getTerrainHeightAt(ex, ez) + 1.6).toFixed(2), pz: +ez.toFixed(2), lx: +z.x.toFixed(2), ly: +(gy + 1.5).toFixed(2), lz: +z.z.toFixed(2) }, wort: s.akt + ' (' + kunst + ', Können ' + k.toFixed(2) + '): ' + klasse + ', 3 m vor ihm, Augenhöhe, 10 Uhr' }); }" +
            "H.sort((a, b) => a.d - b.d);" +
            "return { saat, posen: H, lage: 'im Akt einer Kunst um 10 Uhr draußen: Meister ' + je.Meister + ' · Anfänger ' + je['Anfänger'] + ' · dazwischen ' + mitte + ' · drinnen ' + drinnen };",
    },
    // Akt und Gemüt am Leib zur Stunde des Feierabends: die Station rechnet je Bewohner sein Soll zu 17:15–18:00 und den Namen, den
    // sein Leib dann steht (k2-mensch-leib.js AUSDRUCK — pwalk am Werk = Arbeit, sad im Abend = Müde, fear = Furcht); die Pose steht
    // 3,5 m seitlich (die Beuge im Profil), jede zu IHRER Uhr — beide Klassen unter demselben Licht des Abends. Der Ort ist der
    // billigste, den das Gesetz erlaubt (Post 28.11. 03:03): der Satz verlangt keine Stadt, der Leib steht in jedem Ort nach
    // demselben Tag — das Dorf der Zelle −4,−4 (13 Häuser, 50–101 Bewohner im Zensus), 44 Bilder (je 22 Arbeit und Müde)
    "mensch.leib.ausdruck#1": {
        ort: "dorf",
        gesetz: "meisterkarte-quelle/punkte/stationen/k2-mensch-leib.js:422",
        faecher: "jeder Bewohner des Dorfs zur Stunde des Feierabends (17:15, 17:30, 17:45, 18:00) draußen im Akt, dessen Leib Arbeit, Müde oder Furcht steht, am LEIB nach dem Sprung der Uhr: 3,5 m seitlich quer zu seinem Blick, Augenhöhe 1,2 m, Blick auf die Brust 1,3 m, Klassen im Wechsel, je Pose ihre Uhr",
        ordner: "mensch.leib.ausdruck.1-b2",
        uhren: [17.25 / 24],
        frage: "Was zeigt die Haltung des Menschen in der Bildmitte: arbeitet er, ist er müde vom Tag, oder fürchtet er sich?",
        // je 33 (e80f 29.11.: je 22 × zwei Klassen = MAX 44 liess keine Reserve — jede Pose fährt EINMAL zu ihrer Uhr, 11 verdeckte von 44
        // machten „33 von 40“, während das Gesetz 135 Posen stellte; der Fächer endet ohnehin bei MAX tragenden Bildern im Wechsel)
        je: 33,
        mehr: {},
        wahl: 0,
        motiv: (a) => AN_DER_POSE(a) && GRUEN(a),
        rumpf: () =>
            SAAT +
            "const A = await (" +
            seiteVon("k2-mensch-leib.js", "mensch.leib.ausdruck", "AUSDRUCK") +
            ")(r, T, {}); if (!A || A.fehler) return { saat, posen: [], lage: (A && A.fehler) || 'die Seite AUSDRUCK ohne Antwort' };" +
            "return { saat, posen: A.posen.map((p) => ({ pose: p.pose, klasse: p.klasse, uhr: p.uhr, wort: p.wort })), lage: A.lage };",
    },
    // Kitz oder Hirsch: die Station zählt die Jungtiere des nahen Bestands (k2-leben.js:2828 `istJung`: jünger als der Bruchteil 1/10
    // SEINES Lebens, leben-core `lebensdauerS(M∞)` über `_bestandErbe(t).tod`, und noch nicht reif) — der Fächer nimmt JEDES Tier des
    // Bestands am Messort, dessen Leib in der Szene steht (`userData._bestand`); Jungtier nach dem Gesetz der Station, Alttier ab der
    // Reife (`reif`, das Gesetz der Mutterschaft), dazwischen keine Klasse. Die Pose: Third aus 15 m von der Seite des Spielers, 3 m
    // über Grund, Blick auf die Mitte der Leib-Box; das Ziel trägt den Namen seiner Klasse — steht kein Leib binnen 1,5 m am Blickziel
    // oder ist er UNGEZEICHNET, ist die Abnahme ROT und das Bild trägt kein Motiv. Sommer (die Station: „im Frühsommer“), EINE Uhr: Mittag
    // (das Tageslicht der Station) — der billigste Schuss, den das Gesetz erlaubt: an der wiese 20 je Klasse = 40 Bilder
    "leben.tiere.lebenszyklus#2": {
        ort: "wiese",
        gesetz: "meisterkarte-quelle/punkte/stationen/k2-leben.js:2828",
        faecher: "jedes Tier des nahen Bestands mit Leib in der Szene am Messort wiese: Jungtier (jünger als 1/10 seiner Lebensdauer und nicht reif) oder Alttier (reif), Third aus 15 m von der Seite des Spielers, 3 m über Grund, Blick auf die Mitte der Leib-Box, Ziel benannt, Klassen im Wechsel, Sommer",
        ordner: "leben.tiere.lebenszyklus.2-b1",
        frage: "Ist das Tier in der Bildmitte ein Jungtier oder ein ausgewachsenes Tier?",
        je: 20,
        uhren: [0.5],
        mehr: { saison: "sommer" },
        wahl: 0,
        motiv: (a) => AN_DER_POSE(a) && GRUEN(a),
        rumpf: () =>
            SAAT +
            "const pm = r.state.playerMesh.position, H = [], je = { Jungtier: 0, Alttier: 0 }; let mitte = 0, ohneBestand = 0, ohneMass = 0;" +
            "for (const c of r.state.creatures || []) { const t = c && c.userData && c.userData._bestand; if (!t || !Number.isFinite(t.alterS)) { ohneBestand++; continue; }" +
            " const E = r._bestandErbe(t), klasse = t.alterS < Math.min(0.1 * E.tod, E.reif) ? 'Jungtier' : t.alterS >= E.reif ? 'Alttier' : null; if (!klasse) { mitte++; continue; }" +
            " const p = c.position, h = new T.Box3().setFromObject(c).getSize(new T.Vector3()).y; if (!(h > 0)) { ohneMass++; continue; }" +
            " const y = Math.atan2(pm.x - p.x, pm.z - p.z), ex = p.x + Math.sin(y) * 15, ez = p.z + Math.cos(y) * 15, gy = r.getTerrainHeightAt(p.x, p.z); je[klasse]++;" +
            " H.push({ d: Math.hypot(p.x - pm.x, p.z - pm.z), klasse, pose: { px: +ex.toFixed(2), py: +(r.getTerrainHeightAt(ex, ez) + 3).toFixed(2), pz: +ez.toFixed(2), lx: +p.x.toFixed(2), ly: +(gy + h / 2).toFixed(2), lz: +p.z.toFixed(2), ziel: klasse }, wort: t.g + ' ' + t.id + ' (Alter ' + Math.round(t.alterS) + ' s, reif ' + Math.round(E.reif) + ' s, Leben ' + Math.round(E.tod) + ' s): ' + klasse + ', Third 15 m, 3 m hoch' }); }" +
            "H.sort((a, b) => a.d - b.d);" +
            "return { saat, posen: H, lage: 'Tiere des Bestands mit Leib: Jungtier ' + je.Jungtier + ' · Alttier ' + je.Alttier + ' · dazwischen ' + mitte + ' · ohne Bestand ' + ohneBestand + ' · ohne Leib-Maß ' + ohneMass };",
    },
    // die Talform an 20 Saaten: die Station rechnet je Saat (Land-Lage der Fibonacci-Kugel) × Stelle 1/4 · 1/2 · 3/4 des größten Laufs
    // den Querschnitt (k2-planet.js:2662 PROFIL_AN, V-Tal b < 1,5 ≤ Trog) und nennt die Pose „Ego 8 m über der Sohle, Blick talauf“
    // (:2706) — der Fächer REIST je Saat an ihre Lage (der Satz des Spielers „reise <Breite> <Länge>“, wie die Werkbank ihre Reise-Orte
    // stellt) und schießt dort jede Stelle; die Klasse sagt das Profil-Gesetz der Adresse
    "planet.relief.formschatz#1": {
        ort: "wiese",
        gesetz: "meisterkarte-quelle/punkte/stationen/k2-planet.js:2686",
        faecher: "20 Land-Saaten × 3 Stellen des größten Laufs (k2-planet.js:2691), Ego auf der höheren Flanke quer zur Talachse in 0,5 × Randhöhe des Querschnitts, Augenhöhe 1,7 m, Blick über die Sohle auf die Gegenflanke (QUER), je Saat eine Reise",
        ordner: "planet.relief.formschatz.1-b2",
        frage: "Welche Talform zeigt das Bild?",
        mehr: {},
        wahl: 0,
        motiv: (a) => AN_DER_POSE(a) && GRUEN(a),
        rumpf: () => {
            const G = formschatzGesetz();
            return (
                SAAT +
                "const samen = r._planetSamen(); await r._fadenQuelle();" + G.punkt + "const orte = [];" + G.orte +
                "const punkte = orte.slice(0, 20).map((o) => [o.breite, o.laenge]), PROFIL_AN = " + G.profil + ", QUER = " + QUER + ", mit = { punkte, abstaende: [20, 40, 80, 160, 320, 640, 1280] }, posen = [], je = {}; let ohne = 0, ohneFlanke = 0;" +
                "for (let s = 0; s < punkte.length; s++) for (const ort of [0.25, 0.5, 0.75]) { let w = null; try { w = await PROFIL_AN(r, T, { saat: s, ort }, mit); } catch (e) { w = null; } if (!w || !w.klasse) { ohne++; continue; }" +
                " const q = QUER(w, " + QUER_F + "); if (!q) { ohneFlanke++; continue; } const k = w.klasse === 'vtal' ? 'V-Tal' : 'Trogtal'; je[k] = (je[k] || 0) + 1;" +
                " posen.push({ klasse: k, reise: 'reise ' + punkte[s][0] + ' ' + punkte[s][1], pose: q.pose, quer: { b: w.b, rand: q.rand, dE: q.dE, dO: q.dO, neigung: q.neigung }, wort: 'Saat ' + s + ' (' + punkte[s].join(' ') + ') Stelle ' + ort + ': b ' + w.b + ', Aue ' + w.aue + ' m, Rand ' + q.rand + ' m, Ego auf der Flanke quer zur Achse ' + q.dE + ' m von der Sohle in ' + " + QUER_F + " + ' × Randhöhe (Hang ' + q.neigung + '°), Blick auf die Gegenflanke ' + q.dO + ' m' }); }" +
                "return { saat, posen, lage: punkte.length + ' Land-Saaten, ' + posen.length + ' Querschnitte mit Flanke (' + JSON.stringify(je) + '), ohne Lauf oder Profil ' + ohne + ', ohne Flanke ' + ohneFlanke };"
            );
        },
    },
    // der Boden am Hang: die Station misst 30 Zufallsposen der Saat 12345 (Schutt am Steilen, Moos im Feuchten, k2-planet.js BODEN_AN)
    // und schießt EIN Bild „Ego an der Wiese, Blick auf den nächsten Hang“ (HANG_BLICK) — der Fächer stellt das Ego an den Mittelpunkt
    // jeder der ersten 100 Posen desselben Stroms und blickt mit DERSELBEN Formel auf ihren nächsten Hang; die Klasse (Schutt · Moos ·
    // Fels · Erde) sagt BODEN_AN am Blickziel und reist in die Akte (der Anteil je Klasse gegen den Foto-Korpus). Die Frage ist die
    // der Eichung 2AFC × paar (paare.cjs FRAGE)
    "planet.relief.boden#1": {
        ort: "wiese",
        gesetz: "meisterkarte-quelle/punkte/stationen/k2-planet.js:2951",
        faecher: "die ersten 100 Zufallsposen der Saat 12345 (±1 500 m), Ego 1,7 m am Mittelpunkt, Blick 0,5 m über den nächsten Hang (≥ 20° im ersten Ring bis 400 m, sonst der steilste ≥ 10°)",
        ordner: "planet.relief.boden.1-b1",
        uhren: [0.5],
        mehr: {},
        wahl: 0,
        motiv: (a) => AN_DER_POSE(a) && GRUEN(a),
        rumpf: () => {
            const G = bodenGesetz();
            return (
                SAAT +
                "const N = 100, BODEN_AN = " + G.an + ", HANG_BLICK = " + G.blick + ";" + G.posen +
                "const posen = [], je = {}; let ohne = 0;" +
                "for (let p = 0; p < N; p++) { const m = ORTE[p * 9 + 4], b = HANG_BLICK(r, m[0], m[1]); if (!b) { ohne++; continue; }" +
                " const w = await BODEN_AN(r, T, { ort: [b.ort[0], b.ort[1], p] }, {}), klasse = w.schutt > 0.5 ? 'Schutt' : w.moos ? 'Moos' : w.stoff > 0.5 ? 'Fels' : 'Erde'; je[klasse] = (je[klasse] || 0) + 1;" +
                " posen.push({ d: b.d, klasse, pose: b.pose, wort: 'Pose ' + p + ' (' + m[0] + '/' + m[1] + '): Ego 1,7 m, Blick auf den nächsten Hang ' + b.d + ' m (' + w.hang + '°, Schutt ' + w.schutt + ', Stoff ' + w.stoff + ', Feuchte ' + w.feucht + ', Moos ' + w.moos + ', ' + w.klasse + ')' }); }" +
                "return { saat, posen, lage: N + ' Zufallsposen der Saat 12345, ' + posen.length + ' mit Hang ≥ 10° in 400 m (' + JSON.stringify(je) + '), ohne Hang ' + ohne };"
            );
        },
    },
    // die Felswand: die Station misst an 200 Lagen der Fibonacci-Kugel (k2-planet.js FELS_AN) das Einfallen jeder Wand ≥ 40° im
    // Quadratkilometer der Reise-Welt — der Fächer REIST an jede Lage der Kollisionszone (Orogen aktiv) und des Kratons (Kruste
    // > 1 500 Ma ohne Orogen) und stellt das Ego 40 m hangab vor jede ihrer zehn steilsten Wände (Reise-Welten: das Gesetz verlangt die Zone, die Heimat ist flach; je Klasse 20 Bilder = 40, gezählt Kollision 22 Wände an 3 Lagen, Kraton 150 an 15 Lagen; geschossen werden 3 + 2 Reisen), Augenhöhe, Blick auf die Wand; die Klasse sagt
    // die Zone des Planet-Fadens (gefaltet · flach), das Einfallen der Bänke an der Wand reist ins Wort
    "planet.geologie.gebirge#1": {
        ort: "wiese",
        gesetz: "meisterkarte-quelle/punkte/stationen/k2-planet.js:1481",
        faecher: "200 Lagen der Fibonacci-Kugel der Saat der Welt (FELS_AN, auf 0,01°), je Lage der Kollisionszone und des Kratons die zehn steilsten Wände ≥ 40° (≥ 60 m auseinander) im Quadratkilometer der Reise-Welt, Ego 1,7 m über dem Boden 40 m hangab, Blick auf die Wand 4 m über ihrem Fuß, Klassen im Wechsel, Mittag",
        ordner: "planet.geologie.gebirge.1-b1",
        uhren: [0.5],
        frage: "Sind die Bänke der Felswand in der Bildmitte gefaltet oder gekippt?",
        je: 20,
        mehr: {},
        wahl: 0,
        motiv: (a) => AN_DER_POSE(a) && GRUEN(a),
        rumpf: () =>
            SAAT +
            "const FELS_AN = " + gebirgeGesetz() + ", posen = [], je = {}; let meer = 0, sonst = 0, ohneWand = 0, fehlt = null;" +
            "for (let ort = 0; ort < 200; ort++) { let w = null; try { w = await FELS_AN(r, T, { ort }, { halb: 500 }); } catch (e) { w = null; } if (!w || w.meer) { meer++; continue; } if (w.fehlt) { fehlt = w.fehlt; break; }" +
            " const klasse = w.zone === 'kollision' ? 'gefaltet' : w.zone === 'kraton' ? 'flach' : null; if (!klasse) { sonst++; continue; } if (!w.bilder || !w.bilder.length) { ohneWand++; continue; }" +
            " w.bilder.forEach((s, rang) => { je[klasse] = (je[klasse] || 0) + 1; posen.push({ rang, klasse, reise: 'reise ' + w.breite + ' ' + w.laenge, pose: { px: +(s.x - s.fx * 40).toFixed(2), py: +(s.yEgo + 1.7).toFixed(2), pz: +(s.z - s.fz * 40).toFixed(2), lx: s.x, ly: +(s.y + 4).toFixed(2), lz: s.z }, wort: 'Lage ' + ort + ' (' + w.breite + ' ' + w.laenge + ', ' + w.zone + '): Wand ' + (rang + 1) + ' der steilsten von ' + w.waende + ' Wänden ≥ 40°, ihre Bänke fallen ' + s.einfall + '°, Ego 40 m hangab' }); }); }" +
            "return { saat, posen, lage: fehlt ? 'Leser fehlt: ' + fehlt : '200 Lagen: ' + JSON.stringify(je) + ', Meer ' + meer + ', weder Kollision noch Kraton ' + sonst + ', ohne Wand ≥ 40° ' + ohneWand };",
    },
    // die Schummerung der Region (planet.geologie.platten#1): die Station schießt den Überflug 1 800 m über dem Spawn, Blick nach Norden
    // (k2-planet.js:1129, Vorbild „Schummerung einer realen Gebirgsregion 10⁴ km²“) — der Fächer liest die Region um den Spawn als
    // HÖHENRASTER aus dem Leser, auf dem der Spieler läuft (`_voxelSurfaceY`, Zeile 0 = Norden = −z, Spalte 0 = Westen = −x), im Maß des
    // Schummerers (schummer.cjs REGION) und schummert sie durch DENSELBEN Schummerer wie die reale Seite (hole.cjs, NOAA NCEI ETOPO 2022); die
    // Regionen: die Heimat der Welt, dann die Land-Orte der Fibonacci-Kugel der Saat (das Gesetz des Formschatzes, k2-planet.js lagePunkt
    // und die Land-Orte, bis 50), je Ort eine Reise. Das Motiv trägt eine Region mit Land ≥ 50 % über dem Meeresspiegel der Welt
    // (`state.waterLevel`) und Relief P95 − P5 ≥ 100 m; Meer und Ebene stehen mit ihrer Zahl in der Akte
    "planet.geologie.platten#1": {
        ort: "wiese",
        gesetz: "meisterkarte-quelle/punkte/stationen/k2-planet.js:1129",
        faecher: "die Heimat und die Land-Orte der Fibonacci-Kugel der Saat der Welt (k2-planet.js lagePunkt, bis 50), je Ort eine Reise, die Region um den Spawn als Höhenraster aus _voxelSurfaceY im Maß des Schummerers (360 × 240 Zellen zu 339 m), geschummert durch schummer.cjs (Licht 315°/45°)",
        ordner: "planet.geologie.platten.1-b1",
        uhren: [0.5],
        raster: true,
        wahl: 0,
        mehr: {},
        motiv: (a) => /^RASTER GRÜN/.test(a),
        rumpf: () => {
            const G = formschatzGesetz();
            return (
                SAAT +
                "const samen = r._planetSamen(); await r._fadenQuelle();" + G.punkt + "const orte = [];" + G.orte +
                "const posen = [{ pose: { cx: 0, cz: 0 }, wort: 'Heimat der Welt: die Region um den Spawn' }].concat(orte.map((o, k) => ({ reise: 'reise ' + o.breite + ' ' + o.laenge, pose: { cx: 0, cz: 0 }, wort: 'Land-Ort ' + k + ' (' + o.breite + ' ' + o.laenge + (Number.isFinite(o.hoeheM) ? ', ' + Math.round(o.hoeheM) + ' m' : '') + '): die Region um den Spawn der Reise-Welt' })));" +
                "return { saat, posen, lage: 'Heimat und ' + orte.length + ' Land-Orte der Fibonacci-Kugel' };"
            );
        },
    },
    // die Glut: das Gesetz der Welt stellt keinen Vulkan (kein Schlüssel am Planet-Faden) — Glut steht nur an einer Lava-TAT des
    // Spielers (stamm/feld-leben.js _lavaGiessen, die 16-m-Zelle; gelaende-core.js lava, Kruste nach Hon et al. 1994 H = 0,0779 m·√t/h).
    // Der Fächer nimmt darum die Tat in die Pose (P.tat, ein Programm der Spiel-DSL): bis acht Land-Zellen im Ring 64-160 m um den Spieler, 40 m frei von Bauten, je
    // Zelle elf Blicke (Azimut im Kreis, 12 · 16 · 20 m vom Zellen-Mittel, Ego 1,7 m, Blick 0,3 m über die Zelle); vor jedem Bild gießt
    // der Tat-Schritt die Zelle neu, das Bild zeigt frische Glut. Ort `frei`: die Posen hängen am Spieler, jede stehende Welt trägt sie
    "planet.geologie.vulkan#1": {
        ort: "frei",
        gesetz: "meisterkarte-quelle/punkte/stationen/k2-planet.js:1228",
        faecher: "Land-Zellen (16 m) im Ring 64-160 m um den Spieler, 40 m frei von Bauten, je Zelle bis elf freie Blicke (16 Azimute, 12/16/20 m, Ego 1,7 m, der Strahl 0,3 m über dem Gelände, Blick auf die Zelle), bis 44, vor jedem Bild die Lava-Tat an der Zelle (/dsl lava), Mittag",
        ordner: "planet.geologie.vulkan.1-b1",
        uhren: [0.5],
        mehr: {},
        wahl: 0,
        motiv: (a) => AN_DER_POSE(a) && GRUEN(a),
        rumpf: () =>
            SAAT +
            "const s = r.state, pm = s.playerMesh.position, hh = (x, z) => r.getTerrainHeightAt(x, z), meer = s.waterLevel, Z = 16, zellen = [], posen = []; let nass = 0;" +
            "const bau = []; for (const e of s.architectures || []) if (e && e.position) bau.push([e.position.x, e.position.z]); for (const S of (r._bewohnerSiedlungen || new Map()).values()) if (S && S.plan && Array.isArray(S.plan.slots)) for (const sl of S.plan.slots) bau.push([S.ox + sl.x, S.oz + sl.z]); let gebaut = 0;" +
            "for (const R of [64, 96, 128, 160]) for (let w = 0; w < 8; w++) { if (zellen.length >= 8) break; const ox = Math.cos((w * Math.PI) / 4) * R, oz = Math.sin((w * Math.PI) / 4) * R;" +
            " const cx = Math.floor((pm.x + ox) / Z) * Z + Z / 2, cz = Math.floor((pm.z + oz) / Z) * Z + Z / 2, y = hh(cx, cz); if (!Number.isFinite(y) || (Number.isFinite(meer) && y < meer + 0.5)) { nass++; continue; } if (bau.some(([bx, bz]) => Math.hypot(bx - cx, bz - cz) < 40)) { gebaut++; continue; } zellen.push({ cx, cz, y }); }" +
            // DIE FREIE SICHT: der Strahl Auge → Zelle läuft 0,3 m über dem Gelände (zehn Stützen), sonst verdeckt der Hang die Glut
            "const frei = (ex, ez, ey, c) => { for (let t = 0.1; t < 0.95; t += 0.08) { const x = ex + (c.cx - ex) * t, z = ez + (c.cz - ez) * t; if (hh(x, z) > ey + (c.y + 0.3 - ey) * t - 0.3) return false; } return true; }; let verdeckt = 0;" +
            "zellen.forEach((c, k) => { let n = 0; for (let j = 0; j < 48 && n < 11 && posen.length < 44; j++) { const az = ((j * 7) % 16 / 16) * 2 * Math.PI + k * 0.4, d = [12, 16, 20][Math.floor(j / 16)], ex = c.cx + Math.cos(az) * d, ez = c.cz + Math.sin(az) * d, ey = hh(ex, ez) + 1.7;" +
            " if (!Number.isFinite(ey) || !frei(ex, ez, ey, c)) { verdeckt++; continue; } n++;" +
            " posen.push({ tat: ['lava', c.cx, +c.y.toFixed(2), c.cz], pose: { px: +ex.toFixed(2), py: '+1.7', pz: +ez.toFixed(2), lx: c.cx, ly: '+0.3', lz: c.cz }, wort: 'Lava-Zelle ' + (k + 1) + ' (' + c.cx + ', ' + c.cz + '), frisch gegossen, Ego ' + d + ' m, Azimut ' + (Math.round((az * 180) / Math.PI) % 360) + '°' }); } });" +
            "return { saat, posen, lage: zellen.length + ' Land-Zellen im Ring um den Spieler (' + Math.round(pm.x) + ', ' + Math.round(pm.z) + '), ' + nass + ' im Wasser, ' + gebaut + ' an Bauten verworfen, je bis 11 freie Blicke mit der Lava-Tat, ' + verdeckt + ' Blicke vom Hang verdeckt' };",
    },
};

// ───────────────────────── reine Teile (der Selbsttest fährt sie) ─────────────────────────
// der Fächer: die Posen des Gesetzes × Tageszeiten, Uhr um Uhr (geschossen wird, bis MAX Bilder das Motiv tragen); unter MIN ist
// der Umfang nicht erzeugbar
function faechern(basis, uhren, mehr) {
    const aus = [];
    // die KLASSE (ordnen × klasse): die Wahrheit des Gesetzes an der Adresse reist mit der Pose in die Akte — nie von Hand gesetzt
    // DIE UHR DER POSE: trägt eine Pose ihre eigene Uhr (die Klasse gilt nur zu ihr: der Akt zur Stunde, mensch.leib.ausdruck#1),
    // schießt der Fächer sie EINMAL zu dieser Uhr, nie über die Uhren des Fächers
    const zu = (b, i, u) => aus.push(Object.assign({ basis: i, pose: b.pose, wort: b.wort, mehr: Object.assign({}, mehr, { uhr: u }) }, b.klasse != null ? { klasse: b.klasse } : {}, b.ziel ? { ziel: b.ziel } : {}, b.reise ? { reise: b.reise } : {}, b.tat ? { tat: b.tat } : {})); // prettier-ignore
    for (const u of uhren) basis.forEach((b, i) => b.uhr == null && zu(b, i, u));
    basis.forEach((b, i) => b.uhr != null && zu(b, i, b.uhr));
    return aus;
}
// DIE KLASSEN IM WECHSEL: je Klasse die Adressen nach Abstand, dann Runde um Runde eine je Klasse (höchstens `je` je Klasse) — der
// Fächer schießt bis MAX Bilder das Motiv tragen; ohne Wechsel füllte die häufigste Klasse (das Wohnhaus) das Blatt allein
function imWechsel(basis, je) {
    const nach = new Map();
    for (const b of basis) (nach.get(b.klasse) || nach.set(b.klasse, []).get(b.klasse)).push(b);
    const aus = [];
    for (let k = 0; k < (je || Infinity); k++) {
        let mehr = false;
        for (const l of nach.values()) if (l[k]) (aus.push(l[k]), (mehr = true));
        if (!mehr) break;
    }
    return aus;
}
// DIE RESERVE DER KLASSE (29.11., mensch.sport.kunst#1 an e80f9c5d: 436 Posen des Gesetzes, der Fächer nahm 2 × je 22 = 44 = MAX, 7 verdeckte
// machten „Umfang nicht erzeugbar: 37 von 40“ — der Deckel je Klasse war zugleich das Ende der Liste; leib.ausdruck#1 hob dafür je von
// 22 auf 33 von Hand): die Liste trägt je Klasse bis RESERVE × je Posen im Wechsel, geschossen wird eine Pose nur, solange ihre Klasse
// weniger als je tragende Bilder hat — je bleibt das Gleichgewicht des Blatts, die Reserve ersetzt die verdeckte Pose derselben Klasse
const RESERVE = 2;
const voll = (D, A, P) => !!D.je && P.klasse != null && A.filter((a) => a && a.traegt && a.klasse === P.klasse).length >= D.je;
// eine Pose, deren Ziel hinter Gelände liegt, deren Sicht verdeckt ist oder deren Vordergrund das Bild füllt, bleibt es zu jeder Uhr
// (nie bei „kamm-krone“: die schwarzen Punkte, die das Spiel ab ≈ 2 min Sitzung über den Himmel zeichnet, sind kein Ort)
const ORT_FEST = (abnahme) => /verdeckt von (Gelände|Formation)|Sicht verdeckt|Vordergrund/.test(abnahme);
const umfang = (n, gesetz, lage) => (n >= MIN ? null : "Umfang nicht erzeugbar: " + n + " von " + MIN + " (" + gesetz + (lage ? " — " + lage : "") + ")");
// DAS MOTIV DES HÖHENRASTERS: Land ≥ 50 % der Zellen über dem Meeresspiegel der Welt und Relief (P95 − P5 der Land-Höhen) ≥ 100 m —
// die flachste reale Region des Satzes schummerung-3dep trägt mehr (die Zahl steht im Satz); fehlt dem Leser > 1 % der Zellen, ist es
// kein Motiv, sondern ein Loch des Lesers beim Namen
const RASTER_LAND = 0.5, RASTER_RELIEF = 100;
function rasterUrteil(z, meer) {
    const land = [];
    let leer = 0;
    for (const v of z) if (!Number.isFinite(v)) leer++; else if (!Number.isFinite(meer) || v > meer) land.push(v);
    land.sort((a, b) => a - b);
    const q = (p) => land[Math.min(land.length - 1, Math.floor(p * (land.length - 1)))], relief = land.length ? q(0.95) - q(0.05) : 0, anteil = land.length / z.length;
    const grund = leer / z.length > 0.01 ? "Leser ohne Höhe an " + leer + " Zellen" : anteil < RASTER_LAND ? "Meer: Land " + (100 * anteil).toFixed(1) + " % < 50 %" : relief < RASTER_RELIEF ? "Ebene: Relief " + Math.round(relief) + " m < 100 m" : null;
    return { leer, land: +(100 * anteil).toFixed(1), relief: Math.round(relief), abnahme: (grund ? "RASTER ROT [" + grund + "]" : "RASTER GRÜN") + " · Land " + (100 * anteil).toFixed(1) + " % · Relief P95−P5 " + Math.round(relief) + " m · leer " + leer };
}
// Breite und Zeilen eines PNG aus seinem Kopf (IHDR)
function pngMass(b) {
    if (!b || b.length < 24 || b.readUInt32BE(0) !== 0x89504e47) return null;
    return { breite: b.readUInt32BE(16), zeilen: b.readUInt32BE(20) };
}
const ordner = (s) => String(s).replace("#", ".");
// der Takt zwischen zwei Bildern einer Folge: die Welt läuft ms Millisekunden im Loop des Spiels (`__loop`, scripts/werkbank.cjs:888), dann ruht sie
const FOLGE_TAKT = (ms) => "__loop(true); try { await new Promise((ok) => setTimeout(ok, " + Math.round(+ms) + ")); } finally { __loop(false); } return true;";
const nr = (i) => String(i + 1).padStart(2, "0");
const sha256 = (b) => crypto.createHash("sha256").update(b).digest("hex");

// ───────────────────────── die Werkbank ─────────────────────────
const opt = (n, v) => {
    const i = process.argv.indexOf(n);
    return i > 0 && process.argv[i + 1] ? process.argv[i + 1] : v;
};
const ruf = (port, weg, nutzlast, ms) =>
    new Promise((res, rej) => {
        const req = http.request({ host: "127.0.0.1", port, path: weg, method: "POST", agent: false, headers: { "Content-Type": "application/json", "x-rufer": "traegt" } }, (r) => {
            let d = "";
            r.on("data", (c) => (d += c));
            r.on("end", () => {
                try {
                    res(JSON.parse(d));
                } catch {
                    res({ roh: d });
                }
            });
        });
        req.setTimeout(ms || 120000, () => req.destroy(new Error("Werkbank " + weg + ": keine Antwort in " + (ms || 120000) + " ms")));
        req.on("error", rej);
        req.end(JSON.stringify(nutzlast || {}));
    });
const schlaf = (ms) => new Promise((r) => setTimeout(r, ms));
const evalSeite = async (port, code, ms) => {
    const a = await ruf(port, "/eval", { code, name: "faecher" }, ms);
    if (!a || a.fehler) throw new Error("Seite: " + ((a && a.fehler) || "ohne Antwort"));
    return a.ergebnis;
};

async function start() {
    const spiel = path.resolve(opt("--spiel"));
    const aus = path.resolve(opt("--aus"));
    const port = +opt("--port", 4631);
    const sp = +opt("--seite-port", 4611);
    const ort = opt("--ort", "dorf");
    fs.mkdirSync(aus, { recursive: true });
    const log = (n) => fs.openSync(path.join(aus, n), "w");
    const kind = (args, env, n) => {
        const k = spawn(process.execPath, args, { cwd: spiel, env: Object.assign({}, process.env, env), detached: true, windowsHide: true, stdio: ["ignore", log(n), log(n + ".err")] });
        k.unref();
        return k.pid;
    };
    const server = kind(["save-server.js"], { PORT: String(sp) }, "save-server.log");
    await schlaf(1500);
    const seite = "http://localhost:" + sp;
    const bank = kind(["scripts/werkbank.cjs", "start", "--port", String(port), "--ort", ort, "--echt", "--seite", seite], {}, "werkbank.log");
    const sha = execFileSync("git", ["-C", spiel, "rev-parse", "HEAD"], { encoding: "utf8" }).trim();
    fs.writeFileSync(path.join(aus, "sitzung.json"), JSON.stringify({ server, bank, port, seite, spiel, sha, ort, start: new Date().toISOString() }, null, 1));
    const t0 = Date.now();
    for (;;) {
        const t = fs.readFileSync(path.join(aus, "werkbank.log"), "utf8");
        if (/WERKBANK bereit/.test(t)) break;
        // ein Absturz der Werkbank endet sofort beim Namen — nie 200 s am GPU-Schloss auf ein „bereit“, das nicht kommt
        if (/ABSTURZ/.test(t)) throw new Error("die Werkbank stürzte ab: " + t.split("\n").find((z) => /ABSTURZ/.test(z)).slice(0, 200));
        if (Date.now() - t0 > 200000) throw new Error("die Werkbank meldet in 200 s kein „bereit“ (" + path.join(aus, "werkbank.log") + ")");
        await schlaf(1000);
    }
    console.log("Werkbank bereit nach " + ((Date.now() - t0) / 1000).toFixed(0) + " s");
    // Frist des Orts-Wechsels: stadt-voll steht an der GTX 1060 erst nach 168,6–194,5 s (sechs Sitzungen am 27.11.), die alte Frist von
    // 150 s erreichte den Ort dort nie („ROT Werkbank /umstellen: keine Antwort in 150000 ms“) — 360 s = 1,85 × der längsten Messung
    const u = await ruf(port, "/umstellen", { ort, sicht: "ego" }, 360000);
    if (!u || u.fehler) throw new Error("/umstellen " + ort + ": " + ((u && u.fehler) || "ohne Antwort"));
    const lage = await evalSeite(
        port,
        "let adapter = null; try { adapter = __abnahmeMessen({}).geraet.adapter; } catch (e) { adapter = null; }" +
            "const c = r.state.renderer.domElement; return { href: location.href, version: r.constructor.VERSION, schirm: typeof r._schirm === 'function' ? r._schirm() : null, leinwand: [c.width, c.height], adapter };",
        30000
    );
    if (!String(lage.href).startsWith(seite)) throw new Error("die Werkbank lädt " + lage.href + ", nicht den eigenen save-server " + seite);
    const S = JSON.parse(fs.readFileSync(path.join(aus, "sitzung.json"), "utf8"));
    Object.assign(S, { lage, bereitS: +((Date.now() - t0) / 1000).toFixed(0) });
    fs.writeFileSync(path.join(aus, "sitzung.json"), JSON.stringify(S, null, 1));
    console.log("am Messort " + ort + " · " + JSON.stringify(lage));
}

// DIE SITZUNG AN DER STEHENDEN TÜR (`tuer --port <tür> --sha <kopf der Tür> --aus <ordner>`): kein eigener save-server, keine zweite
// Seite — der Fächer schießt an der Welt, die der Meister des Geräts hält, je Akt ≤ 60 s (`schiesse --lauf-s 60`); die Sitzung liest nur
// die Lage der Seite (Gerät, Version, Leinwand), der Ort heißt `tuer`: dort schießen nur Fächer am Ort `frei` (die Posen am Spieler)
async function tuer() {
    const aus = path.resolve(opt("--aus")), port = +opt("--port"), sha = opt("--sha");
    if (!port || !sha) throw new Error("tuer: --port und --sha (der Kopf der Tür, `werkbank.cjs akt`) fehlen");
    const lage = await evalSeite(
        port,
        "let adapter = null; try { adapter = __abnahmeMessen({}).geraet.adapter; } catch (e) { adapter = null; }" +
            "const c = r.state.renderer.domElement; return { href: location.href, version: r.constructor.VERSION, leinwand: [c.width, c.height], adapter };",
        30000
    );
    fs.mkdirSync(aus, { recursive: true });
    fs.writeFileSync(path.join(aus, "sitzung.json"), JSON.stringify({ port, sha, ort: "tuer", lage, start: new Date().toISOString() }, null, 1));
    console.log("an der Tür " + port + " · " + JSON.stringify(lage));
}

async function schiesse() {
    const aus = path.resolve(opt("--aus"));
    const S = JSON.parse(fs.readFileSync(path.join(aus, "sitzung.json"), "utf8"));
    const port = +opt("--port", S.port);
    const frist = Date.now() + +opt("--lauf-s", 270) * 1000;
    if (!S.lage || !S.lage.adapter) throw new Error("die Sitzung nennt kein Gerät (sitzung.json ohne Adapter) — kein Bild ohne Akte");
    for (const id of String(opt("--sprosse", "")).split(",").filter(Boolean)) {
        const D = SPROSSEN[id];
        if (!D) throw new Error("kein Fächer für " + id + " (gebaut: " + Object.keys(SPROSSEN).join(", ") + ")");
        if (D.ort !== S.ort && D.ort !== "frei") throw new Error(id + " misst am Messort " + D.ort + ", die Sitzung steht an " + S.ort);
        const hier = path.join(aus, D.ordner || ordner(id));
        const max = D.max || MAX;
        fs.mkdirSync(path.join(hier, "bild"), { recursive: true });
        fs.mkdirSync(path.join(hier, "akte"), { recursive: true });
        const blatt = path.join(hier, "faecher.json");
        let G = fs.existsSync(blatt) ? JSON.parse(fs.readFileSync(blatt, "utf8")) : null;
        // ein Ordner trägt EINEN Fächer: schoss er unter einem anderen Wortlaut, beginnt der neue in einem neuen Ordner (D.ordner), nie gemischt
        if (G && G.faecher !== D.faecher && fs.readdirSync(path.join(hier, "akte")).length) throw new Error(id + ": " + hier + " trägt Akten des Fächers „" + G.faecher + "“ — der neue Fächer braucht einen neuen Ordner");
        if (!G || G.sha !== S.sha || G.faecher !== D.faecher) {
            // die Posen EINMAL je Kopf aus dem Gesetz: jeder weitere Lauf schießt dieselbe Liste weiter
            const g = await evalSeite(port, D.rumpf(), 120000);
            const posen = faechern(D.je ? imWechsel(g.posen || [], D.je * RESERVE) : g.posen || [], D.uhren || UHREN, D.mehr);
            G = { sprosse: id, sha: S.sha, geraet: S.lage.adapter, version: S.lage.version, ort: D.ort, saat: g.saat, gesetz: D.gesetz, faecher: D.faecher, lage: g.lage, posenDesGesetzes: (g.posen || []).length, posen, urteil: umfang(posen.length, D.gesetz, g.lage) };
            fs.writeFileSync(blatt, JSON.stringify(G, null, 1));
        }
        console.log(id + ": " + G.posenDesGesetzes + " Posen des Gesetzes → Fächer " + G.posen.length + (G.urteil ? " · " + G.urteil : "") + " · " + G.lage);
        if (G.urteil) continue;
        fs.mkdirSync(path.join(hier, "nicht"), { recursive: true });
        const motiv = D.motiv || GRUEN;
        const akteVon = (i) => path.join(hier, "akte", nr(i) + ".json");
        const lies = (i) => (fs.existsSync(akteVon(i)) ? JSON.parse(fs.readFileSync(akteVon(i), "utf8")) : null);
        const stand = () => {
            const A = G.posen.map((_, i) => lies(i));
            return { A, traegt: A.filter((a) => a && a.traegt).length, fest: new Set(A.filter((a) => a && !a.traegt && ORT_FEST(a.abnahme)).map((a) => a.basis)) };
        };
        const ende = (wort) => {
            const s = stand();
            const offen = s.traegt >= max ? 0 : G.posen.filter((p, i) => !s.A[i] && !s.fest.has(p.basis) && !voll(D, s.A, p)).length;
            G.bilder = s.traegt;
            G.ohneMotiv = s.A.filter((a) => a && !a.traegt).length;
            G.urteil = s.traegt >= MIN || offen ? null : umfang(s.traegt, D.gesetz, "das Motiv im Bild an " + s.traegt + " von " + s.A.filter(Boolean).length + " geschossenen Posen, " + s.fest.size + " von " + G.posenDesGesetzes + " Posen des Gesetzes verdeckt");
            fs.writeFileSync(blatt, JSON.stringify(G, null, 1));
            console.log(id + ": " + wort + " — " + s.traegt + " Bilder tragen das Motiv, " + G.ohneMotiv + " ohne, " + offen + " Posen offen" + (G.urteil ? " · " + G.urteil : ""));
            return s;
        };
        let frei = true;
        for (let i = 0; i < G.posen.length && frei; i++) {
            const P = G.posen[i];
            const s = stand();
            if (s.traegt >= max) break;
            if (s.A[i] || s.fest.has(P.basis) || voll(D, s.A, P)) continue;
            if (Date.now() + 35000 * (D.folge ? D.folge.n : 1) > frist) {
                frei = false;
                break;
            }
            const datei = path.join(hier, "bild", nr(i) + ".png");
            const rot = datei.replace(/\.png$/, "-rot.png");
            const t = Date.now();
            // DIE REISE DER ADRESSE: liegt die Pose an einer anderen Lage des Planeten, spricht der Fächer den Satz des Spielers durch die
            // EINE Tür der Konsole (wie die Werkbank ihre Reise-Orte stellt, scripts/werkbank.cjs reiseDesOrts) und prüft, dass die Seite
            // danach an der Lage steht — sonst endet der Lauf beim Namen (keine Akte, die Pose bleibt offen)
            if (P.reise) {
                const R = await evalSeite(port, REISE + "return await reise(" + JSON.stringify(P.reise) + ");", 240000);
                if (!R || R.fehler) throw new Error(id + " Bild " + nr(i) + ": „" + P.reise + "“ kam nicht an — " + ((R && R.fehler) || "ohne Antwort"));
                if (R.neu) console.log(id + ": " + P.reise + " → Welt " + R.welt + " (" + R.ms + " ms)");
            }
            // DAS HÖHENRASTER (D.raster, planet.geologie.platten#1): kein Kamera-Bild — die Region im Maß des Schummerers aus dem Leser
            // `_voxelSurfaceY` der lebenden Seite, je 40 Zeilen ein Ruf, dann DERSELBE Schummerer wie die reale Seite (schummer.cjs);
            // das Raster liegt als raster/NN.tif neben dem Bild (dieselbe Form wie die Kacheln der realen Seite)
            if (D.raster) {
                const SCH = require("./schummer.cjs"), { w: RW, h: RH, mPx } = SCH.REGION, z = new Float32Array(RW * RH);
                let meer = null, welt = null;
                for (let y0 = 0; y0 < RH; y0 += 40) {
                    const teil = await evalSeite(port, "const W = " + RW + ", H = " + RH + ", M = " + mPx + ", cx = " + P.pose.cx + ", cz = " + P.pose.cz + ", y1 = " + Math.min(RH, y0 + 40) + ", z = [];" +
                        " for (let y = " + y0 + "; y < y1; y++) for (let x = 0; x < W; x++) { const v = r._voxelSurfaceY(cx + (x - (W - 1) / 2) * M, cz + (y - (H - 1) / 2) * M); z.push(Number.isFinite(v) ? Math.round(v * 100) / 100 : null); }" +
                        " return { z, meer: r.state.waterLevel, welt: r.state.worldMeta && r.state.worldMeta.worldId };", 120000);
                    teil.z.forEach((v, k) => (z[y0 * RW + k] = v == null ? NaN : v));
                    meer = teil.meer;
                    welt = teil.welt;
                }
                const U = rasterUrteil(z, meer), b = SCH.png(SCH.schummer(z, RW, RH, mPx), RW, RH), traegt = motiv(U.abnahme, P);
                fs.mkdirSync(path.join(hier, "raster"), { recursive: true });
                fs.writeFileSync(path.join(hier, "raster", nr(i) + ".tif"), SCH.tiffF32(z, RW, RH));
                fs.writeFileSync(traegt ? datei : path.join(hier, "nicht", nr(i) + ".png"), b);
                const akte = Object.assign({ sprosse: id, nr: i + 1, basis: P.basis, sha: S.sha, geraet: S.lage.adapter, version: S.lage.version, ort: D.ort, saat: G.saat, gesetz: D.gesetz, pose: P.pose, reise: P.reise || null, welt, wort: P.wort, abnahme: U.abnahme, meer, mPx, breite: RW, zeilen: RH, sha256: sha256(b), traegt }, { land: U.land, relief: U.relief, leer: U.leer });
                akte.sek = +((Date.now() - t) / 1000).toFixed(1);
                akte.datum = new Date().toISOString();
                fs.writeFileSync(akteVon(i), JSON.stringify(akte, null, 1));
                console.log(id + " " + nr(i) + ": " + U.abnahme + " · " + akte.sek + " s");
                continue;
            }
            // DER TAT-SCHRITT (P.tat, Sprossen der Klasse P, deren Bild erst nach einer Tat des Spielers steht — vulkan#1): das Programm
            // der Spiel-DSL als DATEN an den inneren Akt der Tür `/dsl` (scripts/lib/tuer-wege.cjs, derselbe Leser `dslRun` wie ein Satz im
            // Chat), dann das Bild; eine Tat, die nicht trägt, endet den Lauf beim Namen (keine Akte, die Pose bleibt offen)
            let tat = null;
            if (P.tat) {
                const e = await ruf(port, "/dsl", { program: P.tat }, 30000).catch((x) => ({ verbindung: x.message }));
                const d = e && e.dsl;
                if (!d || e.verbindung || e.fehler || !d.ok) throw new Error(id + " Bild " + nr(i) + ": die Tat " + JSON.stringify(P.tat) + " trug nicht — " + ((e && (e.verbindung || e.fehler)) || "ok " + (d && d.ok)));
                tat = { program: P.tat, log: (d.log || []).slice(0, 4), ms: d.ms };
            }
            let a = null, da = null;
            // ein Wurf der Werkbank an einer Pose: EIN zweiter Versuch, dann steht die Pose mit ihrem Fehler in der Akte
            for (let v = 0; v < 2 && !da; v++) {
                a = await ruf(port, "/bild", Object.assign({ datei, w: 1280, h: 720 }, P.pose, P.mehr, D.wahl != null ? { wahl: D.wahl } : {}), 90000).catch((e) => ({ verbindung: e.message }));
                // eine Werkbank, die nicht antwortet, ist kein Urteil über die Pose: der Lauf endet beim Namen, keine Akte
                if (a && a.verbindung) throw new Error(id + " Bild " + nr(i) + ": die Werkbank antwortet nicht (" + a.verbindung + ") — Sitzung neu starten, die Posen bleiben offen");
                da = [a && a.datei, datei, rot].find((f) => f && fs.existsSync(f));
            }
            const abnahme = String((a && (a.abnahme || a.fehler)) || "").slice(0, 300);
            const akte = Object.assign({ sprosse: id, nr: i + 1, basis: P.basis, sha: S.sha, geraet: S.lage.adapter, version: S.lage.version, ort: D.ort, saat: G.saat, gesetz: D.gesetz, pose: P.pose, uhr: P.mehr.uhr, wort: P.wort, abnahme, sek: 0, datum: new Date().toISOString() }, P.klasse != null ? { klasse: P.klasse } : {}, tat ? { tat } : {});
            if (!da) Object.assign(akte, { traegt: false, fehler: "kein Bild nach zwei Versuchen" });
            else {
                if (da !== datei) fs.renameSync(da, datei);
                const b = fs.readFileSync(datei);
                const m = pngMass(b);
                if (!m || m.zeilen < ZEILEN) {
                    fs.unlinkSync(datei);
                    throw new Error(id + " Bild " + nr(i) + ": " + (m ? m.zeilen : 0) + " Zeilen < " + ZEILEN);
                }
                Object.assign(akte, { breite: m.breite, zeilen: m.zeilen, sha256: sha256(b), traegt: motiv(abnahme, P) });
                // DIE FOLGE (D.folge { n, ms }): trägt das erste Bild, schießt der Fächer an DERSELBEN Kamera n − 1 weitere, zwischen je
                // zweien läuft die Welt ms Millisekunden (`__loop`, der Takt des Spiels) — das Blatt zeigt den Zug, nie ein Standbild
                if (akte.traegt && D.folge) {
                    akte.folge = [{ datei: path.basename(datei), sha256: akte.sha256 }];
                    for (let k = 1; k < D.folge.n && akte.traegt; k++) {
                        await evalSeite(port, FOLGE_TAKT(D.folge.ms), D.folge.ms + 30000);
                        const dk = datei.replace(/\.png$/, "-" + (k + 1) + ".png"), rk = dk.replace(/\.png$/, "-rot.png");
                        const ak = await ruf(port, "/bild", Object.assign({ datei: dk, w: 1280, h: 720 }, P.pose, P.mehr, D.wahl != null ? { wahl: D.wahl } : {}), 90000).catch((e) => ({ verbindung: e.message }));
                        if (ak && ak.verbindung) throw new Error(id + " Bild " + nr(i) + " Folge " + (k + 1) + ": die Werkbank antwortet nicht (" + ak.verbindung + ")");
                        const fk = [ak && ak.datei, dk, rk].find((f) => f && fs.existsSync(f)), bk = fk ? fs.readFileSync(fk) : null, mk = bk && pngMass(bk);
                        if (fk && fk !== dk) fs.renameSync(fk, dk);
                        const ok = !!mk && mk.zeilen >= ZEILEN && motiv(String(ak.abnahme || ak.fehler || "").slice(0, 300), P);
                        if (bk) akte.folge.push({ datei: path.basename(dk), sha256: sha256(bk), abnahme: String(ak.abnahme || ak.fehler || "").slice(0, 200) });
                        if (!ok) Object.assign(akte, { traegt: false, fehler: "Folge " + (k + 1) + " von " + D.folge.n + " trägt das Motiv nicht" });
                    }
                }
                if (!akte.traegt) for (const f of [path.basename(datei)].concat((akte.folge || []).slice(1).map((x) => x.datei))) if (fs.existsSync(path.join(hier, "bild", f))) fs.renameSync(path.join(hier, "bild", f), path.join(hier, "nicht", f));
            }
            akte.sek = +((Date.now() - t) / 1000).toFixed(1);
            fs.writeFileSync(akteVon(i), JSON.stringify(akte, null, 1));
        }
        ende(frei ? "Fächer durch" : "Frist des Laufs");
        if (!frei) return;
    }
    console.log("ALLE DURCH");
}

// NACHURTEIL: das Motiv der Sprosse (D.motiv, eine Funktion der Abnahme und der Pose) neu über jede Akte eines Ordners — schärft sich
// das Motiv (AN_DER_POSE), fallen die Bilder, die es nicht mehr tragen, nach nicht/ und ihre Akte nennt den Grund; nie umgekehrt
// (ein verworfenes Bild kehrt nie zurück). Aufruf: faecher.cjs nachurteil --aus <Fächer-Wurzel> --sprosse <leiter#n>
async function nachurteil() {
    const id = opt("--sprosse"), D = SPROSSEN[id];
    if (!D) throw new Error("kein Fächer für " + id);
    const hier = path.join(path.resolve(opt("--aus")), D.ordner || ordner(id)), G = JSON.parse(fs.readFileSync(path.join(hier, "faecher.json"), "utf8"));
    const motiv = D.motiv || GRUEN;
    let fiel = 0, traegt = 0;
    fs.mkdirSync(path.join(hier, "nicht"), { recursive: true });
    for (const n of fs.readdirSync(path.join(hier, "akte")).filter((x) => x.endsWith(".json")).sort()) {
        const af = path.join(hier, "akte", n), a = JSON.parse(fs.readFileSync(af, "utf8"));
        if (!a.traegt) continue;
        if (motiv(a.abnahme, G.posen[a.nr - 1])) { traegt++; continue; }
        const b = path.join(hier, "bild", n.replace(/\.json$/, ".png"));
        if (fs.existsSync(b)) fs.renameSync(b, path.join(hier, "nicht", path.basename(b)));
        Object.assign(a, { traegt: false, nachurteil: "das Motiv der Sprosse trägt das Bild nicht mehr" + (AN_DER_POSE(a.abnahme) ? "" : " — nicht an der Pose (" + /Blick-Wahl \d+ Posen/.exec(a.abnahme)[0] + ")") });
        fs.writeFileSync(af, JSON.stringify(a, null, 1));
        fiel++;
    }
    G.bilder = traegt;
    fs.writeFileSync(path.join(hier, "faecher.json"), JSON.stringify(G, null, 1));
    console.log(id + ": nachgeurteilt — " + traegt + " Bilder tragen das Motiv, " + fiel + " fielen nach nicht/");
}

async function stop() {
    const aus = path.resolve(opt("--aus"));
    const S = JSON.parse(fs.readFileSync(path.join(aus, "sitzung.json"), "utf8"));
    await ruf(+opt("--port", S.port), "/stop", {}, 20000).catch((e) => console.log("stop: " + e.message));
    await schlaf(3000);
    // nur die EIGENEN PIDs der Sitzung
    for (const pid of [S.bank, S.server])
        try {
            process.kill(pid);
        } catch {
            /* schon fort */
        }
    console.log("Sitzung beendet (PIDs " + S.bank + ", " + S.server + ")");
}

function selbsttest() {
    const F = [];
    const t = (name, ok) => F.push([name, !!ok]);
    const basis = (n) => Array.from({ length: n }, (_, i) => ({ pose: { px: i }, wort: "p" + i }));
    t("16 Posen × 9 Uhren = 144, Uhr um Uhr, jede mit ihrer Pose des Gesetzes", faechern(basis(16), UHREN, { wahl: 0 }).length === 144 && faechern(basis(16), UHREN, { wahl: 0 })[47].mehr.uhr === 0.6 && faechern(basis(16), UHREN, {})[17].basis === 1);
    t("das Motiv: GRÜN trägt, ein Ziel hinter Gelände, Laub im Vordergrund oder verdeckte Sicht nicht; am Haus und am Weiler trägt ein Haus vor der Mitte", GRUEN("ABNAHME GRÜN · beweis") && !GRUEN("ABNAHME ROT [Ziel Blickziel verdeckt von Gelände in 27.49 m]") && SPROSSEN["mensch.bau.huelle#1"].motiv("ABNAHME ROT [Ziel Blickziel verdeckt von an Punkt 1 bauSatz in 108.8 m]") && !SPROSSEN["mensch.bau.huelle#1"].motiv("ABNAHME ROT [Ziel Blickziel verdeckt von Laub fscatter:tanne:L1 in 3.47 m]") && !SPROSSEN["mensch.stadt.groesse#1"].motiv("ABNAHME ROT [Vordergrund 50.0 % näher als 8 m (der halbe Ziel-Abstand): Laub]") && SPROSSEN["mensch.stadt.groesse#1"].motiv("ABNAHME ROT [Ziel Blickziel verdeckt von bauSatz in 57.78 m]") && !SPROSSEN["mensch.stadt.groesse#1"].motiv("ABNAHME ROT [Sicht verdeckt 28.5 % (Laub)]") && ORT_FEST("ABNAHME ROT [Vordergrund 50.0 % näher als 8 m]") && ORT_FEST("ABNAHME ROT [Ziel Blickziel verdeckt von Formation in 18.17 m]") && !ORT_FEST("ABNAHME ROT [Leinwand]") && !ORT_FEST("ABNAHME ROT [Ziel Blickziel verdeckt von kamm-krone in 3.47 m]"));
    t("3 Posen × 9 Uhren = 27: Umfang nicht erzeugbar beim Namen", /^Umfang nicht erzeugbar: 27 von 40 \(x:1/.test(umfang(faechern(basis(3), UHREN, {}).length, "x:1", "")));
    t("0 Posen: 0 von 40, kein Bild", umfang(faechern([], UHREN, {}).length, "x:1", "leer").includes("0 von 40") && faechern([], UHREN, {}).length === 0);
    t("40 Posen tragen", umfang(40, "x:1") === null);
    const kl = Array.from({ length: 30 }, (_, i) => ({ pose: { px: i }, wort: "h" + i, klasse: i < 24 ? "Wohnhaus" : i < 28 ? "Scheune" : "Schmiede", ziel: { art: "eiche", d: 12 } }));
    const w = imWechsel(kl, 3);
    t("die Klassen im Wechsel: höchstens 3 je Klasse, die seltene Klasse vor dem vierten Wohnhaus, die Klasse reist in die Pose", w.length === 8 && w.slice(0, 3).map((x) => x.klasse).join() === "Wohnhaus,Scheune,Schmiede" && w.filter((x) => x.klasse === "Wohnhaus").length === 3 && faechern(w, [0.5], {})[1].klasse === "Scheune" && faechern(w, [0.5], {})[0].ziel.art === "eiche" && !("klasse" in faechern(basis(2), [0.5], {})[0]));
    // Kitz oder Hirsch: die Klasse des Fächers ist das Jungtier der Station (k2-leben.js `istJung`, jungBruch 0,1) und das reife Tier —
    // ändert die Station ihr Gesetz, wird dieser Satz ROT, statt still eine andere Klasse zu schießen
    const LZ = SPROSSEN["leben.tiere.lebenszyklus#2"], lzR = LZ.rumpf(), lzS = fs.readFileSync(path.join(STATIONEN, "k2-leben.js"), "utf8");
    t(
        "Kitz oder Hirsch: Jungtier = jünger als 1/10 seines Lebens und nicht reif, wie die Station zählt; Alttier = reif; 20 je Klasse an EINER Uhr (40 Bilder), Sommer, das Ziel benannt",
        lzR.includes("t.alterS < Math.min(0.1 * E.tod, E.reif) ? 'Jungtier' : t.alterS >= E.reif ? 'Alttier' : null") &&
            lzS.includes("return t.alterS < Math.min(a.jungBruch * E.tod, E.reif);") &&
            /const z = await lauf\(probe, \{ jungBruch: 0\.1,/.test(lzS) &&
            lzR.includes("ziel: klasse") &&
            LZ.je === 20 &&
            String(LZ.uhren) === "0.5" &&
            LZ.mehr.saison === "sommer" &&
            LZ.wahl === 0 &&
            !LZ.motiv("ABNAHME ROT [Jungtier fehlt (keine Gestalt binnen 1.5 m)]") &&
            !LZ.motiv("ABNAHME ROT [Jungtier: deer 4 UNGEZEICHNET]") &&
            LZ.motiv("ABNAHME GRÜN · Blick-Wahl 1 Pose")
    );
    const PF = SPROSSEN["leben.pflanzen.arten#1"].motiv;
    t("an der Pose: ein Bild, für das die Werkbank eine andere Kamera wählte (Blick-Wahl ≥ 2 Posen), trägt kein Rahmen-Motiv", AN_DER_POSE("ABNAHME GRÜN · Blick-Wahl 1 Pose") && !AN_DER_POSE("ABNAHME GRÜN · Blick-Wahl 2 Posen") && !AN_DER_POSE("Blick-Wahl 42 Posen") && !PF("ABNAHME GRÜN · Blick-Wahl 37 Posen", { ziel: { art: "eiche", d: 9 } }) && !SPROSSEN["mensch.bau.bedarf#1"].motiv("ABNAHME GRÜN · Blick-Wahl 3 Posen") && SPROSSEN["mensch.bau.bedarf#1"].wahl === 0 && !SPROSSEN["mensch.bau.bedarf#1"].motiv("ABNAHME ROT [Sicht verdeckt 49.5 % (Bau als 1 m): bauSatz 49.5 %] · Ziel Blickziel verdeckt von bauSatz in 1.2 m · Blick-Wahl 1 Pose") && SPROSSEN["mensch.bau.bedarf#1"].motiv("ABNAHME GRÜN · Blick-Wahl 1 Pose") && SPROSSEN["leben.pflanzen.arten#1"].wahl === 0);
    t("das Motiv der Pflanze: ihr eigenes Laub am Ziel trägt, fremdes oder nahes Laub nicht", PF("ABNAHME ROT [Ziel Blickziel verdeckt von Laub fscatter:eiche:L1 in 9.2 m]", { ziel: { art: "eiche", d: 12 } }) && !PF("ABNAHME ROT [Ziel Blickziel verdeckt von Laub fscatter:tanne:L1 in 9.2 m]", { ziel: { art: "eiche", d: 12 } }) && !PF("ABNAHME ROT [Ziel Blickziel verdeckt von Laub fscatter:eiche:L1 in 2.1 m]", { ziel: { art: "eiche", d: 12 } }) && PF("ABNAHME GRÜN", {}));
    t("Meister oder Anfänger: die Klasse ist das Können des Lebenslaufs an den Schwellen des Gesetzes (≥ 1 / < 0,5), ≥ 20 je Klasse im Wechsel", /klasse = k >= 1 \? 'Meister' : k < 0\.5 \? 'Anfänger' : null/.test(SPROSSEN["mensch.sport.kunst#1"].rumpf()) && SPROSSEN["mensch.sport.kunst#1"].je >= 20 && imWechsel([{ klasse: "Meister" }, { klasse: "Meister" }, { klasse: "Anfänger" }], 22).map((x) => x.klasse).join() === "Meister,Anfänger,Meister");
    const ub = faechern([{ pose: { px: 1 }, klasse: "Arbeit", uhr: 0.72 }, { pose: { px: 2 } }], [0.5, 0.6], {});
    t("eine Pose mit eigener Uhr schießt EINMAL zu ihr, die anderen über die Uhren des Fächers", ub.length === 3 && ub.filter((x) => x.basis === 0).length === 1 && ub.find((x) => x.basis === 0).mehr.uhr === 0.72 && ub.find((x) => x.basis === 0).klasse === "Arbeit" && ub.filter((x) => x.basis === 1).map((x) => x.mehr.uhr).join() === "0.5,0.6");
    const AU = seiteVon("k2-mensch-leib.js", "mensch.leib.ausdruck", "AUSDRUCK");
    t("Akt und Gemüt: die Klasse ist der Name, den der Leib steht (Wahl des Wirts), je Pose ihre Uhr, seitlich am LEIB nach dem Sprung der Uhr (nie am Ziel des Solls), Blick auf die Brust, ≥ 20 je Klasse", AU.includes('for (const t of [h + 12, h]) (r._uhrSetzen((t % 24) / 24, "regler"), r._tickBewohner(0));') && AU.includes("const lx = g.position.x, lz = g.position.z, y = g.rotation.y;") && AU.includes("ly: +(gy + 1.3)") && !AU.includes("const z = s.ziel;") && AU.includes('r._uhrSetzen(uhr0, "regler");') &&/_koerperMotionName\(false, \{ haltung: KC\.tagesHaltung\(s\.akt, b\.rolle, b\)/.test(AU) && /basis === "sad" && s\.akt === "abend" \? "Müde"/.test(AU) && /uhr: h \/ 24/.test(AU) && /Math\.cos\(y\) \* 3\.5/.test(AU) && /uhr: p\.uhr/.test(SPROSSEN["mensch.leib.ausdruck#1"].rumpf()) && SPROSSEN["mensch.leib.ausdruck#1"].je >= 20);
    // die Schummerung: der Rumpf reist an die Land-Orte des Gesetzes (lagePunkt, die Land-Orte bis 50), die Heimat zuerst; das Motiv
    // trennt Land mit Relief von Meer, Ebene und dem Loch des Lesers — die Attrappen (ein Meer, eine Ebene, ein Leser ohne Höhe) sind ROT
    t("die Schummerung: Heimat und Land-Orte des Formschatz-Gesetzes, je Ort eine Reise; Land mit Relief trägt, Meer, Ebene und Loch nicht", (() => {
        try {
            const D = SPROSSEN["planet.geologie.platten#1"], g = D.rumpf(), W = 60, H = 40;
            const feld = (f) => Float32Array.from({ length: W * H }, (_, i) => f(i % W, Math.floor(i / W)));
            const berg = rasterUrteil(feld((x, y) => 50 + 20 * x + 5 * y), 0), meer = rasterUrteil(feld((x) => (x < 40 ? -30 : 400 + x)), 0), ebene = rasterUrteil(feld((x) => 10 + x * 0.5), 0), loch = rasterUrteil(feld((x, y) => (y === 0 ? NaN : 500 + 30 * x)), 0);
            return D.raster && /const lagePunkt = \(k\) =>/.test(g) && /orte\.length < 50/.test(g) && /reise: 'reise ' \+ o\.breite/.test(g) && /Heimat der Welt/.test(g) && D.motiv(berg.abnahme) && !D.motiv(meer.abnahme) && /Meer: Land 33\.3 %/.test(meer.abnahme) && !D.motiv(ebene.abnahme) && /Ebene/.test(ebene.abnahme) && !D.motiv(loch.abnahme) && /Leser ohne Höhe an 60 Zellen/.test(loch.abnahme);
        } catch (e) { return false; }
    })());
    t("die Felswand liest das Gesetz der Station: FELS_AN wörtlich (Zone und die steilsten Wände), die Klasse aus der Zone des Planet-Fadens, je Lage eine Reise", (() => { try { const g = SPROSSEN["planet.geologie.gebirge#1"].rumpf(); return /const FELS_AN = async \(r, T, a, mit\) =>/.test(g) && /w\.zone === 'kollision' \? 'gefaltet' : w\.zone === 'kraton' \? 'flach'/.test(g) && /reise: 'reise '/.test(g) && SPROSSEN["planet.geologie.gebirge#1"].je >= 20; } catch (e) { return false; } })());
    // das Ziel eindeutig: der Rahmen läuft mit einer Spiel-Attrappe (Ziel 6 m hoch, 10 m vor dem Auge, Blickwinkel 50°) — ein Nachbar
    // gleicher Höhe 6 m daneben nimmt die Ansicht, ein Schuppen von 2 m, ein Bau 50 m dahinter und einer im Rücken nicht
    const einAus = (archs) => new Function("r", RAHMEN + "return eindeutig;")({ state: { camera: { fov: 50 }, architectures: archs } });
    const bau = (x, z, h, b) => ({ position: { y: 0 }, blockerAABBs: [{ minX: x - b, maxX: x + b, minZ: z - b, maxZ: z + b, topY: h }] });
    const ZB = bau(10, 0, 6, 3), ZT = { x: 10, z: 0, h: 6, ohne: ZB }, an = () => ({ frei: true, pose: { px: 0, pz: 0 } });
    t(
        "das Ziel eindeutig: ein zweiter Bau gleicher Größe im Bildwinkel nimmt die Ansicht (grund Nachbar), ein kleiner, ein ferner und einer im Rücken nicht; Häuser und Stand prüfen es",
        einAus([ZB, bau(10, 6, 6, 3)])(ZT, an()).grund === "Nachbar" &&
            einAus([ZB, bau(10, 6, 2, 1), bau(60, 0, 8, 3), bau(-10, 0, 6, 3)])(ZT, an()).frei === true &&
            einAus([ZB])(ZT, an()).frei === true &&
            einAus([ZB, bau(10, 6, 6, 3)])(ZT, { frei: false, grund: "Dach", pose: { px: 0, pz: 0 } }).grund === "Dach" &&
            ["mensch.bau.bedarf#1", "mensch.macht.stand#1"].every((k) => SPROSSEN[k].rumpf().includes("const g = eindeutig(Z, rahmen(Z, a0 + w * Math.PI / 180));"))
    );
    // die Reserve der Klasse: 2 Klassen × je 2 → 8 Posen im Wechsel; die Klasse mit 2 tragenden Bildern ist voll, die andere nicht
    const rs = imWechsel(Array.from({ length: 10 }, (_, i) => ({ pose: { px: i }, klasse: i % 2 ? "A" : "B" })), 2 * RESERVE), RA = [{ traegt: true, klasse: "A" }, { traegt: true, klasse: "A" }, { traegt: false, klasse: "B" }, { traegt: true, klasse: "B" }];
    t("die Reserve der Klasse: bis 2 × je Posen je Klasse im Wechsel, geschossen nur bis je tragende Bilder je Klasse", rs.length === 8 && voll({ je: 2 }, RA, { klasse: "A" }) && !voll({ je: 2 }, RA, { klasse: "B" }) && !voll({}, RA, { klasse: "A" }) && !voll({ je: 2 }, RA, {}));
    const ohneWahl = Object.keys(SPROSSEN).filter((k) => !(SPROSSEN[k].wahl === 0 || (SPROSSEN[k].mehr && SPROSSEN[k].mehr.wahl === 0)));
    t("jede Sprosse schießt an der Pose des Gesetzes (`wahl: 0`: die Werkbank wählt keine andere Kamera)" + (ohneWahl.length ? " — ohne: " + ohneWahl.join(", ") : ""), !ohneWahl.length);
    t("jede Klassen-Sprosse trägt ihre Frage",Object.values(SPROSSEN).filter((d) => d.je).every((d) => /\?$/.test(d.frage || "")));
    t("eine feste Uhr (Erntetag) fächert nur über Adressen", faechern(basis(12), [10 / 24], { uhr: 1 }).length === 12 && faechern(basis(12), [10 / 24], {})[0].mehr.uhr === 10 / 24);
    const png = Buffer.alloc(24);
    png.writeUInt32BE(0x89504e47, 0);
    png.writeUInt32BE(1280, 16);
    png.writeUInt32BE(360, 20);
    t("ein Bild in 360 Zeilen fällt am Kopf des PNG", pngMass(png).zeilen === 360 && pngMass(png).zeilen < ZEILEN && pngMass(Buffer.from("kein png, nur Text ......")) === null);
    t("jede Sprosse nennt Messort, Gesetz mit Zeile und Rumpf", Object.values(SPROSSEN).every((d) => d.ort && /:\d+$/.test(d.gesetz) && typeof d.rumpf === "function"));
    let rumpf = "";
    try {
        rumpf = Object.values(SPROSSEN).map((d) => d.rumpf()).join("\n");
        for (const d of Object.values(SPROSSEN)) new (Object.getPrototypeOf(async function () {}).constructor)("r", "T", d.rumpf());
    } catch (e) {
        rumpf = "FEHLER " + e.message;
    }
    t("die Rümpfe tragen die Seiten-Funktionen der Stationen und sind gültiger Text" + (rumpf.startsWith("FEHLER") ? " — " + rumpf : ""), !rumpf.startsWith("FEHLER") && /_bewohnerSiedlungen/.test(rumpf) && /aus\.alle/.test(rumpf) && /i < 16/.test(rumpf));
    const boden = rumpf.startsWith("FEHLER") ? "" : SPROSSEN["planet.relief.boden#1"].rumpf();
    t("der Boden am Hang liest das Gesetz der Station: BODEN_AN, HANG_BLICK und den Strom der Saat 12345 (100 Posen), nie eine eigene Formel", /BODEN_AN = async \(r, T, a, mit\) =>/.test(boden) && /HANG_BLICK = \(r, x, z\) =>/.test(boden) && /let sz = 12345;/.test(boden) && /p < N; p\+\+/.test(boden) && !/u1\.posen/.test(boden));
    // DIE POSE AM QUERSCHNITT: ein V (h ∝ d) und ein Trog (h ∝ d²) mit Rand 60 m — das Ego steht auf der höheren Flanke in 0,5 × Rand,
    // der Blick quert die Achse auf die Gegenflanke; eine Ebene ohne Rand gibt keine Pose, der alte Blick talauf ist fort
    const ab = [20, 40, 80, 160, 320, 640, 1280], quer = (f, g) => ({ x: 0, y: 100, z: 0, nx: 1, nz: 0, prof: ab.map((d) => [d, f(d), g(d)]) });
    const V = QUER(quer((d) => Math.min(80, d / 8), (d) => Math.min(60, d / 8)), QUER_F), U = QUER(quer((d) => Math.min(60, (d / 160) ** 2 * 10), (d) => Math.min(70, (d / 160) ** 2 * 10)), QUER_F);
    const flach = QUER(quer(() => 0, () => -1), QUER_F), fsch = rumpf.startsWith("FEHLER") ? "" : SPROSSEN["planet.relief.formschatz#1"].rumpf();
    t("formschatz: die Pose steht quer zur Talachse auf der höheren Flanke in 0,5 × Randhöhe, der Blick auf die Gegenflanke; ohne Rand keine Pose", !!V && V.rand === 60 && V.pose.px === 240 && V.pose.py === 131.7 && V.pose.lx === -240 && V.pose.ly === 115 && V.pose.pz === 0 && !!U && U.pose.px < 0 && U.pose.lx > 0 && U.pose.py === 131.7 && flach === null && /QUER = function QUER\(w, F\)/.test(fsch) && /prof: mit\.abstaende\.map/.test(fsch) && !/w\.y \+ 8\)/.test(fsch));
    // DIE FOLGE: Meister oder Anfänger trägt je Pose 5 Bilder an derselben Kamera, der Takt läuft den Loop des Spiels und hält ihn danach an
    // (gültiger Seiten-Text); der Rumpf der Sprosse bleibt EINER (kein Zwilling), die Folge liegt in einem neuen Ordner
    const KF = SPROSSEN["mensch.sport.kunst#1"], takt = FOLGE_TAKT(400);
    t("die Folge: Meister oder Anfänger schießt je Pose 5 Bilder, 0,4 s Spiel dazwischen, der Loop läuft und ruht danach", !!KF.folge && KF.folge.n === 5 && KF.folge.ms === 400 && KF.ordner === "mensch.sport.kunst.1-b3" && /Folge von 5 Bildern/.test(KF.faecher) && /__loop\(true\)/.test(takt) && /finally \{ __loop\(false\); \}/.test(takt) && /setTimeout\(ok, 400\)/.test(takt) && (() => { try { new (Object.getPrototypeOf(async function () {}).constructor)(takt); return true; } catch { return false; } })() && Object.values(SPROSSEN).filter((d) => d.folge).length === 1);
    const mitTat = faechern([{ pose: { px: 0 }, wort: "w", tat: ["lava", 8, 0, 8] }, { pose: { px: 1 }, wort: "v" }], [0.5], {});
    t("der Tat-Schritt: eine Pose trägt ihre Tat (DSL als Daten) durch den Fächer, eine ohne Tat bleibt ohne", JSON.stringify(mitTat[0].tat) === '["lava",8,0,8]' && !("tat" in mitTat[1]) && SPROSSEN["planet.geologie.vulkan#1"].ort === "frei" && /\/dsl lava/.test(SPROSSEN["planet.geologie.vulkan#1"].faecher));
    let wurf = "";
    try {
        seiteVon("k2-mensch-stadt.js", "mensch.stadt.groesse", "GIBTESNICHT");
    } catch (e) {
        wurf = e.message;
    }
    t("ein fehlendes Gesetz wirft beim Namen", /Gesetz fehlt: k2-mensch-stadt.js/.test(wurf));
    const rot = F.filter((f) => !f[1]);
    for (const f of F) console.log((f[1] ? "GRÜN " : "ROT  ") + f[0]);
    console.log(F.length - rot.length + " GRÜN · " + rot.length + " ROT");
    process.exit(rot.length ? 1 : 0);
}

module.exports = { PFLANZEN_NAME, SPROSSEN, faechern, imWechsel, umfang, pngMass, MIN, MAX, ZEILEN, UHREN };
if (require.main === module) {
    const cmd = process.argv[2];
    const lauf = cmd === "--selftest" ? selbsttest : cmd === "start" ? start : cmd === "tuer" ? tuer : cmd === "schiesse" ? schiesse : cmd === "stop" ? stop : cmd === "nachurteil" ? nachurteil : null;
    if (!lauf) {
        console.error("Aufruf: faecher.cjs start|tuer|schiesse|nachurteil|stop|--selftest (Kopf der Datei)");
        process.exit(2);
    }
    Promise.resolve()
        .then(lauf)
        .catch((e) => {
            console.error("ROT " + String((e && e.message) || e));
            process.exit(1);
        });
}
