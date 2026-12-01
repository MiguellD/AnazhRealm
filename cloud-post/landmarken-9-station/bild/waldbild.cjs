// Wald-Bild über den WebGL2-Weg (swiftshader): Spieler an (x,z), Blick yaw, Uhr; Schuss des Canvas nach echten Frames — mit Stufen-Zeilen
const root = process.argv[2], out = process.argv[3];
const [X, Z, YAW, UHR] = [+process.argv[4], +process.argv[5], +process.argv[6], +(process.argv[7] || 10)];
process.chdir(root);
const { statikServer, starteBrowser, hauptLauf } = require(root + "/scripts/lib/welt-boot.cjs");
const fs = require("fs");
const server = statikServer();
const [W, H] = [1280, 720];
const t0 = Date.now(), log = (s) => console.log(`STUFE ${((Date.now() - t0) / 1000).toFixed(0)} s ${s}`);
hauptLauf(async () => {
    await server.lausche(0);
    const browser = await starteBrowser({ art: "webgl", frist: 1500000 });
    const page = await browser.newPage();
    await page.setViewport({ width: W, height: H });
    await page.evaluateOnNewDocument(() => { window.__anazhForceWebGL = true; });
    await server.zeige(page, 120000, "index.html?holz=voll");
    log("geladen");
    await page.evaluate(async () => { await __weltDa(() => r && r.state && r.state.rendererReady === true); });
    log("renderer bereit " + (await page.evaluate(() => !!r.state.renderer.backend.isWebGLBackend)));
    for (let i = 0; i < 120; i++) { if (await page.evaluate(() => !!r.state._weltbildDa)) break; await new Promise((q) => setTimeout(q, 5000)); }
    log("weltbild " + (await page.evaluate(() => !!r.state._weltbildDa)));
    await page.evaluate((X, Z, YAW, UHR) => {
        const st = r.state;
        st.playerMesh.position.set(X, r._voxelSurfaceY(X, Z) + 1.8, Z);
        st.yaw = YAW; st.pitch = 0.05;
        r.setTimeOfDay(UHR / 24, "regler");
    }, X, Z, YAW, UHR);
    log("umgestellt");
    const diag = () => page.evaluate((X, Z) => {
        const st = r.state, F = AnazhRealm.FOREST, C = F.cell, s = r._forestSeedInt(), g = new Map(), zelle = r._brandZellen();
        let n = 0, alt0 = 0, steh = 0;
        for (let gz = Math.floor((Z - 25) / C); gz <= Math.floor((Z + 25) / C); gz++) for (let gx = Math.floor((X - 25) / C); gx <= Math.floor((X + 25) / C); gx++) for (const d of r._forestCellDarts(gx, gz, s, g)) { if (Math.hypot(d.x - X, d.z - Z) >= 25) continue; n++; if (!(r._baumAlter(d.x, d.z, zelle) > 0)) alt0++; }
        const { span } = r._voxelChunkConfig(), ck = Math.floor(X / span) + "," + Math.floor(Z / span);
        st.scene.traverse((o) => { const p = o.position; if (o.userData && (o.userData.vegKind || o.userData.inventar || o.userData.sp) && Math.hypot(p.x - X, p.z - Z) < 40) steh++; });
        return { seed: s, gesetzWahr: r._forestGesetzWahr(), darts25: n, alterNull: alt0, fd: r._effectiveFoliageDensity(), dichte: st._foliageDensityScale, chunk: ck, wartet: r._waldPflanzWarten ? r._waldPflanzWarten.has(ck) : null, wartetOrt: r._waldWartetAmOrt || null, objekte40: steh, pend: st.voxelMeshPending ? st.voxelMeshPending.size : null };
    }, X, Z);
    log("DIAG " + JSON.stringify(await diag()));
    // die Welt am Ort laden lassen: die natürliche Schleife läuft, bis die Chunks und die Bäume am Ort stehen (Ereignis: Meshes im 40-m-Umkreis wachsen nicht mehr)
    let vor = -1;
    for (let i = 0; i < 90; i++) {
        await new Promise((q) => setTimeout(q, 10000));
        const n = await page.evaluate((X, Z, Y) => { let n = 0; r.state.scene.traverse((o) => { if (o.isInstancedMesh) n += o.count; else if (o.isMesh && Math.hypot(o.position.x - X, o.position.z - Z) < 60) n++; }); r.state.yaw = Y; return n; }, X, Z, YAW);
        log(`Dinge ${n}` + (i % 6 === 5 ? " DIAG " + JSON.stringify(await diag()) : ""));
        if (n === vor && i > 3) break;
        vor = n;
    }
    const res = await page.evaluate(async (YAW) => {
        const st = r.state;
        st.yaw = YAW; st.pitch = 0.05;
        st.renderer.setAnimationLoop(null);
        for (let i = 0; i < 4; i++) { window.__loopBild(); await new Promise((q) => requestAnimationFrame(q)); }
        window.__loopBild();
        const c = Object.assign(document.createElement("canvas"), { width: st.renderer.domElement.width, height: st.renderer.domElement.height });
        c.getContext("2d").drawImage(st.renderer.domElement, 0, 0);
        const pm = st.playerMesh.position, cam = st.camera.position;
        return { url: c.toDataURL("image/png"), pm: [pm.x, pm.y, pm.z].map((v) => +v.toFixed(1)), cam: [cam.x, cam.y, cam.z].map((v) => +v.toFixed(1)), modus: st.cameraMode, tris: st.renderer.info.render.triangles };
    }, YAW);
    fs.writeFileSync(out, Buffer.from(res.url.split(",")[1], "base64"));
    delete res.url;
    log("BILD " + out + " " + JSON.stringify(res));
    await browser.close(); server.close();
});
