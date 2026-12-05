// DER BLICK DES SPIELERS im echten Frame (GTX 1050, 05.12.; Vorlage für `werkbank blick`, Besitzer des Griffs: fluss).
// Kein eigener Kamera-Wurf: die Kamera der ersten Person mit Gier GIER und Nick NICK (rad), nach BILDER Frames das JPEG des
// Canvas NACH dem letzten Pass des Frames (der erste Pass mit fremder Kamera nach dem Pass der Spieler-Kamera; erst der
// nächste Spieler-Pass gibt das Bild frei) → DATEI. Die Antwort trägt die Pose (Kamera, Blickrichtung), den Halter der Tür
// und die ungebuchten Tausche aus `/akt` sowie `_weltOffen()`.
// VERWEIGERT, solange die Welt baut: ist ein Feld von `_weltOffen()` nicht 0, kommt kein Bild, nur die offenen Felder —
// ein Bild kurz nach dem Laden (Nacht und Bau im Gang) ist kein Befund (DENKWEISE, Rückfall-Zeichen der GTX und Radeon).
// Das Warten liegt beim Rufer, nie in der eval (die Tür bleibt frei): erneut rufen, bis die Welt steht.
//   WURZEL=<Klon mit scripts/lib/welt-boot.cjs> PORT=4490 GIER=0 NICK=0 BILDER=20 DATEI=blick.jpg node blick-spieler.cjs
const fs = require("fs");
const path = require("path");
const WB = require(path.join(process.env.WURZEL || process.cwd(), "scripts/lib/welt-boot.cjs"));
const PORT = +(process.env.PORT || 4490);
const DATEI = process.env.DATEI || "blick-spieler.jpg";
(async () => {
    const akt = await WB.werkbankRuf(PORT, "/akt").catch((e) => ({ fehler: e.message }));
    const tuer = {
        halter: akt.halter || null,
        ungebucht: (akt.tausch || []).filter((t) => !t.gebucht).map((t) => `${t.nr} ${t.datei}`),
    };
    const a = await WB.werkbankRuf(PORT, "/eval", {
        code: `const o = r._weltOffen() || {}, offen = {};
    for (const k in o) if (o[k]) offen[k] = o[k];
    if (Object.keys(offen).length) return { verweigert: "die Welt baut noch", offen };
    r.setCameraMode("first"); st.yaw = ${+(process.env.GIER || 0)}; st.pitch = ${+(process.env.NICK || 0)};
    await new Promise((ok) => setTimeout(ok, 1500));
    const R = st.renderer, cam = st.camera, orig = R.render;
    let n = 0, fang = false, kand = null, bild = null;
    R.render = function (szene, kamera, ...x) { if (kamera === cam && kand && !bild) bild = kand;
        const v = orig.call(this, szene, kamera, ...x);
        if (fang && kamera !== cam && !bild) kand = R.domElement.toDataURL("image/jpeg", 0.9);
        if (kamera === cam && ++n === ${+(process.env.BILDER || 20)}) fang = true;
        return v; };
    const t0 = performance.now(); while (!bild && performance.now() - t0 < 20000) await new Promise((ok) => setTimeout(ok, 50));
    R.render = orig;
    const cd = cam.getWorldDirection(new THREE.Vector3());
    return { bild, n, cam: cam.position.toArray().map((v) => +v.toFixed(1)), dir: cd.toArray().map((v) => +v.toFixed(2)) };`,
    });
    const e = a.ergebnis || a;
    if (!e.bild) return console.log(JSON.stringify({ tuer, ...e }).slice(0, 600)), process.exit(2);
    fs.writeFileSync(DATEI, Buffer.from(e.bild.split(",")[1], "base64"));
    console.log(JSON.stringify({ tuer, n: e.n, cam: e.cam, dir: e.dir }), "→", DATEI);
})().catch((e) => {
    console.log("FEHLER", e.message);
    process.exit(1);
});
