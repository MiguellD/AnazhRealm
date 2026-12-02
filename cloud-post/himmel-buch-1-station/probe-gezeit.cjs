// Probe des Kandidaten gezeiten#2: der MEER-Block und der S2-Teil des w-Blocks (ohne Windstau) im gebooteten Spiel
const fs = require("fs");
const { statikServer, starteBrowser, nullRenderer, ortZug, booteWelt, hauptLauf } = require("/home/user/AnazhRealm/scripts/lib/welt-boot.cjs");
const src = fs.readFileSync(process.argv[2], "utf8");
const i0 = src.indexOf('const GZ = "planet.wasser.gezeiten"');
const m0 = src.indexOf("const MEER = `", i0) + "const MEER = `".length;
const MEER = src.slice(m0, src.indexOf("`;", m0));
const w0 = src.indexOf("H.seite(MEER + `", i0) + "H.seite(MEER + `".length;
let W = src.slice(w0, src.indexOf("`);", w0));
W = W.slice(0, W.indexOf("const wAlt")) + "return { meer: true, mond, pegel: typeof pegel === 'undefined' ? null : pegel, kuesteHub: kuesteHub.map(([a, b]) => R(b - a)), abstandKm: m.abstandKm };";
const port = 8772;
const server = statikServer({ root: "/home/user/AnazhRealm", keinCache: true });
hauptLauf(async () => {
  await server.lausche(port);
  const browser = await starteBrowser({ art: "standard", headless: true, frist: 600000 });
  const page = await browser.newPage();
  await nullRenderer(page);
  await ortZug(page, "genesis");
  await page.goto(`http://127.0.0.1:${port}/index.html`, { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: "domcontentloaded", timeout: 60000 });
  const b = await booteWelt(page); console.log("boot", JSON.stringify(b));
  const t0 = Date.now();
  const z = await page.evaluate(async (code) => {
    const r = window.anazhRealm;
    try { return await new Function("r", "return (async () => {" + code + "})()")(r); } catch (x) { return { fehler: String(x && x.stack || x).slice(0, 600) }; }
  }, MEER + W);
  z.ms = Date.now() - t0;
  fs.writeFileSync(process.argv[3], JSON.stringify(z));
  console.log("ms", z.ms, z.fehler || "", "pegel", z.pegel && z.pegel.length, "mond", JSON.stringify(z.mond));
  await browser.close(); process.exit(0);
});
