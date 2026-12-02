// diag-zug-bild.cjs — DER ZUG IM BILD (mensch.menge.kollektiv#3, gate:zug-bild): steht die Menge, die der Leser zählt, auch im
// Bild des Spielers — bis in die Tiefe? Der Befund des Kopfs 2 (leser-mensch-1, 1.12.): im Bild des Zugs standen die 18 Leiber
// der Nah-Wahl, dahinter zeichnete der Satz der Gestalt nichts, und der Leser zählte 1 213 im Zug. Die Referenz (Rose Parade 2013,
// cloud-post/leser-mensch-1-bild/) zeigt die Kapelle in Reihen bis in die Tiefe, von oben und der Seite — diese Linse nennt die Lücke beim Namen.
//
// Der Gang: die Werkbank am Messort stadt-voll, der Tag der Prozesse auf den Fest-Tag des Gesetzes (menge-core `ZUG.festTag`), die
// Uhr in den Marsch (17,3 Uhr, über die Gegen-Stunde: jeder kommt an), 3 Spiel-s im Takt des Spiels. Die Kamera blickt von OBEN
// auf die Mitte der Leiber der ersten `SPITZE_M` des Zugs (ihre Fußpunkte, nie die Route — sie biegt), `HOCH_M` über dem Boden und
// `SEITE_M` zur Sonne hin: die Sonne steht hinter der Kamera, und keine Reihe deckt die nächste (auf Augenhöhe vor der Spitze
// verdeckten die ersten Reihen die Tiefe, und der Blick lief ins Gegenlicht: Radeon 3d7ea013 tief 0 von 147). Der Spieler steht
// unsichtbar in der Mitte (die Nah-Wahl liegt im Bild). Das Bild MIT dem Zug; dann derselbe Tag + 1 (kein Fest, kein Zug), dieselbe
// Uhr, dieselbe Kamera: das Bild OHNE ihn. Je Gerufenem im Blickfeld (≤ `TIEF_M` von der Kamera, im Bild) die Box seines Leibs (Fuß
// bis Kopf, `BREIT_M` breit) — er steht im Bild, wenn in ihr ≥ `PIXEL_ANTEIL` der Pixel sich zwischen MIT und OHNE um > `PIXEL_DIFF`
// ändern. Geurteilt je Band nach der Wahl des Leibs selbst (`b.nah`): nah (die Nah-Wahl) und tief (der Satz der Gestalt) — je
// ≥ `SOLL` sichtbar, tief mindestens `TIEF_MIN` im Blickfeld. ROT beim Namen des Bands.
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
const TIEF_M = 40; // die Weite des Blicks von der Kamera
const SPITZE_M = 30; // die ersten Meter des Zugs, auf deren Mitte die Kamera blickt
const HOCH_M = 18; // die Kamera über dem Boden der Mitte (über die Traufen der Gasse)
const SEITE_M = 14; // die Kamera zur Sonne hin versetzt (waagrecht)
const BREIT_M = 0.5; // die Breite der Box je Leib (Schulter 0,46–0,61 m, Fruin 1971)
const PIXEL_DIFF = 24; // Summe |ΔR|+|ΔG|+|ΔB| über der Körnung des Bilds
const PIXEL_ANTEIL = 0.15; // so viel der Box ändert sich, wenn der Leib in ihr steht
// die Stunde des Marschs (h): die Szene stellt sie, der Schuss trägt sie als `bild --uhr` — ohne Wort stellt die Bühne Mittag
// (`buehne`, ausgabe-aufnahme), und mittags stehen die Bewohner nicht im Zug (GTX 1050 ee6f3ed0: nah 2 von 16, tief 6 von 147)
const UHR_H = 17.3;
const SOLL = 0.8; // der Anteil der Gerufenen je Band, der im Bild steht
const TIEF_MIN = 20; // so viele Gerufene muss die Tiefe zeigen, sonst verfehlt die Pose den Zug

// DAS URTEIL (rein, im Selbsttest geprüft): glieder [{ d, nah, sicht }] (d Abstand zur Kamera, nah die Wahl des Leibs, sicht der
// geänderte Anteil der Box)
function urteil(o) {
    if (!o || o.fehler) return { gruen: false, zeile: "ROT kein Zug im Bild — " + ((o && o.fehler) || "ohne Antwort") };
    const band = (nah) => {
        const g = o.glieder.filter((x) => !!x.nah === nah);
        const s = g.filter((x) => x.sicht >= PIXEL_ANTEIL).length;
        return { n: g.length, s, anteil: g.length ? +(s / g.length).toFixed(3) : 0 };
    };
    const nah = band(true);
    const tief = band(false);
    const rot = [];
    if (tief.n < TIEF_MIN) rot.push(`die Pose verfehlt den Zug: ${tief.n} Gerufene des Satzes im Blickfeld (Soll ≥ ${TIEF_MIN})`);
    if (nah.n && nah.anteil < SOLL) rot.push(`nah (die Leiber der Nah-Wahl): ${nah.s} von ${nah.n} im Bild (${nah.anteil}, Soll ≥ ${SOLL})`);
    if (tief.n >= TIEF_MIN && tief.anteil < SOLL)
        rot.push(`tief (der Satz der Gestalt): ${tief.s} von ${tief.n} im Bild (${tief.anteil}, Soll ≥ ${SOLL}) — die Menge hinter den ersten Reihen fehlt im Bild`); // prettier-ignore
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

// die Mitte der Pixel, die sich zwischen MIT und OHNE um > PIXEL_DIFF ändern (der Zug im Bild, wo er gezeichnet ist)
function aenderungMitte(A, B) {
    let n = 0, sx = 0, sy = 0; // prettier-ignore
    for (let y = 0; y < A.H; y++)
        for (let x = 0; x < A.W; x++) {
            const i = (y * A.W + x) * 4;
            if (Math.abs(A.u8[i] - B.u8[i]) + Math.abs(A.u8[i + 1] - B.u8[i + 1]) + Math.abs(A.u8[i + 2] - B.u8[i + 2]) > PIXEL_DIFF)
                (n++, (sx += x), (sy += y));
        }
    return { n, x: n ? sx / n : NaN, y: n ? sy / n : NaN };
}
function boxMitte(boxen, kx = 1, ky = 1) {
    const n = boxen.length;
    const x = n ? boxen.reduce((a, b) => a + (b.x0 + b.x1) / 2, 0) / n : NaN, y = n ? boxen.reduce((a, b) => a + (b.y0 + b.y1) / 2, 0) / n : NaN; // prettier-ignore
    return { n, x: x * kx, y: y * ky };
}

function selbsttest() {
    const f = [];
    const glieder = (nahN, nahS, tiefN, tiefS) => [
        ...Array.from({ length: nahN }, (_, i) => ({ d: 22, nah: true, sicht: i < nahS ? 0.6 : 0.02 })),
        ...Array.from({ length: tiefN }, (_, i) => ({ d: 26, nah: false, sicht: i < tiefS ? 0.4 : 0.01 })),
    ];
    const fall = (name, o, gruen, re) => {
        const u = urteil(o);
        if (u.gruen !== gruen || (re && !re.test(u.zeile))) f.push(`${name}: ${u.zeile}`);
    };
    fall("der Zug bis in die Tiefe", { glieder: glieder(18, 18, 120, 110) }, true);
    fall("der Befund des Kopfs 2 (18 Leiber nah, dahinter nichts)", { glieder: glieder(18, 18, 120, 0) }, false, /tief \(der Satz der Gestalt\): 0 von 120/);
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
    // die Mitte der Leiber an der Spitze (Fußpunkte; Reihe × Abstand der Reihen ≤ SPITZE_M)
    const spitze = Z.zug.filter((b) => b.leib && !b.drinnen && b.zug && b.zug.reihe * z.reiheM <= ${SPITZE_M});
    if (spitze.length < ${TIEF_MIN}) return { fehler: "die Spitze des Zugs trägt " + spitze.length + " Leiber (Soll ≥ ${TIEF_MIN})" };
    const cx = spitze.reduce((a, b) => a + b.leib.position.x, 0) / spitze.length, cz = spitze.reduce((a, b) => a + b.leib.position.z, 0) / spitze.length;
    const sd = r._sonnenRichtung(), sh = Math.hypot(sd.x, sd.z) || 1, cy = r._voxelSurfaceY(cx, cz);
    const px = cx + (sd.x / sh) * ${SEITE_M}, pz = cz + (sd.z / sh) * ${SEITE_M};
    P = { px, py: Math.max(cy + ${HOCH_M}, r._voxelSurfaceY(px, pz) + 3), pz, lx: cx, ly: cy + 1, lz: cz, hx: cx, hz: cz };
}
// der Spieler in der Mitte (die Werkbank stellt den Ring an ihm; bild ohne --spieler blendet ihn aus)
s.playerMesh.position.set(P.hx, r._voxelSurfaceY(P.hx, P.hz) + 1.8, P.hz);
return { pose: P, gerufen: z ? z.gerufen : 0, tag: Math.floor(r._weltTag()) % G.jeTage, uhr: +((((s.timeOfDay % 1) + 1) % 1) * 24).toFixed(2), backend: s.renderer.backend && s.renderer.backend.constructor.name };
`;


// DIE LEIBER ZUR ZEIT DES SCHUSSES: die Bühne des Bilds taktet, bis die Welt steht — der Zug marschiert in diesen Takten weiter.
// Die Boxen kommen darum NACH dem Schuss aus der Lage, die das Bild zeichnete (Radeon b2c863e5: die Boxen vor dem Schuss trafen
// 10 von 128 Leibern, während der Zug sichtbar daneben im Bild stand).
const GLIEDER = (P) => `
const s = r.state;
const listen = [...(r._bewohnerSiedlungen || new Map()).values()].filter((S) => Array.isArray(S.liste) && S.liste.length);
const S = listen.sort((a, b) => b.liste.length - a.liste.length)[0];
const Z = S && S.zug, P = ${JSON.stringify(P)};
const cam = new THREE.PerspectiveCamera(s.camera.fov, ${W} / ${H}, s.camera.near, s.camera.far);
cam.position.set(P.px, P.py, P.pz);
cam.lookAt(P.lx, P.ly, P.lz);
cam.updateMatrixWorld(true);
const glieder = [];
if (Z && Z.zug) for (const b of Z.zug) {
    const g = b.leib;
    if (!g || b.drinnen) continue;
    const d = Math.hypot(g.position.x - P.px, g.position.y - P.py, g.position.z - P.pz);
    if (d > ${TIEF_M}) continue;
    const fy = r._voxelSurfaceY(g.position.x, g.position.z);
    const f = new THREE.Vector3(g.position.x, fy, g.position.z).project(cam), k = new THREE.Vector3(g.position.x, fy + 1.7, g.position.z).project(cam);
    if (f.z > 1 || k.z > 1 || Math.abs(f.x) > 1 || f.y > 1 || k.y < -1) continue;
    const [x, yf, yk] = [(f.x + 1) / 2 * ${W}, (1 - f.y) / 2 * ${H}, (1 - k.y) / 2 * ${H}];
    const hw = ((yf - yk) * ${BREIT_M} / 1.7) / 2;
    if (yf - yk < 2) continue;
    glieder.push({ d: +d.toFixed(2), nah: !!b.nah, box: { x0: x - hw, x1: x + hw, y0: yk, y1: yf } });
}
return { glieder, uhr: +((((s.timeOfDay % 1) + 1) % 1) * 24).toFixed(2) };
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
        console.log(`  MIT: Fest-Tag ${mit.tag}, ${mit.uhr} Uhr, ${mit.gerufen} gerufen · Kamera ${[P.px, P.py, P.pz].map((v) => v.toFixed(1))} → ${[P.lx, P.ly, P.lz].map((v) => v.toFixed(1))} · ${mit.backend}`); // prettier-ignore
        const A = schuss(tor, P, "mit");
        const zuSchuss = evalJson(tor, GLIEDER(P));
        console.log(`  zum Schuss: ${zuSchuss.glieder.length} Gerufene im Blickfeld ≤ ${TIEF_M} m · ${zuSchuss.uhr} Uhr`);
        const ohne = evalJson(tor, SZENE(1, P));
        console.log(`  OHNE: Tag ${ohne.tag}, ${ohne.uhr} Uhr, ${ohne.gerufen} gerufen`);
        const B = schuss(tor, P, "ohne");
        if (A.W !== B.W || A.H !== B.H) throw new Error(`die Bilder tragen verschiedene Maße (${A.W}×${A.H} gegen ${B.W}×${B.H})`);
        const sx = A.W / W, sy = A.H / H; // prettier-ignore
        const glieder = zuSchuss.glieder.map((g) => ({ d: g.d, nah: g.nah, sicht: +sichtAnteil(A, B, { x0: g.box.x0 * sx, x1: g.box.x1 * sx, y0: g.box.y0 * sy, y1: g.box.y1 * sy }).toFixed(3) })); // prettier-ignore
        const U = urteil({ glieder });
        // der Täter beim Namen, wenn die Boxen das Geänderte verfehlen: die Mitte der Boxen gegen die Mitte der geänderten Pixel
        const am = aenderungMitte(A, B), bm = boxMitte(zuSchuss.glieder.map((g) => g.box), sx, sy);
        console.log(`  Mitte der geänderten Pixel ${am.x.toFixed(0)}/${am.y.toFixed(0)} (${am.n} px) · Mitte der Boxen ${bm.x.toFixed(0)}/${bm.y.toFixed(0)} (${bm.n})`); // prettier-ignore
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
