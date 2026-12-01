const w = JSON.parse(require("fs").readFileSync(process.argv[2], "utf8"));
const R = (v) => (Number.isFinite(v) ? Math.round(v * 1000) / 1000 : null);
const mond = w.mond.filter(Number.isFinite), spanne = Math.max(...mond) - Math.min(...mond);
const P = (w.pegel || []).filter(Number.isFinite), F = 25, hubJe = [];
for (let i = 0; i + F <= P.length; i++) { const t = P.slice(i, i + F); hubJe.push(Math.max(...t) - Math.min(...t)); }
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
