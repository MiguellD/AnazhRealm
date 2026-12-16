// die Form der Polster je Typ: Anteil der Moosfläche, die flach liegt (Neigung < 3°), und die steilste Kante; h(0,5 R)/H je Gründer
const lade = require("./lade.cjs"); const { KERN, WELT } = lade(process.argv[2]); const K = (WELT && WELT.KERN) || KERN;
for (const [n, T] of Object.entries(KERN.TYPEN)) {
  const p = Object.assign({}, T); delete p._art; const d = K.derive(p); const R = d.Rwerk; const N = 140, e = 2 * R / N;
  const H = []; for (let i = 0; i <= N; i++) { H[i] = []; for (let j = 0; j <= N; j++) H[i][j] = K.feld(p, -R + i * e, -R + j * e).hoehe; }
  let moos = 0, flach = 0, steil = 0, kante = 0, hmax = 0;
  for (let i = 1; i < N; i++) for (let j = 1; j < N; j++) { const h = H[i][j]; if (!(h > 0)) continue; hmax = Math.max(hmax, h); moos++;
    const gx = (H[i + 1][j] - H[i - 1][j]) / (2 * e), gz = (H[i][j + 1] - H[i][j - 1]) / (2 * e), s = Math.atan(Math.hypot(gx, gz)) * 180 / Math.PI;
    if (s < 3) flach++; if (s > 60) steil++; kante = Math.max(kante, s); }
  console.log(n.padEnd(18), "R", R.toFixed(3), "Hmax", (hmax * 1000).toFixed(1), "mm · flach<3°", (100 * flach / moos).toFixed(0) + "%", "· >60°", (100 * steil / moos).toFixed(1) + "%", "· steilste", kante.toFixed(0) + "°", "· m", d.m.toFixed(2), "· HlebMax", (d.HlebMax * 1000).toFixed(1), "mm");
}
