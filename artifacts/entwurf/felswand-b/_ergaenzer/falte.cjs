// Falten der Haut: Dreiecke, deren Flächennormale gegen die Normale ihrer Ecken steht (die Fläche faltet sich über sich selbst)
const fs = require('fs'), path = require('path'); const S = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const cut = (a, e) => S.slice(S.indexOf(a), S.indexOf(e) + e.length);
const K = new Function(cut('// KERN-ANFANG', '// KERN-ENDE') + '\nreturn { derive, build, TYPEN, EINSTELLUNG, kachelIndex };')();
const I = K.kachelIndex(), NI = 32 * 32 * 6;
for (const [typ, h] of [['Kalk-Grosswand', 19], ['Kalk-Grosswand', 73], ['Kalk-Grosswand', 650], ['Granit-Bigwall', 900]]) {
  const p = { ...K.EINSTELLUNG.p, ...K.TYPEN[typ], hoehe: h }; const D = K.derive(p);
  const b = K.build(p, { cx: -26, cy: 12.9, cz: 48 * h / 19, pix: 2 * Math.tan(25 * Math.PI / 180) / 720 }, true);
  let n = 0, f = 0, fOben = 0, nOben = 0;
  for (const s of b.schichten) if (s.art === 'kacheln') for (const k of s.kacheln) {
    const P = k.P, N = k.N;
    for (let q = 0; q < NI; q += 3) {
      const a = I[q] * 3, c = I[q + 1] * 3, d = I[q + 2] * 3;
      const ux = P[c] - P[a], uy = P[c + 1] - P[a + 1], uz = P[c + 2] - P[a + 2], vx = P[d] - P[a], vy = P[d + 1] - P[a + 1], vz = P[d + 2] - P[a + 2];
      const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = Math.hypot(nx, ny, nz); if (l < 1e-9) continue;
      const mx = N[a] + N[c] + N[d], my = N[a + 1] + N[c + 1] + N[d + 1], mz = N[a + 2] + N[c + 2] + N[d + 2];
      const dot = (nx * mx + ny * my + nz * mz) / l / (Math.hypot(mx, my, mz) || 1);
      n++; const oben = P[a + 1] > 0.6 * D.H; if (oben) nOben++;
      if (dot < -0.2) { f++; if (oben) fOben++; }
    }
  }
  console.log(`${typ} ${h} m: Dreiecke ${n} · gefaltet ${f} (${(100 * f / n).toFixed(2)} %) · im oberen Drittel ${fOben} von ${nOben} (${(100 * fOben / Math.max(1, nOben)).toFixed(2)} %) · Stockwerke ${D.nS || '-'} · lmin-Kachel`);
}
