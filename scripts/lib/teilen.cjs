"use strict";
// DAS TEILEN AN DER ZWEITEN SEITE (platz6, Schlange B10a; Karte 2 erleben.schoepfen.teilen#2 „B (anderes Gerät, Speicher leer) sieht das
// Werk; Bildpaar A ↔ B gleich ± Rauschen“): `werkbank.cjs teilen [<bauplan>] [--an <gerät>]` — A baut in der Werkstatt einen EIGENEN
// Bauplan (Klonen + ein Teil, die Knöpfe der Werkstatt `cloneBlueprint` · `addPartToBlueprint`) und teilt ihn (`teileWerk`, die Geste
// des Senders), der Code reist als DATEN an die Tür von B (über den Raum: ein `/eval` unter dem Namen `werk-empfang`, den Code baut der
// Wächter dort aus der Fracht — nie ein fremder Code an einer fremden Welt), B empfängt ihn mit der Geste des Empfängers (`empfangeWerk`,
// dieselbe wie der Chat „anazh-werk:…“) und nimmt das erste Bild, das das Werk trägt, dazu dasselbe Bild ohne das Werk — die Pixel
// dazwischen sind das Werk im Bild. Danach nimmt jede Seite ihr Werk und ihren Bauplan wieder fort (die Probe hinterlässt nichts).
// Quelle: Bettner & Terrano 2001 (GDC, „1500 Archers on a 28.8“): es reisen Befehle, nie Zustand, Züge 200 ms, jede Abweichung der
// Prüfsumme heißt out of sync — Band Abdruck A = B in 100 % · Nielsen 1993/2014 (Antwortzeiten 0,1 / 1 / 10 s): Teilen → Bild ≤ 5 s.
// Ein Werk ist GESCHICHTE (DENKWEISE Satz 8): ein Ereignis mit Zeit (Programm, Same, Stempel, Drehung) — die zweite Welt entfaltet es gleich.

const TEILEN = Object.freeze({
    // die Werkstatt baut aus diesem Bauplan (Built-in mit Teilen, ≈ 2 m, 12 m vor dem Spieler gut im Bild), dazu EIN eigenes Teil
    quelle: "marktstand_dorf",
    teil: Object.freeze({ shape: "box", material: "stein", position: { x: 0, y: 2.55, z: 0 }, size: { x: 0.7, y: 0.5, z: 0.7 } }),
    // die Soll-Werte (Pflichtenheft B10a): Abdruck A ≠ B 0, Werk-Pixel > 0 im ersten Bild, Teilen → Bild ≤ 5 s (Nielsen: 10 s Aufmerksamkeit)
    sollMs: 5000,
    // ein Pixel gehört dem Werk, wenn mit ↔ ohne Werk ein Kanal um mehr als `pixelDelta` springt (8 bit; das Rauschen der Welt ≤ 12)
    pixelDelta: 24,
    // das Bild mit ↔ ohne Werk in dieser Größe verglichen (das Werk 12 m vor dem Spieler ≈ 2 % des Bilds)
    vergleich: Object.freeze([320, 180]),
    // höchstens so viele Bilder auf das Werk im Bild gewartet (≈ 10 s bei 30 Bildern je s)
    bilderMax: 300,
    // die zwei Bilder ohne Werk liegen so viele Kamera-Pässe auseinander (≈ die Zeit vom Empfang bis zum ersten Bild mit Werk)
    abstand: 6,
    // so viele Kamera-Pässe bleibt die Zeichnung des Werks gleich, dann steht es GANZ (≈ 0,3 s bei 30 Bildern je s)
    ruhig: 10,
    // der Kasten des Werks für den Rahmen im Bild (der Marktstand: 2,1 × 0,96 m, Pfosten 2,25 m, Dach darüber)
    halbBreite: 1.4,
    hoehe: 3,
    nick: -0.12,
    // das Werk steht so viele Meter vor dem Empfänger (die Geste des Chats nimmt WERK_CODE.abstand 12 m — auf dem Platz der Radeon stand
    // dort die Säule davor, 54 Pixel); dieselbe Geste, der Ort ist die Wahl des Empfängers (`empfangeWerk` opts.pos)
    vorMeter: 6,
    // das Paar (Bettner & Terrano 2001: dieselben Befehle, dasselbe Bild): das Auge von A steht zum Werk wie das von B — die Antwort
    // rundet Lage auf cm (zwei Stellen, je Achse ≤ 0,5 cm, über Auge und Fuß ≤ 1,8 cm) und den Blick auf 1/1000 (≤ 0,1°)
    paarLageCm: 3,
    // eine Welt: am Ort derselbe Grund bis auf die Rundung der Antwort (cm) — mehr ist eine andere Saat oder eine andere Erdbau-Geschichte
    paarGrundCm: 1,
    paarBlickGrad: 0.5,
    // der Pixel-Test des Paars (Lin et al. 2014, COCO detection-eval: Überdeckung 0,75 ist die strenge Gleichheit): so viel der Werk-Pixel
    // von A trägt bei B dieselbe Farbe, so nah sind die Größen der Masken
    paarGleich: 0.75,
    // --grund (B10c): das Werk steht im Rand eines Splats des nächsten Orts-Grunds, wo der Grund am meisten wechselt (an der OMEN Median
    // 257 cm, höchstens 2 576 cm an 286 Mitten) — im Umkreis des Empfängers, frei von Bauten; Soll Hub ≥ hubSollCm, n ≥ aussenN draußen
    hubUmkreis: 150,
    hubFrei: 5,
    // die Stellen je Splat: 8 Richtungen auf diesen Anteilen seiner Reichweite (ex, ez im Rahmen phi), die Trasse 3 × 2 neben der Achse
    hubRing: [0.35, 0.8],
    // je Grund-Lauf höchstens so viele Stellen (die nächsten): Fallen + Setzen + 2·n Höhen (eine Funktion je Stelle, keine Strahlen)
    hubKandidaten: 400,
    hubSollCm: 100,
    grundWachS: 10, // B wartet höchstens so lange, bis der genannte Orts-Grund nach dem Akt wach ist

    aussenN: 100,
});

// (rein) der Code der Seite A, an der eigenen Tür: klonen + ein Teil (die Werkstatt), teilen, den Bauplan wieder fort; `provoziere`
// signiert einen Abdruck mit Same + 1 (der Nerv out of sync bei B muss feuern)
function teilenCodeA({ quelle = TEILEN.quelle, provoziere = false } = {}) {
    return `const t0 = performance.now(), b = r.state.blueprints, quelle = ${JSON.stringify(quelle)};
    if (!b[quelle] || !Array.isArray(b[quelle].parts)) return { ok: false, grund: "die Welt kennt den Bauplan " + quelle + " nicht" };
    const name = "teilen-" + Date.now().toString(36);
    if (!r.cloneBlueprint(quelle, name)) return { ok: false, grund: "klonen" };
    try {
        if (!r.addPartToBlueprint(name, ${JSON.stringify(TEILEN.teil)})) return { ok: false, grund: "teil" };
        if (!r._werkEigen(b[name])) return { ok: false, grund: "der Klon ist kein eigener Bauplan" };
        let res;
        if (${!!provoziere}) {
            const programm = r._werkReise(name), spawn = programm[0] === "chain" ? programm[2] : programm;
            res = await r._werkCode({ programm, abdruck: r._werkAbdruck(name, (spawn[3] + 1) >>> 0, spawn[5], spawn[6]) });
        } else res = await r.teileWerk(name, { skipConfirm: true });
        if (!res.ok) return { ok: false, grund: res.grund };
        const h = JSON.parse(res.huelle);
        return { ok: true, gestalt: b[name].studioGestalt || null, vorlage: r._foundryPresetForEntry({ type: name }), teileRoh: JSON.parse(JSON.stringify(b[name].parts)), code: res.code, laenge: res.code.length, abdruck: h.abdruck, name, quelle, teile: b[name].parts.length, autor: String(h.autor).slice(0, 12), ms: +(performance.now() - t0).toFixed(1) };
    } finally {
        r.deleteBlueprint(name);
    }`;
}

// (rein) der Code der Seite B (an jeder Tür, auch über den Raum — der Wächter baut ihn aus `werkCode`): die Geste des Empfängers, dann
// je Bild der Spieler-Kamera, ob das Werk im Bild steht (sein Mesh in der Szene), das erste Bild MIT Werk und dasselbe OHNE (sein Mesh
// für ein Bild verborgen), die Pixel dazwischen; danach Werk und Bauplan fort. `bild` ist das JPEG des ersten Bilds mit Werk.
// DAS PAAR (platz6, Schlange B10a zweiter Lauf; Karte 2 erleben.schoepfen.teilen#2 „Bildpaar A ↔ B gleich ± Rauschen“): `paar` =
// { versatz: [dx, dy, dz], blick: [bx, by, bz] } — die Lage des Auges der ANDEREN Seite relativ zum Fuß ihres Werks (ihr Ich-Blick im
// ersten ganzen Bild). Steht das Werk hier ganz, tritt das Auge (die freie Sicht des Spiels) genau dorthin relativ zum Fuß DIESES Werks,
// der Leib des Spielers aus dem Pass der Kamera genommen, und nimmt nach 'ruhig' + 2 Pässen `paarBild` — dieselbe Pose an beiden Türen,
// ohne einen Spieler zu versetzen (die Stunde stellt die Tür im Akt: `stunde`, UHR_WEG). `drehung` ist die Gier des gesetzten Werks (rotationY);
// nennt das Paar die Drehung der anderen Seite, dreht der Versatz um den Unterschied (die Ort-Suche dreht im 90°-Raster, `_werkOrtSuchen`).
// DAS WERK IN DIE LAGE VON B (platz3, B10a vierter Lauf): mit dem Paar setzt A sein Werk dorthin, wo es zu SEINEM Auge steht wie das
// von B zu B's Auge (`at`, Auge − Versatz) — das freie Auge fällt dann auf das des Spielers, keine Hauswand steht dazwischen (vorher
// stand das Werk 18 m daneben, das Auge in der Wand). DER PIXEL-TEST: am Auge des Paars das Bild mit Werk und, nach dem Abriss, ohne —
// die Maske des Werks; `paar.bild` (B's erstes ganzes Bild) bei derselben Brennweite (Höhe 180, Breite nach dem Seitenverhältnis jeder
// Leinwand) über der Maske: Anteil gleicher Pixel und Größe der Maske gegen `paar.pixel` (Lin et al. 2014, COCO: 0,75 heißt streng gleich).
const paarLesen = (paar) => {
    if (paar == null) return null;
    const v = paar && Array.isArray(paar.versatz) ? paar.versatz.map(Number) : [], b = paar && Array.isArray(paar.blick) ? paar.blick.map(Number) : []; // prettier-ignore
    if (v.length !== 3 || b.length !== 3 || ![...v, ...b].every(Number.isFinite) || Math.hypot(...v) > 60 || !(Math.hypot(...b) > 0.5)) throw new Error("werk-empfang: das Paar trägt keinen Versatz (≤ 60 m) und keinen Blick"); // prettier-ignore
    const d = paar.drehung == null ? null : Number(paar.drehung);
    if (d != null && !Number.isFinite(d)) throw new Error("werk-empfang: die Drehung des Paars ist keine Zahl");
    const bild = paar.bild == null ? null : String(paar.bild);
    if (bild != null && (!bild.startsWith("data:image/jpeg;base64,") || bild.length > 1200000)) throw new Error("werk-empfang: das Bild des Paars ist kein JPEG (≤ 1,2 MB)"); // prettier-ignore
    const pixel = paar.pixel == null ? null : Number(paar.pixel);
    // der Welt-Ort des Werks der anderen Seite: dort steht die Kopie, am selben Ort zur selben Stunde fällt dasselbe Licht
    const o = Array.isArray(paar.ort) ? paar.ort.map(Number) : [];
    if (o.length !== 3 || !o.every(Number.isFinite)) throw new Error("werk-empfang: der Ort des Paars ist kein Punkt [x, y, z]"); // prettier-ignore
    return { versatz: v, blick: b, drehung: d, bild, pixel: Number.isFinite(pixel) ? pixel : null, ort: o };
};
// (rein) die Stellen eines Splats des Orts-Grunds als Quelltext der Seite — EINE Quelle für den Gang (`teilenCodeB`) und den Weg zu ihm
// (`grundOrtCode`): im RAND jedes Splats (`hubRing` seiner Halbachsen, 8 Richtungen), an einer Trasse links und rechts der Achse
const grundRingQuelle = () =>
    `(p) => p.art === "trasse" ? [0.25, 0.5, 0.75].flatMap((t) => { const x = p.x0 + (p.x1 - p.x0) * t, z = p.z0 + (p.z1 - p.z0) * t, l = Math.hypot(p.x1 - p.x0, p.z1 - p.z0) || 1, o = 0.35 * (p.w || 4); return [[x + (o * (p.z1 - p.z0)) / l, z - (o * (p.x1 - p.x0)) / l], [x - (o * (p.z1 - p.z0)) / l, z + (o * (p.x1 - p.x0)) / l]]; }) : ${JSON.stringify(TEILEN.hubRing)}.flatMap((f) => [0, 1, 2, 3, 4, 5, 6, 7].map((k) => { const c = Math.cos(p.phi || 0), s = Math.sin(p.phi || 0), lx = f * (p.ex || 4) * Math.cos((k * Math.PI) / 4), lz = f * (p.ez || 4) * Math.sin((k * Math.PI) / 4); return [p.cx + lx * c + lz * s, p.cz - lx * s + lz * c]; }))`; // prettier-ignore
// (rein) die Frage „frei von Bauten“ als Quelltext der Seite — EINE Quelle für den Gang und den Weg: die Bauten in Zellen von
// `hubFrei`, frei ist eine Frage an 3×3 Zellen, nie an jeden Bau (OMEN 11.12.: 46 000 Stellen × 1 307 Bauten hielten den Faden 2,0 s,
// die Tür schnitt bei 1,75 s); setzt `st` voraus, definiert `frei([x, z])`
const grundFreiQuelle = () =>
    `const F = ${TEILEN.hubFrei}, G = new Map(), zk = (i, j) => i + "," + j;
        for (const a of st.architectures) if (a && a.position) { const k = zk(Math.floor(a.position.x / F), Math.floor(a.position.z / F)); (G.get(k) || G.set(k, []).get(k)).push(a.position); }
        const frei = ([x, z]) => { const i = Math.floor(x / F), j = Math.floor(z / F); for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) for (const p of G.get(zk(i + di, j + dj)) || []) if (Math.hypot(p.x - x, p.z - z) < F) return false; return true; };`; // prettier-ignore
// DER WEG ZUM GRUND (werkzeug1, B10c; Bettner & Terrano 2001, „1500 Archers on a 28.8“: jede Abweichung zweier Seiten heißt out of
// sync — gemessen wird dort, wo die Welt wechselt): der Grund-Gang stand nur, wenn ein Orts-Grund binnen `hubUmkreis` beim Spieler lag
// (OMEN 11.12.: der nächste 1 089 m fern, 0 Stellen im Umkreis — kein Fall gestellt). Ein LESE-Ruf (`/lesen`) nennt die freie Stelle des
// Orts-Grunds, den B wählt, nächst der Mitte seines Kastens; der Akt `/schau` trägt den Spieler hin, B rechnet den Gang dort, der Akt
// bringt ihn heim. Rückgabe { ok, ort, x, z, abstandM, frei, imUmkreis } | { ok: false, grund }
function grundOrtCode() {
    return `const st = r.state, E = r._weltMetaDa().erdbau || {}, e = st.camera.matrixWorld.elements, Pp = { x: e[12], z: e[14] };
        const ab = (b) => Math.hypot(Math.max(b[0] - Pp.x, 0, Pp.x - b[1]), Math.max(b[2] - Pp.z, 0, Pp.z - b[3]));
        const key = Object.keys(E).filter((k) => /^ort:/.test(k) && Array.isArray(E[k]) && E[k].length).sort((a, b) => ab(r._erdbauKasten(E[a])) - ab(r._erdbauKasten(E[b])))[0] || null;
        if (!key) return { ok: false, grund: "kein Orts-Grund in der Welt" };
        const K = r._erdbauKasten(E[key]), mx = (K[0] + K[1]) / 2, mz = (K[2] + K[3]) / 2, ring = ${grundRingQuelle()};
        ${grundFreiQuelle()}
        const P = E[key].flatMap(ring).filter(([x, z]) => Number.isFinite(x) && Number.isFinite(z)).map(([x, z]) => [x, z, Math.hypot(x - mx, z - mz)]).sort((p, q) => p[2] - q[2]);
        const s = P.find(frei);
        if (!s) return { ok: false, ort: key, grund: "keine Stelle des Orts-Grunds frei von Bauten (" + E[key].length + " Splats)" };
        const um = P.filter(([x, z]) => Math.hypot(x - s[0], z - s[1]) <= ${TEILEN.hubUmkreis}).filter(frei).length;
        return { ok: true, ort: key, x: +s[0].toFixed(1), z: +s[1].toFixed(1), abstandM: +Math.hypot(s[0] - Pp.x, s[1] - Pp.z).toFixed(1), stellen: P.length, imUmkreis: um };`; // prettier-ignore
}
function teilenCodeB(werkCode, gier = null, paar = null, grund = false) {
    if (gier != null && !Number.isFinite(Number(gier))) throw new Error("werk-empfang: die Gier ist keine Zahl");
    const P2 = paarLesen(paar);
    if (typeof werkCode !== "string" || !werkCode.startsWith("anazh-werk:") || werkCode.length > 8192) throw new Error("werk-empfang: die Fracht ist kein Werk-Code"); // prettier-ignore
    const [W, H] = TEILEN.vergleich;
    return `const st = r.state, R = st.renderer, cam = st.camera, t0 = performance.now();
    if (!R || !cam) return { ok: false, grund: "die Welt trägt keinen Renderer" };
    const vorBp = new Set(Object.keys(st.blueprints)), vorWerke = st.architectures.length;
    const vor = { modus: st.cameraMode, gier: st.yaw, nick: st.pitch };
    const orig = R.render, schuss = (L) => { const c = document.createElement("canvas"); [c.width, c.height] = [${W}, ${H}]; const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(L, 0, 0, ${W}, ${H}); return g; };
    // DAS WERK IM BILD: ein Werk aus Teilen trägt sein Mesh in der Szene, ein Werk des Studios ('studioGestalt') seine Plätze in den
    // Instanzen der Foundry ('instSlots', siedlung-instanz.js) — erst dann zeichnet die Spieler-Kamera es
    const imBild = (e) => !!e && ((e.mesh && e.mesh.parent && e.mesh.visible) || (e.instanced && Array.isArray(e.instSlots) && e.instSlots.length > 0 && !e._bildWartet));
    // der Fang wie der Blick (BLICK_SPIELER): jeder Pass der Spieler-Kamera zählt (auch in ein Ziel der Nachbearbeitung), geschossen wird der
    // nächste Pass auf die Leinwand. VOR dem Empfang zwei Bilder ohne Werk im Abstand von 'abstand' Kamera-Pässen (ihr Unterschied ist das
    // Rauschen der lebenden Welt), dann der Empfang, dann das erste Bild, in dem das Werk steht
    // GANZ: das Werk steht, sobald seine Zeichnung (Mesh oder Plätze, die Stufe, kein Warten auf die Nähe) 'ruhig' Kamera-Pässe gleich
    // bleibt — das erste Bild zeigt oft eine Stufe der Ankunft, das ganze das Werk, wie A es sieht
    const zug = (e) => [e.mesh && e.mesh.parent ? 1 : 0, Array.isArray(e.instSlots) ? e.instSlots.length : 0, e._servedLod, e._lodLevel, e._nahWartet ? 1 : 0, e._bildWartet ? 1 : 0].join("|");
    let ganz = null, zugVor = null, zugGleich = 0, rahmen = null;
    let n = 0, phase = 0, nOhne = 0, e = null, res = null, erstes = null, ohne1 = null, ohne2 = null, mit = null, jpeg = null, pose = null, msEmpfang = null, tE = null;
    let wahl = null, grundBild = null, nG = 0, eG = null, grundGang = null, nPaar = 0, paarBild = null, paarPose = null, paarRahmen = null, paarZug = null, leibSicht = null, paarMit = null, paarOhne = null, nAb = 0, weg = null, pixelTest = null;
    // die Leinwand in der Höhe ${H} bei ihrem Seitenverhältnis: dieselbe Brennweite an jeder Tür (der Winkel der Kamera ist senkrecht)
    const hoch = (L) => { const c = document.createElement("canvas"); [c.width, c.height] = [Math.max(1, Math.round((${H} * L.width) / L.height)), ${H}]; const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(L, 0, 0, c.width, c.height); return g; };
    const P2 = ${JSON.stringify(P2)};
    const jpegVon = (L) => { const s = Math.min(1, 1280 / L.width, 720 / L.height), c = document.createElement("canvas"); [c.width, c.height] = [Math.round(L.width * s), Math.round(L.height * s)]; c.getContext("2d").drawImage(L, 0, 0, c.width, c.height); return c.toDataURL("image/jpeg", 0.9); };
    const poseVon = () => { const p = cam.getWorldPosition(new T.Vector3()), d = cam.getWorldDirection(new T.Vector3()); return { kamera: p.toArray().map((q) => +q.toFixed(2)), blick: d.toArray().map((q) => +q.toFixed(3)), gier: +(+st.yaw).toFixed(3), nick: +(+st.pitch).toFixed(3), fov: cam.fov }; };
    const rahmenVon = () => { const hb = ${TEILEN.halbBreite}, ho = ${TEILEN.hoehe}, P = e.position, xs = [], ys = [];
        for (const [dx, dy, dz] of [[-hb, 0, -hb], [hb, 0, -hb], [-hb, 0, hb], [hb, 0, hb], [-hb, ho, -hb], [hb, ho, -hb], [-hb, ho, hb], [hb, ho, hb]]) { const q = new T.Vector3(P.x + dx, P.y + dy, P.z + dz).project(cam); xs.push((q.x + 1) / 2 * ${W}); ys.push((1 - q.y) / 2 * ${H}); }
        return { roh: [Math.floor(Math.min(...xs)), Math.floor(Math.min(...ys)), Math.ceil(Math.max(...xs)), Math.ceil(Math.max(...ys))], im: [Math.max(0, Math.floor(Math.min(...xs))), Math.max(0, Math.floor(Math.min(...ys))), Math.min(${W}, Math.ceil(Math.max(...xs))), Math.min(${H}, Math.ceil(Math.max(...ys)))] }; };
    try {
        if (vor.modus !== "first") r.setCameraMode("first");
        st.pitch = ${TEILEN.nick};
        if (${gier != null}) st.yaw = ${gier == null ? 0 : Number(gier)}; // der Empfänger wendet sich (--gier), die Geste setzt das Werk vor seinen Blick
        // DER ORT DES HUBS (--grund, platz1, Schlange B10c): der nächste Orts-Grund fällt EINMAL ('_ortGrundFaellt') und kommt wieder
        // ('_erdbauSetzen'); gemessen ist der Grund an jeder Splat-Mitte im Umkreis ${TEILEN.hubUmkreis} m, frei von Bauten (${TEILEN.hubFrei} m) — das Werk
        // steht dort, wo er am meisten wechselt, auf dem Grund; die freie Sicht schaut aus 9 m auf die Stelle
        const scheibe = window.__scheibe || (() => new Promise((ok) => setTimeout(ok, 0))); // der EINE Griff der Tür (≤ 40 ms), das Studio trägt ihn nicht
        const Rw = globalThis.__gelaendeCore.ERDBAU.reichweiteM, boden = (x, z) => { const u = r._ueberGrund(new T.Vector3(x, 0, z)); return Number.isFinite(u) ? -u : null; };
        if (${!!grund}) {
            // der Ort, den der Weg nannte ('grundOrtCode'), beim Namen: der Erdbau trägt nur wache Orte — nach dem Akt wacht er binnen
            // ${TEILEN.grundWachS} s (OMEN 11.12.: die Welt sprang während A, B fand „kein Orts-Grund“), sonst der nächste wache
            const genannt = ${JSON.stringify(typeof grund === "string" ? grund : null)}, tW = performance.now();
            while (genannt && !((r._weltMetaDa().erdbau || {})[genannt] || []).length && performance.now() - tW < ${TEILEN.grundWachS * 1000}) await new Promise((ok) => setTimeout(ok, 100)); // prettier-ignore
            const E = r._weltMetaDa().erdbau || {}, Pp = cam.getWorldPosition(new T.Vector3());
            const ab = (b) => Math.hypot(Math.max(b[0] - Pp.x, 0, Pp.x - b[1]), Math.max(b[2] - Pp.z, 0, Pp.z - b[3]));
            const key = (genannt && (E[genannt] || []).length ? genannt : null) || Object.keys(E).filter((k) => /^ort:/.test(k) && Array.isArray(E[k]) && E[k].length).sort((a, b) => ab(r._erdbauKasten(E[a])) - ab(r._erdbauKasten(E[b])))[0] || null;
            if (!key) wahl = { ort: null, grund: "kein Orts-Grund in der Welt" };
            else {
                const splats = E[key], nass = r._erdbauAmWasser(globalThis.__gelaendeCore.erdbauNormal(splats)), ausGesetz = !!(r._erdbauAusGesetz && r._erdbauAusGesetz.has(splats));
                // B10c: die Stellen liegen im RAND jedes Splats, nie an seiner Mitte — an der Mitte eines Haus-Grunds liest '_ueberGrund' den
                // Boden OHNE Erdbau (die eigen-Regel, speicher-laden.js), dort zeigte jede Haus-Mitte 0 cm Hub (die Linie: 84 cm an 16 Mitten)
                const ring = ${grundRingQuelle()};
                ${grundFreiQuelle()}
                // erst der Umkreis (billig), dann frei (Zellen); zwischen den schweren Gliedern gibt der Gang den Faden ab (die Scheibe der Tür)
                const mitten = splats.flatMap(ring).filter(([x, z]) => Number.isFinite(x) && Number.isFinite(z) && Math.hypot(x - Pp.x, z - Pp.z) <= ${TEILEN.hubUmkreis}).filter(frei).sort((p, q) => Math.hypot(p[0] - Pp.x, p[1] - Pp.z) - Math.hypot(q[0] - Pp.x, q[1] - Pp.z)).slice(0, ${TEILEN.hubKandidaten}); // prettier-ignore
                await scheibe();
                const h0 = mitten.map(([x, z]) => boden(x, z));
                r._ortGrundFaellt(key, nass);
                const h1 = mitten.map(([x, z]) => boden(x, z));
                await scheibe();
                r._erdbauSetzen(key, splats, nass, ausGesetz);
                await scheibe();
                let b = -1;
                mitten.forEach((m, i) => { if (h0[i] != null && h1[i] != null && (b < 0 || Math.abs(h0[i] - h1[i]) > Math.abs(h0[b] - h1[b]))) b = i; });
                wahl = { ort: key, mitten: splats.length, kandidaten: mitten.length, splats, nass, ausGesetz, stelle: b < 0 ? null : [mitten[b][0], h0[b], mitten[b][1]], hubCm: b < 0 ? null : +((h0[b] - h1[b]) * 100).toFixed(1), abstandM: b < 0 ? null : +Math.hypot(mitten[b][0] - Pp.x, mitten[b][1] - Pp.z).toFixed(1) };
                if (b < 0) wahl.grund = "keine Splat-Mitte im Umkreis " + ${TEILEN.hubUmkreis} + " m frei von Bauten (" + splats.length + " Mitten)";
            }
            if (!wahl.stelle) return { ok: false, grund: "--grund: " + wahl.grund, grundGang: { ort: null, grund: wahl.grund } };
            const [cx, cy, cz] = wahl.stelle, dx = cx - Pp.x, dz = cz - Pp.z, l = Math.hypot(dx, dz) || 1, kx = cx - (7 * dx) / l, kz = cz - (7 * dz) / l;
            r.setCameraMode("frei");
            cam.position.set(kx, Math.max(cy, boden(kx, kz) == null ? cy : boden(kx, kz)) + 7, kz);
            cam.lookAt(cx, cy + 1, cz);
            cam.updateMatrixWorld(true);
        }
        R.render = function (szene, kamera, ...x) {
            if (kamera === cam && phase === 12) nG++;
            if (kamera === cam && (phase === 8 || phase === 10)) (nPaar++, st.playerMesh && (leibSicht = st.playerMesh.visible, st.playerMesh.visible = false));
            if (kamera === cam) {
                n++;
                if (phase === 1) nOhne++;
                if (phase === 3 && imBild(e)) (phase = 4), (erstes = { bild: n, ms: +(performance.now() - tE).toFixed(1), zug: zug(e) });
                if (phase === 4) {
                    const z = zug(e);
                    zugGleich = z === zugVor && imBild(e) && !e._nahWartet ? zugGleich + 1 : 0;
                    zugVor = z;
                    if (zugGleich >= ${TEILEN.ruhig}) (phase = 6), (ganz = { bild: n, ms: +(performance.now() - tE).toFixed(1), zug: z });
                }
            }
            const v = orig.call(this, szene, kamera, ...x);
            if (kamera === cam && (phase === 8 || phase === 10) && st.playerMesh && leibSicht != null) (st.playerMesh.visible = leibSicht), (leibSicht = null);
            if (R.getRenderTarget && R.getRenderTarget()) return v;
            if (phase === 8 && nPaar >= ${TEILEN.ruhig + 2}) { paarBild = jpegVon(R.domElement); paarPose = poseVon(); paarRahmen = rahmenVon(); paarZug = zug(e); paarMit = hoch(R.domElement); phase = 9; return v; }
            if (phase === 10 && nPaar >= nAb + ${TEILEN.abstand}) { paarOhne = hoch(R.domElement); phase = 11; return v; }
            if (phase === 12 && nG >= ${TEILEN.ruhig} && imBild(eG)) { grundBild = jpegVon(R.domElement); phase = 13; return v; }
            if (phase === 0) (ohne1 = schuss(R.domElement)), (phase = 1);
            else if (phase === 1 && nOhne >= ${TEILEN.abstand}) (ohne2 = schuss(R.domElement)), (phase = 2);
            else if (phase === 6) {
                mit = schuss(R.domElement);
                jpeg = jpegVon(R.domElement);
                rahmen = rahmenVon().im;
                pose = poseVon();
                phase = 7;
            }
            return v;
        };
        const ruht = () => r._werkstatt && r._werkstatt.ruhe;
        const warte = async (bis) => { while (!bis() && n < ${TEILEN.bilderMax} && performance.now() - t0 < 20000) { if (ruht()) r._gameLoopTick(performance.now()); await new Promise((ok) => setTimeout(ok, ruht() ? 16 : 30)); } };
        await warte(() => phase >= 2);
        tE = performance.now();
        res = await r.empfangeWerk(${JSON.stringify(werkCode)}, { pos: P2 ? ["at", ...P2.ort] : wahl ? ["at", ...wahl.stelle] : ["at_player_forward", ${TEILEN.vorMeter}] }); // prettier-ignore
        msEmpfang = +(performance.now() - tE).toFixed(1);
        if (res.ok) {
            e = st.architectures.find((a) => a && a.id === res.id) || null;
            phase = 3;
            n = 0;
            await warte(() => phase >= 7);
            // DER GRUND WECHSELT UNTER DEM WERK (--grund, platz1, Schlangen B10b · B10c): der Orts-Grund am Fuß fällt (der Weg des Spiels,
            // wenn seine Kachel schläft: '_ortGrundFaellt') und kommt wieder ('_erdbauSetzen', wie das Erwachen) — der Fuß über Grund
            // vorher, gefallen, wieder (Soll: gleich ± ${TEILEN.paarLageCm} cm, Bettner & Terrano 2001), die Bauten außerhalb des Kastens
            // stehen still, danach das Bild auf dem Grund; dieselbe Probe ohne den Weg '_grundWechselt' (die Mutante) zeigt den Hub
            if (wahl && e) {
                const { ort: key, splats, nass, ausGesetz } = wahl, K = r._erdbauKasten(splats);
                const werkJetzt = () => st.architectures.find((a) => a && a.id === res.id) || null;
                const fuss = () => { const w = werkJetzt(), u = w ? r._ueberGrund(w.position) : NaN; return Number.isFinite(u) ? [+u.toFixed(3), +(w.position.y - u).toFixed(3)] : [null, null]; };
                const cm = (a, b) => (a == null || b == null ? null : +((b - a) * 100).toFixed(1));
                const draussen = st.architectures.filter((a) => a && a.position && a.id !== res.id && (a.position.x < K[0] - Rw || a.position.x > K[1] + Rw || a.position.z < K[2] - Rw || a.position.z > K[3] + Rw)).map((a) => [a, a.position.x, a.position.y, a.position.z]);
                await scheibe();
                const f0 = fuss(); r._ortGrundFaellt(key, nass);
                const f1 = fuss();
                await scheibe();
                r._erdbauSetzen(key, splats, nass, ausGesetz);
                const f2 = fuss(); e = werkJetzt() || e;
                await scheibe();
                const da = new Set(st.architectures), bewegt = draussen.filter(([a, x, y, z]) => !da.has(a) || Math.hypot(a.position.x - x, a.position.y - y, a.position.z - z) > 0.005).length;
                grundGang = { ort: key, wahl: { mitten: wahl.mitten, kandidaten: wahl.kandidaten, hubCm: wahl.hubCm, abstandM: wahl.abstandM }, u: [f0[0], f1[0], f2[0]], grund: [f0[1], f1[1], f2[1]], hubCm: cm(f1[1], f0[1]), gefallenCm: cm(f0[0], f1[0]), wiederCm: cm(f0[0], f2[0]), zurueck: r._weltMetaDa().erdbau[key] === splats, aussen: { n: draussen.length, bewegt } };
                // das Bild nach der Wiederkehr: dieselbe Pose wie das erste, 'ruhig' Kamera-Pässe, sobald das Werk wieder gezeichnet ist
                eG = e; nG = 0; phase = 12;
                const tG = performance.now();
                while (phase < 13 && performance.now() - tG < 8000) { eG = werkJetzt(); if (ruht()) r._gameLoopTick(performance.now()); await new Promise((ok) => setTimeout(ok, ruht() ? 16 : 30)); }
                phase = 7;
                // DIE MUTANTE: der Weg der Folge fehlt (nur der Wechsel selbst) — der Fuß muss dann um den Hub schweben, sonst misst der Gang nichts
                const eigen = Object.prototype.hasOwnProperty.call(r, "_grundWechselt"), alt = r._grundWechselt;
                let m0 = [null], m1 = [null], m2 = [null];
                await scheibe();
                r._grundWechselt = (k, s, w) => (w(), 0);
                // je Wechsel ≈ 1 s an der OMEN: Fall und Wiederkehr in EINER Aufgabe hielten den Faden 2,1 s — die Scheibe trennt sie
                try { m0 = fuss(); r._ortGrundFaellt(key, nass); m1 = fuss(); await scheibe(0); r._erdbauSetzen(key, splats, nass, ausGesetz); m2 = fuss(); } finally { if (eigen) r._grundWechselt = alt; else delete r._grundWechselt; } // prettier-ignore
                grundGang.mutante = { u: [m0[0], m1[0], m2[0]], gefallenCm: cm(m0[0], m1[0]), wiederCm: cm(m0[0], m2[0]), zurueck: r._weltMetaDa().erdbau[key] === splats };
                e = werkJetzt() || e;
            }
            // DAS PAAR: das Auge tritt in die Lage der anderen Seite relativ zum Fuß dieses Werks (die freie Sicht hält es dort)
            // steht es hier nach 'bilderMax' Bildern nicht GANZ (die nahe Stufe wartet auf die Foundry einer vollen Welt), nimmt das Paar
            // die gezeichnete Stufe — das Urteil vergleicht sie mit der, die B ganz zeigte ('paarZug')
            if (P2 && e && phase >= 4 && imBild(e)) {
                r.setCameraMode("frei");
                const F = e.position, dd = P2.drehung == null || !Number.isFinite(e.rotationY) ? 0 : e.rotationY - P2.drehung, c = Math.cos(dd), s = Math.sin(dd);
                const um = ([x, y, z]) => [x * c + z * s, y, -x * s + z * c], [vx, vy, vz] = um(P2.versatz), [bx, by, bz] = um(P2.blick);
                cam.position.set(F.x + vx, F.y + vy, F.z + vz);
                cam.lookAt(F.x + vx + bx, F.y + vy + by, F.z + vz + bz);
                cam.updateMatrixWorld(true);
                phase = 8;
                const tP = performance.now();
                while (phase < 9 && performance.now() - tP < 8000) { if (ruht()) r._gameLoopTick(performance.now()); await new Promise((ok) => setTimeout(ok, ruht() ? 16 : 30)); }
                if (phase === 8) phase = 7;
                // DER PIXEL-TEST: das Werk fort (der Abriss des Spiels, am selben Auge), 'abstand' Pässe später das Bild ohne
                if (phase === 9 && P2.bild) {
                    weg = r.dslRun(["remove_architecture", res.id], { source: "human" });
                    nAb = nPaar; phase = 10;
                    const tO = performance.now();
                    while (phase < 11 && performance.now() - tO < 8000) { if (ruht()) r._gameLoopTick(performance.now()); await new Promise((ok) => setTimeout(ok, ruht() ? 16 : 30)); }
                    if (!(paarMit && paarOhne)) pixelTest = { maske: 0, grund: "kein Bild ohne Werk nach " + (nPaar - nAb) + " Pässen in " + Math.round(performance.now() - tO) + " ms" };
                    else {
                        const img = new Image(); img.src = P2.bild; await img.decode();
                        const gB = hoch(img), wA = paarMit.canvas.width, wB = gB.canvas.width, ra = paarRahmen.im, sx = wA / ${W};
                        const x0 = Math.max(0, Math.floor(ra[0] * sx)), x1 = Math.min(wA, Math.ceil(ra[2] * sx)), y0 = Math.max(0, ra[1]), y1 = Math.min(${H}, ra[3]);
                        const a = paarMit.getImageData(0, 0, wA, ${H}).data, o = paarOhne.getImageData(0, 0, wA, ${H}).data, b = gB.getImageData(0, 0, wB, ${H}).data;
                        let maske = 0, gleich = 0, draussen = 0;
                        for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
                            const i = (y * wA + x) * 4;
                            if (Math.max(Math.abs(a[i] - o[i]), Math.abs(a[i + 1] - o[i + 1]), Math.abs(a[i + 2] - o[i + 2])) <= ${TEILEN.pixelDelta}) continue;
                            maske++;
                            const xb = x - wA / 2 + wB / 2 | 0;
                            if (xb < 0 || xb >= wB) { draussen++; continue; }
                            const j = (y * wB + xb) * 4;
                            if (Math.max(Math.abs(a[i] - b[j]), Math.abs(a[i + 1] - b[j + 1]), Math.abs(a[i + 2] - b[j + 2])) <= ${2 * TEILEN.pixelDelta}) gleich++;
                        }
                        // B zählte seine Werk-Pixel in ${W}×${H} (gestaucht): in seiner Leinwand bei derselben Brennweite sind es pixel · wB / ${W}
                        const pixelB = P2.pixel == null ? null : Math.round((P2.pixel * wB) / ${W});
                        pixelTest = { maske, gleich, draussen, anteil: maske ? +(gleich / maske).toFixed(3) : null, pixelB, groesse: maske && pixelB ? +(Math.min(maske, pixelB) / Math.max(maske, pixelB)).toFixed(3) : null, breite: [wA, wB] };
                    }
                }
                r.setCameraMode("first");
            }
        }
    } finally {
        if (st.playerMesh && leibSicht != null) st.playerMesh.visible = leibSicht;
        R.render = orig;
        [st.yaw, st.pitch] = [vor.gier, vor.nick];
        if (st.cameraMode !== vor.modus) r.setCameraMode(vor.modus);
    }
    if (!res || !res.ok) return { ok: false, grund: res ? res.grund : "kein Bild ohne Werk vor dem Empfang", msEmpfang };
    const bpB = st.blueprints[res.name] || {};
    const empfangen = { teile: JSON.parse(JSON.stringify(bpB.parts || [])), gestalt: bpB.studioGestalt || null, vorlage: typeof r._foundryPresetForEntry === "function" ? r._foundryPresetForEntry({ type: res.name }) : null };
    const ort = e && e.position ? [e.position.x, e.position.y, e.position.z].map((v) => +v.toFixed(2)) : null;
    // gezählt im Rahmen des Werks: MIT ↔ OHNE (das Werk) gegen OHNE ↔ OHNE (das Rauschen der lebenden Welt an derselben Stelle)
    const zaehle = (x, y) => { if (!x || !y || !rahmen || rahmen[2] <= rahmen[0] || rahmen[3] <= rahmen[1]) return null; const [x0, y0, x1, y1] = rahmen, a = x.getImageData(x0, y0, x1 - x0, y1 - y0).data, b = y.getImageData(x0, y0, x1 - x0, y1 - y0).data; let k = 0; for (let i = 0; i < a.length; i += 4) if (Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2])) > ${TEILEN.pixelDelta}) k++; return k; };
    const pixel = zaehle(ohne2, mit), rausch = zaehle(ohne1, ohne2);
    // die Probe hinterlässt nichts: das Werk fort (der Abriss des Spiels), der Bauplan, den der Empfang neu anlegte, fort
    weg = weg || r.dslRun(["remove_architecture", res.id], { source: "human" });
    if (!vorBp.has(res.name) && st.blueprints[res.name] && !st.blueprints[res.name].builtIn) r.deleteBlueprint(res.name);
    const spur = { baupl: Object.keys(st.blueprints).filter((k) => !vorBp.has(k)).length, werke: st.architectures.filter((a) => a && a.id === res.id).length };
    const drehung = e && Number.isFinite(e.rotationY) ? +(+e.rotationY).toFixed(4) : null;
    // der Fuß ist Geschichte (Höhe über dem Grund, '_ueberGrund'), die Welt ist ihre Saat: zwei Türen vergleichen ihn nur in derselben Welt
    const u = e && e.position && typeof r._ueberGrund === "function" ? r._ueberGrund(e.position) : null;
    const saat = typeof r._weltMetaDa === "function" ? String(r._weltMetaDa().seed || "") || null : null;
    return { ok: true, id: res.id, name: res.name, drehung, u: Number.isFinite(u) ? u : null, grund: Number.isFinite(u) && ort ? +(ort[1] - u).toFixed(2) : null, saat, grundGang, grundBild, paarBild, paarPose, paarRahmen, paarZug, pixelTest, abdruck: res.abdruck, gesehen: res.gesehen, empfangen, msEmpfang, erstes, ganz, rahmen, bilder: n, pixel, rausch, anteil: pixel == null || !rahmen ? null : +(pixel / Math.max(1, (rahmen[2] - rahmen[0]) * (rahmen[3] - rahmen[1]))).toFixed(4), ort, pose, bild: jpeg, spur, abgerissen: !!(weg && weg.log && weg.log.some((x) => x.event === "removed_architecture")), zurueck: st.cameraMode === vor.modus && st.yaw === vor.gier && st.pitch === vor.nick, dauer: +(performance.now() - t0).toFixed(1) };`;
}

// (rein) DIE ABWEICHUNG DER TEILE eines eigenen Bauplans: je Teil und Feld, was A trug (`teileRoh`) und B speichert, dazu die Gestalt
// (`studioGestalt`, die Render-Schicht des Studios) → [„<teil>.<feld>: A → B“]
function teileAbweichung(a, b) {
    const anders = [];
    const z = (v) => (v === undefined ? "—" : JSON.stringify(v).slice(0, 40));
    const ta = (a && a.teileRoh) || [], tb = (b && b.empfangen && b.empfangen.teile) || [];
    for (let i = 0; i < Math.max(ta.length, tb.length); i++)
        for (const k of new Set([...Object.keys(ta[i] || {}), ...Object.keys(tb[i] || {})]))
            if (JSON.stringify((ta[i] || {})[k]) !== JSON.stringify((tb[i] || {})[k])) anders.push(`${i}.${k}: ${z((ta[i] || {})[k])} → ${z((tb[i] || {})[k])}`);
    const ga = (a && a.gestalt) || null, gb = (b && b.empfangen && b.empfangen.gestalt) || null;
    if (ga !== gb) anders.push(`gestalt: ${z(ga)} → ${z(gb)}`);
    return anders;
}

// (rein) DAS URTEIL des Teilens je Seite: Abdruck gesendet = gesetzt, das Werk im ersten Bild (Pixel > 0), Teilen → Bild ≤ Soll, keine Spur
// → { rot: [Gründe], zeilen } — `msTeilen` ist die Zeit von der Geste bei A bis zum ersten Bild mit Werk bei B (Wanduhr des Rufers, der
// Rückweg der Antwort von B mitgezählt: die Zahl ist eine obere Schranke)
function teilenUrteil({ a, b, msTeilen }) {
    const rot = [];
    if (!a || !a.ok) rot.push(`A teilt nicht: ${(a && a.grund) || "kein Ergebnis"}`);
    if (!b || !b.ok) rot.push(`B empfängt nicht: ${(b && b.grund) || "kein Ergebnis"}`);
    if (a && a.ok && b && b.ok) {
        const ab = teileAbweichung(a, b);
        if (ab.length) rot.push(`Teile A ≠ B: ${ab.length} (${ab.slice(0, 3).join(" · ")})`);
        if (b.abdruck !== a.abdruck || b.gesehen !== a.abdruck) rot.push(`out of sync: Abdruck A ${a.abdruck} → B ${b.abdruck}`);
        if (b.erstes && !b.ganz) rot.push(`das Werk kam ins Bild ${b.erstes.bild}, stand aber nie ganz (${b.erstes.zug})`);
        if (!b.erstes) rot.push(`das Werk kam in ${b.bilder} Bildern nicht ins Bild`);
        else if (!(b.pixel > (b.rausch || 0))) rot.push(`das Werk steht im Bild ${b.erstes.bild}, aber nur ${b.pixel} Pixel tragen es (Rauschen ${b.rausch})`);
        if (!(msTeilen <= TEILEN.sollMs)) rot.push(`Teilen → Bild ${Math.round(msTeilen)} ms > ${TEILEN.sollMs} ms`);
        if (b.spur && (b.spur.baupl || b.spur.werke)) rot.push(`die Probe hinterließ ${b.spur.baupl} Baupläne und ${b.spur.werke} Werke`);
    }
    return { rot, gruen: !rot.length };
}

// (rein) DAS PAAR AUS B: die Lage des Auges von B relativ zum Fuß seines Werks (Ich-Blick im ersten ganzen Bild) → { versatz, blick,
// drehung } für `teilenCodeB(…, paar)` an A, oder null (B nennt keine Pose oder keinen Ort)
function paarVon(b) {
    const k = b && b.pose && b.pose.kamera, d = b && b.pose && b.pose.blick, o = b && b.ort;
    if (![k, d, o].every((v) => Array.isArray(v) && v.length === 3 && v.every(Number.isFinite))) return null;
    return { versatz: k.map((v, i) => +(v - o[i]).toFixed(3)), blick: d.slice(), drehung: Number.isFinite(b.drehung) ? b.drehung : null, bild: typeof b.bild === "string" ? b.bild : null, pixel: Number.isFinite(b.pixel) ? b.pixel : null, ort: o.slice(), u: Number.isFinite(b.u) ? b.u : null, grund: Number.isFinite(b.grund) ? b.grund : null, saat: typeof b.saat === "string" ? b.saat : null }; // prettier-ignore
}
// (rein) DAS URTEIL DES PAARS: das Auge von A steht zum Werk wie das von B (Δ Lage ≤ `paarLageCm`, Δ Blick ≤ `paarBlickGrad` — die
// Rundung der Antwort auf cm und 1/1000), und das Werk steht an beiden Seiten GANZ im Bild (sein Kasten im Rahmen, nie am Rand
// geschnitten — die Bedingung „frei zu sehen“) → { rot, gruen, lageCm, blickGrad }
function paarUrteil({ b, a, paar }) {
    const rot = [];
    const [W, H] = TEILEN.vergleich;
    let lageCm = null, blickGrad = null, ortCm = null, fussCm = null, uCm = null, grundCm = null, welt = null;
    if (!a || !a.ok) rot.push(`A empfängt nicht: ${(a && a.grund) || "kein Ergebnis"}`);
    else if (!a.paarBild || !a.paarPose || !Array.isArray(a.ort)) rot.push("A nahm kein Bild des Paars");
    else {
        // DER NERV DES ORTS (Hordley 2006: ≤ 2° Fehler der Licht-Richtung — derselbe Ort zur selben Stunde gibt dasselbe Licht): die Kopie
        // bei A steht am Welt-Ort des Werks von B; jeder waagrechte Abstand über `paarLageCm` ist anderes Licht, kein Werk-Fehler. Die
        // Höhe stellt der Fuß des Werks auf den Boden der Welt (`_werkFuss`) — ihr Unterschied ist der Boden, nie das Licht: er steht daneben
        if (paar && Array.isArray(paar.ort)) {
            ortCm = +(100 * Math.hypot(a.ort[0] - paar.ort[0], a.ort[2] - paar.ort[2])).toFixed(1);
            fussCm = +(100 * Math.abs(a.ort[1] - paar.ort[1])).toFixed(1);
            if (!(ortCm <= TEILEN.paarLageCm)) rot.push(`die Kopie bei A steht ${ortCm} cm vom Werk-Ort von B (Soll ≤ ${TEILEN.paarLageCm}) — anderes Licht`);
            // DIE WELT DES PAARS (Bettner & Terrano 2001, Lockstep: gleiche Eingaben auf GLEICHEM Stand geben gleichen Zustand): der Fuß
            // ist Geschichte, u = Höhe über dem Grund; er reist gleich, wenn u_A = u_B (≤ paarLageCm). Das absolute y vergleicht nur, wer
            // dieselbe Welt trägt — gleiche Saat UND am Ort derselbe Grund (≤ paarGrundCm); sonst misst fussCm den Unterschied der Welten
            if (Number.isFinite(a.u) && Number.isFinite(paar.u)) uCm = +(100 * Math.abs(a.u - paar.u)).toFixed(1);
            if (Number.isFinite(a.grund) && Number.isFinite(paar.grund)) grundCm = +(100 * Math.abs(a.grund - paar.grund)).toFixed(1);
            welt = a.saat && paar.saat ? (a.saat === paar.saat && grundCm != null && grundCm <= TEILEN.paarGrundCm ? "eine" : "zwei") : null;
            if (uCm != null && !(uCm <= TEILEN.paarLageCm)) rot.push(`der Fuß über dem Grund weicht ab: A ${a.u} m, B ${paar.u} m (Δ ${uCm} cm, Soll ≤ ${TEILEN.paarLageCm})`);
            if (welt === "zwei") rot.push(`A und B tragen zwei Welten (Saat ${a.saat} ↔ ${paar.saat}, Grund am Ort Δ ${grundCm} cm, Soll ≤ ${TEILEN.paarGrundCm}) — das Paar vergleicht Fuß und Licht nur in einer`);
        }
        const dd = paar.drehung == null || !Number.isFinite(a.drehung) ? 0 : a.drehung - paar.drehung, c = Math.cos(dd), s = Math.sin(dd);
        const um = ([x, y, z]) => [x * c + z * s, y, -x * s + z * c];
        const soll = um(paar.versatz), ist = a.paarPose.kamera.map((v, i) => v - a.ort[i]);
        lageCm = +(100 * Math.hypot(...ist.map((v, i) => v - soll[i]))).toFixed(1);
        const bs = um(paar.blick), bi = a.paarPose.blick, n = Math.hypot(...bs) * Math.hypot(...bi) || 1;
        blickGrad = +((Math.acos(Math.max(-1, Math.min(1, bs.reduce((q, v, i) => q + v * bi[i], 0) / n))) * 180) / Math.PI).toFixed(2);
        if (!(lageCm <= TEILEN.paarLageCm)) rot.push(`das Auge von A steht ${lageCm} cm anders zum Werk als das von B (Soll ≤ ${TEILEN.paarLageCm})`);
        if (!(blickGrad <= TEILEN.paarBlickGrad)) rot.push(`der Blick von A weicht ${blickGrad}° von B ab (Soll ≤ ${TEILEN.paarBlickGrad})`);
        const stufe = (z) => String(z || "").split("|").slice(0, 5).join("|");
        if (b && b.ganz && stufe(a.paarZug) !== stufe(b.ganz.zug)) rot.push(`A zeichnet eine andere Stufe als B (${a.paarZug} ↔ ${b.ganz.zug})`);
        const ra = a.paarRahmen && a.paarRahmen.roh;
        if (!ra || ra[0] < 0 || ra[1] < 0 || ra[2] > W || ra[3] > H) rot.push(`das Werk steht bei A nicht ganz im Bild (Rahmen ${ra ? ra.join(",") : "—"})`);
        // DER PIXEL-TEST (Lin et al. 2014: 0,75 heißt streng gleich): die Pixel des Werks bei A tragen bei B dieselbe Farbe, die Maske
        // ist so groß wie B's Werk — ein fehlendes Dach an einer Seite fällt hier, nicht erst im Auge
        const pt = a.pixelTest;
        if (paar && paar.bild) {
            if (!pt || !pt.maske) rot.push(`A nahm keinen Pixel-Test (${(pt && pt.grund) || "keine Maske des Werks am Auge des Paars"})`);
            else {
                if (!(pt.anteil >= TEILEN.paarGleich)) rot.push(`die Werk-Pixel von A tragen bei B nur zu ${pt.anteil} dieselbe Farbe (Soll ≥ ${TEILEN.paarGleich})`);
                if (pt.groesse != null && !(pt.groesse >= TEILEN.paarGleich)) rot.push(`das Werk ist bei A ${pt.maske} Pixel groß, bei B ${pt.pixelB} (Verhältnis ${pt.groesse}, Soll ≥ ${TEILEN.paarGleich})`);
            }
        }
    }
    const rb = b && b.rahmen;
    if (!rb || rb[0] <= 0 || rb[1] <= 0 || rb[2] >= W || rb[3] >= H) rot.push(`das Werk steht bei B nicht ganz im Bild (Rahmen ${rb ? rb.join(",") : "—"} von ${W}×${H})`);
    return { rot, gruen: !rot.length, lageCm, blickGrad, ortCm, fussCm, uCm, grundCm, welt };
}

// (rein) DAS URTEIL DES GRUND-GANGS (`--grund`, B10b): der Fall steht nur, wenn der Orts-Grund am Fuß wirklich wechselte (Hub über dem
// Band), dann hält der Fuß über Grund gefallen UND wieder ± `paarLageCm` (Bettner & Terrano 2001: gleiche Eingaben, gleiche Welt), und
// der Grund steht danach wie vorher. → { gruen, rot: [], satz }
function grundUrteil(g) {
    const tol = TEILEN.paarLageCm, rot = [];
    if (!g || !g.ort) return { gruen: false, rot: ["kein Fall"], satz: `kein Fall gestellt — ${(g && g.grund) || "B trug keinen Grund-Gang"}` };
    if (g.hubCm == null || Math.abs(g.hubCm) <= tol) rot.push(`der Grund wechselte am Fuß nur ${g.hubCm} cm (≤ ${tol}): kein Fall`);
    if (g.gefallenCm == null || Math.abs(g.gefallenCm) > tol) rot.push(`Fuß gefallen ${g.gefallenCm} cm > ${tol}`);
    if (g.wiederCm == null || Math.abs(g.wiederCm) > tol) rot.push(`Fuß wieder ${g.wiederCm} cm > ${tol}`);
    if (!g.zurueck) rot.push("der Orts-Grund steht danach nicht wie vorher");
    // B10c: der Ort des Hubs (Soll ≥ hubSollCm), die Bauten außerhalb des Kastens gezählt und still, die Mutante ohne den Weg schwebt
    const hub = TEILEN.hubSollCm, a = g.aussen, m = g.mutante;
    if (g.hubCm != null && Math.abs(g.hubCm) < hub) rot.push(`Hub am Fuß ${g.hubCm} cm < ${hub}`);
    if (!a || a.n < TEILEN.aussenN) rot.push(`außerhalb des Kastens ${a ? a.n : "nicht"} gezählt (Soll ≥ ${TEILEN.aussenN})`);
    else if (a.bewegt > 0) rot.push(`außerhalb des Kastens ${a.bewegt} von ${a.n} bewegt`);
    if (!m || m.gefallenCm == null || Math.abs(m.gefallenCm) <= tol) rot.push(`die Mutante ohne _grundWechselt fiel nur ${m ? m.gefallenCm : "nicht"} cm: der Gang misst den Weg nicht`); // prettier-ignore
    const satz = `${g.ort} · Hub des Grunds ${g.hubCm} cm (Wahl ${g.wahl ? `${g.wahl.kandidaten} von ${g.wahl.mitten} Mitten, ${g.wahl.abstandM} m` : "-"}) · Fuß über Grund ${g.u.join(" → ")} m (gefallen ${g.gefallenCm} cm, wieder ${g.wiederCm} cm; Soll ≤ ${tol}) · außerhalb ${a ? `${a.n} gezählt, ${a.bewegt} bewegt` : "-"} · Mutante gefallen ${m ? m.gefallenCm : "-"} cm, wieder ${m ? m.wiederCm : "-"} cm · ${rot.length ? `ROT: ${rot.join(" · ")}` : "GRÜN"}`; // prettier-ignore
    return { gruen: !rot.length, rot, satz };
}

function teilenSelbsttest() {
    const f = [];
    // DAS PAAR: B's Auge 6 m vor dem Werk, A trifft es auf den cm; ein verschobenes Auge, ein geschnittener Rahmen und ein gedrehtes Werk
    const bP = { ok: true, pose: { kamera: [10, 3.7, 4], blick: [0, -0.12, 0.993] }, ort: [10, 2, 10], drehung: 0, rahmen: [120, 40, 200, 150] };
    const pP = paarVon(bP);
    const aP = { ok: true, ort: [10, 2, 10], drehung: 0, paarBild: "x", paarPose: { kamera: [10, 3.7, 4], blick: [0, -0.12, 0.993] }, paarRahmen: { roh: [120, 40, 200, 150] } };
    if (!pP || !paarUrteil({ b: bP, a: aP, paar: pP }).gruen) f.push(`ein Paar gleicher Lage ist nicht grün: ${JSON.stringify(paarUrteil({ b: bP, a: aP, paar: pP }))}`);
    if (paarUrteil({ b: bP, a: { ...aP, paarPose: { ...aP.paarPose, kamera: [10, 3.7, 4.2] } }, paar: pP }).gruen) f.push("ein Auge 20 cm daneben blieb grün");
    // der Nerv des Orts: die Kopie 1 300 m neben dem Werk von B (10.12. an der OMEN: anteil 0,14 bei gleicher Form) feuert, 2 cm schweigt
    const weit = paarUrteil({ b: bP, a: { ...aP, ort: [-1164, 2, -616], paarPose: { ...aP.paarPose, kamera: [-1164, 3.7, -622] } }, paar: pP }); // prettier-ignore
    if (weit.gruen || !weit.rot.some((r) => r.includes("anderes Licht"))) f.push(`eine Kopie 1 300 m vom Werk-Ort von B blieb ohne Nerv: ${JSON.stringify(weit)}`);
    const nah = paarUrteil({ b: bP, a: { ...aP, ort: [10.02, 2, 10], paarPose: { ...aP.paarPose, kamera: [10.02, 3.7, 4] } }, paar: pP }); // prettier-ignore
    if (!nah.gruen) f.push(`eine Kopie 2 cm neben dem Werk-Ort von B ist nicht grün: ${JSON.stringify(nah)}`);
    // die Welt des Paars: eine Saat, derselbe Grund, derselbe Fuß → grün; der Fuß 36 cm höher über DEMSELBEN Grund (FUND 10.12.) feuert;
    // eine andere Saat mit 22 m anderem Grund (11.12.: :4496 ↔ OMEN) feuert „zwei Welten“, auch wenn u gleich ist
    const pW = paarVon({ ...bP, u: 0.5, grund: 1.5, saat: "s1" }), aW = { ...aP, u: 0.5, grund: 1.5, saat: "s1" };
    const eine = paarUrteil({ b: bP, a: aW, paar: pW });
    if (!eine.gruen || eine.welt !== "eine" || eine.uCm !== 0) f.push(`ein Paar einer Welt mit gleichem Fuß ist nicht grün: ${JSON.stringify(eine)}`);
    const hoch = paarUrteil({ b: bP, a: { ...aW, u: 0.86 }, paar: pW });
    if (hoch.gruen || hoch.uCm !== 36 || !hoch.rot.some((r) => r.includes("über dem Grund"))) f.push(`ein Fuß 36 cm höher über demselben Grund blieb grün: ${JSON.stringify(hoch)}`);
    const zwei = paarUrteil({ b: bP, a: { ...aW, grund: 23.78, saat: "s2" }, paar: pW });
    if (zwei.gruen || zwei.welt !== "zwei" || zwei.grundCm !== 2228) f.push(`zwei Welten blieben ohne Nerv: ${JSON.stringify(zwei)}`);
    const fuss = paarUrteil({ b: bP, a: { ...aP, ort: [10, 2.36, 10], paarPose: { ...aP.paarPose, kamera: [10, 4.06, 4] } }, paar: pP }); // prettier-ignore
    if (!fuss.gruen || fuss.fussCm !== 36) f.push(`ein Fuß 36 cm über dem von B ist Boden, kein Licht — grün mit fussCm 36: ${JSON.stringify(fuss)}`);
    if (paarUrteil({ b: { ...bP, rahmen: [271, 49, 320, 105] }, a: aP, paar: pP }).gruen) f.push("ein Werk am Rand des Bilds von B (der erste Versuch an der OMEN) blieb grün");
    const aD = { ...aP, drehung: Math.PI / 2, paarPose: { kamera: [4, 3.7, 10], blick: [0.993, -0.12, 0] } };
    if (!paarUrteil({ b: bP, a: aD, paar: pP }).gruen) f.push(`ein um 90° gedrehtes Werk mit gedrehtem Auge ist nicht grün: ${JSON.stringify(paarUrteil({ b: bP, a: aD, paar: pP }))}`);
    if (paarVon({ ok: true, pose: null, ort: [0, 0, 0] }) !== null) f.push("ein B ohne Pose gab ein Paar");
    const bG = { ...bP, ganz: { zug: "0|3|1|1|0|0" } };
    if (paarUrteil({ b: bG, a: { ...aP, paarZug: "0|3|1|1|1|0" }, paar: pP }).gruen) f.push("ein Werk, dessen nahe Stufe bei A noch wartet (9.12. an :4496: das Dach fehlt), blieb grün gegen das ganze Werk bei B");
    if (!paarUrteil({ b: bG, a: { ...aP, paarZug: "0|3|1|1|0|0" }, paar: pP }).gruen) f.push("dieselbe ganze Stufe ist nicht grün");
    if (paarUrteil({ b: bG, a: { ...aP, paarZug: "0|3|2|2|0|0" }, paar: pP }).gruen) f.push("eine andere Stufe bei A blieb grün");
    const pB = { ...pP, bild: "data:image/jpeg;base64,x", pixel: 400 };
    if (!paarUrteil({ b: bP, a: { ...aP, pixelTest: { maske: 700, gleich: 630, anteil: 0.9, pixelB: 760, groesse: 0.92 } }, paar: pB }).gruen) f.push("ein gleiches Werk im Pixel-Test ist nicht grün"); // prettier-ignore
    if (paarUrteil({ b: bP, a: { ...aP, pixelTest: { maske: 700, gleich: 280, anteil: 0.4, pixelB: 760, groesse: 0.92 } }, paar: pB }).gruen) f.push("ein Werk mit anderer Farbe bei B (das violette Dach fehlt bei A) blieb grün"); // prettier-ignore
    if (paarUrteil({ b: bP, a: { ...aP, pixelTest: { maske: 450, gleich: 430, anteil: 0.96, pixelB: 760, groesse: 0.59 } }, paar: pB }).gruen) f.push("ein Werk ohne Dach bei A (Maske 450 gegen 760) blieb grün"); // prettier-ignore
    if (paarUrteil({ b: bP, a: aP, paar: pB }).gruen) f.push("ein Paar mit Bild von B ohne Pixel-Test bei A blieb grün");
    try {
        teilenCodeB("anazh-werk:abc", null, { versatz: [0, 0], blick: [0, 0, 1] });
        f.push("ein Paar ohne Versatz wurde Code");
    } catch {
        /* recht so */
    }
    const a = { ok: true, abdruck: 7 };
    const b = { ok: true, abdruck: 7, gesehen: 7, erstes: { bild: 1, ms: 40 }, ganz: { bild: 11, ms: 400 }, pixel: 900, spur: { baupl: 0, werke: 0 } };
    if (!teilenUrteil({ a, b, msTeilen: 1200 }).gruen) f.push("ein gleiches Werk im Bild binnen 1,2 s ist nicht grün");
    if (teilenUrteil({ a, b: { ...b, abdruck: 8 }, msTeilen: 1200 }).gruen) f.push("out of sync blieb grün");
    if (teilenUrteil({ a, b: { ...b, pixel: 0 }, msTeilen: 1200 }).gruen) f.push("ein Werk ohne Pixel blieb grün");
    if (teilenUrteil({ a, b: { ...b, erstes: null }, msTeilen: 1200 }).gruen) f.push("ein Werk nie im Bild blieb grün");
    if (teilenUrteil({ a, b, msTeilen: 5001 }).gruen) f.push("5,001 s blieb grün");
    if (teilenUrteil({ a, b: { ...b, spur: { baupl: 1, werke: 0 } }, msTeilen: 1 }).gruen) f.push("eine Spur blieb grün");
    const roh = [{ shape: "box", opChain: [{ tool: "hände" }] }];
    if (teileAbweichung({ teileRoh: roh, gestalt: "x" }, { empfangen: { teile: roh, gestalt: "x" } }).length) f.push("gleiche Teile weichen ab");
    if (teileAbweichung({ teileRoh: roh, gestalt: null }, { empfangen: { teile: [{ shape: "box", opChain: [{ tool: "hnde" }] }], gestalt: null } }).length !== 1) f.push("ein Werkzeug-Name, der die Reise nicht überlebt, weicht nicht ab");
    if (teileAbweichung({ teileRoh: roh, gestalt: "marktstand" }, { empfangen: { teile: roh, gestalt: null } }).length !== 1) f.push("eine verlorene Gestalt weicht nicht ab");
    if (teilenUrteil({ a: { ...a, teileRoh: roh, gestalt: "x" }, b: { ...b, empfangen: { teile: roh, gestalt: null } }, msTeilen: 1 }).gruen) f.push("eine verlorene Gestalt blieb grün");
    let wurf = null;
    try {
        teilenCodeB("alert(1)");
    } catch (e) {
        wurf = e.message;
    }
    if (!wurf) f.push("werk-empfang nahm eine Fracht, die kein Werk-Code ist");
    const c = teilenCodeB('anazh-werk:x"});alert(1);({"');
    if (!c.includes(JSON.stringify('anazh-werk:x"});alert(1);({"'))) f.push("der Werk-Code steht nicht als JSON-Text im Code von B");
    // DER GRUND-GANG: der Fuß ohne Folgen (2,57 m Hub, die Linie vor B10b) ist rot, gefolgt grün, ohne Hub kein Fall
    const gg = { ort: "ort:1:0,0", u: [0.5, 0.5, 0.5], hubCm: 257, gefallenCm: 0.4, wiederCm: 0.6, zurueck: true, aussen: { n: 400, bewegt: 0 }, mutante: { gefallenCm: 257, wiederCm: 0 } }; // prettier-ignore
    if (!grundUrteil(gg).gruen) f.push("der gefolgte Fuß ist im Grund-Gang rot");
    if (grundUrteil({ ...gg, wiederCm: 257 }).gruen) f.push("der Fuß, der um den Hub schwebt, ist im Grund-Gang grün");
    if (grundUrteil({ ...gg, hubCm: 1 }).gruen) f.push("ein Grund ohne Hub stellt den Fall");
    if (grundUrteil({ ...gg, hubCm: 40 }).gruen) f.push("ein Hub unter dem Soll ist grün");
    if (grundUrteil({ ...gg, aussen: { n: 400, bewegt: 1 } }).gruen) f.push("ein Bau außerhalb des Kastens bewegt und grün");
    if (grundUrteil({ ...gg, aussen: { n: 12, bewegt: 0 } }).gruen) f.push("zu wenige Bauten außerhalb gezählt und grün");
    if (grundUrteil({ ...gg, mutante: { gefallenCm: 0, wiederCm: 0 } }).gruen) f.push("die Mutante ohne den Weg schwebt nicht und grün");
    const codeG = teilenCodeB("anazh-werk:abc", null, null, true);
    if (!codeG.includes("if (true) {") || !codeG.includes('["at", ...wahl.stelle]')) f.push("--grund erreicht den Code von B nicht");
    if (teilenCodeB("anazh-werk:abc").includes("if (true) {")) f.push("ohne --grund wählt B den Ort des Hubs");
    if (!teilenCodeB("anazh-werk:abc", null, null, "ort:7:1,2").includes('const genannt = "ort:7:1,2"')) f.push("der Weg nennt B den Orts-Grund nicht beim Namen"); // prettier-ignore
    // DER WEG ZUM GRUND an einer Welt aus Papier: der Spieler 1 000 m vom Orts-Grund, ein Bau auf der Mitte des Kastens — die Stelle
    // liegt im Rand eines Splats, frei vom Bau, ihr Umkreis zählt Stellen; ohne Orts-Grund und ganz verbaut nennt der Lese-Ruf den Grund
    const welt = (erdbau, bauten) => ({ state: { camera: { matrixWorld: { elements: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 1000, 70, 0, 1] } }, architectures: bauten }, _weltMetaDa: () => ({ erdbau }), _erdbauKasten: (s) => [Math.min(...s.map((p) => p.cx - p.ex)), Math.max(...s.map((p) => p.cx + p.ex)), Math.min(...s.map((p) => p.cz - p.ez)), Math.max(...s.map((p) => p.cz + p.ez))] }); // prettier-ignore
    const lauf = (w) => new Function("r", grundOrtCode())(w);
    const splat = (cx, cz) => ({ cx, cz, ex: 6, ez: 6, phi: 0 });
    const g1 = lauf(welt({ "ort:1:0,0": [splat(0, 0), splat(20, 0), splat(-20, 0)], "pfad:x": [splat(990, 0)] }, [{ position: { x: 0, z: 0 } }]));
    if (!g1.ok || g1.ort !== "ort:1:0,0" || !(g1.abstandM > 900) || g1.imUmkreis !== 32 || Math.hypot(g1.x, g1.z) < TEILEN.hubFrei) f.push(`der Weg zum Grund findet die freie Stelle im Rand nicht: ${JSON.stringify(g1)}`); // prettier-ignore
    if (lauf(welt({ "pfad:x": [splat(990, 0)] }, [])).ok) f.push("ohne Orts-Grund nennt der Weg zum Grund eine Stelle");
    // die Abgabe (OMEN 11.12.: je Wechsel ≈ 1 s, die Tür schneidet bei 1,75 s): zwischen jedem Fall und seiner Wiederkehr gibt der Gang
    // den Faden ab — nie zwei Wechsel in EINER Aufgabe
    const gang = codeG.split("r._ortGrundFaellt(").slice(1);
    if (gang.length < 3 || gang.some((s) => !/await scheibe\(/.test(s.split("r._erdbauSetzen(")[0]))) f.push(`ein Grund-Wechsel ohne Scheibe vor seiner Wiederkehr (${gang.length} Fälle)`); // prettier-ignore
    if (lauf(welt({ "ort:1:0,0": [splat(0, 0)] }, [{ position: { x: 0, z: 0 } }, { position: { x: 4, z: 0 } }, { position: { x: -4, z: 0 } }, { position: { x: 0, z: 4 } }, { position: { x: 0, z: -4 } }])).ok) f.push("ein ganz verbauter Orts-Grund nennt eine freie Stelle"); // prettier-ignore
    if (!teilenCodeB("anazh-werk:abc", null, null, true).includes(grundRingQuelle())) f.push("der Gang und der Weg zum Grund lesen nicht DENSELBEN Rand");
    return f;
}

module.exports = { TEILEN, teilenCodeA, teilenCodeB, grundOrtCode, teilenUrteil, teileAbweichung, paarVon, paarUrteil, grundUrteil, teilenSelbsttest };
