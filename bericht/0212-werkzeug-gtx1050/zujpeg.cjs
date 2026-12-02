// PNG → JPEG ≤ 400 KB über die Leinwand einer Seite (kein Bild-Paket): node zujpeg.cjs ein.png aus.jpg
const pp = require("C:/mess/m924/node_modules/puppeteer");
const fs = require("fs");
(async () => {
    const b = await pp.launch({ headless: "new", args: ["--no-sandbox"] });
    const p = await b.newPage();
    for (let i = 2; i < process.argv.length; i += 2) {
        const ein = "data:image/png;base64," + fs.readFileSync(process.argv[i]).toString("base64");
        const r = await p.evaluate(async (src) => {
            const im = new Image(); im.src = src; await im.decode();
            const c = document.createElement("canvas"); c.width = im.width; c.height = im.height;
            c.getContext("2d").drawImage(im, 0, 0);
            for (let q = 0.9; q > 0.3; q -= 0.05) { const d = c.toDataURL("image/jpeg", q); if (d.length * 0.75 <= 400000) return [d, q, im.width, im.height]; }
            return null;
        }, ein);
        fs.writeFileSync(process.argv[i + 1], Buffer.from(r[0].split(",")[1], "base64"));
        console.log(process.argv[i + 1], r[2] + "×" + r[3], "q", r[1].toFixed(2), fs.statSync(process.argv[i + 1]).size, "B");
    }
    await b.close();
})();
