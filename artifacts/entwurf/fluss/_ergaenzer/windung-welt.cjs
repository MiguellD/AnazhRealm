// Die falschen Mäander-Lehren an den Läufen der Welt: Alter, Korn, M, b, sinT, Ist — node windung-welt.cjs [jede]
const fs = require("fs"), path = require("path");
const s = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const ka = s.indexOf("// KERN-ANFANG"), we = s.indexOf("// WELT-ENDE");
const { WELT } = new Function(s.slice(ka, we) + "\n;return { KERN, WELT };")();
const K = WELT.KERN, jede = +process.argv[2] || 5, wurzel = path.join(__dirname, "..", "..", "..", "..");
const W = require("./welt-laeufe.cjs")(wurzel);
const sätze = W.glieder.filter((_, i) => i % jede === 0);
const hash = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) % 9999 + 1; };
const satz = (g, i) => ({ koerper: "erde", saat: hash(g.saat + ":" + i), einzugKm2: g.A / 1e6, gefaelle: g.S, kornM: g.D50, auenM: W.G.auenBreite(g.k, g.A, 1), sohleUeberMeerM: g.y, breite: 48, spendeMm: W.spendeMmJahr, niederschlagMm: W.niederschlagMm, tJahrC: (W.tSommer + W.tWinter) / 2, decke: 1, eis: 0, weltJahr: 2018, landnutzung: 1, saison: (i * 0.137) % 1, stunde: (i * 0.291) % 1 }); // prettier-ignore
const reihen = {};
sätze.forEach((g, i) => {
  const R = WELT.rechne(satz(g, i)), p = R.p, d = K.derive(p), Z = K.kontext(p).Z, ch = Z.chans[0], zl = Math.max(0.15, Math.min(d.Btw / 2 - 0.65, d.Wdw / 2 - 3)); let an = 0, nn = 0; for (let q = 0; q < ch.n; q++) if (Math.abs(ch.x[q]) < 30) { nn++; if (Math.abs(ch.z[q]) > zl - 0.5) an++; } const rand = +(an / Math.max(1, nn)).toFixed(2);
  for (const l of K.lehren(p)) {
    if (!/^(Windung|Mäander|Krümmung)/.test(l.name)) continue;
    const n = l.name.split(" ")[0], r = (reihen[n] = reihen[n] || { wahr: [], falsch: [] });
    r[l.wahr ? "wahr" : "falsch"].push({ i, alter: Math.round(R.alterA), D: +(p.D50 * 1000).toFixed(2), M: +p.M.toFixed(1), b: +d.b.toFixed(2), sinT: +d.sinT.toFixed(2), btal: +p.btal.toFixed(1), rand, ist: +(+l.ist).toFixed(2) });
  }
});
for (const [n, r] of Object.entries(reihen)) {
  console.log(`${n}: wahr ${r.wahr.length} · falsch ${r.falsch.length}`);
  const sand = (x) => x.D < 2;
  console.log(`  falsch Sand ${r.falsch.filter(sand).length} · Kies ${r.falsch.filter((x) => !sand(x)).length} · wahr Sand ${r.wahr.filter(sand).length} · Kies ${r.wahr.filter((x) => !sand(x)).length}`);
  const rq = (L) => L.map((x) => x.rand).sort((a, b) => a - b); const med = (L) => L.length ? rq(L)[L.length >> 1] : 0; console.log(`  Rand-Anteil Median falsch ${med(r.falsch)} · wahr ${med(r.wahr)} · falsch mit Rand >= 0,1: ${r.falsch.filter((x) => x.rand >= 0.1).length} · wahr Sand mit Rand >= 0,1: ${r.wahr.filter((x) => x.D < 2 && x.rand >= 0.1).length}`); console.log("  " + r.falsch.slice(0, 8).map((x) => JSON.stringify(x)).join("\n  "));
}
