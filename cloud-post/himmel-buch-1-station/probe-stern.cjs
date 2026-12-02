const fs = require("fs");
const { statikServer, starteBrowser, nullRenderer, ortZug, booteWelt, hauptLauf } = require("/home/user/AnazhRealm/scripts/lib/welt-boot.cjs");
const src = fs.readFileSync(process.argv[2], "utf8");
const i = src.indexOf('leiter: "planet.kosmos.sternhimmel"');
const a = src.indexOf("L.ev(\n                    `", i) + "L.ev(\n                    `".length;
const e = src.indexOf("`,\n                    60", a);
const BSC5_N = [[3, 174], [4, 518], [5, 1630], [6, 5080], [6.5, 8404]], BSC5_GRENZE = 6.5, RUECK = { schritt: 3, halte: 260, lauf: 6 };
const body = new Function("BSC5_N", "BSC5_GRENZE", "RUECK", "return `" + src.slice(a, e) + "`")(BSC5_N, BSC5_GRENZE, RUECK);
const server = statikServer({ root: "/home/user/AnazhRealm", keinCache: true });
hauptLauf(async () => {
  await server.lausche(8771);
  const browser = await starteBrowser({ art: "standard", headless: true, frist: 600000 });
  const page = await browser.newPage();
  await nullRenderer(page);
  await ortZug(page, "genesis");
  await page.goto("http://127.0.0.1:8771/index.html", { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: "domcontentloaded", timeout: 60000 });
  const b = await booteWelt(page); console.log("boot", JSON.stringify(b));
  const t0 = Date.now();
  const z = await page.evaluate(async (code) => {
    const r = window.anazhRealm;
    for (let k = 0; k < 300 && !r.state.starField; k++) { try { r._tickBootFernDeko(); } catch (x) {} await new Promise((f) => setTimeout(f, 50)); }
    if (!r.state.starField) try { r._buildStarField(); } catch (x) { return { fehler: "bau: " + x.message }; }
    try { return await new Function("r", "return (async () => {" + code + "})()")(r); } catch (x) { return { fehler: String(x && x.stack || x).slice(0, 600) }; }
  }, body);
  z.ms = Date.now() - t0;
  console.log(JSON.stringify(z));
  await browser.close(); return 0;
});
