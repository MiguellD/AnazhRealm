// diag-zug-bild.cjs — DER ZUG IM BILD (mensch.menge.kollektiv#3, gate:zug-bild): steht die Menge, die der Leser zählt, auch im
// Bild des Spielers — bis in die Tiefe? Der Befund des Kopfs 2 (leser-mensch-1, 1.12.): im Bild des Zugs standen die 18 Leiber
// der Nah-Wahl, dahinter zeichnete der Satz der Gestalt nichts, und der Leser zählte 1 213 im Zug. Die Referenz (Shibuya,
// cloud-post/leser-mensch-1-bild/) zeigt die Menge als geschlossene Wand bis in die Tiefe — diese Linse nennt die Lücke beim Namen.
//
// Der Gang: die Werkbank am Messort stadt-voll, der Tag der Prozesse auf den Fest-Tag des Gesetzes (menge-core `ZUG.festTag`), die
// Uhr in den Marsch (17,3 Uhr, über die Gegen-Stunde: jeder kommt an), 3 Spiel-s im Takt des Spiels. Die Kamera steht 5 m vor der
// Spitze auf der Route (Augenhöhe 1,7 m) und blickt 25 m die Route zurück: das Bild MIT dem Zug. Dann derselbe Tag + 1 (kein
// Fest, kein Zug), dieselbe Uhr, dieselbe Kamera: das Bild OHNE ihn. Je Gerufenem im Blickfeld (≤ `TIEF_M`, im Bild) die Box
// seines Leibs (Fuß bis Kopf, `BREIT_M` breit) — er steht im Bild, wenn in ihr ≥ `PIXEL_ANTEIL` der Pixel sich zwischen MIT und
// OHNE um > `PIXEL_DIFF` ändern. Geurteilt je Band: nah (≤ `NAH_M`, die Nah-Wahl der Leiber) und tief (`NAH_M`–`TIEF_M`, der Satz
// der Gestalt) — je ≥ `SOLL` der Gerufenen sichtbar, tief mindestens `TIEF_MIN` im Blickfeld. ROT beim Namen des Bands.
//
//   node scripts/diag-zug-bild.cjs [--port 4597] [--selbsttest]      Bilder: artifacts/zug-bild/zug-{mit,ohne}.png
"use strict";
const fs = require("fs");
const path = require("path");
const { argOpt, werkbankTor } = require("./lib/welt-boot.cjs");
const { pngLesen } = require("./lib/abnahme-urteil.cjs");

const ROOT = path.join(__dirname, "..");
const ORDNER = path.join(ROOT, "artifacts", "zug-bild");
const PORT = Number(argOpt("--port", process.env.ZUG_BILD_PORT || 4597));
const W = 960;
const H = 540;
// die Maße der Linse (keine Gesetze der Welt): die Bänder des Blicks und die Schwellen des Pixel-Vergleichs
const NAH_M = 8; // die Nah-Wahl der Leiber (koerper BW.nahM 8 m) — dahinter zeichnet der Satz der Gestalt
const TIEF_M = 40; // die Tiefe des Blicks längs der Gasse
const BREIT_M = 0.5; // die Breite der Box je Leib (Schulter 0,46–0,61 m, Fruin 1971)
const PIXEL_DIFF = 24; // Summe |ΔR|+|ΔG|+|ΔB| über der Körnung des Bilds
const PIXEL_ANTEIL = 0.15; // so viel der Box ändert sich, wenn der Leib in ihr steht
// die Stunde des Marschs (h): die Szene stellt sie, der Schuss trägt sie als `bild --uhr` — ohne Wort stellt die Bühne Mittag
// (`buehne`, ausgabe-aufnahme), und mittags stehen die Bewohner nicht im Zug (GTX 1050 ee6f3ed0: nah 2 von 16, tief 6 von 147)
const UHR_H = 17.3;
const SOLL = 0.8; // der Anteil der Gerufenen je Band, der im Bild steht
const TIEF_MIN = 20; // so viele Gerufene muss die Tiefe zeigen, sonst verfehlt die Pose den Zug

// DAS URTEIL (rein, im Selbsttest geprüft): glieder [{ d, sicht }] (d Abstand zur Kamera, sicht der geänderte Anteil der Box)
function urteil(o) {
    if (!o || o.fehler) return { gruen: false, zeile: "ROT kein Zug im Bild — " + ((o && o.fehler) || "ohne Antwort") };
    const band = (a, b) => {
        const g = o.glieder.filter((x) => x.d > a && x.d <= b);
        const s = g.filter((x) => x.sicht >= PIXEL_ANTEIL).length;
        return { n: g.length, s, anteil: g.length ? +(s / g.length).toFixed(3) : 0 };
    };
    const nah = band(0, NAH_M);
    const tief = band(NAH_M, TIEF_M);
    const rot = [];
    if (tief.n < TIEF_MIN) rot.push(`die Pose verfehlt den Zug: ${tief.n} Gerufene in ${NAH_M}–${TIEF_M} m im Blickfeld (Soll ≥ ${TIEF_MIN})`);
    if (nah.n && nah.anteil < SOLL) rot.push(`nah (≤ ${NAH_M} m, die Leiber der Nah-Wahl): ${nah.s} von ${nah.n} im Bild (${nah.anteil}, Soll ≥ ${SOLL})`);
    if (tief.n >= TIEF_MIN && tief.anteil < SOLL)
        rot.push(`tief (${NAH_M}–${TIEF_M} m, der Satz der Gestalt): ${tief.s} von ${tief.n} im Bild (${tief.anteil}, Soll ≥ ${SOLL}) — die Menge hinter den ersten Reihen fehlt im Bild`); // prettier-ignore
    const zahl = `nah ${nah.s}/${nah.n} · tief ${tief.s}/${tief.n} (Anteil ${tief.anteil})`;
    return { gruen: !rot.length, nah, tief, zeile: rot.length ? "ROT " + rot.join(" · ") + " — " + zahl : "GRÜN der Zug steht im Bild bis in die Tiefe — " + zahl };
}

// der geänderte Anteil der Box (x0..x1, y0..y1 in Pixeln) zwischen zwei Bildern
function sichtAnteil(A, B, box) {
    const [x0, x1] = [Math.max(0, Math.floor(box.x0)), Math.min(A.W - 1, Math.ceil(box.x1))];
    const [y0, y1] = [Math.max(0, Math.floor(box.y0)), Math.min(A.H - 1, Math.ceil(box.y1))];
    let n = 0, d = 0; // prettier-ignore
    for (let y = y0; y <= y1; y++)
        for (let x = x0; x <= x1; x++) {
            const i = (y * A.W + x) * 4;
            n++;
            if (Math.abs(A.u8[i] - B.u8[i]) + Math.abs(A.u8[i + 1] - B.u8[i + 1]) + Math.abs(A.u8[i + 2] - B.u8[i + 2]) > PIXEL_DIFF) d++;
        }
    return n ? d / n : 0;
}

function selbsttest() {
    const f = [];
    const glieder = (nahN, nahS, tiefN, tiefS) => [
        ...Array.from({ length: nahN }, (_, i) => ({ d: 4, sicht: i < nahS ? 0.6 : 0.02 })),
        ...Array.from({ length: tiefN }, (_, i) => ({ d: 20, sicht: i < tiefS ? 0.4 : 0.01 })),
    ];
    const fall = (name, o, gruen, re) => {
        const u = urteil(o);
        if (u.gruen !== gruen || (re && !re.test(u.zeile))) f.push(`${name}: ${u.zeile}`);
    };
    fall("der Zug bis in die Tiefe", { glieder: glieder(18, 18, 120, 110) }, true);
    fall("der Befund des Kopfs 2 (18 Leiber nah, dahinter nichts)", { glieder: glieder(18, 18, 120, 0) }, false, /tief \(8–40 m, der Satz der Gestalt\): 0 von 120/);
    fall("die Nah-Wahl zeichnet nicht", { glieder: glieder(18, 2, 120, 110) }, false, /nah .*2 von 18/);
    fall("die Pose verfehlt den Zug", { glieder: glieder(3, 3, 5, 5) }, false, /verfehlt den Zug/);
    fall("die Welt trägt keinen Zug (main ohne menge-core)", { fehler: "die Welt trägt keinen Zug" }, false, /kein Zug im Bild/);
    const bild = (wert) => ({ W: 10, H: 10, u8: new Uint8Array(400).fill(wert) });
    if (sichtAnteil(bild(10), bild(10), { x0: 0, x1: 9, y0: 0, y1: 9 }) !== 0) f.push("sichtAnteil: gleiche Bilder ≠ 0");
    if (sichtAnteil(bild(10), bild(60), { x0: 2, x1: 5, y0: 2, y1: 5 }) !== 1) f.push("sichtAnteil: verschiedene Bilder ≠ 1");
    if (sichtAnteil(bild(10), bild(60), { x0: -5, x1: 50, y0: -5, y1: 50 }) !== 1) f.push("sichtAnteil: die Box am Rand bricht");
    console.log(f.length ? "❌ SELBSTTEST zug-bild ROT: " + f.join(" · ") : "SELBSTTEST zug-bild GRÜN (5 Urteile, 3 Pixel-Fälle)");
    return f.length === 0;
}

// DIE SZENE IN DER SEITE (werkbank eval): `tagPlus` 0 = der Fest-Tag (MIT dem Zug), 1 = der Tag danach (OHNE ihn). Die Pose kommt
// aus dem Zug selbst (seine Route und Spitze), beim zweiten Ruf die Pose des ersten. Liefert die Pose und je Gerufenem im
// Blickfeld die Box seines Leibs im Bild W × H.
const SZENE = (tagPlus, pose) => `
const s = r.state, A = r.constructor;
const G = globalThis.__mengeCore && globalThis.__mengeCore.ZUG;
if (!G || typeof r._zugZensus !== "function") return { fehler: "die Welt trägt keinen Zug (menge-core.js oder Siedlung/zug fehlt)" };
const listen = [...(r._bewohnerSiedlungen || new Map()).values()].filter((S) => Array.isArray(S.liste) && S.liste.length);
const S = listen.sort((a, b) => b.liste.length - a.liste.length)[0];
if (!S) return { fehler: "keine Siedlung mit Bewohnern am Messort" };
s.renderer.setAnimationLoop(null);
const tag0 = s.dayLengthMinutes;
s.dayLengthMinutes = A.DAY_LENGTH_DEFAULT_MINUTES;
const tag = Math.floor(r._weltTag()), vor = (((G.festTag + ${tagPlus} - tag) % G.jeTage) + G.jeTage) % G.jeTage;
r._weltUhrNimm(s.spielZeit + vor * r._kalender().tagS); // die Welt-Uhr geht nur vor: ganze Tage bis zum Fest (oder dem Tag danach)
const leute = () => (r._bewohnerWerkTakt(Infinity), r._tickBewohner(0));
const ankunft = () => { for (let m = Infinity, still = 0, n = 0, k; still < 5 && n < 3000 && (k = (leute(), r._weltOffen().leute)); m = k, n++) still = k < m ? 0 : still + 1; };
for (const h of [5, ${UHR_H}]) (r.setTimeOfDay(h / 24, "regler"), ankunft());
let uhr = performance.now();
for (let k = 0; k < Math.round(3 / A.TAKT_DECKEL_S); k++) (uhr += A.TAKT_DECKEL_S * 1000, r._gameLoopTick(uhr), await window.sleep());
s.dayLengthMinutes = tag0;
const Z = S.zug, z = r._zugZensus(S);
let P = ${JSON.stringify(pose || null)};
if (!P) {
    if (!z || !z.gilt) return { fehler: "kein Zug am Fest-Tag (" + ((z && z.ohne) || "ohne Zensus") + ")" };
    const R = Z.route, ss = [0];
    for (let i = 1; i < R.length; i++) ss.push(ss[i - 1] + Math.hypot(R[i].x - R[i - 1].x, R[i].z - R[i - 1].z));
    const bei = (q) => {
        q = Math.max(0, Math.min(ss[ss.length - 1], q));
        let i = 1;
        while (i < R.length - 1 && ss[i] < q) i++;
        const k = (q - ss[i - 1]) / (ss[i] - ss[i - 1] || 1);
        return [R[i - 1].x + (R[i].x - R[i - 1].x) * k, R[i - 1].z + (R[i].z - R[i - 1].z) * k];
    };
    const [c, l, h] = [bei(Z.sKopf + 5), bei(Z.sKopf - 25), bei(Z.sKopf + 8)];
    P = { px: c[0], py: r._voxelSurfaceY(c[0], c[1]) + 1.7, pz: c[1], lx: l[0], ly: r._voxelSurfaceY(l[0], l[1]) + 1.2, lz: l[1], hx: h[0], hz: h[1] };
}
// der Spieler 3 m hinter der Kamera (die Werkbank stellt den Ring an ihm, er steht nicht im Bild)
s.playerMesh.position.set(P.hx, r._voxelSurfaceY(P.hx, P.hz) + 1.8, P.hz);
const cam = new THREE.PerspectiveCamera(s.camera.fov, ${W} / ${H}, s.camera.near, s.camera.far);
cam.position.set(P.px, P.py, P.pz);
cam.lookAt(P.lx, P.ly, P.lz);
cam.updateMatrixWorld(true);
const glieder = [];
if (Z && Z.zug) for (const b of Z.zug) {
    const g = b.leib;
    if (!g || b.drinnen) continue;
    const d = Math.hypot(g.position.x - P.px, g.position.z - P.pz);
    if (d > ${TIEF_M}) continue;
    const fy = r._voxelSurfaceY(g.position.x, g.position.z);
    const f = new THREE.Vector3(g.position.x, fy, g.position.z).project(cam), k = new THREE.Vector3(g.position.x, fy + 1.7, g.position.z).project(cam);
    if (f.z > 1 || k.z > 1 || Math.abs(f.x) > 1 || f.y > 1 || k.y < -1) continue;
    const [x, yf, yk] = [(f.x + 1) / 2 * ${W}, (1 - f.y) / 2 * ${H}, (1 - k.y) / 2 * ${H}];
    const hw = ((yf - yk) * ${BREIT_M} / 1.7) / 2;
    if (yf - yk < 2) continue;
    glieder.push({ d: +d.toFixed(2), nah: !!b.nah, box: { x0: x - hw, x1: x + hw, y0: yk, y1: yf } });
}
return { pose: P, glieder, gerufen: z ? z.gerufen : 0, tag: Math.floor(r._weltTag()) % G.jeTage, uhr: +((((s.timeOfDay % 1) + 1) % 1) * 24).toFixed(2), backend: s.renderer.backend && s.renderer.backend.constructor.name };
`;

function evalJson(tor, code) {
    const a = tor.rufe(["eval", code], 600000);
    const t = a.stdout || "";
    const j = t.slice(t.indexOf("{"));
    let o;
    try {
        o = JSON.parse(j);
    } catch {
        throw new Error("eval antwortete nicht als JSON: " + (t + (a.stderr || "")).slice(-400));
    }
    if (o.fehler) throw new Error("eval: " + o.fehler);
    return o.ergebnis;
}

function schuss(tor, P, name) {
    const datei = path.join(ORDNER, `zug-${name}.png`);
    for (const f of [datei, datei.replace(/\.png$/, "-rot.png")]) fs.rmSync(f, { force: true });
    const a = tor.rufe(["bild", P.px, P.py, P.pz, P.lx, P.ly, P.lz, "--wahl", "0", "--uhr", String(UHR_H / 24), "--w", String(W), "--h", String(H), "--datei", datei].map(String), 600000); // prettier-ignore
    const abn = /"zeile": "([^"]*)"/.exec(a.stdout || "");
    console.log(`  Bild ${name}: ${abn ? abn[1].slice(0, 200) : (a.stdout || a.stderr || "").slice(-300)}`);
    const da = [datei, datei.replace(/\.png$/, "-rot.png")].find((f) => fs.existsSync(f));
    if (!da) throw new Error(`das Bild ${name} fehlt (werkbank bild): ` + (a.stdout || a.stderr || "").slice(-300));
    return pngLesen(fs.readFileSync(da));
}

if (!selbsttest()) process.exit(1);
if (process.argv.includes("--selbsttest")) process.exit(0);

(async () => {
    const t0 = Date.now();
    fs.mkdirSync(ORDNER, { recursive: true });
    const tor = werkbankTor(PORT, ["--ort", "stadt-voll", "--fenster", "1920x1080"]);
    let code = 1;
    try {
        await tor.bereit;
        const ad = /\[linse-gpu\][^\n]*/.exec(tor.log);
        if (ad) console.log(ad[0]);
        const u = tor.rufe(["umstellen", "--ort", "stadt-voll"], 900000);
        if (u.status !== 0) throw new Error("umstellen --ort stadt-voll: " + (u.stdout || u.stderr).slice(-400));
        const mit = evalJson(tor, SZENE(0, null));
        const P = mit.pose;
        console.log(`  MIT: Fest-Tag ${mit.tag}, ${mit.uhr} Uhr, ${mit.gerufen} gerufen, ${mit.glieder.length} im Blickfeld ≤ ${TIEF_M} m · Kamera ${[P.px, P.py, P.pz].map((v) => v.toFixed(1))} → ${[P.lx, P.ly, P.lz].map((v) => v.toFixed(1))} · ${mit.backend}`); // prettier-ignore
        const A = schuss(tor, P, "mit");
        const ohne = evalJson(tor, SZENE(1, P));
        console.log(`  OHNE: Tag ${ohne.tag}, ${ohne.uhr} Uhr, ${ohne.gerufen} gerufen`);
        const B = schuss(tor, P, "ohne");
        if (A.W !== B.W || A.H !== B.H) throw new Error(`die Bilder tragen verschiedene Maße (${A.W}×${A.H} gegen ${B.W}×${B.H})`);
        const sx = A.W / W, sy = A.H / H; // prettier-ignore
        const glieder = mit.glieder.map((g) => ({ d: g.d, nah: g.nah, sicht: +sichtAnteil(A, B, { x0: g.box.x0 * sx, x1: g.box.x1 * sx, y0: g.box.y0 * sy, y1: g.box.y1 * sy }).toFixed(3) })); // prettier-ignore
        const U = urteil({ glieder });
        console.log(`${U.gruen ? "✅" : "❌"} zug-bild ${U.zeile} · ${((Date.now() - t0) / 1000).toFixed(0)} s · Bilder artifacts/zug-bild/`);
        code = U.gruen ? 0 : 1;
    } catch (e) {
        console.log("❌ ROT zug-bild: " + e.message + "\n" + tor.log.split("\n").slice(-12).join("\n"));
        code = 1;
    } finally {
        tor.stop();
    }
    process.exit(code);
})();
