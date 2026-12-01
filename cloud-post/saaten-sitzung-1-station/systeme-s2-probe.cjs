// L2 S2: über N Saaten das System des Heim-Sterns (welt-licht kosmos + kosmosSystem, die Quelle des Himmels): Planeten, Fels innen der
// Schneegrenze, und die Stabilität — je Nachbar-Paar der Abstand in gegenseitigen Hill-Radien Δ (Chambers et al. 1996); stabil über 10⁹ a: Δ ≥ 10
const R = process.argv[2], N = +process.argv[3] || 1000;
global.window = globalThis; global.self = globalThis;
const STUB = new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : STUB), construct: () => STUB, apply: () => STUB }); globalThis.THREE = STUB; for (const f of ["foundry-core.js", "welt-licht.js"]) require("vm").runInThisContext(require("fs").readFileSync(R + "/" + f, "utf8"), { filename: f });
const WL = globalThis.__weltLicht;
const ME = 3.003e-6; // Erdmasse in Sonnenmassen
let stabil = 0, nMin = 99, nMax = 0, schneeOk = 0, dMin = Infinity; const t0 = Date.now(); const hist = {};
for (let i = 1; i <= N; i++) {
  const K = WL.kosmos("kosmos-systeme-" + i, { jahrTage: 365.256 });
  const S = WL.kosmosSystem(K, K.heim.i);
  const P = S.planeten; nMin = Math.min(nMin, P.length); nMax = Math.max(nMax, P.length); hist[P.length] = (hist[P.length] || 0) + 1;
  let ok = true;
  for (let j = 1; j < P.length; j++) {
    const a1 = P[j - 1].a, a2 = P[j].a, m = (P[j - 1].masse + P[j].masse) * ME;
    const rh = Math.cbrt(m / (3 * S.masse)) * (a1 + a2) / 2, d = (a2 - a1) / rh;
    dMin = Math.min(dMin, d); if (d < 10 - 1e-9) ok = false;
  }
  if (ok) stabil++;
  if (P.every((p) => p.art === "fels" || p.a >= S.schnee)) schneeOk++;
}
console.log(`${N} Saaten: Planeten ${nMin}–${nMax} (${JSON.stringify(hist)}), Schneegrenze trennt ${schneeOk}, Hill-stabil (Δ ≥ 10) ${stabil} = ${(100 * stabil / N).toFixed(1)} %, kleinstes Δ ${dMin.toFixed(2)} · ${Date.now() - t0} ms`);
