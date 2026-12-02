// Der Dreier (Einweg): Referenz-Ausschnitt aus dem Bogen ↔ Spiel vorher ↔ Spiel nachher. Jedes Spiel-Feld trägt unten rechts die
// Karte des Grunds im Moment des Reloads (15 × 15 Punkte im 2-m-Raster um das Haus, |A − B| in Metern: grau gleich, rot anders)
// und darunter seine Zahl. JPEG ≤ 400 KB.
// node dreier.cjs aus.jpg ref.jpg "x,y,w,h" "Titel ref" vorher.png vorher-grund.json "Titel vorher" nachher.png nachher-grund.json "Titel nachher" [ref-aus.jpg]
const pp = require("C:/mess/m924/node_modules/puppeteer");
const fs = require("fs");
const [aus, ref, crop, tRef, vor, gVor, tVor, nach, gNach, tNach, refAus] = process.argv.slice(2);
const url = (f) => (f.endsWith(".png") ? "data:image/png;base64," : "data:image/jpeg;base64,") + fs.readFileSync(f).toString("base64");
const zahl = (f) => {
    const g = JSON.parse(fs.readFileSync(f, "utf8"));
    if (!g.a) return { d: [], n: g.n, total: g.total, max: g.max }; // nur die Zahl (der Lauf schrieb die Punkte nicht)
    const d = g.a.map((x, i) => Math.abs(x - g.b[i]));
    return { d, n: d.filter((x) => x > 0.05).length, total: d.length, max: Math.max(...d) };
};
(async () => {
    const b = await pp.launch({ headless: "new", args: ["--no-sandbox"] });
    const p = await b.newPage();
    const r = await p.evaluate(
        async (q) => {
            const lade = async (s) => {
                const im = new Image();
                im.src = s;
                await im.decode();
                return im;
            };
            const [iR, iV, iN] = [await lade(q.ref), await lade(q.vor), await lade(q.nach)];
            const [cx, cy, cw, ch] = q.crop.split(",").map(Number);
            const H = 400, K = 34, U = 30;
            const wR = Math.round((cw / ch) * H), wS = Math.round((iV.width / iV.height) * H);
            const c = document.createElement("canvas");
            c.width = wR + 2 * wS + 16;
            c.height = H + K + U;
            const g = c.getContext("2d");
            g.fillStyle = "#111";
            g.fillRect(0, 0, c.width, c.height);
            g.drawImage(iR, cx, cy, cw, ch, 0, K, wR, H);
            const karte = (x0, z) => {
                const s = 9, n = 15, w = n * s + 8;
                const zeile = `Grund im Moment des Reloads: ${z.n} von ${z.total} anders (max ${z.max.toFixed(2)} m)`;
                if (!z.d.length) {
                    g.fillStyle = "#eee";
                    g.font = "14px sans-serif";
                    g.fillText(zeile, x0 + 4, K + H + 20);
                    return;
                }
                const [kx, ky] = [x0 + wS - w - 6, K + H - w - 6];
                g.fillStyle = "rgba(0,0,0,0.72)";
                g.fillRect(kx, ky, w, w);
                z.d.forEach((v, k) => {
                    const [i, j] = [Math.floor(k / n), k % n];
                    g.fillStyle = v > 0.05 ? `rgb(255,${Math.max(0, 200 - Math.round(v * 80))},40)` : "#777";
                    g.fillRect(kx + 4 + i * s, ky + 4 + (n - 1 - j) * s, s - 1, s - 1);
                });
                g.fillStyle = "#eee";
                g.font = "14px sans-serif";
                g.fillText(zeile, x0 + 4, K + H + 20);
            };
            g.drawImage(iV, wR + 8, K, wS, H);
            g.drawImage(iN, wR + wS + 16, K, wS, H);
            karte(wR + 8, q.zV);
            karte(wR + wS + 16, q.zN);
            g.fillStyle = "#eee";
            g.font = "bold 17px sans-serif";
            for (const [x, t] of [[6, q.tRef], [wR + 14, q.tVor], [wR + wS + 22, q.tNach]]) g.fillText(t, x, 23);
            const c2 = document.createElement("canvas");
            [c2.width, c2.height] = [cw, ch];
            c2.getContext("2d").drawImage(iR, cx, cy, cw, ch, 0, 0, cw, ch);
            for (let qq = 0.9; qq > 0.3; qq -= 0.05) {
                const d = c.toDataURL("image/jpeg", qq);
                if (d.length * 0.75 <= 400000) return [d, c2.toDataURL("image/jpeg", 0.92), c.width, c.height, qq];
            }
            return null;
        },
        { ref: url(ref), vor: url(vor), nach: url(nach), crop, tRef, tVor, tNach, zV: zahl(gVor), zN: zahl(gNach) }
    );
    fs.writeFileSync(aus, Buffer.from(r[0].split(",")[1], "base64"));
    if (refAus) fs.writeFileSync(refAus, Buffer.from(r[1].split(",")[1], "base64"));
    console.log(aus, r[2] + "×" + r[3], "q", r[4].toFixed(2), fs.statSync(aus).size, "B");
    await b.close();
})();
