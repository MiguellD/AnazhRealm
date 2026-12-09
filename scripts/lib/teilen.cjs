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
function teilenCodeB(werkCode, gier = null) {
    if (gier != null && !Number.isFinite(Number(gier))) throw new Error("werk-empfang: die Gier ist keine Zahl");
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
    try {
        if (vor.modus !== "first") r.setCameraMode("first");
        st.pitch = ${TEILEN.nick};
        if (${gier != null}) st.yaw = ${gier == null ? 0 : Number(gier)}; // der Empfänger wendet sich (--gier), die Geste setzt das Werk vor seinen Blick
        R.render = function (szene, kamera, ...x) {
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
            if (R.getRenderTarget && R.getRenderTarget()) return v;
            if (phase === 0) (ohne1 = schuss(R.domElement)), (phase = 1);
            else if (phase === 1 && nOhne >= ${TEILEN.abstand}) (ohne2 = schuss(R.domElement)), (phase = 2);
            else if (phase === 6) {
                mit = schuss(R.domElement);
                const L = R.domElement, s = Math.min(1, 1280 / L.width, 720 / L.height), c = document.createElement("canvas");
                [c.width, c.height] = [Math.round(L.width * s), Math.round(L.height * s)];
                c.getContext("2d").drawImage(L, 0, 0, c.width, c.height);
                jpeg = c.toDataURL("image/jpeg", 0.9);
                const p = cam.getWorldPosition(new T.Vector3()), d = cam.getWorldDirection(new T.Vector3());
                const hb = ${TEILEN.halbBreite}, ho = ${TEILEN.hoehe}, P = e.position, xs = [], ys = [];
                for (const [dx, dy, dz] of [[-hb, 0, -hb], [hb, 0, -hb], [-hb, 0, hb], [hb, 0, hb], [-hb, ho, -hb], [hb, ho, -hb], [-hb, ho, hb], [hb, ho, hb]]) { const q = new T.Vector3(P.x + dx, P.y + dy, P.z + dz).project(cam); xs.push((q.x + 1) / 2 * ${W}); ys.push((1 - q.y) / 2 * ${H}); }
                rahmen = [Math.max(0, Math.floor(Math.min(...xs))), Math.max(0, Math.floor(Math.min(...ys))), Math.min(${W}, Math.ceil(Math.max(...xs))), Math.min(${H}, Math.ceil(Math.max(...ys)))];
                pose = { kamera: p.toArray().map((q) => +q.toFixed(2)), blick: d.toArray().map((q) => +q.toFixed(3)), gier: +(+st.yaw).toFixed(3), nick: +(+st.pitch).toFixed(3) };
                phase = 7;
            }
            return v;
        };
        const ruht = () => r._werkstatt && r._werkstatt.ruhe;
        const warte = async (bis) => { while (!bis() && n < ${TEILEN.bilderMax} && performance.now() - t0 < 20000) { if (ruht()) r._gameLoopTick(performance.now()); await new Promise((ok) => setTimeout(ok, ruht() ? 16 : 30)); } };
        await warte(() => phase >= 2);
        tE = performance.now();
        res = await r.empfangeWerk(${JSON.stringify(werkCode)}, { pos: ["at_player_forward", ${TEILEN.vorMeter}] });
        msEmpfang = +(performance.now() - tE).toFixed(1);
        if (res.ok) {
            e = st.architectures.find((a) => a && a.id === res.id) || null;
            phase = 3;
            n = 0;
            await warte(() => phase >= 7);
        }
    } finally {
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
    const weg = r.dslRun(["remove_architecture", res.id], { source: "human" });
    if (!vorBp.has(res.name) && st.blueprints[res.name] && !st.blueprints[res.name].builtIn) r.deleteBlueprint(res.name);
    const spur = { baupl: Object.keys(st.blueprints).filter((k) => !vorBp.has(k)).length, werke: st.architectures.filter((a) => a && a.id === res.id).length };
    return { ok: true, id: res.id, name: res.name, abdruck: res.abdruck, gesehen: res.gesehen, empfangen, msEmpfang, erstes, ganz, rahmen, bilder: n, pixel, rausch, anteil: pixel == null || !rahmen ? null : +(pixel / Math.max(1, (rahmen[2] - rahmen[0]) * (rahmen[3] - rahmen[1]))).toFixed(4), ort, pose, bild: jpeg, spur, abgerissen: !!(weg && weg.log && weg.log.some((x) => x.event === "removed_architecture")), zurueck: st.cameraMode === vor.modus && st.yaw === vor.gier && st.pitch === vor.nick, dauer: +(performance.now() - t0).toFixed(1) };`;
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

function teilenSelbsttest() {
    const f = [];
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
    return f;
}

module.exports = { TEILEN, teilenCodeA, teilenCodeB, teilenUrteil, teileAbweichung, teilenSelbsttest };
