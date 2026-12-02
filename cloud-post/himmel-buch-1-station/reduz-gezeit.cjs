const w = JSON.parse(require("fs").readFileSync(process.argv[2], "utf8"));
const R = (v) => (Number.isFinite(v) ? Math.round(v * 1000) / 1000 : null);
const mond = w.mond.filter(Number.isFinite), spanne = Math.max(...mond) - Math.min(...mond);
// die Hülle wie die Station: die doppelte Amplitude der halbtägigen Welle je 25-h-Fenster (kleinste Quadrate, ω = 2π / 12,42 h)
const P = (w.pegel || []).filter(Number.isFinite), F = 25, hubJe = [], om = (2 * Math.PI) / 12.42;
const det3 = (M) => M[0][0] * (M[1][1] * M[2][2] - M[1][2] * M[2][1]) - M[0][1] * (M[1][0] * M[2][2] - M[1][2] * M[2][0]) + M[0][2] * (M[1][0] * M[2][1] - M[1][1] * M[2][0]);
for (let i = 0; i + F <= P.length; i++) {
  const A = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], v = [0, 0, 0];
  for (let j = i; j < i + F; j++) { const f = [1, Math.cos(om * j), Math.sin(om * j)]; for (let a = 0; a < 3; a++) { v[a] += P[j] * f[a]; for (let b = 0; b < 3; b++) A[a][b] += f[a] * f[b]; } }
  const D = det3(A), x = [1, 2].map((k) => det3(A.map((z, a) => z.map((q, b) => (b === k ? v[a] : q)))) / D);
  hubJe.push(2 * Math.hypot(x[0], x[1]));
}
const [hMax, hMin] = hubJe.length ? [Math.max(...hubJe), Math.min(...hubJe)] : [NaN, NaN];
const mitte = (hMax + hMin) / 2, steigt = [];
for (let i = 1, unten = false; i < hubJe.length; i++) {
  if (hubJe[i - 1] < mitte - 0.1) unten = true;
  if (unten && hubJe[i - 1] < mitte && hubJe[i] >= mitte) { const [a, b] = [hubJe[i - 1] - mitte, hubJe[i] - mitte]; steigt.push((i - 1 + a / (a - b) + F / 2) / 24); unten = false; }
}
const springNipp = steigt.length >= 2 ? (steigt[steigt.length - 1] - steigt[0]) / (steigt.length - 1) : null;
// Spring-Tage: Maxima der Hülle je Halbmonat
const spring = []; for (let s = 0; s + 24 * 14 <= hubJe.length; s += 24 * 14) { let b = s; for (let i = s; i < s + 24 * 14; i++) if (hubJe[i] > hubJe[b]) b = i; spring.push(R((b + F / 2) / 24)); }
console.log(JSON.stringify({ tage: R((P.length - 1) / 24), stunden: P.length, phasenSpanne: R(spanne), springNippTage: R(springNipp), durchgaenge: steigt.length, steigt: steigt.map(R), hubSpringM: R(hMax), hubNippM: R(hMin), springTage: spring, kuesteHubMax: R(Math.max(...w.kuesteHub)), abstandKm: w.abstandKm }));
