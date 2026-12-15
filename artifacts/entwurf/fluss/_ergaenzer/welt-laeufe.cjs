// Die Läufe der WELT (Heimat, die Saaten der Gelände-Linse): gelaende-core `flussLaeufe` in einer vm, je Glied
// { A (m²), S (Sohlen-Gefälle, m/m), D50 (kornBett, m), Wbank (flussBreite, m), breite (°), k (Ebene) } — der Satz der Welt, den die
// Bindung liest. Schreibt nichts.  require("./welt-laeufe.cjs")(wurzel, { halb, saaten })
const fs = require("fs"), path = require("path");
module.exports = function weltLaeufe(wurzel, o = {}) {
    const lies = (d) => fs.readFileSync(path.join(wurzel, d), "utf8");
    const H = require(path.join(wurzel, "scripts/lib/asset-worker-harness.cjs"));
    const c = H.kernAusText([lies("vendor/simplex-noise.js"), lies("samen-core.js"), lies("planet-core.js"), lies("gelaende-core.js")]);
    const G = c.__gelaendeCore, Rausch = c.SimplexNoise, g = G.GRUND;
    const halb = o.halb || 3072, saaten = o.saaten || ["anazh-realm-seed", "w-sweepalpha0001-aaaaaa", "w-sweepbeta00002-bbbbbb"];
    const og = G.ortGesetz(null), kh = og.klimaHeute;
    const glieder = [];
    for (const saat of saaten) {
        const L = G.lageAus({ seed: saat, baseHeight: g.basis, waterLevel: g.basis - g.meerUnterBasis, ort: null, erbgut: { terme: G.erbgutNormal(undefined), wildnis: 1 }, regionSize: g.kachel }, Rausch); // prettier-ignore
        const laeufe = G.flussLaeufe(L, -halb, -halb, halb, halb, 16);
        for (const l of laeufe)
            for (const gl of l.glieder) {
                const len = Math.max(1, gl.bahn && gl.bahn.length > 1 ? gl.bahn[gl.bahn.length - 1].s : Math.hypot(gl.bx - gl.ax, gl.bz - gl.az));
                const sehne = Math.max(1, Math.hypot(gl.bx - gl.ax, gl.bz - gl.az));
                if (!(gl.A > 0)) continue;
                glieder.push({
                    saat, k: l.k, ende: l.ende, A: gl.A,
                    S: Math.max(0, gl.ba - gl.bb) / sehne, // das Talgefälle (über die Sehne, wie der Kern S als Talgefälle liest)
                    Sbahn: Math.max(0, gl.ba - gl.bb) / len,
                    sin: len / sehne,
                    D50: G.kornBett(gl.A) / 1000,
                    Wbank: G.flussBreite(gl.A),
                    meer: l.ende === "meer" ? 1 : 0,
                    y: gl.bb - (L.waterLevel || 0),
                });
            }
    }
    return { G, glieder, spendeMmJahr: kh.spendeMm, niederschlagMm: kh.niederschlagMm, tSommer: kh.sommer, tWinter: kh.winter, PEGEL: G.PEGEL };
};
if (require.main === module) {
    const t = Date.now(), W = module.exports(process.argv[2] || path.resolve(__dirname, "../../../.."));
    const q = (a, f) => { const v = a.map(f).sort((x, y) => x - y); return [v[0], v[v.length >> 1], v[v.length - 1]].map((x) => +x.toPrecision(3)).join(" / "); };
    console.log(`${W.glieder.length} Glieder der Welt in ${Date.now() - t} ms · Spende ${W.spendeMmJahr} mm/a · Niederschlag ${W.niederschlagMm} mm/a`);
    console.log("A km² " + q(W.glieder, (g) => g.A / 1e6) + " · S " + q(W.glieder, (g) => g.S) + " · D50 mm " + q(W.glieder, (g) => g.D50 * 1000) + " · Wbank m " + q(W.glieder, (g) => g.Wbank) + " · sin " + q(W.glieder, (g) => g.sin));
    console.log("Ebenen", [0, 1].map((k) => k + ": " + W.glieder.filter((g) => g.k === k).length).join(" · "), "· ins Meer", W.glieder.filter((g) => g.meer).length);
}
