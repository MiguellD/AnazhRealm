// Der Dreier der Kunde (Post 13:03): Spielbild vorher/nachher am Gerät. ROOT_DIR = der Baum des Spiels (vorher ba0327b3, nachher
// der WIP-Kopf), die Linse aus diesem Baum; AUS = die PNG. A tut 10 Taten im Dorf, B an der Pose von A, Mittag, 2 s Gang auf den Bewohner.
// Lauf: AUS=kunde-nachher.png node cloud-post/gegenstelle-1-bild/kunde-bild.cjs (ART=webgl für den GL-Rückweg)
const path = require("path");
const fs = require("fs");
const LINSE = path.join(__dirname, "..", "..", "scripts", "lib");
const ROOT = process.env.ROOT_DIR || path.join(__dirname, "..", "..");
const AUS = process.env.AUS;
const GS = require(path.join(LINSE, "gegenstelle.cjs"));
const { starteBrowser, nullRenderer, startProc, eigenePorte, frageJa, hauptLauf, sleep } = require(path.join(LINSE, "welt-boot.cjs"));
const gl = () => { window.__anazhForceWebGL = true; };
const marke = () => {
    const log = console.log;
    console.log = function (...a) {
        if (a.some((x) => typeof x === "string" && x.includes("Hauptschleife gestartet"))) window.__gsSchleife = Date.now();
        return log.apply(this, a);
    };
};
const pumpe = () => {
    setInterval(() => {
        const r = window.anazhRealm;
        if (window.__gsSchleife && r && r._gameLoopTick) try { r._gameLoopTick(performance.now()); } catch {}
    }, 16);
};
hauptLauf(async () => {
    const t0 = Date.now();
    const [PORT] = await eigenePorte("KBILD_PORT");
    const save = await startProc(path.join(ROOT, "save-server.js"), /läuft/, { PORT: String(PORT) });
    const browser = await starteBrowser({ art: process.env.ART || "linse", frist: 600000 });
    let G = null;
    try {
        const url = "http://127.0.0.1:" + PORT + "/index.html";
        const A = await browser.newPage();
        await A.setViewport({ width: 960, height: 540 });
        await nullRenderer(A);
        for (const f of [frageJa, marke, pumpe]) await A.evaluateOnNewDocument(f);
        await A.goto(url, { waitUntil: "domcontentloaded", timeout: 120000 });
        await A.waitForFunction(() => !!window.__gsSchleife && !!window.anazhRealm && !!window.anazhRealm.state.playerMesh, { timeout: 240000 });
        const dorf = require(path.join(LINSE, "welt-orte.cjs")).messort("dorf");
        await A.evaluate((o) => window.anazhRealm.state.playerMesh.position.set(o.x, window.anazhRealm._voxelSurfaceY(o.x, o.z) + 2, o.z), dorf);
        const kunde = await GS.kundeTaten(A, { frist: 180000 });
        console.log("KBILD Taten", kunde.taten.length, kunde.ort, (Date.now() - t0) / 1000);
        G = await GS.oeffne(browser, A, { url, viewport: { width: 960, height: 540 }, vorSeite: process.env.ART === "webgl" ? [gl, pumpe] : [pumpe], frist: 400000 });
        console.log("KBILD B da", G.gesteMs, (Date.now() - t0) / 1000);
        // B an die Pose von A, Blick auf den nächsten Bewohner, Uhr fest (Mittag), 2 s Gang auf ihn zu
        await G.B.evaluate(async (pose) => {
            const r = window.anazhRealm, s = r.state;
            s.playerMesh.position.set(pose.x, pose.y, pose.z);
            for (const e of s.p2p.peers.values()) if (e.avatar) e.avatar.visible = false;
            await new Promise((ok) => setTimeout(ok, 4000));
            const p = s.playerMesh.position;
            const bew = [...r._bewohnerSiedlungen.values()].flatMap((x) => x.liste || []).filter((b) => b.leib);
            bew.sort((a, b) => Math.hypot(a.leib.position.x - p.x, a.leib.position.z - p.z) - Math.hypot(b.leib.position.x - p.x, b.leib.position.z - p.z));
            const z = bew[0] && bew[0].leib.position;
            if (z) s.cameraYaw = Math.atan2(-(z.x - p.x), -(z.z - p.z));
            s.cameraPitch = -0.12;
            r.setTimeOfDay(0.5, "spieler");
        }, kunde.pose);
        await G.B.bringToFront();
        await G.B.keyboard.down("KeyW");
        await sleep(2000);
        await G.B.keyboard.up("KeyW");
        await G.B.waitForFunction(() => !!window.anazhRealm.state._weltbildDa, { timeout: 300000 }).catch(() => null);
        await sleep(1500);
        const info = await G.B.evaluate(() => {
            const r = window.anazhRealm, s = r.state, p = s.playerMesh.position;
            const bew = [...r._bewohnerSiedlungen.values()].flatMap((x) => x.liste || []).filter((b) => b.leib);
            const d = bew.map((b) => Math.hypot(b.leib.position.x - p.x, b.leib.position.z - p.z)).sort((a, b) => a - b);
            const furcht = bew.filter((b) => r._kreaturFurchtErinnert(b.leib) > 0).length;
            return { gl: !!(s.renderer && s.renderer.backend && s.renderer.backend.isWebGLBackend), uhr2: s.timeOfDay, bewohner: bew.length, furcht, naechsteM: d.slice(0, 3).map((x) => +x.toFixed(2)), uhr: s.spielZeit };
        });
        console.log("KBILD B sieht", JSON.stringify(info));
        const el = await G.B.$("canvas");
        fs.writeFileSync(AUS, await (el || G.B).screenshot({ type: "png" }));
        console.log("KBILD Bild", AUS);
    } finally {
        if (G) await G.abbau();
        await browser.close().catch(() => {});
        save.kill();
        console.log("KBILD Dauer " + ((Date.now() - t0) / 1000).toFixed(1) + " s");
        process.exit(0);
    }
});
