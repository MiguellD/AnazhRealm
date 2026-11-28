"use strict";
// gezeit-zaehle.cjs [--port 4596] [--sek 90] — DIE ZÄHLUNG (b)(2) „hängende Probe“ an der GTX: die Reise der platten#1-Probe nachgestellt
// ([0,0] → [0,2600] → [0,0] binnen Sekunden), dann je Sekunde der Welt-Takt der Seite (__seitenTakt wie __weltStehtWarten) über `sek`:
// je Chunk-Schlüssel die Aufträge an den Faden und die verworfenen Antworten (der Grund: Stand · Schnee · Pegel-Marke · davon die
// Gezeit-Stufe), die Stufenwechsel der Gezeit je s, chunkBau, Chunks, Heap. Läuft im Baum des Spiels (cwd), Werkbank über werkbankTor.
const path = require("path");
const { argOpt, werkbankTor } = require(path.resolve("scripts/lib/welt-boot.cjs"));
const PORT = Number(argOpt("--port", 4596)), SEK = Number(argOpt("--sek", 90));
const KAMERA = process.argv.includes("--kamera");
const ZIEL = String(argOpt("--ziel", "0,2600")).split(",").map(Number);
const eval1 = (tor, code, ms) => {
    const r = tor.rufe(["eval", code], ms);
    const t = (r.stdout || "") + (r.stderr || "");
    return { status: r.status, text: t.trim() };
};
(async () => {
    const t0 = Date.now();
    const tor = werkbankTor(PORT);
    let code = 1;
    try {
        await tor.bereit;
        console.log("ZAEHLE bereit nach " + ((Date.now() - t0) / 1000).toFixed(0) + " s · " + (tor.log.match(/\[linse-gpu\][^\n]*/) || ["?"])[0]);
        const um = (x, z) => {
            const t = Date.now(), r = tor.rufe(["umstellen", String(x), String(z)], 600000);
            console.log("ZAEHLE umstellen " + x + " " + z + " · Exit " + r.status + " · " + ((Date.now() - t) / 1000).toFixed(1) + " s · " + String(r.stdout || r.stderr).trim().split("\n").slice(-1)[0].slice(0, 200));
        };
        um(0, 0);
        // die Zähler VOR der Reise: jeder Auftrag je Schlüssel, jede verworfene Antwort mit Grund (die Bedingung von _fetchOrRequestChunkMesh)
        console.log("ZAEHLE haken " + eval1(tor, `
            const st = r.state, Z = (window.__gz = { auftrag: new Map(), verworfen: new Map(), grund: {}, stufe: [], t0: performance.now() });
            const orig = r._voxelWorkerComputeChunkMesh.bind(r);
            r._voxelWorkerComputeChunkMesh = function (cx, cz, lod, platte) {
                const key = cx + "," + cz + "," + lod;
                Z.auftrag.set(key, (Z.auftrag.get(key) || 0) + 1);
                const vor = { stand: r._voxelStand(cx, cz), schnee: r._schneeGilt(), pegel: r._pegelMarkeVon(r._pegelGilt(), cx, cz), gezeit: r._gezeitMarke(r._gezeitGilt(), cx, cz) };
                return orig(cx, cz, lod, platte).then((m) => {
                    const nach = { stand: r._voxelStand(cx, cz), schnee: r._schneeGilt(), pegel: r._pegelMarkeVon(r._pegelGilt(), cx, cz), gezeit: r._gezeitMarke(r._gezeitGilt(), cx, cz) };
                    const g = Object.keys(vor).filter((k) => vor[k] !== nach[k]);
                    if (g.length) { Z.verworfen.set(key, (Z.verworfen.get(key) || 0) + 1); for (const k of g) Z.grund[k] = (Z.grund[k] || 0) + 1; }
                    return m;
                });
            };
            return "an";`, 60000).text.slice(-200));
        um(ZIEL[0], ZIEL[1]);
        um(0, 0);
        um(ZIEL[0], ZIEL[1]);
        // zurück OHNE Einschwingen (die Probe: 7 s später stand der Spieler wieder bei [0,0]) — dann der Takt der Seite wie im wartenden Schuss
        const r2 = eval1(tor, `
            const st = r.state, Z = window.__gz;
            st.playerMesh.position.set(0, r._voxelSurfaceY(0, 0) + 1.8, 0);
            const KAM = ${KAMERA}, cam = st.camera;
            const halte = () => { if (!KAM) return; cam.position.set(0, 1800, 2600); cam.lookAt(0, 0, -2600 + 1e-4); cam.updateMatrixWorld(true); };
            halte();
            const proben = [], t0 = performance.now(), kVor = { k: r._gezeitGilt().k };
            let steht = null, wechsel = 0, letztK = r._gezeitGilt().k;
            const SEK = ${SEK};
            for (let s = 0; s < SEK; s++) {
                const t1 = performance.now();
                while (performance.now() - t1 < 1000) { await __seitenTakt(); halte(); const k = r._gezeitGilt().k; if (k !== letztK) { wechsel++; letztK = k; } }
                const o = r._weltOffen ? r._weltOffen() : {};
                const steh = r._weltSteht && r._weltSteht();
                if (steh && steht == null) steht = s + 1;
                const heap = performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : null;
                proben.push([s + 1, st.voxelChunks ? st.voxelChunks.size : null, st.voxelMeshPending ? st.voxelMeshPending.size : 0, r._gezeitGilt().k, +r._gezeitStunde().toFixed(4), heap, Object.keys(o).filter((x) => o[x]).join("+")]);
            }
            const top = (m) => [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 12);
            return JSON.stringify({ kamera: KAM, sek: SEK, steht, wechsel, kVor: kVor.k, kNach: r._gezeitGilt().k, auftrag: [...Z.auftrag.values()].reduce((a, b) => a + b, 0), schluessel: Z.auftrag.size,
                verworfen: [...Z.verworfen.values()].reduce((a, b) => a + b, 0), grund: Z.grund, topVerworfen: top(Z.verworfen), topAuftrag: top(Z.auftrag), proben });`, (SEK + 120) * 1000);
        console.log("ZAEHLE Exit " + r2.status);
        console.log("@@GEZEIT " + r2.text.split("\n").filter((l) => l.includes("{")).slice(-1)[0]);
        code = r2.status === 0 ? 0 : 1;
    } catch (e) {
        console.log("❌ gezeit-zaehle: " + e.message + "\n" + tor.log.split("\n").slice(-20).join("\n"));
    } finally {
        tor.stop();
    }
    console.log("ZAEHLE Sekunden " + ((Date.now() - t0) / 1000).toFixed(0));
    process.exit(code);
})();
