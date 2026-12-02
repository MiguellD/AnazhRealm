// luecke-zeuge.cjs <zerlege-linse.cjs> — NUR LOKAL (nie committet): lueckeRuhe legt je Paar Gang- und Ruhe-Bild nach window.__lueckeBilder
const fs = require("fs"), f = process.argv[2]; let s = fs.readFileSync(f, "utf8");
const a = "const L = __lueckeKacheln({ W: lueckeBahn.W, H: lueckeBahn.H, u8: x.a }, { W: lueckeBahn.W, H: lueckeBahn.H, u8: await lueckeSchuss() });";
if (s.split(a).length !== 2) throw new Error("Anker");
s = s.replace(a, "const B0 = await lueckeSchuss(); const L = __lueckeKacheln({ W: lueckeBahn.W, H: lueckeBahn.H, u8: x.a }, { W: lueckeBahn.W, H: lueckeBahn.H, u8: B0 }); (window.__lueckeBilder = window.__lueckeBilder || []).push({ n: x.n, weg: x.weg, luecke: L.luecke, kachel: L.kachel, mittel: L.mittel, a: x.a, b: B0 });");
fs.writeFileSync(f, s); console.log("zeuge ok");
