"use strict";
// flacker.cjs [--port 4597] [--bild-s 60] — DER FLACKER-TÄTER (platten#1, GTX 1060): die Reise der Probe nachgestellt
// ([0,0] → [0,2600] → [0,0] → [0,2600] → [0,0]), dann DER ECHTE /bild der Probe (1920 × 1080, wahl 0, Pose px 0 · py 1800 · pz 2600,
// Blick auf (0, 0, −2600)) wie k2-planet.js:693 auge → M.auge → H.ruf("/bild"); nach `bild-s` reißt der Rufer ab (wie das verlorene
// Rennen der Probe am Slot-Ende). Je Takt der Seite zählt ein Haken in `_fetchOrRequestChunkMesh` (stamm/gelaende-chunks.js:930) je
// Schlüssel cx,cz die Aufträge je LOD, die Treffer aus dem Cache, die Verfallenen — und den Rufer (die Zeile des Stacks), der den
// Auftrag stellte. Dazu je s: chunkBau (voxelMeshPending), Chunks, satzSchrumpft, die Kamera. Läuft im Baum des Spiels (cwd).
const path = require("path");
const http = require("http");
const { argOpt, werkbankTor } = require(path.resolve("scripts/lib/welt-boot.cjs"));
const PORT = Number(argOpt("--port", 4597)), BILD_S = Number(argOpt("--bild-s", 60));
const eval1 = (tor, code, ms) => {
    const r = tor.rufe(["eval", code], ms);
    return { status: r.status, text: ((r.stdout || "") + (r.stderr || "")).trim() };
};
const bild = (o, ms) =>
    new Promise((ok) => {
        const t0 = Date.now();
        const req = http.request({ host: "127.0.0.1", port: PORT, path: "/bild", method: "POST", agent: false, headers: { "Content-Type": "application/json", "x-rufer": String(process.pid) } }, (r) => {
            let d = "";
            r.on("data", (c) => (d += c));
            r.on("end", () => ok({ antwort: d.slice(0, 300), s: (Date.now() - t0) / 1000 }));
        });
        req.on("error", (e) => ok({ fehler: e.message, s: (Date.now() - t0) / 1000 }));
        setTimeout(() => { req.destroy(); ok({ abgerissen: true, s: (Date.now() - t0) / 1000 }); }, ms);
        req.end(JSON.stringify(o));
    });
(async () => {
    const t0 = Date.now();
    const tor = werkbankTor(PORT);
    let code = 1;
    try {
        await tor.bereit;
        console.log("FLACKER bereit nach " + ((Date.now() - t0) / 1000).toFixed(0) + " s · " + (tor.log.match(/\[linse-gpu\][^\n]*/) || ["?"])[0]);
        const um = (x, z) => {
            const t = Date.now(), r = tor.rufe(["umstellen", String(x), String(z)], 600000);
            console.log("FLACKER umstellen " + x + " " + z + " · Exit " + r.status + " · " + ((Date.now() - t) / 1000).toFixed(1) + " s");
        };
        um(0, 0);
        console.log("FLACKER haken " + eval1(tor, `
            const st = r.state, Z = (window.__fl = { je: new Map(), rufer: new Map(), proben: [], t0: performance.now() });
            const orig = r._fetchOrRequestChunkMesh;
            r._fetchOrRequestChunkMesh = function (cx, cz, lod) {
                const key = cx + "," + cz + "," + lod;
                const warCache = !!(st.voxelMeshCache && st.voxelMeshCache.has(key));
                const warPending = !!(st.voxelMeshPending && st.voxelMeshPending.has(key));
                const out = orig.call(this, cx, cz, lod);
                const e = Z.je.get(key) || { auftrag: 0, cache: 0, frage: 0 };
                e.frage++;
                if (warCache) e.cache++;
                else if (!warPending && st.voxelMeshPending && st.voxelMeshPending.has(key)) {
                    e.auftrag++;
                    const s = String(new Error().stack).split("\\n").slice(2, 5).map((l) => l.trim().replace(/^at /, "").replace(/\\(?https?:\\/\\/[^/]+\\//, "(").replace(/\\?v=[^:]*/, "")).join(" ← ");
                    Z.rufer.set(s, (Z.rufer.get(s) || 0) + 1);
                }
                Z.je.set(key, e);
                return out;
            };
            Z.iv = setInterval(() => {
                const o = r._weltOffen ? r._weltOffen() : {};
                const c = st.camera.position;
                let schrumpft = 0;
                for (const [, s] of st.chunkSaetze || []) if (s && s.ueberSeit >= 0) schrumpft++;
                Z.proben.push([Math.round((performance.now() - Z.t0) / 1000), st.voxelChunks ? st.voxelChunks.size : null, st.voxelMeshPending ? [...st.voxelMeshPending].slice(0, 4).join(" ") : "", st.voxelMeshPending ? st.voxelMeshPending.size : 0, schrumpft, [c.x, c.y, c.z].map(Math.round).join(","), Object.keys(o).filter((x) => o[x]).join("+")]);
            }, 1000);
            return "an";`, 60000).text.slice(-120));
        um(0, 2600);
        um(0, 0);
        um(0, 2600);
        um(0, 0);
        const b = await bild({ w: 1920, h: 1080, wahl: 0, datei: path.resolve("flacker-auge.png"), px: 0, py: 1800, pz: 2600, lx: 0, ly: 0, lz: -2600 }, BILD_S * 1000);
        console.log("FLACKER bild " + JSON.stringify(b));
        await new Promise((w) => setTimeout(w, 3000));
        const r2 = eval1(tor, `
            const Z = window.__fl; clearInterval(Z.iv);
            const je = [...Z.je.entries()].sort((a, b) => b[1].auftrag - a[1].auftrag);
            return JSON.stringify({ schluessel: je.length, auftraege: je.reduce((s, [, e]) => s + e.auftrag, 0), topAuftrag: je.slice(0, 14), rufer: [...Z.rufer.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8), proben: Z.proben });`, 120000);
        console.log("@@FLACKER " + r2.text.split("\n").filter((l) => l.includes("{")).slice(-1)[0]);
        code = r2.status === 0 ? 0 : 1;
    } catch (e) {
        console.log("❌ flacker: " + e.message + "\n" + tor.log.split("\n").slice(-20).join("\n"));
    } finally {
        tor.stop();
    }
    console.log("FLACKER Sekunden " + ((Date.now() - t0) / 1000).toFixed(0));
    process.exit(code);
})();
