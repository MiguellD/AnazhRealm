// DER SPIEGEL AM KOPF (ergaenzer-fluss 17.12.): je Glied der Welt (gelaende-core flussLaeufe, drei Saaten) die Seite (WELT.rechne →
// KERN.derive) gegen das Buch von heute — flussForm (Parker et al. 2007), flussAbflussVoll, kornSohle, windungSchumm → maeanderStufe
// (Schumm 1963, die Windung von segmentNeu ohne die Grenze der Aue) — und die Bahn der Welt (Bogen/Sehne). Dazu die Würfe von
// flussQuerWelt je Lage und der samen-core-Spiegel über die 64 Sätze der Matrix. Schreibt nichts.
// node spiegel-kopf.cjs [wurzel]
const fs = require("fs"), path = require("path");
const wurzel = process.argv[2] || path.resolve(__dirname, "../../../..");
const lies = (d) => fs.readFileSync(path.join(wurzel, d), "utf8");
const H = require(path.join(wurzel, "scripts/lib/asset-worker-harness.cjs"));
const c = H.kernAusText([lies("vendor/simplex-noise.js"), lies("samen-core.js"), lies("planet-core.js"), lies("gelaende-core.js")]);
const G = c.__gelaendeCore, Rausch = c.SimplexNoise, g = G.GRUND;
const s = lies("artifacts/entwurf/fluss/index.html");
const ka = s.indexOf("// KERN-ANFANG"), we = s.indexOf("// WELT-ENDE");
const { KERN, WELT } = new Function(s.slice(ka, we) + "\n;return { KERN, WELT };")();
const J0 = (x) => { let a = 0, t = 1; for (let k = 0; k < 30; k++) { a += t; t *= -(x * x) / 4 / ((k + 1) * (k + 1)); } return a; };
const glatt = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const M = G.MAEANDER;
const bogenBuch = (w) => {
    const S = w.gefaelle, A = w.einzugKm2 * 1e6, voll = 1 - glatt(M.gefaelleVoll, M.gefaelleNull, S);
    const oP = G.maeanderStufe(G.windungSchumm(G.kornSohle(w.spendeMm, A, S), w.tJahrC, w.niederschlagMm));
    const o = Math.round(oP * (M.gestreckt + (1 - M.gestreckt) * voll));
    return 1 / J0((M.omega * o) / M.stufen);
};
const halb = 3072, saaten = ["anazh-realm-seed", "w-sweepalpha0001-aaaaaa", "w-sweepbeta00002-bbbbbb"];
const og = G.ortGesetz(null), kh = og.klimaHeute;
const r = { breite: [], tiefe: [], korn: [], abfluss: [], windung: [], bahn: [], bahnSeite: [], lambda: [], gestellt: [], tauBuch: [] }, klein = [];
const wuerfe = [];
let n = 0;
for (const saat of saaten) {
    const L = G.lageAus({ seed: saat, baseHeight: g.basis, waterLevel: g.basis - g.meerUnterBasis, ort: null, erbgut: { terme: G.erbgutNormal(undefined), wildnis: 1 }, regionSize: g.kachel }, Rausch); // prettier-ignore
    try { if (typeof G.flussQuer === "function") G.flussQuer(L); else wuerfe.push(saat + ": flussQuer nicht exportiert"); } catch (e) { wuerfe.push(saat + ": " + e.message); } // prettier-ignore
    for (const l of G.flussLaeufe(L, -halb, -halb, halb, halb, 16))
        for (const gl of l.glieder) {
            if (!(gl.A > 0)) continue;
            const sehne = Math.max(1, Math.hypot(gl.bx - gl.ax, gl.bz - gl.az));
            const len = gl.bahn && gl.bahn.length > 1 ? gl.bahn[gl.bahn.length - 1].s : sehne;
            const S = Math.min(0.15, Math.max(1e-5, Math.max(0, gl.ba - gl.bb) / sehne));
            const w = { einzugKm2: gl.A / 1e6, gefaelle: S, kornM: G.kornBett(L, gl.A, S) / 1000, auenM: G.auenBreite(0, gl.A, 1), spendeMm: kh.spendeMm, niederschlagMm: kh.niederschlagMm, tJahrC: (kh.sommer + kh.winter) / 2, decke: og.wuchs.decke, eis: 0, landnutzung: 0, saat: 7 }; // prettier-ignore
            const R = WELT.rechne(w), p = R.p, d = KERN.derive(p);
            const Qbf = G.flussAbflussVoll(w.spendeMm, gl.A), ff = G.flussForm(Qbf, S);
            r.breite.push(d.w / ff.w);
            r.tiefe.push(d.h / ff.h);
            r.korn.push(p.D50 / (G.kornSohle(w.spendeMm, gl.A, S) / 1000));
            r.gestellt.push(R.gestellt);
            r.abfluss.push(p.Q / Qbf);
            const bb = bogenBuch(w);
            r.windung.push(d.sinT / bb);
            r.bahn.push(len / sehne / bb);
            r.bahnSeite.push(d.sinT / (len / sehne));
            r.lambda.push(d.lamMeander / (M.lambdaBreiten * ff.w));
            // das Korn des Buchs ungestellt im Kern: τ*/τ*c (Parker 1978: bordvoll 1,2–2; die Lehre der Seite 0,9–3,5), nur alluvial (S < 0,01)
            if (S < 0.01 && w.kornM > 0.002) { const d0 = KERN.derive(Object.assign({}, p, { D50: w.kornM })); r.tauBuch.push(d0.tau / d0.tauc); } // prettier-ignore
            // die kleinen Läufe (Q bordvoll < 0,5 m³/s): die Tore des Kerns build — Kiesel d.D > 4 mm (Z. 2193), Totholz d.w > 3 m (Z. 2252)
            if (p.Q < 0.5) klein.push({ Q: p.Q, D: d.D, w: d.w, veg: p.veg });
            n++;
        }
}
const q = (a) => { const v = a.filter(Number.isFinite).sort((x, y) => x - y); return v.length ? `${v[v.length >> 1].toFixed(2)} (${v[Math.floor(v.length * 0.1)].toFixed(2)}–${v[Math.floor(v.length * 0.9)].toFixed(2)}, im Band 0,8–1,25: ${v.filter((x) => x >= 0.8 && x <= 1.25).length}/${v.length})` : "—"; }; // prettier-ignore
console.log(`${n} Glieder der Welt · Spende ${kh.spendeMm} mm/a · Median (P10–P90)`);
for (const k of Object.keys(r)) console.log(`  ${k}: ${q(r[k])}`);
{ const k = klein, md = (f) => { const v = k.map(f).sort((a, b) => a - b); return v.length ? `${v[v.length >> 1].toPrecision(3)} (${v[0].toPrecision(3)}–${v[v.length - 1].toPrecision(3)})` : "—"; }; console.log(`  klein (Q < 0,5): ${k.length} Glieder · Q ${md((x) => x.Q)} · D ${md((x) => x.D)} · w ${md((x) => x.w)} · veg ${md((x) => x.veg)} · Kiesel-Tor D > 4 mm offen ${k.filter((x) => x.D > 0.004).length} · Holz-Tor w > 3 m und veg > 0,25 offen ${k.filter((x) => x.w > 3 && x.veg > 0.25).length}`); } // prettier-ignore
{ const v = r.tauBuch; console.log(`  tauBuch im Band 0,9–3,5: ${v.filter((x) => x >= 0.9 && x <= 3.5).length}/${v.length} · unter 0,9: ${v.filter((x) => x < 0.9).length} · über 3,5: ${v.filter((x) => x > 3.5).length}`); } // prettier-ignore
console.log(`flussQuerWelt wirft an ${wuerfe.length} von ${saaten.length} Lagen` + (wuerfe.length ? ":\n  " + wuerfe.join("\n  ") : ""));
// der Spiegel der Seite über die 64 Sätze (samen-core entwurfSpiegel) — dieselbe Rechnung wie die Matrix
const SC = [c.__samenCore, c.samenCore, c.SamenCore, c].find((x) => x && typeof x.entwurfSpiegel === "function");
if (SC) {
    const B = { "gelaende-core.js": G };
    const sp = SC.entwurfSpiegel(SC.entwurfEinKern({ KERN, WELT }), B, SC.entwurfSpiegelSaetze(WELT.GROESSEN));
    const f = (b) => (b ? `${b.med.toPrecision(3)} (${b.q05.toPrecision(3)}–${b.q95.toPrecision(3)})` : "—");
    console.log(`samen-core entwurfSpiegel: ${sp.gemessen} von ${sp.genannt} gemessen über ${sp.saetze} Sätze; heben offen ${sp.teile.filter((t) => t.urteil === "heben").length}`); // prettier-ignore
    for (const t of sp.teile) console.log(`  [${t.urteil}] ${t.gesetz}: ${t.stand}${t.fehler ? " — " + t.fehler : ""}${t.verhaeltnis ? " · Entwurf/Buch " + f(t.verhaeltnis) : ""}`); // prettier-ignore
    // die Sätze, an denen eine gelesene Zeile vom Buch abweicht (> 25 %): welche Größe trägt den Abstand
    const saetze = SC.entwurfSpiegelSaetze(WELT.GROESSEN), spR = SC.entwurfSpiegel(SC.entwurfEinKern({ KERN, WELT }), B, saetze, { reihe: true });
    for (const t of spR.teile.filter((t) => t.urteil === "lesen" && t.reihe && t.verhaeltnis && Math.abs(t.verhaeltnis.med - 1) > 0.1)) {
        const ab = t.reihe.entwurf.map((e, i) => [i, e / t.reihe.buch[i]]).filter(([, v]) => Number.isFinite(v) && Math.abs(v - 1) > 0.25).slice(0, 3);
        for (const [i, v] of ab) { const w = saetze[i]; console.log(`    ${t.gesetz} Satz ${i}: ${v.toPrecision(3)} · A ${w.einzugKm2} km² · S ${w.gefaelle} · korn ${w.kornM} · spende ${w.spendeMm} · N ${w.niederschlagMm} · T ${w.tJahrC} · eis ${w.eis} · nutz ${w.landnutzung}`); } // prettier-ignore
    }
} else console.log("entwurfSpiegel nicht am Kern-Objekt: " + Object.keys(c).filter((k) => /samen/i.test(k)).join(","));
