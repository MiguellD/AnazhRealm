// EIN Lauf (Einweg-Treiber, kein Werkzeug): zwei Werkbank-Welten am Kopf-Baum (/c/mess/m924) im selben Raum, A legt 100 Edits an
// der Stelle des k5-Rots (−95, 169), B lädt neu; die Zahl „Edit-Stellen anders n von 100" (derselbe Abdruck wie die Linse: Dichte +
// Oberfläche je Edit) und je Seite ein Bild über den Ausgabe-Pfad (werkbank /bild) mit derselben Kamera.
const BAUM = process.env.BAUM || "C:/mess/m924";
const WB = require(BAUM + "/scripts/lib/welt-boot.cjs");
const fs = require("fs");
const [A, B] = [4490, 4495];
const AUS = process.argv[2];
const SIG = "ws://127.0.0.1:4601";
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);
const ev = async (p, code) => {
    const a = await WB.werkbankRuf(p, "/eval", { code });
    if (a && a.fehler && typeof a.fehler === "string") throw new Error(`eval ${p}: ${a.fehler}`);
    return a.ergebnis !== undefined ? a.ergebnis : a;
};
const warte = async (p, code, was, s = 180) => {
    const t0 = Date.now();
    for (;;) {
        const v = await ev(p, code).catch(() => null);
        if (v === true) return (Date.now() - t0) / 1000;
        if (Date.now() - t0 > s * 1000) throw new Error(`${was}: nach ${s} s nicht`);
        await new Promise((r) => setTimeout(r, 1000));
    }
};
const VERBINDE = `for (const [id, v] of [["p2p-url", "${SIG}"], ["p2p-room", "bildpaar"]]) { const e = document.getElementById(id); e.value = v; e.dispatchEvent(new Event("change")); }
if (!r.state.p2p.connected) r.initP2PSync(null); if (typeof window.__loop === "function") window.__loop(true); return true;`;
const ABDRUCK = `const E = r.state.worldMeta.voxelEdits || []; const S = E.filter((e) => Math.hypot(e.x + 95, e.z - 169) < 40);
return S.map((e) => [+r._terrainDensityAt(e.x, e.y, e.z).toFixed(4), +r._voxelSurfaceY(e.x, e.z).toFixed(3)]);`;
(async () => {
    log("A verbindet", await ev(A, VERBINDE));
    log("B verbindet", await ev(B, VERBINDE));
    log("verbunden A", await warte(A, "return r.state.p2p.connected === true", "A verbunden"), "s");
    log("verbunden B", await warte(B, "return r.state.p2p.connected === true", "B verbunden"), "s");
    // die 100 Edits von A: ein Raster 10 × 10 im Abstand 3 m um die Stelle, abwechselnd graben und schütten (source human: die Tat reist)
    const n = await ev(A, `let n = 0; for (let i = 0; i < 10; i++) for (let j = 0; j < 10; j++) { const x = -95 + (i - 4.5) * 3, z = 169 + (j - 4.5) * 3;
const y = r._voxelSurfaceY(x, z); if (r.dslRun([(i + j) % 2 ? "voxel_fill" : "voxel_carve", x, y - 0.5, z, 2.6], { source: "human" }).ok) n++; } return n;`);
    log("A Edits", n);
    log("B trägt", await warte(B, `return (r.state.worldMeta.voxelEdits || []).filter((e) => Math.hypot(e.x + 95, e.z - 169) < 40).length >= ${n}`, "B trägt die Edits"), "s");
    // B lädt neu (die Werkbank: `lade()`), verbindet aus der gemerkten Absicht, die Welt läuft
    // die Navigation der Werkbank hat 60 s; reißt sie unter Last, fehlen der Seite die Hilfen der Werkbank (`__loop`, die
    // Ausgabe für `/bild`) — dann lädt sie noch einmal (Lauf 2: „Navigation timeout of 60000 ms“), höchstens dreimal
    // wie die Linse (diag-mp-sync (e)): erst der Speicher von B (saveState, derselbe Schreiber wie die Sicherung), dann neu
    const EK = `return Object.keys(r.state.worldMeta.erdbau || {}).join(" ")`;
    log("Erdbau B vor dem Sichern:", await ev(B, EK));
    log("B sichert", await ev(B, "return Promise.resolve(r.saveState()).then(() => true)"));
    // was der Stand von B trägt (dieselbe Zeile, die der Speicher schreibt: `worldMeta` des Stands)
    log("Erdbau im Stand von B:", await ev(B, `const s = r.buildStateSnapshot(); const e = s && s.worldMeta && s.worldMeta.erdbau; return e ? (typeof e === "string" ? "Stück " + e.length + " Zeichen, haus: " + /haus:/.test(e) : Object.keys(e).join(" ")) : "(kein Erdbau im Stand)";`).catch((e) => e.message));
    for (let i = 0; i < 3; i++) {
        const o = await WB.werkbankRuf(B, "/reload", {}).catch((e) => ({ fehler: e.message }));
        log("B neu", i + 1, JSON.stringify(o).slice(0, 80));
        if (o && o.neu) break;
    }
    // die Seite lädt unter Last länger als die Frist des Rufs (Lauf 1: 60 s): erst wenn ihre Welt steht, spricht der Treiber sie an
    log("B steht", await warte(B, "return typeof r !== 'undefined' && !!(r && r.state && r.state.playerMesh) && !r._ladeSperre", "B steht nach dem Reload", 400), "s");
    log("Erdbau B direkt nach dem Laden:", await ev(B, EK));
    await ev(B, VERBINDE);
    const BEFUND = `const p = r.state.p2p || {}; return JSON.stringify({ verbunden: p.connected, peers: Object.keys(p.peers || p.verbindungen || {}).length, raum: p.room || p.raum, edits: (r.state.worldMeta.voxelEdits || []).length, amOrt: (r.state.worldMeta.voxelEdits || []).filter((e) => Math.hypot(e.x + 95, e.z - 169) < 40).length, loop: !!(r.state.renderer && r.state.renderer._animationLoop !== null), bild: !!r.state._weltbildDa, p2pSchluessel: Object.keys(p).slice(0, 20) });`;
    const tB = await warte(B, `return r.state.p2p.connected === true && (r.state.worldMeta.voxelEdits || []).filter((e) => Math.hypot(e.x + 95, e.z - 169) < 40).length >= ${n}`, "B nach dem Reload mit den Edits", 240).catch(async (e) => {
        log("BEFUND B", await ev(B, BEFUND).catch((x) => x.message));
        log("BEFUND A", await ev(A, BEFUND).catch((x) => x.message));
        throw e;
    });
    log("B nach dem Reload verbunden mit den Edits", tB, "s");
    // DIE ZAHL: der Abdruck je Edit, B am Ort seines Boots (der Spieler steht nicht an der Stelle) — sofort und bis gleich (≤ 120 s)
    const anders = async () => {
        const [a, b] = [await ev(A, ABDRUCK), await ev(B, ABDRUCK)];
        return [a.filter((x, i) => JSON.stringify(x) !== JSON.stringify(b[i])).length, a.length];
    };
    const z0 = await anders();
    const t1 = Date.now();
    let z = z0;
    while (z[0] && Date.now() - t1 < 120000) {
        await new Promise((r) => setTimeout(r, 3000));
        z = await anders();
    }
    log(`ZAHL Edit-Stellen anders: sofort ${z0[0]} von ${z0[1]}, nach ${((Date.now() - t1) / 1000).toFixed(0)} s ${z[0]} von ${z[1]}`);
    const ek = await ev(A, `return Object.keys(r.state.worldMeta.erdbau || {}).join(" ")`);
    const ekB = await ev(B, `return Object.keys(r.state.worldMeta.erdbau || {}).join(" ")`);
    log("Erdbau A:", ek);
    log("Erdbau B:", ekB);
    // DER GRUND DES HAUSES (Lauf 3: am Edit-Raster 0 von 100 anders, aber B trug nach dem Reload den Erdbau `haus:` nicht —
    // die Klasse „Erdbau am Edit B fehlt“ von Kopf 4): die Oberfläche im 2-m-Raster (15 × 15) um das Haus, A gegen B
    const hk = (ek.split(" ").find((k) => k.startsWith("haus:")) || "haus:-5200,14800").slice(5).split(",").map((v) => +v / 100);
    const GRUND = `const o = []; for (let i = -7; i <= 7; i++) for (let j = -7; j <= 7; j++) o.push(+r._voxelSurfaceY(${hk[0]} + i * 2, ${hk[1]} + j * 2).toFixed(2)); return o;`;
    const grund = async () => {
        const [a, b] = [await ev(A, GRUND), await ev(B, GRUND)];
        return [a.filter((x, i) => Math.abs(x - b[i]) > 0.05).length, a.length, Math.max(...a.map((x, i) => Math.abs(x - b[i]))).toFixed(2), a, b];
    };
    const g0 = await grund();
    fs.writeFileSync(`${AUS}/grund-sofort.json`, JSON.stringify({ haus: hk, a: g0[3], b: g0[4] }));
    const t2 = Date.now();
    let g = g0;
    while (g[0] && Date.now() - t2 < 120000) {
        await new Promise((r) => setTimeout(r, 3000));
        g = await grund();
    }
    log(`ZAHL Grund-Stellen am Haus ${hk.join(",")} anders: sofort ${g0[0]} von ${g0[1]} (max ${g0[2]} m), nach ${((Date.now() - t2) / 1000).toFixed(0)} s ${g[0]} von ${g[1]} (max ${g[2]} m)`);
    // DIE BILDER: dieselbe Kamera auf das Haus (Mittag, sonnig — die Bühne der Werkbank), zwei Blicke
    const y = await ev(A, `return r._voxelSurfaceY(${hk[0]}, ${hk[1]})`);
    const kams = [[hk[0] - 20, y + 11, hk[1] - 20, hk[0], y, hk[1]], [hk[0] + 20, y + 11, hk[1] + 20, hk[0], y, hk[1]]];
    for (const [ki, kam] of (process.env.OHNE_BILD ? [] : kams).entries()) {
        log("Kamera", ki, kam.map((v) => +v.toFixed(2)).join(" "));
        for (const [p, s] of [[A, "A"], [B, "B"]]) {
            const o = await WB.werkbankRuf(p, "/bild", { px: kam[0], py: kam[1], pz: kam[2], lx: kam[3], ly: kam[4], lz: kam[5], datei: `${AUS}/haus${ki}-${s}.png`, w: 960, h: 540, uhr: 0.5, wetter: "sunny" });
            log("Bild", ki, s, JSON.stringify(o).slice(0, 200));
        }
    }
    const g2 = await grund();
    log(`ZAHL Grund-Stellen nach den Bildern (B stand am Haus): ${g2[0]} von ${g2[1]} (max ${g2[2]} m)`);
    log("Erdbau B nach den Bildern:", await ev(B, `return Object.keys(r.state.worldMeta.erdbau || {}).join(" ")`));
    fs.writeFileSync(`${AUS}/zahl.json`, JSON.stringify({ n, sofort: z0, gleich: z, haus: hk, grundSofort: g0, grundGleich: g, grundNachBild: g2, kams, tB, ek, ekB }, null, 1));
    log("ENDE");
})().catch((e) => {
    log("FEHLER", e.message);
    process.exit(1);
});
