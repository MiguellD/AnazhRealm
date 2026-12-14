/*
 * planet-core.js — der Planet als FUNKTION f(samen, breite, laenge, zeit).
 *
 * Kern im Aufbau (Entscheid im Zweig koordination, vision/planet/ENTSCHEID, Schritte bau1–bau3): Kugel, Schollen, Schlüsselbilder, Platten, Ränder,
 * Relief, Vulkanismus, Meeresspiegel, Karte. Den Stand der Verdrahtung nennt allein die Linse ort.leser im Richter
 * (scripts/diag-planet.cjs --richter bau3); dieser Kopf trägt ihn nicht (R6: der Kern geht ohne Byte-Änderung ins Manifest).
 *
 * Stufen (nur die unterste läuft je Punkt):
 *   planetPlan(samen)          eifrig, ms, KB   Körper, Schollen, Schlüsselbilder (verstreut · versammelt · gelöst), Gruppen,
 *                                               Ozean-Platten, Nähte, Hotspots, Trapp-Ereignisse — die ganze Zeitachse.
 *   abschnitt(plan, b)         faul, Memo       Euler-Pol je Platte, Paar-Tafel (Öffnungs-Zeit), Rand-Gedächtnis bis hierher.
 *   planetScheibe(plan, t)     je Zeit          Lagen, Stätten, ω, Nachbarn, Hotspot-Ketten, Meer(t).
 *   planetPunktR(scheibe, …)   µs               Kruste → Platte → Rand → Relief → Vulkan.
 *
 * Regeln K1–K10 des Entscheids, so umgesetzt:
 *   K1 Kruste zuerst: liegt ein Punkt auf Kruste (Feld über Q − 0,06), ist seine Platte die seiner Gruppe; die Wertung der
 *      übrigen Kugel liest die Kruste (Abstand zur Kruste der Gruppe), nie umgekehrt.
 *   K2 Eine Gruppe = eine Platte je Abschnitt; Neuschnitt nur am Schlüsselbild „gelöst“.
 *   K3 Der aktive Rand liegt vorn: die Reichweite einer Kontinent-Platte ist in Fahrtrichtung die Schürze (150–450 km),
 *      nach hinten weit (gerichtete Potenz-Wertung über dem Krusten-Abstand statt einer versetzten Punkt-Stätte).
 *   K4 Nähte und erloschene aktive Ränder stehen im Rahmen ihrer Scholle, Höhe H0·(1 − e^(−a/20))·e^(−a/120).
 *   K5 Tempo-Kurve e(u) = 0,4·u + 0,6·glatt(u): am Schlüsselbild ≥ 40 % des Abschnitt-Mittels.
 *   K6 Ozean-Alter aus der Öffnung (T_offen) bzw. Rücken-Abstand / halbe Rate, weich gedeckelt; Tiefe nach GDH1.
 *   K7 Meer löst das Wasser-Volumen; Kontinent-Niveau = Bezugs-Spiegel des Zyklus + Freibord.
 *   K8 Nur Wellenlängen ≥ 32 km; fussKm schneidet Oktaven unter 2·fuss weich ab.
 *   K9 Nur + − × ÷, Math.sqrt/floor/abs/min/max/imul; Winkel-Funktionen und Exponent aus planetMathe; Zufall zählerbasiert.
 *   K10 Kein Rückfall: Regime ≠ "platten", t außerhalb der Schlüsselbilder, fehlende Felder brechen beim Namen.
 *
 * Koordinaten: Einheitsvektor (x, y, z), y = Drehachse (Nord); x = cos φ·cos λ, y = sin φ, z = cos φ·sin λ.
 * Längen km, Höhen km (wahr), Zeit Ma (0 = Gegenwart der Saat, negativ = Vergangenheit), ω in rad/Ma.
 *
 * bau3 — DIE ZEIT t: jede Abfrage nimmt die Scheibe einer Zeit in [−4 000; +1 000] Ma. Stetig über Schlüsselbilder (K5) durch den
 * Nachklang (NACHKLANG_MA, im Rahmen der Platte), Hotspot-Kegel auf dem absoluten 3,5-Ma-Takt, Kegel-Tore und Trapp-Aufbau glatt,
 * Versatz-Treppe geglättet, Nachbar-Liste über die Schablonen-Reichweite hinaus (NACHBAR_KM). Meer(t) = Volumen über der Hülle der
 * Zeit minus das Gleichgewichts-Eis (Land polwärts der Eis-Linie, EIS_DICKE_KM); Klima(t) mit Sternfluss nach Gough und dem
 * Walker-Thermostat (KLIMA.walker).
 *
 * §6 DIE BRÜCKE — was das Ort-Gesetz der Welt vom Planeten liest:
 *   planetAnker(plan, t, ortGesetz)   der Ort, an dem die heutigen Konstanten des Ort-Gesetzes wahr sind (TEMPERATUR 18 / −4 °C am
 *                                     Meer), auf Land, Küste ≤ 300 km, kein konvergenter Rand < 500 km.
 *   planetFlaeche / planetKarteVon    Spiel-(x, z) = Karten-Meter (ξ, η) der Würfel-Fläche, in deren Mitte der Anker liegt
 *                                     (x Ost, z Süd); winkeltreue Würfel-Abbildung, Krümmung nur im Vertex-Schritt des Zeichners.
 *   planetOrt(scheibe, φ, λ, ortGesetz, aus?, heimat?) → { anker, wildnis (LANDFORM_REGLER, geklemmt), meer.waterLevelM, klima (TEMPERATUR-Felder
 *                                     + spendeMm), wetter (Rahmen für wetterAt), biom, wuchs (die Pflanzen-Deckung des Klimas:
 *                                     Krautschicht und Wald, dieselbe Rechnung wie die Farbe des Atlas), eis, vulkan, rand,
 *                                     stauchung s_v, delta }. Der Ort kostet, was er fragt: 1 Relief-Punkt + das Klima (kein Feld ohne Leser).
 *   ortGesetz ist die EINE Tafel des Gelände-Kerns (gelaende-core `ortGesetz()`: kuehlungKJeM, meerUnterBasisM, regler,
 *   klimaHeute samt spendeMm im Jahr der Tafel) — kein Aufrufer baut sie nach. s_v = 0,0065 / kuehlungKJeM wird daraus GELESEN,
 *   nie kopiert.
 *   DER ORT ALS DIFFERENZ (`planetOrt().delta`): Ort − Anker, die Spende und der Wuchs als Verhältnis — am Anker jedes Feld +0,
 *   jedes Verhältnis 1. DER JAHRESZEITEN-VERTRAG: `klima.sommer` ist die WÄRMERE Jahreszeit, `klima.sommerPhase` ihre Phase —
 *   absolut am Ort und als Heimat + Δ im Leser (Sommer ≥ Winter an jedem Ort; das Δ wird zur selben Zeit des Jahres genommen).
 *   Ein Leser bildet „Heimat plus Differenz“ an der Quelle seiner Heimat-Größe, nie aus einer absoluten Zahl des Planeten.
 */
(function (root) {
  'use strict';

  const VERSION = 'planet-h2-18';

  // ── planetMathe (K9) ───────────────────────────────────────────────────────────────────────────────────
  const PI = 3.141592653589793, HALBPI = 1.5707963267948966, TAU = 6.283185307179586;
  const PIO2_1 = 1.57079632673412561417e+00, PIO2_1T = 6.07710050650619224932e-11, INV_PIO2 = 6.36619772367581382433e-01;
  const LN2_HI = 6.93147180369123816490e-01, LN2_LO = 1.90821492927058770002e-10, INV_LN2 = 1.44269504088896338700e+00;

  function sinKern(r) {
    const r2 = r * r;
    return r * (1 + r2 * (-1 / 6 + r2 * (1 / 120 + r2 * (-1 / 5040 + r2 * (1 / 362880 + r2 * (-1 / 39916800
      + r2 * (1 / 6227020800 + r2 * (-1 / 1307674368000 + r2 * (1 / 355687428096000)))))))));
  }
  function cosKern(r) {
    const r2 = r * r;
    return 1 + r2 * (-0.5 + r2 * (1 / 24 + r2 * (-1 / 720 + r2 * (1 / 40320 + r2 * (-1 / 3628800 + r2 * (1 / 479001600
      + r2 * (-1 / 87178291200 + r2 * (1 / 20922789888000 + r2 * (-1 / 6402373705728000)))))))));
  }
  function ksin(x) {
    const n = Math.floor(x * INV_PIO2 + 0.5);
    const r = (x - n * PIO2_1) - n * PIO2_1T;
    switch (n & 3) { case 0: return sinKern(r); case 1: return cosKern(r); case 2: return -sinKern(r); default: return -cosKern(r); }
  }
  function kcos(x) {
    const n = Math.floor(x * INV_PIO2 + 0.5);
    const r = (x - n * PIO2_1) - n * PIO2_1T;
    switch (n & 3) { case 0: return cosKern(r); case 1: return -sinKern(r); case 2: return -cosKern(r); default: return sinKern(r); }
  }
  const KEHR = new Float64Array(32); for (let i = 1; i < 32; i++) KEHR[i] = 1 / i;
  function pow2(k) { let p = 1, b = k < 0 ? 0.5 : 2, n = k < 0 ? -k : k; while (n) { if (n & 1) p *= b; b *= b; n >>= 1; } return p; }
  function kexp(x) {
    if (x !== x) return x;
    if (x > 709.78) return Infinity;
    if (x < -745.13) return 0;
    const k = Math.floor(x * INV_LN2 + 0.5);
    const r = (x - k * LN2_HI) - k * LN2_LO;
    let s = 1;
    for (let i = 15; i >= 1; i--) s = 1 + s * r * KEHR[i];
    if (k < -1020) return s * pow2(k + 60) * pow2(-60);
    return s * pow2(k);
  }
  // der natürliche Logarithmus für x > 0 (der Stern: L^a = kexp(a·kln L)): x = m·2^k mit m in [√½, √2], ln m = 2·atanh(z),
  // z = (m − 1)/(m + 1), |z| ≤ 0,172 — 13 Glieder der Reihe tragen 1e-17
  function kln(x) {
    if (!(x > 0)) return x === 0 ? -Infinity : NaN;
    let k = 0; while (x > 1.4142135623730951) { x *= 0.5; k++; } while (x < 0.7071067811865476) { x *= 2; k--; }
    const z = (x - 1) / (x + 1), z2 = z * z; let s = 0;
    for (let i = 12; i >= 0; i--) s = 1 / (2 * i + 1) + z2 * s;
    return k * LN2_HI + (2 * z * s + k * LN2_LO);
  }
  function katanKern(a) { const a2 = a * a; let s = 0; for (let k = 13; k >= 0; k--) s = ((k & 1) ? -1 : 1) / (2 * k + 1) + a2 * s; return a * s; }
  function katan(x) {
    if (x !== x) return x;
    const neg = x < 0; let a = neg ? -x : x;
    const inv = a > 1; if (inv) a = 1 / a;
    a = a / (1 + Math.sqrt(1 + a * a));
    a = a / (1 + Math.sqrt(1 + a * a));
    let r = 4 * katanKern(a);
    if (inv) r = HALBPI - r;
    return neg ? -r : r;
  }
  function katan2(y, x) {
    if (x > 0) return katan(y / x);
    if (x < 0) return y >= 0 ? katan(y / x) + PI : katan(y / x) - PI;
    return y > 0 ? HALBPI : (y < 0 ? -HALBPI : 0);
  }
  function kacos(x) { if (x >= 1) return 0; if (x <= -1) return PI; return katan2(Math.sqrt((1 - x) * (1 + x)), x); }

  const planetMathe = Object.freeze({ ksin, kcos, katan, katan2, kacos, kexp });

  // schnelle, deterministische Geometrie für den Punkt-Pfad (Polynom + sqrt; Fehler ≤ 2·10⁻⁸ rad bzw. 1·10⁻⁵ rad)
  function acosF(x) {
    const neg = x < 0; if (neg) x = -x; if (x > 1) x = 1;
    const r = Math.sqrt(1 - x) * (1.5707963050 + x * (-0.2145988016 + x * (0.0889789874 + x * (-0.0501743046
      + x * (0.0308918810 + x * (-0.0170881256 + x * (0.0066700901 + x * -0.0012624911)))))));
    return neg ? PI - r : r;
  }
  function atanF(z) { const z2 = z * z; return z * (0.99997726 + z2 * (-0.33262347 + z2 * (0.19354346 + z2 * (-0.11643287 + z2 * (0.05265332 + z2 * -0.01172120))))); }
  function atan2F(y, x) {
    const ax = Math.abs(x), ay = Math.abs(y);
    if (ax === 0 && ay === 0) return 0;
    let r = ax >= ay ? atanF(ay / ax) : HALBPI - atanF(ax / ay);
    if (x < 0) r = PI - r;
    return y < 0 ? -r : r;
  }
  function glatt(a, b, x) { let t = (x - a) / (b - a); t = t < 0 ? 0 : (t > 1 ? 1 : t); return t * t * (3 - 2 * t); }
  function gauss(d, s) { const u = d / s; return u * u > 40 ? 0 : kexpS(-0.5 * u * u); }
  // kurzer Exponent für Höhen (x ≤ 0): 9 Glieder nach Bereichs-Reduktion, 2^k aus Tafel; Fehler ≤ 1·10⁻⁹ relativ
  const P2N = new Float64Array(80); P2N[0] = 1; for (let i = 1; i < 80; i++) P2N[i] = P2N[i - 1] * 0.5;
  function kexpS(x) {
    if (x < -50) return 0;
    if (x > 0) return kexp(x);
    const k = Math.floor(x * INV_LN2 + 0.5), r = (x - k * LN2_HI) - k * LN2_LO;
    const s = 1 + r * (1 + r * (KEHR[2] + r * (KEHR[6] + r * (KEHR[24] * 1 + r * (1 / 120 + r * (1 / 720 + r * (1 / 5040 + r * (1 / 40320 + r / 362880))))))));
    return k > 0 ? s * 2 : s * P2N[-k];
  }

  // ── Zufall (zählerbasiert) ──────────────────────────────────────────────────────────────────────────────
  // E1: der Zufall am Ort liegt im Samen-Kern — `planetHash` ist lowbias32 über den EINEN Text-Hash (`mischeLowbias(samenHash)`),
  // `planetZufall` die Art `samenOrt.planet`; je Ruf am globalen Namen gelesen, fehlt der Kern, bricht der Ruf beim Namen.
  function samenKern() {
    const S = root.__samenCore;
    if (!S || !S.samenOrt) throw new Error('planet-core: der Samen-Kern fehlt (samen-core.js lädt vor planet-core.js)');
    return S;
  }
  function planetHash(samen) {
    if (typeof samen !== 'string') throw new Error('planetHash: samen muss ein String sein');
    const S = samenKern();
    return S.mischeLowbias(S.samenHash(samen));
  }
  function planetZufall(k, a, b, c) {
    return samenKern().samenOrt.planet(k, a, b, c);
  }

  // ── Gradienten-Rauschen 3D (quintisch, 16 Gradienten), mittelwertfrei ───────────────────────────────────
  // G3.7 die 16 Gradienten als Tafel statt Verzweigung (vorher 29 % der Punkt-Zeit in der Sprung-Tafel): je Gradient genau zwei
  // Einträge ±1, der dritte 0. Bytes gleich: ±1·x ist exakt, die Null-Spalte addiert ±0 zu einer Summe, die nie −0 ist (Bruchteile
  // fx ≥ +0, fx − 1 < 0; x + (−x) ergibt +0) — dieselbe Summe wie der Zweig (case 0: x + y … default: −y − z).
  const GRX = new Float64Array([1, -1, 1, -1, 1, -1, 1, -1, 0, 0, 0, 0, 1, 0, -1, 0]);
  const GRY = new Float64Array([1, 1, -1, -1, 0, 0, 0, 0, 1, -1, 1, -1, 1, -1, 1, -1]);
  const GRZ = new Float64Array([0, 0, 0, 0, 1, 1, -1, -1, 1, 1, -1, -1, 0, 1, 0, -1]);
  function gr(h, x, y, z) { const i = h & 15; return GRX[i] * x + GRY[i] * y + GRZ[i] * z; }
  function hzFertig(h0) {
    let h = h0 | 0;
    h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12; h = Math.imul(h, 0x297a2d39); h ^= h >>> 15;
    return h;
  }
  function rausch(seed, x, y, z) {
    const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z);
    const fx = x - ix, fy = y - iy, fz = z - iz;
    const u = fx * fx * fx * (fx * (fx * 6 - 15) + 10), v = fy * fy * fy * (fy * (fy * 6 - 15) + 10), w = fz * fz * fz * (fz * (fz * 6 - 15) + 10);
    // G3.7 die Gitter-Produkte von hz je Achse einmal (dieselben Math.imul, dieselbe Verknüpfung, dieselben Bytes)
    const X0 = Math.imul(ix, 0x8da6b343), X1 = Math.imul(ix + 1, 0x8da6b343), Y0 = Math.imul(iy, 0xd8163841), Y1 = Math.imul(iy + 1, 0xd8163841);
    const Z0 = Math.imul(iz, 0xcb1ab31f) ^ seed, Z1 = Math.imul(iz + 1, 0xcb1ab31f) ^ seed;
    const a0 = gr(hzFertig(X0 ^ Y0 ^ Z0), fx, fy, fz), a1 = gr(hzFertig(X1 ^ Y0 ^ Z0), fx - 1, fy, fz);
    const b0 = gr(hzFertig(X0 ^ Y1 ^ Z0), fx, fy - 1, fz), b1 = gr(hzFertig(X1 ^ Y1 ^ Z0), fx - 1, fy - 1, fz);
    const c0 = gr(hzFertig(X0 ^ Y0 ^ Z1), fx, fy, fz - 1), c1 = gr(hzFertig(X1 ^ Y0 ^ Z1), fx - 1, fy, fz - 1);
    const d0 = gr(hzFertig(X0 ^ Y1 ^ Z1), fx, fy - 1, fz - 1), d1 = gr(hzFertig(X1 ^ Y1 ^ Z1), fx - 1, fy - 1, fz - 1);
    const ab = (a0 + u * (a1 - a0)) + v * ((b0 + u * (b1 - b0)) - (a0 + u * (a1 - a0)));
    const cd = (c0 + u * (c1 - c0)) + v * ((d0 + u * (d1 - d0)) - (c0 + u * (c1 - c0)));
    return (ab + w * (cd - ab)) * 0.7;
  }
  // fBm in Kilometern auf der Kugel: Oktaven von lamMax bis zur Schnitt-Wellenlänge lamCut (weich), Faktor 2,03 je Oktave.
  function fbmKm(seed, x, y, z, R, lamMax, lamCut, gain) {
    let lam = lamMax, amp = 1, s = 0, norm = 0, o = 0;
    while (lam >= 0.5 * lamCut && o < 12) {
      const w = lam >= lamCut ? 1 : (lam - 0.5 * lamCut) / (0.5 * lamCut);
      const f = R / lam;
      s += amp * w * rausch((seed + Math.imul(o, 1013)) | 0, x * f + o * 17.31, y * f - o * 7.17, z * f + o * 3.71);
      norm += amp;
      amp *= gain; lam /= 2.03; o++;
    }
    return norm > 0 ? s / norm * 1.6 : 0;
  }
  function gratKm(seed, x, y, z, R, lam) { // Grat-Rauschen (1 − |n|)², zwei Oktaven
    let f = R / lam, n = rausch(seed, x * f, y * f, z * f), g = 1 - Math.abs(n * 1.4); g = g < 0 ? 0 : g;
    f *= 2.03; let n2 = rausch(seed + 77, x * f, y * f, z * f), g2 = 1 - Math.abs(n2 * 1.4); g2 = g2 < 0 ? 0 : g2;
    return (g * g * 0.67 + g2 * g2 * 0.33);
  }

  // ── Quaternionen (x, y, z, w) ──────────────────────────────────────────────────────────────────────────
  function qAchse(ax, ay, az, winkel, out, o) {
    const s = ksin(winkel * 0.5);
    out[o] = ax * s; out[o + 1] = ay * s; out[o + 2] = az * s; out[o + 3] = kcos(winkel * 0.5);
  }
  function qMul(a, ao, b, bo, out, oo) {
    const ax = a[ao], ay = a[ao + 1], az = a[ao + 2], aw = a[ao + 3], bx = b[bo], by = b[bo + 1], bz = b[bo + 2], bw = b[bo + 3];
    out[oo] = aw * bx + ax * bw + ay * bz - az * by;
    out[oo + 1] = aw * by - ax * bz + ay * bw + az * bx;
    out[oo + 2] = aw * bz + ax * by - ay * bx + az * bw;
    out[oo + 3] = aw * bw - ax * bx - ay * by - az * bz;
  }
  function qNorm(q, o) { const l = Math.sqrt(q[o] * q[o] + q[o + 1] * q[o + 1] + q[o + 2] * q[o + 2] + q[o + 3] * q[o + 3]); q[o] /= l; q[o + 1] /= l; q[o + 2] /= l; q[o + 3] /= l; }
  function qMatrix(q, o, m, mo) {
    const x = q[o], y = q[o + 1], z = q[o + 2], w = q[o + 3];
    m[mo] = 1 - 2 * (y * y + z * z); m[mo + 1] = 2 * (x * y - z * w); m[mo + 2] = 2 * (x * z + y * w);
    m[mo + 3] = 2 * (x * y + z * w); m[mo + 4] = 1 - 2 * (x * x + z * z); m[mo + 5] = 2 * (y * z - x * w);
    m[mo + 6] = 2 * (x * z - y * w); m[mo + 7] = 2 * (y * z + x * w); m[mo + 8] = 1 - 2 * (x * x + y * y);
  }
  const _m = new Float64Array(9);
  function qDreh(q, o, vx, vy, vz, out, oo) {
    qMatrix(q, o, _m, 0);
    out[oo] = _m[0] * vx + _m[1] * vy + _m[2] * vz; out[oo + 1] = _m[3] * vx + _m[4] * vy + _m[5] * vz; out[oo + 2] = _m[6] * vx + _m[7] * vy + _m[8] * vz;
  }
  // kleinste Drehung a → b (EIN Euler-Pol a × b)
  function minimalDreh(ax, ay, az, bx, by, bz, out, o) {
    let cx = ay * bz - az * by, cy = az * bx - ax * bz, cz = ax * by - ay * bx;
    const s = Math.sqrt(cx * cx + cy * cy + cz * cz), d = ax * bx + ay * by + az * bz;
    if (s < 1e-12) {
      if (d > 0) { out[o] = 0; out[o + 1] = 0; out[o + 2] = 0; out[o + 3] = 1; return 0; }
      cx = Math.abs(ax) < 0.9 ? 0 : -az; cy = Math.abs(ax) < 0.9 ? -az : 0; cz = Math.abs(ax) < 0.9 ? ay : ax;
      const l = Math.sqrt(cx * cx + cy * cy + cz * cz); qAchse(cx / l, cy / l, cz / l, PI, out, o); return PI;
    }
    const w = katan2(s, d); qAchse(cx / s, cy / s, cz / s, w, out, o); return w;
  }
  function tangente(px, py, pz, out) { // fester Tangenten-Rahmen e1, e2 bei p
    let ax = 0, ay = 1, az = 0; if (Math.abs(py) > 0.9) { ax = 1; ay = 0; }
    let e1x = ay * pz - az * py, e1y = az * px - ax * pz, e1z = ax * py - ay * px; const l = Math.sqrt(e1x * e1x + e1y * e1y + e1z * e1z);
    e1x /= l; e1y /= l; e1z /= l;
    out[0] = e1x; out[1] = e1y; out[2] = e1z;
    out[3] = py * e1z - pz * e1y; out[4] = pz * e1x - px * e1z; out[5] = px * e1y - py * e1x;
  }
  function zufallEinheit(k, a, b, out, o) {
    const y = 2 * planetZufall(k, a, b, 1) - 1, ph = TAU * planetZufall(k, a, b, 2), r = Math.sqrt(1 - y * y);
    out[o] = r * kcos(ph); out[o + 1] = y; out[o + 2] = r * ksin(ph);
  }
  function fib(N) { // flächentreue Fibonacci-Proben, Memo je N (ändert nie ein Ergebnis)
    if (FIB[N]) return FIB[N];
    const a = new Float64Array(N * 3), ga = PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) { const y = 1 - (2 * i + 1) / N, r = Math.sqrt(1 - y * y), ph = i * ga; a[3 * i] = r * kcos(ph); a[3 * i + 1] = y; a[3 * i + 2] = r * ksin(ph); }
    FIB[N] = a; return a;
  }
  const FIB = Object.create(null);

  // ── Tafeln ───────────────────────────────────────────────────────────────────────────────────────────────
  // kernAnteil: der Radius des Eisenkerns ÷ Radius des Planeten (Erde 3 480 / 6 371 km = 0,546, PREM: Dziewonski & Anderson 1981) —
  // die Quelle des Felds (planetMagnetfeld)
  // g 9,81 m/s² ist die Schwere am Anker der Welt (GRS80-Normalschwere bei 50,6° Breite 9,8112, Moritz 1980): Band = die Norm-Schwere
  // g_n 9,80665 (3. CGPM 1901, ISO 80000-3, gilt bei 45°) … 9,8112 — 9,81 liegt 0,035 % über g_n, 0,012 % unter dem Anker; jede
  // Schwere des Systems liest diese Zahl (E5: eigene g 16 → 0, das Spielgefühl als Faktor wie fachwerk BEGEH_SCHWERE_FAKTOR).
  // jahrTage 365 ist das Gemeinjahr des Kalenders (ganze Tage): Band = das tropische Jahr 365,2422 d (Meeus 1991) — −0,066 %,
  // ein Schalttag in 4,13 Jahren; jedes Jahr des Systems liest diese Zahl (gelaende-core `TEMPERATUR.jahrTage`, einheit5).
  const PLANET_ERDE = Object.freeze({ radiusKm: 6371, g: 9.81, wasserKm: 2.62, krustenAnteil: 0.41, neigungRad: 0.4091,
    tagStunden: 24, jahrTage: 365, drehsinn: 1, sternFluss: 1, alterMa: 4570, kernAnteil: 0.546 });   // das Jahr der Erde ist das Jahr des Ort-Gesetzes (R5)
  // DIE RAFFUNG DES JAHRS (lebenszyklus#2, gtx-ein-jahr): EIN Jahr des Planeten dauert am Standard-Tag `jahrS` Sekunden der Welt-Uhr
  // (2 400 s = 40 min: 1,5 Jahre je Spieltag von 60 min, die Saison-Drift der Bühne). Es ist das EINE Jahr der Welt: der Kalender
  // (stamm `WELT_GESETZ_ERDE.kalender`) und das Leben (leben-core: Alter, Reife, Tod, Wurf) lesen diese Zahl — bis hier lebte das
  // Tier in einem zweiten Jahr von 262,5 s (leben-core refS 2 100 ÷ jahreRef 8).
  const RAFFUNG = Object.freeze({ jahrS: 2400 });
  const RAND_ART = Object.freeze({ innen: 0, divergent: 1, transform: 2, konvergent: 3 });
  const KRUSTE = Object.freeze({ ozean: 0, hang: 1, schelf: 2, kontinent: 3 });
  const VULKAN_ART = Object.freeze({ keiner: 0, bogen: 1, hotspot: 2, ruecken: 3, trapp: 4 });
  const SCHICHT = Object.freeze({ relief: 0, platten: 1, alter: 2, biom: 3, temperatur: 4, niederschlag: 5, koeppen: 6 });
  const BILD_ART = Object.freeze({ verstreut: 0, versammelt: 1, geloest: 2 });

  const T_START = -4000, T_ENDE = 1000, TAU_W = 20, TAU_A = 120;
  // klima-hebung: DIE HEBUNG EINES GEBIRGES FOLGT DER KONVERGENZ. Die Endhöhe eines Bogens oder Kamms ist h∞ = hoeheKm · min(1,6;
  // konv/25) (konv in mm/a = km/Ma, wie bisher); sein Tempo am Anfang ist u0 = anteil · konv — die Verkürzung verdickt die Kruste, die
  // Isostasie hebt die Oberfläche um ~ein Sechstel der Verdickung (Garzione et al. 2007), Krustendicke 35 km auf ~300 km Breite:
  // u0 ≈ konv · 35/300/6 ≈ konv/50; Anden ~1 mm/a bei ~70 mm/a, Taiwan 5–10 mm/a bei 82 mm/a, Nord-Altiplano 2,5 ± 1 km in ~4 Ma
  // (Garzione et al. 2008) → gesetzt 1/40. Die Reife ist 1 − e^(−Alter·u0/h∞): bei konv 25 mm/a 0,63 mm/a, Zeitkonstante 8 Ma; bei
  // 80 mm/a 2 mm/a, 4 Ma. Vorher war sie 1 − e^(−Alter/20 Ma) für JEDE Rate, je Scheibe fest: an 494 konvergenten Land-Punkten
  // (12 Saaten) hob die Zeit-Achse 30 m je 10⁶ a, Spearman Hebung ↔ Rate 0,03 (Zensus klima-front 24.11.)
  const HEBUNG = Object.freeze({ anteil: 1 / 40, hoeheKm: 5 });
  function hebungReife(konv, alterMa) {
    if (!(konv > 0) || !(alterMa > 0)) return 0;
    return 1 - kexp(-alterMa * HEBUNG.anteil * konv / (HEBUNG.hoeheKm * Math.min(1.6, konv / 25)));
  }
  const RAMPE0 = 0.04, RAMPE1 = 0.25;   // innen-Rampe im Krustenfeld (Schelf → Inneres)
  const BEZUG_MA = 100, BEZUG_TAKT = 20;  // Erosionsbasis: Bezugs-Spiegel = Mittel des Selbst-Spiegels über 100 Ma in Stützen je 20 Ma (K7)
  const EIS_DICKE_KM = 2.0, EIS_RHO = 0.917;   // Eisschild: mittlere Dicke gesetzt (Antarktis ~2,1 km, Literatur, ungeprüft); Dichte Eis/Wasser
  const MAX_P = 64;
  // G1.1 Rangordnung (ENTSCHEID-2): Deckel des Schollen-Gewichts, Wahrscheinlichkeit einer neuen Gruppe, größte Gruppe als Anteil der Schollen
  const SCHOLLE_DECKEL = 6, GRUPPE_NEU = 0.25, GRUPPE_DOM = 0.4;
  // G1.2 Amplituden der zwei Bänder der Kruste (grob: Gestalt; fein: Küste wie zuvor, 0,6 × Anteil der Oktaven unter 0,45·λ0)
  const LAPPEN_GROB = 1.5, LAPPEN_FEIN = 0.45;
  // B1 das Fenster einer Scholle (Winkel r·FENSTER·a um ihre Mitte): an seinem Rand ist das rohe Feld ≤ 1 − FENSTER = −1,3, dort trägt
  // es kein Rauschen (Gewicht glatt(−1,3; −0,5; f)) — ein Leser des Felds sieht eine Scholle stetig eintreten. Vorher 1,75: am Rand
  // −0,75 plus Lappen (±1,5·0,79·fbm), die Schwellen der Leser (gF > −0,74) schalteten am Rand des Fensters.
  const FENSTER = 2.3;
  // G1.4 Becken und Schwellen der Kruste: Amplitude als Vielfaches des Freibords, Gewinn je Oktave, Tiefe des Becken-Asts.
  // Schwellen linear, Becken quadratisch (−BECKEN_TIEF·n²): ein Becken unter dem Meer ist selten und kompakt (Hudson, Ostsee),
  // die Schwelle häufig. Gemessen (12 Saaten, Richter gesicht): symmetrisch c 5 leerte das Innere (land.fern1000 5,0 %),
  // c 3 + quadratisch 2 + Lappen 1,5 trägt land.ellipse 0,841 · land.stuecke4 40 · meer.binnen 1,6 % · land.fern1000 7,2 %.
  const BECKEN_C = 3.0, BECKEN_GEWINN = 0.62, BECKEN_TIEF = 2;
  // G2.2 Der Schild: das Alter der Scholle (1 500–4 000 Ma, Plan) entscheidet den Charakter ihres Inneren — alt ist flacher Schild,
  // jung ist Becken- und Schwellen-Land. Die Amplitude von B fällt linear mit dem Alter von 1,9 auf 0,1 (Mittel 1,0 über das Band
  // der Ziehung: die Gestalt des Landes aus G1 bleibt im Mittel). Gesetzt, nicht geeicht (Erde: Kanadischer Schild flach, Becken
  // und Bögen der jungen Plattformen; Literatur aus dem Gedächtnis, ungeprüft).
  function schildFaktor(plan, s) { return 1.9 - 1.8 * (plan.schollen[8 * s + 4] - 1500) / 2500; }
  // DAS MEEREIS IST EIN BESTAND (C83, GLIED D1/Wasser): die Dicke ist eine Funktion des Jahres-Gangs der Luft (tW, tS) und der Phase
  // ψ seit dem Mittwinter — Wachstum nach Stefan mit Übergang (Ashton 1989: h²/2k + h/H = ∫(Tf−T)dt / ρL, H 13 W/m²K), Schmelze
  // oben nach dem Grad-Tag-Gesetz über 0 °C (Braithwaite 1995: Eis 8 mm w.e. d⁻¹ K⁻¹ = 8,7 mm Eis; Ohmura 2001: die Gegenstrahlung
  // trägt den Index), unten die Mischschicht über Tf mit H·(T−Tf) (Maykut & McPhee 1995: Sommerpuls bis 40 W/m²) — beide getrennt,
  // wie SHEBA sie maß (Perovich et al. 2003: 0,64 m oben + 0,62 m unten = 1,26 m; H allein: 0,26 m) —, dazu der Ozean-Grund
  // 2 W/m² (Maykut & Untersteiner 1971: 3 m mehrjähriges Gleichgewicht). Das Eis des
  // Vorjahres ist der Fixpunkt des Jahres (kein gehaltener Wert): h(Jahresende) = h0. Band: NSIDC 1981–2010 Arktis März 15,6 /
  // September 6,33 Mio km² → Winter/Sommer 2,46 ± 30 %.
  const MEEREIS = Object.freeze({ tfC: 35 * -0.054, k: 2.2, H: 13, rhoL: 917 * 334000, fwW: 2, kappeM: 30, schollM: 0.1, gradTagM: 0.008 / 0.917, schmelzC: 0 }); // prettier-ignore
  const DYN_KM = 2.0;                    // dynamische Topographie: Amplitude des Mantel-Felds (×fbm, Streuung ≈ 0,4 km)
  const SEDIMENT_FUELLT = 0.3;           // auf Kontinent bleibt von einem Mantel-Becken 30 %: Sediment füllt es zur Erosionsbasis auf (gesetzt)
  const KUESTE_GEWINN = 0.75;            // Gewinn je Oktave des Küsten-fBm; gemessen D 1,18 (kueste.dimension)
  // Platten-Verzug (Gegner 3): Oktaven-Wellenlänge und -Amplitude in km; der Versatz ist weich durch PLATTEN_VERZUG_KM begrenzt
  // (|d|·M/√(|d|² + M²) < M), deshalb ist er eine harte Schranke für die Nachbar-Liste. Rausch-Streuung ≈ 0,25 → typischer Versatz
  // ≈ 0,25·√3·900 ≈ 390 km auf 2 600 km Wellenlänge: sichtbar gebogen, ohne Faltung (Ableitung < 1).
  const VERZUG_LAM = [2600, 800, 260], VERZUG_AMP = [900, 280, 80], PLATTEN_VERZUG_KM = 650;
  // Nachbar-Liste (Gegner 1, K5): 1 300 km Schablonen-Reichweite + Verzug-Schranke + 2 × Proben-Abstand der 4 096 Proben, der mit
  // dem Radius wächst (√(4π/4 096)·R ≈ 0,0554·R). Eine feste Zahl in km riss ab R ≈ 6 400 km.
  function nachbarKm(R) { return 1300 + PLATTEN_VERZUG_KM + 2 * Math.sqrt(4 * PI / 4096) * R; }

  // ── Plan ────────────────────────────────────────────────────────────────────────────────────────────────
  function zahl(v, d) { return (typeof v === 'number' && Number.isFinite(v)) ? v : d; }

  function planetPlan(samen, koerperIn) {
    const k = planetHash(samen);
    const Z = (a, b, c) => planetZufall(k, a, b, c);
    const ki = koerperIn || {};
    const radiusKm = zahl(ki.radiusKm, 2500 + Z(1, 1) * 9500);
    const koerper = Object.freeze({
      radiusKm,
      g: zahl(ki.g, PLANET_ERDE.g * radiusKm / PLANET_ERDE.radiusKm * (0.8 + 0.4 * Z(1, 2))),
      wasserKm: zahl(ki.wasserKm, 1.9 + 1.2 * Z(1, 3)),
      krustenAnteil: zahl(ki.krustenAnteil, 0.33 + 0.15 * Z(1, 4)),
      freibordKm: zahl(ki.freibordKm, 0.25 + 0.5 * Z(1, 5)),
      neigungRad: zahl(ki.neigungRad, 0.7 * Z(1, 6)),
      tagStunden: zahl(ki.tagStunden, 10 + 40 * Z(1, 7)),
      jahrTage: zahl(ki.jahrTage, 100 + 700 * Z(1, 8)),
      drehsinn: zahl(ki.drehsinn, Z(1, 9) < 0.5 ? -1 : 1),
      sternFluss: zahl(ki.sternFluss, 0.8 + 0.4 * Z(1, 10)),
      alterMa: zahl(ki.alterMa, 3000 + 3000 * Z(1, 11)),
      bodenAlterMaxMa: zahl(ki.bodenAlterMaxMa, 180 + 20 * Z(1, 12)),
      shelfKm: zahl(ki.shelfKm, 0.12 + 0.18 * Z(1, 13)),
      // der Kern: Kern-Massenanteil 0,15–0,50 (Mars 0,24 · Erde 0,32 · Venus 0,30), Radius-Anteil ≈ √Massenanteil (Zeng & Jacobsen 2016,
      // ± 0,03 für Gesteins-Planeten) → 0,39–0,71
      kernAnteil: zahl(ki.kernAnteil, Math.sqrt(0.15 + 0.35 * Z(1, 14))),
      regime: ki.regime === undefined ? 'platten' : ki.regime,
    });
    if (koerper.regime !== 'platten') throw new Error('planetPlan: Regime "' + koerper.regime + '" ist nicht gebaut (nur "platten", K10)');
    const R = radiusKm;
    // die Schwere trägt das Relief (gS: Gipfel ∝ 1/g, Weisskopf 1975) — ein Körper ohne Schwere hat kein Relief, er bricht beim Namen
    if (!(koerper.g > 0 && koerper.g <= 30)) throw new Error('planetPlan: der Körper trägt keine Schwere im Band 0–30 m/s² (g ' + koerper.g + ')');
    const gS = PLANET_ERDE.g / koerper.g;
    const nS = ki.schollenZahl !== undefined ? ki.schollenZahl : 20 + Math.floor(Z(2, 0) * 21);
    const nO = ki.ozeanPlatten !== undefined ? ki.ozeanPlatten : 3 + Math.floor(Z(3, 0) * 4);
    if (!(nS >= 4 && nS <= 48 && nO >= 2 && nO <= 16)) throw new Error('planetPlan: Schollen- oder Ozeanplatten-Zahl außerhalb des Gesetzes');

    // Schollen: mitte0[3], radius, alter, saat, lappen, frei
    const schollen = new Float64Array(nS * 8);
    let sumRaw = 0; const raw = new Float64Array(nS);
    // G1.1 Rangordnung: Schollen-Gewicht gestutzt Pareto α 4/3 (Gewicht = v^(−3/4), nur sqrt), Deckel SCHOLLE_DECKEL
    for (let s = 0; s < nS; s++) { const v = 1 - 0.999 * Z(20, s, 0), r4 = Math.sqrt(Math.sqrt(v)); raw[s] = Math.min(SCHOLLE_DECKEL, 1 / (r4 * r4 * r4)); sumRaw += raw[s]; }
    for (let s = 0; s < nS; s++) {
      zufallEinheit(k, 21, s, schollen, s * 8);
      const a = raw[s] / sumRaw * koerper.krustenAnteil * 1.22;
      schollen[s * 8 + 3] = kacos(1 - 2 * a);
      schollen[s * 8 + 4] = 1500 + 2500 * Z(22, s, 0);
      schollen[s * 8 + 5] = Math.floor(Z(23, s, 0) * 2147483647);
      schollen[s * 8 + 6] = 0.8 + 0.4 * Z(24, s, 0);
    }
    const tb = new Float64Array(6);
    // Zustand: Quaternion je Scholle, Weltmitte je Scholle
    const q = new Float64Array(nS * 4), w = new Float64Array(nS * 3), tmpQ = new Float64Array(8);
    function weltMitten() { for (let s = 0; s < nS; s++) qDreh(q, 4 * s, schollen[8 * s], schollen[8 * s + 1], schollen[8 * s + 2], w, 3 * s); }

    // G1.1 EINE Gruppen-Funktion für Anfang UND Neuschnitt: Ziel-Größen aus bevorzugtem Anlagern über die Zahl (eine dominante
    // Gruppe, einige mittlere, Einzel-Schollen als Mikrokontinente); neue Gruppe mit p GRUPPE_NEU, höchstens 19 − nO Gruppen, die
    // größte ≤ GRUPPE_DOM der Schollen. Zyklus 0 = Anfang, b + 1 = Neuschnitt am gelösten Bild b.
    function gruppenGroessen(zy) {
      const gr = [], gmax = 19 - nO, dom = Math.max(2, Math.floor(GRUPPE_DOM * nS));
      for (let s = 0; s < nS; s++) {
        if (gr.length === 0 || (gr.length < gmax && Z(25, zy * 64 + s, 1) < GRUPPE_NEU)) { gr.push(1); continue; }
        let u = Z(25, zy * 64 + s, 2) * s, g = 0; while (g < gr.length - 1 && u >= gr[g]) { u -= gr[g]; g++; }
        if (gr[g] >= dom) { g = 0; for (let i = 1; i < gr.length; i++) if (gr[i] < gr[g]) g = i; }
        gr[g]++;
      }
      return gr.sort((x, y) => y - x);
    }
    let gruppeAkt = new Int32Array(nS);
    { const gr = gruppenGroessen(0); let s = 0; for (let g = 0; g < gr.length; g++) for (let i = 0; i < gr[g]; i++) gruppeAkt[s++] = g; }
    // Anfangs-Lage: je Gruppe ein Baum um den Nordpol, dann gedreht in die Streuung
    for (let s = 0; s < nS; s++) {
      const g = gruppeAkt[s];
      let erst = s; while (erst > 0 && gruppeAkt[erst - 1] === g) erst--;
      let px = 0, py = 1, pz = 0;
      if (s !== erst) {
        const par = erst + Math.floor(Z(26, s, 0) * (s - erst));
        const cx = w[3 * par], cy = w[3 * par + 1], cz = w[3 * par + 2];
        tangente(cx, cy, cz, tb);
        const th = TAU * Z(26, s, 1), d = (schollen[8 * par + 3] + schollen[8 * s + 3]) * (0.72 + 0.25 * Z(26, s, 2));
        const dx = kcos(th) * tb[0] + ksin(th) * tb[3], dy = kcos(th) * tb[1] + ksin(th) * tb[4], dz = kcos(th) * tb[2] + ksin(th) * tb[5];
        const cd = kcos(d), sd = ksin(d);
        px = cd * cx + sd * dx; py = cd * cy + sd * dy; pz = cd * cz + sd * dz;
      }
      minimalDreh(schollen[8 * s], schollen[8 * s + 1], schollen[8 * s + 2], px, py, pz, tmpQ, 0);
      qAchse(px, py, pz, TAU * Z(27, s, 0), tmpQ, 4);
      qMul(tmpQ, 4, tmpQ, 0, q, 4 * s); qNorm(q, 4 * s);
      qDreh(q, 4 * s, schollen[8 * s], schollen[8 * s + 1], schollen[8 * s + 2], w, 3 * s);
    }

    // Ozean-Platten: Start-Stätte, Gewicht ρ (rad), Quaternion je Schlüsselbild
    const ozeanStart = new Float64Array(nO * 4);
    for (let j = 0; j < nO; j++) { zufallEinheit(k, 30, j, ozeanStart, 4 * j); ozeanStart[4 * j + 3] = 0.42 + 0.3 * Z(31, j, 0); }
    const oq = new Float64Array(nO * 4); for (let j = 0; j < nO; j++) oq[4 * j + 3] = 1;

    const bilderL = [], artL = [], lageL = [], gruppeL = [], ozeanL = [], naehteL = [];
    function bildSchreiben(t, art) {
      bilderL.push(t); artL.push(art);
      lageL.push(Float64Array.from(q)); gruppeL.push(Uint8Array.from(gruppeAkt)); ozeanL.push(Float64Array.from(oq));
    }
    function gruppenListe() {
      let nG = 0; for (let s = 0; s < nS; s++) nG = Math.max(nG, gruppeAkt[s] + 1);
      const L = []; for (let g = 0; g < nG; g++) L.push({ g, m: [], flaeche: 0, c: [0, 0, 0] });
      for (let s = 0; s < nS; s++) { const G = L[gruppeAkt[s]]; G.m.push(s); const r = schollen[8 * s + 3], a = 1 - kcos(r); G.flaeche += a; G.c[0] += a * w[3 * s]; G.c[1] += a * w[3 * s + 1]; G.c[2] += a * w[3 * s + 2]; }
      for (const G of L) { const l = Math.sqrt(G.c[0] * G.c[0] + G.c[1] * G.c[1] + G.c[2] * G.c[2]); G.c[0] /= l; G.c[1] /= l; G.c[2] /= l; }
      return L.filter(G => G.m.length > 0);
    }
    // Abstand der Gruppe G (gedreht mit Matrix M) zu den gesetzten Schollen
    const gesetzt = [];
    const MM = new Float64Array(9), dq = new Float64Array(4);
    function lichte(G, faktor) {
      let min = 9;
      for (const s of G.m) {
        const x = schollen[8 * s], y = schollen[8 * s + 1], z = schollen[8 * s + 2];
        const ox = w[3 * s], oy = w[3 * s + 1], oz = w[3 * s + 2];
        const px = MM[0] * ox + MM[1] * oy + MM[2] * oz, py = MM[3] * ox + MM[4] * oy + MM[5] * oz, pz = MM[6] * ox + MM[7] * oy + MM[8] * oz;
        for (const o of gesetzt) {
          const d = acosF(px * w[3 * o] + py * w[3 * o + 1] + pz * w[3 * o + 2]) - faktor * (schollen[8 * s + 3] + schollen[8 * o + 3]);
          if (d < min) min = d;
        }
        void x; void y; void z;
      }
      return min;
    }
    function zielPunkt(Px, Py, Pz, th, d, out) {
      tangente(Px, Py, Pz, tb);
      const dx = kcos(th) * tb[0] + ksin(th) * tb[3], dy = kcos(th) * tb[1] + ksin(th) * tb[4], dz = kcos(th) * tb[2] + ksin(th) * tb[5];
      const cd = kcos(d), sd = ksin(d); out[0] = cd * Px + sd * dx; out[1] = cd * Py + sd * dy; out[2] = cd * Pz + sd * dz;
    }
    // Drehungen je Gruppe anwenden: dreh[g] = Quaternion
    function anwenden(L, dreh) {
      for (const G of L) for (const s of G.m) { qMul(dreh[G.g], 0, q, 4 * s, tmpQ, 0); q[4 * s] = tmpQ[0]; q[4 * s + 1] = tmpQ[1]; q[4 * s + 2] = tmpQ[2]; q[4 * s + 3] = tmpQ[3]; qNorm(q, 4 * s); }
      weltMitten();
    }
    const ziel = new Float64Array(3);
    function verstreuen(b) {
      const L = gruppenListe().sort((A, B) => B.flaeche - A.flaeche || A.g - B.g);
      gesetzt.length = 0; const dreh = {}; let maxW = 0;
      for (const G of L) {
        let best = -1e9, bestQ = null, bestW = 0;
        for (let c = 0; c < 28; c++) {
          zufallEinheit(k, 40 + b, G.g * 64 + c, ziel, 0);
          const wi = minimalDreh(G.c[0], G.c[1], G.c[2], ziel[0], ziel[1], ziel[2], dq, 0); qMatrix(dq, 0, MM, 0);
          const l = gesetzt.length ? lichte(G, 1.0) : 1;
          const wert = Math.min(l, 0.35) - 0.12 * wi;
          if (wert > best) { best = wert; bestQ = Float64Array.from(dq); bestW = wi; }
        }
        dreh[G.g] = bestQ; if (bestW > maxW) maxW = bestW;
        qMatrix(bestQ, 0, MM, 0);
        for (const s of G.m) { const ox = w[3 * s], oy = w[3 * s + 1], oz = w[3 * s + 2]; w[3 * s] = MM[0] * ox + MM[1] * oy + MM[2] * oz; w[3 * s + 1] = MM[3] * ox + MM[4] * oy + MM[5] * oz; w[3 * s + 2] = MM[6] * ox + MM[7] * oy + MM[8] * oz; gesetzt.push(s); }
      }
      // w wurde vorgreifend gedreht: Quaternionen nachziehen
      for (const G of L) for (const s of G.m) { qMul(dreh[G.g], 0, q, 4 * s, tmpQ, 0); q[4 * s] = tmpQ[0]; q[4 * s + 1] = tmpQ[1]; q[4 * s + 2] = tmpQ[2]; q[4 * s + 3] = tmpQ[3]; qNorm(q, 4 * s); }
      weltMitten();
      return maxW;
    }
    function versammeln(b) {
      const L = gruppenListe().sort((A, B) => B.flaeche - A.flaeche || A.g - B.g);
      const P = new Float64Array(3); zufallEinheit(k, 50, b, P, 0);
      gesetzt.length = 0; const dreh = {}; let maxW = 0, erst = true;
      for (const G of L) {
        let dBest = 0;
        if (!erst) {
          const th = TAU * Z(51, b, G.g);
          let ok = -1, prev = 0;
          for (let d = 0.03; d < PI; d += 0.05) {
            zielPunkt(P[0], P[1], P[2], th, d, ziel);
            minimalDreh(G.c[0], G.c[1], G.c[2], ziel[0], ziel[1], ziel[2], dq, 0); qMatrix(dq, 0, MM, 0);
            if (lichte(G, 0.86) >= 0) { ok = d; break; }
            prev = d;
          }
          if (ok < 0) ok = PI * 0.97;
          let lo = prev, hi = ok;
          for (let i = 0; i < 6 && prev > 0; i++) {
            const m = 0.5 * (lo + hi); zielPunkt(P[0], P[1], P[2], th, m, ziel);
            minimalDreh(G.c[0], G.c[1], G.c[2], ziel[0], ziel[1], ziel[2], dq, 0); qMatrix(dq, 0, MM, 0);
            if (lichte(G, 0.86) >= 0) hi = m; else lo = m;
          }
          dBest = hi; zielPunkt(P[0], P[1], P[2], th, dBest, ziel);
        } else { ziel[0] = P[0]; ziel[1] = P[1]; ziel[2] = P[2]; }
        erst = false;
        const wi = minimalDreh(G.c[0], G.c[1], G.c[2], ziel[0], ziel[1], ziel[2], dq, 0);
        dreh[G.g] = Float64Array.from(dq); if (wi > maxW) maxW = wi;
        qMatrix(dq, 0, MM, 0);
        for (const s of G.m) { const ox = w[3 * s], oy = w[3 * s + 1], oz = w[3 * s + 2]; w[3 * s] = MM[0] * ox + MM[1] * oy + MM[2] * oz; w[3 * s + 1] = MM[3] * ox + MM[4] * oy + MM[5] * oz; w[3 * s + 2] = MM[6] * ox + MM[7] * oy + MM[8] * oz; gesetzt.push(s); }
      }
      for (const G of L) for (const s of G.m) { qMul(dreh[G.g], 0, q, 4 * s, tmpQ, 0); q[4 * s] = tmpQ[0]; q[4 * s + 1] = tmpQ[1]; q[4 * s + 2] = tmpQ[2]; q[4 * s + 3] = tmpQ[3]; qNorm(q, 4 * s); }
      weltMitten();
      return maxW;
    }
    // Ozean-Platten ziehen GEGEN die Bewegung der nahen Kontinente (Gesetz: vor einem Kontinent schließt sich der Ozean
    // und taucht unter ihm ab, hinter ihm öffnet er sich), plus eine Streuung aus dem Samen.
    function ozeanZiehen(b, dauer, Lvor, qVor) {
      const om = []; const inv = new Float64Array(4), rel = new Float64Array(4);
      for (const G of Lvor) {
        const s = G.m[0]; inv[0] = -qVor[4 * s]; inv[1] = -qVor[4 * s + 1]; inv[2] = -qVor[4 * s + 2]; inv[3] = qVor[4 * s + 3];
        qMul(q, 4 * s, inv, 0, rel, 0); let x = rel[0], y = rel[1], zz = rel[2], ww = rel[3]; if (ww < 0) { x = -x; y = -y; zz = -zz; ww = -ww; }
        const sn = Math.sqrt(x * x + y * y + zz * zz), wi = sn > 1e-14 ? 2 * katan2(sn, ww) / dauer : 0;
        om.push([G.c[0], G.c[1], G.c[2], sn > 1e-14 ? x / sn * wi : 0, sn > 1e-14 ? y / sn * wi : 0, sn > 1e-14 ? zz / sn * wi : 0]);
      }
      for (let j = 0; j < nO; j++) {
        const z = new Float64Array(3); qDreh(oq, 4 * j, ozeanStart[4 * j], ozeanStart[4 * j + 1], ozeanStart[4 * j + 2], z, 0);
        tangente(z[0], z[1], z[2], tb);
        let Ox = 0, Oy = 0, Oz = 0, sw = 0;
        for (const o of om) { const d = acosF(z[0] * o[0] + z[1] * o[1] + z[2] * o[2]); const wg = 1 / ((0.25 + d) * (0.25 + d)); Ox += wg * o[3]; Oy += wg * o[4]; Oz += wg * o[5]; sw += wg; }
        // gewünschte Fahrt: v = (−Ω̄) × z · R (gegen die Kontinente) + 25 km/Ma zum nächsten Kontinent (Zug der Platte zum
        // Rand, an dem sie abtaucht — ein ruhender Superkontinent ist so ringsum von Subduktion gesäumt); gestreut um ±50°
        let vx = -(Oy * z[2] - Oz * z[1]) * R, vy = -(Oz * z[0] - Ox * z[2]) * R, vz = -(Ox * z[1] - Oy * z[0]) * R;
        let nb = -1, nd = 9; for (let gi = 0; gi < om.length; gi++) { const d = acosF(z[0] * om[gi][0] + z[1] * om[gi][1] + z[2] * om[gi][2]); if (d < nd) { nd = d; nb = gi; } }
        if (nb >= 0) {
          const c0 = om[nb], cd = c0[0] * z[0] + c0[1] * z[1] + c0[2] * z[2]; let tx = c0[0] - cd * z[0], ty = c0[1] - cd * z[1], tz = c0[2] - cd * z[2]; const tl = Math.sqrt(tx * tx + ty * ty + tz * tz);
          if (tl > 1e-9) { vx += 25 * tx / tl; vy += 25 * ty / tl; vz += 25 * tz / tl; }
        }
        const vl = Math.sqrt(vx * vx + vy * vy + vz * vz);
        let th = TAU * Z(60, b, j);
        if (vl > 1e-12 && sw > 0) th = katan2(vx * tb[3] + vy * tb[4] + vz * tb[5], vx * tb[0] + vy * tb[1] + vz * tb[2]) + (Z(60, b, j) - 0.5) * 1.75;
        const rate = 35 + 60 * Z(61, b, j);
        const dx = kcos(th) * tb[0] + ksin(th) * tb[3], dy = kcos(th) * tb[1] + ksin(th) * tb[4], dz = kcos(th) * tb[2] + ksin(th) * tb[5];
        // Achse ⟂ z und ⟂ Fahrtrichtung
        let ax = z[1] * dz - z[2] * dy, ay = z[2] * dx - z[0] * dz, az = z[0] * dy - z[1] * dx; const l = Math.sqrt(ax * ax + ay * ay + az * az);
        qAchse(ax / l, ay / l, az / l, Math.min(rate * dauer / R, 0.9 * PI), tmpQ, 0); // ein Schlüsselbild trägt höchstens 0,9·π je Abschnitt
        qMul(tmpQ, 0, oq, 4 * j, tmpQ, 4); oq[4 * j] = tmpQ[4]; oq[4 * j + 1] = tmpQ[5]; oq[4 * j + 2] = tmpQ[6]; oq[4 * j + 3] = tmpQ[7]; qNorm(oq, 4 * j);
      }
    }
    function nahtSchreiben(t) { // Kontakte verschiedener Gruppen im versammelten Bild: eine Naht je Gruppen-Paar, in beiden Rahmen
      const best = new Map();
      for (let a = 0; a < nS; a++) for (let c = a + 1; c < nS; c++) {
        if (gruppeAkt[a] === gruppeAkt[c]) continue;
        const d = acosF(w[3 * a] * w[3 * c] + w[3 * a + 1] * w[3 * c + 1] + w[3 * a + 2] * w[3 * c + 2]);
        const luecke = d - (schollen[8 * a + 3] + schollen[8 * c + 3]);
        if (luecke > 0.02) continue;
        const key = Math.min(gruppeAkt[a], gruppeAkt[c]) * 64 + Math.max(gruppeAkt[a], gruppeAkt[c]);
        const alt = best.get(key); if (!alt || luecke < alt.l) best.set(key, { a, c, l: luecke, d });
      }
      const keys = [...best.keys()].sort((x, y) => x - y);
      for (const key of keys) {
        const { a, c, d } = best.get(key);
        for (const [s, o] of [[a, c], [c, a]]) {
          // Richtung zur Partner-Scholle im eigenen Rahmen von s: Azimut um mitte0
          const inv = new Float64Array(4); inv[0] = -q[4 * s]; inv[1] = -q[4 * s + 1]; inv[2] = -q[4 * s + 2]; inv[3] = q[4 * s + 3];
          const lp = new Float64Array(3); qDreh(inv, 0, w[3 * o], w[3 * o + 1], w[3 * o + 2], lp, 0);
          const mx = schollen[8 * s], my = schollen[8 * s + 1], mz = schollen[8 * s + 2]; tangente(mx, my, mz, tb);
          const az = katan2(lp[0] * tb[3] + lp[1] * tb[4] + lp[2] * tb[5], lp[0] * tb[0] + lp[1] * tb[1] + lp[2] * tb[2]);
          const rs = schollen[8 * s + 3], ro = schollen[8 * o + 3];
          const kontakt = Math.min(rs, d * rs / (rs + ro)) / rs; // Kontakt-Radius relativ
          const halb = Math.min(0.7, 0.5 * Math.min(rs, ro) / rs); // die Kontakt-Sehne, nicht der halbe Umfang
          naehteL.push(s, o, az, halb, t, (3.2 + 2.0 * Z(70, s, Math.floor(t))) , 80 + 50 * Z(71, o, Math.floor(t)), kontakt);
        }
      }
    }
    function neuSchnitt(b) { // G1.1: die Ziel-Größen aus gruppenGroessen längs der Kontakt-Kanten füllen, alte Gruppen-Kanten zuerst
      const nb = []; for (let s = 0; s < nS; s++) nb.push([]);
      for (let a = 0; a < nS; a++) for (let c = a + 1; c < nS; c++) {
        const d = acosF(w[3 * a] * w[3 * c] + w[3 * a + 1] * w[3 * c + 1] + w[3 * a + 2] * w[3 * c + 2]);
        if (d < (schollen[8 * a + 3] + schollen[8 * c + 3]) * 1.02) { nb[a].push(c); nb[c].push(a); }
      }
      const ziel = gruppenGroessen(b + 1), neu = new Int32Array(nS).fill(-1); let gi = 0;
      for (; gi < ziel.length; gi++) {
        let keim = -1, kb = -1;
        for (let s = 0; s < nS; s++) { if (neu[s] >= 0) continue; let fr = 0; for (const o of nb[s]) if (neu[o] < 0) fr++; const wv = fr + Z(82, b, s); if (wv > kb) { kb = wv; keim = s; } }
        if (keim < 0) break;
        neu[keim] = gi; let n = 1; const rand = [keim];
        while (n < ziel[gi]) {
          let best = -1, bw = -1;
          for (let ri = 0; ri < rand.length; ri++) for (const o of nb[rand[ri]]) { if (neu[o] >= 0) continue; const wv = (gruppeAkt[o] === gruppeAkt[rand[ri]] ? 2 : 0) + Z(83, b, o * 64 + rand[ri]); if (wv > bw) { bw = wv; best = o; } }
          if (best < 0) break;
          neu[best] = gi; rand.push(best); n++;
        }
      }
      for (let s = 0; s < nS; s++) if (neu[s] < 0) { let g = -1; for (const o of nb[s]) if (neu[o] >= 0) { g = neu[o]; break; } neu[s] = g >= 0 ? g : gi++; }
      for (let s = 0; s < nS; s++) gruppeAkt[s] = neu[s];
    }

    // Zeitachse
    weltMitten();
    let t = T_START; verstreuen(0);
    bildSchreiben(t, BILD_ART.verstreut);
    let b = 0, art = BILD_ART.verstreut;
    while (t <= T_ENDE && b < 80) {
      let naechste, dauer;
      const qVor = Float64Array.from(q), Lvor = gruppenListe();
      if (art === BILD_ART.verstreut) {
        const wi = versammeln(b + 1); const rate = 45 + 40 * Z(90, b, 0);
        dauer = Math.max(40, wi * R / rate);
        naechste = BILD_ART.versammelt;
      } else if (art === BILD_ART.versammelt) {
        dauer = 50 + 100 * Z(91, b, 0);
        const ax = new Float64Array(3); zufallEinheit(k, 92, b, ax, 0);
        const wi = (15 + 15 * Z(93, b, 0)) * dauer / R; qAchse(ax[0], ax[1], ax[2], wi, tmpQ, 0);
        const L = gruppenListe(); const dreh = {}; for (const G of L) dreh[G.g] = Float64Array.from(tmpQ.subarray(0, 4));
        anwenden(L, dreh); naechste = BILD_ART.geloest;
      } else {
        const wi = verstreuen(b + 1); const rate = 45 + 40 * Z(94, b, 0);
        dauer = Math.max(40, wi * R / rate);
        naechste = BILD_ART.verstreut;
      }
      ozeanZiehen(b, dauer, Lvor, qVor);
      t += dauer; b++; art = naechste;
      if (art === BILD_ART.versammelt) nahtSchreiben(t - 30);
      bildSchreiben(t, art);
      if (art === BILD_ART.geloest) { neuSchnitt(b); gruppeL[b] = Uint8Array.from(gruppeAkt); }
    }
    if (t <= T_ENDE) throw new Error('planetPlan: Zeitachse erreicht +1000 Ma nicht');

    const nB = bilderL.length;
    const bilder = Float64Array.from(bilderL), artA = Uint8Array.from(artL);
    const lage = new Float64Array(nB * nS * 4), gruppe = new Uint8Array(nB * nS), ozean = new Float64Array(nB * nO * 4);
    for (let i = 0; i < nB; i++) { lage.set(lageL[i], i * nS * 4); gruppe.set(gruppeL[i], i * nS); ozean.set(ozeanL[i], i * nO * 4); }

    // Hotspots im Mantel-Rahmen: Ort[3], Beginn, Ende, Stärke
    const nH = 300; const hotspots = new Float64Array(nH * 6);
    for (let h = 0; h < nH; h++) {
      zufallEinheit(k, 100, h, hotspots, 6 * h);
      const beg = T_START + (T_ENDE - T_START + 400) * Z(101, h, 0) - 300, life = 120 + 480 * Z(102, h, 0);
      hotspots[6 * h + 3] = beg; hotspots[6 * h + 4] = beg + life; hotspots[6 * h + 5] = 0.6 + 0.6 * Z(103, h, 0);
    }
    // Trapp-Ereignisse: Scholle, Ort im Schollen-Rahmen [3], Zeit, Radius km, Stärke km — gepackt als 6 Zahlen (Scholle·4 + …)
    const nE = 28; const ereignisse = new Float64Array(nE * 6);
    for (let e = 0; e < nE; e++) {
      const s = Math.floor(Z(110, e, 0) * nS); const m0 = schollen[8 * s], m1 = schollen[8 * s + 1], m2 = schollen[8 * s + 2];
      tangente(m0, m1, m2, tb); const th = TAU * Z(111, e, 0), d = schollen[8 * s + 3] * 0.6 * Z(112, e, 0);
      const dx = kcos(th) * tb[0] + ksin(th) * tb[3], dy = kcos(th) * tb[1] + ksin(th) * tb[4], dz = kcos(th) * tb[2] + ksin(th) * tb[5];
      const cd = kcos(d), sd = ksin(d);
      ereignisse[6 * e] = s; ereignisse[6 * e + 1] = cd * m0 + sd * dx;
      ereignisse[6 * e + 2] = cd * m1 + sd * dy; ereignisse[6 * e + 3] = cd * m2 + sd * dz;
      ereignisse[6 * e + 4] = T_START + (T_ENDE - T_START) * Z(113, e, 0);
      ereignisse[6 * e + 5] = Math.floor(250 + 500 * Z(114, e, 0)) * 1000 + (0.3 + 0.4 * Z(115, e, 0)); // ganze Radius-km · 1000 + Stärke km (gepackt)
    }

    const naehte = Float64Array.from(naehteL);
    const plan = {
      samen, k, version: VERSION, koerper, R, gS, nS, nO, nB, nH, nE,
      schollen, bilder, art: artA, lage, gruppe, ozean, ozeanStart, naehte, hotspots, ereignisse,
      Q: 0, saatW: (k ^ 0x5bd1e995) | 0,
    };
    plan.Q = krustenSchwelle(plan);
    return Object.freeze(plan);
  }

  function planBytes(plan) {
    let n = 0; for (const key of ['schollen', 'bilder', 'art', 'lage', 'gruppe', 'ozean', 'ozeanStart', 'naehte', 'hotspots', 'ereignisse']) n += plan[key].byteLength;
    return n + 256;
  }

  // ── Memo je Plan (ändert nie ein Ergebnis) ──────────────────────────────────────────────────────────────
  const MEMO = new WeakMap();
  function memoVon(plan) {
    let m = MEMO.get(plan);
    if (!m) { m = { abs: [], scheiben: new Map(), meerBin: new Map(), meerRef: new Map(), proben: new Map(), naehteJe: null, tang: null, ell: null, randForm: null, kegelPl: null, kegelS: null, klimaG: null, anker: null, ortAnker: null }; MEMO.set(plan, m); }
    return m;
  }
  // Ein-Eintrag-Zwischenspeicher je Tafel (Identität des Plans): spart die WeakMap im Punkt-Pfad, ändert kein Ergebnis
  let TG_P = null, TG_V = null, EL_P = null, EL_V = null, NJ_P = null, NJ_V = null, RF_P = null, RF_V = null;
  function tangentenJeScholle(plan) {
    if (plan === TG_P) return TG_V;
    const M = memoVon(plan);
    if (!M.tang) {
      const T = new Float64Array(plan.nS * 6), tb = new Float64Array(6);
      for (let s = 0; s < plan.nS; s++) { tangente(plan.schollen[8 * s], plan.schollen[8 * s + 1], plan.schollen[8 * s + 2], tb); T.set(tb, 6 * s); }
      M.tang = T;
    }
    TG_P = plan; TG_V = M.tang; return M.tang;
  }
  function naehteJeScholle(plan) {
    if (plan === NJ_P) return NJ_V;
    const r = naehteJeSchollePlan(plan); NJ_P = plan; NJ_V = r; return r;
  }
  function naehteJeSchollePlan(plan) {
    const M = memoVon(plan); if (M.naehteJe) return M.naehteJe;
    const n = plan.naehte.length / 8, start = new Int32Array(plan.nS + 1), cnt = new Int32Array(plan.nS);
    for (let i = 0; i < n; i++) cnt[plan.naehte[8 * i]]++;
    for (let s = 0; s < plan.nS; s++) start[s + 1] = start[s] + cnt[s];
    const liste = new Int32Array(n), f = Int32Array.from(start);
    for (let i = 0; i < n; i++) { const s = plan.naehte[8 * i]; liste[f[s]++] = i; }
    M.naehteJe = { start, liste }; return M.naehteJe;
  }

  function abschnittIndex(plan, t) {
    if (!(typeof t === 'number' && Number.isFinite(t))) throw new Error('planet: zeitMa fehlt oder ist keine Zahl (K10)');
    const B = plan.bilder;
    if (t < B[0] || t > B[plan.nB - 1]) throw new Error('planet: zeitMa ' + t + ' liegt außerhalb der Schlüsselbilder [' + B[0] + ', ' + B[plan.nB - 1] + '] (K10)');
    let lo = 0, hi = plan.nB - 2;
    while (lo < hi) { const m = (lo + hi + 1) >> 1; if (B[m] <= t) lo = m; else hi = m - 1; }
    return lo;
  }
  function tempo(u) { return 0.4 * u + 0.6 * u * u * (3 - 2 * u); }
  function tempoAbl(u) { return 0.4 + 3.6 * u * (1 - u); }

  function abschnitt(plan, b) {
    const M = memoVon(plan); if (M.abs[b]) return M.abs[b];
    const nS = plan.nS, nO = plan.nO, R = plan.R, k = plan.k;
    const t0 = plan.bilder[b], t1 = plan.bilder[b + 1], dauer = t1 - t0;
    const grp = plan.gruppe.subarray(b * nS, b * nS + nS);
    let nG = 0; for (let s = 0; s < nS; s++) nG = Math.max(nG, grp[s] + 1);
    const achse = new Float64Array((nG + nO) * 3), winkel = new Float64Array(nG + nO);
    const tmp = new Float64Array(8);
    function achseAus(q0, o0, q1, o1, i) {
      tmp[0] = -q0[o0]; tmp[1] = -q0[o0 + 1]; tmp[2] = -q0[o0 + 2]; tmp[3] = q0[o0 + 3];
      qMul(q1, o1, tmp, 0, tmp, 4);
      let x = tmp[4], y = tmp[5], z = tmp[6], ww = tmp[7]; if (ww < 0) { x = -x; y = -y; z = -z; ww = -ww; }
      const s = Math.sqrt(x * x + y * y + z * z);
      if (s < 1e-14) { achse[3 * i] = 0; achse[3 * i + 1] = 1; achse[3 * i + 2] = 0; winkel[i] = 0; return; }
      achse[3 * i] = x / s; achse[3 * i + 1] = y / s; achse[3 * i + 2] = z / s; winkel[i] = 2 * katan2(s, ww);
    }
    const mStart = new Int32Array(nG + 1), mList = new Int32Array(nS);
    { const cnt = new Int32Array(nG); for (let s = 0; s < nS; s++) cnt[grp[s]]++; for (let g = 0; g < nG; g++) mStart[g + 1] = mStart[g] + cnt[g]; const f = Int32Array.from(mStart); for (let s = 0; s < nS; s++) mList[f[grp[s]]++] = s; }
    for (let g = 0; g < nG; g++) {
      if (mStart[g + 1] === mStart[g]) { winkel[g] = 0; achse[3 * g + 1] = 1; continue; }
      const s = mList[mStart[g]];
      achseAus(plan.lage, (b * nS + s) * 4, plan.lage, ((b + 1) * nS + s) * 4, g);
    }
    for (let j = 0; j < nO; j++) achseAus(plan.ozean, (b * nO + j) * 4, plan.ozean, ((b + 1) * nO + j) * 4, nG + j);
    const schuerze = new Float64Array(nG), hinten = new Float64Array(nG);
    for (let g = 0; g < nG; g++) { schuerze[g] = (150 + 300 * planetZufall(k, 120, b, g)) / R; hinten[g] = (2200 + 1600 * planetZufall(k, 121, b, g)) / R; }
    // Paar-Tafel: Öffnungs-Zeit der Kontinent-Paare, die im letzten versammelten Bild in Kontakt standen
    const tOffen = new Float64Array(nG * nG).fill(-1e9);
    let gl = -1; for (let i = b; i >= 0; i--) { if (plan.art[i] === BILD_ART.geloest) { gl = i; break; } if (plan.art[i] === BILD_ART.versammelt && i !== b) break; }
    if (gl >= 0 && plan.art[b] !== BILD_ART.versammelt) {
      const wv = new Float64Array(3), wu = new Float64Array(3);
      for (let a = 0; a < nS; a++) for (let c = a + 1; c < nS; c++) {
        const ga = grp[a], gc = grp[c]; if (ga === gc) continue;
        qDreh(plan.lage, (gl * nS + a) * 4, plan.schollen[8 * a], plan.schollen[8 * a + 1], plan.schollen[8 * a + 2], wv, 0);
        qDreh(plan.lage, (gl * nS + c) * 4, plan.schollen[8 * c], plan.schollen[8 * c + 1], plan.schollen[8 * c + 2], wu, 0);
        const d = acosF(wv[0] * wu[0] + wv[1] * wu[1] + wv[2] * wu[2]);
        if (d < (plan.schollen[8 * a + 3] + plan.schollen[8 * c + 3]) * 1.05) { tOffen[ga * nG + gc] = plan.bilder[gl]; tOffen[gc * nG + ga] = plan.bilder[gl]; }
      }
    }
    // Rand-Gedächtnis bis zum Beginn dieses Abschnitts: je Scholle 32 Azimut-Fächer (Ende-Zeit, H0)
    let rand;
    if (b === 0) { rand = new Float32Array(nS * 64); for (let i = 0; i < nS * 32; i++) rand[2 * i] = -1e9; }
    else {
      const vor = abschnitt(plan, b - 1); rand = Float32Array.from(vor.rand);
      const tb = new Float64Array(6), qm = new Float64Array(8), Pw = new Float64Array(3), Po = new Float64Array(3), Cw = new Float64Array(3);
      const gS = plan.gS;
      for (let s = 0; s < nS; s++) {
        const g = vor.grp[s], wi = vor.winkel[g]; if (wi < 1e-6) continue;
        const ax = vor.achse[3 * g], ay = vor.achse[3 * g + 1], az = vor.achse[3 * g + 2];
        qAchse(ax, ay, az, wi * 0.5, qm, 0); qMul(qm, 0, plan.lage, ((b - 1) * nS + s) * 4, qm, 4);
        const mx = plan.schollen[8 * s], my = plan.schollen[8 * s + 1], mz = plan.schollen[8 * s + 2], rs = plan.schollen[8 * s + 3];
        qDreh(qm, 4, mx, my, mz, Cw, 0); tangente(mx, my, mz, tb);
        const geschw = wi * R / vor.dauer; // km/Ma am Äquator des Pols
        for (let f = 0; f < 32; f++) {
          const th = (f + 0.5) / 32 * TAU, ct = kcos(th), st = ksin(th);
          const dx = ct * tb[0] + st * tb[3], dy = ct * tb[1] + st * tb[4], dz = ct * tb[2] + st * tb[5];
          const c1 = kcos(rs), s1 = ksin(rs), c2 = kcos(rs * 1.2), s2 = ksin(rs * 1.2);
          qDreh(qm, 4, c1 * mx + s1 * dx, c1 * my + s1 * dy, c1 * mz + s1 * dz, Pw, 0);
          qDreh(qm, 4, c2 * mx + s2 * dx, c2 * my + s2 * dy, c2 * mz + s2 * dz, Po, 0);
          let innen = false;
          for (let i = vor.mStart[g]; i < vor.mStart[g + 1]; i++) {
            const o = vor.mList[i]; if (o === s) continue;
            const ow = new Float64Array(3); qMul(qm, 0, plan.lage, ((b - 1) * nS + o) * 4, tmp, 0);
            qDreh(tmp, 0, plan.schollen[8 * o], plan.schollen[8 * o + 1], plan.schollen[8 * o + 2], ow, 0);
            if (Po[0] * ow[0] + Po[1] * ow[1] + Po[2] * ow[2] > kcos(plan.schollen[8 * o + 3] * 0.95)) { innen = true; break; }
          }
          tangente(mx, my, mz, tb);
          if (innen) continue;
          const vx = ay * Pw[2] - az * Pw[1], vy = az * Pw[0] - ax * Pw[2], vz = ax * Pw[1] - ay * Pw[0];
          const vl = Math.sqrt(vx * vx + vy * vy + vz * vz); if (vl < 1e-9) continue;
          const cd = Cw[0] * Pw[0] + Cw[1] * Pw[1] + Cw[2] * Pw[2];
          let ox = -(Cw[0] - cd * Pw[0]), oy = -(Cw[1] - cd * Pw[1]), oz = -(Cw[2] - cd * Pw[2]); const ol = Math.sqrt(ox * ox + oy * oy + oz * oz) || 1;
          const front = (vx * ox + vy * oy + vz * oz) / (vl * ol);
          if (front < 0.35) continue;
          const s0 = Math.min(1.6, geschw * vl / 25); // dieselbe Rate-Norm wie der lebende Bogen (K5)
          rand[2 * (s * 32 + f)] = plan.bilder[b]; rand[2 * (s * 32 + f) + 1] = 4.4 * s0 * hebungReife(geschw * vl, vor.dauer) * gS * glatt(0.35, 0.7, front);
        }
      }
    }
    const A = { b, t0, t1, dauer, nG, nP: nG + nO, grp, achse, winkel, mStart, mList, schuerze, hinten, tOffen, rand };
    M.abs[b] = A; return A;
  }

  // Lage einer Scholle zur Zeit t (Quaternion in out)
  function lageScholle(plan, s, t, out, o) {
    const b = abschnittIndex(plan, t), A = abschnitt(plan, b);
    const u = (t - A.t0) / A.dauer, g = A.grp[s], e = tempo(u);
    qAchse(A.achse[3 * g], A.achse[3 * g + 1], A.achse[3 * g + 2], A.winkel[g] * e, _tqL, 0);
    qMul(_tqL, 0, plan.lage, (b * plan.nS + s) * 4, out, o);
  }
  const _tqL = new Float64Array(4);
  function lageOzean(plan, j, t, out, o) {
    const b = abschnittIndex(plan, t), A = abschnitt(plan, b);
    const u = (t - A.t0) / A.dauer, i = A.nG + j, e = tempo(u);
    qAchse(A.achse[3 * i], A.achse[3 * i + 1], A.achse[3 * i + 2], A.winkel[i] * e, _tqL, 0);
    qMul(_tqL, 0, plan.ozean, (b * plan.nO + j) * 4, out, o);
  }

  // ── Krusten-Schwelle Q: Quantil des Krustenfelds im ersten Bild (Fläche = krustenAnteil) ───────────────
  // Jede Scholle für sich (ohne Überdeckung): Σ Fläche(f_s > Q) = krustenAnteil der Kugel. Überdeckung im Lauf ist Kollision.
  function krustenSchwelle(plan) {
    const N = 4096, F = fib(N), werte = [];
    const E = ellipseJeScholle(plan);
    for (let s = 0; s < plan.nS; s++) {
      const mx = plan.schollen[8 * s], my = plan.schollen[8 * s + 1], mz = plan.schollen[8 * s + 2], aus = kcos(Math.min(PI, plan.schollen[8 * s + 3] * FENSTER * E[3 * s + 2]));
      for (let i = 0; i < N; i++) {
        const x = F[3 * i], y = F[3 * i + 1], z = F[3 * i + 2], d = x * mx + y * my + z * mz;
        if (d < aus) continue;
        const f = schollenFeld(plan, s, x, y, z, d, 80, 0); if (f > -0.6) werte.push(f);
      }
    }
    werte.sort((a, b) => b - a);
    const n = Math.floor(plan.koerper.krustenAnteil * N);
    if (n >= werte.length) throw new Error('planet: Krusten-Schwelle nicht lösbar');
    return werte[n];
  }

  // ── Scheibe ─────────────────────────────────────────────────────────────────────────────────────────────
  function scheibeKern(plan, t, ohneQ, bFest) {
    const M = memoVon(plan);
    const key = bFest === undefined ? t : t + '|' + bFest;   // bFest: Ende des Abschnitts bFest (u = 1), Leser nur der Nachklang
    if (!ohneQ && M.scheiben.has(key)) return M.scheiben.get(key);
    if (bFest !== undefined) abschnittIndex(plan, t);
    const b = bFest === undefined ? abschnittIndex(plan, t) : bFest, A = abschnitt(plan, b);
    const nS = plan.nS, nO = plan.nO, nG = A.nG, nP = nG + nO, R = plan.R;
    if (nP > MAX_P) throw new Error('planet: mehr als ' + MAX_P + ' Platten');
    const u = (t - A.t0) / A.dauer, e = tempo(u), ea = tempoAbl(u) / A.dauer;
    const sw = new Float64Array(nS * 3), sm = new Float64Array(nS * 9), sr = new Float64Array(nS), sAus = new Float64Array(nS);
    const qS = new Float64Array(nS * 4), tq = new Float64Array(4);
    for (let s = 0; s < nS; s++) {
      const g = A.grp[s];
      qAchse(A.achse[3 * g], A.achse[3 * g + 1], A.achse[3 * g + 2], A.winkel[g] * e, tq, 0);
      qMul(tq, 0, plan.lage, (b * nS + s) * 4, qS, 4 * s); qNorm(qS, 4 * s);
      qMatrix(qS, 4 * s, sm, 9 * s);
      const mx = plan.schollen[8 * s], my = plan.schollen[8 * s + 1], mz = plan.schollen[8 * s + 2];
      sw[3 * s] = sm[9 * s] * mx + sm[9 * s + 1] * my + sm[9 * s + 2] * mz;
      sw[3 * s + 1] = sm[9 * s + 3] * mx + sm[9 * s + 4] * my + sm[9 * s + 5] * mz;
      sw[3 * s + 2] = sm[9 * s + 6] * mx + sm[9 * s + 7] * my + sm[9 * s + 8] * mz;
      sr[s] = plan.schollen[8 * s + 3];
      sAus[s] = kcos(Math.min(PI, sr[s] * FENSTER * ellipseJeScholle(plan)[3 * s + 2]));
    }
    // Platten: Anker (Schwerpunkt bzw. Stätte), ω
    const pz = new Float64Array(nP * 3), pom = new Float64Array(nP * 3), rho = new Float64Array(nP);
    for (let g = 0; g < nG; g++) {
      let cx = 0, cy = 0, cz = 0;
      for (let i = A.mStart[g]; i < A.mStart[g + 1]; i++) { const s = A.mList[i], a = 1 - kcos(sr[s]); cx += a * sw[3 * s]; cy += a * sw[3 * s + 1]; cz += a * sw[3 * s + 2]; }
      const l = Math.sqrt(cx * cx + cy * cy + cz * cz) || 1; pz[3 * g] = cx / l; pz[3 * g + 1] = cy / l; pz[3 * g + 2] = cz / l;
      const om = A.winkel[g] * ea; pom[3 * g] = A.achse[3 * g] * om; pom[3 * g + 1] = A.achse[3 * g + 1] * om; pom[3 * g + 2] = A.achse[3 * g + 2] * om;
    }
    const oqT = new Float64Array(4), zj = new Float64Array(3);
    for (let j = 0; j < nO; j++) {
      const i = nG + j;
      qAchse(A.achse[3 * i], A.achse[3 * i + 1], A.achse[3 * i + 2], A.winkel[i] * e, tq, 0);
      qMul(tq, 0, plan.ozean, (b * nO + j) * 4, oqT, 0);
      qDreh(oqT, 0, plan.ozeanStart[4 * j], plan.ozeanStart[4 * j + 1], plan.ozeanStart[4 * j + 2], zj, 0);
      pz[3 * i] = zj[0]; pz[3 * i + 1] = zj[1]; pz[3 * i + 2] = zj[2]; rho[i] = plan.ozeanStart[4 * j + 3];
      const om = A.winkel[i] * ea; pom[3 * i] = A.achse[3 * i] * om; pom[3 * i + 1] = A.achse[3 * i + 1] * om; pom[3 * i + 2] = A.achse[3 * i + 2] * om;
    }
    const sgrp = new Int32Array(nS); for (let s = 0; s < nS; s++) sgrp[s] = A.grp[s];
    const S = {
      plan, zeitMa: t, b, abschnitt: A, nS, nG, nO, nP, R, sw, sm, sr, sAus, sgrp, qS, pz, pom, rho,
      bFest, nbStart: null, nbList: null, ketten: null, kettenN: 0, alterMa: t - A.t0 + 1, Q: ohneQ ? 0 : plan.Q, meerKm: 0, refKm: 0, kuesteF: 0,
      // B0 EINE Gestalt je Scheibe: jedes Feld, das ein späterer Leser setzt, steht hier — vorher wuchs die Scheibe Feld um Feld in
      // wechselnder Folge (Meer, Ketten, Mantel, Nachklang, Tafeln), und jeder Leser im Punkt-Pfad sah mehrere Gestalten (polymorph):
      // 6,11 → 4,60 µs je Punkt an erde-01, kein Byte bewegt
      paarC: null, sigmaKm: 0, eisKm: 0, landAnteil: 0, ozeanAlterMittel: 0, meerFertig: false,
      kettenAmp: null, kettenBreite: null, kettenG0: 0, kettenIdx: null, kettenCos: 0,
      dynC: undefined, dynS: undefined, nk: undefined, nahtAmp: undefined, randTafel: undefined,
      sEll: null, zKopf: null, zListe: null, zLB: null, zF: null, zN: 0, kKopf: null, kAnz: null, kListe: null, kN: 0, sKopf: null, sListe: null, sN: 0, paarTafel: null, paarZeilen: null,
    };
    if (ohneQ) return S;
    // Nachbar-Liste aus 4 096 Fibonacci-Proben
    // und die Paar-Rate: Mittel der Normal-Geschwindigkeit längs des gemeinsamen Rands (Proben näher als 250 km)
    const N = 4096, F = fib(N), adj = new Uint8Array(nP * nP), cSum = new Float64Array(nP * nP), cN = new Float64Array(nP * nP);
    const NACHBAR_KM = nachbarKm(R);
    for (let i = 0; i < N; i++) {
      plattenWertung(S, F[3 * i], F[3 * i + 1], F[3 * i + 2], true);
      const a = W_.best, c = W_.zweit;
      const m = c >= 0 ? (W_.sx[a] - W_.sx[c]) * 0.5 * R : 1e9;
      for (let j = 0; j < nP; j++) if (j !== a && (W_.sx[a] - W_.sx[j]) * 0.5 * R < NACHBAR_KM) { adj[a * nP + j] = 1; adj[j * nP + a] = 1; } // alle Platten, deren Schablonen (≤ 1 300 km) den Punkt erreichen können, plus zwei Proben-Abstände (K5: kein Nachbar tritt mitten in eine Schablone)
      if (m < 250) { paarRelativ(S, a, c, W_.qx, W_.qy, W_.qz); cSum[a * nP + c] += PR.c; cN[a * nP + c]++; cSum[c * nP + a] += PR.c; cN[c * nP + a]++; }
    }
    const paarC = new Float64Array(nP * nP);
    for (let i = 0; i < nP * nP; i++) paarC[i] = cN[i] > 0 ? cSum[i] / cN[i] : 0;
    S.paarC = paarC;
    const nbStart = new Int32Array(nP + 1); const L = [];
    for (let i = 0; i < nP; i++) { for (let j = 0; j < nP; j++) if (adj[i * nP + j]) L.push(j); nbStart[i + 1] = L.length; }
    S.nbStart = nbStart; S.nbList = Int32Array.from(L);
    // G3.6 die Ketten entstehen beim ersten Leser (punktRoh außerhalb der Hülle): die Scheiben der Hülle und des Bezugs liest keiner
    if (M.scheiben.size > 24) M.scheiben.delete(M.scheiben.keys().next().value);
    M.scheiben.set(key, S);
    return S;
  }

  // Hotspot-Ketten: Spur R_p(t)·R_p(T_k)⁻¹·h. Die Stützen sitzen auf dem ABSOLUTEN Takt T_k = 3,5·k Ma (K5): ein Kegel ist ein
  // Ausbruch zur Zeit T_k und fährt mit der Platte p, die ZU DIESER ZEIT über dem Hotspot lag (G3.1; vorher die Platte von jetzt —
  // kippte sie, sprang die ganze Kette). Die Platte je (Hotspot, k) steht in einer Tafel im Plan-Memo: jede Scheibe liest dieselbe.
  // Der jüngste wächst über 3,5 Ma (glatt), der älteste klingt zwischen 80,5 und 84 Ma aus. Abklingen: Seamount e^(−τ/32),
  // Dom über Kruste e^(−τ/4), je Stütze in kettenAmp.
  function kettenBauen(S) {
    const plan = S.plan, t = S.zeitMa, nH = plan.nH, K = new Float64Array(nH * 24 * 4), KA = new Float64Array(nH * 24 * 2), KB = new Float64Array(nH * 24);
    const qa = new Float64Array(4), qb = new Float64Array(4), qi = new Float64Array(4), qr = new Float64Array(4), v = new Float64Array(3);
    const idx = [], g0 = Math.floor(t / 3.5);
    for (let h = 0; h < nH; h++) {
      const beg = plan.hotspots[6 * h + 3], end = plan.hotspots[6 * h + 4];
      if (beg > t || end < t - 84) continue;
      const hx = plan.hotspots[6 * h], hy = plan.hotspots[6 * h + 1], hzz = plan.hotspots[6 * h + 2];
      let cnt = 0;
      for (let kk = 0; kk < 24; kk++) {
        const tt = (g0 - kk) * 3.5, tau = t - tt;
        if (tt < beg || tt > end || tt < plan.bilder[0]) { K[(h * 24 + kk) * 4 + 3] = -1; continue; }
        // Gegner 2 (F2 Perlenschnur): ein Ausbruch fällt nicht auf den Takt — er liegt 0…3 Ma nach T_k (die Stütze fährt ab da mit
        // der Platte: ungleicher Abstand), seine Stärke streut 0,35…1,25 (jeder achte fällt aus), seine Breite 0,7…1,25. Der Takt
        // T_k bleibt die Stütze (K5): das Einblenden liest die Zeit seit dem Ausbruch, das Ausblenden die Zeit seit T_k — stetig in t.
        const kAbs = g0 - kk, jt = 3.0 * planetZufall(plan.k, 240, h, kAbs), tauE = tau - jt;
        const zSt = planetZufall(plan.k, 242, h, kAbs), staerke = zSt < 0.125 ? 0 : 0.35 + 0.9 * (zSt - 0.125) / 0.875;
        if (staerke === 0) { K[(h * 24 + kk) * 4 + 3] = -1; continue; }   // kein Ausbruch in diesem Takt: weder Kegel noch Vulkan
        const ref = kegelPlatte(plan, h, kAbs), istKont = ref >= 0, rr = istKont ? ref : -1 - ref;
        const tR = tt + jt < t ? tt + jt : t;   // vor dem Ausbruch ist das Gewicht 0; die Lage hält bei t
        if (istKont) { lageScholle(plan, rr, t, qa, 0); lageScholle(plan, rr, tR, qb, 0); } else { lageOzean(plan, rr, t, qa, 0); lageOzean(plan, rr, tR, qb, 0); }
        qi[0] = -qb[0]; qi[1] = -qb[1]; qi[2] = -qb[2]; qi[3] = qb[3];
        qMul(qa, 0, qi, 0, qr, 0); qDreh(qr, 0, hx, hy, hzz, v, 0);
        const ii = (h * 24 + kk) * 4; K[ii] = v[0]; K[ii + 1] = v[1]; K[ii + 2] = v[2]; K[ii + 3] = tau; cnt++;
        const wj = glatt(0, 3.5, tauE) * (1 - glatt(80.5, 84, tau)) * staerke;
        KA[(h * 24 + kk) * 2] = wj * kexp(-tauE / 32); KA[(h * 24 + kk) * 2 + 1] = wj * kexp(-tauE / 4);
        KB[h * 24 + kk] = 0.7 + 0.55 * planetZufall(plan.k, 241, h, kAbs);
      }
      if (cnt > 0) idx.push(h);
    }
    // dicht gepackt: nur die Ketten, die zur Zeit t Stützen tragen (die Hüll-Kappe je Kette fiel mit dem Zellen-Index, kettenKandidaten)
    const n = idx.length, Kc = new Float64Array(n * 96), ka = new Float64Array(n * 48), kb = new Float64Array(n * 24);
    for (let c = 0; c < n; c++) { const h = idx[c]; Kc.set(K.subarray(h * 96, h * 96 + 96), c * 96); ka.set(KA.subarray(h * 48, h * 48 + 48), c * 48); kb.set(KB.subarray(h * 24, h * 24 + 24), c * 24); }
    S.ketten = Kc; S.kettenAmp = ka; S.kettenBreite = kb; S.kettenG0 = g0; S.kettenIdx = Int32Array.from(idx); S.kettenCos = kcos(Math.min(PI, 300 / S.R));
  }

  // G3.1 die Platte über dem Hotspot h zur Ausbruchs-Zeit T = 3,5·kAbs Ma: Bezugs-Scholle (≥ 0) einer Kontinent-Platte oder −1 − j für
  // die Ozean-Platte j; dieselbe Regel wie zuvor (Kruste der Gruppe, sonst die Wertung), gerechnet an einer leichten Scheibe der Zeit T.
  function kegelPlatte(plan, h, kAbs) {
    const M = memoVon(plan); if (!M.kegelPl) { M.kegelPl = new Map(); M.kegelS = new Map(); }
    const key = h * 65536 + kAbs + 32768; const v = M.kegelPl.get(key); if (v !== undefined) return v;
    let S = M.kegelS.get(kAbs);   // leicht: Lage und Wertung, ohne Nachbarn (nie im Memo der Scheiben), eine je Takt
    if (!S) { S = scheibeKern(plan, kAbs * 3.5, true); S.Q = plan.Q; if (M.kegelS.size > 64) M.kegelS.delete(M.kegelS.keys().next().value); M.kegelS.set(kAbs, S); }
    const hx = plan.hotspots[6 * h], hy = plan.hotspots[6 * h + 1], hzz = plan.hotspots[6 * h + 2];
    const fk = krusteFeld(S, hx, hy, hzz, 400, 0); const fg = W_.fGrp;
    plattenWertung(S, hx, hy, hzz);
    let p = W_.best; if (fk > S.Q - 0.06 && fg >= 0) p = fg;
    const r = p < S.nG ? S.abschnitt.mList[S.abschnitt.mStart[p]] : -1 - (p - S.nG);
    M.kegelPl.set(key, r); return r;
  }
  // B0 Die Kosten an den Ort, nie an die Zahl der Schollen (Gebot 7): fern der eigenen Kruste ist der Abstand einer Gruppe das Minimum
  // über ihre Schollen — vorher je Punkt über JEDE Scholle der Gruppe (bei nS 40 im Mittel 24 ellAbst und 35 acosF je Punkt). Eine Zelle
  // des Würfel-Gitters (6·ZN² Zellen, Halbmesser ≤ 0,07 rad) trägt je Gruppe nur die Schollen, deren untere Schranke in der Zelle unter
  // der kleinsten oberen Schranke liegt (fak ∈ [1/a, a], acosF ±2·10⁻⁸ rad, Z_RAND deckt beides): dasselbe Minimum. Gebaut am ersten
  // Punkt der Zelle, je Scheibe (die Schollen fahren mit der Zeit).
  const ZN = 16, Z_RAND = 1e-6;
  let ZMITTE = null;   // je Zelle: Mitte (3) und Halbmesser (1), einmal je Lauf
  function zellenMitten() {
    const n = 6 * ZN * ZN, Z = new Float64Array(4 * n), e = new Float64Array(15);
    const richtung = (f, u, v, o) => {
      const sg = (f & 1) ? -1 : 1, a = f >> 1;
      const px = a === 0 ? sg : u, py = a === 0 ? u : (a === 1 ? sg : v), pz = a === 2 ? sg : v, l = Math.sqrt(px * px + py * py + pz * pz);
      e[o] = px / l; e[o + 1] = py / l; e[o + 2] = pz / l;
    };
    for (let f = 0; f < 6; f++) for (let i = 0; i < ZN; i++) for (let j = 0; j < ZN; j++) {
      const u0 = -1 + 2 * i / ZN, u1 = -1 + 2 * (i + 1) / ZN, v0 = -1 + 2 * j / ZN, v1 = -1 + 2 * (j + 1) / ZN, zi = (f * ZN + i) * ZN + j;
      richtung(f, 0.5 * (u0 + u1), 0.5 * (v0 + v1), 0);
      richtung(f, u0, v0, 3); richtung(f, u1, v0, 6); richtung(f, u0, v1, 9); richtung(f, u1, v1, 12);
      let r = 0; for (let c = 3; c < 15; c += 3) { const w = acosF(e[0] * e[c] + e[1] * e[c + 1] + e[2] * e[c + 2]); if (w > r) r = w; }
      Z[4 * zi] = e[0]; Z[4 * zi + 1] = e[1]; Z[4 * zi + 2] = e[2]; Z[4 * zi + 3] = r;
    }
    return Z;
  }
  function zelleVon(x, y, z) {
    const ax = Math.abs(x), ay = Math.abs(y), az = Math.abs(z);
    let f, u, v;
    if (ax >= ay && ax >= az) { f = x > 0 ? 0 : 1; u = y / ax; v = z / ax; }
    else if (ay >= az) { f = y > 0 ? 2 : 3; u = x / ay; v = z / ay; }
    else { f = z > 0 ? 4 : 5; u = x / az; v = y / az; }
    let i = Math.floor((u + 1) * 0.5 * ZN), j = Math.floor((v + 1) * 0.5 * ZN);
    i = i < 0 ? 0 : (i >= ZN ? ZN - 1 : i); j = j < 0 ? 0 : (j >= ZN ? ZN - 1 : j);
    return (f * ZN + i) * ZN + j;
  }
  const _zTh = new Float64Array(3 * 64);
  function zuwachs(buf, n, Art) { if (n <= buf.length) return buf; const b = new Art(Math.max(n, buf.length + (buf.length >> 1))); b.set(buf); return b; }
  // Block der Zelle in S.zListe ab o: nG + 1 relative Anfänge (je Gruppe g ihre Kandidaten von o + zListe[o + g] bis o + zListe[o + g + 1]),
  // dahinter die Schollen (nG + nS ≤ 96 < 256: ein Byte je Eintrag), je Gruppe aufsteigend nach ihrer unteren Schranke in der Zelle;
  // parallel je Eintrag diese Schranke (zLB, Int16 in 1/1 024 rad) und der kleinste Ellipsen-Faktor der Zelle (zF, Uint8 in 1/160),
  // beide nach unten gerundet: Schranken bleiben Schranken
  function zellenKandidaten(S, x, y, z) {
    const zi = zelleVon(x, y, z);
    if (S.zKopf === null) { S.zKopf = new Int32Array(6 * ZN * ZN).fill(-1); S.zListe = new Uint8Array(1024); S.zN = 0; }
    const o0 = S.zKopf[zi]; if (o0 >= 0) return o0;
    const Zm = ZMITTE || (ZMITTE = zellenMitten()), A = S.abschnitt, sw = S.sw, sr = S.sr, Q = S.Q, E = ellipseJeScholle(S.plan);
    const cx = Zm[4 * zi], cy = Zm[4 * zi + 1], cz = Zm[4 * zi + 2], r = Zm[4 * zi + 3] + Z_RAND;
    const o = S.zN; S.zKopf[zi] = o;
    const nMax = o + S.nG + 1 + S.nS, L = S.zListe = zuwachs(S.zListe, nMax, Uint8Array); let n = o + S.nG + 1;
    if (S.zLB === null) { S.zLB = new Int16Array(L.length); S.zF = new Uint8Array(L.length); }
    const ZB = S.zLB = zuwachs(S.zLB, L.length, Int16Array), ZF = S.zF = zuwachs(S.zF, L.length, Uint8Array);
    const sm = S.sm, TG = tangentenJeScholle(S.plan);
    for (let g = 0; g < S.nG; g++) {
      let ubMin = Infinity;
      for (let i = A.mStart[g]; i < A.mStart[g + 1]; i++) {
        const s = A.mList[i], dc = cx * sw[3 * s] + cy * sw[3 * s + 1] + cz * sw[3 * s + 2], th = acosF(dc), a = E[3 * s + 2], k = i - A.mStart[g];
        // fak² = 1/a² + (a² − 1/a²)·sin²ψ, ψ das Azimut um die Scholle gegen ihre Ellipse: in der Zelle weicht ψ höchstens um
        // δ = asin(sin r / sin θ) ≤ (π/2)·r / sin θ ab, und sin²ψ ist 1-Lipschitz in ψ
        let s2lo = 0, s2hi = 1;
        const sinTh = Math.sqrt(Math.max(0, 1 - dc * dc));
        if (sinTh > 2 * r && th > r && th + r < PI) {
          const o = 9 * s, lx = sm[o] * cx + sm[o + 3] * cy + sm[o + 6] * cz, ly = sm[o + 1] * cx + sm[o + 4] * cy + sm[o + 7] * cz, lz = sm[o + 2] * cx + sm[o + 5] * cy + sm[o + 8] * cz;
          const pu = lx * TG[6 * s] + ly * TG[6 * s + 1] + lz * TG[6 * s + 2], pv = lx * TG[6 * s + 3] + ly * TG[6 * s + 4] + lz * TG[6 * s + 5];
          const ru = E[3 * s] * pu + E[3 * s + 1] * pv, rv = -E[3 * s + 1] * pu + E[3 * s] * pv, q2 = ru * ru + rv * rv;
          if (q2 > 1e-18) { const s2 = rv * rv / q2, dl = HALBPI * r / sinTh + Z_RAND; s2lo = Math.max(0, s2 - dl); s2hi = Math.min(1, s2 + dl); }
        }
        const fLo = Math.sqrt(1 / (a * a) + (a * a - 1 / (a * a)) * s2lo) * (1 - 1e-9), fHi = Math.sqrt(1 / (a * a) + (a * a - 1 / (a * a)) * s2hi) * (1 + 1e-9);
        _zTh[3 * k] = (th > r ? th - r : 0) * fLo - sr[s] * (1 - Q); _zTh[3 * k + 2] = fLo;
        // B1 die obere Schranke gilt nur, wo die Scholle in der GANZEN Zelle außerhalb ihres Fensters liegt: darin liest die Wertung
        // das Feld mit Lappen ((Q − f)·r), das die Geometrie nicht schrankt
        const ub = Math.min(PI + Z_RAND, th + r) * fHi - sr[s] * (1 - Q); _zTh[3 * k + 1] = ub;
        if (ub < ubMin && th - r > Math.min(PI, sr[s] * FENSTER * a) + 1e-5) ubMin = ub;
      }
      L[o + g] = n - o;
      const n0 = n;
      for (let i = A.mStart[g]; i < A.mStart[g + 1]; i++) {
        const k = i - A.mStart[g]; if (!(_zTh[3 * k] < ubMin)) continue;
        const lb = Math.max(-32768, Math.min(32767, Math.floor(_zTh[3 * k] * 1024))), fl = Math.min(255, Math.floor(_zTh[3 * k + 2] * 160 * (1 - 1e-9)));
        let p = n++; while (p > n0 && ZB[p - 1] > lb) { L[p] = L[p - 1]; ZB[p] = ZB[p - 1]; ZF[p] = ZF[p - 1]; p--; }
        L[p] = A.mList[i]; ZB[p] = lb; ZF[p] = fl;
      }
    }
    L[o + S.nG] = n - o; S.zN = n;
    return o;
  }
  // B0 dasselbe Gitter für die Hotspot-Ketten: je Zelle die Stützen (q2·24 + kk, in der Folge des Gangs), deren 300-km-Scheibe die
  // Zelle berühren kann. Vorher prüfte jeder Punkt jede Stütze jeder Kette, deren Kappe ihn deckt — auf dem Mond deckt fast jede
  // Kappe jeden Punkt (755 von 1 775 Proben in punktRoh). Dieselben Stützen in derselben Folge: dieselben Bytes.
  function kettenKandidaten(S, x, y, z) {
    const zi = zelleVon(x, y, z);
    if (S.kKopf === null) { S.kKopf = new Int32Array(6 * ZN * ZN).fill(-1); S.kAnz = new Uint16Array(6 * ZN * ZN); S.kListe = new Uint16Array(1024); S.kN = 0; }
    if (S.kKopf[zi] >= 0) return zi;
    const Zm = ZMITTE || (ZMITTE = zellenMitten()), K = S.ketten, nK = S.kettenIdx.length;
    const cx = Zm[4 * zi], cy = Zm[4 * zi + 1], cz = Zm[4 * zi + 2], schwelle = kcos(Math.min(PI, 300 / S.R + Zm[4 * zi + 3] + Z_RAND));
    const o = S.kN; let n = o;
    for (let q = 0; q < nK * 24; q++) {
      const ii = 4 * q; if (K[ii + 3] < 0) continue;
      if (cx * K[ii] + cy * K[ii + 1] + cz * K[ii + 2] < schwelle) continue;
      S.kListe = zuwachs(S.kListe, n + 1, Uint16Array); S.kListe[n++] = q;
    }
    S.kKopf[zi] = o; S.kAnz[zi] = n - o; S.kN = n;
    return zi;
  }
  // B0 dasselbe Gitter für das Krustenfeld: je Zelle die Schollen, deren Fenster (d ≥ sAus, Winkel sr·FENSTER·a) die Zelle erreichen
  // kann, aufsteigend wie der Gang. Vorher prüfte jeder Punkt jede Scholle (nS Skalarprodukte, bei nS 40 der Löwenanteil von
  // krusteFeld). Die Prüfung je Punkt bleibt; die Zelle streicht nur, was dort sicher außerhalb liegt: dieselben Bytes.
  function krustenKandidaten(S, x, y, z) {
    const zi = zelleVon(x, y, z);
    if (S.sKopf === null) { S.sKopf = new Int32Array(6 * ZN * ZN).fill(-1); S.sListe = new Uint8Array(1024); S.sN = 0; }
    const o0 = S.sKopf[zi]; if (o0 >= 0) return o0;
    const Zm = ZMITTE || (ZMITTE = zellenMitten()), sw = S.sw, sr = S.sr, E = ellipseJeScholle(S.plan);
    const cx = Zm[4 * zi], cy = Zm[4 * zi + 1], cz = Zm[4 * zi + 2], r = Zm[4 * zi + 3] + Z_RAND;
    const o = S.sN; S.sKopf[zi] = o;
    const L = S.sListe = zuwachs(S.sListe, o + 1 + S.nS, Uint8Array); let n = o + 1;
    for (let s = 0; s < S.nS; s++) {
      const al = Math.min(PI, sr[s] * FENSTER * E[3 * s + 2]) + 1e-5;   // der Winkel von sAus, kcos ±10⁻¹⁶ in 10⁻⁵ rad gedeckt
      if (al < PI && acosF(cx * sw[3 * s] + cy * sw[3 * s + 1] + cz * sw[3 * s + 2]) - r > al) continue;
      L[n++] = s;
    }
    L[o] = n - o - 1; S.sN = n;
    return o;
  }
  // ── Platten-Wertung (gerichtete Potenz-Wertung, K1/K3) ─────────────────────────────────────────────────
  const W_ = { sc: new Float64Array(MAX_P), sx: new Float64Array(MAX_P), dC: new Float64Array(MAX_P), best: -1, zweit: -1, qx: 0, qy: 0, qz: 0, fGrp: -1,
    an: new Int32Array(MAX_P), px: 0, py: 0, pz: 0, dn: new Float64Array(3) };
  const _dIn = new Float64Array(MAX_P), _anIn = new Int32Array(MAX_P);
  // B1 der elliptische Abstand fern des Fensters liest EINE 2×3-Matrix je Scholle und Scheibe (Drehung · Tangente · Ellipse vorab
  // gefaltet): 6 statt 19 Produkte je Kandidat, ±10⁻¹⁰ km (nur Rundung). Der Gang über die fernen Gruppen trägt die Kosten der
  // Platten-Zahl (kosten.platten nP 7 ↔ 19: +41 → +35 %)
  function ellMatrix(S) {
    const nS = S.plan.nS, sm = S.sm, TG = tangentenJeScholle(S.plan), E = ellipseJeScholle(S.plan), M = new Float64Array(6 * nS);
    for (let s = 0; s < nS; s++) for (let c = 0; c < 3; c++) {
      const o = 9 * s + 3 * c, pu = sm[o] * TG[6 * s] + sm[o + 1] * TG[6 * s + 1] + sm[o + 2] * TG[6 * s + 2], pv = sm[o] * TG[6 * s + 3] + sm[o + 1] * TG[6 * s + 4] + sm[o + 2] * TG[6 * s + 5];
      M[6 * s + c] = E[3 * s] * pu + E[3 * s + 1] * pv; M[6 * s + 3 + c] = -E[3 * s + 1] * pu + E[3 * s] * pv;
    }
    return (S.sEll = M);
  }
  // Gegner 3: Plattengrenzen sind fraktal, keine Kreisbögen und Polylinien — Verzug in drei Oktaven (2 600 · 800 · 260 km),
  // der Versatz weich auf PLATTEN_VERZUG_KM begrenzt (die Nachbar-Liste rechnet mit genau dieser Schranke). → q (normiert) in aus3
  function verzug(R, sw0, x, y, z, aus3) {
    let qx = x, qy = y, qz = z, dx = 0, dy = 0, dz = 0;
    for (let o = 0; o < 3; o++) {
      const wf = R / VERZUG_LAM[o], a = VERZUG_AMP[o], so = sw0 + 3 * o;
      dx += a * rausch(so, x * wf, y * wf, z * wf); dy += a * rausch(so + 1, x * wf + 5.1, y * wf, z * wf); dz += a * rausch(so + 2, x * wf, y * wf - 3.3, z * wf);
    }
    const dl = Math.sqrt(dx * dx + dy * dy + dz * dz), kap = dl > 1e-9 ? PLATTEN_VERZUG_KM / Math.sqrt(dl * dl + PLATTEN_VERZUG_KM * PLATTEN_VERZUG_KM) : 1;
    qx += dx * kap / R; qy += dy * kap / R; qz += dz * kap / R;
    const ql = Math.sqrt(qx * qx + qy * qy + qz * qz); aus3[0] = qx / ql; aus3[1] = qy / ql; aus3[2] = qz / ql;
  }
  function plattenWertung(S, x, y, z, grob) {
    const R = S.R, plan = S.plan;
    const sw0 = plan.saatW;
    let qx = x, qy = y, qz = z;
    if (!grob) { verzug(R, sw0, x, y, z, W_.dn); qx = W_.dn[0]; qy = W_.dn[1]; qz = W_.dn[2]; W_.px = x; W_.py = y; W_.pz = z; }
    else { const ql = Math.sqrt(qx * qx + qy * qy + qz * qz); qx /= ql; qy /= ql; qz /= ql; }
    W_.qx = qx; W_.qy = qy; W_.qz = qz;
    const A = S.abschnitt, sw = S.sw, sr = S.sr, sc = W_.sc, Q = S.Q;
    let best = -1, bv = -1e9, zw = -1, zv = -1e9, zo = -1, dIn = null;
    for (let g = 0; g < S.nG; g++) {
      // Abstand zur Krusten-Kante der Gruppe aus DEMSELBEN Krustenfeld (mit Rauschen), das die Küste zieht (K1);
      // fern der Schollen (Feld ohne Rauschen) dieselbe Formel geometrisch — stetig am Übergang.
      let dmin = 1e9, an = -1;
      if (grob) { // grobe Lesart (untere Schranke): Obermenge der Nachbarn
        for (let i = A.mStart[g]; i < A.mStart[g + 1]; i++) {
          const s = A.mList[i];
          const lb = acosF(x * sw[3 * s] + y * sw[3 * s + 1] + z * sw[3 * s + 2]) / ellipseJeScholle(plan)[3 * s + 2] - sr[s] * (1 - Q);
          if (lb < dmin) { dmin = lb; an = s; }
        }
      } else {
        // B1 der Abstand der Gruppe ist das Minimum je Scholle: im Fenster aus ihrem GROBEN Feld (Q − f_s)·r_s — es zieht die Küste —,
        // außerhalb geometrisch; am Rand des Fensters trägt das Feld kein Rauschen (FENSTER), beide sind dort dieselbe Zahl: dmin ist
        // stetig. Vorher schaltete gF > −0,74 zwischen beiden (am Rand des Fensters mit Lappen) und r las die beste Scholle (r_a → r_b).
        if (dIn === null) {
          dIn = _dIn; for (let h = 0; h < S.nG; h++) { _dIn[h] = 1e9; _anIn[h] = -1; }
          for (let q = 0; q < KF.nIn; q++) { const s = KF.inL[q], h = S.sgrp[s], d = (Q - KF.sFg[s]) * sr[s]; if (d < _dIn[h]) { _dIn[h] = d; _anIn[h] = s; } }
        }
        dmin = _dIn[g]; an = _anIn[g];
        // B0 nur die Kandidaten der Zelle (zellenKandidaten): dasselbe Minimum ohne den Gang über jede Scholle der Gruppe
        if (zo < 0) zo = zellenKandidaten(S, x, y, z);
        const ZL = S.zListe, ZB = S.zLB, ZF = S.zF, EM = S.sEll || ellMatrix(S), E = ellipseJeScholle(plan);
        for (let i = zo + ZL[zo + g], i1 = zo + ZL[zo + g + 1]; i < i1; i++) {
          // die Schranke der Zelle steigt im Gang: liegt sie über dem Kleinsten, liegen alle weiteren dort (dmin ist ein Minimum —
          // die Folge ändert es nicht; an liest nur an ≥ 0)
          if (ZB[i] * (1 / 1024) >= dmin) break;
          const s = ZL[i]; if (KF.sIn[s]) continue;   // im Fenster: oben aus dem Feld
          const ac = acosF(x * sw[3 * s] + y * sw[3 * s + 1] + z * sw[3 * s + 2]), sq = sr[s] * (1 - Q);
          // untere Schranke am Punkt mit dem kleinsten Faktor der Zelle (zF ≤ fak): genau, nur schneller
          if (ac * (ZF[i] * 0.00625) - sq >= dmin) continue;
          // elliptischer Winkel-Abstand zur Mitte der Scholle s (dieselbe Ellipse wie ihr Krustenfeld), der Winkel EINMAL je Kandidat
          const o = 6 * s, ru = EM[o] * x + EM[o + 1] * y + EM[o + 2] * z, rv = EM[o + 3] * x + EM[o + 4] * y + EM[o + 5] * z, a = E[3 * s + 2], q2 = ru * ru + rv * rv;
          const fak = q2 > 1e-18 ? Math.sqrt((ru * ru / (a * a) + rv * rv * a * a) / q2) : 1;
          const d = ac * fak - sq;
          if (d < dmin) { dmin = d; an = s; }
        }
      }
      W_.dC[g] = dmin; W_.an[g] = an;
      const ox0 = S.pom[3 * g], oy0 = S.pom[3 * g + 1], oz0 = S.pom[3 * g + 2];
      const vx = oy0 * qz - oz0 * qy, vy = oz0 * qx - ox0 * qz, vz = ox0 * qy - oy0 * qx; const vl = Math.sqrt(vx * vx + vy * vy + vz * vz);
      let reach = 0.5 * (A.schuerze[g] + A.hinten[g]);
      if (vl > 1e-12 && an >= 0) { // vorn/hinten vom Schwerpunkt der Platte aus (stetig über den Wechsel der nächsten Scholle)
        const ax = S.pz[3 * g], ay = S.pz[3 * g + 1], az = S.pz[3 * g + 2], cd = ax * qx + ay * qy + az * qz;
        const ox = -(ax - cd * qx), oy = -(ay - cd * qy), oz = -(az - cd * qz), ol = Math.sqrt(ox * ox + oy * oy + oz * oz);
        if (ol > 1e-12) {
          const front = (vx * ox + vy * oy + vz * oz) / (vl * ol);
          let tt = (0.35 - front) / 0.8; tt = tt < 0 ? 0 : (tt > 1 ? 1 : tt);
          reach = A.schuerze[g] + (A.hinten[g] - A.schuerze[g]) * tt * tt * (3 - 2 * tt);
        }
      }
      const v = reach - (dmin < 0 ? dmin * 12 : dmin); sc[g] = v; W_.sx[g] = reach - dmin; // K1: im Krusten-Inneren gewinnt die Kruste immer (×12 nur die Entscheidung; die Schablonen messen wahre Distanz sx)
      if (v > bv) { zw = best; zv = bv; best = g; bv = v; } else if (v > zv) { zw = g; zv = v; }
    }
    for (let i = S.nG; i < S.nP; i++) {
      const v = S.rho[i] - acosF(qx * S.pz[3 * i] + qy * S.pz[3 * i + 1] + qz * S.pz[3 * i + 2]);
      sc[i] = v; W_.sx[i] = v; W_.dC[i] = 9;
      if (v > bv) { zw = best; zv = bv; best = i; bv = v; } else if (v > zv) { zw = i; zv = v; }
    }
    W_.best = best; W_.zweit = zw;
  }

  // ── Feld EINER Scholle im eigenen Rahmen: elliptisches Fenster über den Radius + verzogenes fBm im Rand-Gürtel ──
  function ellipseJeScholle(plan) {
    if (plan === EL_P) return EL_V;
    const M = memoVon(plan);
    if (!M.ell) {
      const E = new Float64Array(plan.nS * 3);
      for (let s = 0; s < plan.nS; s++) { const th = PI * planetZufall(plan.k, 28, s, 0); E[3 * s] = kcos(th); E[3 * s + 1] = ksin(th); E[3 * s + 2] = 1 + 0.6 * planetZufall(plan.k, 29, s, 0); }
      M.ell = E;
    }
    EL_P = plan; EL_V = M.ell; return M.ell;
  }
  function schollenFeld(plan, s, lx, ly, lz, d, lamCut, nurGrob) {
    const R = plan.R, rs = plan.schollen[8 * s + 3], TG = tangentenJeScholle(plan), E = ellipseJeScholle(plan);
    const pu = lx * TG[6 * s] + ly * TG[6 * s + 1] + lz * TG[6 * s + 2], pv = lx * TG[6 * s + 3] + ly * TG[6 * s + 4] + lz * TG[6 * s + 5];
    const ru = E[3 * s] * pu + E[3 * s + 1] * pv, rv = -E[3 * s + 1] * pu + E[3 * s] * pv, a = E[3 * s + 2], q2 = ru * ru + rv * rv;
    const fak = q2 > 1e-18 ? Math.sqrt((ru * ru / (a * a) + rv * rv * a * a) / q2) : 1;
    // G1.2 Lappen in zwei Bändern: das GROBE Band (λ min(6 000 km, 2·rs) … 0,45·λ0) liegt auf dem ganzen Feld ab f > −1,3 mit
    // Amplitude LAPPEN_GROB — es trägt Halbinseln, Buchten und die Gestalt; die Tektonik liest nur dieses Band (KF.sFg).
    // Das FEINE Band (0,45·λ0 … lamCut) liegt wie zuvor nur im Küsten-Gürtel, sein Fenster liest das GROBE f; das Profil liest voll.
    let f = 1 - acosF(d) * fak / rs;
    SF.grob = f;
    if (f > -1.3) {
      const seed = plan.schollen[8 * s + 5] | 0, lam0 = Math.min(3000, rs * R * 1.0), lamG = Math.min(6000, rs * R * 2.0), lamF = lam0 * 0.45;
      // Verzug (Domain-Warp) im eigenen Rahmen, dann fBm: die Küste zieht im Rand-Gürtel das Rauschen
      const wf = R / (lam0 * 1.1);
      const w1 = rausch(seed + 11, lx * wf, ly * wf, lz * wf), w2 = rausch(seed + 12, lx * wf + 3.7, ly * wf, lz * wf), w3 = rausch(seed + 13, lx * wf, ly * wf - 2.9, lz * wf);
      // Gegner 3 (Fell-Küste, Schmier-Fahne): der Gewinn je Oktave bleibt 0,75 — gemessen trägt er die Küsten-Dimension D 1,18
      // (kueste.dimension, Band 1,15–1,35); 0,59 glättete auf D 1,08, 0,70 auf 1,13 (beide ROT). Die Fahnen kamen vom Verzug:
      // er bleibt jetzt unter einer halben Wellenlänge (0,45 statt 0,8). Die Hülle liest dieselbe Reihe, nur früher abgeschnitten
      // (vorher eigener Gewinn 0,62 — ein Zwilling der Reihe).
      const wamp = 0.45 * lam0 / R;
      const ux = lx + wamp * w1, uy = ly + wamp * w2, uz = lz + wamp * w3;
      const lap = plan.schollen[8 * s + 6];
      f += LAPPEN_GROB * fbmKm(seed + 7, ux, uy, uz, R, lamG, Math.max(lamCut, lamF), KUESTE_GEWINN) * glatt(-1.3, -0.5, f) * lap;
      SF.grob = f;
      if (!nurGrob && lamCut < lamF && f > -0.75 && f < 0.6) {
        f += LAPPEN_FEIN * fbmKm(seed, ux, uy, uz, R, lamF, lamCut, KUESTE_GEWINN) * glatt(-0.75, -0.25, f) * (1 - glatt(0.3, 0.6, f)) * lap;
      }
    }
    return f;
  }

  // ── Krustenfeld: Vereinigung aller Schollen-Felder, jedes im eigenen Rahmen (K1) ──────────────────────
  const SF = { grob: 0 };   // das GROBE Feld der zuletzt gerechneten Scholle (G1.3: die Tektonik liest es)
  const KF = { gV: new Float64Array(MAX_P), sBest: -1, fBest: -9, sF: new Float64Array(64), sFg: new Float64Array(64), sLx: new Float64Array(64 * 3), sIn: new Uint8Array(64), inL: new Uint8Array(64), nIn: 0, lamCut: 32 };
  function krusteFeld(S, x, y, z, fussKm, nurGrob) {
    const plan = S.plan, R = S.R, sw = S.sw, sm = S.sm, sr = S.sr, Q = S.Q;
    const lamCut = Math.max(32, 2 * fussKm);
    const gV = KF.gV; for (let g = 0; g < S.nG; g++) gV[g] = -9;
    let fBest = -9, sBest = -1, nIn = 0;
    // sIn trägt genau die Schollen im Fenster (Leser: die Kante der besten Scholle); sF, sFg, sLx lesen alle nur über inL
    for (let q = 0; q < KF.nIn; q++) KF.sIn[KF.inL[q]] = 0;
    const ko = krustenKandidaten(S, x, y, z), KL = S.sListe;
    for (let e = ko + 1, e1 = ko + 1 + KL[ko]; e < e1; e++) {
      const s = KL[e];
      const d = x * sw[3 * s] + y * sw[3 * s + 1] + z * sw[3 * s + 2];
      if (d < S.sAus[s]) continue;
      const o = 9 * s;
      const lx = sm[o] * x + sm[o + 3] * y + sm[o + 6] * z, ly = sm[o + 1] * x + sm[o + 4] * y + sm[o + 7] * z, lz = sm[o + 2] * x + sm[o + 5] * y + sm[o + 8] * z;
      KF.sLx[3 * s] = lx; KF.sLx[3 * s + 1] = ly; KF.sLx[3 * s + 2] = lz; KF.sIn[s] = 1; KF.inL[nIn++] = s;
      const f = schollenFeld(plan, s, lx, ly, lz, d, lamCut, nurGrob);
      const fg = SF.grob; KF.sF[s] = f; KF.sFg[s] = fg;
      const g = S.sgrp[s], av = gV[g];
      // weiches Maximum in der Gruppe: gV voll (Profil, K1-Vorrang, Q); die Tektonik liest das grobe Feld je Scholle (sFg, G1.3)
      const hv = Math.max(0.1 - Math.abs(av - f), 0) / 0.1; gV[g] = Math.max(av, f) + hv * hv * 0.025;
      if (f > fBest) { fBest = f; sBest = s; }
    }
    let gb = -1, gv = -9; for (let g = 0; g < S.nG; g++) if (gV[g] > gv) { gv = gV[g]; gb = g; }
    KF.sBest = sBest; KF.fBest = fBest; KF.nIn = nIn; KF.lamCut = lamCut; W_.fGrp = gb;
    return gv;
  }

  // ── Paar-Relativbewegung am Punkt ─────────────────────────────────────────────────────────────────────
  const PR = { c: 0, scher: 0, rate: 0, nl: 1 };
  // B0/B1 die Tangente jeder Platte am Punkt einmal je Punkt (Stempel je Scheibe und Punkt): jedes Paar am Ort liest sie
  const TAN = new Float64Array(3 * MAX_P), _tanNr = new Int32Array(MAX_P), TA = { S: null, qx: 0, qy: 0, qz: 0, nr: 1 };
  function ankerTangente(S, i, qx, qy, qz) {
    if (S !== TA.S || qx !== TA.qx || qy !== TA.qy || qz !== TA.qz) { TA.S = S; TA.qx = qx; TA.qy = qy; TA.qz = qz; TA.nr++; }
    if (_tanNr[i] === TA.nr) return;
    const ax = S.pz[3 * i], ay = S.pz[3 * i + 1], az = S.pz[3 * i + 2]; // stetiger Anker: Schwerpunkt bzw. Stätte
    const d = ax * qx + ay * qy + az * qz; let tx = ax - d * qx, ty = ay - d * qy, tz = az - d * qz; const l = Math.sqrt(tx * tx + ty * ty + tz * tz) || 1;
    TAN[3 * i] = tx / l; TAN[3 * i + 1] = ty / l; TAN[3 * i + 2] = tz / l; _tanNr[i] = TA.nr;
  }
  function paarRelativ(S, i, j, qx, qy, qz) {
    ankerTangente(S, i, qx, qy, qz); ankerTangente(S, j, qx, qy, qz);
    // Normale von i nach j: grad s_j − grad s_i (beide zeigen zu ihrem Anker)
    const a = 3 * i, b = 3 * j;
    let nx = TAN[b] - TAN[a], ny = TAN[b + 1] - TAN[a + 1], nz = TAN[b + 2] - TAN[a + 2]; let nl = Math.sqrt(nx * nx + ny * ny + nz * nz);
    PR.nl = nl;
    if (nl < 1e-9) { nx = -TAN[a]; ny = -TAN[a + 1]; nz = -TAN[a + 2]; nl = 1; }
    nx /= nl; ny /= nl; nz /= nl;
    const wx = S.pom[3 * i] - S.pom[3 * j], wy = S.pom[3 * i + 1] - S.pom[3 * j + 1], wz = S.pom[3 * i + 2] - S.pom[3 * j + 2];
    const vx = (wy * qz - wz * qy) * S.R, vy = (wz * qx - wx * qz) * S.R, vz = (wx * qy - wy * qx) * S.R;
    PR.c = vx * nx + vy * ny + vz * nz;
    const sx = qy * nz - qz * ny, sy = qz * nx - qx * nz, sz = qx * ny - qy * nx;
    PR.scher = Math.abs(vx * sx + vy * sy + vz * sz);
    PR.rate = Math.sqrt(vx * vx + vy * vy + vz * vz);
  }
  // G2.4 An der Grenze entscheidet das PAAR: jenseits beider Anker (Kruste über Kruste in der Kollision) wird die Normale t_j − t_i
  // kurz und kippt am Großkreis der Anker — c sprang dort von +49 auf −49 km/Ma auf 9 km Weg (Lineal-Kante, Befund Punkt 4). Wo
  // |n| < 0,8, trägt die Paar-Rate paarC (je Scheibe fest, am gemeinsamen Rand gemessen): c = c·g + paarC·(1 − g), g = glatt(0,3; 0,8; |n|).
  // Jeder Leser von c am Punkt (Versatz-Treppe, Rand-Art, Schablonen) liest diesen Wert; paarC selbst misst das rohe c.
  function paarRelativC(S, i, j, qx, qy, qz) {
    paarRelativ(S, i, j, qx, qy, qz);
    const g = glatt(0.3, 0.8, PR.nl);
    PR.c = PR.c * g + S.paarC[i * S.nP + j] * (1 - g);
  }
  // Längs-Koordinate eines Paar-Rands (km): Breite um den relativen Euler-Pol E = ω_lo − ω_hi. Ihre Iso-Linien sind
  // Kleinkreise um E = parallel zur Relativbewegung — dort liegen Bruchzonen und Transform-Versätze.
  const LG = { laengs: 0, ok: false };
  function laengs(S, i, j, x, y, z) {
    const lo = i < j ? i : j, hi = i < j ? j : i;
    let Ex = S.pom[3 * lo] - S.pom[3 * hi], Ey = S.pom[3 * lo + 1] - S.pom[3 * hi + 1], Ez = S.pom[3 * lo + 2] - S.pom[3 * hi + 2];
    const El = Math.sqrt(Ex * Ex + Ey * Ey + Ez * Ez);
    if (El < 1e-12) { LG.ok = false; return; }
    LG.laengs = acosF((x * Ex + y * Ey + z * Ez) / El) * S.R;
    LG.ok = true;
  }

  // Alter des Ozean-Bodens an einem Rand der Platte i zum Nachbarn j im Abstand xKm: mit der Öffnungs-Rate des PAARS (am Rand
  // gemessen, je Scheibe fest), stetig im Raum; bei Öffnung zwischen Kontinenten T_offen·d_R/(d_R + d_Rand) (K6). EINE Funktion für
  // die eigene Seite und für die Partner-Seite des Sockels (G2.5).
  // B0 Die Teile, die nur am Paar hängen (Nenner der Öffnung, Sockel, K6-Zeit und -Fenster), stehen je Scheibe in der Paar-Tafel —
  // je Punkt und Rand bleibt der Abstand. Dieselben Ausdrücke einmal je Paar: dieselben Bytes. Zeilenweise am ersten Rand der Platte.
  function paarZeile(S, A, i) {
    const nP = S.nP, t = S.zeitMa;
    if (S.paarTafel === null) { S.paarTafel = new Float64Array(5 * nP * nP); S.paarZeilen = new Uint8Array(nP); }
    const PT = S.paarTafel;
    for (let j = 0; j < nP; j++) {
      const o = 5 * (i * nP + j), offenPaar = Math.max(0, -S.paarC[i * nP + j]);
      // ein Rand, der nicht öffnet, erzeugt keinen Boden: + 1 000 Ma, stetig über die Rate (vorher stand am konvergenten Rand auf
      // dem ersten Kilometer Boden von 0,05 Ma — ein Grat junger Tiefe von 1 km Breite an jeder Subduktion)
      PT[o] = offenPaar * 0.5 + 0.05; PT[o + 1] = 1000 * (1 - glatt(0, 1, offenPaar)); PT[o + 2] = -1;
      if (i < S.nG && j < S.nG) {
        const to = A.tOffen[i * A.nG + j];
        if (to > -1e8) {
          // K6 nur ZWISCHEN den getrennten Kontinenten: dort ist Rücken-Abstand + Rand-Abstand die halbe Öffnung (hr·T).
          // Jenseits des eigenen Kontinents (x + d_Rand weit größer) gilt die Regel nicht — dort entscheiden andere Rücken.
          const T = Math.max(1, t - to), L = (offenPaar * 0.5 + 0.05) * T + 150;
          PT[o + 2] = T; PT[o + 3] = 1.3 * L; PT[o + 4] = 2.0 * L - 1.3 * L;   // das Fenster glatt(1,3·L; 2·L; x + d_R)
        }
      }
    }
    S.paarZeilen[i] = 1;
  }
  function randAlter(S, A, i, j, xKm, dCi) {
    if (S.paarTafel === null || S.paarZeilen[i] === 0) paarZeile(S, A, i);
    const PT = S.paarTafel, o = 5 * (i * S.nP + j), T = PT[o + 2];
    let a = xKm / PT[o] + PT[o + 1];
    if (T >= 0) {
      const dR = Math.max(0, dCi);
      let u = (xKm + dR - PT[o + 3]) / PT[o + 4]; u = u < 0 ? 0 : (u > 1 ? 1 : u);
      const wz = 1 - u * u * (3 - 2 * u);
      a = wz > 1e-3 ? (T * xKm / (xKm + dR + 1)) / wz : 1e6;
      // der junge Boden spreizt mit der Rate des PAARS (beidseits gleich, Vine & Matthews 1963); K6 (Rand-Alter = Öffnungs-Zeit) trägt
      // den alten Boden: über 100 … 400 km vom Rücken geblendet (vorher las jede Flanke ihre eigene Rate (x + d_R)/T — 2 : 1 je Seite)
      const wj = glatt(100, 400, xKm);
      a = (1 - wj) * (xKm / PT[o] + PT[o + 1]) + wj * a;
    }
    return a;
  }
  function alterAusSumme(invA, kap) { // invA = 1/a⁴ des jüngsten Rands (`raender`), weich gedeckelt bei bodenAlterMaxMa
    const alter = invA > 0 ? 1 / Math.sqrt(Math.sqrt(invA)) : 1e6, r = alter / kap, r2 = r * r;
    return alter / Math.sqrt(Math.sqrt(1 + r2 * r2));
  }
  // G2.5 Graben-Profil in der vorzeichenbehafteten Distanz ξ quer zur Grenze (ξ > 0 auf der abtauchenden Platte): Achse bei 40 km,
  // Außen-Schwelle bei 170 km. Die obere Platte liest dasselbe Profil mit ξ = −x — eine Rinne zwischen zwei Flanken, keine Stufe.
  function graben(xi, s) { return -3.0 * s * gauss(xi - 40, 45) + 0.25 * s * gauss(xi - 170, 70); }
  function gdh1(a) { return a < 20 ? 2.6 + 0.365 * Math.sqrt(a > 0 ? a : 0) : 5.651 - 2.473 * kexp(-0.0278 * a); }

  // G2.1 Die Wurzel (Isostasie): ein Gebirge verliert seine Höhe nicht mit EINER Zeitkonstante — die Krustenwurzel hebt nach.
  // EINE Funktion für beide Leser des Gedächtnisses (Nähte und erloschene Ränder), zwei Zeitkonstanten: e^(−a/120) + 0,15·e^(−a/1 500).
  // Ein 5-km-Gürtel steht nach 300 Ma bei ~1,0 km, nach 1 Ga bei ~0,4 km (gerechnet; Appalachen, Ural, Grenville als Richtwerte,
  // ungeprüft). 0,15 und 1 500 Ma sind gesetzt (ENTSCHEID-2 §G2.1), nicht geeicht.
  const WURZEL_ANTEIL = 0.15, WURZEL_TAU = 1500;
  function gedaechtnisHoehe(H0, a) { return H0 * (kexpS(-a / TAU_A) + WURZEL_ANTEIL * kexpS(-a / WURZEL_TAU)); }
  // G3.7 die erloschenen Ränder je Scheibe als Tafel (wie die Nähte): Höhe gedaechtnisHoehe(H0, a), Breite 85·(1 + a/200), Alter a —
  // vorher je Punkt und Fächer neu gerechnet (vier Exponenten, 32 % der Zeit von planetOrt). Dieselben Formeln, dieselben Bytes.
  function randTafel(S) {
    const A = S.abschnitt, t = S.zeitMa, n = S.nS * 32, T = new Float64Array(3 * n);
    for (let i = 0; i < n; i++) {
      const tEnd = A.rand[2 * i], H0 = A.rand[2 * i + 1];
      if (H0 <= 0 || tEnd > t + 1e-3) { T[3 * i] = -1; continue; }   // tEnd ist Float32: am Schlüsselbild selbst gilt das Gedächtnis schon
      const a = t > tEnd ? t - tEnd : 0;
      T[3 * i] = gedaechtnisHoehe(H0, a); T[3 * i + 1] = 85 * (1 + (a < 400 ? a : 400) / 200); T[3 * i + 2] = a;   // Breite ≤ 2 × Anfang = 255 km (Gegner 2 F1)
    }
    S.randTafel = T; return T;
  }
  // Gegner 2 (F4): die Form jedes Rand-Fachs aus dem Plan — Erhalt (glatt(0,1; 0,3) einer Ziehung, mal 0,75…1: etwa ein Fünftel abgetragen) und Lage des
  // Kamms landein (150–600 km, glatt längs des Streichens). Ein Gürtel ist nicht überall gleich erhalten und liegt nicht im festen Abstand zur Küste. Gesetzt.
  function randForm(plan) {
    if (plan === RF_P) return RF_V;
    const r = randFormPlan(plan); RF_P = plan; RF_V = r; return r;
  }
  function randFormPlan(plan) {
    const M = memoVon(plan); if (M.randForm) return M.randForm;
    const n = plan.nS * 32, F = new Float64Array(2 * n), k = plan.k;
    for (let i = 0; i < n; i++) {
      const s = (i / 32) | 0, f = i - 32 * s;
      F[2 * i] = glatt(0.1, 0.3, planetZufall(k, 230, s, f)) * (0.75 + 0.25 * planetZufall(k, 232, s, f));
      // Lage längs des Streichens GLATT (drei Harmonische im Azimut, Gewicht 1/m): Fach-weise gezogen sprang sie zwischen Nachbarn um
      // bis 450 km auf ~150 km Bogen — der Kamm lief radial (gemessen: V-Strahlen an erde-08, Scholle 9)
      let u = 0, wsum = 0;
      for (let m = 1; m <= 3; m++) { u += ksin(m * (f + 0.5) / 32 * TAU + TAU * planetZufall(k, 231, s, m)) / m; wsum += 1 / m; }
      F[2 * i + 1] = 150 + 450 * (0.5 + 0.5 * u / wsum);
    }
    M.randForm = F; return F;
  }
  function nahtTafel(S) {
    const plan = S.plan, nae = plan.naehte, n = nae.length / 8, A = new Float64Array(n), t = S.zeitMa, gS = plan.gS;
    for (let i = 0; i < n; i++) { const a = t - nae[8 * i + 4]; A[i] = a > 0 ? gedaechtnisHoehe(nae[8 * i + 5], a) * (1 - kexpS(-a / TAU_W)) * gS : 0; }
    S.nahtAmp = A; return A;
  }

  // ── Der Punkt ───────────────────────────────────────────────────────────────────────────────────────────
  const PK = {
    hA: 0, hB: 0, hS: 0, kont: 0, kruste: 0, scholle: -1, platte: -1, nachbar: -1, randArt: 0, randAbstandKm: 1e9, randRateCmA: 0,
    ozeanAlterMa: 0, orogenStaerke: 0, orogenAlterMa: 0, orogenAktiv: 0, vulkanArt: 0, vulkanAbstandKm: 1e9, vulkanAlterMa: 0, vulkanId: -1, vulkanAktiv: 0, fK: 0, fS: 0,
    // G3.2 die Terme der Höhe (Summe = hA): Ozean-Boden · Profil (Hang, Schelf, Freibord, Becken) · Mantel · Schablone · Trapp ·
    // Gebirge (= max(Orogen, Gedächtnis)) · Kegel · Nachklang. Gelesen nur von der Linse zeit.stetig (_intern.terme), sie nennt den Täter.
    tBoden: 0, tProfil: 0, tMantel: 0, tSchablone: 0, tTrapp: 0, tOro: 0, tMem: 0, tGeb: 0, tKegel: 0, tNk: 0,
  };
  // ── K5 über das Schlüsselbild: der Nachklang ──────────────────────────────────────────────────────────
  // Am Schlüsselbild t0 wechselt die Richtung jeder Platte; die Rand-Schablonen des neuen Abschnitts beginnen mit der Reife
  // 1 − e^(−1/τw), die alten erlöschen. Höhen-gleich wird der Übergang so: die Differenz Δ(p0) = h_alt(p0, t0) − h_neu(p0, t0)
  // zwischen dem Ende des alten und dem Beginn des neuen Abschnitts steht im RAHMEN DER PLATTE (p0 = der Ort zur Zeit t0, mit
  // der Platte zurückgedreht) und klingt über NACHKLANG_MA mit 1 − glatt(0, W, t − t0) aus. Bei t = t0 gilt h = h_alt exakt;
  // das Rand-Gedächtnis des neuen Abschnitts (Fächer, Nähte) übernimmt, wo der alte Rand weiterlebt. Kosten: im Fenster drei
  // Auswertungen je Punkt (gebunden an die Abfrage), außerhalb eine.
  const NACHKLANG_MA = 10;
  function nachklangVon(S) {
    const A = S.abschnitt, a = S.zeitMa - A.t0;
    if (S.b === 0 || a >= NACHKLANG_MA || S.bFest !== undefined) return null;
    const neu = scheibeKern(S.plan, A.t0, false), alt = scheibeKern(S.plan, A.t0, false, S.b - 1);
    return { neu, alt, w: 1 - glatt(0, NACHKLANG_MA, a), e: tempo(a / A.dauer) };
  }
  const PK_SCHLUESSEL = Object.keys(PK), PK_SICHER = Object.assign({}, PK);
  const _nkq = new Float64Array(4), _nkv = new Float64Array(3);
  function punktKern(S, x, y, z, fussKm, huelle) {
    const h = punktRoh(S, x, y, z, fussKm, huelle);
    let nk = S.nk; if (nk === undefined) nk = S.nk = nachklangVon(S);
    if (nk === null) { PK.tNk = 0; return h; }
    const A = S.abschnitt, i = PK.platte;
    for (let k = 0; k < PK_SCHLUESSEL.length; k++) PK_SICHER[PK_SCHLUESSEL[k]] = PK[PK_SCHLUESSEL[k]];
    qAchse(A.achse[3 * i], A.achse[3 * i + 1], A.achse[3 * i + 2], -A.winkel[i] * nk.e, _nkq, 0);
    qDreh(_nkq, 0, x, y, z, _nkv, 0);
    const vx = _nkv[0], vy = _nkv[1], vz = _nkv[2];
    // Gegner 2 (Zahl §5): die Höhe ist hA + hB·refKm — der Nachklang mischt BEIDE Teile, sonst springt der Kontinent-Anteil hB am
    // Wechsel ungemischt aus dem neuen Abschnitt (gemessen bis 273 m in 2·10⁻⁵ Ma, Land taucht auf). Dieselbe Gewichtung w.
    const hAlt = punktRoh(nk.alt, vx, vy, vz, fussKm, huelle), bAlt = PK.hB, sAlt = PK.hS;
    const hNeu = punktRoh(nk.neu, vx, vy, vz, fussKm, huelle), bNeu = PK.hB, sNeu = PK.hS;
    for (let k = 0; k < PK_SCHLUESSEL.length; k++) PK[PK_SCHLUESSEL[k]] = PK_SICHER[PK_SCHLUESSEL[k]];
    PK.tNk = nk.w * (hAlt - hNeu);
    PK.hA = h + PK.tNk;
    PK.hB += nk.w * (bAlt - bNeu);
    PK.hS += nk.w * (sAlt - sNeu);
    return PK.hA;
  }
  // B1 Die Naht gehört dem PAAR (Gesetz §4): der Abstand einer Platte p zum Rand gegen ihren Nachbarn j ist EINE Funktion des Paars,
  // vorzeichenbehaftet und gegenläufig, ξ(j, p) = −ξ(p, j) — die Wertung (s = (sx_p − sx_j)·R/2) plus die Versatz-Treppe des Paars,
  // geklemmt an die Krusten-Kanten beider Seiten (K1: die eigene Kruste liegt diesseits, ξ ≥ c_p; die fremde jenseits, ξ ≤ −c_j;
  // c = (gV − Q + 0,05)·r·R, im Inneren der Kruste positiv). Vorher vier Zweige: der K1-Schalter aufKruste (Kruste ↔ Wertung), der
  // Partner jenseits der Kruste (RX), die Treppe, die auf der Kruste klemmte und daneben tauschte, und der Entscheid mit Vorrang ×12
  // gegen den Abstand ohne ihn — an jedem sprang die Höhe (b-stetig erde-01: Platte 102, Scholle 223, Kruste 74 von je 400).
  const NAHT_KM = 100;
  const KC = new Float64Array(MAX_P), XI = { nah: -1, iiNah: -1, nK: 0 }, _kand = new Int32Array(MAX_P), _besucht = new Uint8Array(MAX_P);
  function med3(a, b, c) { return a < b ? (b < c ? b : (a < c ? c : a)) : (a < c ? a : (b < c ? c : b)); }
  // die Versatz-Treppe des Rückens (K5: das Material gleitet längs des Rands durch die Treppe): ein Versatz des Paar-Rands um ±dlt,
  // je Abschnitt (260–560 km längs) gezogen, über die letzten 6 % geglättet, ≤ 80 km, mit der Öffnung des Paars; gegenläufig im Paar
  // (lo trägt +dlt) und stetig gegen 0 über |s| 300 … 400 km (vorher brach er bei mHaupt = 400 ab). Liest PR des Paars am Punkt.
  function treppe(S, p, j, s, x, y, z) {
    if (!(PR.c < 0)) return 0;
    laengs(S, p, j, x, y, z); if (!LG.ok) return 0;
    const div = Math.min(1, -PR.c / Math.max(PR.rate, 1e-6) * 1.6), k = S.plan.k;
    const lo = p < j ? p : j, hi = p < j ? j : p, pk = (S.b * 4096 + lo * 64 + hi) | 0;
    const L = 260 + 300 * planetZufall(k, 200, pk, 0), uL = LG.laengs / L, idx = Math.floor(uL);
    const z0 = planetZufall(k, 201, pk, idx), z1 = planetZufall(k, 201, pk, idx + 1);
    const dlt = (z0 + (z1 - z0) * glatt(0.94, 1, uL - idx) - 0.5) * 2 * Math.min(80, 1.25 * Math.max(-S.paarC[p * S.nP + j], 0)) * div * (1 - glatt(300, 400, s < 0 ? -s : s));
    return p === lo ? dlt : -dlt;
  }
  // ξ(p, j) für jeden Nachbarn j der Platte p nach _xKm, und ihr Gewicht ω_p = Π_j glatt(−NAHT, NAHT, ξ(p, j)): die Höhe ist
  // Σ ω_p·H_p / Σ ω_p über die Platten am Ort (Zerlegung der Eins). Am Rand eines Paars gilt von beiden Seiten dasselbe Mittel, an
  // jeder Tripel-Ecke dasselbe Gewicht — die Wahl der Platte ist nur ein Name (Treppe |dlt| ≤ 80 < NAHT: kein Kreis der Gewichte).
  // Die Relativbewegung, die die Treppe rechnet, liest raender derselben Platte aus _pr (je Nachbar einmal je Punkt).
  function paarXi(S, p, x, y, z) {
    const sx = W_.sx, h = 0.5 * S.R, nb0 = S.nbStart[p], nb1 = S.nbStart[p + 1], nP = S.nP;
    let om = 1, nah = -1, nahXi = 1e9, iiNah = -1, xNah = 1e9;
    for (let ii = nb0; ii < nb1; ii++) {
      const j = S.nbList[ii], o = 3 * (ii - nb0);
      let sv = (sx[p] - sx[j]) * h;
      _pr[o] = NaN;
      if (sv < 400 && sv > -400 && S.paarC[p * nP + j] < 0) {   // die Treppe trägt nur ein öffnendes Paar (dlt ∝ max(−paarC, 0))
        paarRelativC(S, p, j, W_.qx, W_.qy, W_.qz); _pr[o] = PR.c; _pr[o + 1] = PR.scher; _pr[o + 2] = PR.rate;
        sv += treppe(S, p, j, sv, x, y, z);
      }
      const xi = med3(sv, KC[p], -KC[j]);
      _xKm[ii - nb0] = xi; om *= glatt(-NAHT_KM, NAHT_KM, xi);
      if (xi < nahXi) { nahXi = xi; nah = j; }
      if (xi < NAHT_KM && _besucht[j] === 0) { _besucht[j] = 1; _kand[XI.nK++] = j; }   // die Suche: nur er kann Gewicht tragen
      const xa = xi < 0 ? -xi : xi; if (xa < 5000 && xa < xNah) { xNah = xa; iiNah = ii; }
    }
    XI.nah = nah; XI.iiNah = iiNah;
    return om;
  }
  // G2.5 Die Ränder einer Platte am Punkt: Alter-Summe, Schablonen, Kegel, nächster Rand — EINE Funktion für jede Platte am Ort, ohne
  // Modus (vorher las die Partner-Seite ohne RX und ohne Kegel: dieselbe Platte gab je Rolle eine andere Höhe). Die Graben-Paare lesen
  // das Vorzeichen von ξ (EIN Profil), alle anderen Schablonen den Abstand |ξ|. Liest _xKm aus paarXi derselben Platte.
  // B4 Anden-Bogen: knapp landein der Küste — die Küste liegt eine Schürze (K3) hinter dem Graben, der Bogen ANDEN_LANDEIN_KM dahinter
  // (Zentral-Anden: Küste → Vulkan-Front 150–250 km). EINE Lage je Platte, beide Seiten des Paars lesen sie (vorher stand die Formel
  // zweimal, +300 km: der Gürtel lag 450–750 km hinter dem Graben, c3 erde-04 ×1,13, erde-07 ×0,92)
  const ANDEN_LANDEIN_KM = 150;
  function andenBogenKm(S, A, p) { return p < S.nG ? A.schuerze[p] * S.R + ANDEN_LANDEIN_KM : 195; }
  const RS = { invA: 0, hTpl: 0, hOro: 0, oroAlter: 0, randMin: 1e9, randArt: 0, randRate: 0, vAbst: 1e9, vArt: 0, vAlter: 0, vId: -1, vAktiv: 0, hKegel: 0 };
  const _xKm = new Float64Array(MAX_P), _pr = new Float64Array(3 * MAX_P);
  const GR = { k: NaN, r: NaN };   // das Kamm- und das Rücken-Rauschen hängen nur am Punkt: einmal je Punkt, jede Platte und jedes Paar liest es
  // DAS ALTER IM WAHREN ABSTAND (Karte 2 planet.geologie.inneres#2): der Boden eines öffnenden Rands ist so alt wie sein Abstand zu
  // SEINEM Stück der Achse, geteilt durch die halbe Rate — beidseits gleich (Vine & Matthews 1963: die Streifen der Umpolung spiegeln
  // sich am Rücken; Müller et al. 2008 lesen das Alter je Ort längs der Spreizrichtung zwischen den Isochronen, die Akkretion je Flanke
  // in Prozent: 50 % = symmetrisch). ξ eines Paars ist die
  // Differenz der Wertungen am VERZOGENEN Punkt — der Verzug (2 600 · 800 · 260 km) streckt sie je Flanke anders (0,25 … 5 km je km),
  // darum liest das Alter nicht ξ, sondern den Weg: längs −∇sv (die Wertung ohne Treppe, ihr Gefälle über 2 km) bis zur Achse des
  // Stücks (ξ mit der Treppe = 0) — ein Schritt ξ/|∇|, die Klammer (×1,5 bis 4·ξ/|∇|) und Regula falsi (Illinois, zwei Schritte). Bis
  // 150 km voll, über 150 … 600 km in ξ geblendet. Die Wertung an einem anderen Ort: `sxBei` (dieselben Formeln wie `plattenWertung`).
  // Die Wertung sx einer Platte an einem anderen Ort y (normiert, q = Verzug von y): ein Ozean am verzogenen Ort, ein Kontinent als
  // Reichweite am verzogenen Ort weniger dem Abstand zu seiner nächsten Scholle (im Fenster aus ihrem GROBEN Feld, außerhalb elliptisch)
  function sxBei(S, i, yx, yy, yz, qx, qy, qz) {
    if (i >= S.nG) return S.rho[i] - acosF(qx * S.pz[3 * i] + qy * S.pz[3 * i + 1] + qz * S.pz[3 * i + 2]);
    const s = W_.an[i];
    if (s < 0) return W_.sx[i];
    const sw = S.sw, sr = S.sr, Q = S.Q, A = S.abschnitt, plan = S.plan;
    let dmin;
    const dd = yx * sw[3 * s] + yy * sw[3 * s + 1] + yz * sw[3 * s + 2];
    if (KF.sIn[s] && dd >= S.sAus[s]) {
      const sm = S.sm, o = 9 * s, g0 = SF.grob;
      schollenFeld(plan, s, sm[o] * yx + sm[o + 3] * yy + sm[o + 6] * yz, sm[o + 1] * yx + sm[o + 4] * yy + sm[o + 7] * yz, sm[o + 2] * yx + sm[o + 5] * yy + sm[o + 8] * yz, dd, KF.lamCut, true);
      dmin = (Q - SF.grob) * sr[s]; SF.grob = g0;
    } else {
      const EM = S.sEll || ellMatrix(S), E = ellipseJeScholle(plan), o = 6 * s, a = E[3 * s + 2];
      const ru = EM[o] * yx + EM[o + 1] * yy + EM[o + 2] * yz, rv = EM[o + 3] * yx + EM[o + 4] * yy + EM[o + 5] * yz, q2 = ru * ru + rv * rv;
      dmin = acosF(dd) * (q2 > 1e-18 ? Math.sqrt((ru * ru / (a * a) + rv * rv * a * a) / q2) : 1) - sr[s] * (1 - Q);
    }
    const ox0 = S.pom[3 * i], oy0 = S.pom[3 * i + 1], oz0 = S.pom[3 * i + 2];
    const vx = oy0 * qz - oz0 * qy, vy = oz0 * qx - ox0 * qz, vz = ox0 * qy - oy0 * qx, vl = Math.sqrt(vx * vx + vy * vy + vz * vz);
    let reach = 0.5 * (A.schuerze[i] + A.hinten[i]);
    if (vl > 1e-12) {
      const ax = S.pz[3 * i], ay = S.pz[3 * i + 1], az = S.pz[3 * i + 2], cd = ax * qx + ay * qy + az * qz;
      const ox = -(ax - cd * qx), oy = -(ay - cd * qy), oz = -(az - cd * qz), ol = Math.sqrt(ox * ox + oy * oy + oz * oz);
      if (ol > 1e-12) {
        const front = (vx * ox + vy * oy + vz * oz) / (vl * ol);
        let tt = (0.35 - front) / 0.8; tt = tt < 0 ? 0 : (tt > 1 ? 1 : tt);
        reach = A.schuerze[i] + (A.hinten[i] - A.schuerze[i]) * tt * tt * (3 - 2 * tt);
      }
    }
    return reach - dmin;
  }
  const _waY = new Float64Array(3);
  // ξ des Paars am Ort x + t·u (km): die Wertung sv = (sx_p − sx_j)·R/2, auf Frage plus die Versatz-Treppe dort (wie `paarXi`)
  function svBei(S, p, j, t, ux, uy, uz, mitTreppe) {
    const R = S.R; let yx = W_.px + ux * t / R, yy = W_.py + uy * t / R, yz = W_.pz + uz * t / R; const l = Math.sqrt(yx * yx + yy * yy + yz * yz);
    yx /= l; yy /= l; yz /= l;
    verzug(R, S.plan.saatW, yx, yy, yz, _waY);
    const sv = (sxBei(S, p, yx, yy, yz, _waY[0], _waY[1], _waY[2]) - sxBei(S, j, yx, yy, yz, _waY[0], _waY[1], _waY[2])) * 0.5 * R;
    if (!mitTreppe || !(sv < 400 && sv > -400)) return sv;
    paarRelativC(S, p, j, _waY[0], _waY[1], _waY[2]);
    return sv + treppe(S, p, j, sv, yx, yy, yz);
  }
  // der Weg von x längs −∇sv (Einheit u, Gefälle f) bis zur Achse des Stücks: ξ(y) = sv(y) + Treppe(y) = 0, ab ξ(x) = xi0
  function achsenWeg(S, p, j, xi0, f, ux, uy, uz) {
    const xa = xi0 < 0 ? -xi0 : xi0;
    if (xa < 1e-6) return 0;
    const ab = xi0 < 0 ? -1 : 1;
    const E = (t) => ab * svBei(S, p, j, -ab * t, ux, uy, uz, true);
    let tA = 0, eA = xa, tB = xa / f, eB = E(tB), n = 0;
    while (eB > 0 && n < 3) { const t = tB * 1.5; if (t > (4 * xa) / f) break; tA = tB; eA = eB; tB = t; eB = E(tB); n++; }
    if (eB > 0) return eA - eB > 1e-9 ? Math.min(tB + (eB * (tB - tA)) / (eA - eB), (4 * xa) / f) : tB;   // ohne Wechsel: die Sekante
    let seite = 0;
    for (let it = 0; it < 2; it++) {
      const t = tB - (eB * (tB - tA)) / (eB - eA), e = E(t);
      if (e > 0) { tA = t; eA = e; if (seite === 1) eB *= 0.5; seite = 1; }
      else { tB = t; eB = e; if (seite === -1) eA *= 0.5; seite = -1; }
    }
    return tB - (eB * (tB - tA)) / (eB - eA);
  }
  function achsenAbstand(S, p, j, xKm) {
    const xa = xKm < 0 ? -xKm : xKm, w = 1 - glatt(150, 600, xa);
    if (!(w > 0) || xa < 1e-6) return xa;
    const x = W_.px, y = W_.py, z = W_.pz;
    let ax = -y, ay = x, az = 0, al = Math.sqrt(ax * ax + ay * ay);
    if (al < 1e-6) { ax = 1; ay = 0; az = 0; al = 1; }
    ax /= al; ay /= al; az /= al;
    const bx = y * az - z * ay, by = z * ax - x * az, bz = x * ay - y * ax;
    const sv0 = (W_.sx[p] - W_.sx[j]) * 0.5 * S.R;
    const g1 = (svBei(S, p, j, 2, ax, ay, az, false) - sv0) / 2, g2 = (svBei(S, p, j, 2, bx, by, bz, false) - sv0) / 2, f = Math.sqrt(g1 * g1 + g2 * g2);
    if (!(f > 0.05)) return xa;   // ohne Gefälle (zwei gleich laufende Wertungen) ist ξ selbst der Weg
    const xi0 = sv0 + (sv0 < 400 && sv0 > -400 ? (paarRelativC(S, p, j, W_.qx, W_.qy, W_.qz), treppe(S, p, j, sv0, x, y, z)) : 0);
    return w * achsenWeg(S, p, j, xi0, f, (g1 * ax + g2 * bx) / f, (g1 * ay + g2 * by) / f, (g1 * az + g2 * bz) / f) + (1 - w) * xa;
  }
  function raender(S, own, x, y, z, huelle) {
    const plan = S.plan, R = S.R, A = S.abschnitt, gS = plan.gS, k = plan.k, t = S.zeitMa, qx = W_.qx, qy = W_.qy, qz = W_.qz;
    let invA = 0, hTpl = 0, hOro = 0, oroAlter = 0, randMin = 1e9, randArt = RAND_ART.innen, randRate = 0;
    let vAbst = 1e9, vArt = VULKAN_ART.keiner, vAlter = 0, vId = -1, vAktiv = 0, hKegel = 0;
    const ownKont = own < S.nG;
    const dCo = ownKont ? W_.dC[own] * R : 1e9;
    const wkI = ownKont ? 1 - glatt(500, 900, dCo) : 0;
    const nb0 = S.nbStart[own], nb1 = S.nbStart[own + 1];
    const alterMa = S.alterMa; // das Alter des Abschnitts (+1 Ma): die Reife je Rand liest seine Konvergenz (hebungReife)
    // B0 Jenseits der Schablonen (> 1 300 km) liest ein Rand nur das Alter (invA) und — als nächster — den Namen: die Relativbewegung
    // braucht dort nur der EINE nächste Rand (der erste im Gang mit kleinstem Abstand). Vorher rechnete jeder Rand, der im Gang den
    // laufenden Kleinsten unterbot, sie neu (auf dem Mond 7,3 Paar-Rechnungen je Punkt, davon 1,25 jenseits der Schablonen).
    const iiNah = XI.iiNah;   // aus paarXi derselben Platte
    for (let ii = nb0; ii < nb1; ii++) {
      const xKm = _xKm[ii - nb0], xa = xKm < 0 ? -xKm : xKm;   // Abstand; die Schablonen des Graben-Paars lesen das Vorzeichen (ξ)
      if (xa >= 5000) continue;
      const j = S.nbList[ii];
      // B1 das Alter eines fernen Rands klingt über 4 000 … 5 000 km aus (vorher brach es bei 5 000 ab)
      // EIN Rücken je Punkt: der Boden entstand an dem Rand, dessen Boden am jüngsten ist (das Minimum, vorher die p-Norm über alle
      // Ränder — zwei Rücken gleichen Alters machten den Boden zwischen ihnen um bis 16 % jünger als beide)
      const a = randAlter(S, A, own, j, S.paarC[own * S.nP + j] < 0 ? achsenAbstand(S, own, j, xKm) : xa, dCo), a2_ = a * a;
      const qA = (xa > 4000 ? 1 - glatt(4000, 5000, xa) : 1) / (a2_ * a2_);
      if (qA > invA) invA = qA;
      if (xa > 1300 && ii !== iiNah) continue;
      // Relativbewegung am Punkt: nur wo eine Schablone wirkt oder der nächste Rand benannt wird
      const o = 3 * (ii - nb0);
      if (_pr[o] === _pr[o]) { PR.c = _pr[o]; PR.scher = _pr[o + 1]; PR.rate = _pr[o + 2]; } else paarRelativC(S, own, j, qx, qy, qz);
      const c = PR.c, rate = PR.rate;
      const offen = c < 0 ? -c : 0, konv = c > 0 ? c : 0;
      if (xa < randMin) {
        randMin = xa; randRate = rate;
        randArt = konv > 0.35 * rate && konv > 2 ? RAND_ART.konvergent : (offen > 0.35 * rate && offen > 2 ? RAND_ART.divergent : (rate > 2 ? RAND_ART.transform : RAND_ART.innen));
      }
      if (xa > 1300) continue;
      const jKont = j < S.nG;
      const dCj = jKont ? W_.dC[j] * R - xKm : 1e9;
      const wkJ = jKont ? 1 - glatt(500, 900, dCj) : 0;
      // B1 die Tore der Schablonen sind stetig: jede Schablone geht mit ihrer Stärke (s ∝ konv, dv ∝ offen, tr) und mit ihrem Abstand
      // gegen 0, bevor ein Tor schließt (vorher sprangen sie bei konv bzw. offen = 0,5 um bis 100 m, bei 700 · 250 · 200 km um Meter)
      if (konv > 0) {
        const s = Math.min(1.6, konv / 25) * hebungReife(konv, alterMa) * gS;
        const wa = wkI * wkJ, wb = wkI * (1 - wkJ), wc = (1 - wkI) * wkJ, wd = (1 - wkI) * (1 - wkJ);
        let sub = 0; // Ozean/Ozean: welche Seite taucht ab (Paar-Hash)
        if (wd > 0) { const lo = own < j ? own : j; sub = planetZufall(k, 210, S.b * 4096 + lo * 64 + (own < j ? j : own), 0) < 0.5 ? lo : (own < j ? j : own); }
        // Grat-Rauschen der Kämme: stetig ein- und ausgeblendet (vorher sprang der Faktor 0,62…1 an x = 700 km und an Gewicht 0,05 auf 1)
        const wG = wa + wb + wd, grat = (wG > 0.03 && xa < 700) ? 1 + 0.38 * ((GR.k === GR.k ? GR.k : (GR.k = gratKm(k ^ 0x3c6ef372, x, y, z, R, 210))) - 1) * glatt(0.03, 0.08, wG) * (1 - glatt(600, 700, xa)) : 1;
        let oro = 0;
        const xAnden = andenBogenKm(S, A, own);
        if (wa > 0) { oro += wa * 5.0 * s * gauss(xa - 110, 200) * grat; hTpl -= wa * 0.35 * s * gauss(xa - 440, 120); }
        // G2.5 jede Schablone ist EIN Profil in ξ und wird von beiden Seiten gelesen: die obere Platte trägt die Flanke des Grabens
        // (ξ = −x), die abtauchende den Ausläufer des Bogens bzw. der Anden (ξ = −x auf deren Seite)
        if (wb > 0) { oro += wb * 4.4 * s * gauss(xKm - xAnden, 85) * grat; hTpl += wb * graben(-xKm, s); }
        if (wc > 0) { hTpl += wc * graben(xKm, s); oro += wc * 4.4 * s * gauss(-xKm - andenBogenKm(S, A, j), 85) * grat; }
        if (wd > 0) {
          if (sub === own) { hTpl += wd * graben(xKm, s); oro += wd * 3.2 * s * gauss(-xKm - 190, 55) * grat; }
          else { oro += wd * 3.2 * s * gauss(xKm - 190, 55) * grat; hTpl += wd * graben(-xKm, s); }
        }
        if (oro > hOro) { hOro = oro; oroAlter = t - A.t0; }
        // Bogen-Kegel im Takt ~70 km, 150–300 km hinter dem Graben
        const wInsel = sub !== own ? wd : 0, wBogen = wb + wInsel;
        const xBogen = wBogen > 0 ? (wb * xAnden + wInsel * 190) / wBogen : 190;
        if (!huelle && wBogen > 0.3 && Math.abs(xKm - xBogen) < 90 && s > 0.08 && konv > 0.35 * rate) { // Kegel nur, wo der Rand vor allem schließt
          laengs(S, own, j, x, y, z);
          if (LG.ok) {
            const lo = own < j ? own : j, hi = own < j ? j : own, pk = (S.b * 4096 + lo * 64 + hi) | 0;
            const i0 = Math.floor(LG.laengs / 70);
            for (let kk = i0 - 1; kk <= i0 + 1; kk++) {
              const h1 = planetZufall(k, 220, pk, kk), h2 = planetZufall(k, 221, pk, kk), h3 = planetZufall(k, 222, pk, kk);
              if (h3 < 0.1) continue;
              const uc = (kk + 0.2 + 0.6 * h1) * 70, xc = xBogen - 50 + 100 * h2;
              const du = LG.laengs - uc, dx = xKm - xc, d = Math.sqrt(du * du + dx * dx);
              // K5: die Höhe geht an jedem Tor (wBogen, s, konv/rate) stetig gegen 0 — kein Kegel springt in die Welt
              if (d < 26) { hKegel = Math.max(hKegel, (1.2 + 1.8 * h3) * Math.min(1, s) * wBogen * (1 - d / 26) * gS * glatt(0.3, 0.45, wBogen) * glatt(0.08, 0.12, s) * glatt(0.35, 0.45, konv / rate)); }
              if (d < vAbst) { vAbst = d; vArt = VULKAN_ART.bogen; vAlter = 0; vId = pk * 100000 + (kk + 50000); vAktiv = s * wBogen > 0.12 ? 1 : 0; }
            }
          }
        }
      }
      if (offen > 0) {
        const dv = Math.min(1, offen / 20);
        if (wkI * wkJ > 0 && xa < 700) hTpl += wkI * wkJ * (-1.2 * dv * kexpS(-xa / 130)) * (1 - glatt(600, 700, xa));
        if (!huelle && (1 - wkI) > 0 && xa < 250) hTpl += (1 - wkI) * dv * (-0.35 * kexpS(-xa / 14) + 0.35 * kexpS(-xa / 60) * ((GR.r === GR.r ? GR.r : (GR.r = gratKm(k ^ 0x1b873593, x, y, z, R, 90))) - 0.45)) * (1 - glatt(200, 250, xa));
        // Rift-Vulkane (Spalten): auf zerreißender Kruste, längs der Achse im Takt ~70 km
        const wRift = wkI * wkJ;
        if (!huelle && wRift > 0.3 && xKm < 90 && offen > 0.35 * rate) {
          laengs(S, own, j, x, y, z);
          if (LG.ok) {
            const lo = own < j ? own : j, hi = own < j ? j : own, pk = (S.b * 4096 + lo * 64 + hi) | 0;
            const i0 = Math.floor(LG.laengs / 70);
            for (let kk = i0 - 1; kk <= i0 + 1; kk++) {
              const h1 = planetZufall(k, 230, pk, kk), h2 = planetZufall(k, 231, pk, kk), h3 = planetZufall(k, 232, pk, kk);
              if (h3 < 0.3) continue;
              const du = LG.laengs - (kk + 0.2 + 0.6 * h1) * 70, dx = xKm - (15 + 50 * h2), d = Math.sqrt(du * du + dx * dx);
              if (d < 20) hKegel = Math.max(hKegel, (0.8 + 1.6 * h3) * dv * wRift * (1 - d / 20) * gS * glatt(0.3, 0.45, wRift) * glatt(0.35, 0.45, offen / rate));
              if (d < vAbst) { vAbst = d; vArt = VULKAN_ART.ruecken; vAlter = 0; vId = -(pk * 100000 + (kk + 50000)) - 2; vAktiv = dv * wRift > 0.15 ? 1 : 0; }
            }
          }
        }
      }
      const tr = Math.min(1, PR.scher / 30) * (1 - Math.min(1, Math.abs(c) / Math.max(PR.scher, 1e-3)));
      if (tr > 0 && xa < 200) hTpl += (1 - wkI) * (-0.6 * tr * kexpS(-xa / 45)) * (1 - glatt(150, 200, xa));
    }
    RS.invA = invA; RS.hTpl = hTpl; RS.hOro = hOro; RS.oroAlter = oroAlter; RS.randMin = randMin; RS.randArt = randArt; RS.randRate = randRate;
    RS.vAbst = vAbst; RS.vArt = vArt; RS.vAlter = vAlter; RS.vId = vId; RS.vAktiv = vAktiv; RS.hKegel = hKegel;
  }
  // das grobe Becken-Feld (4 000 … 1 000 km) einer Scholle an einem Welt-Punkt — vorher eine Closure je Scholle und Punkt (G3.7: Müll)
  function beckenGrob(seedB, sm, o, R, px, py, pz) { const n = fbmKm(seedB, sm[o] * px + sm[o + 3] * py + sm[o + 6] * pz, sm[o + 1] * px + sm[o + 4] * py + sm[o + 7] * pz, sm[o + 2] * px + sm[o + 5] * py + sm[o + 8] * pz, R, 4000, 1000, BECKEN_GEWINN); return n >= 0 ? n : -BECKEN_TIEF * n * n; }
  // Radius gemischt über die Schollen am Ort (Gewicht wie B): rechnet Feld-Abstände in km, stetig über jede Naht (G1.4, kont). B1: eine
  // Scholle zählt erst über f −1,3 … −1,0 (sie tritt am Rand ihres Fensters bei f ≤ −1,3 ein; vorher sprang r dort von 0,2 auf r_s)
  function radiusAmOrt(S) {
    let srW = 0, srN = 0;
    for (let q = 0; q < KF.nIn; q++) { const s = KF.inL[q], f = KF.sF[s]; const wb = (1 - (KF.fBest - f) / 0.15) * glatt(-1.3, -1.0, f); if (wb <= 0) continue; srW += wb * S.sr[s]; srN += wb; }
    return srN > 0 ? srW / srN : 0.2;
  }
  function punktRoh(S, x, y, z, fussKm, huelle) {
    if (!(fussKm > 0)) throw new Error('planet: fussKm fehlt (K10)');
    if (!huelle && S.ketten === null) kettenBauen(S);   // G3.6 am ersten Leser, vor jedem Feld des Punkts (kettenBauen schreibt KF und W_)
    const plan = S.plan, R = S.R, A = S.abschnitt, Q = S.Q, gS = plan.gS, k = plan.k, t = S.zeitMa;
    // 1 Kruste (unverzogen, im Schollen-Rahmen)
    const fK = krusteFeld(S, x, y, z, huelle ? 400 : fussKm, huelle);
    const gK = W_.fGrp, sB = KF.sBest;
    // 2 Platten-Wertung (verzogen)
    plattenWertung(S, x, y, z);
    const srM = radiusAmOrt(S);
    // 3 Ränder: Alter, Schablonen — B1 über jede Platte p am Ort mit Gewicht ω_p (paarXi): Σ ω_p·H_p / Σ ω_p. Die Kruste c_g (km) jeder
    // Gruppe klemmt ξ (K1); fern ihrer Kruste (f −1,0 … −1,2, dort tritt eine Scholle in das Fenster) geht c stetig nach −∞: keine Klemme.
    const kq = Q - 0.05, kap = plan.koerper.bodenAlterMaxMa;
    for (let g = 0; g < S.nG; g++) { const f = KF.gV[g]; KC[g] = f > -1.2 ? (f - kq) * srM * R / glatt(-1.2, -1.0, f) : -Infinity; }
    for (let i = S.nG; i < S.nP; i++) KC[i] = -Infinity;
    let own = -1, omOwn = 0, nachbar = -1, sumW = 0, hTpl = 0, hOro = 0, alter = 0, hKegel = 0;
    let oroAlter = 0, randMin = 1e9, randArt = RAND_ART.innen, randRate = 0, vAbst = 1e9, vArt = VULKAN_ART.keiner, vAlter = 0, vId = -1, vAktiv = 0;
    // die Suche beginnt bei der Platte der Kruste (K1), sonst der Wertung; sie geht über jeden Nachbarn mit ξ < NAHT (nur er kann
    // Gewicht tragen: ξ(j, p) > −NAHT) — das Ergebnis hängt nicht vom Anfang ab
    _kand[0] = fK > kq && gK >= 0 ? gK : W_.best; _besucht[_kand[0]] = 1; XI.nK = 1; GR.k = NaN; GR.r = NaN;
    for (let q = 0; q < XI.nK; q++) {
      const p = _kand[q], om = paarXi(S, p, x, y, z);
      if (!(om > 0)) continue;
      const nah = XI.nah;
      raender(S, p, x, y, z, huelle);
      sumW += om; hTpl += om * RS.hTpl; hOro += om * RS.hOro; hKegel += om * RS.hKegel; alter += om * alterAusSumme(RS.invA, kap);
      if (om > omOwn) {   // der Name: die Platte mit dem größten Gewicht, ihr nächster Rand
        omOwn = om; own = p; nachbar = nah; oroAlter = RS.oroAlter; randMin = RS.randMin; randArt = RS.randArt; randRate = RS.randRate;
        vAbst = RS.vAbst; vArt = RS.vArt; vAlter = RS.vAlter; vId = RS.vId; vAktiv = RS.vAktiv;
      }
    }
    for (let q = 0; q < XI.nK; q++) _besucht[_kand[q]] = 0;
    if (!(sumW > 0)) throw new Error('planet: keine Platte trägt den Punkt (B1, Gewichte 0)');
    hTpl /= sumW; hOro /= sumW; hKegel /= sumW; alter /= sumW;
    PK.platte = own; PK.nachbar = nachbar;
    // 4 Ozean-Boden
    let oz = -gdh1(alter);
    if (!huelle) oz += 0.08 * fbmKm(k ^ 0x68e31da4, x, y, z, R, 130, Math.max(32, 2 * fussKm), 0.5) * glatt(0, 12, alter);
    // 5 Krusten-Profil: Hang → Schelf → innen (K7: Kontinent relativ zum Bezugs-Spiegel)
    const S1 = glatt(Q - 0.05, Q, fK), S2 = glatt(Q + RAMPE0, Q + RAMPE1, fK);
    // G1.4 Die Küste als Höhenlinie: das Becken-Feld B im Schollen-Rahmen (fährt mit) wirkt auf der GANZEN Kruste (Gewicht S1):
    // Schwellen heben den Schelf über das Meer (Halbinseln, Inselketten), Becken fluten das Innere (Binnenmeere, Buchten).
    // Spektrum 4 000 km … 2·fuss, Gewinn BECKEN_GEWINN, Amplitude BECKEN_C × Freibord. Wo zwei Schollen sich überdecken, mischt B
    // stetig nach ihrem Feld (Gewicht 1 − (f_best − f_s)/0,15): kein Sprung an der Naht. Die Tafel fällt (sie war B im Kleinen).
    const fb = plan.koerper.freibordKm, sd = plan.koerper.shelfKm;
    let becken = 0, beckenW = 0;
    if (S1 > 0) {
      const lamB = huelle ? 800 : Math.max(32, 2 * fussKm);
      for (let q = 0; q < KF.nIn; q++) {
        const s = KF.inL[q]; const wb = 1 - (KF.fBest - KF.sF[s]) / 0.15; if (wb <= 0) continue;
        const seedB = (plan.schollen[8 * s + 5] | 0) + 91, lx = KF.sLx[3 * s], ly = KF.sLx[3 * s + 1], lz = KF.sLx[3 * s + 2];
        const nB = fbmKm(seedB, lx, ly, lz, R, 4000, lamB, BECKEN_GEWINN); becken += wb * schildFaktor(plan, s) * (nB >= 0 ? nB : -BECKEN_TIEF * nB * nB); beckenW += wb;
      }
      becken = beckenW > 0 ? BECKEN_C * fb * becken / beckenW : 0;
    }
    const tBoden = oz * (1 - S1), tProfil = S1 * (1 - S2) * (-sd) + S2 * fb + S1 * becken;
    let hA = oz * (1 - S1) + S1 * (1 - S2) * (-sd) + S2 * fb + S1 * becken;
    const hA0 = hA;
    // Gegner 2 + 3 (Tiefsee als flacher Deckel, Inland ohne Becken): dynamische Topographie des Mantels — Schwellen und Becken
    // (λ 5 000 … 1 200 km), gleich auf Ozean und Kontinent. Das Feld liegt im Mantel-Rahmen und dreht mit 1 cm/a um eine Achse der
    // Saat (stetig in t); die Platten fahren darüber. Amplitude DYN_KM gesetzt (Erde: ±0,5…1 km, Flament et al. 2013, ungeprüft).
    {
      let dc = S.dynC; if (dc === undefined) { const w = t * 10 / R; dc = S.dynC = kcos(w); S.dynS = ksin(w); }
      const ds_ = S.dynS, rx = dc * x + ds_ * z, rz = -ds_ * x + dc * z;
      const dyn = DYN_KM * fbmKm(k ^ 0x2545f491, rx, y, rz, R, 5000, 1200, 0.55) * gS;
      hA += dyn > 0 ? dyn : dyn * (1 - (1 - SEDIMENT_FUELLT) * S2);   // Kontinent-Becken füllt Sediment (S2 = Inneres)
    }
    const tMantel = hA - hA0, hTplRand = hTpl;
    const hB = S1;
    // 6 Gedächtnis im Schollen-Rahmen: Nähte und erloschene Ränder (K4), Trapps
    let hMem = 0, memAlter = 0;
    if (S1 > 0) {
      const NJ = naehteJeScholle(plan), TG = tangentenJeScholle(plan), nae = plan.naehte;
      for (let q = 0; q < KF.nIn; q++) {
        const s = KF.inL[q];
        const f = KF.sFg[s]; if (f < Q - 0.3) continue;   // G1.3: das Gedächtnis liest das GROBE Feld
        const wf = glatt(Q - 0.3, Q - 0.2, f);            // B1 es klingt an der Schwelle aus (vorher setzte es dort mit voller Höhe ein)
        const lx = KF.sLx[3 * s], ly = KF.sLx[3 * s + 1], lz = KF.sLx[3 * s + 2];
        const mx = plan.schollen[8 * s], my = plan.schollen[8 * s + 1], mz = plan.schollen[8 * s + 2], rs = S.sr[s];
        const az = atan2F(lx * TG[6 * s + 3] + ly * TG[6 * s + 4] + lz * TG[6 * s + 5], lx * TG[6 * s] + ly * TG[6 * s + 1] + lz * TG[6 * s + 2]);
        const ang = acosF(lx * mx + ly * my + lz * mz);
        for (let ii = NJ.start[s]; ii < NJ.start[s + 1]; ii++) {
          const n = NJ.liste[ii] * 8, tn = nae[n + 4]; const a = t - tn; if (a <= 0) continue;
          let dz = az - nae[n + 2]; if (dz > PI) dz -= TAU; if (dz < -PI) dz += TAU;
          const halb = nae[n + 3]; const wz = 1 - glatt(halb * 0.6, halb, Math.abs(dz)); if (wz <= 0) continue;
          // Höhe der Naht ist je Scheibe fest (a = t − t_Naht): Tafel, dieselbe Formel, dieselben Bytes
          const NA = S.nahtAmp || nahtTafel(S), H = NA[NJ.liste[ii]];
          if (H * wz * wf <= hMem) continue;                              // gauss ≤ 1: kann hMem nicht überbieten
          const breite = nae[n + 6] * (1 + (a < 300 ? a : 300) / 300);   // Gegner 2 (F1 Rest-Strahlen): Breite ≤ 2 × Anfang, wie die erloschenen Ränder
          const quer = (ang - nae[n + 7] * rs) * R;
          const h = H * wz * wf * gauss(quer, breite);
          if (h > hMem) { hMem = h; memAlter = a; }
        }
        // erloschene aktive Ränder: 32 Fächer, zwischen den Fächern gemischt. Gegner 2 (F1 Stern, F4 Rahmen/Ring/Wurm, F9 Chrom):
        // vorher lag der Kamm JEDES Fachs fest 300 km landein auf einer Höhenlinie des Schollen-Felds (Rahmen parallel zur Küste),
        // ganz erhalten (geschlossener Ring), und seine Breite 85·(1 + a/200) wuchs mit dem Alter bis in die Mitte, wo alle 32
        // Fächer zusammenlaufen (der Stern: 76 % der Knick-Summe aus diesem Term). Jetzt trägt jedes Fach seine Form aus dem Plan
        // (randForm: Lage 150–600 km landein plus 0,6 km je Ma Alter, höchstens 0,5·r; Erhalt — etwa ein Fünftel der Fächer ist abgetragen),
        // die Lage wird glatt (C1) zwischen den Fächern gemischt, die Breite ist bei 2 × Anfang gedeckelt (randTafel), und wo der Bogen
        // eines Fachs schmaler wird als der Gürtel (zur Mitte hin), klingt das Gedächtnis aus — kein Strahl läuft in die Mitte.
        const fpos = (az < 0 ? az + TAU : az) / TAU * 32 - 0.5;
        const f0 = Math.floor(fpos), fr = fpos - f0, frG = fr * fr * (3 - 2 * fr);
        const RT = S.randTafel || randTafel(S), RF = randForm(plan);
        const i0 = s * 32 + ((f0 % 32) + 32) % 32, i1 = s * 32 + (((f0 + 1) % 32) + 32) % 32;
        const H0r = RT[3 * i0] > 0 ? RT[3 * i0] * RF[2 * i0] : 0, H1r = RT[3 * i1] > 0 ? RT[3 * i1] * RF[2 * i1] : 0;
        if (H0r > 0 || H1r > 0) {
          const hF = (1 - fr) * H0r + fr * H1r;
          const j0 = RT[3 * i0] > 0 ? i0 : i1, j1 = RT[3 * i1] > 0 ? i1 : i0;   // Breite und Alter stetig zwischen den Fächern
          const br = (1 - fr) * RT[3 * j0 + 1] + fr * RT[3 * j1 + 1], aR = (1 - fr) * RT[3 * j0 + 2] + fr * RT[3 * j1 + 2];
          const lage0 = (1 - frG) * RF[2 * i0 + 1] + frG * RF[2 * i1 + 1] + 0.6 * (aR < 800 ? aR : 800), lageMax = 0.5 * rs * R;
          const lage = lage0 < lageMax ? lage0 : lageMax;          // die äußere Hälfte: dort ist der Bogen eines Fachs breiter als der Gürtel
          const innenKm = (f - Q) * rs * R;                     // landein ab der Krusten-Kante (folgt der rauen Küste)
          const bogenKm = ang * R * (TAU / 32);                 // Bogen eines Fachs im Abstand ang von der Mitte
          const hR = hF * wf * gauss(innenKm - lage, br) * glatt(0.3, 0.8, bogenKm / br);
          if (hR > hMem) { hMem = hR; memAlter = aR; }
        }
      }
      // B1 die Trapps je Scholle, gemischt über die Schollen am Ort (Gewicht wie B): vorher las nur die beste Scholle sB ihre Trapps —
      // an ihrem Wechsel sprang die Höhe. Den Namen (Vulkan) trägt die beste Scholle.
      if (beckenW > 0) {
        const E = plan.ereignisse; let trapp = 0;
        for (let q = 0; q < KF.nIn; q++) {
          const s = KF.inL[q], wb = 1 - (KF.fBest - KF.sF[s]) / 0.15; if (wb <= 0) continue;
          for (let e = 0; e < plan.nE; e++) {
            if (E[6 * e] !== s) continue; const a = t - E[6 * e + 4]; if (a < 0 || a > 400) continue;
            const pk = E[6 * e + 5], rad = Math.floor(pk / 1000), st = pk - rad * 1000;
            const d = acosF(KF.sLx[3 * s] * E[6 * e + 1] + KF.sLx[3 * s + 1] * E[6 * e + 2] + KF.sLx[3 * s + 2] * E[6 * e + 3]) * R;
            const wv = 1 - glatt(rad * 0.35, rad, d); if (wv <= 0) continue;
            trapp += wb * wv * st * kexpS(-a / 150) * gS * glatt(0, 1, a);   // K5: der Trapp baut sich über 1 Ma auf (gesetzt)
            if (s === sB && a < 2 && d < vAbst) { vAbst = d; vArt = VULKAN_ART.trapp; vAlter = a; vId = 900000000 + e; vAktiv = 1; }
          }
        }
        hTpl += S1 * trapp / beckenW;
      }
    }
    // B1 das Gedächtnis ist Kruste: es klingt mit dem Profil S1 an der Krusten-Kante aus (vorher schaltete S1 > 0 es an — die Höhe
    // sprang an der Kante ozean|hang um bis 3,2 km, 206 von 223 Schollen- und 73 von 74 Krusten-Sprüngen, b-stetig)
    hMem *= S1;
    const hGeb = Math.max(hOro, hMem);
    // 7 Hotspot-Ketten (Kegel, über Kontinent Dom) — die Hülle trägt keine Kegel und liest keinen Vulkan: dort entfällt die Schleife
    if (S.kettenIdx && !huelle) {
      const K = S.ketten, cos300 = S.kettenCos;
      const sig = 30 + 90 * S1, ozeanisch = 1 - S1;
      const kz = kettenKandidaten(S, x, y, z), kL = S.kListe;
      for (let e = S.kKopf[kz], e1 = e + S.kAnz[kz]; e < e1; e++) {
        const q = kL[e], q2 = (q / 24) | 0, kk = q - 24 * q2, h = S.kettenIdx[q2], st = plan.hotspots[6 * h + 5];
        const ii = 4 * q, tau = K[ii + 3];   // tau ≥ 0: die Liste trägt nur Stützen mit Ausbruch
        const dd = x * K[ii] + y * K[ii + 1] + z * K[ii + 2]; if (dd < cos300) continue; // 300 km, in km gemessen
        const d = acosF(dd) * R;
        const sigK = sig * S.kettenBreite[q];
        if (!huelle && d < 3.5 * sigK) {
          const KA = S.kettenAmp, ia = 2 * q;
          const hh = st * (4.2 * ozeanisch * KA[ia] + 0.6 * S1 * KA[ia + 1]) * gauss(d, sigK) * gS;
          if (hh > hKegel) hKegel = hh;
        }
        if (d < vAbst) { vAbst = d; vArt = VULKAN_ART.hotspot; vAlter = tau; vId = 800000000 + h * 10000 + (S.kettenG0 - kk + 5000); vAktiv = tau < 3.5 && plan.hotspots[6 * h + 4] >= t ? 1 : 0; }
      }
    }
    // G1.4 EINE Küste für alle Leser: kont ist stetig über die Schollen (max_s statt der nächsten Scholle) und sieht die Küste der
    // Becken: wo der Boden (Freibord + B + Mantel) dem Meer nahe kommt, gilt der Abstand zur Null-Linie, linear aus seinem Gefälle.
    // kont aus dem Feld der Gruppe (fK, dasselbe wie das Profil) mit dem Radius gemischt wie B: stetig über jede Naht
    const kontF = (fK - S.kuesteF) * srM * R;
    let kont = kontF;
    const hBoden = hA - S.meerKm;
    if (!huelle && S2 > 0 && beckenW > 0 && hBoden < 0.9) {   // die Hülle liest kont nie
      const wK = (1 - glatt(0.5, 0.9, hBoden)) * S2;
      const ex = Math.abs(x) < 0.9 ? 1 : 0, ey = 1 - ex, d0 = 60 / R;   // Tangenten am Punkt
      let t1x = ey * z, t1y = -ex * z, t1z = ex * y - ey * x; const l1 = Math.sqrt(t1x * t1x + t1y * t1y + t1z * t1z); t1x /= l1; t1y /= l1; t1z /= l1;
      const t2x = y * t1z - z * t1y, t2y = z * t1x - x * t1z, t2z = x * t1y - y * t1x;
      let g0 = 0, g1 = 0, g2 = 0;
      for (let q = 0; q < KF.nIn; q++) {
        const s = KF.inL[q]; const wb = 1 - (KF.fBest - KF.sF[s]) / 0.15; if (wb <= 0) continue;
        const seedB = (plan.schollen[8 * s + 5] | 0) + 91, o = 9 * s, sm = S.sm;
        const wA = wb * schildFaktor(plan, s);
        g0 += wA * beckenGrob(seedB, sm, o, R, x, y, z); g1 += wA * beckenGrob(seedB, sm, o, R, x + d0 * t1x, y + d0 * t1y, z + d0 * t1z); g2 += wA * beckenGrob(seedB, sm, o, R, x + d0 * t2x, y + d0 * t2y, z + d0 * t2z);
      }
      const k0 = BECKEN_C * fb / beckenW, gr = Math.sqrt((g1 - g0) * (g1 - g0) + (g2 - g0) * (g2 - g0)) * k0 / 60;   // km je km
      const kontB = hBoden / Math.max(gr, 1e-5);
      kont = kontF + wK * (Math.min(kontF, kontB) - kontF);
    }
    hA += hTpl + hGeb + hKegel;
    PK.hA = hA; PK.hB = hB; PK.hS = S1 * (1 - S2); PK.fK = fK; PK.fS = srM * R;   // hS: das Gewicht des Schelfs (`bodenGefuellt`); fS: km je Einheit des Krustenfelds (der Keil)
    PK.tBoden = tBoden; PK.tProfil = tProfil; PK.tMantel = tMantel; PK.tSchablone = hTplRand; PK.tTrapp = hTpl - hTplRand; PK.tOro = hOro; PK.tMem = hMem; PK.tGeb = hGeb; PK.tKegel = hKegel;
    PK.kruste = S2 > 0.5 ? KRUSTE.kontinent : (S1 > 0.5 ? KRUSTE.schelf : (S1 > 0 ? KRUSTE.hang : KRUSTE.ozean));
    PK.scholle = S1 > 0 ? sB : -1;
    PK.randArt = randArt; PK.randAbstandKm = randMin; PK.randRateCmA = randRate / 10;
    PK.ozeanAlterMa = alter; PK.orogenStaerke = Math.min(1, hGeb / 5); PK.orogenAlterMa = hMem > hOro ? memAlter : oroAlter;
    PK.orogenAktiv = hOro >= hMem && hOro > 0.2 ? 1 : 0;
    PK.vulkanArt = vArt; PK.vulkanAbstandKm = vAbst; PK.vulkanAlterMa = vAlter; PK.vulkanId = vId; PK.vulkanAktiv = vAktiv;
    PK.kont = kont;
    return hA;
  }

  // DER SCHELF IST GEFÜLLT (hS = S1·(1 − S2), die Rand-Kruste): Sediment und Wellenbasis füllen den Rand bis sd unter das Meer der
  // Zeit — kein Boden der Rand-Kruste liegt tiefer (Kante ≈ 130 m, Neigung ≈ 0,1°, Shepard 1963). Gefüllt wird nur, was darunter
  // liegt: trockenes Land und ein Schelf über der Kante bleiben Bit für Bit. Bis hier fiel der Rand 10 km vor der Küste im Median
  // auf −1 224 m (anazh-realm-seed), die Fläche 0 … −200 m trug 0,9 % des Planeten gegen 5,4 % der Erde (ETOPO1, Eakins & Sharman
  // 2010). Absolut (Bezug wie σ): Boden = a + b·σ_Bezug, gefüllt um hS·max(0, σ − sd − Boden) — stetig, monoton in σ (das Meer löst
  // weiter durch Halbierung; der gefüllte Schelf verdrängt Wasser, das Meer steigt). sd = ∞: die STUFE DER KRUSTE (ungefüllt).
  function bodenGefuellt(a, b, hs, sd, sigRef, sigma) {
    const g = a + b * sigRef, f = sigma - sd - g;
    return f > 0 ? g + hs * f : g;
  }
  // ── Meer (K7) ───────────────────────────────────────────────────────────────────────────────────────────
  function meerLoesen(a, bw, hs, sd, n, wasser, sigRef) { // Σ max(0, σ − bodenGefuellt(a, b, s, sd, σRef, σ)) / n = wasser; bei sigRef === null: Bezugs-Lösung
    let lo = -15, hi = 15;
    for (let it = 0; it < 64; it++) {
      const m = 0.5 * (lo + hi); let v = 0;
      if (sigRef === null) { for (let i = 0; i < n; i++) { const d = m * (1 - bw[i]) - a[i]; if (d > 0) v += d; } }
      else { for (let i = 0; i < n; i++) { const d = m - bodenGefuellt(a[i], bw[i], hs[i], sd, sigRef, m); if (d > 0) v += d; } }
      if (v / n > wasser) hi = m; else lo = m;
    }
    return 0.5 * (lo + hi);
  }
  // G3.4 N Hüll-Proben je Zeit, Memo je (Zeit, N): der Spiegel der Zeit liest PROBEN_SPIEGEL, die Stützen des Bezugs (ein Mittel
  // über 100 Ma) PROBEN_BEZUG. Gemessen (Entscheid-2 §0.3, 12 Saaten × 2 Zeiten): 1 024 statt 4 096 Proben verschieben den Bezug um
  // ±14,6 m (max 42,9 m), den Land-Anteil um ±0,12 Prozentpunkte; 512 Proben bis 2,2 Punkte (verworfen).
  const PROBEN_SPIEGEL = 4096, PROBEN_BEZUG = 1024;
  function hueleProben(plan, t, N) {
    const M = memoVon(plan), key = t + '|' + N;
    if (M.proben.has(key)) return M.proben.get(key);
    const S = scheibeKern(plan, t, false), F = fib(N);
    const a = new Float64Array(N), bw = new Float64Array(N), hs = new Float64Array(N), al = new Float64Array(N), fk = new Float64Array(N), fs = new Float64Array(N);
    for (let i = 0; i < N; i++) { punktKern(S, F[3 * i], F[3 * i + 1], F[3 * i + 2], 400, true); a[i] = PK.hA; bw[i] = PK.hB; hs[i] = PK.hS; al[i] = PK.ozeanAlterMa; fk[i] = PK.fK; fs[i] = PK.fS; }
    const r = { a, bw, hs, al, fk, fs, N };
    if (M.proben.size > 48) M.proben.delete(M.proben.keys().next().value);
    M.proben.set(key, r); return r;
  }
  function klemmZeit(plan, t) { const lo = plan.bilder[0], hi = plan.bilder[plan.nB - 1]; return t < lo ? lo : (t > hi ? hi : t); }
  // Selbst-Spiegel eines Fachs: Kontinent-Niveau = eigener Spiegel + Freibord
  function sigmaSelbst(plan, tf) {
    const M = memoVon(plan);
    if (M.meerRef.has(tf)) return M.meerRef.get(tf);
    const P = hueleProben(plan, tf, PROBEN_BEZUG); const s = meerLoesen(P.a, P.bw, P.hs, Infinity, P.N, plan.koerper.wasserKm, null);
    M.meerRef.set(tf, s); return s;
  }
  // Bezugs-Spiegel (Erosionsbasis): Mittel des Selbst-Spiegels über die letzten 100 Ma, 20-Ma-Stützen, linear dazwischen; jede Stütze
  // liest PROBEN_BEZUG Hüll-Proben (G3.4: ein Mittel über fünf Stützen braucht nicht die Auflösung des Spiegels der Zeit)
  function sigmaRef(plan, t) {
    const T = BEZUG_TAKT, n = BEZUG_MA / BEZUG_TAKT, f0 = Math.floor(t / T) * T, u = (t - f0) / T;
    const r = (f) => { let s = 0; for (let i = 0; i < n; i++) s += sigmaSelbst(plan, klemmZeit(plan, f - T * i)); return s / n; };
    const r0 = r(f0); return u > 0 ? r0 + u * (r(f0 + T) - r0) : r0;
  }
  function meerFach(plan, tf, zusatz, sd) {
    const M = memoVon(plan), key = tf + '|' + zusatz + '|' + sd;
    if (M.meerBin.has(key)) return M.meerBin.get(key);
    const sr = sigmaRef(plan, tf);
    const P = hueleProben(plan, tf, PROBEN_SPIEGEL);
    // K7 + Eis: das Gleichgewichts-Eis der Zeit (Land polwärts der Eis-Linie der Energiebilanz, über dem eisfreien Spiegel)
    // bindet EIS_DICKE_KM · ρ_Eis/ρ_Wasser Wasser je Fläche; der Spiegel der Zeit löst das übrige Volumen (eine Stufe, kein Fixpunkt).
    const s0 = meerLoesen(P.a, P.bw, P.hs, sd, P.N, plan.koerper.wasserKm + zusatz, sr);
    const G = planetKlimaGlobal(plan, tf), F = fib(P.N), sEis = G.eisBreite >= HALBPI ? 2 : ksin(G.eisBreite);
    let eisN = 0;
    for (let i = 0; i < P.N; i++) { const y = F[3 * i + 1]; if ((y < 0 ? -y : y) > sEis && bodenGefuellt(P.a[i], P.bw[i], P.hs[i], sd, sr, s0) - s0 > 0) eisN++; }
    const eisKm = eisN / P.N * EIS_DICKE_KM * EIS_RHO;
    const s = meerLoesen(P.a, P.bw, P.hs, sd, P.N, plan.koerper.wasserKm + zusatz - eisKm, sr);
    let land = 0, alt = 0, no = 0;
    for (let i = 0; i < P.N; i++) { const h = bodenGefuellt(P.a[i], P.bw[i], P.hs[i], sd, sr, s) - s; if (h > 0) land++; else if (P.bw[i] < 0.5) { alt += P.al[i]; no++; } }
    const r = { sigma: s, landAnteil: land / P.N, ozeanAlterMa: no ? alt / no : 0, eisKm, eisFlaeche: eisN / P.N };
    M.meerBin.set(key, r); return r;
  }
  function planetMeer(plan, zeitMa, zusatzWasserKm, sd) {
    const z = zusatzWasserKm || 0;
    abschnittIndex(plan, zeitMa);
    const B = plan.bilder, lo = B[0], hi = B[plan.nB - 1];
    let f0 = Math.floor(zeitMa / 10) * 10; if (f0 < lo) f0 = lo; let f1 = f0 + 10; if (f1 > hi) f1 = hi; if (f0 > hi) f0 = hi;
    // G3.5 kein Fach mit Gewicht 0: auf dem Fach-Takt (u = 0, etwa die Heimat t = 0) rechnet A1 nicht — byte-gleich, weil u·(A1 − A0) = 0
    const u = f1 !== f0 ? (zeitMa - f0) / (f1 - f0) : 0;
    const A0 = meerFach(plan, f0, z, sd), A1 = u !== 0 ? meerFach(plan, f1, z, sd) : A0;
    const sig = A0.sigma + u * (A1.sigma - A0.sigma);
    const sr = sigmaRef(plan, zeitMa);
    return { meerKm: sig - sr, sigmaKm: sig, refKm: sr, landAnteil: A0.landAnteil + u * (A1.landAnteil - A0.landAnteil),
      ozeanAlterMa: A0.ozeanAlterMa + u * (A1.ozeanAlterMa - A0.ozeanAlterMa), eisKm: A0.eisKm + u * (A1.eisKm - A0.eisKm),
      eisFlaeche: A0.eisFlaeche + u * (A1.eisFlaeche - A0.eisFlaeche) };
  }

  function planetScheibe(plan, zeitMa) {
    if (!plan || !plan.lage) throw new Error('planetScheibe: plan fehlt (K10)');
    const S = scheibeKern(plan, zeitMa, false);
    if (S.meerFertig) return S;
    return meerSetzen(S, plan, zeitMa, plan.koerper.shelfKm);
  }
  // DIE STUFE DER KRUSTE (der Ort der Heimat): dieselbe Scheibe VOR der Küsten-Formung — Kruste, Tektonik, Becken und Mantel, das Meer
  // über ungefülltem Rand (sd = ∞). Die Welt ist eine Funktion mit Reihenfolge: der Ort der Heimat = f(Kruste), der Schelf =
  // g(Kruste, Meer) — der Anker (`ankerAmSchluessel`) liest diese Stufe, ein Schnitt am Schelf verlegt die Heimat nie.
  function krusteScheibe(plan, zeitMa) {
    const M = memoVon(plan); if (!M.kruste) M.kruste = new Map();
    let K = M.kruste.get(zeitMa);
    if (!K) { K = meerSetzen(Object.assign({}, scheibeKern(plan, zeitMa, false), { meerFertig: false }), plan, zeitMa, Infinity); M.kruste.set(zeitMa, K); }
    return K;
  }
  function meerSetzen(S, plan, zeitMa, fuellSd) {
    // DAS MEER AUS DER KRUSTE: der Spiegel löst über dem UNGEFÜLLTEN Grund (sd = ∞) — Füllung und Keil verdrängen kein Meer, das Wasser,
    // das sie nehmen, gibt die Tiefsee (`keilSetzen`). Vorher löste er über dem gefüllten Grund: +19,4 m an anazh-realm-seed, die Küste
    // 14 km näher am Anker, sein Winter −4,73 → −2,91 °C, und mit dem Bezug rückte das Klima JEDES Orts (diag-settlement R10).
    S.schelfSd = fuellSd;
    const m = planetMeer(plan, zeitMa, 0, Infinity);
    S.meerKm = m.meerKm; S.sigmaKm = m.sigmaKm; S.refKm = m.refKm; S.eisKm = m.eisKm; S.landAnteil = m.landAnteil; S.ozeanAlterMittel = m.ozeanAlterMa;
    // Krustenfeld-Wert der Küste: wo die innen-Rampe den Spiegel der Zeit kreuzt
    const fb = plan.koerper.freibordKm, sd = plan.koerper.shelfKm, ziel = (sd + S.meerKm) / (sd + fb);
    let lo = 0, hi = 1; for (let i = 0; i < 40; i++) { const mm = 0.5 * (lo + hi); if (mm * mm * (3 - 2 * mm) < ziel) lo = mm; else hi = mm; }
    S.kuesteF = S.Q + RAMPE0 + (RAMPE1 - RAMPE0) * Math.max(0, Math.min(1, 0.5 * (lo + hi)));
    S.keilDelta = NaN;
    if (Number.isFinite(fuellSd)) keilSetzen(S, plan, zeitMa);
    S.meerFertig = true;
    return S;
  }
  // DER SCHELF-KEIL (Karte 2 planet.geologie.platten#4): der passive Rand reicht nach dem Rift über die Kante der Kruste (Q) hinaus ins
  // Meer, Sediment füllt ihn bis zur Wellenbasis — unter dem Meer liegt der Rand höchstens `kanteKm` tief, bis `breiteKm` seewärts der
  // Krusten-Kante (km aus dem Feld: fS = srM·R), dahinter fällt der Hang mit `hangTan` bis zum alten Boden. Schelfkante im Mittel
  // 130–133 m (Britannica „shelf break“ 133 m; Ross & Emery, WHOI 1983: 130 m), Breite des Schelfs ≈ 75 km (WHOI, Penn State EARTH 107;
  // 65–80 km je Quelle), Hang im Mittel ≈ 4° (Britannica „continental slope“: im Mittel etwa 4°; LibreTexts Oceanography 101: 1–25°, Mittel 4°). Der Keil hebt nur Boden UNTER dem Meer und nie bis an den Spiegel: Land, Küste und das Meer der Zeit
  // bleiben Bit für Bit (der Spiegel kommt aus dem alten Grund, `planetMeer`). Das Wasser, das der Keil verdrängt, nimmt die Tiefsee:
  // ihr Boden sinkt um Δ × glatt(2, 4 km Tiefe), Δ so gelöst, dass das Volumen unter dem Spiegel der Proben gleich bleibt (ETOPO1,
  // 0,5°-Gitter der NOAA, flächen-gewichtet: Schelf 0 … −200 m 5,34 %, 4–5 km 22,6 %, 5–6 km 14,2 % der Erde).
  const KEIL = Object.freeze({ kanteKm: 0.13, breiteKm: 75, hangTan: Math.tan(4 * PI / 180), tiefAbKm: 2, tiefVollKm: 4 });
  let KEIL_AKTIV = false;
  function bodenKeil(S, g, fk, fs, delta) {
    KEIL_AKTIV = false;
    const sig = S.sigmaKm;
    if (!(g < sig) || !(delta === delta)) return g;
    const gd = g - delta * glatt(KEIL.tiefAbKm, KEIL.tiefVollKm, sig - g), d = (S.Q - fk) * fs - KEIL.breiteKm;
    const w = sig - KEIL.kanteKm - (d > 0 ? d * KEIL.hangTan : 0);
    if (w > gd) { KEIL_AKTIV = true; return w; }
    return gd;
  }
  function keilSetzen(S, plan, zeitMa) {
    const P = hueleProben(plan, klemmZeit(plan, Math.floor(zeitMa / 10) * 10), PROBEN_SPIEGEL), sig = S.sigmaKm, sd = S.schelfSd;
    const g = new Float64Array(P.N); let w0 = 0;
    for (let i = 0; i < P.N; i++) { const g0 = P.a[i] + P.bw[i] * S.refKm; g[i] = bodenGefuellt(P.a[i], P.bw[i], P.hs[i], sd, S.refKm, sig); if (g0 < sig) w0 += sig - g0; }   // das Volumen über dem Grund der Kruste
    const vol = (dl) => { let v = 0; for (let i = 0; i < P.N; i++) { const h = bodenKeil(S, g[i], P.fk[i], P.fs[i], dl); if (h < sig) v += sig - h; } return v; };
    let lo = 0, hi = 3;
    for (let it = 0; it < 50; it++) { const m = 0.5 * (lo + hi); if (vol(m) < w0) lo = m; else hi = m; }
    S.keilDelta = 0.5 * (lo + hi);
  }

  function punktSchreiben(S, aus) {
    const o = aus || {};
    const hKm = bodenKeil(S, bodenGefuellt(PK.hA, PK.hB, PK.hS, S.schelfSd, S.refKm, S.sigmaKm), PK.fK, PK.fS, S.keilDelta) - S.sigmaKm;
    o.hoeheKm = hKm; o.hoeheM = hKm * 1000; o.kont = PK.kont;
    // der Schelf ist Rand-Kruste UNTER dem Meer der Zeit — trockene Rand-Kruste ist Küstenebene, sie trägt die Klasse des Kontinents
    // (bis hier hieß 59–74 % der Rand-Kruste „Schelf“ und lag über dem Meer: an der Heimat 797 m)
    o.kruste = KEIL_AKTIV ? (hKm >= -KEIL.kanteKm - 1e-9 ? KRUSTE.schelf : KRUSTE.hang) : PK.kruste === KRUSTE.schelf && hKm >= 0 ? KRUSTE.kontinent : PK.kruste; o.scholle = PK.scholle; o.platte = PK.platte; o.nachbar = PK.nachbar;
    o.randArt = PK.randArt; o.randAbstandKm = PK.randAbstandKm; o.randRateCmA = PK.randRateCmA; o.ozeanAlterMa = PK.ozeanAlterMa;
    o.orogenStaerke = PK.orogenStaerke; o.orogenAlterMa = PK.orogenAlterMa; o.orogenAktiv = PK.orogenAktiv; o.vulkanArt = PK.vulkanArt; o.vulkanAbstandKm = PK.vulkanAbstandKm;
    o.vulkanAlterMa = PK.vulkanAlterMa; o.vulkanId = PK.vulkanId; o.vulkanAktiv = PK.vulkanAktiv;
    return o;
  }
  function pruefScheibe(S) { if (!S || !S.meerFertig) throw new Error('planet: Scheibe fehlt oder ohne Meer (planetScheibe benutzen, K10)'); }
  function planetPunktR(S, x, y, z, fussKm, aus) {
    pruefScheibe(S);
    punktKern(S, x, y, z, fussKm, false);
    const h = bodenKeil(S, bodenGefuellt(PK.hA, PK.hB, PK.hS, S.schelfSd, S.refKm, S.sigmaKm), PK.fK, PK.fS, S.keilDelta) - S.sigmaKm;
    if (aus) punktSchreiben(S, aus);
    return h * 1000;
  }
  function planetRichtung(breite, laenge, aus3) {
    const o = aus3 || new Float64Array(3), cb = kcos(breite);
    o[0] = cb * kcos(laenge); o[1] = ksin(breite); o[2] = cb * ksin(laenge); return o;
  }
  function planetBreiteLaenge(x, y, z, aus2) {
    const o = aus2 || new Float64Array(2); o[0] = katan2(y, Math.sqrt(x * x + z * z)); o[1] = katan2(z, x); return o;
  }
  const _r3 = new Float64Array(3);
  function planetPunkt(S, breite, laenge, fussKm, aus) { planetRichtung(breite, laenge, _r3); return planetPunktR(S, _r3[0], _r3[1], _r3[2], fussKm, aus); }
  // DIE HÜLLE DES KLIMAS liest die Stufe der Kruste: ihr Fuß (400 km) sieht keinen Schelf von 75 km — Füllung, Keil und das Sinken der
  // Tiefsee formen die Küste unter dem Meer, nie die Luft über ihr (vorher rückte der Keil Regen und Lee an 10 von 400 Land-Orten der
  // Heimat-Saat, bis 494 → 413 mm). Reihenfolge wie beim Anker: Klima = f(Kruste, Meer), Schelf = g(Kruste, Meer).
  function planetHuelle(S, x, y, z) { pruefScheibe(S); punktKern(S, x, y, z, 400, true); return PK.hA + PK.hB * S.refKm - S.sigmaKm; }

  // ── Vulkane: Abtastung der Kappe im Takt der Kegel, eindeutig je Kegel-Id ──────────────────────────────
  function planetVulkane(S, breite, laenge, radiusKm, aus) {
    pruefScheibe(S);
    const R = S.R, liste = aus || []; liste.length = 0;
    const c = planetRichtung(breite, laenge, new Float64Array(3));
    const schritt = 22, gesehen = new Map();
    const rad = Math.min(PI, radiusKm / R), cosR = kcos(rad);
    // Kosten an die Abfrage (Gegner 1): dasselbe globale Gitter (Breiten-Ringe im Takt 22 km, Längen je Ring), aber nur die Ringe
    // und Längen-Indizes, die die Kappe schneiden — O((radius/schritt)²), nie O(R²). Die Proben sind dieselben wie zuvor.
    const nB = Math.max(1, Math.ceil(PI * R / schritt));
    const phiC = katan2(c[1], Math.sqrt(c[0] * c[0] + c[2] * c[2])), lamC = katan2(c[2], c[0]);
    const i0 = Math.max(0, Math.floor((phiC - rad + HALBPI) / PI * nB)), i1 = Math.min(nB, Math.ceil((phiC + rad + HALBPI) / PI * nB));
    const P = {};
    for (let i = i0; i <= i1; i++) {
      const phi = -HALBPI + PI * i / nB, cp = kcos(phi), sp = ksin(phi);
      const nL = Math.max(1, Math.ceil(TAU * R * cp / schritt));
      // Längen-Halbbreite der Kappe auf diesem Ring: cos(dλ) ≥ (cosR − sφ·sφc) / (cφ·cφc)
      const cpc = kcos(phiC), den = cp * cpc, num = cosR - sp * ksin(phiC);
      let j0 = 0, j1 = nL - 1;
      if (den > 1e-12) {
        const cq = num / den;
        if (cq > 1) continue;
        if (cq > -1) { const dl = kacos(cq) + TAU / nL; const a = Math.floor((lamC - dl + PI) / TAU * nL), b = Math.ceil((lamC + dl + PI) / TAU * nL); if (b - a < nL) { j0 = a; j1 = b; } }
      }
      for (let jj = j0; jj <= j1; jj++) {
        const j = ((jj % nL) + nL) % nL;
        const lam = -PI + TAU * j / nL, x = cp * kcos(lam), z = cp * ksin(lam), y = sp;
        if (x * c[0] + y * c[1] + z * c[2] < cosR) continue;
        planetPunktR(S, x, y, z, 40, P);
        if (P.vulkanArt === VULKAN_ART.keiner || P.vulkanAbstandKm > schritt * 0.75) continue;
        const alt = gesehen.get(P.vulkanId);
        if (!alt || P.vulkanAbstandKm < alt.d) gesehen.set(P.vulkanId, { d: P.vulkanAbstandKm, breite: phi, laenge: lam, art: P.vulkanArt, hoeheKm: P.hoeheKm, alterMa: P.vulkanAlterMa, aktiv: P.vulkanAktiv });
      }
    }
    const ids = [...gesehen.keys()].sort((a, b) => a - b);
    for (const id of ids) { const v = gesehen.get(id); liste.push({ id, breite: v.breite, laenge: v.laenge, art: v.art, hoeheKm: v.hoeheKm, alterMa: v.alterMa, aktiv: v.aktiv, foerderKm3Ma: v.aktiv ? (v.art === VULKAN_ART.hotspot ? 8 : 0.6) : 0 }); }
    return liste.length;
  }

  // ── Karte (equirektangulär, Nord oben) ─────────────────────────────────────────────────────────────────
  function farbeRampe(stopps, v, out, o) {
    if (v <= stopps[0]) { out[o] = stopps[1]; out[o + 1] = stopps[2]; out[o + 2] = stopps[3]; return; }
    for (let i = 4; i < stopps.length; i += 4) {
      if (v <= stopps[i]) { const u = (v - stopps[i - 4]) / (stopps[i] - stopps[i - 4]); for (let c = 0; c < 3; c++) out[o + c] = stopps[i - 3 + c] + u * (stopps[i + 1 + c] - stopps[i - 3 + c]); return; }
    }
    const n = stopps.length - 4; out[o] = stopps[n + 1]; out[o + 1] = stopps[n + 2]; out[o + 2] = stopps[n + 3];
  }
  const LAND = [0, 86, 130, 66, 0.25, 112, 150, 78, 0.7, 168, 166, 104, 1.4, 150, 118, 78, 2.4, 128, 104, 88, 3.4, 168, 160, 152, 4.6, 246, 246, 246];
  const MEER = [-9, 4, 8, 34, -7, 8, 18, 60, -5.6, 14, 36, 92, -4.6, 22, 58, 128, -3.4, 40, 96, 168, -2.4, 64, 132, 196, -0.6, 92, 170, 214, 0, 140, 204, 224];
  const ALTER = [0, 220, 40, 40, 15, 240, 140, 40, 40, 230, 220, 70, 70, 90, 190, 90, 110, 50, 170, 200, 150, 50, 90, 200, 200, 110, 50, 160];
  // R1 EINE Karten-Schleife für drei Leser: die ganze Karte (equirektangulär), dieselbe in Streifen (teil = { zeile0, zeile1, zustand }:
  // jeder Aufruf rechnet die Punkt-Zeilen, die seine Farb-Zeilen brauchen — eine Zeile Rand oben und unten —, und färbt zeile0 … zeile1−1;
  // der Zustand trägt die Punkt-Felder zum nächsten Streifen) und ein Fenster (planetKarteAusschnitt). Die Bytes in Streifen sind die
  // Bytes am Stück: dieselben Punkte, dieselbe Schattierung.
  function karteZustand(S, W, H, schicht, geo) {
    const klima = SCHICHT[schicht] >= SCHICHT.biom, n = W * H;
    return { S, W, H, schicht, geo, klima, fertig: new Uint8Array(H),
      hoehe: new Float32Array(n), platte: new Int16Array(n), art: new Uint8Array(n), alter: new Float32Array(n), vul: new Uint8Array(n),
      kT: klima ? new Float32Array(n) : null, kS: klima ? new Float32Array(n) : null, kN: klima ? new Float32Array(n) : null, kK: klima ? new Int8Array(n) : null, kW: klima ? new Float32Array(n) : null };
  }
  const _kP = {}, _kK = {}, _kB = {}, _kV = new Float64Array(3);
  function kartePunkte(Z, r0, r1) {
    const S = Z.S, W = Z.W, g = Z.geo, fuss = g.fuss;
    for (let r = r0 < 0 ? 0 : r0; r < r1 && r < Z.H; r++) {
      if (Z.fertig[r]) continue;
      for (let i = 0; i < W; i++) {
        const idx = r * W + i; g.richtung(r, i, _kV); const x = _kV[0], y = _kV[1], z = _kV[2];
        Z.hoehe[idx] = planetPunktR(S, x, y, z, fuss, _kP);
        Z.platte[idx] = _kP.platte; Z.art[idx] = _kP.randArt; Z.alter[idx] = _kP.ozeanAlterMa; Z.vul[idx] = _kP.vulkanAktiv && _kP.vulkanAbstandKm < fuss * 0.8 ? 1 : 0;
        if (Z.klima) {
          planetKlimaR(S, x, y, z, g.saison >= 0 ? g.saison : -1, _kK, _kP); planetBiom(_kK, _kP.hoeheM, _kB);
          Z.kT[idx] = _kK.tJahrC; Z.kS[idx] = _kK.tSommerC; Z.kN[idx] = _kK.niederschlagMm; Z.kK[idx] = _kB.koeppen; Z.kW[idx] = _kP.hoeheM > 0 ? 0 : _kB.eisDickeM;
        }
      }
      Z.fertig[r] = 1;
    }
  }
  function karteFarben(Z, r0, r1, out) {
    const S = Z.S, W = Z.W, H = Z.H, g = Z.geo, fuss = g.fuss, schicht = Z.schicht, hoehe = Z.hoehe, platte = Z.platte, art = Z.art, alter = Z.alter, vul = Z.vul;
    const kT = Z.kT, kS = Z.kS, kN = Z.kN, kK = Z.kK, kW = Z.kW;
    const f = new Float64Array(3);
    for (let r = r0; r < r1; r++) {
      const dxKm = g.dxKm(r), dyKm = fuss;
      for (let i = 0; i < W; i++) {
        const idx = r * W + i, h = hoehe[idx] / 1000;
        const il = g.umlauf ? (i + W - 1) % W : (i > 0 ? i - 1 : 0), ir = g.umlauf ? (i + 1) % W : (i < W - 1 ? i + 1 : W - 1);
        const hl = hoehe[r * W + il] / 1000, hr = hoehe[r * W + ir] / 1000;
        const hu = hoehe[Math.max(0, r - 1) * W + i] / 1000, hd = hoehe[Math.min(H - 1, r + 1) * W + i] / 1000;
        const ueb = h > 0 ? 28 : 10;
        const gx = (hr - hl) / (2 * dxKm) * ueb, gy = (hd - hu) / (2 * dyKm) * ueb;
        // Licht aus Nordwest, 45°
        let sh = (gx * 0.5 + gy * -0.5 + 0.7071) / Math.sqrt(1 + gx * gx + gy * gy) / 0.7071; sh = Math.max(0.25, Math.min(1.35, sh));
        if (schicht === 'relief') {
          if (h > 0) farbeRampe(LAND, h, f, 0); else farbeRampe(MEER, h, f, 0);
          const s2 = h > 0 ? sh : 0.75 + 0.25 * sh;
          for (let c = 0; c < 3; c++) f[c] *= s2;
          if (vul[idx] && h > -2) { f[0] = 230; f[1] = 70; f[2] = 20; }
        } else if (schicht === 'platten') {
          const p = platte[idx], hu2 = planetZufall(0x9e3779b9, 300, p + 1, S.b), base = h > 0 ? 200 : 120;
          f[0] = base * (0.45 + 0.55 * hu2); f[1] = base * (0.45 + 0.55 * planetZufall(0x9e3779b9, 301, p + 1, S.b)); f[2] = base * (0.45 + 0.55 * planetZufall(0x9e3779b9, 302, p + 1, S.b));
          for (let c = 0; c < 3; c++) f[c] *= 0.7 + 0.3 * sh;
          const grenze = platte[r * W + ir] !== p || platte[Math.min(H - 1, r + 1) * W + i] !== p;
          if (grenze) { const a = art[idx]; if (a === RAND_ART.konvergent) { f[0] = 230; f[1] = 30; f[2] = 30; } else if (a === RAND_ART.divergent) { f[0] = 250; f[1] = 250; f[2] = 250; } else if (a === RAND_ART.transform) { f[0] = 250; f[1] = 220; f[2] = 0; } else { f[0] = 40; f[1] = 40; f[2] = 40; } }
          const kueste = (h > 0) !== (hoehe[r * W + ir] > 0) || (h > 0) !== (hoehe[Math.min(H - 1, r + 1) * W + i] > 0);
          if (kueste && !grenze) { f[0] = 20; f[1] = 20; f[2] = 20; }
          if (vul[idx]) { f[0] = 255; f[1] = 120; f[2] = 0; }
        } else if (schicht === 'biom') {
          if (h > 0) { biomFarbe(kT[idx], kS[idx], kN[idx], f); for (let c = 0; c < 3; c++) f[c] *= sh; }
          else {
            const tief = glatt(-0.2, -4.5, h); f[0] = 34 + (8 - 34) * tief; f[1] = 78 + (22 - 78) * tief; f[2] = 118 + (58 - 118) * tief;
            const eis = glatt(0.5 * MEEREIS.schollM, 3 * MEEREIS.schollM, kW[idx]); // die Scholle des Bestands (C83), kW trägt die Dicke
            f[0] += (232 - f[0]) * eis; f[1] += (238 - f[1]) * eis; f[2] += (244 - f[2]) * eis;
            for (let c = 0; c < 3; c++) f[c] *= 0.85 + 0.15 * sh;
          }
        } else if (schicht === 'temperatur') {
          farbeRampe(TEMP_RAMPE, kT[idx], f, 0); for (let c = 0; c < 3; c++) f[c] *= h > 0 ? 0.55 + 0.45 * sh : 0.82;
        } else if (schicht === 'niederschlag') {
          farbeRampe(NIED_RAMPE, Math.sqrt(kN[idx] > 0 ? kN[idx] : 0), f, 0); for (let c = 0; c < 3; c++) f[c] *= h > 0 ? 0.55 + 0.45 * sh : 0.7;
        } else if (schicht === 'koeppen') {
          const kc = kK[idx];
          if (kc >= 0) { f[0] = KOEPPEN_FARBE[3 * kc]; f[1] = KOEPPEN_FARBE[3 * kc + 1]; f[2] = KOEPPEN_FARBE[3 * kc + 2]; for (let c = 0; c < 3; c++) f[c] *= 0.7 + 0.3 * sh; }
          else { const eis = kW[idx] >= MEEREIS.schollM; f[0] = eis ? 225 : 22; f[1] = eis ? 232 : 34; f[2] = eis ? 240 : 64; }
        } else {
          if (h > 0 || platte[idx] < 0) { const gg = 150 * sh; f[0] = gg; f[1] = gg; f[2] = gg; }
          else { farbeRampe(ALTER, alter[idx], f, 0); for (let c = 0; c < 3; c++) f[c] *= 0.8 + 0.2 * sh; }
        }
        const o = idx * 3;
        out[o] = Math.max(0, Math.min(255, Math.floor(f[0] + 0.5))); out[o + 1] = Math.max(0, Math.min(255, Math.floor(f[1] + 0.5))); out[o + 2] = Math.max(0, Math.min(255, Math.floor(f[2] + 0.5)));
      }
    }
  }
  function karteLauf(S, W, H, schicht, geo, ziel, teil) {
    if (!(schicht in SCHICHT)) throw new Error('planetKarte: Schicht "' + schicht + '" ist nicht gebaut');
    let r0 = 0, r1 = H, Z;
    if (teil) {
      r0 = teil.zeile0 | 0; r1 = teil.zeile1 | 0;
      if (!(r0 >= 0 && r1 > r0 && r1 <= H)) throw new Error('planetKarte: Streifen ' + r0 + ' … ' + r1 + ' liegt nicht in 0 … ' + H + ' (K10)');
      Z = teil.zustand;
      if (!Z || Z.S !== S || Z.W !== W || Z.H !== H || Z.schicht !== schicht || Z.geo.art !== geo.art || Z.geo.schluessel !== geo.schluessel) Z = teil.zustand = karteZustand(S, W, H, schicht, geo);
    } else Z = karteZustand(S, W, H, schicht, geo);
    kartePunkte(Z, r0 - 1, r1 + 1);
    const out = ziel || new Uint8Array(W * H * 3);
    karteFarben(Z, r0, r1, out);
    return out;
  }
  // saison 0..1 (C83: das Meereis der Jahreszeit), ohne sie das Jahres-Bild
  function planetKarte(S, breitePx, schicht, ziel, teil, saison) {
    pruefScheibe(S);
    const W = breitePx | 0, H = W >> 1; if (W < 8) throw new Error('planetKarte: breitePx zu klein');
    const fuss = TAU * S.R / W, cl = new Float64Array(W), sl = new Float64Array(W), cp = new Float64Array(H), sp = new Float64Array(H);
    for (let i = 0; i < W; i++) { const lam = -PI + TAU * (i + 0.5) / W; cl[i] = kcos(lam); sl[i] = ksin(lam); }
    for (let r = 0; r < H; r++) { const phi = HALBPI - PI * (r + 0.5) / H; cp[r] = kcos(phi); sp[r] = ksin(phi); }
    const sa = saison >= 0 && saison <= 1 ? saison : -1;
    const geo = { art: 'global', schluessel: W + '@' + sa, fuss, umlauf: true, saison: sa,
      richtung: (r, i, o) => { o[0] = cp[r] * cl[i]; o[1] = sp[r]; o[2] = cp[r] * sl[i]; },
      dxKm: (r) => fuss * Math.max(0.05, cp[r]) };
    return karteLauf(S, W, H, schicht, geo, ziel, teil);
  }
  // R1 Fenster um mitte3 (Einheitsvektor), Kante spanneKm, px × px Pixel, Nord oben: Pixel (r, i) liegt im Abstand d = |(u, v)| in Richtung
  // (u Ost, v Nord) auf dem Großkreis — bei ungerader Pixelzahl ist der Mittel-Pixel genau mitte3 (Bytes von planetPunktR dort).
  function planetKarteAusschnitt(S, mitte3, spanneKm, px, schicht, ziel, teil) {
    pruefScheibe(S);
    const W = px | 0, H = W; if (W < 3) throw new Error('planetKarteAusschnitt: px zu klein');
    if (!(spanneKm > 0)) throw new Error('planetKarteAusschnitt: spanneKm fehlt (K10)');
    const mx = mitte3[0], my = mitte3[1], mz = mitte3[2], R = S.R, fuss = spanneKm / W;
    const cphi = Math.sqrt(mx * mx + mz * mz); if (!(cphi > 1e-9)) throw new Error('planetKarteAusschnitt: Mitte am Pol hat keinen Ost-Rahmen (K10)');
    const ex = -mz / cphi, ez = mx / cphi, nx = -my * mx / cphi, ny = cphi, nz = -my * mz / cphi;
    const geo = { art: 'fenster', schluessel: mx + '|' + my + '|' + mz + '|' + spanneKm, fuss, umlauf: false,
      richtung: (r, i, o) => {
        const u = ((i + 0.5) / W - 0.5) * spanneKm, v = (0.5 - (r + 0.5) / H) * spanneKm, d = Math.sqrt(u * u + v * v);
        if (d === 0) { o[0] = mx; o[1] = my; o[2] = mz; return; }
        const a = d / R, ca = kcos(a), sa = ksin(a) / d;
        o[0] = ca * mx + sa * (u * ex + v * nx); o[1] = ca * my + sa * (v * ny); o[2] = ca * mz + sa * (u * ez + v * nz);
      },
      dxKm: () => fuss };
    return karteLauf(S, W, H, schicht, geo, ziel, teil);
  }

  // ── bau2: Klima und Biome — Leser derselben Punkt-Abfrage ─────────────────────────────────────────────────
  // Global: Energiebilanz T(x) = T0 + T2·P2(x), x = sin φ (North 1975, zwei Moden), Eis-Albedo über der Eis-Linie (Fixpunkt vom
  // eisfreien Ast), Sternfluss nach Gough 1981, Zell-Breite nach Held & Hou 1980 aus der Drehung. Ort: Höhe (−6,5 K/km über dem Meer
  // der Zeit), Kontinentalität aus dem glatten Krustenfeld (PK.kont, ohne Suche), Feuchte durch sechs Schritte luvwärts auf
  // planetHuelle, Regenschatten e^(−Δh/1,5 km), Luv-Hub, Gürtel wandern mit der Deklination (über Land weiter: Monsun),
  // Meeresströmung als Lesart der Küstenseite je Breite. Alle Koeffizienten unten sind GESETZT (Herkunft je Zeile) — gültig nur
  // zusammen mit dem Gegenlauf (koerper.drehsinn = −1 kehrt Wind und Wirbel).
  const KLIMA = Object.freeze({
    q0: 334.4,                                   // W/m²: Q des North-Coakley-Satzes (S0 = 1 337,6 / 4; als Satz mit A, B, D übernommen)
    olrA: 203.3, olrB: 2.09, diffD: 0.50,        // W/m², W/m²K (North & Coakley 1979, Literatur); D gesetzt: 0,649 trägt mit dieser Ko-Albedo keine Eis-Kappe
    coA0: 0.697, coA2: -0.0779, coEis: 0.38,     // Ko-Albedo eisfrei a0 + a2·P2, über Eis — North 1975 (Literatur)
    tEisC: -10,                                  // Eis-Linie bei −10 °C Jahresmittel (North 1975)
    walker: 0.9,                                 // Anteil, den das Karbonat-Silikat-Thermostat vom Sternfluss-Gang ausgleicht (gesetzt)
    tropoKm: 10,                                 // Held-Hou H: Höhe der Tropopause (gesetzt), skaliert mit 1/g und T
    // DIE ERDE EICHT DIE HADLEY-KANTE (bahn-klima#2): die achsensymmetrische Zelle trägt keine Wirbel und keinen Dampf — ihre Kante
    // liegt an der Erde weiter polwärts als die beobachtete (≈ 30°, Hill et al. 2019). Das Gesetz trägt darum das VERHÄLTNIS der
    // Lindzen-Hou-Kante zu der der Erde, die Erde selbst behält ihre Kante: 0,517371… rad = 29,643° (die Kante, an der die Bänder der
    // Küsten, Gürtel und Westwinde geeicht sind; am Körper der Erde x/x = 1 genau, Lehre 11). Band der Quelle: die Winter-Kante wächst
    // mit der Neigung γ wie γ^0,14 (Guendelman & Kaspi 2019, ApJ 881: 67, GCM-Fit), die Linse gate:worker-dichte (klima.hadley) misst es.
    hadleyErdeRad: 0.51737143219558779,
    // Der Aufstieg (die ITCZ) wandert über dem Meer mit 0,3 der Deklination (gesetzt; Erde ±7°): derselbe Schub trägt die Gürtel des
    // Jahrs (planetKlimaR) und den Aufstiegs-Ort φ0 der Zelle der Sonnwende (planetKlimaGlobal).
    schubMeer: 0.3,
    lapse: 6.5,                                  // K/km (Standard-Atmosphäre)
    schritte: Object.freeze([100, 200, 300]),    // km luvwärts (gesetzt): drei im 100-km-Takt lösen die Kämme der Hülle (Gürtel σ 85 km: am
                                                 // schlechtesten Versatz 50 km ≥ 0,84 der Kamm-Höhe); sie sind zugleich die nahen Knoten der Feuchte (G2.3, B2)
    schattenKm: 1.5,                             // Regenschatten e^(−Δh/1,5 km) (Entscheid §4)
    leeKm: 800,                                  // Schranke eines Kamms wirkt mit e^(−d/800 km) hinter ihm (gesetzt)
    meerKm: 300,                                 // Nachladen über Meer e^(−Weg/300 km) (gesetzt)
    // DAS LAND ZEHRT IM FENSTER (klima-kontinent): über unbewaldetem Land fällt der Niederschlag landein exponentiell mit einer e-Länge
    // von einigen 100 km (Makarieva, Gorshkov & Li 2009) — vorher 6 000 km bei einem Fenster von 1 850 km: der Ort 1 850 km hinter
    // der Küste trug 0,76, der 2 150 km dahinter 0,35 (die Klippe am Fensterrand). 600 km: am Rand des Fensters bleiben e^(−3,1).
    landKm: 600,
    // DIE SPERRE: steigt die Luft auf ihrem Weg über die Sperrhöhe (die höchste Querung seit dem letzten Meer), regnet sie den Dampf
    // über dem Anstieg aus — Anteil e^(−Anstieg/2,5 km); über Land heilt die Sperre mit landKm, über Meer mit meerKm. Band: über die
    // Süd-Anden (Kämme ~1,5–2 km) verliert der Strom rund 50 % seines Wassers (Smith & Evans 2007, drying ratio ≈ 0,5).
    sperreKm: 2.5,
    feuchteLand0: 0.35, feuchteLand1: 0.5,       // Feuchte ohne Meer im Fenster: kalt 0,35 … warm (Zone ≥ 25 °C) 0,5 — Rückführung (gesetzt); 0,7
                                                 // hob das Tropen-Land, brach aber klima.widerspruch (Regen ≥ 1 500 mm ohne Meer luvwärts) — bleibt 0,5
    itcz: 2600, sturm: 1100, grund: 250,         // mm/a Gürtel-Amplituden (gesetzt, gegen Köppen gerichtet)
    absinken: 0.85,                              // Anteil, den das Subtropen-Hoch am Hadley-Rand vom Gürtel-Regen nimmt (gesetzt)
    trockenK: 6,                                 // K: trockenes Land heizt ohne Verdunstung und Wolken (Bowen-Verhältnis) — Sahara ~5–7 K über dem
                                                 // Zonen-Mittel (Literatur aus dem Gedächtnis, ungeprüft); warm-seitig, voll bei N/PET ≤ 0,2
    kontiMeerKm: 600,                            // Meer nahe Land: winterkalte Festlandsluft greift e^(−Abstand/600 km) aufs Meer (gesetzt)
    // DIE MEERESLUFT IM WESTWIND (klima-kontinent): die Luft, die längs des EINEN Winds vom Meer kommt, trägt dessen Winter auf das Land
    // (+14 K Winter, −2 K Sommer bei voller Meeresluft in der Mitte der Westwind-Zone); die Ostküste trägt den kalten Rand-Strom und
    // die stehende Welle, die das warme Meer windab wirft (Kaspi & Schneider 2011, Nature 471: der warme Ozean kühlt die Ostküste,
    // nicht nur wärmt er die Westküste) — −12 K Winter, −2 K Sommer. Band, Normalwerte 1991–2020 gleicher Breite (Wikipedia-Tafeln aus
    // AEMET, Roshydromet, NOAA, ECCC): A Coruña 15,1 − Wladiwostok 5,1 = 10,0 K, Newport OR 10,3 − Halifax 6,9 = 3,4 K (Mittel der zwei
    // Kontinente 6,7 K); Januar 22,9 bzw. 12,8 K, August −0,1 bzw. −4,6 K. Die Ostküste gegen die Zone T0 + T2·P2: Januar −21,0 /
    // −13,8 K, Jahr −4,0 / −1,2 K. Median der 171 Paare an ±42° (Leiter land-meer-luft#4): mit −6 K Ostküste −15,6 K Winter, −0,9 K
    // Jahr, West − Ost 4,9 K; mit −12 K −18,2 K, −2,8 K, 6,9 K — der Sommer West − Ost bleibt −1,8 K. Offen: die Südhalbkugel trägt
    // das Band nicht (Puerto Montt 10,3 − Puerto Madryn 13,6 = −3,3 K), der Kern unterscheidet die Halbkugeln nicht; der Schnitt
    // verlegt den Anker an 15 von 62 Saaten (die Suche liest das Klima), die Heimat der Standard-Welt bleibt.
    westWinterK: 14, westSommerK: -2, ostWinterK: -12, ostSommerK: -2,
    // DIE WIRBEL DER STURMBAHN (klima-kontinent): in der Westwind-Zone trägt nicht der mittlere Wind allein den Dampf — die wandernden
    // Zyklonen bringen ihn aus JEDER Richtung vom nahen Meer heran (die Küste, deren Meer im Norden oder Süden liegt, die Ostküste).
    // Band: die Wirbel tragen in den Mittelbreiten rund die Hälfte des Dampf-Flusses (Peixoto & Oort 1992, Physics of Climate, Kap. 12);
    // ihre Reichweite landein glatt bis 800 km (gesetzt). Jenseits 800 km Küstenabstand Bit für Bit ohne sie.
    wirbelAnteil: 0.5, wirbelKm: 800,
    // DER NEBEL (klima-kontinent): Δ des Anteils der regenfreien Zeit mit Nebel. See-Nebel der Küstenluft e^(−Küstenabstand/100 km)
    // (Namib-Küste > 100 Nebeltage im Jahr, landein bis ~100 km: Seely & Henschel 1998); Advektions-Nebel über kaltem Auftrieb, voll,
    // wenn der Rand-Strom die Meeresluft um ihren Taupunkt-Abstand kühlt (3 K: relative Feuchte ~80 % über dem Meer, Dai 2006); dazu der
    // Strahlungs-Nebel feuchter Luft (N/PET). Gesetzt: Küste 0,2 + Auftrieb 0,35, Strahlung 0,3.
    nebelKm: 100, nebelKueste: 0.2, nebelAuftrieb: 0.35, nebelFeucht: 0.3, nebelTaupunktK: 3,
  });
  const KOEPPEN = Object.freeze(['Af', 'Am', 'Aw', 'BWh', 'BWk', 'BSh', 'BSk', 'Csa', 'Csb', 'Csc', 'Cwa', 'Cwb', 'Cwc', 'Cfa', 'Cfb', 'Cfc',
    'Dsa', 'Dsb', 'Dsc', 'Dsd', 'Dwa', 'Dwb', 'Dwc', 'Dwd', 'Dfa', 'Dfb', 'Dfc', 'Dfd', 'ET', 'EF']);
  const WHITTAKER = Object.freeze({ eis: 0, tundra: 1, boreal: 2, gemaessigtRegen: 3, gemaessigtSaison: 4, grasland: 5, busch: 6,
    wueste: 7, savanne: 8, tropenRegen: 9, meer: 10 });

  // DIE HADLEY-ZELLE DER SONNWENDE (Karte 2 planet.kopplung.bahn-klima#2). Die Zelle antwortet auf die Heizung ihrer Jahreszeit, nie
  // auf das Jahresmittel: das Maximum der Heizung steht am Aufstiegs-Ort φ0 neben dem Äquator, die Winter-Zelle reicht über ihn
  // hinweg weit in die Winter-Halbkugel, die Sommer-Zelle bleibt schmal — die Zirkulation des Jahres ist das Mittel der Zirkulationen
  // der Jahreszeiten, nicht die Zirkulation der gemittelten Heizung (Lindzen & Hou 1988, J. Atmos. Sci. 45: 2416; Hill, Bordoni &
  // Mitchell 2019). Kleinwinkel-Form in Einheiten von φH (Held & Hou 1980): Strahlungs-Gleichgewicht E(y) = −(y − y0)², Drehimpuls
  // erhaltend M(y) = c − 5/6·(y² − y1²)²; gesucht c, Aufstieg y1, Kanten y+ (Sommer) und y− (Winter) aus M = E an beiden Kanten und
  // gleicher Fläche in jeder Zelle. Bei y0 = 0 genau Held–Hou (c = −1/6, y1 = 0, y± = ±1). Die Fläche einer Zelle steht als Mittel
  // von M − E über die Zelle (geteilte Differenzen, keine Auslöschung): so fällt die entartete Lösung y+ = y1 heraus, die jedes y0
  // erfüllt und in die der Newton bei großen Schritten sprang (y0 0,83 an einem Zufalls-Körper). DIE GABEL: die Sommer-Zelle vergeht
  // genau bei y0 = 2·√(6/5) — dort wird M an y1 Tangente an E, also y1 = y0 und c = 0, M = E am Winter-Rand gibt y− = −y0 − √(6/5),
  // gleiche Fläche das Polynom z⁵ − 10z³ − 20z² − 15z − 4 = (z + 1)⁴·(z − 4) in z = 2y0/√(6/5). Jenseits trägt EINE Zelle über den
  // Äquator (n = 3: c, y1 = y+, y−; die Kanten bleiben stetig, an der Gabel−10⁻⁹ trifft der Newton die Lösung auf 10⁻⁸). An der Erde
  // (φH 0,573 rad) läge die Gabel bei φ0 = 72°, der Aufstieg erreicht 7°: es trägt sie nur ein Körper mit schmaler Zelle und steiler
  // Achse. Newton mit Differenzen-Jacobi, Abbruch am Rest relativ zur Größe der Kanten, nur Grundrechenarten (bit-gleich auf jedem
  // Gerät); v trägt den Start und das Ergebnis.
  const HADLEY_GABEL = 2 * Math.sqrt(1.2);
  function hadleyLH(y0, v, n) {
    const mittel = (c, q, a, b) => {
      const A = a - y0, B = b - y0, a2 = a * a, b2 = b * b;
      return c - (5 / 6) * ((a2 * a2 + a2 * a * b + a2 * b2 + a * b2 * b + b2 * b2) / 5 - (2 / 3) * q * (a2 + a * b + b2) + q * q) + (A * A + A * B + B * B) / 3;
    };
    const F = (w, o) => {
      const c = w[0], y1 = w[1], yp = n === 4 ? w[2] : w[1], ym = w[n - 1], q = y1 * y1, dp = yp * yp - q, dm = ym * ym - q;
      o[0] = c - (5 / 6) * dp * dp + (yp - y0) * (yp - y0);
      o[1] = c - (5 / 6) * dm * dm + (ym - y0) * (ym - y0);
      o[2] = mittel(c, q, ym, y1);
      if (n === 4) o[3] = mittel(c, q, y1, yp);
    };
    const f = [0, 0, 0, 0], g = [0, 0, 0, 0], w = [0, 0, 0, 0], A = [[], [], [], []];
    for (let it = 0; it < 40; it++) {
      F(v, f);
      let r = 0; for (let i = 0; i < n; i++) r = Math.max(r, Math.abs(f[i]));
      const ym = v[n - 1];
      if (r <= 1e-14 * (1 + ym * ym * ym * ym)) return v;
      for (let j = 0; j < n; j++) {
        for (let k = 0; k < n; k++) w[k] = v[k];
        const h = 1e-7 * (1 + Math.abs(v[j])); w[j] += h; F(w, g);
        for (let i = 0; i < n; i++) A[i][j] = (g[i] - f[i]) / h;
      }
      for (let i = 0; i < n; i++) A[i][n] = -f[i];
      for (let p = 0; p < n; p++) {
        let m = p; for (let s = p + 1; s < n; s++) if (Math.abs(A[s][p]) > Math.abs(A[m][p])) m = s;
        const t = A[p]; A[p] = A[m]; A[m] = t;
        for (let s = 0; s < n; s++) if (s !== p) { const k = A[s][p] / A[p][p]; for (let u = p; u <= n; u++) A[s][u] -= k * A[p][u]; }
      }
      for (let i = 0; i < n; i++) v[i] += A[i][n] / A[i][i];
    }
    throw new Error('hadleyLH: die Zelle der Sonnwende konvergiert nicht (y0 ' + y0 + ', ' + (n === 4 ? 'zwei Zellen' : 'eine Zelle') + ')');
  }
  // Die Kante des Jahrs in Einheiten von φH: der Aufstieg folgt der Deklination, φ0 = schubMeer·β·sin t (derselbe Schub, der die
  // Gürtel über das Jahr trägt, planetKlimaR); das Jahresmittel der Kante einer Halbkugel ist das Mittel ihrer Kanten über das Jahr —
  // die Hälfte des Jahrs die Sommer-Kante y+, die Hälfte die Winter-Kante |y−| (Mittelpunkt-Regel über den Viertel-Bogen; der Newton
  // läuft in Schritten ≤ 0,05 entlang steigender y0, über die Gabel springt er auf ihre genaue Lösung; das Vorzeichen der Neigung
  // trägt die Breite nicht). Die Kanten der Jahreszeit selbst liest kein Gesetz: an der Erde läge die Winter-Kante der
  // achsensymmetrischen Zelle 1,29× weiter polwärts als die des Jahrs — die Wirbel halten sie (Messung im Blatt kosmos-hadley: als
  // Leser verlegte sie 2 von 3 Ankern der Probe und 99 003 von 345 000 Klima-Feldern der Erde).
  function hadleyJahr(y0max) {
    const v = [-1 / 6, 0, 1, -1], t = [0, 0, 0], n = 16, spitze = y0max < 0 ? -y0max : y0max;
    let summe = 0, y = 0, zwei = true;
    for (let i = 0; i < n; i++) {
      const ziel = spitze * ksin((i + 0.5) / n * HALBPI);
      while (y < ziel) {
        if (zwei && (y + 0.05 < ziel ? y + 0.05 : ziel) >= HADLEY_GABEL) {
          zwei = false; v[0] = 0; v[1] = HADLEY_GABEL; v[2] = HADLEY_GABEL; v[3] = -1.5 * HADLEY_GABEL; y = HADLEY_GABEL;
          if (y >= ziel) break;
        }
        const nach = y + 0.05 < ziel ? y + 0.05 : ziel;
        if (zwei) hadleyLH(nach, v, 4);
        else { t[0] = v[0]; t[1] = v[1]; t[2] = v[3]; hadleyLH(nach, t, 3); v[0] = t[0]; v[1] = t[1]; v[2] = t[1]; v[3] = t[2]; }
        y = nach;
      }
      summe += v[2] - v[3];
    }
    return summe / (2 * n);
  }
  // DIE BAHN DER HEIMAT (Karte 2 planet.kopplung.bahn-klima#3 · planet.zeit.klimageschichte#2 · #3): Schiefe ε, Exzentrizität e und die
  // Länge des Perihels ϖ (vom wandernden Frühlingspunkt) zur Zeit t nach Berger 1978 (J. Atmos. Sci. 35, 2362) — die Reihen je Glied
  // (Amplitude ″ bzw. 1 · Rate ″/a · Phase °) wie in shr_orb_mod.F90 (CESM/E3SM), Jahre relativ zu 1950 (Vergangenheit negativ). Gegen
  // Laskar et al. 2004 (INSOLN La2004, 0–1 Ma je ka, spec/bahn/la2004.json): r der Juni-Insolation 65° N 0,975 (Linse klima.milankovic).
  // Ein Körper trägt seine eigene Neigung, die Bahn der Heimat schwingt sie: ε(t) = Neigung + ε_B(t) − ε_B(0) — der Plan kennt keine
  // eigene Bahn (kein Feld e, ϖ im Körper), alle Körper teilen das Spektrum der Heimat. Vorher kannte der Planet nur Neigung und
  // Sternfluss: über 1 Ma trug das Meer der Heimat 0 Extrema (Spanne 0,087 m), −21 ka lag es 0,002 m tiefer, die Welt 0 K kälter.
  const BAHN_BERGER = Object.freeze({
    ob: Object.freeze([
      -2462.2214466, 31.609974, 251.9025, -857.3232075, 32.620504, 280.8325, -629.3231835, 24.172203, 128.3057, -414.2804924, 31.983787, 292.7252,
      -311.7632587, 44.828336, 15.3747, 308.9408604, 30.973257, 263.7951, -162.5533601, 43.668246, 308.4258, -116.1077911, 32.246691, 240.0099,
      101.1189923, 30.599444, 222.9725, -67.6856209, 42.681324, 268.7809, 24.9079067, 43.836462, 316.7998, 22.5811241, 47.439436, 319.6024,
      -21.1648355, 63.219948, 143.805, -15.6549876, 64.230478, 172.7351, 15.3936813, 1.01053, 28.93, 14.6660938, 7.437771, 123.5968,
      -11.7273029, 55.782177, 20.2082, 10.2742696, 0.373813, 40.8226, 6.4914588, 13.218362, 123.4722, 5.8539148, 62.583231, 155.6977,
      -5.4872205, 63.593761, 184.6277, -5.4290191, 76.43831, 267.2772, 5.160957, 45.815258, 55.0196, 5.0786314, 8.448301, 152.5268,
      -4.0735782, 56.792707, 49.1382, 3.7227167, 49.747842, 204.6609, 3.3971932, 12.058272, 56.5233, -2.8347004, 75.27822, 200.3284,
      -2.6550721, 65.241008, 201.6651, -2.5717867, 64.604291, 213.5577, -2.4712188, 1.647247, 17.0374, 2.462541, 7.811584, 164.4194,
      2.2464112, 12.207832, 94.5422, -2.0755511, 63.856665, 131.9124, -1.9713669, 56.15599, 61.0309, -1.8813061, 77.44884, 296.2073,
      -1.8468785, 6.801054, 135.4894, 1.8186742, 62.209418, 114.875, 1.7601888, 20.656133, 247.0691, -1.5428851, 48.344406, 256.6114,
      1.4738838, 55.14546, 32.1008, -1.4593669, 69.000539, 143.6804, 1.4192259, 11.07135, 16.8784, -1.181898, 74.291298, 160.6835,
      1.1756474, 11.047742, 27.5932, -1.1316126, 0.636717, 348.1074, 1.0896928, 12.844549, 82.6496
    ]),
    ec: Object.freeze([
      0.01860798, 4.207205, 28.620089, 0.01627522, 7.346091, 193.788772, -0.0130066, 17.857263, 308.307024, 0.00988829, 17.220546, 320.199637,
      -0.003367, 16.846733, 279.376984, 0.00333077, 5.199079, 87.195, -0.002354, 18.231076, 349.129677, 0.00140015, 26.216758, 128.443387,
      0.001007, 6.359169, 154.14388, 0.000857, 16.210016, 291.269597, 0.0006499, 3.065181, 114.860583, 0.000599, 16.583829, 332.092251,
      0.000378, 18.49398, 296.414411, -0.000337, 6.190953, 145.76991, 0.000276, 18.867793, 337.237063, 0.000182, 17.425567, 152.092288,
      -0.000174, 6.186001, 126.839891, -0.000124, 18.417441, 210.667199, 0.0000125, 0.667863, 72.108838
    ]),
    mv: Object.freeze([
      7391.022589, 31.609974, 251.9025, 2555.1526947, 32.620504, 280.8325, 2022.7629188, 24.172203, 128.3057, -1973.6517951, 0.636717, 348.1074,
      1240.2321818, 31.983787, 292.7252, 953.8679112, 3.138886, 165.1686, -931.7537108, 30.973257, 263.7951, 872.3795383, 44.828336, 15.3747,
      606.3544732, 0.991874, 58.5749, -496.0274038, 0.373813, 40.8226, 456.9608039, 43.668246, 308.4258, 346.946232, 32.246691, 240.0099,
      -305.8412902, 30.599444, 222.9725, 249.6173246, 2.147012, 106.5937, -199.10272, 10.511172, 114.5182, 191.0560889, 42.681324, 268.7809,
      -175.2936572, 13.650058, 279.6869, 165.9068833, 0.986922, 39.6448, 161.1285917, 9.874455, 126.4108, 139.7878093, 13.013341, 291.5795,
      -133.5228399, 0.262904, 307.2848, 117.0673811, 0.004952, 18.93, 104.6907281, 1.142024, 273.7596, 95.3227476, 63.219948, 143.805,
      86.7824524, 0.205021, 191.8927, 86.0857729, 2.151964, 125.5237, 70.5893698, 64.230478, 172.7351, -69.9719343, 43.836462, 316.7998,
      -62.5817473, 47.439436, 319.6024, 61.5450059, 1.384343, 69.7526, -57.9364011, 7.437771, 123.5968, 57.1899832, 18.829299, 217.6432,
      -57.0236109, 9.500642, 85.5882, -54.2119253, 0.431696, 156.2147, 53.2834147, 1.16009, 66.9489, 52.1223575, 55.782177, 20.2082,
      -49.0059908, 12.639528, 250.7568, -48.3118757, 1.155138, 48.0188, -45.4191685, 0.168216, 8.3739, -42.235792, 1.647247, 17.0374,
      -34.7971099, 10.884985, 155.3409, 34.4623613, 5.610937, 94.1709, -33.8356643, 12.658184, 221.112, 33.6689362, 1.01053, 28.93,
      -31.2521586, 1.983748, 117.1498, -30.8798701, 14.023871, 320.5095, 28.4640769, 0.560178, 262.3602, -27.1960802, 1.273434, 336.2148,
      27.0860736, 12.021467, 233.0046, -26.3437456, 62.583231, 155.6977, 24.725374, 63.593761, 184.6277, 24.6732126, 76.43831, 267.2772,
      24.4272733, 4.28091, 78.9281, 24.0127327, 13.218362, 123.4722, 21.7150294, 17.818769, 188.7132, -21.5375347, 8.359495, 180.1364,
      18.1148363, 56.792707, 49.1382, -16.9603104, 8.448301, 152.5268, -16.1765215, 1.978796, 98.2198, 15.5567653, 8.863925, 97.4808,
      15.4846529, 0.186365, 221.5376, 15.2150632, 8.996212, 168.2438, 14.5047426, 6.771027, 161.1199, -14.3873316, 45.815258, 55.0196,
      13.1351419, 12.002811, 262.6495, 12.8776311, 75.27822, 200.3284, 11.9867234, 65.241008, 201.6651, 11.9385578, 18.870667, 294.6547,
      11.7030822, 22.009553, 99.8233, 11.6018181, 64.604291, 213.5577, -11.2617293, 11.498094, 154.1631, -10.4664199, 0.578834, 232.7153,
      10.433397, 9.237738, 138.3034, -10.2377466, 49.747842, 204.6609, 10.1934446, 2.147012, 106.5938, -10.1280191, 1.196895, 250.4676,
      10.0289441, 2.133898, 332.3345, -10.0034259, 0.173168, 27.3039
    ]),
  });
  const BOGEN_SEK = 1 / 3600, GRAD = PI / 180;
  function gradRest(a) { return a - 360 * Math.floor(a / 360); }   // der Winkel in Grad auf [0, 360) vor dem Bogenmaß: genau auch über Ga
  const BAHN_ELEMENTE = new Map();                                    // t (ka) → [ε, e, ϖ] (rad): reine Funktion, gedeckelter Speicher
  function bahnElemente(tKa) {
    let b = BAHN_ELEMENTE.get(tKa); if (b) return b;
    const y = tKa * 1000, O = BAHN_BERGER.ob, E = BAHN_BERGER.ec, V = BAHN_BERGER.mv;
    let ob = 0, c = 0, s = 0, mv = 0;
    for (let i = 0; i < O.length; i += 3) ob += O[i] * kcos(gradRest(O[i + 1] * BOGEN_SEK * y + O[i + 2]) * GRAD);
    for (let i = 0; i < E.length; i += 3) { const a = gradRest(E[i + 1] * BOGEN_SEK * y + E[i + 2]) * GRAD; c += E[i] * kcos(a); s += E[i] * ksin(a); }
    for (let i = 0; i < V.length; i += 3) mv += V[i] * ksin(gradRest(V[i + 1] * BOGEN_SEK * y + V[i + 2]) * GRAD);
    const w = gradRest(katan2(s, c) / GRAD + 50.439273 * BOGEN_SEK * y + 3.392506 + mv * BOGEN_SEK);
    b = Object.freeze([(23.320556 + ob * BOGEN_SEK) * GRAD, Math.sqrt(c * c + s * s), w * GRAD]);
    if (BAHN_ELEMENTE.size >= 250000) BAHN_ELEMENTE.clear();
    BAHN_ELEMENTE.set(tKa, b); return b;
  }
  let BAHN_HEUTE = null;
  function bahnHeute() { return BAHN_HEUTE || (BAHN_HEUTE = bahnElemente(0)); }
  // die Tages-Einstrahlung als Anteil von S0 an der Breite φ zur wahren Länge λ der Sonne (Berger 1978): (a/r)²/π·(h0·sin φ·sin δ +
  // cos φ·cos δ·sin h0), sin δ = sin ε·sin λ, cos h0 = −tan φ·tan δ (Polartag h0 = π, Polarnacht 0), a/r = (1 − e·cos(λ − ϖ))/(1 − e²)
  function tagesEinstrahlung(phi, lam, eps, e, w) {
    const sp = ksin(phi), cp = kcos(phi), sd = ksin(eps) * ksin(lam), cd = Math.sqrt(1 - sd * sd);
    let ch = cp * cd > 0 ? -(sp * sd) / (cp * cd) : (sp * sd > 0 ? -1 : 1);
    if (ch < -1) ch = -1; if (ch > 1) ch = 1;
    const h = kacos(ch), ar = (1 - e * kcos(lam - w)) / (1 - e * e);
    return ar * ar / PI * (h * sp * sd + cp * cd * Math.sqrt(1 - ch * ch));
  }
  // ── DER PLANET IST DIE QUELLE DES ORTS (E5, Systemkarte §7) ──────────────────────────────────────────────────────────────
  // DER LAUF DER SONNE ÜBER DAS JAHR (Karte 2 planet.kosmos.himmelsmechanik#2; Meeus, Astronomical Algorithms, 2. Aufl., Kap. 25 und
  // 28; umgezogen aus welt-licht.js, das ihn seither hier liest): die Heimat läuft auf ihrer Ellipse (Kepler), nicht auf dem Kreis — die
  // wahre Länge λ = ν + ϖ☉ eilt der mittleren L bis ±1,9° voraus oder nach (Mittelpunktsgleichung C = 1,9146°·sin M + …), die
  // Zeitgleichung E = L − α (Meeus 28.1) stellt die wahre Sonne gegen die Uhr (−14,2 min im Februar, +16,4 min im November). Die Bahn
  // der Heimat ist die der Erde zur Epoche J2000 (Meeus Kap. 25: e = 0,016708634, ϖ☉ = L0 − M = 280,46646° − 357,52911° =
  // 282,93735°). `s0` die Bestrahlung oben bei 1 AE (Kopp & Lean 2011, GRL 38 L01706: 1 360,8 ± 0,5 W/m² im Minimum 2008, SORCE/TIM —
  // Band 1 360,3 … 1 361,3; 1 361 trägt es), ein Körper trägt seinen Stern als `sternFluss` × s0. Die Saison-Phase p ist der Anteil des
  // Jahrs seit der wahren Gleiche des Frühlings des Orts (p = 0: λ = 0; auf der Südhalbkugel λ = π, ihr Frühling): L(p) = L₀ + 2πp,
  // L₀ die mittlere Länge zur Gleiche. → { laenge λ, mittel L, dekl δ, zeit E } (rad). In planetMathe (K9): gegen den Lauf auf
  // Math.* (welt-licht bis E5) weicht er über das Jahr ≤ 1e-15 rad ab. Bis E5 rechneten zwei Leser die Deklination auf dem Kreis
  // (gelaende-core Plankton und Streuschicht: δ = asin(sin ε·sin 2πp), bis 1,48° neben Meeus, ohne Zeitgleichung).
  const SONNE_LAUF = Object.freeze({ e: 0.016708634, perigaeum: (282.93735 * PI) / 180, s0: 1361 });
  function kasin(s) { return katan2(s, Math.sqrt((1 - s) * (1 + s))); }
  function ringPi(d) { return d - TAU * Math.floor(d / TAU + 0.5); }
  function sonnenKepler(L) {
    const e = SONNE_LAUF.e, M = L - SONNE_LAUF.perigaeum;
    let E = M;
    for (let k = 0; k < 6; k++) E -= (E - e * ksin(E) - M) / (1 - e * kcos(E));
    return SONNE_LAUF.perigaeum + 2 * katan2(Math.sqrt(1 + e) * ksin(E / 2), Math.sqrt(1 - e) * kcos(E / 2));
  }
  function sonnenLauf(phase, neigung, sued) {
    if (!(Number.isFinite(phase) && Number.isFinite(neigung)))
      throw new Error('sonnenLauf: die Phase des Jahrs und die Schiefe aus Zahlen, nie ' + JSON.stringify({ phase, neigung }));
    const ziel = sued ? PI : 0;
    let L0 = ziel;   // die mittlere Länge zur Gleiche (dλ/dL = 1 ± 2e — vier Schritte stehen unter 10⁻¹²)
    for (let k = 0; k < 4; k++) L0 -= ringPi(sonnenKepler(L0) - ziel);
    const L = L0 + TAU * phase, lam = sonnenKepler(L), sl = ksin(lam);
    return { laenge: lam, mittel: L, dekl: kasin(ksin(neigung) * sl), zeit: ringPi(L - katan2(kcos(neigung) * sl, kcos(lam))) };
  }
  // DIE SCHWERE DES ORTS — das Band (Moritz 1980, GRS80, die Normalschwere nach Somigliana: γ(φ) = 9,7803267715 ·
  // (1 + 0,001931851353 sin²φ)/√(1 − 0,0066943800229 sin²φ) m/s²): Äquator 9,7803 · 45,5° 9,80665 (die Norm g_n, CGPM 1901) · der Anker
  // der Heimat (50,51° S) 9,8112 · Pol 9,8322. Die Heimat trägt `PLANET_ERDE.g` = 9,81 (−0,0012 m/s² am Anker); bis E5 hielten acht
  // Stellen ihre eigene Zahl (9,80665 im Plankton ohne Ort: −0,0045 am Anker; 9,8 im Fahr-Gesetz).
  // DER EINE RUF DES ORTS: was ein Ort vom Planeten liest — die Schwere g (m/s²), der Stern oben s0 (W/m², × `sternFluss`), Schiefe,
  // Tag und Jahr des Körpers und der Lauf der Sonne zur Phase (`sonnenLauf`, δ in der Halbkugel des Orts), dazu die Tages-Einstrahlung
  // oben `tagQ` (W/m², Berger 1978 `tagesEinstrahlung` auf der Ellipse der Heimat). `koerper` ein Körper des Plans (`planetPlan(…).koerper`)
  // oder `PLANET_ERDE`; fehlt ein Feld, bricht der Ruf beim Namen. Leser: welt-licht `sonnenBahn` (Licht, Schatten, Himmel über
  // `sonnenLauf`), gelaende-core Plankton und Streuschicht, der Wirt (`WELT_GESETZ_ERDE.schwere`).
  function ortQuelle(breite, phase, koerper) {
    const k = koerper;
    if (!k || ![breite, phase, k.neigungRad, k.g, k.sternFluss, k.tagStunden, k.jahrTage].every(Number.isFinite) || !(k.g >= 0))
      throw new Error('ortQuelle: Breite, Phase und ein Körper { g ≥ 0, neigungRad, sternFluss, tagStunden, jahrTage } aus Zahlen, nie ' +
        JSON.stringify({ breite, phase, koerper: k }));
    const lauf = sonnenLauf(phase, k.neigungRad, breite < 0), s0 = SONNE_LAUF.s0 * k.sternFluss;
    return {
      g: k.g, s0, neigung: k.neigungRad, tagStunden: k.tagStunden, jahrTage: k.jahrTage, lauf,
      tagQ: s0 * tagesEinstrahlung(breite, lauf.laenge, k.neigungRad, SONNE_LAUF.e, SONNE_LAUF.perigaeum - PI),
    };
  }
  // DAS EIS DER BAHN (Imbrie & Imbrie 1980, Science 207, 943): dV/dt = (1 ∓ b)·(x − V)/Tm — das Eis wächst langsam (1 − b), es schmilzt
  // schnell (1 + b), b 0,6, Tm 17 ka (die Werte der Quelle, nie gestimmt); x = −(Q − Q̄)/σ die Juni-Insolation 65° N des Körpers
  // (λ = 90°), normiert über die letzte Ma je ka. Der Zustand zur Zeit t: 400 ka Anlauf aus V = 0 im festen Gitter ganzer ka, der
  // letzte Schritt bis t (das Gedächtnis des Anfangs e^(−400·0,4/17) < 10⁻⁴) — die Antwort hängt nie an der Reihenfolge der Fragen.
  // Das Meer: das Eis über dem von heute ist Meer unter dem von heute, geeicht am Hochglazial — der tiefste Stand der letzten 30 ka
  // liegt bei −130 m (Lambeck et al. 2014: −134 m; Clark et al. 2009: −120 … −130 m); weniger Eis als heute hebt das Meer höchstens um
  // das Eis, das blieb (tanh-Sättigung): Grönland 7,42 m (Morlighem et al. 2017) + West-Antarktis 3,3 m (Bamber et al. 2009). Die Wärme:
  // das Hochglazial trägt die Ausstrahlung des Energie-Bilanz-Modells um κ·g (g = Meer/−130 m: CO₂ und Eis-Albedo der Eisschilde, mit
  // dem Eis gekoppelt), κ geeicht auf −6,1 K im Mittel des Körpers der Erde (Tierney et al. 2020); die Eis-Albedo des Modells verstärkt
  // sie polwärts. Die tiefe Zeit: das Eis schwingt mit der Kappe, die das Modell ohne Glazial trägt — (1 − x_s(t))/(1 − x_s Erde heute):
  // ohne Kappe kein Glazial.
  const EIS_BAHN = Object.freeze({ b: 0.6, tmKa: 17, anlaufKa: 400, breite: 65 * GRAD, normKa: 1000, meerLgmM: -130, fensterKa: 30,
    restEisM: 7.42 + 3.3, mJeEinheit: 239.07, glazialWm2: 6.115 });   // die zwei Eichungen: das Hochglazial −18 ka des Körpers der Erde
  // trägt y − y0 = 0,5438 (× 239,07 = 130 m), κ 6,115 W/m² kühlt sein Mittel um 6,10 K (die Eis-Linie 74,4° → 57,8°); S0 die des Sterns der Heimat (`SONNE_LAUF.s0`)
  const KOERPER_BAHN = new Map();                                     // Neigung|Sternfluss → { q: Map(ka → Q/S0), mq, sq, sn, y0 }
  function juniQ(kb, tKa) {
    let q = kb.q.get(tKa); if (q !== undefined) return q;
    const b = bahnElemente(tKa);
    q = tagesEinstrahlung(EIS_BAHN.breite, HALBPI, kb.neigung + (b[0] - bahnHeute()[0]), b[1], b[2]);
    if (kb.q.size >= 250000) kb.q.clear();
    kb.q.set(tKa, q); return q;
  }
  function eisZustand(kb, tKa) {
    const ganz = Math.floor(tKa), cWachs = (1 - EIS_BAHN.b) / EIS_BAHN.tmKa, cSchmelz = (1 + EIS_BAHN.b) / EIS_BAHN.tmKa;
    let y = 0;
    for (let tau = Math.ceil(tKa) - EIS_BAHN.anlaufKa; tau <= ganz; tau++) { const x = -(juniQ(kb, tau) - kb.mq) / kb.sn; y += (x > y ? cWachs : cSchmelz) * (x - y); }
    if (tKa > ganz) { const x = -(juniQ(kb, tKa) - kb.mq) / kb.sn; y += (x > y ? cWachs : cSchmelz) * (x - y) * (tKa - ganz); }
    return y;
  }
  // Der Antrieb eines Körpers in W/m² gegen die Streuung der ERDE (sn = σ_Erde / Sternfluss): das Eis antwortet auf die Abweichung der
  // Einstrahlung, wie Imbrie & Imbrie sie an der Erde geeicht haben — eine schwächere Bahn (Neigung 0: σ 10,3 W/m², die Erde 23,9) treibt
  // schwächer. Vorher normierte jeder Körper auf seine eigene Streuung, jede Bahn trieb wie die der Erde: Neigung 0 trug −601 m, −63 K.
  function bahnKoerper(neigung, fluss) {
    const key = neigung + '|' + fluss;
    let kb = KOERPER_BAHN.get(key); if (kb) return kb;
    kb = { neigung, q: new Map(), mq: 0, sq: 1, sn: 1, y0: 0 };
    let s = 0, s2 = 0; const n = EIS_BAHN.normKa + 1;
    for (let i = 0; i < n; i++) s += juniQ(kb, -i);
    kb.mq = s / n; for (let i = 0; i < n; i++) { const d = juniQ(kb, -i) - kb.mq; s2 += d * d; }
    kb.sq = Math.sqrt(s2 / n);
    kb.sn = (neigung === PLANET_ERDE.neigungRad ? kb.sq : bahnKoerper(PLANET_ERDE.neigungRad, 1).sq) / fluss;
    kb.y0 = eisZustand(kb, 0);
    KOERPER_BAHN.set(key, kb); return kb;
  }
  // das Meer des Eises (m, Erde; + höher): mehr Eis senkt es linear, weniger hebt es bis zum Rest-Eis (tanh, stetig in 0)
  function eisMeerM(a) {
    if (a >= 0) return -a;
    const u = -2 * a / EIS_BAHN.restEisM, v = kexp(-u);
    return EIS_BAHN.restEisM * (1 - v) / (1 + v);
  }
  // DAS STRAHLUNGS-KLIMA (EBM, zwei Moden P0 + P2 mit Eis-Albedo, North 1975): T0, T2 und die Eis-Linie aus der Jahres-Einstrahlung
  // s(x) = 1 + s2·P2(x) — dazu die Krümmung ΔH der HADLEY-Heizung aus der Einstrahlung der Tagundnacht (s2 = −0,625: die Sonne über
  // dem Äquator, bei jeder Neigung dieselbe; Lindzen & Hou verschieben nur ihr Maximum φ0) auf derselben Albedo. Vorher las die Zelle
  // die Krümmung des Jahresmittels: bei 54° Neigung verschwindet sie (P2(cos β) = 0), die Breite fiel auf 0, die Zellen-Zahl lief
  // über 12 (60°) bis 18 (70°) — die Quelle sagt das Gegenteil (Guendelman & Kaspi 2019).
  // Die Bahn der Zeit (oben): die Neigung schwingt um dEps, das Jahresmittel der Einstrahlung folgt der Exzentrizität ((1 − e²)^−½,
  // flussE gegen heute), das Hochglazial hebt die Ausstrahlung um dA — heute dEps 0, flussE 1, dA 0: dieselben Bytes wie zuvor.
  // DER STERN ÜBER SEIN ALTER (karte2 planet.kosmos.sterne#1) — die EINE Quelle für Klima und Licht: der Stern des Körpers `kp`
  // (heute `kp.alterMa` alt) zur Zeit `zeitMa` gegen heute. L nach Gough 1981 (Solar Physics 74, 21: L(t)/L_jetzt = 1/(1 + 0,4·(1 −
  // t/t_jetzt))), R aus L ∝ R^2,5 (Bahcall, Pinsonneault & Basu 2001, ApJ 555, 990, Gl. 1: ±4 % von der ZAMS bis 8 Gyr), T_eff aus
  // L = R²·T⁴ (T ∝ L^0,05). Gegen die Tafeln des Standard-Modells (BP2001 Tab. 1–3, 0–8 Gyr; Schröder & Smith 2008, MNRAS 386, 155,
  // Tab. 1: 10,0 Gyr L 1,84 · R 1,37 · 5 751 K): L −0,4 … +4,8 % (ZAMS +5,5 %, 10 Gyr +3,6 %), R ±1,1 % bis 8 Gyr (10 Gyr −5,5 %),
  // T_eff ≤ 1,8 % bis 8 Gyr (10 Gyr +3,7 %) — die Linse STERN-EPOCHE (diag-planet) hält das Band. Gültig von der ZAMS (Alter 0) bis zum
  // Ende der Hauptreihe (10 Gyr); `nenner` steht für das Klima, das den Fluss als Quotient liest (dieselben Bytes wie vor dem Schnitt).
  function sternEpoche(kp, zeitMa) {
    const nenner = 1 - 0.4 * zeitMa / kp.alterMa;
    if (!(nenner > 0)) throw new Error('sternEpoche: ' + zeitMa + ' Ma liegt hinter dem Gesetz des Sterns (Alter ' + kp.alterMa + ' Ma)');
    const L = 1 / nenner;
    const lnL = kln(L);
    return { nenner, L, R: kexp(0.4 * lnL), T: kexp(0.05 * lnL), alterMa: kp.alterMa + zeitMa };
  }
  function klimaStrahlung(kp, zeitMa, dEps, flussE, dA) {
    const fluss = kp.sternFluss / sternEpoche(kp, zeitMa).nenner;        // der Stern zur Zeit (`sternEpoche`, Gough 1981)
    const Qs = KLIMA.q0 * fluss, Q = Qs * flussE;                        // der Thermostat gleicht den Stern, nie die Bahn (100 ka)
    const cb = kcos(kp.neigungRad + dEps), s2 = -0.625 * (3 * cb * cb - 1) * 0.5;   // Jahres-Einstrahlung s(x) = 1 + s2·P2(x)
    // Walker-Thermostat (Karbonat-Silikat-Kreislauf, Walker et al. 1981): über Ma gleicht das CO₂ den Sternfluss zum Anteil γ aus —
    // die Ausstrahlung sinkt um γ·(Q_heute − Q)·ā. Bei t = 0 ist der Term 0 (bau2-Bytes unverändert). γ gesetzt.
    const N = 256, A = KLIMA.olrA - KLIMA.walker * (KLIMA.q0 * kp.sternFluss - Qs) * KLIMA.coA0 + dA, B = KLIMA.olrB, D = KLIMA.diffD;
    let xs = 1, T0 = 0, T2 = 0;
    for (let it = 0; it < 80; it++) {
      let m0 = 0, m2 = 0;
      for (let i = 0; i < N; i++) {
        const x = (i + 0.5) / N, p2 = 1.5 * x * x - 0.5, s = 1 + s2 * p2;
        const a = x > xs ? KLIMA.coEis : KLIMA.coA0 + KLIMA.coA2 * p2;
        m0 += a * s; m2 += a * s * p2;
      }
      m0 /= N; m2 = 5 * m2 / N;
      T0 = (Q * m0 - A) / B; T2 = Q * m2 / (B + 6 * D);
      const p2s = T2 < 0 ? (KLIMA.tEisC - T0) / T2 : 2;
      const xn = p2s >= 1 ? 1 : (p2s <= -0.5 ? 0 : Math.sqrt((2 * p2s + 1) / 3));
      xs += 0.5 * (xn - xs);
    }
    const s2h = -0.625;   // die Heizung der Zelle: die Einstrahlung der Tagundnacht auf der Albedo des Jahrs (nie die Krümmung des Jahresmittels)
    let m2h = 0;
    for (let i = 0; i < N; i++) { const x = (i + 0.5) / N, p2 = 1.5 * x * x - 0.5; m2h += (x > xs ? KLIMA.coEis : KLIMA.coA0 + KLIMA.coA2 * p2) * (1 + s2h * p2) * p2; }
    const T0K = T0 + 273.15, dH = Math.max(0.01, -1.5 * (Q * (5 * m2h / N) / B) / T0K);   // Held-Hou Δ_H: Gefälle des Strahlungs-Gleichgewichts
    return { fluss, T0, T2, xs, T0K, dH };
  }
  // DIE KANTE DER ZELLE (rad): φH nach Held & Hou an der Krümmung ΔH, das Jahresmittel der Kanten der Sonnwende nach Lindzen & Hou (oben)
  function hadleyMass(kp, R, K, neigung) {
    const om = TAU / (kp.tagStunden * 3600), a = R * 1000, H = KLIMA.tropoKm * 1000 * (PLANET_ERDE.g / kp.g) * (K.T0K / 288);
    let phiH = Math.sqrt(5 / 3 * kp.g * H * K.dH / (om * om * a * a));
    if (phiH > HALBPI) phiH = HALBPI; if (phiH < 0.05) phiH = 0.05;
    return phiH * hadleyJahr(KLIMA.schubMeer * neigung / phiH);
  }
  let HADLEY_ERDE = null;   // die Kante des Körpers der Erde heute (einmal je Kern): der Nenner der Eichung (KLIMA.hadleyErdeRad)
  let T2_ERDE = null;       // das Gefälle des Körpers der Erde heute (einmal je Kern): der Nenner der Wirbel (planetKlimaR, bahn-klima#2)
  let KAPPE_ERDE = null;    // die Eis-Kappe des Körpers der Erde heute ohne Glazial (1 − x_s): der Nenner der tiefen Zeit (EIS_BAHN)
  // DIE TREIBHAUS-DRIFT IN JAHREN (Karte 2 planet.zeit.klimageschichte#1): die Gegenwart der Saat (t = 0) ist der Beginn des Feuers —
  // nach ihr wächst das CO₂ exponentiell bis zum Vierfachen; der Pfad ist der der Sprosse, „+100 a bei +2 °C“: bei TCR 1,8 K je
  // Verdopplung trägt das 2^(2/1,8) = × 2,16 in 100 a, 0,77 % je Jahr — zwischen SSP2-4.5 (0,47 %/a) und SSP3-7.0 (0,93 %/a, 2020–2100,
  // Meinshausen et al. 2020; der Versuch 1pctCO2 der CMIP6, Eyring et al. 2016, 1 %/a), danach fällt der Überschuss: 70 % mit dem Ozean in ~2 ka, der Rest mit der Verwitterung in ~100 ka (Archer
  // et al. 2009: 20–35 % bleiben nach 2–20 ka). Die Erwärmung folgt dem Logarithmus (je Verdopplung): auf der Rampe die transiente
  // Antwort TCR 1,8 K, danach strebt sie mit der Zeitkonstante des tiefen Ozeans (~300 a, Held et al. 2010) zur Gleichgewichts-Antwort
  // ECS 3,0 K (IPCC AR6, Forster et al. 2021: TCR 1,8 [1,4–2,2], ECS 3 [2,5–4]). Das Meer steigt semi-empirisch mit 3,4 mm/a je K über
  // dem Ausgang (Rahmstorf 2007), höchstens bis zur Verpflichtung 2,3 m je K (Levermann et al. 2013). Vor der Gegenwart 0 — die
  // Geschichte bleibt Bit für Bit. → { dT (K), meerM (Erd-m), co2 (× Ausgang) }; die Wärme reist als Strahlungs-Antrieb −B·dT in die
  // Bilanz (klimaStrahlung), das Eis der Pole verstärkt sie dort.
  const TREIBHAUS = Object.freeze({ zielK: 2, zielA: 100, faktorMax: 4, tcrK: 1.8, ecsK: 3.0, tiefA: 300, ozeanA: 2000, ozeanAnteil: 0.7, gesteinA: 1e5,
    meerMmJeAK: 3.4, meerMJeK: 2.3, sperreCo2: 300 / 280 });
  const TH_LEER = Object.freeze({ dT: 0, meerM: 0, co2: 1 });
  function treibhausDrift(jahre) {
    if (!(jahre > 0)) return TH_LEER;
    const T = TREIBHAUS, LN2 = kln(2), lnRate = LN2 * T.zielK / (T.tcrK * T.zielA), rampe = kln(T.faktorMax) / lnRate;
    const dTbei = (t) => {
      if (t <= rampe) return T.tcrK * t * lnRate / LN2;
      const d = t - rampe, c = 1 + (T.faktorMax - 1) * (T.ozeanAnteil * kexp(-d / T.ozeanA) + (1 - T.ozeanAnteil) * kexp(-d / T.gesteinA));
      return (kln(c) / LN2) * (T.ecsK - (T.ecsK - T.tcrK) * kexp(-d / T.tiefA));
    };
    // das Integral der Wärme über die Jahre (Simpson, 64 Schritte; jenseits von 10 ka trägt die Decke 2,3 m/K)
    const n = 64, h = jahre / n; let s = dTbei(0) + dTbei(jahre);
    for (let i = 1; i < n; i++) s += (i & 1 ? 4 : 2) * dTbei(i * h);
    const dT = dTbei(jahre), int = (s * h) / 3, steig = (T.meerMmJeAK / 1000) * int, deckel = T.meerMJeK * dT;
    const d = jahre - rampe;
    const co2 = jahre <= rampe ? kexp(jahre * lnRate) : 1 + (T.faktorMax - 1) * (T.ozeanAnteil * kexp(-d / T.ozeanA) + (1 - T.ozeanAnteil) * kexp(-d / T.gesteinA));
    return { dT, meerM: steig < deckel ? steig : deckel, co2 };
  }
  function planetKlimaGlobal(plan, zeitMa) {
    if (!plan || !plan.koerper) throw new Error('planetKlimaGlobal: plan fehlt (K10)');
    abschnittIndex(plan, zeitMa);
    const M = memoVon(plan); if (!M.klimaG) M.klimaG = new Map();
    if (M.klimaG.has(zeitMa)) return M.klimaG.get(zeitMa);
    // DIE BAHN UND IHR EIS zur Zeit (oben): t auf das Jahr gerundet (zeitMa·10⁶ a ist selten eine ganze Zahl von ka im Binärformat)
    const kp = plan.koerper, tKa = Math.round(zeitMa * 1e9) / 1e6, b = bahnElemente(tKa), b0 = bahnHeute(), kb = bahnKoerper(kp.neigungRad, kp.sternFluss);
    const dEps = b[0] - b0[0], flussE = Math.sqrt((1 - b0[1] * b0[1]) / (1 - b[1] * b[1])), dPraez = b[1] * ksin(b[2]) - b0[1] * ksin(b0[2]);
    // die Kappe der Zeit ohne Bahn und ohne Glazial (Stern, Thermostat, Neigung des Körpers): die Kapazität des Eises, nie sein Takt —
    // höchstens die der Erde heute: die Eichung (−130 m, −6,1 K) reicht bis zu ihr, darüber trägt keine Quelle das Maß (Neigung 0 mit
    // der Kappe bis 59,7°: × 4,6 vorher, das Glazial lief mit der Eis-Albedo davon)
    const kappe = KAPPE_ERDE || (KAPPE_ERDE = 1 - klimaStrahlung(PLANET_ERDE, 0, 0, 1, 0).xs), K0 = klimaStrahlung(kp, zeitMa, 0, 1, 0), fk = (1 - K0.xs) / kappe;
    // die Treibhaus-Drift nach der Gegenwart (treibhausDrift): solange ihr CO₂ über 300/280 ppm steht, wächst kein Eis über das von
    // heute (Ganopolski, Winkelmann & Schellnhuber 2016: die Vereisung beginnt nur unter der Schwelle aus Einstrahlung und CO₂ — schon
    // 500 Gt C schieben die nächste um 50–100 ka)
    const TH = treibhausDrift(zeitMa * 1e6), eisRoh = (fk < 1 ? fk : 1) * eisMeerM(EIS_BAHN.mJeEinheit * (eisZustand(kb, tKa) - kb.y0));
    const meerGlazialM = TH.co2 > TREIBHAUS.sperreCo2 && eisRoh < 0 ? 0 : eisRoh;
    const glazial = meerGlazialM / EIS_BAHN.meerLgmM, dA0 = EIS_BAHN.glazialWm2 * glazial;
    // ihr Antrieb in derselben Bilanz wie das Eis der Bahn: TCR und ECS sind Antworten des GANZEN Klimas (mit dem Eis der Pole) — der
    // Antrieb wird einmal an der Antwort der Bilanz geeicht, sodass das Mittel des Planeten um genau dT steigt (das Eis verteilt sie)
    let dA = dA0;
    if (TH.dT !== 0) {
      const Ka = klimaStrahlung(kp, zeitMa, dEps, flussE, dA0), Kb = klimaStrahlung(kp, zeitMa, dEps, flussE, dA0 - KLIMA.olrB * TH.dT);
      dA = dA0 - KLIMA.olrB * TH.dT * TH.dT / (Kb.T0 - Ka.T0);
    }
    const K = dEps !== 0 || flussE !== 1 || dA !== 0 ? klimaStrahlung(kp, zeitMa, dEps, flussE, dA) : K0, neigung = kp.neigungRad + dEps, h = hadleyMass(kp, plan.R, K, neigung);
    const E = HADLEY_ERDE || (HADLEY_ERDE = hadleyMass(PLANET_ERDE, PLANET_ERDE.radiusKm, klimaStrahlung(PLANET_ERDE, 0, 0, 1, 0), PLANET_ERDE.neigungRad));
    // das Verhältnis zur Kante der Erde (am Körper der Erde x/x = 1 genau: die Heimat steht Bit für Bit)
    let zellBreite = KLIMA.hadleyErdeRad * (h / E);
    if (zellBreite > HALBPI) zellBreite = HALBPI; if (zellBreite < 0.05) zellBreite = 0.05;
    const zellen = Math.max(1, Math.floor(HALBPI / zellBreite + 0.5));
    const G = Object.freeze({
      sternFluss: K.fluss, tMittelC: K.T0, tAequatorC: K.T0 - 0.5 * K.T2, tPolC: K.T0 + K.T2, T0: K.T0, T2: K.T2,
      eisBreite: K.xs >= 1 ? HALBPI : katan2(K.xs, Math.sqrt(1 - K.xs * K.xs)), eisX: K.xs,
      zellBreite, zellen, deltaH: K.dH,
      neigung, exzentrizitaet: b[1], perihel: b[2], dPraez, insolation65N: SONNE_LAUF.s0 * kp.sternFluss * juniQ(kb, tKa), meerGlazialM, glazial,
      treibhausK: TH.dT, meerTreibhausM: TH.meerM, co2Faktor: TH.co2,
    });
    M.klimaG.set(zeitMa, G); return G;
  }

  // Niederschlag der Gürtel (mm/a, über dem Meer) an der effektiven Breite φ' (rad) — die Gürtel wandern als Ganzes
  function guertelP(phiE, w, zellen) {
    const ap = phiE < 0 ? -phiE : phiE;
    const u = phiE / (0.4 * w);
    let p = KLIMA.grund + (u * u < 40 ? KLIMA.itcz * kexpS(-u * u) : 0);
    // Gegner 2 + 3 (Westwind-Regen fehlte bei 27–45°): die Sturmbahn ist die baroklinische Zone der Ferrel-Zelle — sie liegt
    // in ihrer Mitte (1,5·w bei k = 2; Erde 44°), nicht am polaren Rand (vorher 0,85·k·w = 50°), und ist so breit wie die halbe Zelle
    // (vorher 0,4·w: ein Band von 8° σ, das die Mittelbreiten trocken ließ).
    for (let k = 2; k <= 2 * zellen; k += 2) {
      const v = (ap - 0.75 * k * w) / (0.55 * w); if (v * v < 40) p += KLIMA.sturm * kexpS(-v * v);
    }
    // Absinken im Hadley-Rand (Subtropen-Hoch): die absteigende Luft trocknet den Gürtel um φ ≈ 0,85·w — der Wüstengürtel ist
    // ein Gesetz der Zirkulation, nicht nur die Lücke zwischen zwei Regenbändern.
    const sd = (ap - 0.85 * w) / (0.3 * w);
    if (sd * sd < 40) p *= 1 - KLIMA.absinken * kexpS(-sd * sd);
    return p;
  }

  const KL_P = {};
  // B2 die Feuchte-Knoten luvwärts (fest, nie mit dem Wind skaliert; fern → nah gelesen): die nahen sind die Hüllen-Schritte (100-km-Takt,
  // ihr kont fällt aus derselben Auswertung der Hülle: das Krusten-Feld der Gruppe in der groben Lesart, Radius gemischt), die fernen
  // stehen im 600-km-Takt bis 2 150 km — 2 e-Faltungen des Nachladens je Knoten (meerKm), eine des Zehrens (landKm). Vorher 14 Knoten im 150-km-Takt
  // NEBEN vier eigenen Hüllen-Schritten: 19 Krusten-Felder je Ort, 47 % der Klima-Zeit (Profil 19.11.); jetzt 3 + 4 Hüllen
  const KL_H = new Float64Array(3), KL_K = new Float64Array(3), KL_R = new Float64Array(3), FEUCHTE_NAH_KM = 100, FEUCHTE_FERN_KM = 600;
  // DER WALD MACHT REGEN (Karte 2 leben.oeko.stoffe#5): die Rückführung der Feuchte über Land (mLand, die Verdunstung, die der Luft
  // längs des Winds den Dampf zurückgibt) trägt der Wald — Luft, die in den Tagen davor über dichter Pflanzendecke zog, regnet mindestens
  // das Doppelte der Luft über kahlem Land (Spracklen, Arnold & Taylor 2012, Nature 489: 282, > 60 % der Tropen-Landfläche). Eine
  // Rodung nimmt am gerodeten Knoten den Anteil `etVerlust` × Wald der Rückführung (×2 ⇒ die kahle Fläche gibt die Hälfte zurück);
  // windab heilt die Feuchte mit landKm — das Lee trocknet, das Luv bleibt. Band derselben Quelle: Amazonas-Rodung nach dem Trend
  // bis 2050 −12 % Regen der Regenzeit, −21 % der Trockenzeit. Der Rand der Rodung glatt über `randKm` (gesetzt).
  // DER SAUERSTOFF ÜBER DIE ÄONEN (Karte 2 leben.oeko.stoffe#6): EINE Bilanz je Plan — die Quelle (das O₂ der Photosynthese, das
  // Begräbnis organischen Kohlenstoffs, Einheit: die Quelle von heute) gegen die Senke (reduzierende Gase aus Mantel und Vulkanen, Methan,
  // gelöstes Eisen des Meers). Der Sprung (GOE) ist der erste Zeitpunkt, an dem die Quelle die Senke übersteigt: K_OXY ≥ 1 (Catling &
  // Claire 2005, EPSL 237; Holland 2002, GCA 66). Die Senke fällt mit der Wärme des Mantels, e-Zeit `tauMa`; geeicht an der Erde:
  // heute K = `kHeute` ⇒ der Mittel-Plan kreuzt 1 bei τ·ln K = 2,39 Ga (GOE 2,43–2,33 Ga, Gumsley u. a. 2017, PNAS 114). Je Plan
  // wirft der Mantel des Plans selbst: die aktiven Hotspots (Stärke, `hotspots`) gegen ihr Mittel über die Geschichte tragen den Anteil
  // `hotspotAnteil` der Senke, die Trapps (`ereignisse`, Puls σ 50 Ma) `trappAnteil` je Einheit ihrer Stärke. Die Photosynthese beginnt
  // je Plan im Band `photoMa` (Planavsky u. a. 2014, Nat. Geosci. 7: O₂-Hauche ≥ 3,0 Ga; Lyons u. a. 2014, Nature 506), Rampe 100 Ma.
  // Zwischen Beginn und Sprung titriert das Eisen das O₂: dort lagern Bändereisen, eine Lage je 10 Ma mit Mantel-Puls (Hotspots über dem
  // Mittel oder Trapp — Isley & Abbott 1999, JGR 104: BIF folgt den Plumes). Die Luft: vor dem Sprung 1e-5 PAL (Pavlov & Kasting 2002:
  // MIF-S verlangt < 10⁻⁵), danach 10⁻² PAL, ab K ≥ `kNoe` (der zweite Schritt, Neoproterozoikum ~0,6 Ga) 1 PAL.
  const SAUERSTOFF_GESETZ = Object.freeze({ kHeute: 3, tauMa: 2180, hotspotAnteil: 0.5, trappAnteil: 0.3, trappSigmaMa: 50,
    photoMa: Object.freeze([-3200, -2700]), rampeMa: 100, schrittMa: 10, kNoe: 2.25, palVor: 1e-5, palMitte: 1e-2 });
  const O2_MEMO = new WeakMap();
  function sauerstoffGeschichte(plan) {
    let g = O2_MEMO.get(plan); if (g) return g;
    const B = SAUERSTOFF_GESETZ, H = plan.hotspots, nH = plan.nH, E = plan.ereignisse, nE = plan.nE, d = B.schrittMa;
    const akt = (t) => { let a = 0; for (let h = 0; h < nH; h++) if (H[6 * h + 3] <= t && t < H[6 * h + 4]) a += H[6 * h + 5]; return a; };
    const trapp = (t) => { let a = 0; for (let e = 0; e < nE; e++) { const x = (t - E[6 * e + 4]) / B.trappSigmaMa; if (x * x < 30) a += ((E[6 * e + 5] % 1000) / 0.5) * kexpS(-x * x); } return a; };
    let mA = 0, n = 0; for (let t = T_START; t <= 0; t += d) { mA += akt(t); n++; } mA /= n;
    const photo = B.photoMa[0] + (B.photoMa[1] - B.photoMa[0]) * planetZufall(plan.k, 0x6f32, 1, 0);
    let sprung = null, noe = null, lagen = 0, bifVon = null, bifBis = null;
    for (let t = T_START; t <= 0; t += d) {
      const a = akt(t), tr = trapp(t);
      const senke = (1 / B.kHeute) * kexpS(-t / B.tauMa) * (1 + B.hotspotAnteil * (a / mA - 1) + B.trappAnteil * tr);
      const quelle = t < photo ? 0 : Math.min(1, (t - photo) / B.rampeMa);
      if (sprung === null) {
        if (quelle >= senke) sprung = t;
        else if (quelle > 0) { if (bifVon === null) bifVon = t; bifBis = t; if (a > mA || tr > 0.2) lagen++; }
      } else if (noe === null && quelle >= B.kNoe * senke) noe = t;
    }
    g = Object.freeze({ photoMa: photo, sprungMa: sprung, noeMa: noe, baendereisenLagen: lagen, baendereisenVonMa: bifVon, baendereisenBisMa: bifBis });
    O2_MEMO.set(plan, g); return g;
  }
  // die Luft der Zeit in PAL (present atmospheric level) — derselbe Plan, dieselbe Bilanz
  function sauerstoffPal(plan, zeitMa) {
    const g = sauerstoffGeschichte(plan), B = SAUERSTOFF_GESETZ;
    if (g.sprungMa === null || zeitMa < g.sprungMa) return B.palVor;
    return g.noeMa !== null && zeitMa >= g.noeMa ? 1 : B.palMitte;
  }
  // DAS OZON DES PLANETEN (himmel1 9.12., Glied Licht/Luft, Schlange B6): die Säule (Dobson) und der Querschnitt σ(λ) des Chappuis-
  // Bands — die Luft der Welt nimmt mit ihm Gelb und Rot aus dem Licht, das die Dämmerung im langen Weg durch die Schicht trägt. Der
  // Himmel zeichnet in DREI Kanälen; ein Kanal sieht ein BAND, nie eine Wellenlänge: `kanalAntwort` (Wyman, Sloan & Shirley 2013,
  // JCGT 2(2), Mehr-Lappen-Fit der CIE-1931-Normspektralwerte → sRGB, nur der positive Teil — ein Kanal antwortet nie negativ) wiegt
  // σ(λ) je Kanal (`ozonKanal`). Bis hier las der Rot-Kanal das Ozon am Punkt 680 nm (Hillaire 2020: 0,65e-6/m, ATMO_GESETZ.ozon):
  // ein Viertel dessen, was der Rot-Kanal des Auges zwischen 560 und 650 nm verliert — die Dämmerung behielt ihr Rot im Zenit, der
  // Zenit bei Sonne −6,7° stand bei Farbton 277° (violett) statt im Blau des Fotos (216°, Berlin 03:45).
  // Quelle: Serdyuchenko et al. 2014 (AMT 7:625, 293 K): σ(550 nm) 3,32e-21 · σ(600 nm) 5,02e-21 · σ(680 nm) 1,38e-21 cm²; Hulburt
  // 1953 (JOSA 43:113): erst das Ozon hält den Zenit der Dämmerung blau; die Säule 300 DU (WMO, globales Mittel), 1 DU = 2,687e20 /m²
  const OZON_GESETZ = Object.freeze({
    saeuleDU: 300, molJeDU: 2.6867e20,
    // σ in 1e-21 cm² je 10 nm ab 380 nm (Serdyuchenko 2014, 293 K, ±5 nm gemittelt) bis 780 nm
    vonNm: 380, schrittNm: 10,
    querschnitt: Object.freeze([0.0055, 0.006, 0.0121, 0.0236, 0.0425, 0.0734, 0.1337, 0.1803, 0.3396, 0.3998, 0.7071, 0.8149, 1.208,
      1.583, 1.832, 2.58, 2.924, 3.318, 3.899, 4.589, 4.582, 4.448, 5.02, 4.719, 4.016, 3.513, 2.966, 2.487, 2.093, 1.705, 1.378, 1.127,
      0.8702, 0.7272, 0.6165, 0.4735, 0.4245, 0.4056, 0.2804, 0.2546, 0.3048]),
  });
  // σ(λ) in m² je Molekül, linear zwischen den Stützen; außerhalb 380–780 nm 0 (das Auge sieht dort nichts)
  function ozonQuerschnitt(nm) {
    const O = OZON_GESETZ, q = O.querschnitt, x = (nm - O.vonNm) / O.schrittNm;
    if (!(x >= 0 && x <= q.length - 1)) return 0;
    const i = Math.min(q.length - 2, Math.floor(x)), f = x - i;
    return (q[i] + (q[i + 1] - q[i]) * f) * 1e-25;
  }
  // die Antwort der drei Kanäle (sRGB, D65) auf eine Wellenlänge: CIE x̄ ȳ z̄ nach Wyman 2013 (Tab. 1, die Mehr-Lappen-Gauß-Form) und
  // die Matrix XYZ → linear sRGB (IEC 61966-2-1); der negative Teil ist 0 → [r, g, b]
  function kanalAntwort(nm) {
    const lap = (mu, s1, s2) => { const t = (nm - mu) / (nm < mu ? s1 : s2); return kexp(-0.5 * t * t); };
    const X = 1.056 * lap(599.8, 37.9, 31) + 0.362 * lap(442, 16, 26.7) - 0.065 * lap(501.1, 20.4, 26.2);
    const Y = 0.821 * lap(568.8, 46.9, 40.5) + 0.286 * lap(530.9, 16.3, 31.1);
    const Z = 1.217 * lap(437, 11.8, 36) + 0.681 * lap(459, 26, 13.8);
    return [Math.max(0, 3.2406 * X - 1.5372 * Y - 0.4986 * Z), Math.max(0, -0.9689 * X + 1.8758 * Y + 0.0415 * Z),
      Math.max(0, 0.0557 * X - 0.204 * Y + 1.057 * Z)];
  }
  // die Absorption des Ozons je Kanal (1/m) am GIPFEL eines Zelts der halben Breite `halbM` (die Säule n₀ · halbM, das Zelt des
  // Atmosphären-Gesetzes, foundry-core `ATMO_GESETZ.ozon`): σ je Kanal über die Antwort gemittelt (gleichenergetisches Licht, 1 nm),
  // mal n₀ = Säule ÷ halbM. `mutante` „punkt“: σ am Punkt 680/550/440 nm — der alte Weg, der Rot unterschätzt → [r, g, b]
  const OZON_MEMO = new Map();
  function ozonKanal(halbM, saeuleDU = OZON_GESETZ.saeuleDU, mutante = null) {
    if (!(halbM > 0 && saeuleDU >= 0)) throw new Error('ozonKanal: die halbe Breite des Zelts (m) und die Säule (DU) fehlen');
    const schluessel = halbM + '|' + saeuleDU + '|' + mutante;
    const alt = OZON_MEMO.get(schluessel);
    if (alt) return alt;
    const n0 = (saeuleDU * OZON_GESETZ.molJeDU) / halbM;
    const r = Object.freeze((mutante === 'punkt' ? [680, 550, 440].map(ozonQuerschnitt) : kanalMittel(ozonQuerschnitt)).map((s) => s * n0));
    OZON_MEMO.set(schluessel, r);
    return r;
  }
  // was ein Kanal von einer spektralen Größe f(λ) sieht: ihr Mittel über seine Antwort (gleichenergetisches Licht, 380–780 nm je 1 nm)
  function kanalMittel(f) {
    const s = [0, 0, 0], w = [0, 0, 0];
    for (let l = 380; l <= 780; l++) {
      const a = kanalAntwort(l), v = f(l);
      for (let k = 0; k < 3; k++) { s[k] += a[k] * v; w[k] += a[k]; }
    }
    return s.map((v, k) => v / w[k]);
  }
  // DIE PROBE DES OZONS (Millisekunden): σ(600 nm) an der Quelle (±1 %), die senkrechte Tiefe bei 550 nm am Punkt (σ · Säule = 0,0268,
  // Band: Hillaire 2020 0,0282 aus 1,881e-6/m × 15 km, ±10 %), und das Chappuis-Band liegt unter dem Rot-Kanal: Rot ≥ Grün > 5 × Blau
  // (Hulburt 1953). Die Mutante „punkt“ (Rot am Punkt 680 nm) macht Rot < Grün — die Probe feuert → [Fehler]
  function ozonProbe(mutante = null) {
    const f = [];
    const s600 = ozonQuerschnitt(600) * 1e4;
    if (Math.abs(s600 / 5.02e-21 - 1) > 0.01) f.push('σ(600 nm) ' + s600.toExponential(3) + ' cm², Quelle 5,02e-21');
    const tau = ozonQuerschnitt(550) * OZON_GESETZ.saeuleDU * OZON_GESETZ.molJeDU;
    if (Math.abs(tau / 0.0282 - 1) > 0.1) f.push('Tiefe bei 550 nm ' + tau.toFixed(4) + ', Band 0,0282 ±10 %');
    const k = ozonKanal(15000, OZON_GESETZ.saeuleDU, mutante);
    if (!(k[0] >= k[1] && k[1] > 5 * k[2])) f.push('Kanäle ' + k.map((v) => v.toExponential(2)).join(' / ') + ' 1/m: Rot ≥ Grün > 5 × Blau verletzt');
    return f;
  }
  const RODUNG_GESETZ = Object.freeze({ etVerlust: 0.5, randKm: 100 });
  // die Rodung am Punkt (Einheitsvektor): der Anteil der Rückführung, den die Rodungen der Scheibe nehmen (0 ohne Rodung, Bit für Bit)
  function rodungAm(ROD, x, y, z) {
    let bleibt = 1;
    for (let i = 0; i < ROD.length; i += 6) {
      const d = x * ROD[i] + y * ROD[i + 1] + z * ROD[i + 2];
      if (d > ROD[i + 4]) bleibt *= 1 - ROD[i + 5] * glatt(ROD[i + 4], ROD[i + 3], d);
    }
    return 1 - bleibt;
  }
  // DIE GERODETE SCHEIBE: dieselbe Scheibe (Plan, Zeit, Meer — der Prototyp), dazu die Rodungen [{ breite, laenge (rad), radiusKm }];
  // je Rodung ihr Wald am Mittelpunkt aus dem Klima der UNGERODETEN Scheibe (`pflanzenDeckung`). Der Gegenlauf ist die Scheibe selbst.
  function planetRodung(S, liste) {
    pruefScheibe(S);
    if (!Array.isArray(liste) || !liste.length) throw new Error('planetRodung: Liste der Rodungen fehlt (K10)');
    const R = S.R, rk = RODUNG_GESETZ.randKm, ROD = new Float64Array(6 * liste.length), K = {}, D = {}, r3 = new Float64Array(3);
    liste.forEach((r, i) => {
      if (!(Number.isFinite(r.breite) && Number.isFinite(r.laenge) && r.radiusKm > rk)) throw new Error('planetRodung: Rodung ' + i + ' ohne Ort oder Radius > ' + rk + ' km (K10)');
      planetRichtung(r.breite, r.laenge, r3);
      planetKlimaR(S, r3[0], r3[1], r3[2], -1, K);
      pflanzenDeckung(K.tJahrC, K.niederschlagMm, D);
      ROD.set([r3[0], r3[1], r3[2], kcos((r.radiusKm - 0.5 * rk) / R), kcos((r.radiusKm + 0.5 * rk) / R), RODUNG_GESETZ.etVerlust * D.wald], 6 * i);
    });
    const G = Object.create(S); G.rodung = ROD; return G;
  }
  const FEUCHTE_FERN = Object.freeze([650, 1250, 1850]);
  // B2 EIN Land-Gewicht des Klimas, stetig über den Saum des Flachwassers — vorher schaltete land = h > 0 die Feuchte-Kette, den
  // Trocken-Zuschlag, die Spanne des Jahrs und den Abfluss (b-stetig erde-01 Küste: 400 von 400 Querungen sprangen, |ΔT| bis 6,2 K,
  // |ΔP| bis 1 919 mm/a auf 1 cm). Die Küstenluft ist Landluft: das Klima des Landes reicht über das Flachwasser und klingt bis
  // −KUESTE_SAUM_KM zum offenen Meer aus (Schelf-Meere tragen Land-Regen und Land-Spanne; gesetzt). Auf Land ist das Gewicht 1 — das
  // Land-Klima steht Bit für Bit —, an der Null-Linie ist sein Gefälle 0; am steilsten Küsten-Hang der Probe (Δh 5,5 mm je cm) wechselt
  // es je cm um ≤ 4·10⁻⁵.
  const KUESTE_SAUM_KM = 0.2;
  function landGewicht(hKm) { return glatt(-KUESTE_SAUM_KM, 0, hKm); }
  // B2 DIE Verdunstung (PET, mm/a; Turc-Form, gesetzt): EINE Formel für den Trocken-Zuschlag des Klimas, die Pflanzen-Deckung (Atlas und
  // Wuchs des Orts) und das Wasser (planetPet) — vorher stand sie zweimal im Kern und einmal im Wasser-Prototyp
  function petMm(tC) { return 400 + 45 * (tC > 0 ? tC : 0); }
  // klima-kontinent: EIN Schritt des Feuchte-Integrals längs des Winds über einen Knoten mit Meer-Anteil sj und Hülle hk (km), Schritt-
  // Faktoren eM (Meer) und eL (Land). Zustand KL_W: [0] mW Nachladen/Zehren, [1] sp die Sperre, [2] hS die Sperrhöhe (−1 am Rand des
  // Fensters: der erste Knoten setzt sie, ohne zu sperren — jenseits des Fensters ist nichts bekannt), [3] mLand die Rückführung.
  const KL_W = new Float64Array(4);
  function feuchteKnoten(eM, eL, sj, hk) {
    const mW = KL_W[0], sp = KL_W[1], hS = KL_W[2], mLand = KL_W[3], hl = hk > 0 ? hk : 0;
    let spL = 1 - (1 - sp) * eL, hL = hl;
    if (hS >= 0) { if (hl > hS) spL *= kexpS(-(hl - hS) / KLIMA.sperreKm); else hL = hl + (hS - hl) * eL; }
    KL_W[0] = sj * (1 - (1 - mW) * eM) + (1 - sj) * (mLand + (mW - mLand) * eL);
    KL_W[1] = sj * (1 - (1 - sp) * eM) + (1 - sj) * spL;
    KL_W[2] = (1 - sj) * hL;
  }
  function planetKlimaR(S, x, y, z, saison, aus, punkt) {
    pruefScheibe(S);
    const plan = S.plan, kp = plan.koerper, R = S.R, G = planetKlimaGlobal(plan, S.zeitMa), ds = kp.drehsinn;
    if (!(saison === -1 || (saison >= 0 && saison <= 1))) throw new Error('planetKlima: saison 0..1 oder −1 (Jahr) (K10)');
    let pt = punkt; if (!pt) { planetPunktR(S, x, y, z, 40, KL_P); pt = KL_P; }
    const hKm = pt.hoeheKm, lam = landGewicht(hKm), kont = pt.kont, hPos = hKm > 0 ? hKm : 0;
    const cphi = Math.sqrt(x * x + z * z), phi = katan2(y, cphi), aphi = phi < 0 ? -phi : phi, sg = phi < 0 ? -1 : 1;
    const w = G.zellBreite, o = aus || {}, ROD = S.rodung;
    // die Westwind-Zone (klima-kontinent): flach von 1,4·w bis 1,9·w, Rampen bis w und 2,3·w (Erde 41–56°, 30–68°) — vorher eine Glocke
    // um 1,6·w (σ 0,35·w): bei 60° nur 0,29, wo die Drift Norwegen trägt (Bergen 7,6 °C − Magadan −2,6 °C; WMO-Normalwerte)
    const wwZ = glatt(w, 1.4 * w, aphi) * glatt(2.3 * w, 1.9 * w, aphi);
    // Wind (woher), Einheit im Ost-Nord-Rahmen: Passat aus Ost und polwärts, Westwind aus West und äquatorwärts, im Takt der Zellen
    const sw = ksin(PI * aphi / w);
    const uO0 = ds * sw, vN0 = sg * 0.3 * sw;                              // meridional ~0,3 des zonalen (gesetzt)
    // Gegner 2 (F6 Wind-Strahlen): der Wind war eine reine Funktion der Breite — jede Küsten-Ecke luvwärts warf einen schnurgeraden
    // Schatten-Strahl unter demselben Winkel quer durch den Kontinent. Stehende Wellen der Zirkulation (Hochs und Tiefs über den
    // Becken, λ 6 000–2 500 km) drehen die Richtung (typisch ±20°, Spitze ±50°); die Integration bleibt EIN Großkreis je Punkt, aber benachbarte Punkte
    // sehen verschiedene Richtungen: die Kanten krümmen sich. Das Feld steht fest im Körper (Luft, keine Platte; gesetzt).
    const thW = 0.9 * fbmKm(plan.k ^ 0x5bd1e995, x, y, z, R, 6000, 2500, 0.5), cW = kcos(thW), sWd = ksin(thW);
    const uO = uO0 * cW - vN0 * sWd, vN = uO0 * sWd + vN0 * cW;
    const wl = Math.sqrt(uO * uO + vN * vN);
    // Temperatur der Zone (Meeres-Niveau, Jahr)
    const p2 = 1.5 * y * y - 0.5, tZ = G.T0 + G.T2 * p2;
    const fT = tZ >= 15 ? 1 : Math.max(0.08, kexpS(0.05 * (tZ - 15)));   // Clausius-Clapeyron nur kalt-seitig: das Profil trägt die Erd-Verteilung
    let m = 1, schatten = 1, hub = 1, meerLuv = 1, c = 0, dTj = 0, dTs = 0, dTw = 0, pF = 1, meerWest = 0, relief = 1, meerLuft = 1;
    if (lam > 0) {
      // Schritte luvwärts (fern → nah): Meer füllt die Feuchte auf, Land zehrt, Kämme beschatten. Alles stetig: Meer-Anteil je
      // Hüllen-Schritt s = glatt(+0,3; −0,6 km; Hülle), je Feuchte-Knoten glatt über den halben Takt; keine Schwelle.
      const mLand = KLIMA.feuchteLand0 + (KLIMA.feuchteLand1 - KLIMA.feuchteLand0) * glatt(5, 25, tZ);
      const hO = planetHuelle(S, x, y, z);                                // eigene Hülle: Schatten und Hub auf derselben Lesart wie die Schritte
      const mNeutral = mLand + (1 - mLand) * kexpS(-Math.max(0, kont) / 1000);   // ohne Windrichtung (Zellrand): Feuchte nach Küstenferne
      let mW = mNeutral, schranke = 0, hubW = 0, mar = 0, sp = 1;
      const om = wl / 1.044;                                              // G2.3 Gewicht des Luv-Gangs wächst stetig mit dem Wind; am Zellrand (Wind 0) trägt mNeutral
      if (cphi > 1e-9 && om > 0) {
        const eEx = -z / cphi, eEz = x / cphi, eNx = -y * x / cphi, eNy = cphi, eNz = -y * z / cphi;
        const dx = (uO * eEx + vN * eNx) / wl, dy = (vN * eNy) / wl, dz = (uO * eEz + vN * eNz) / wl;
        // die nahen Hüllen-Schritte (100 … 300 km, fest): Kamm-Schranke und Hub — und ihr kont (B2: der nahe Feuchte-Knoten)
        for (let j = 2; j >= 0; j--) {
          const a = KLIMA.schritte[j] / R, ca = kcos(a), sa = ksin(a);
          const qx = ca * x + sa * dx, qy = ca * y + sa * dy, qz = ca * z + sa * dz;
          KL_H[j] = planetHuelle(S, qx, qy, qz); KL_K[j] = PK.kont; KL_R[j] = ROD ? rodungAm(ROD, qx, qy, qz) : 0;
        }
        // G2.3 Feuchte als Integral längs des Winds über feste Knoten (vorher: sechs Punkt-Proben bei [75 … 2 000]·skal km — jede
        // scharfe Kante luvwärts erschien als Geister-Küste, und weil skal mit der Breite schrumpfte, liefen die Geister zu Keilen
        // aus einem Punkt zusammen: die Fächer, Befund Punkt 3). Die Meeres-Anzeige je Knoten liest den Krusten-Abstand derselben
        // EINEN Küste wie kont (Feld der Gruppe, Radius gemischt), über den halben Takt geglättet; über Meer lädt die Feuchte nach
        // (meerKm), über Land strebt sie zur Rückführung mLand (landKm).
        // klima-kontinent: die fernen Knoten lesen die Hülle (Höhe UND kont — vorher kontGrob, ein eigenes Krusten-Feld, B2): die Sperre
        // sieht jeden Anstieg im Fenster. Die Sperre sp (Anteil des Dampfs, den die Anstiege übrig ließen) ist der zweite Faktor
        // DERSELBEN Feuchte (m = mW·sp): mW trägt Nachladen und Zehren, sp das Ausregnen über dem Relief; die Sperrhöhe hS ist die
        // höchste Querung seit dem letzten Meer (über Meer 0, über Land heilt sie mit landKm zur Höhe des Knotens). Ohne Anstieg im
        // Fenster ist sp genau 1, ohne Meer im Fenster mW genau mLand — der Ort ohne Meer und Relief trägt sein Klima Bit für Bit.
        KL_W[0] = mLand; KL_W[1] = 1; KL_W[2] = -1; KL_W[3] = mLand; mar = 0;
        const eMf = kexpS(-FEUCHTE_FERN_KM / KLIMA.meerKm), eLf = kexpS(-FEUCHTE_FERN_KM / KLIMA.landKm);
        for (let kq = FEUCHTE_FERN.length - 1; kq >= 0; kq--) {
          const sk = FEUCHTE_FERN[kq], a = sk / R, ca = kcos(a), sa = ksin(a);
          const qx = ca * x + sa * dx, qy = ca * y + sa * dy, qz = ca * z + sa * dz;
          const hk = planetHuelle(S, qx, qy, qz), kk = PK.kont;
          const sj = glatt(0.5 * FEUCHTE_FERN_KM, -0.5 * FEUCHTE_FERN_KM, kk);
          if (ROD) KL_W[3] = mLand * (1 - rodungAm(ROD, qx, qy, qz));   // der Knoten ohne Wald gibt weniger zurück (RODUNG_GESETZ)
          feuchteKnoten(eMf, eLf, sj, hk);
          const mj = sj * kexpS(-sk / 600); if (mj > mar) mar = mj;
        }
        const eMn = kexpS(-FEUCHTE_NAH_KM / KLIMA.meerKm), eLn = kexpS(-FEUCHTE_NAH_KM / KLIMA.landKm);
        for (let j = 2; j >= 0; j--) {
          const sj = glatt(0.5 * FEUCHTE_NAH_KM, -0.5 * FEUCHTE_NAH_KM, KL_K[j]);
          if (ROD) KL_W[3] = mLand * (1 - KL_R[j]);
          feuchteKnoten(eMn, eLn, sj, KL_H[j]);
          const mj = sj * kexpS(-KLIMA.schritte[j] / 600); if (mj > mar) mar = mj;
        }
        mW = KL_W[0]; sp = KL_W[1];
        // der eigene halbe Schritt (0 … 50 km) liest das Land-Gewicht des Orts; sein eigener Anstieg regnet HIER (der Hub), er sperrt nur windab
        const mOrt = ROD ? mLand * (1 - rodungAm(ROD, x, y, z)) : mLand;
        mW = (1 - lam) * (1 - (1 - mW) * kexpS(-0.5 * FEUCHTE_NAH_KM / KLIMA.meerKm)) + lam * (mOrt + (mW - mOrt) * kexpS(-0.5 * FEUCHTE_NAH_KM / KLIMA.landKm));
        // die Wirbel der Sturmbahn laden vom nahen Meer in jeder Richtung nach (vor der Sperre: auch ihr Dampf regnet am Anstieg aus)
        mW += (1 - mW) * KLIMA.wirbelAnteil * wwZ * glatt(KLIMA.wirbelKm, 0, kont);
        // Kamm-Schranke: die nahen Hüllen-Schritte (fern → nah), gewichtet mit e^(−d/leeKm) — die Luft mischt sich hinter dem Kamm;
        // über Meer klingt sie mit meerKm ab
        for (let j = 2; j >= 0; j--) {
          const dj = KLIMA.schritte[j], h = KL_H[j], sj = glatt(0.3, -0.6, h);
          const b = (h - hO) * kexpS(-dj / KLIMA.leeKm);
          schranke = sj * schranke * eMn + (1 - sj) * (b > schranke ? b : schranke);
        }
        const anstieg = hO - (KL_H[0] > 0 ? KL_H[0] : 0);
        // Hub hebt nur die vom Meer herangeführte Feuchte (m über mLand), nie die rückgeführte — nach der Sperre
        hubW = 0.9 * Math.min(1.5, Math.max(0, anstieg)) * Math.max(0, (mW * sp - mLand) / (1 - mLand));
      }
      // B2 jede Land-Wirkung klingt mit dem Land-Gewicht zum Meer aus (bei λ = 1 Bit für Bit der Land-Wert, bei λ = 0 der des Meers)
      m = (1 - lam) + lam * (om * mW * sp + (1 - om) * mNeutral);
      schatten = (1 - lam) + lam * kexpS(-Math.max(0, om * schranke) / KLIMA.schattenKm);
      hub = (1 - lam) + lam * (1 + om * hubW);
      // das Relief am Regen der Front: Sperre · Föhn · Hub — genau 1 ohne Anstieg luvwärts (der Sturm liest es, ortRoh)
      relief = ((1 - lam) + lam * (1 - om * (1 - sp))) * schatten * hub;
      meerLuv = (m - mLand) / (1 - mLand) > 0.02 ? 1 : 0;                // Feuchte mit Meeres-Anteil (Quelle luvwärts bzw. nach Küstenferne)
      // klima-kontinent: die Meeresluft am Ort ist der Anteil der Luft, die längs des EINEN Winds vom Meer kommt (om·mar) — die
      // Kontinentalität ist ihr Rest, gedämpft von der Küstennähe in jeder Richtung (Seewind, Tage mit auflandigem Strom:
      // glatt(−1 000, 1 500, kont), an der Küste 0,35). Vorher c = glatt(0, 1 500, kont)·(1 − 0,6·om·mar): an jeder Küste ≈ 0, auch wo
      // der Wind vom Land kommt. Band: die Ostküste im Westwind trägt c ≈ 0,2–0,6 (aus der Jahres-Spanne: Boston, Halifax, Sapporo
      // 0,23–0,27, Wladiwostok 0,57; WMO-Normalwerte), die Westküste ≈ 0. Ohne Meer im Fenster und kont ≥ 1 500 km Bit für Bit gleich.
      meerLuft = om * mar;
      c = lam * (1 - meerLuft) * glatt(-1000, 1500, kont);
    }
    // Küstenseite aus dem Gefälle des glatten Krustenfelds (± 400 km nach Ost), Abklingen landein — und seit dem Angriff auch
    // seewärts (Gegner 3, Meereis tot symmetrisch): die Randströme wärmen und kühlen das MEER an den Becken-Rändern; ohne sie war
    // die Meeres-Temperatur eine reine Breitenfunktion. Für einen Meeres-Punkt heißt „Meer im Westen, Land im Osten“ Ost-Rand des Beckens.
    // Gegner 2 (F5): über offenem Meer jenseits 1 500 km hing die Winter-Luft nur von der Breite ab — die Meereis-Kante lag als
    // Breitenkreis über den ganzen Umfang (p05–p95 0,45–1,8°). Der Becken-Rand wird jetzt im Abstand des Punkts von der Kruste
    // gesucht (400 km + Abstand, bis 3 000 km), und die Westwind-Drift (Nordatlantik-Strom) wärmt bzw. kühlt ihr Becken auf
    // 1 500 km seewärts statt 500 km; der Subtropen-Strom bleibt 500 km breit.
    if (kont < 1200 && cphi > 1e-9) {
      {
        const weit = kont < 0 ? (-kont < 2600 ? -kont : 2600) : 0;
        const a = (400 + weit) / R, ca = kcos(a), sa = ksin(a), eEx = -z / cphi, eEz = x / cphi;
        const fW = krusteFeld(S, ca * x - sa * eEx, ca * y, ca * z - sa * eEz, 400, true);
        const fE = krusteFeld(S, ca * x + sa * eEx, ca * y, ca * z + sa * eEz, 400, true);
        const kf = S.kuesteF;
        meerWest = glatt(kf + 0.02, kf - 0.08, fW) - glatt(kf + 0.02, kf - 0.08, fE);   // +1: Meer im Westen (Westküste)
        const seite = meerWest * ds;                                                    // Wirbel-Ast kehrt mit dem Drehsinn
        const decL = kexpS(-Math.max(0, kont) / 350), dec = (1 - lam) * kexpS(Math.min(0, kont) / 500) + lam * decL;   // seewärts: Randstrom ~500 km breit (gesetzt)
        const su = (aphi - 0.8 * w) / (0.3 * w);
        const sub = su * su < 40 ? kexpS(-su * su) : 0, ww = wwZ;
        const sW = seite > 0 ? seite * dec : 0, sE = seite < 0 ? -seite * dec : 0;
        const decW = (1 - lam) * kexpS(Math.min(0, kont) / 1500) + lam * decL, sEw = seite < 0 ? -seite * decW : 0;
        // Subtropen: Westküste kalt und trocken (Ostrand-Strom), Ostküste warm und feucht; Westwind: Westküste mild, Ostküste winterkalt
        dTj = sub * (-4 * sW + 1.5 * sE);
        // klima-kontinent: über Land trägt die Meeresluft längs des Winds den milden Winter (vorher die Küstenseite des Krustenfelds,
        // 5·sWw: der Westwind las seine Luft nicht); über dem Meer wärmt die Westwind-Drift ihr Becken wie zuvor. Die Ostküste trägt
        // den kalten Rand-Strom (Labrador, Oyashio) auf Land und Meer.
        const sWm = seite > 0 ? seite * kexpS(Math.min(0, kont) / 1500) : 0;
        dTw = ww * ((1 - lam) * 5 * sWm + lam * KLIMA.westWinterK * meerLuft + KLIMA.ostWinterK * sEw);
        dTs = ww * ((1 - lam) * -1.5 * sWm + lam * KLIMA.westSommerK * meerLuft + KLIMA.ostSommerK * sEw);
        const decO = kexpS(-Math.max(0, kont) / 700), sEo = seite < 0 ? -seite * decO : 0;   // Ost-Rand: warmer Strom + Sommer-Monsun reichen weiter landein (gesetzt)
        // klima-kontinent: der kalte Rand-Strom nimmt der Küste fast den ganzen Gürtel-Regen (vorher −0,75: die Westküsten-Wüste trug
        // ~100 mm). Band: Antofagasta ~2 mm, Walvis Bay ~13 mm, Lima ~10 mm gegen ~500 mm des Land-Mittels bei 20–25° (≤ 5 %; WMO-Normalwerte)
        pF = 1 + sub * (-0.95 * sW + 1.0 * sEo) + ww * 0.2 * sW;
      }
    }
    // Gürtel über das Jahr: Deklination ±β, die Verschiebung wächst mit der Erwärmung des Landes (Monsun: das Hitzetief liegt über
    // der Landmasse, gleich woher der Wind weht — klima-kontinent: nie die Luft längs des Winds, die Passat-Westküste ist kein Monsun)
    const beta = G.neigung, schub = (KLIMA.schubMeer + 0.4 * lam * glatt(0, 1500, kont)) * (1 - 0.5 * aphi / HALBPI);
    // Gegner 2 (F5 Wüsten-Kante als Breitenkreis): die Hochs der Subtropen sind Zellen über den Becken, keine Bänder — die Gürtel
    // lesen die Breite verschoben um dasselbe Feld stehender Wellen (±~3°, λ 6 000–2 500 km, eigener Samen; gesetzt).
    const phiG = phi + 0.035 * fbmKm(plan.k ^ 0x27d4eb2f, x, y, z, R, 6000, 2500, 0.5);
    const pN = guertelP(phiG, w, G.zellen) * fT, pP = guertelP(phiG - beta * schub, w, G.zellen) * fT, pM = guertelP(phiG + beta * schub, w, G.zellen) * fT;
    const pSom = sg > 0 ? pP : pM, pWin = sg > 0 ? pM : pP;
    const fak = m * schatten * hub * ((1 - lam) + lam * pF);
    const pJahr = 0.25 * (2 * pN + pP + pM) * fak;
    const sommerAnteil = (pSom + pN) / (2 * pN + pP + pM);
    // Temperatur am Ort
    // die Länge des Jahrs gegen die der Erde (Gegner Reise F4: EIN Jahr — die Normierung liest PLANET_ERDE, am Jahr der Erde genau 1)
    const sb = ksin(beta), fJ = (kp.jahrTage * (PLANET_ERDE.jahrTage + 60)) / ((kp.jahrTage + 60) * PLANET_ERDE.jahrTage);
    // Land schwingt stärker als Meer, auch an der Küste; jenseits der Eis-Linie der Zone (tZ ≤ tEis) zehrt Schnee den Sommer (gesetzt)
    // Meer nahe Land (Gegner 3): winterkalte Festlandsluft — Randmeere schwingen stärker als der offene Ozean (Ochotsk, Hudson)
    const cL = (1 - lam) * 0.3 * kexpS(Math.min(0, kont) / KLIMA.kontiMeerKm) + lam * (0.3 + 0.7 * c) * (1 - 0.85 * glatt(KLIMA.tEisC + 5, KLIMA.tEisC - 5, tZ));
    // DIE PRÄZESSION (Karte 2 planet.kopplung.bahn-klima#3): die Solstitien-Differenz der Tages-Einstrahlung einer Halbkugel ist in
    // erster Ordnung von e (S0/π)·[(f₊ − f₋) − 2·sg·e·sin ϖ·(f₊ + f₋)], f± = h0·sin φ·sin(±ε) + cos φ·cos ε·sin h0 (Berger 1978); die
    // Spanne der Heimat trägt das e·sin ϖ von heute schon, die Zeit trägt die Änderung (dPraez, heute 0: dieselben Bytes). Am Äquator
    // trägt sie allein den Gang (f₊ − f₋ = 0): das Perihel macht die Jahreszeit der Tropen.
    // DIE WIRBEL (Karte 2 planet.kopplung.bahn-klima#2): die Spanne des Lands ist die Antwort der P1-Mode auf den Gang, Q₁/(B + 2D)
    // (North & Coakley 1979); ihr D tragen die Wirbel der Mittelbreiten, und die nährt das Gefälle des Jahrs (Green 1970, Stone 1972).
    // Band: Ferreira u. a. 2014 (Icarus 243, Wasserplanet gekoppelt) D 0,7–0,8 bei 23° und 90° Neigung, 0,15 bei 54° — D ∝ |T2| trägt hier ×0,43 bei 45°.
    // Das Jahres-Gleichgewicht (klimaStrahlung) hält sein D geeicht: D(T2) dort hob das Glazial der Erde von −5,73 auf −4,80 K, aus dem Band −6,1 K.
    // Am Körper der Erde x/x = 1 genau (die Heimat steht Bit für Bit).
    const T2E = T2_ERDE === null ? (T2_ERDE = klimaStrahlung(PLANET_ERDE, 0, 0, 1, 0).T2) : T2_ERDE;
    const fD = (KLIMA.olrB + 2 * KLIMA.diffD) / (KLIMA.olrB + 2 * KLIMA.diffD * Math.abs(G.T2 / T2E));
    let ampP = 0;
    if (G.dPraez !== 0) {
      const ay = y < 0 ? -y : y, cb2 = kcos(beta);
      let ch = cphi * cb2 > 0 ? -(ay * sb) / (cphi * cb2) : -1; if (ch < -1) ch = -1; if (ch > 1) ch = 1;
      const h0 = kacos(ch), summe = ay * sb * (2 * h0 - PI) + 2 * cphi * cb2 * Math.sqrt(1 - ch * ch);
      ampP = (5 + 28 * cL * fD) / (PI * 0.39782) * (-2 * sg * G.dPraez * summe) * fJ;
    }
    const amp = (5 + 28 * cL * fD) * (sb / 0.39782) * (y < 0 ? -y : y) * fJ + ampP;  // halbe Jahres-Spanne: Meer 5 K, Inneres 33 K bei sin φ = 1 (gesetzt)
    // Trockenes Land heizt (Gegner 2, heiße Wüste 4 % statt ~14 %): ohne Verdunstung und Wolken liegt die Wüste über dem Zonen-Mittel —
    // klima-kontinent: nur die warme Zone (voll ab 20 °C, aus unter 10 °C; vorher ab 0 °C halb bei 10 °C: die trockene Ostküste der
    // Mittelbreiten lag 2–3 K über ihrer Westküste). Band: Gobi und Kasachstan liegen im Jahr UNTER der Breite, nicht über ihr.
    const trocken = lam * KLIMA.trockenK * glatt(0.6, 0.2, pJahr / petMm(tZ)) * glatt(10, 20, tZ);
    const tJ = tZ - KLIMA.lapse * hPos + dTj + trocken;
    // Gegner 2 (F5 Meereis als Breitenkreis): die stehenden Wellen führen im Winter Luft aus der Breite, aus der sie kommen — dreht der
    // Wind (woher) polwärts, kommt Polarluft (kälter), dreht er äquatorwärts, Warmluft. 12 K je Einheit der meridionalen Abweichung
    // (gesetzt; Erde: die Eiskante streut über den Umfang ~10–20° Breite, Labrador ↔ Nordkap).
    const advW = -12 * sg * (vN - vN0);
    // DER JAHRES-GANG FOLGT DER NEIGUNG (Karte 2 planet.kopplung.bahn-klima#2): die Solstitien-Differenz der Tages-Einstrahlung ist
    // π·sin φ·sin β an JEDEM Ort, auch jenseits des Polarkreises (Polartag gegen Polarnacht) — `amp` trägt sie. Die Zuschläge der
    // Küsten (dTs, dTw) und die Winter-Advektion (advW) sind Teil DESSELBEN Gangs und folgen ihm im selben Verhältnis: ohne Neigung
    // kein Winter, keine winterkalte Festlandsluft. Am Körper der Erde ist das Verhältnis x/x = 1 genau (Lehre 11: die Heimat byte-gleich).
    const jG = sb / ksin(PLANET_ERDE.neigungRad);
    const tS = tJ + amp + dTs * jG, tW = tJ - amp + dTw * jG + advW * jG;
    // Abfluss: Turc-Pike, L(T) = 300 + 25T + 0,05T³
    const tl = tJ < -10 ? -10 : tJ, L = Math.max(50, 300 + 25 * tl + 0.05 * tl * tl * tl);
    const et = pJahr / Math.sqrt(0.9 + (pJahr / L) * (pJahr / L));
    o.tJahrC = tJ; o.tSommerC = tS; o.tWinterC = tW; o.tagAmpC = 4 + 10 * c * (1 - Math.min(1, pJahr / 1500));
    o.niederschlagMm = pJahr; o.sommerAnteil = sommerAnteil; o.kontinental = c;
    o.windOst = wl > 1e-9 ? uO / wl : 0; o.windNord = wl > 1e-9 ? vN / wl : 0;
    o.luv = (hub - 1) / 1.35; o.lee = 1 - schatten; o.stromK = dTj; o.meerWest = meerWest; o.meerLuv = meerLuv; o.feuchte = m;
    o.relief = relief; o.meerLuft = meerLuft;
    // klima-kontinent DER NEBEL aus demselben Gesetz: die Küstenluft (e^(−kont/nebelKm) an Land, über Meer 1) trägt den See-Nebel; die
    // vom kalten Auftrieb gekühlte Luft (der Rand-Strom dTj < 0 der Westküste, voll beim Taupunkt-Abstand — er klingt landein mit seinem
    // eigenen Gesetz ab, 350 km) den Advektions-Nebel; feuchte Luft (N/PET) den Strahlungs-Nebel.
    const kuesteNah = (1 - lam) + lam * kexpS(-Math.max(0, kont) / KLIMA.nebelKm), auftrieb = glatt(0, KLIMA.nebelTaupunktK, -dTj);
    o.nebel = KLIMA.nebelKueste * kuesteNah + KLIMA.nebelAuftrieb * auftrieb + KLIMA.nebelFeucht * glatt(0.2, 1.5, pJahr / petMm(tJ));
    o.auftrieb = auftrieb; // der kalte Auftrieb des Rand-Stroms (0..1): Nebel und Nährstoff des Plankton-Gesetzes (gelaende-core `planktonJahr`)
    o.schneeKm = hPos + tS / KLIMA.lapse;
    o.abflussMm = lam * Math.max(0, pJahr - et);                        // B2 mit dem Land-Gewicht (offenes Meer: 0; das Wasser liest ihn nur an Land)
    o.hoeheKm = hKm;
    if (saison >= 0) {
      const lag = 0.04 + 0.04 * (1 - c), d = ksin(TAU * saison);
      o.tJetztC = 0.5 * (tS + tW) + 0.5 * (tS - tW) * sg * ksin(TAU * (saison - lag));
      o.pJetztMm = guertelP(phiG - beta * d * schub, w, G.zellen) * fT * fak;
      // die Phase seit dem Mittwinter des Orts (tJetzt = m − a·cos ψ): das Meereis liest denselben Gang (C83, `meereisDicke`)
      o.winterPhase = TAU * (saison - lag) - (sg > 0 ? 1.5 : 0.5) * Math.PI;
    } else { o.tJetztC = tJ; o.pJetztMm = pJahr; o.winterPhase = NaN; }
    o.jahrTage = kp.jahrTage;
    return o;
  }
  const _r3k = new Float64Array(3);
  function planetKlima(S, breite, laenge, saison, aus, punkt) { planetRichtung(breite, laenge, _r3k); return planetKlimaR(S, _r3k[0], _r3k[1], _r3k[2], saison, aus, punkt); }

  // C83 die Dicke des Meereises (m) bei der Phase ψ seit dem Mittwinter (NaN: das Jahres-Maximum) aus dem Gang der Luft
  // T(ψ) = m − a·cos ψ (tW, tS °C) und der Länge des Jahres in Tagen — reine Funktion, Gesetz und Quellen bei `MEEREIS`
  function meereisDicke(tW, tS, psi, jahrTage) {
    if (!(Number.isFinite(tW) && Number.isFinite(tS) && jahrTage > 0)) throw new Error('meereisDicke: tW, tS und jahrTage aus Zahlen (K10)');
    const E = MEEREIS, m = 0.5 * (tS + tW), a = Math.abs(0.5 * (tS - tW)), Y = (jahrTage * 86400) / TAU; // Sekunden je Radiant
    const c = a > 1e-9 ? (m - E.tfC) / a : m < E.tfC ? -2 : 2;
    if (c >= 1) return 0; // die Luft friert das Meer nie
    const p0 = c <= -1 ? Math.PI : Math.acos(c), s0 = Math.sin(p0), kH = E.k / E.H;
    const G = (h) => (h * h) / (2 * E.k) + h / E.H, Gi = (g) => -kH + Math.sqrt(kH * kH + 2 * E.k * g);
    const kalt = (p) => (Y * ((E.tfC - m) * (p + p0) + a * (Math.sin(p) + s0))) / E.rhoL; // ∫(Tf−T)dt / ρL ab −ψ0
    // die Schmelze oben: Grad-Tage über 0 °C ab ψ1 (T = 0), geschlossen bis 2π − ψ1 (Braithwaite 1995, `gradTagM` m Eis je K·Tag)
    const c1 = a > 1e-9 ? (m - E.schmelzC) / a : -2, p1 = c1 <= -1 ? Math.PI : Math.acos(c1), s1 = Math.sin(p1);
    const warm = (p) => { if (p <= p1) return 0; const q = Math.min(p, TAU - p1); return (Y * E.gradTagM * ((m - E.schmelzC) * (q - p1) - a * (Math.sin(q) - s1))) / 86400; }; // prettier-ignore
    // die Schmelze unten: der Ozean-Grund fwW das ganze Jahr, im Sommer dazu die Mischschicht über Tf, H·(T − Tf) (Maykut & McPhee 1995)
    const meer = (p) => (Y * E.H * ((m - E.tfC) * (p - p0) - a * (Math.sin(p) - s0))) / E.rhoL;
    const unten = (dp) => (Y * dp * E.fwW) / E.rhoL;
    const wachs = (h0, p) => Math.max(0, Gi(G(h0) + kalt(p)) - unten(p + p0));
    const ende = (h0) => Math.max(0, wachs(h0, p0) - warm(TAU - p0) - meer(TAU - p0) - unten(TAU - 2 * p0));
    // der Fixpunkt des Jahres h0 = ende(h0): ende steigt flacher als 1 (G'(h0)/G'(h) ≤ 1) → Halbierung auf [0, Kappe]
    let h0 = 0;
    if (ende(0) > 0) {
      let lo = 0, hi = E.kappeM;
      if (ende(hi) >= hi) h0 = hi;
      else { for (let i = 0; i < 40; i++) { const mi = 0.5 * (lo + hi); if (ende(mi) > mi) lo = mi; else hi = mi; } h0 = 0.5 * (lo + hi); }
    }
    if (!Number.isFinite(psi)) return Math.min(E.kappeM, wachs(h0, p0));
    let p = psi - TAU * Math.floor((psi + Math.PI) / TAU); // [−π, π)
    if (p >= -p0 && p <= p0) return Math.min(E.kappeM, wachs(h0, p));
    if (p < -p0) p += TAU;
    return Math.min(E.kappeM, Math.max(0, wachs(h0, p0) - warm(p) - meer(p) - unten(p - p0)));
  }
  // DER NERV DES MEEREISES (C83): O(1) auf der Dicke, die das Biom ohnehin rechnet — sie liegt in [0, Kappe], und wo der Winter das
  // Meer nicht unter Tf (35 ‰ · −0,054 K/‰) kühlt, trägt es keine Scholle → null | der Grund
  function meereisHaelt(h, tW, tS) {
    if (!(h >= 0 && h <= MEEREIS.kappeM)) return 'die Dicke ' + h + ' m liegt neben [0, ' + MEEREIS.kappeM + '] (tW ' + tW + ', tS ' + tS + ' °C)';
    if (h > 0 && Math.min(tW, tS) >= MEEREIS.tfC) return 'Eis ' + h.toFixed(2) + ' m über Meer, dessen kältestes Mittel ' + Math.min(tW, tS).toFixed(1) + ' °C nie unter Tf ' + MEEREIS.tfC.toFixed(2) + ' °C fällt';
    return null;
  }
  // Köppen (Peel et al. 2007) und Whittaker als reine Tafel über (tSommer, tWinter, tJahr, N, Sommer-Anteil); Monats-Gang als Sinus
  function planetBiom(K, hoeheM, aus) {
    const o = aus || {};
    const tS = K.tSommerC, tW = K.tWinterC, tJ = K.tJahrC, P = K.niederschlagMm, sa = K.sommerAnteil;
    if (!(Number.isFinite(tS) && Number.isFinite(tW) && Number.isFinite(P) && Number.isFinite(hoeheM))) throw new Error('planetBiom: Klima-Feld fehlt (K10)');
    if (!(hoeheM > 0)) {
      // Meereis aus dem Bestand der Saison (C83): ohne Saison (−1) das Jahres-Maximum, die Kante des Spätwinters
      const h = meereisDicke(tW, tS, K.winterPhase, K.jahrTage), bruch = meereisHaelt(h, tW, tS);
      if (bruch) throw new Error('meereisHaelt: ' + bruch + ' (Täter planet-core meereisDicke, platz5 C83)');
      o.koeppen = -1; o.hauptklasse = -1; o.eisDickeM = h; o.eis = h >= MEEREIS.schollM ? 2 : 0; o.biom = WHITTAKER.meer; return o;
    }
    let kc;
    const a = Math.max(-1, Math.min(1, PI * (sa - 0.5))), pMon = P / 12, pDry = pMon * (1 - (a < 0 ? -a : a)), pWet = pMon * (1 + (a < 0 ? -a : a));
    if (tS < 10) kc = tS > 0 ? 28 : 29;
    else {
      const pth = 20 * tJ + (sa >= 0.7 ? 280 : (sa <= 0.3 ? 0 : 140));
      if (P < pth) kc = P < 0.5 * pth ? (tJ >= 18 ? 3 : 4) : (tJ >= 18 ? 5 : 6);
      else if (tW >= 18) kc = pDry >= 60 ? 0 : (pDry >= 100 - P / 25 ? 1 : 2);
      else {
        const zw = (sa < 0.5 && pDry < 40 && pDry < pWet / 3) ? 0 : ((sa > 0.5 && pDry < pWet / 10) ? 1 : 2);
        const mt = 0.5 * (tS + tW), am = 0.5 * (tS - tW);
        const monate = am < 1e-9 ? (mt > 10 ? 12 : 0) : 12 * kacos(Math.max(-1, Math.min(1, (10 - mt) / am))) / PI;
        const dritt = tS >= 22 ? 0 : (monate >= 4 ? 1 : 2);
        if (tW > 0) kc = 7 + 3 * zw + dritt;
        else kc = 16 + 4 * zw + (dritt === 2 && tW < -38 ? 3 : dritt);
      }
    }
    o.koeppen = kc; o.hauptklasse = kc <= 2 ? 0 : (kc <= 6 ? 1 : (kc <= 15 ? 2 : (kc <= 27 ? 3 : 4)));
    o.eis = kc === 29 ? 1 : 0;
    let b;
    if (kc === 29) b = WHITTAKER.eis;
    else if (tS < 10) b = WHITTAKER.tundra;
    else if (tJ < 3) b = P < 250 ? WHITTAKER.grasland : WHITTAKER.boreal;
    else if (tJ < 20) b = P < 300 ? (tJ >= 15 ? WHITTAKER.wueste : WHITTAKER.grasland) : (P < 700 ? (tJ >= 10 ? WHITTAKER.busch : WHITTAKER.grasland) : (P < 2200 ? WHITTAKER.gemaessigtSaison : WHITTAKER.gemaessigtRegen));
    else b = P < 500 ? WHITTAKER.wueste : (P < 2400 ? WHITTAKER.savanne : WHITTAKER.tropenRegen);
    o.biom = b;
    return o;
  }

  // Farbe des Landes stetig im (T, N)-Raum (nie eine Klassen-Stufe): Pflanzen-Deckung aus N / PET, Wärme des Sommers, Dauer-Schnee
  function mischF(a, b, t, out) { out[0] = a[0] + (b[0] - a[0]) * t; out[1] = a[1] + (b[1] - a[1]) * t; out[2] = a[2] + (b[2] - a[2]) * t; }
  const F_WUESTE_H = [214, 186, 140], F_WUESTE_K = [168, 156, 136], F_GRAS_W = [158, 150, 84], F_GRAS_K = [122, 128, 82];
  const F_WALD_T = [26, 72, 28], F_WALD_G = [52, 88, 40], F_WALD_B = [38, 62, 44], F_TUNDRA = [128, 118, 96], F_SCHNEE = [244, 246, 250];
  const _fa = new Float64Array(3), _fb = new Float64Array(3), _fc = new Float64Array(3);
  // DIE PFLANZEN-DECKUNG (Reise, Welle 3) — EINE Rechnung für die Farbe des Atlas (`biomFarbe`) und den Wuchs des Orts
  // (`planetOrt().wuchs`): was der Niederschlag gegen die Verdunstung trägt (veg aus N / PET), daraus der Anteil der Krautschicht
  // (`decke`: kahl → Gras) und der des Walds (`wald`: Gras → Wald). Dieselben Zahlen wie in der Farbe davor, Bit für Bit.
  const _pd = { veg: 0, decke: 0, wald: 0 };
  function pflanzenDeckung(tJ, P, o) {
    const veg = glatt(0.1, 0.85, P / petMm(tJ));
    o.veg = veg; o.decke = glatt(0, 0.55, veg); o.wald = glatt(0.45, 1, veg);
    return o;
  }
  // DER KOHLENSTOFF DER PFLANZEN (Karte 2 leben.oeko.stoffe#3, additiv): die lebende Biomasse des Orts in t C je Hektar, EINE Funktion
  // seines Klimas. Die Netto-Primärproduktion nach dem MIAMI-MODELL (Lieth 1975, in Lieth & Whittaker, Primary Productivity of the
  // Biosphere): NPP = min(3000 / (1 + e^(1,315 − 0,119·T)), 3000 · (1 − e^(−0,000664·N))) g Trockenmasse je m² und Jahr, T das
  // Jahresmittel in °C, N der Niederschlag in mm — die Wärme und das Wasser, die das Klima des Orts schon trägt (`planetKlima`). Die
  // Biomasse ist die Produktion mal ihre VERWEILZEIT (das Verhältnis Biomasse ÷ Produktion, Whittaker 1975, Communities and
  // Ecosystems: Grasland 1–3 Jahre, reifer Wald 20–50): zwischen Gras und Wald nach dem Anteil des Walds (`pflanzenDeckung`, dieselbe
  // Rechnung wie der Wuchs des Orts) — `verweilGras` die Mitte des Graslands, `verweilWald` der untere Rand des reifen Walds (der
  // Tropenwald setzt schnell um). Kohlenstoff ist der Anteil `cAnteil` der Trockenmasse (IPCC 2006, Bd. 4 Kap. 4: 0,47).
  // Der Boden-Kohlenstoff ist die zweite Hälfte DERSELBEN Bilanz (`BODEN_C_GESETZ`, unten): der Ort trägt Pflanze + Boden = Summe.
  const KOHLENSTOFF_GESETZ = Object.freeze({ npp: Object.freeze({ max: 3000, a: 1.315, b: 0.119, c: 0.000664 }), verweilGras: 2, verweilWald: 20, cAnteil: 0.47 });
  // DIE EINE NPP (Miami): das Wärme-Glied an der Temperatur `t` des Orts — IHRER Höhe (planetKlima trägt die Höhe nach KLIMA.lapse,
  // `tJahrC` ist die Luft am Ort, nie am Meer) — und das Wasser-Glied am Niederschlag; der Kohlenstoff und die Säge lesen sie hier
  function nppWaerme(t) { const n = KOHLENSTOFF_GESETZ.npp; return n.max / (1 + kexp(n.a - n.b * t)); }
  function pflanzenNpp(tJ, P) { const n = KOHLENSTOFF_GESETZ.npp; return Math.max(0, Math.min(nppWaerme(tJ), n.max * (1 - kexp(-n.c * Math.max(0, P))))); }
  // DER KOHLENSTOFF DES BODENS UND DIE BILANZ (Karte 2 leben.oeko.stoffe#3, additiv): der Boden ist der Eintrag der Pflanzen (dieselbe
  // NPP: über das Jahr fällt sie ganz als Streu und Wurzel, im Gleichgewicht = der Abbau) geteilt durch die Rate seines Abbaus k — der
  // Vorrat C_B = NPP·cAnteil / k (das Ein-Topf-Modell, Jenkinson 1990, Phil. Trans. R. Soc. B 329:361). k folgt der Wärme mit Q10 2
  // (Davidson & Janssens 2006, Nature 440:165; k = kRef bei 10 °C), dem Wasser (im Trockenen ruhen die Zersetzer, bis auf `trockenMin`)
  // und DER VERNÄSSUNG: wo der Niederschlag die Verdunstung weit übersteigt (P/PET aus der EINEN Verdunstung `planetPet`, von `nass[0]`
  // bis `nass[1]`), steht der Boden im Wasser, die Luft fehlt den Zersetzern, der Abbau fällt auf `nassAbbau` — DAS MOOR SPEICHERT
  // (Gorham 1991, Ecol. Appl. 1:182: Torf 1/3 des Boden-C der Erde auf 3 % des Lands). DER BRAND GIBT FREI: das Feuer nimmt den Anteil
  // `oberirdisch` der Biomasse (Wurzel : Spross 1 : 3, Mokany u. a. 2006) und verbrennt davon `verbrennt` — Gras 0,9, Wald 0,3 nach dem
  // Anteil des Walds (van der Werf u. a. 2017, ESSD 9:697, combustion completeness); der Boden bleibt (das Torf-Feuer ist offen). Nach
  // dem Brand wächst die Pflanze mit IHRER Verweilzeit zurück (`kohlenstoffNachBrand`: kein zweiter Vorrat, dieselbe Bilanz in der Zeit).
  // Band (t C je ha, Boden bis 1 m · Pflanze; IPCC 2000 LULUCF Tafel 1 nach WBGU 1998): Tropenwald 123 · 120, borealer Wald 344 · 64,
  // gemäßigtes Grasland 236 · 7, Wüste 42 · 2, Moor (wetlands) 643 · 43 — das Gesetz trifft den Boden je Biom im Faktor 2.
  const BODEN_C_GESETZ = Object.freeze({ kRef: 0.03, tRef: 10, q10: 2, trockenMin: 0.3, trocken: Object.freeze([0.1, 1]), nass: Object.freeze([1.5, 3]), nassAbbau: 0.15,
    oberirdisch: 0.75, verbrenntGras: 0.9, verbrenntWald: 0.3 });
  function pflanzenKohlenstoff(tJ, P, wald) {
    const B = KOHLENSTOFF_GESETZ, BC = BODEN_C_GESETZ;
    const nppG = pflanzenNpp(tJ, P);
    const w = Math.max(0, Math.min(1, wald)), verweil = B.verweilGras + w * (B.verweilWald - B.verweilGras);
    // g/m² → t/ha ist ÷ 100
    const pflanze = (nppG / 100) * verweil * B.cAnteil, r = P / petMm(tJ), moor = glatt(BC.nass[0], BC.nass[1], r);
    const abbau = BC.kRef * kexp(((tJ - BC.tRef) / 10) * kln(BC.q10)) * (BC.trockenMin + (1 - BC.trockenMin) * glatt(BC.trocken[0], BC.trocken[1], r)) * (1 - (1 - BC.nassAbbau) * moor);
    const boden = (nppG / 100) * B.cAnteil / abbau;
    const frei = pflanze * BC.oberirdisch * (BC.verbrenntGras + w * (BC.verbrenntWald - BC.verbrenntGras));
    return { nppG, verweilJahre: verweil, pflanzeTHa: pflanze, bodenTHa: boden, summeTHa: pflanze + boden, moor, abbauJe: abbau, brandFreiTHa: frei };
  }
  // die Bilanz `jahre` nach einem Brand am Ort: die Pflanze trägt, was das Feuer ließ, und wächst mit ihrer Verweilzeit zurück
  function kohlenstoffNachBrand(k, jahre) {
    const pflanze = k.pflanzeTHa - k.brandFreiTHa * kexp(-Math.max(0, jahre) / k.verweilJahre);
    return Object.assign({}, k, { pflanzeTHa: pflanze, summeTHa: pflanze + k.bodenTHa, jahreNachBrand: jahre });
  }
  // DIE CO₂-SÄGE (Karte 2 leben.oeko.stoffe#4, additiv): das Land atmet im Jahr — im Sommer der Halbkugel bindet es mehr, als es im
  // Winter bindet; die Luft der Halbkugel trägt den Unterschied als Säge (Keeling 1960, Tellus 12; Mauna Loa). Je Land-Ort dasselbe
  // Miami-Modell wie der Kohlenstoff (`KOHLENSTOFF_GESETZ.npp`), gelesen am Sommer und am Winter des Orts (`planetKlima` tSommerC /
  // tWinterC — die Luft am Ort in seiner Höhe, wie der Kohlenstoff: `pflanzenNpp`): das Wasser begrenzt die Produktion des JAHRES (NPP am Jahresmittel), die Wärme
  // verteilt sie über das Jahr — die Amplitude des Netto-Flusses ist A = NPP · (n_S − n_W) / (n_S + n_W), n das Wärme-Glied am Sommer
  // und am Winter (die Atmung folgt dem Jahresmittel: über das Jahr bindet das Land netto nichts). Ein Fluss A·sin(2πt) hebt die Luft
  // von Spitze zu Spitze um A/π Jahr; × `cAnteil` in g C/m². Die Halbkugel mischt ihre Luft in Wochen (Zonal-Wind), über den Äquator
  // in rund einem Jahr: je Halbkugel das Flächen-Mittel über ihr Gitter (`gitterRad`, die Fläche cos φ, Meer bindet 0), geteilt durch
  // die Säule `saeuleGCm2` (g C je m² und ppm: 2,124 Pg C je ppm, Ballantyne 2012 · Prather 2012, auf 5,10·10¹⁴ m²). EINE Rechnung je
  // Plan und Zeit (`memoVon`), der Ort liest die Säge seiner Halbkugel. Offen: die Atmung im Jahres-Gang (Q10), der Wasser-Takt der
  // Savanne, der Austausch über den Äquator (die Gegen-Phase der anderen Halbkugel), der Gang mit der Breite in der Halbkugel.
  const CO2_SAEGE_GESETZ = Object.freeze({ gitterRad: PI / 36, fussKm: 200, saeuleGCm2: 2.124e15 / 5.10e14 });
  const _co2P = {}, _co2K = {}, _co2r = new Float64Array(3);
  function co2Saege(S0) {
    // die Säge des Plans und seiner Zeit — eine gerodete Scheibe (`planetRodung`) liest die Säge ihrer ungerodeten Scheibe: das Memo je
    // Plan und Zeit trägt nie eine Rodung (die Rodung der Station ist eine Frage, keine Tat des Planeten)
    const S = S0.rodung ? Object.getPrototypeOf(S0) : S0;
    const M = memoVon(S.plan); if (!M.co2Saege) M.co2Saege = new Map();
    if (M.co2Saege.has(S.zeitMa)) return M.co2Saege.get(S.zeitMa);
    const B = CO2_SAEGE_GESETZ, C = KOHLENSTOFF_GESETZ, g = B.gitterRad, fl = [0, 0], fx = [0, 0];
    for (let b = -HALBPI + 0.5 * g; b < HALBPI; b += g) {
      const w = kcos(b), h = b < 0 ? 1 : 0;
      for (let l = -PI + 0.5 * g; l < PI; l += g) {
        fl[h] += w;
        planetRichtung(b, l, _co2r);
        const hKm = planetPunktR(S, _co2r[0], _co2r[1], _co2r[2], B.fussKm, _co2P);
        if (!(hKm > 0)) continue;
        planetKlimaR(S, _co2r[0], _co2r[1], _co2r[2], -1, _co2K, _co2P);
        const npp = pflanzenNpp(_co2K.tJahrC, _co2K.niederschlagMm);
        const tS = nppWaerme(_co2K.tSommerC), tW = nppWaerme(_co2K.tWinterC);
        fx[h] += w * npp * (tS - tW) / (tS + tW);
      }
    }
    const ppm = (i) => Math.abs((fx[i] / fl[i]) * C.cAnteil / PI) / B.saeuleGCm2;
    const r = Object.freeze({ nordPpm: ppm(0), suedPpm: ppm(1) });
    M.co2Saege.set(S.zeitMa, r); return r;
  }
  function biomFarbe(tJ, tS, P, out) {
    pflanzenDeckung(tJ, P, _pd);
    const warm = glatt(0, 24, tJ);
    mischF(F_WUESTE_K, F_WUESTE_H, warm, _fa);                          // kahl
    mischF(F_GRAS_K, F_GRAS_W, warm, _fb);                              // Gras
    if (tJ < 12) mischF(F_WALD_B, F_WALD_G, glatt(-6, 12, tJ), _fc); else mischF(F_WALD_G, F_WALD_T, glatt(12, 26, tJ), _fc);   // Wald
    const g1 = _pd.decke, g2 = _pd.wald;
    mischF(_fa, _fb, g1, out); const t0 = out[0], t1 = out[1], t2 = out[2];
    out[0] = t0 + (_fc[0] - t0) * g2; out[1] = t1 + (_fc[1] - t1) * g2; out[2] = t2 + (_fc[2] - t2) * g2;
    const tun = 1 - glatt(4, 15, tS);                                   // Tundra: kurzer, kühler Sommer
    out[0] += (F_TUNDRA[0] - out[0]) * tun; out[1] += (F_TUNDRA[1] - out[1]) * tun; out[2] += (F_TUNDRA[2] - out[2]) * tun;
    const sch = glatt(3, -3, tS);                                       // Dauer-Schnee
    out[0] += (F_SCHNEE[0] - out[0]) * sch; out[1] += (F_SCHNEE[1] - out[1]) * sch; out[2] += (F_SCHNEE[2] - out[2]) * sch;
    return out;
  }
  const KOEPPEN_FARBE = [0, 0, 255, 0, 120, 255, 70, 170, 250, 255, 0, 0, 255, 150, 150, 245, 165, 0, 255, 220, 100, 255, 255, 0, 200, 200, 0, 150, 150, 0,
    150, 255, 150, 100, 200, 100, 50, 150, 50, 200, 255, 80, 100, 255, 80, 50, 200, 0, 255, 0, 255, 200, 0, 200, 150, 50, 150, 150, 100, 150,
    170, 175, 255, 90, 120, 220, 75, 80, 180, 50, 0, 135, 0, 255, 255, 55, 200, 255, 0, 125, 125, 0, 70, 95, 178, 178, 178, 102, 102, 102];  // Beck et al. 2018
  const TEMP_RAMPE = [-45, 60, 20, 110, -25, 70, 70, 190, -10, 120, 170, 230, 0, 230, 240, 245, 10, 250, 225, 140, 20, 245, 150, 60, 30, 200, 40, 30, 40, 110, 0, 20];
  // über √N (mm): 0 · 64 · 200 · 400 · 800 · 1 450 · 2 500 · 4 000 mm
  const NIED_RAMPE = [0, 110, 50, 20, 8, 200, 140, 60, 14, 230, 205, 120, 20, 225, 230, 150, 28, 120, 200, 110, 38, 40, 150, 150, 50, 30, 80, 170, 63, 50, 20, 120];

  // ── S5 Wasser: Einzugsgebiet, Senke und Überlauf (B3; der Prototyp stand im Spike, vision/planet/spike/lib.cjs) ────────────────
  // Das Nicht-Lokale wird auf EINEM festen Gitter je Scheibe gelöst — WASSER_N Fibonacci-Zellen, unabhängig vom Radius (die Kosten
  // stehen fest, nie mit der Weltgröße); an der Adresse wird nur gelesen (Wendland-Gewichte über die Zellen im Umkreis 2·d, stetig).
  // Höhe der Zelle: planetPunktR mit fussKm = d·R/2 (Oktaven unter d fallen weich ab); Abfluss: planetKlimaR.abflussMm (Turc-Pike).
  // Lauf: Priority-Flood (Barnes et al. 2014) vom Meer aus → Empfänger je Zelle, Senken gefüllt. See: Zelle mit gefüllter Höhe über
  // ihrer Höhe. Überlauf: ein See läuft über, wenn sein Zufluss Q_in ≥ (PET − P)·A_See (DIE PET, petMm); sonst ist er ein Endsee und
  // sein Zufluss erreicht das Meer nie.
  const WASSER_N = 40000, JAHR_S = 31557600, WASSER_NACHBAR = 1.45;   // Zellen (gesetzt) · s je Jahr · Nachbar-Umkreis in d
  // Raum-Index über Einheitsvektoren: Würfel der Kante ze, CSR (kopf je Würfel, die Zellen aufsteigend) — ein Umkreis bis ze liegt in
  // den 3 × 3 × 3 Würfeln um den Punkt, je Zeile (dy, dz) EIN zusammenhängender Abschnitt der Liste
  function wasserIndex(F, N, ze) {
    const K = Math.ceil(2 / ze) + 3, KKK = K * K * K, kopf = new Int32Array(KKK + 1), liste = new Int32Array(N), schl = new Int32Array(N);
    for (let i = 0; i < N; i++) {
      const k = (Math.floor((F[3 * i] + 1) / ze) + 1) + K * ((Math.floor((F[3 * i + 1] + 1) / ze) + 1) + K * (Math.floor((F[3 * i + 2] + 1) / ze) + 1));
      schl[i] = k; kopf[k + 1]++;
    }
    for (let k = 0; k < KKK; k++) kopf[k + 1] += kopf[k];
    for (let i = 0; i < N; i++) liste[kopf[schl[i]]++] = i;
    for (let k = KKK; k > 0; k--) kopf[k] = kopf[k - 1];
    kopf[0] = 0;
    return { K, ze, kopf, liste };
  }
  const W_P = {}, W_K = {};
  function wasserZellen(S) {
    pruefScheibe(S);
    const N = WASSER_N, R = S.R, F = fib(N), d = Math.sqrt(8 * PI / (Math.sqrt(3) * N)), fuss = 0.5 * d * R;   // Gitterweite (rad), hexagonal
    const h = new Float64Array(N), q = new Float64Array(N), pM = new Float64Array(N), tJ = new Float64Array(N);
    for (let i = 0; i < N; i++) {
      const x = F[3 * i], y = F[3 * i + 1], z = F[3 * i + 2];
      h[i] = planetPunktR(S, x, y, z, fuss, W_P);
      planetKlimaR(S, x, y, z, -1, W_K, W_P);
      q[i] = h[i] > 0 ? W_K.abflussMm : 0; pM[i] = W_K.niederschlagMm; tJ[i] = W_K.tJahrC;
    }
    return { S, N, R, F, d, A: 4 * PI * R * R / N, h, q, pM, tJ };
  }
  function wasserLauf(Z) {
    const { N, F, d, A, h, q, pM, tJ } = Z, I = wasserIndex(F, N, 2 * d), K = I.K, ze = I.ze, kopf = I.kopf, li = I.liste;
    // Nachbarn im Umkreis WASSER_NACHBAR·d (CSR, zwei Gänge: zählen, füllen)
    const cN = kcos(WASSER_NACHBAR * d), nbKopf = new Int32Array(N + 1);
    let nbListe = null;
    for (let gang = 0; gang < 2; gang++) {
      if (gang === 1) { for (let i = 0; i < N; i++) nbKopf[i + 1] += nbKopf[i]; nbListe = new Int32Array(nbKopf[N]); }
      for (let i = 0; i < N; i++) {
        const x = F[3 * i], y = F[3 * i + 1], z = F[3 * i + 2];
        const a = Math.floor((x + 1) / ze) + 1, b = Math.floor((y + 1) / ze) + 1, c = Math.floor((z + 1) / ze) + 1;
        let m = gang === 1 ? nbKopf[i] : 0;
        for (let dz = -1; dz <= 1; dz++) for (let dy = -1; dy <= 1; dy++) {
          const k0 = a + K * ((b + dy) + K * (c + dz));
          for (let e = kopf[k0 - 1], e1 = kopf[k0 + 2]; e < e1; e++) {
            const j = li[e];
            if (j !== i && x * F[3 * j] + y * F[3 * j + 1] + z * F[3 * j + 2] >= cN) { if (gang === 1) nbListe[m] = j; m++; }
          }
        }
        if (gang === 0) nbKopf[i + 1] = m;
      }
    }
    // Priority-Flood vom Meer aus (binäre Halde über Schlüssel und Index: dieselbe Folge bei gleicher Höhe)
    const voll = new Float64Array(N), emp = new Int32Array(N).fill(-1), ord = new Int32Array(N), gesehen = new Uint8Array(N);
    const hk = new Float64Array(N), hi = new Int32Array(N); let hn = 0, n = 0;
    const push = (k, i) => {
      let j = hn++;
      while (j > 0) { const p = (j - 1) >> 1; if (hk[p] < k || (hk[p] === k && hi[p] < i)) break; hk[j] = hk[p]; hi[j] = hi[p]; j = p; }
      hk[j] = k; hi[j] = i;
    };
    const pop = () => {
      const r = hi[0], k = hk[--hn], i = hi[hn]; let j = 0;
      for (;;) {
        let c = 2 * j + 1; if (c >= hn) break;
        if (c + 1 < hn && (hk[c + 1] < hk[c] || (hk[c + 1] === hk[c] && hi[c + 1] < hi[c]))) c++;
        if (hk[c] > k || (hk[c] === k && hi[c] > i)) break;
        hk[j] = hk[c]; hi[j] = hi[c]; j = c;
      }
      hk[j] = k; hi[j] = i; return r;
    };
    for (let i = 0; i < N; i++) if (h[i] <= 0) { voll[i] = h[i]; emp[i] = i; gesehen[i] = 1; push(h[i], i); }
    while (hn) {
      const c = pop(); ord[n++] = c;
      for (let e = nbKopf[c], e1 = nbKopf[c + 1]; e < e1; e++) {
        const j = nbListe[e]; if (gesehen[j]) continue;
        gesehen[j] = 1; voll[j] = h[j] > voll[c] ? h[j] : voll[c]; emp[j] = c; push(voll[j], j);
      }
    }
    // Abfluss-Summe (m³/a) in umgekehrter Flut-Folge
    const acc = new Float64Array(N), rang = new Int32Array(N);
    for (let k = 0; k < n; k++) rang[ord[k]] = k;
    for (let k = n - 1; k >= 0; k--) { const i = ord[k]; if (h[i] > 0) acc[i] += q[i] / 1000 * A * 1e6; const e = emp[i]; if (e !== i && e >= 0) acc[e] += acc[i]; }
    // Seen: Zusammenhangs-Komponenten der Zellen mit voll > h über dem Meer; je See sein Abfluss-Ort (der früheste Rang, dessen
    // Empfänger außerhalb liegt), seine Fläche, sein mittlerer Niederschlag und DIE PET
    const see = new Int32Array(N).fill(-1), stapel = new Int32Array(N), seeAus = [], seeFl = [], seeP = [], seePet = [];
    for (let i = 0; i < N; i++) {
      if (see[i] >= 0 || !(voll[i] > h[i] + 1e-6) || voll[i] <= 0) continue;
      const id = seeAus.length; let sp = 0, pSum = 0, eSum = 0, nz = 0;
      stapel[sp++] = i; see[i] = id;
      while (sp) {
        const c = stapel[--sp]; nz++; pSum += pM[c]; eSum += petMm(tJ[c]);
        for (let e = nbKopf[c], e1 = nbKopf[c + 1]; e < e1; e++) { const j = nbListe[e]; if (see[j] < 0 && voll[j] > h[j] + 1e-6 && voll[j] > 0) { see[j] = id; stapel[sp++] = j; } }
      }
      seeAus.push(-1); seeFl.push(nz * A); seeP.push(pSum / nz); seePet.push(eSum / nz);
    }
    const seeN = seeAus.length, ausRang = new Float64Array(seeN).fill(1e9);
    for (let c = 0; c < N; c++) {
      const id = see[c]; if (id < 0) continue;
      if (!(emp[c] >= 0 && see[emp[c]] === id) && rang[c] < ausRang[id]) { ausRang[id] = rang[c]; seeAus[id] = c; }
    }
    const folge = Array.from({ length: seeN }, (_, s) => s).sort((a, b) => rang[seeAus[b]] - rang[seeAus[a]]);   // stromauf zuerst
    const seeEnd = new Uint8Array(seeN); let endN = 0;
    for (const s of folge) {
      const au = seeAus[s], verlust = Math.max(0, seePet[s] - seeP[s]) / 1000 * seeFl[s] * 1e6;
      if (acc[au] < verlust) {   // Endsee: sein Zufluss erreicht das Meer nicht
        seeEnd[s] = 1; endN++;
        const a0 = acc[au]; let c = emp[au];
        while (c >= 0 && h[c] > 0) { acc[c] -= a0; if (emp[c] === c) break; c = emp[c]; }
      }
    }
    // Ziel jeder Zelle: die Meeres-Zelle, in die ihr Lauf mündet (zielMeer, −1: er endet im Endsee zielSee)
    const zielMeer = new Int32Array(N).fill(-1), zielSee = new Int32Array(N).fill(-1), endseeVon = new Int32Array(N).fill(-1);
    for (let c = 0; c < N; c++) if (see[c] >= 0 && seeEnd[see[c]]) endseeVon[c] = see[c];
    for (let k = 0; k < n; k++) {
      const i = ord[k];
      if (h[i] <= 0) { zielMeer[i] = i; continue; }
      if (endseeVon[i] >= 0) { zielSee[i] = endseeVon[i]; continue; }
      zielMeer[i] = zielMeer[emp[i]]; zielSee[i] = zielSee[emp[i]];
    }
    return Object.freeze({ S: Z.S, N, R: Z.R, F, d, A, cR: kcos(2 * d), idx: I, h, q, pM, tJ, voll, emp, acc, seeN, endN, zielMeer, zielSee, endseeVon });
  }
  // DAS Wasser-Gitter der Scheibe (je Aufruf neu gerechnet, ~0,8 s; der Leser hält es)
  function planetWasserGitter(S) { return wasserLauf(wasserZellen(S)); }
  // Adresse → Wasser: Wendland-gewichtete Abfluss-Menge (m³/s) und See-Tiefe (m) über die Zellen im Umkreis 2·d (stetig in der Adresse)
  function planetWasserR(W, x, y, z, aus) {
    const I = W.idx, K = I.K, ze = I.ze, kopf = I.kopf, li = I.liste, F = W.F, acc = W.acc, voll = W.voll, h = W.h, cR = W.cR, ir = 0.5 / W.d;
    const a = Math.floor((x + 1) / ze) + 1, b = Math.floor((y + 1) / ze) + 1, c = Math.floor((z + 1) / ze) + 1;
    let sw = 0, sq = 0, ss = 0;
    for (let dz = -1; dz <= 1; dz++) for (let dy = -1; dy <= 1; dy++) {
      const k0 = a + K * ((b + dy) + K * (c + dz));
      for (let e = kopf[k0 - 1], e1 = kopf[k0 + 2]; e < e1; e++) {
        const i = li[e], cc = x * F[3 * i] + y * F[3 * i + 1] + z * F[3 * i + 2]; if (cc < cR) continue;
        const t = acosF(cc) * ir; if (t >= 1) continue;
        const u = 1 - t, u2 = u * u, w = u2 * u2 * (4 * t + 1);
        sw += w; sq += w * acc[i]; ss += w * (voll[i] - h[i]);
      }
    }
    const o = aus || {}; o.qM3s = sw > 0 ? sq / sw / JAHR_S : 0; o.seeTiefeM = sw > 0 ? ss / sw : 0; o.gewicht = sw; return o;
  }

  // ── bau3: die Brücke (Kopf §6 oben) ──────────────────────────────────────────────────────────────────────
  const ORT_KLIMA = ['sommer', 'winter', 'sommerPhase', 'tagAmp', 'tagGipfel', 'jahrTage', 'spendeMm'];
  function pruefOrtGesetz(og) {
    if (!og || typeof og !== 'object') throw new Error('planetOrt: ortGesetz fehlt (K10)');
    if (!(og.kuehlungKJeM > 0)) throw new Error('planetOrt: ortGesetz.kuehlungKJeM fehlt (K10)');
    if (!Number.isFinite(og.meerUnterBasisM)) throw new Error('planetOrt: ortGesetz.meerUnterBasisM fehlt (K10)');
    if (!Array.isArray(og.regler) || !og.regler.length) throw new Error('planetOrt: ortGesetz.regler (LANDFORM_REGLER) fehlt (K10)');
    const kh = og.klimaHeute; if (!kh) throw new Error('planetOrt: ortGesetz.klimaHeute fehlt (K10)');
    for (const f of ORT_KLIMA) if (!Number.isFinite(kh[f])) throw new Error('planetOrt: ortGesetz.klimaHeute.' + f + ' fehlt (K10)');
  }
  // R5 EIN Jahr: das Jahr des Körpers ist das Jahr des Ort-Gesetzes (TEMPERATUR.jahrTage), sonst bricht der Ort beim Namen
  function pruefJahr(kp, og) {
    if (kp.jahrTage !== og.klimaHeute.jahrTage) throw new Error('planetOrt: koerper.jahrTage ' + kp.jahrTage + ' ist nicht das Jahr des Ort-Gesetzes ' + og.klimaHeute.jahrTage + ' (R5, K10)');
  }
  function reglerZeile(og, id) {
    for (let i = 0; i < og.regler.length; i++) if (og.regler[i].id === id) return og.regler[i];
    throw new Error('planetOrt: Regler "' + id + '" fehlt in ortGesetz.regler (K10)');
  }
  // Gegner 2 (Zahl §6): der Schlüssel eines Memos über das Ort-Gesetz trägt JEDES Feld, das ortRoh und planetAnker lesen — alle
  // Klima-Konstanten, Kühlung, Meer-Basis und die ganze Regler-Tafel (vorher fehlten die Regler: ein getauschtes Gesetz lieferte still
  // den Anker des alten). EINE Funktion für beide Memos.
  function ortGesetzSchluessel(og) {
    const kh = og.klimaHeute; let s = og.kuehlungKJeM + '|' + og.meerUnterBasisM;
    for (const f of ORT_KLIMA) s += '|' + kh[f];
    for (const r of og.regler) s += '|' + JSON.stringify(r);
    return s;
  }
  function klemm(r, v) { return v < r.min ? r.min : (v > r.max ? r.max : v); }
  // Lesart von Kontinentalität (km zur Küste, + landein) als Regler „land" (Entscheid §6: Küste um −0,2, Inneres 0,35–0,9, Meer bis −0,6)
  function landAus(kont) { return kont < 0 ? -0.2 + 0.4 * Math.max(-1, kont / 300) : -0.2 + 0.55 * glatt(0, 300, kont) + 0.55 * glatt(300, 2000, kont); }
  const _ankP = {}, _ankK = {}, _ankB = {}, _ankD = {};
  // B5 der Anker wird dort gesucht, wo er gelesen wird: im Band des Orts (ortRoh und der Faden lesen fuss 16), vorher fuss 40 — 1 von 30
  // Ankern lag bei fuss 16 im Meer. Und er trägt jede Größe, die als Verhältnis zu ihm reist (Spende, Krautschicht, Wald; ein Verhältnis
  // zu 0 ist tot: 5 von 30 Ankern ohne Wald, 2 ohne Spende) und das Klima der Heimat auf seiner wahren Höhe, wo sein Biom gelesen wird
  // (kein E: 4 von 30 Ankern lagen als Tundra auf Hochflächen, gesucht auf Meeres-Niveau) — und die Eis-Zeit der Heimat, 0: seit die
  // Bahn das Hochglazial trägt (Milanković, −6,1 K), lagen 9 von 100 Ankern unter dem Eis des Quartärs, und ihr Δ löschte jeden Findling
  const ANKER_FUSS_KM = 16;
  // Der Anker: der Ort, an dem die Konstanten des heutigen Ort-Gesetzes (Sommer/Winter am Meer) wahr sind — auf Land, Küste ≤ 300 km,
  // kein aktiver Rand näher als 500 km. Suche über 512 Fibonacci-Proben (~1 000 km Abstand), Wertung ((ΔS/4)² + (ΔW/6)²), dann drei
  // Runden 3×3-Verfeinerung zu 240 · 120 · 60 km. Bricht beim Namen, wenn kein Ort trägt (K10). Memo je (Plan, Zeit, Konstanten).
  // DIE TREPPE DER SUCHE (h2-12): 512 Proben trugen 2 986 von 3 000 Saaten des Spiels (Form `w-<12 hex>-<6 base36>`); die 14 ohne Ort
  // (0,47 %) verloren die ganze Reise — `reise` brach an ihrer Welt mit K10. Dieselbe Wertung sucht dichter (2 048 · 8 192 · 32 768
  // Proben), je NUR wenn die Stufe davor keinen Ort fand: eine Saat mit Ort bei 512 geht denselben Weg wie zuvor (bitgleich, ihre
  // Heimat liegt, wo sie lag), gemessen trug Stufe 2 alle 14 in je ≤ 427 ms. Trägt auch die dichteste keinen, bricht der Anker weiter.
  const ANKER_PROBEN = [512, 2048, 8192, 32768];
  function planetAnker(plan, zeitMa, og) {
    pruefOrtGesetz(og); pruefJahr(plan.koerper, og);
    return ankerAmSchluessel(plan, zeitMa, og, ortGesetzSchluessel(og));
  }
  // der Anker zum Schlüssel des Ort-Gesetzes, den der Aufrufer EINMAL baute (planetOrt: ein Schlüssel je Ort, nicht zwei — 2 378 Zeichen,
  // 14 µs je Bau; gemessen 29 von 76 µs je Ort der Gipfel-Suche, Karte 2 planet.kopplung.gegenwart#2)
  function ankerAmSchluessel(plan, zeitMa, og, schluessel) {
    const M = memoVon(plan); if (!M.anker) M.anker = new Map();
    const kh = og.klimaHeute, key = zeitMa + '|' + schluessel;
    if (M.anker.has(key)) return M.anker.get(key);
    const S = krusteScheibe(plan, zeitMa), R = S.R, G = planetKlimaGlobal(plan, zeitMa);   // die Stufe der Kruste (vor dem Schelf)
    const tMitte = 0.5 * (kh.sommer + kh.winter);
    let mitEis = false;   // die Stufe der Eis-Zeit (unten): erst der Weg wie zuvor, nur ein Anker unter dem Eis sucht neu
    const wert = (x, y, z) => {
      const tZ = G.T0 + G.T2 * (1.5 * y * y - 0.5); if (tZ - tMitte > 14 || tMitte - tZ > 14) return Infinity;   // Zone zuerst (ohne Punkt)
      const h = planetPunktR(S, x, y, z, ANKER_FUSS_KM, _ankP);
      if (!(h > 0) || _ankP.kont < 0 || _ankP.kont > 300 || (_ankP.randArt === RAND_ART.konvergent && _ankP.randAbstandKm < 500) || _ankP.orogenAktiv) return Infinity;
      planetKlimaR(S, x, y, z, -1, _ankK, _ankP);
      if (!(_ankK.abflussMm > 0)) return Infinity;
      pflanzenDeckung(_ankK.tJahrC, _ankK.niederschlagMm, _ankD); if (!(_ankD.decke > 0) || !(_ankD.wald > 0)) return Infinity;
      planetBiom(_ankK, h, _ankB); if (_ankB.hauptklasse === 4) return Infinity;
      if (mitEis && eisZeitY(plan, y, _ankK.tJahrC, G) === 1) return Infinity;   // die Heimat trägt kein Eis des Quartärs (ORT_HEIMAT eis 0)
      const hk = _ankP.hoeheKm > 0 ? _ankP.hoeheKm : 0, dS = (_ankK.tSommerC + KLIMA.lapse * hk - kh.sommer) / 4, dW = (_ankK.tWinterC + KLIMA.lapse * hk - kh.winter) / 6;
      return dS * dS + dW * dW;
    };
    let best = Infinity, bx = 0, by = 0, bz = 0;
    const tb = new Float64Array(6);
    const suche = () => {
      best = Infinity; bx = 0; by = 0; bz = 0;
      for (let s = 0; s < ANKER_PROBEN.length && best === Infinity; s++) { const N = ANKER_PROBEN[s], F = fib(N);
        for (let i = 0; i < N; i++) { const v = wert(F[3 * i], F[3 * i + 1], F[3 * i + 2]); if (v < best) { best = v; bx = F[3 * i]; by = F[3 * i + 1]; bz = F[3 * i + 2]; } } }
      if (best === Infinity) throw new Error('planetAnker: kein Ort trägt die heutigen Konstanten (Land, Küste ≤ 300 km, kein aktiver Rand < 500 km, Spende, Wuchs, kein E' + (mitEis ? ', kein Eis des Quartärs' : '') + ') (K10)');
      for (let runde = 0; runde < 3; runde++) {
        tangente(bx, by, bz, tb); const sch = (240 >> runde) / R; let nx = bx, ny = by, nz = bz;
        for (let a = -1; a <= 1; a++) for (let c = -1; c <= 1; c++) {
          if (!a && !c) continue;
          let x = bx + sch * (a * tb[0] + c * tb[3]), y = by + sch * (a * tb[1] + c * tb[4]), z = bz + sch * (a * tb[2] + c * tb[5]); const l = Math.sqrt(x * x + y * y + z * z); x /= l; y /= l; z /= l;
          const v = wert(x, y, z); if (v < best) { best = v; nx = x; ny = y; nz = z; }
        }
        bx = nx; by = ny; bz = nz;
      }
    };
    // DIE STUFE DER EIS-ZEIT (wie die Treppe der Proben): der Anker geht den Weg wie zuvor — eine Heimat ohne Eis liegt Bit für Bit,
    // wo sie lag (das Wahl-Kriterium in jeder Probe verlegte den Anker des Spiels, −50,51° → −43,38°: seine grobe Probe lag unter dem
    // Eis, nicht er). Trägt der gefundene Anker die Eis-Zeit, sucht dieselbe Wertung neu, jede Probe unter dem Eis fällt.
    suche();
    planetPunktR(S, bx, by, bz, ANKER_FUSS_KM, _ankP); planetKlimaR(S, bx, by, bz, -1, _ankK, _ankP);
    if (eisZeitY(plan, by, _ankK.tJahrC, G) === 1) { mitEis = true; suche(); }
    const bl = planetBreiteLaenge(bx, by, bz, new Float64Array(2)), breite = bl[0], laenge = bl[1];
    const sb = ksin(breite), cb = kcos(breite), sl = ksin(laenge), cl = kcos(laenge);
    planetPunktR(S, bx, by, bz, ANKER_FUSS_KM, _ankP); planetKlimaR(S, bx, by, bz, -1, _ankK, _ankP);
    const hk = _ankP.hoeheKm > 0 ? _ankP.hoeheKm : 0;
    const A = Object.freeze({ breite, laenge, zeitMa, wertung: best, auf: Object.freeze([bx, by, bz]), ost: Object.freeze([-sl, 0, cl]), nord: Object.freeze([-sb * cl, cb, -sb * sl]),
      sommerC: _ankK.tSommerC + KLIMA.lapse * hk, winterC: _ankK.tWinterC + KLIMA.lapse * hk, kuesteKm: _ankP.kont, randKm: _ankP.randAbstandKm, randArt: _ankP.randArt });
    M.anker.set(key, A); return A;
  }
  // Würfel-Karte um den Anker: Fläche 0 hat den Anker in der Mitte; Spiel-x = Ost, Spiel-z = Süd (rechtshändig mit y oben).
  // Winkeltreue Würfel-Abbildung: Richtung = norm(n + tan(ξ/R)·u + tan(η/R)·v) — längs der Achsen durch den Anker ist ξ die wahre
  // Bogenlänge. Flächen: 0 auf · 1 Ost · 2 gegenüber · 3 West · 4 Süd · 5 Nord.
  function flaechenRahmen(anker, f, o) {
    const a = anker.auf, e = anker.ost, n = anker.nord;
    const sued = [-n[0], -n[1], -n[2]];
    const B = [a, e, sued];
    const T = [[[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[0, 1, 0], [-1, 0, 0], [0, 0, 1]], [[-1, 0, 0], [0, -1, 0], [0, 0, 1]],
      [[0, -1, 0], [1, 0, 0], [0, 0, 1]], [[0, 0, 1], [0, 1, 0], [-1, 0, 0]], [[0, 0, -1], [0, 1, 0], [1, 0, 0]]][f];
    if (!T) throw new Error('planetFlaeche: flaeche 0..5 (K10)');
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[3 * r + c] = T[r][0] * B[0][c] + T[r][1] * B[1][c] + T[r][2] * B[2][c];
    return o;
  }
  const _fr = new Float64Array(9);
  function tanK(x) { return ksin(x) / kcos(x); }
  function planetFlaeche(plan, anker, flaeche, xiM, etaM, aus3) {
    if (!anker || !anker.auf) throw new Error('planetFlaeche: anker fehlt (K10)');
    const R = plan.R * 1000, o = aus3 || new Float64Array(3); flaechenRahmen(anker, flaeche, _fr);
    const tu = tanK(xiM / R), tv = tanK(etaM / R);
    let x = _fr[0] + tu * _fr[3] + tv * _fr[6], y = _fr[1] + tu * _fr[4] + tv * _fr[7], z = _fr[2] + tu * _fr[5] + tv * _fr[8];
    const l = Math.sqrt(x * x + y * y + z * z); o[0] = x / l; o[1] = y / l; o[2] = z / l; return o;
  }
  function planetKarteVon(plan, anker, x, y, z, aus) {
    if (!anker || !anker.auf) throw new Error('planetKarteVon: anker fehlt (K10)');
    const R = plan.R * 1000, o = aus || {};
    let bf = 0, bd = -2;
    for (let f = 0; f < 6; f++) { flaechenRahmen(anker, f, _fr); const d = x * _fr[0] + y * _fr[1] + z * _fr[2]; if (d > bd) { bd = d; bf = f; } }
    flaechenRahmen(anker, bf, _fr);
    o.flaeche = bf; o.xiM = R * katan2(x * _fr[3] + y * _fr[4] + z * _fr[5], bd); o.etaM = R * katan2(x * _fr[6] + y * _fr[7] + z * _fr[8], bd);
    return o;
  }
  // Die Brücke: was gelaende-core für seine Großform liest, am Ort (breite, laenge) zur Zeit der Scheibe.
  const _orP = {}, _orK = {}, _orB = {};
  // R2 der Ort als Differenz zur Heimat: delta = Ort − Anker (t = 0, dieselbe Funktion am Anker gerechnet), die Spende als Verhältnis;
  // am Anker ist jedes Feld +0 (x − x) und das Verhältnis 1 — die Heimat bleibt byte-gleich ohne Bedingung. Kein Aufrufer rechnet Δ nach.
  // Die Jahres-Phase reist als Δ wie jede Größe (Reise K): 0, wo der Sommer des Orts in der Phase der Heimat liegt, sonst 0,5 — ein
  // Leser, der die absolute Phase läse, gäbe einer Heimat mit Süd-Anker den Sommer im Winter.
  const ORT_DELTA_WETTER = ['windX', 'windZ', 'regenQuote', 'sturmQuote', 'nebelQuote'];
  // Reise, Welle 3: der Wuchs des Orts reist als Verhältnis zum Anker wie die Spende — am Anker genau 1 (x / x). Trägt der Anker
  // selbst nichts (0), fehlt das Maß: das Verhältnis ist 1, der Wuchs der Heimat gilt (immer endlich — der Ort reist als JSON).
  const ORT_WUCHS = ['decke', 'wald'];
  // DIE EIS-ZEIT DES ORTS (Karte 2 planet.kopplung.gegenwart): fiel das Jahresmittel des Orts in einer Zeit des Quartärs (`EIS_ZEITEN`,
  // Ma: heute, das letzte Hochglazial, 0,1 … 2,6 Ma) unter die Eis-Linie (KLIMA.tEisC −10 °C, North 1975), trug ihn das Eis — 1, sonst 0.
  // Das Jahresmittel ist das des Orts (planetKlimaR tJahrC: Land, Meer, Luft und Höhe), je Zeit um den Gang der Zone verschoben
  // (T0 + T2·P2 der Energie-Bilanz zur Zeit t gegen die Zeit des Orts). Vorher las sie nur die Breite gegen die Eisgrenze der Zone (74,4°):
  // Hochland und Kontinent-Inneres unter −10 °C trugen kein Eis, 377 von 2 000 Land-Orten. Fehlt das Jahresmittel, wirft sie beim Namen.
  // Sie reist als Δ zum Anker wie jede Größe (am Anker +0); der Leser ist der Findling (Stamm `_rockGeologyClass`: der Erratiker liegt,
  // wo das Eis ihn ablud). Die Heimat trägt kein Eis (gelaende-core ORT_HEIMAT eis 0): der Anker wird nur dort gesucht, wo die Zeiten
  // ihn nie unter die Eis-Linie trugen (`eisZeitY` in `ankerAmSchluessel`, dasselbe Gesetz) — sonst stünde Δ ≤ 0 an jedem Ort der Welt.
  const EIS_ZEITEN = Object.freeze([0, -0.02, -0.1, -0.5, -1, -2, -2.6]);
  function eisZeitY(plan, y, tJahrC, G0) {   // y = sin Breite, G0 = die Energie-Bilanz zur Zeit des Orts
    const p2 = 1.5 * y * y - 0.5, ab = tJahrC - (G0.T0 + G0.T2 * p2);
    for (const t of EIS_ZEITEN) { const G = planetKlimaGlobal(plan, t); if (G.T0 + G.T2 * p2 + ab < KLIMA.tEisC) return 1; }
    return 0;
  }
  function ortEisZeit(plan, breite, tJahrC, zeitMa) {
    if (!Number.isFinite(tJahrC) || !Number.isFinite(zeitMa)) throw new Error('ortEisZeit: das Jahresmittel des Orts oder seine Zeit fehlt (K10)');
    return eisZeitY(plan, ksin(breite), tJahrC, planetKlimaGlobal(plan, zeitMa));
  }
  function ortKopie(o) { return { wildnis: Object.assign({}, o.wildnis), meer: Object.assign({}, o.meer), klima: Object.assign({}, o.klima), wetter: Object.assign({}, o.wetter),
    wuchs: Object.assign({}, o.wuchs), eis: Object.assign({}, o.eis) }; }
  // der Anker der Heimat und sein roher Ort, EIN Memo je Schlüssel: { anker, roh }
  function ortAnkerRoh(plan, og, schluessel) {
    const M = memoVon(plan); if (!M.ortAnker) M.ortAnker = new Map();
    let a = M.ortAnker.get(schluessel); if (a) return a;
    const A = ankerAmSchluessel(plan, 0, og, schluessel);
    a = { anker: A, roh: ortKopie(ortRoh(planetScheibe(plan, 0), A.breite, A.laenge, og, {}, plan, A)) }; M.ortAnker.set(schluessel, a); return a;
  }
  // DIE HEIMAT EINES ANDEREN KÖRPERS (Karte 2 planet.kopplung.bahn-klima#2): `heimat` (optional) ist der Plan, dessen Anker die Welt
  // trägt — derselbe Samen (dieselbe Geografie), ein anderer Körper (Neigung, Tag). Das Δ misst den Ort des Körpers gegen den Anker
  // der HEIMAT: vorher maß es gegen den eigenen Anker, und der lag dort, wo der fremde Körper das Klima der Heimat trägt — jede
  // Neigung antwortete an der Heimat mit der Erd-Spanne. Ohne `heimat` ist sie der eigene Plan, Bit für Bit wie zuvor.
  function heimatPlan(plan, heimat, og) {
    if (heimat === undefined || heimat === plan) return plan;
    if (!heimat || heimat.k !== plan.k) throw new Error('planetOrt: heimat ist kein Plan desselben Samens (K10)');
    pruefJahr(heimat.koerper, og); return heimat;
  }
  function planetOrt(S, breite, laenge, og, aus, heimat) {
    pruefScheibe(S); pruefOrtGesetz(og); pruefJahr(S.plan.koerper, og);
    const hp = heimatPlan(S.plan, heimat, og);
    const H = ortAnkerRoh(hp, og, ortGesetzSchluessel(og)), a = H.roh, o = ortRoh(S, breite, laenge, og, aus || {}, hp, H.anker);
    const d = (o.delta && o.delta.wildnis) ? o.delta : { wildnis: {}, meer: {}, klima: {}, wetter: {}, wuchs: {} };
    if (!d.wuchs) d.wuchs = {};
    for (const id in o.wildnis) d.wildnis[id] = o.wildnis[id] - a.wildnis[id];
    d.meer.waterLevelM = o.meer.waterLevelM - a.meer.waterLevelM;
    // DER JAHRESZEITEN-VERTRAG: das Δ des Jahres-Gangs wird zur selben ZEIT des Jahres genommen, nie am selben Namen — der Ort zur
    // warmen Zeit des Ankers gegen dessen Sommer, zur kalten gegen dessen Winter (bei Gegen-Phase ist das der Winter des Orts). Der
    // Leser bildet Heimat + Δ; „Sommer“ heißt, was daraus wärmer ist, und die Phase folgt ihm (Δ 0 oder 0,5): Spanne ≥ 0 an jedem
    // Ort. Vorher reiste Sommer − Sommer und Winter − Winter: die Rest-Spanne des Ankers (roh − Heimat, bis +1,1 K) zog in den Tropen
    // den Sommer unter den Winter (46 von 1 814 Land-Zielen, gelaende-core `schneePegel` las „friert immer“) und sprang am Äquator.
    // DIE SPANNE REIST ALS VERHÄLTNIS (Karte 2 planet.kopplung.bahn-klima#2): das Mittel des Gangs reist als Differenz, seine halbe
    // Spanne als Verhältnis zu der des Ankers (wie die Spende, `spendeVerh`) — der Ort trägt die Spanne der Heimat × r, r = Spanne
    // des Orts ÷ Spanne des Ankers. Die Einstrahlung, die den Gang treibt, trägt an jeder Breite (auch jenseits der Polarkreise)
    // S0·sin φ·sin ε (die Differenz der Tagesmittel zur Sonnwende, Berger 1978) — ohne Neigung 0, bei 45° das 1,78-Fache der Erde;
    // am Äquator (sin φ = 0) kein Gang: dort trug die Differenz den Rest des Ankers (0,27 K, Phase 0,5), das Verhältnis trägt 0.
    // Vorher reiste die Spanne als Differenz: der Rest des Ankers (Spanne der Heimat − Spanne des Ankers, an manchen Saaten 13 K)
    // blieb jedem Körper — Neigung 0 trug an den 20 Saaten der Station bis 63 % der Spanne mit dem Körper der Erde.
    const kh = og.klimaHeute, gleich = o.klima.sommerPhase === a.klima.sommerPhase;
    const oW = gleich ? o.klima.sommer : o.klima.winter, oK = gleich ? o.klima.winter : o.klima.sommer;
    // DIE HEIMAT OHNE JAHRES-GANG (kosmos-bahn-3): trägt der Anker keine Spanne (ein Körper ohne Neigung auf runder Bahn ist seine
    // eigene Heimat — eine gültige Welt), hat das Verhältnis keinen Nenner; dann reist die halbe Spanne des Orts ABSOLUT gegen die 0
    // des Ankers (Δ = halbe Spanne des Orts): die Heimat trägt die Spanne des Ort-Gesetzes, jeder Ort dazu seine eigene. Eine
    // negative halbe Spanne des Ankers widerspricht dem Vertrag (Sommer heißt der wärmere) und bleibt ein Wurf.
    const aHalb = 0.5 * (a.klima.sommer - a.klima.winter), oHalb = 0.5 * (oW - oK);
    if (!(aHalb >= 0)) throw new Error('planetOrt: der Anker der Heimat trägt eine negative halbe Spanne (' + aHalb + ' K) — Sommer heißt der wärmere');
    const dMitte = 0.5 * (oW + oK) - 0.5 * (a.klima.sommer + a.klima.winter), dSpanne = aHalb > 0 ? 0.5 * (kh.sommer - kh.winter) * (oHalb / aHalb - 1) : oHalb;
    const dWarm = dMitte + dSpanne, dKalt = dMitte - dSpanne;
    if (kh.sommer + dWarm >= kh.winter + dKalt) { d.klima.sommer = dWarm; d.klima.winter = dKalt; d.klima.sommerPhase = 0; }
    else {
      d.klima.sommer = (kh.winter + dKalt) - kh.sommer; d.klima.winter = (kh.sommer + dWarm) - kh.winter; d.klima.sommerPhase = 0.5;
      while (kh.sommer + d.klima.sommer < kh.winter + d.klima.winter) d.klima.winter -= 1e-12;   // die Rundung von Heimat + Δ trägt die Spanne nie unter 0
    }
    d.klima.tagAmp = o.klima.tagAmp - a.klima.tagAmp;
    d.klima.spendeVerh = a.klima.spendeMm !== 0 ? o.klima.spendeMm / a.klima.spendeMm : (o.klima.spendeMm === 0 ? 1 : Infinity);
    for (const f of ORT_DELTA_WETTER) d.wetter[f] = o.wetter[f] - a.wetter[f];
    for (const f of ORT_WUCHS) d.wuchs[f] = a.wuchs[f] > 0 ? o.wuchs[f] / a.wuchs[f] : 1;
    d.eis = { zeit: o.eis.zeit - a.eis.zeit };
    // die Krater der Kachel trägt das Δ nicht: sie sind eine Funktion des Teils (`kraterDesOrts`, B17)
    o.delta = d; return o;
  }
  // ortRoh liest den Anker der Heimat `hp`, den sein Aufrufer am Schlüssel des Ort-Gesetzes fand (planetOrt, ortAnkerRoh)
  function ortRoh(S, breite, laenge, og, aus, hp, anker) {
    const plan = S.plan, kp = plan.koerper, kh = og.klimaHeute, R = S.R;
    const S0 = planetScheibe(hp, 0);
    const sv = 0.0065 / og.kuehlungKJeM;                                   // Stauchung: gelesen aus dem Ort-Gesetz, nie gesetzt
    const o = aus || {};
    planetPunkt(S, breite, laenge, 16, _orP);                    // Band ≥ 32 km (K8): fuss 16 km
    const K = planetKlima(S, breite, laenge, -1, _orK, _orP), B = planetBiom(K, _orP.hoeheM, _orB);
    const hk = _orP.hoeheKm > 0 ? _orP.hoeheKm : 0, sued = breite < 0;
    o.anker = { breite: anker.breite, laenge: anker.laenge, zeitMa: 0, ost: anker.ost, nord: anker.nord };
    // Wildnis-Regler, geklemmt auf ihre Zeile in LANDFORM_REGLER (Abbildung §6). Nur was der Ort trägt, reist: kontinentLambda,
    // schichtDicke und hartAnteil standen hier als def der Heimat — Δ ≡ 0 per Bau an jedem Ort (Zensus e217, e222, e223: FÄLLT); ein
    // fehlendes Δ liest ortErbgut des Gelände-Kerns als den Wert der Heimat, dieselbe Zahl
    const rL = reglerZeile(og, 'land'), rH = reglerZeile(og, 'hoehe'), rRL = reglerZeile(og, 'rauhLambda');
    const rTr = reglerZeile(og, 'trog'), rKs = reglerZeile(og, 'ks'), rTa = reglerZeile(og, 'tafel');
    const st = _orP.orogenStaerke, tJs = K.tJahrC + KLIMA.lapse * hk;
    const lam = rRL.min + (rRL.max - rRL.min) * glatt(0, 400, _orP.orogenAlterMa);
    const schAlter = _orP.scholle >= 0 ? plan.schollen[8 * _orP.scholle + 4] : 0;
    // ks liest die Konvergenz JEMALS: die aktive Grenze (konv) oder das Gebirge, das sie hinterließ — orogenStaerke ist Orogen der
    // aktiven Grenze ODER Gedächtnis der Nähte und erloschenen aktiven Ränder (punktRoh §6); vorher las ks nur die Grenze von heute,
    // 172 von 356 Gipfeln > 2 km auf Nähten trugen ks der Ebene. Ein Gebirge ohne Konvergenz kennt das Gesetz nicht: st = 0 ⇒ ks wie vorher
    const konv = konvergenzJemals(_orP);   // st = _orP.orogenStaerke
    o.wildnis = {
      land: klemm(rL, landAus(_orP.kont)),
      hoehe: klemm(rH, 0.6 + 1.0 * st),
      rauhLambda: klemm(rRL, rRL.def + (lam - rRL.def) * glatt(0.05, 0.3, st)),
      trog: klemm(rTr, glatt(16, -2, tJs)),
      ks: klemm(rKs, 3 + 12 * konv),
      tafel: klemm(rTa, glatt(400, 1500, _orP.randAbstandKm) * glatt(1500, 3500, schAlter)),
      // DIE FALTUNG (Karte 2 planet.geologie.gebirge#1): die Bänke falten, wo die Kruste gestaucht wurde — orogenStaerke trägt das aktive
      // Gebirge UND das Gedächtnis der Nähte (eine Falte bleibt gefaltet, wenn das Gebirge erlischt); ab 400 m Gebirgs-Hub (st 0,08) die
      // volle Faltung, unter 50 m (st 0,01) keine. Der Kraton ohne Orogen trägt 0: flach lagernde Tafel wie die Heimat.
      // Kein Regler der Landform: das Feld der Geologie des Orts (gelaende-core ORT_GEOLOGIE, 0 … 1 — glatt trägt den Rand selbst).
      faltung: glatt(0.01, 0.08, st),
    };
    o.krusteAlterMa = schAlter;   // das Alter der Scholle — der Kraton der Station gebirge#1 (> 1 500 Ma, wie `tafel`)
    // das Meer der Zeit: das Becken (meerKm, 10-Ma-Fächer) und das Eis der Bahn (planetKlimaGlobal meerGlazialM, Erd-Meter) — beide in der
    // Stauchung des Ort-Gesetzes; heute ist das Eis 0 (dieselben Bytes)
    const G = planetKlimaGlobal(plan, S.zeitMa);
    // das Meer der Jahre: der Anstieg der Treibhaus-Drift (G.meerTreibhausM) in derselben Summe; `versatzErdM` ist das Meer der Zeit über
    // dem der Scheibe in Erd-Metern — die Küste der Zeit liest es (planetKuesteDerZeit)
    const versatz = G.meerGlazialM + G.meerTreibhausM;
    o.meer = { waterLevelM: -og.meerUnterBasisM + sv * (S.meerKm - S0.meerKm) * 1000 + sv * versatz, versatzErdM: versatz };
    // der Jahres-Gang am Meer: die Luft zum Sonnen-Hoch und zum Sonnen-Tief der Halbkugel. „Sommer“ ist die WÄRMERE der beiden und
    // trägt ihre Phase — wo die Winter-Advektion die Spanne dreht (Tropen, roh bis −0,39 K), liegt der Sommer des Orts im Sonnen-Tief
    const tHoch = K.tSommerC + KLIMA.lapse * hk, tTief = K.tWinterC + KLIMA.lapse * hk, warmHoch = tHoch >= tTief;
    o.klima = { sommer: warmHoch ? tHoch : tTief, winter: warmHoch ? tTief : tHoch,
      sommerPhase: sued === warmHoch ? (kh.sommerPhase + 0.5) % 1 : kh.sommerPhase, tagAmp: 0.5 * K.tagAmpC, tagGipfel: kh.tagGipfel, jahrTage: kp.jahrTage, spendeMm: K.abflussMm };
    o.auftrieb = K.auftrieb;
    // die Luft der Zeit (stoffe#6, `sauerstoffGeschichte`): O₂ in PAL, der Sprung und die Bändereisen des Plans
    { const g = sauerstoffGeschichte(plan); o.atmo = { o2Pal: sauerstoffPal(plan, S.zeitMa), sprungMa: g.sprungMa, baendereisenLagen: g.baendereisenLagen }; }
    o.regenMm = K.niederschlagMm;   // der Niederschlag des Orts in Erd-mm im Jahr (stoffe#5: das Lee einer Rodung gegen den Gegenlauf)
    const aphi = breite < 0 ? -breite : breite, v = (aphi - 1.7 * G.zellBreite) / (0.4 * G.zellBreite);
    const wl = Math.sqrt(K.windOst * K.windOst + K.windNord * K.windNord);
    o.wetter = { windX: wl > 1e-9 ? -K.windOst / wl : 0, windZ: wl > 1e-9 ? K.windNord / wl : 0,   // wohin der Wind weht, Spiel-(x Ost, z Süd)
      regenQuote: K.niederschlagMm / (K.niederschlagMm + 900),   // gesetzt
      // klima-kontinent: der Sturm ist Wind UND Regen (WX_GESETZ sturm.rain 1) — sein Regen fällt nach demselben Relief wie der
      // Niederschlag (Sperre · Föhn · Hub, K.relief; ohne Anstieg luvwärts genau 1). Der Nebel ist der Anteil der regenfreien Zeit
      // (K.nebel: Küstenluft, Auftrieb, Feuchte) — wetterAt verschiebt mit seinem Δ die Stufe des Nebels.
      sturmQuote: (0.03 + 0.25 * (v * v < 40 ? kexpS(-v * v) : 0)) * K.relief, nebelQuote: K.nebel };
    o.biom = { koeppen: B.koeppen, hauptklasse: B.hauptklasse, biom: B.biom };
    o.eis = { zeit: ortEisZeit(plan, breite, K.tJahrC, S.zeitMa) };   // das Eis des Quartärs liest das Jahresmittel des Orts
    // der Wuchs, den das Klima des Orts trägt — die stetige Form des Bioms, dieselbe Rechnung wie die Farbe des Atlas (`pflanzenDeckung`)
    pflanzenDeckung(K.tJahrC, K.niederschlagMm, _pd); o.wuchs = { decke: _pd.decke, wald: _pd.wald };
    // der Kohlenstoff der Pflanzen aus demselben Klima und demselben Wald (stoffe#3, `pflanzenKohlenstoff`)
    o.kohlenstoff = pflanzenKohlenstoff(K.tJahrC, K.niederschlagMm, _pd.wald);
    // die Säge der Luft seiner Halbkugel (stoffe#4, `co2Saege`: EINE Rechnung je Plan und Zeit)
    const C2 = co2Saege(S); o.co2 = { saegePpm: sued ? C2.suedPpm : C2.nordPpm };
    // DIE FRAGE BINDET DIE KOSTEN (Karte 2 planet.kopplung.gegenwart#2): hier standen Leit-Stützen 9×9 über 64 km — 81 von 83
    // planetPunktR je Ort (96 % der Punkt-Zeit), gelesen von keinem Leser (der Faden gibt delta.leit nie zurück, gelaende-core liest
    // sie nie). Sie fallen ganz; wer die Höhe neben dem Ort braucht, fragt planetPunktR an planetFlaeche selbst.
    o.vulkan = { art: _orP.vulkanArt, abstandKm: _orP.vulkanAbstandKm, alterMa: _orP.vulkanAlterMa,
      foerderKm3Ma: _orP.vulkanAktiv ? (_orP.vulkanArt === VULKAN_ART.hotspot ? 8 : 0.6) : 0 };   // dieselbe Regel wie planetVulkane
    o.rand = { art: _orP.randArt, abstandKm: _orP.randAbstandKm, rateCmA: _orP.randRateCmA };
    o.stauchung = sv;
    streichenAmOrt(S, breite, laenge, reglerZeile(og, 'streichC'), o.wildnis);
    return o;
  }
  // DAS STREICHEN DES ORTS (Karte 2 planet.geologie.platten#1): der Gürtel streicht quer zum Gefälle seiner Gebirgs-Höhe (tGeb =
  // max(Orogen, Gedächtnis)), gelesen an drei Punkten der Hülle (Schritt 30 km, Ost und Nord; die Hülle ist der Regenschatten-Leser,
  // kein Relief-Punkt: ort.frage.punkte bleibt 2). Die Streckung m wächst mit dem Gefälle — die Flanke des Keils trägt die Falten
  // (kritischer Keil, Davis, Suppe & Dahlen 1983: Oberflächen-Neigung 1–4° in Falten-Überschiebungs-Gürteln), der Kern mit Gefälle 0
  // und das Kraton ohne Gebirge bleiben isotrop. 1 km je 100 km ⇒ m = 1 (gesetzt; geeicht am Band der realen Regionen, gelaende-core
  // `grossform`). Der Tensor reist als m·(cos 2θ, sin 2θ) des Streichens, Spiel-x Ost, Spiel-z Süd.
  const STREICHEN = Object.freeze({ schrittKm: 30, gefaelleJeStreckung: 0.01 });
  const _stR = new Float64Array(3);
  function gebirgeHuelle(S, breite, laenge) { planetRichtung(breite, laenge, _stR); punktKern(S, _stR[0], _stR[1], _stR[2], 400, true); return PK.tGeb; }
  function streichenAmOrt(S, breite, laenge, zeile, wildnis) {
    const d = STREICHEN.schrittKm, R = S.R, cb = Math.max(0.05, kcos(breite));
    const h0 = gebirgeHuelle(S, breite, laenge), hO = gebirgeHuelle(S, breite, laenge + d / (R * cb)), hN = gebirgeHuelle(S, breite + d / R, laenge);
    const gx = (hO - h0) / d, gz = -(hN - h0) / d, g2 = gx * gx + gz * gz;   // das Gefälle im Spiel-Rahmen (z Süd)
    if (!(g2 > 0)) { wildnis.streichC = 0; wildnis.streichS = 0; return; }
    const m = Math.min(zeile.max, Math.sqrt(g2) / STREICHEN.gefaelleJeStreckung);
    // das Streichen steht senkrecht zum Gefälle: 2θ_t = 2θ_g + 180° ⇒ (cos, sin) wechseln das Vorzeichen
    wildnis.streichC = -m * (gx * gx - gz * gz) / g2; wildnis.streichS = -m * 2 * gx * gz / g2;
  }

  // DER GROSS-TERM (Entscheid 28.11.: die Planeten-Höhe wird der Groß-Term der lokalen Welt — Karte 2 planet.geologie.platten#1 und
  // gebirge#1 an EINER Wurzel): die Höhe des Planeten (planetPunktR, fuss 16 — dasselbe Band wie der Ort) auf einem Gitter um den Ort im
  // Spiel-Rahmen (x Ost, z Süd; die winkeltreue Fläche 0 wie planetFlaeche: Richtung = auf + tan(x/R)·Ost + tan(z/R)·Süd), gegen die
  // Mitte, in Spiel-Metern der Stauchung des Ort-Gesetzes (s_v · Erd-m — dieselbe Zahl, mit der das Meer des Orts reist). Gemessen
  // (Saat anazh-realm-seed): Spanne der Region 100 × 100 km am Gebirgs-Kern 3,8–9,1 km Erd = 226–534 m Spiel; im Kreis 50 km um 51
  // Land-Orte Hub über die Mitte P90 30 m, max 168 m, Senke P10 −109 m. Einmal je Geburt (65 × 65 Punkte zu 4 km = ±128 km; das Band
  // ≥ 32 km trägt 8 Punkte je Welle), gelesen von gelaende-core `grossTerm` (bikubisch, C¹) — nie je Punkt im Takt. Die Werte auf
  // 1 cm gerundet: das Feld reist als JSON, Wirt und Faden lesen dieselben Zahlen.
  const GROSS = Object.freeze({ schrittKm: 4, halb: 32, fussKm: 16 });
  const _grP = {};
  function planetGrossFeld(S, breite, laenge, sv) {
    pruefScheibe(S);
    if (!(sv > 0) || !Number.isFinite(sv)) throw new Error('planetGrossFeld: die Stauchung des Ort-Gesetzes fehlt (' + sv + ') (K10)');
    const R = S.R, sb = ksin(breite), cb = kcos(breite), sl = ksin(laenge), cl = kcos(laenge);
    const ax = cb * cl, ay = sb, az = cb * sl, ox = -sl, oz = cl, sx = sb * cl, sy = -cb, sz = sb * sl;   // auf · Ost · Süd (= −Nord)
    const n = 2 * GROSS.halb + 1, h = new Array(n * n), h0 = planetPunktR(S, ax, ay, az, GROSS.fussKm, _grP);
    for (let j = 0; j < n; j++) {
      const tv = tanK(((j - GROSS.halb) * GROSS.schrittKm) / R);
      for (let i = 0; i < n; i++) {
        const tu = tanK(((i - GROSS.halb) * GROSS.schrittKm) / R);
        let x = ax + tu * ox + tv * sx, y = ay + tv * sy, z = az + tu * oz + tv * sz; const l = Math.sqrt(x * x + y * y + z * z); x /= l; y /= l; z /= l;
        h[j * n + i] = Math.round((planetPunktR(S, x, y, z, GROSS.fussKm, _grP) - h0) * sv * 100) / 100;
      }
    }
    return { schrittM: GROSS.schrittKm * 1000, n, h };
  }

  // G3.2 die Terme des zuletzt gerechneten Punkts (planetPunktR davor), für die Linse, die den Täter eines Sprungs nennt
  function terme(o) { o.boden = PK.tBoden; o.profil = PK.tProfil; o.mantel = PK.tMantel; o.schablone = PK.tSchablone; o.trapp = PK.tTrapp; o.orogen = PK.tOro; o.gedaechtnis = PK.tMem; o.gebirge = PK.tGeb; o.kegel = PK.tKegel; o.nachklang = PK.tNk; return o; }
  // R3 der Ort desselben Krusten-Materials zur Zeit t1: Kruste (Profil-Gewicht > 0) fährt mit ihrer Scholle, Boden einer Kontinent-Platte mit
  // deren Bezugs-Scholle, Ozean-Boden mit seiner Ozean-Platte — p(t1) = q(t1)·q(t0)⁻¹·p(t0), dieselbe Spur wie die Kegel. Ozean-Boden, der
  // bei t1 noch nicht entstanden war (t1 < t0 − Alter), existiert nicht.
  const _oz3 = new Float64Array(3), _ozA = new Float64Array(4), _ozB = new Float64Array(4), _ozI = new Float64Array(4), _ozR = new Float64Array(4), _ozP = {};
  function planetOrtDerZeit(plan, breite, laenge, t0, t1, aus) {
    if (!plan || !plan.lage) throw new Error('planetOrtDerZeit: plan fehlt (K10)');
    abschnittIndex(plan, t1);
    const S0 = planetScheibe(plan, t0), o = aus || {};
    planetRichtung(breite, laenge, _oz3); planetPunktR(S0, _oz3[0], _oz3[1], _oz3[2], 40, _ozP);
    let kont, ref;
    if (_ozP.scholle >= 0) { kont = true; ref = _ozP.scholle; }
    else if (_ozP.platte < S0.nG) { kont = true; ref = S0.abschnitt.mList[S0.abschnitt.mStart[_ozP.platte]]; }
    else { kont = false; ref = _ozP.platte - S0.nG; }
    o.scholle = _ozP.scholle; o.platte = _ozP.platte; o.kruste = _ozP.kruste;
    if (_ozP.scholle < 0 && t1 < t0 - _ozP.ozeanAlterMa) { o.existiert = false; o.breite = NaN; o.laenge = NaN; return o; }
    if (kont) { lageScholle(plan, ref, t0, _ozA, 0); lageScholle(plan, ref, t1, _ozB, 0); } else { lageOzean(plan, ref, t0, _ozA, 0); lageOzean(plan, ref, t1, _ozB, 0); }
    _ozI[0] = -_ozA[0]; _ozI[1] = -_ozA[1]; _ozI[2] = -_ozA[2]; _ozI[3] = _ozA[3];
    qMul(_ozB, 0, _ozI, 0, _ozR, 0); qDreh(_ozR, 0, _oz3[0], _oz3[1], _oz3[2], _oz3, 0);
    const l = Math.sqrt(_oz3[0] * _oz3[0] + _oz3[1] * _oz3[1] + _oz3[2] * _oz3[2]);
    o.existiert = true; o.breite = katan2(_oz3[1] / l, Math.sqrt(_oz3[0] * _oz3[0] + _oz3[2] * _oz3[2]) / l); o.laenge = katan2(_oz3[2], _oz3[0]);
    return o;
  }
  // DIE LAGERSTÄTTE (Karte 2 planet.geologie.lagerstaette#1): eine Funktion der GESCHICHTE ihrer Kruste, nie ein Wurf. Der Ort folgt
  // seinem Krustenstück rückwärts (planetOrtDerZeit) auf dem ABSOLUTEN Raster der Zeit (je 50 Ma — jeder Ort liest dieselben Scheiben
  // aus dem Memo) und liest an jedem Halt den Planeten-Punkt; die Erzklasse folgt dem Plattenrand (Sawkins 1990, Groves & Bierlein 2007):
  // Bogen-Vulkan → Porphyr-Stockwerk, aktives Orogen → Gold-Quarz-Gang, Rücken/Rift → Massivsulfid-Linse (hydrothermal) · Hotspot/Trapp
  // → Ni-Cu-PGE-Schliere der Großprovinz (magmatisch) · Schelf-Meer über Kontinent → Eisenoolith-Lager (sedimentär). Die Erhaltung fällt
  // mit dem Alter (Halbwert gesetzt 400 Ma); die stärkste erhaltene Spur setzt EINE Genese mit Bildungs-Alter, Form, Wirt und Erz. Die
  // drei Genesen trennen sich an der Chemie ihrer Erze (Sun & Zhou 2022, Minerals 12:1293: 7 Typen zu 91,2 % DT / 95,4 % RF).
  const LAGER = Object.freeze({ schrittMa: 50, schritte: 12, bogenKm: 300, plumeKm: 300, rueckenKm: 200, schelfKraft: 0.6, hangKraft: 0.5, halbMa: 400, schwelle: 0.3,
    passtKm: 500, passtMa: 10, passtTiefKm: 0.2 });
  const LAGER_SETTING = Object.freeze([
    // die Genese ist die des GESTEINS (Gesteinskreislauf): Porphyr, Basalt, Gabbro erstarrten aus Schmelze; der Glimmerschiefer des
    // Orogens ist umgeprägt — orogenes Gold fällt aus metamorphen Fluiden der Grünschiefer-/Amphibolit-Fazies (Groves et al. 1998)
    // `fels`: der Stein, den die Genese an den Tag legt (gelaende-core `felsLagerStoff`, ORT_GEOLOGIE lager) — 1 Eisenhut über Sulfid ·
    // 2 Glimmerschiefer mit Quarz-Boudins · 3 gebänderte Eisen-Lage · 4 Chromitit-Schliere · 5 gebleichter Porphyr-Hut mit Jarosit ·
    // 6 laminierter Schwarzschiefer mit Zinkblende-Lagen · 7 Granat-Pyroxen-Skarn am Marmor (Sun & Zhou 2022: sieben Pb-Zn-Typen;
    // Leach et al. 2005: SEDEX im Rift über Kontinent, Meinert et al. 2005: Skarn, wo der Bogen-Pluton Kalk trifft)
    Object.freeze({ name: 'bogen', genese: 'magmatisch', form: 'stockwerk', wirt: 'porphyr', erz: 'kupferkies', fels: 5 }),
    Object.freeze({ name: 'orogen', genese: 'metamorph', form: 'gang', wirt: 'glimmerschiefer', erz: 'gold-quarz', fels: 2 }),
    Object.freeze({ name: 'ruecken', genese: 'magmatisch', form: 'linse', wirt: 'basalt', erz: 'massivsulfid', fels: 1 }),
    Object.freeze({ name: 'plume', genese: 'magmatisch', form: 'schliere', wirt: 'gabbro', erz: 'pentlandit', fels: 4 }),
    Object.freeze({ name: 'schelf', genese: 'sedimentaer', form: 'lager', wirt: 'kalk', erz: 'eisenoolith', fels: 3 }),
    Object.freeze({ name: 'rift', genese: 'sedimentaer', form: 'floez', wirt: 'schwarzschiefer', erz: 'zinkblende', fels: 6 }),
    Object.freeze({ name: 'skarn', genese: 'metamorph', form: 'skarn', wirt: 'marmor', erz: 'granat-skarn', fels: 7 }),
  ]);
  // das Kalk-Meer über Kontinent (Schelf-Lager, Skarn-Wirt) und das Becken über Kontinent-Kruste (SEDEX im Rift und am Hang des
  // passiven Rands, Leach et al. 2005: Selwyn, Red Dog, Howards Pass im Schiefer des Kontinent-Rands)
  const lagerKalk = (P) => P.kruste === KRUSTE.schelf || (P.kruste === KRUSTE.kontinent && P.hoeheKm < 0);
  const lagerRift = (P) => P.kruste !== KRUSTE.ozean && P.hoeheKm <= LAGER.passtTiefKm;
  // die Kraft des Settings i (0…1) am Punkt P — dieselbe Zeile liest der Nerv. kalk: das Krustenstück trug JETZT oder FRÜHER Kalk
  // (der Bogen-Pluton, der in älteren Kalk dringt, bildet Skarn statt Porphyr, Meinert et al. 2005)
  function lagerKraft(P, i, kalk) {
    const V = VULKAN_ART;
    const bogen = P.vulkanArt === V.bogen ? Math.max(0, 1 - P.vulkanAbstandKm / LAGER.bogenKm) : 0;
    const rand = P.randArt === RAND_ART.divergent ? Math.max(0, 1 - P.randAbstandKm / LAGER.rueckenKm) : 0;
    if (i === 0) return kalk ? 0 : bogen;
    if (i === 1) return P.orogenAktiv ? P.orogenStaerke : 0;
    if (i === 2) return Math.max(P.vulkanArt === V.ruecken ? 1 - P.vulkanAbstandKm / LAGER.rueckenKm : 0, lagerRift(P) ? 0 : rand, 0);
    if (i === 3) return (P.vulkanArt === V.hotspot || P.vulkanArt === V.trapp) ? Math.max(0, 1 - P.vulkanAbstandKm / LAGER.plumeKm) : 0;
    if (i === 4) return lagerKalk(P) ? LAGER.schelfKraft : 0;
    if (i === 5) return lagerRift(P) ? Math.max(rand, P.kruste === KRUSTE.hang ? LAGER.hangKraft : 0) : 0;
    return kalk ? bogen : 0;
  }
  const _lgO = {}, _lgP = {}, _lg3 = new Float64Array(3), _lgH = new Float64Array(4 * (LAGER.schritte + 1)),
    _lgK = new Float64Array(2 * (LAGER.schritte + 1) * LAGER_SETTING.length);
  function planetLagerstaette(plan, breite, laenge, zeitMa, aus) {
    if (!plan || !plan.bilder) throw new Error('planetLagerstaette: plan fehlt (K10)');
    if (!(typeof zeitMa === 'number' && Number.isFinite(zeitMa))) throw new Error('planetLagerstaette: zeitMa fehlt (K10)');
    const o = aus || {}, dt = LAGER.schrittMa, tMin = plan.bilder[0];
    let g = Math.floor(zeitMa / dt) * dt; if (g === zeitMa) g -= dt;
    let best = 0, bi = -1, bi2 = Infinity, bt = zeitMa, bk = 0, bb = breite, bl = laenge, halte = 0;
    for (let k = 0; k <= LAGER.schritte; k++) {
      const t = k === 0 ? zeitMa : g - (k - 1) * dt;
      if (t < tMin) break;
      let b = breite, l = laenge;
      if (k > 0) { planetOrtDerZeit(plan, breite, laenge, zeitMa, t, _lgO); if (!_lgO.existiert) break; b = _lgO.breite; l = _lgO.laenge; }
      planetRichtung(b, l, _lg3); planetPunktR(planetScheibe(plan, t), _lg3[0], _lg3[1], _lg3[2], 40, _lgP); halte++;
      _lgH[4 * k] = t; _lgH[4 * k + 1] = b; _lgH[4 * k + 2] = l; _lgH[4 * k + 3] = lagerKalk(_lgP) ? 1 : 0;
      for (let i = 0; i < LAGER_SETTING.length; i++) { _lgK[2 * (k * LAGER_SETTING.length + i)] = lagerKraft(_lgP, i, false); _lgK[2 * (k * LAGER_SETTING.length + i) + 1] = lagerKraft(_lgP, i, true); }
    }
    // die Geschichte vom ältesten Halt her: trug das Krustenstück bis zum Halt k je Kalk, setzt der Bogen dort Skarn
    let kalk = false;
    for (let k = halte - 1; k >= 0; k--) {
      if (_lgH[4 * k + 3]) kalk = true;
      const t = _lgH[4 * k], w = LAGER.halbMa / (LAGER.halbMa + (zeitMa - t));
      for (let i = 0; i < LAGER_SETTING.length; i++) {
        const kr = _lgK[2 * (k * LAGER_SETTING.length + i) + (kalk ? 1 : 0)], s = kr * w;
        if (s > best || (s === best && s > 0 && k < bi2)) { best = s; bi = i; bi2 = k; bt = t; bk = kr; bb = _lgH[4 * k + 1]; bl = _lgH[4 * k + 2]; }
      }
    }
    o.halte = halte;
    if (best < LAGER.schwelle) { o.genese = 'keine'; o.setting = null; o.form = null; o.wirt = null; o.erz = null; o.fels = 0; o.alterMa = 0; o.kraft = 0; o.wert = best; return o; }
    const Z = LAGER_SETTING[bi];
    o.genese = Z.genese; o.setting = Z.name; o.form = Z.form; o.wirt = Z.wirt; o.erz = Z.erz; o.fels = Z.fels;
    o.alterMa = zeitMa - bt; o.kraft = bk; o.wert = best; o.breiteDamals = bb; o.laengeDamals = bl;
    return o;
  }
  // DER NERV DER LAGERSTÄTTE (O(1), auf den Werten, die das Gesetz ohnehin setzt): eine Genese ohne ihr Ereignis bricht beim Namen —
  // das Setting trägt die Genese, die Kraft × Erhaltung trägt die Schwelle, das Alter liegt im gelesenen Raster. null = still.
  function lagerstaetteHaelt(L) {
    if (!L || L.genese === 'keine') return null;
    const Z = LAGER_SETTING.find((z) => z.name === L.setting);
    if (!Z) return 'lagerstaette: Setting ' + L.setting + ' ohne Zeile (Täter planet-core planetLagerstaette)';
    if (Z.genese !== L.genese) return 'lagerstaette: Genese ' + L.genese + ' ≠ ' + Z.genese + ' des Settings ' + Z.name + ' (Täter planet-core planetLagerstaette)';
    const w = LAGER.halbMa / (LAGER.halbMa + L.alterMa);
    if (!(L.alterMa >= 0 && L.alterMa <= (LAGER.schritte + 1) * LAGER.schrittMa)) return 'lagerstaette: Alter ' + L.alterMa + ' Ma jenseits der gelesenen Geschichte (Täter planet-core planetLagerstaette)';
    if (!(L.kraft * w >= LAGER.schwelle - 1e-9)) return 'lagerstaette: Kraft ' + L.kraft + ' × Erhaltung ' + w.toFixed(3) + ' unter der Schwelle ' + LAGER.schwelle + ' — die Genese steht ohne ihr Ereignis (Täter planet-core planetLagerstaette)';
    return null;
  }
  // DIE PROBE DER GESCHICHTE (genese_passt_geschichte_orts_pct): unabhängig vom Gesetz liest sie die Tafel der Profis (Sawkins 1990) am
  // Krustenstück zur Bildungszeit ± 10 Ma mit anderem Fuß (16 km): metamorph ⇐ ein aktives Orogen oder ein konvergenter Rand ≤ 500 km ·
  // magmatisch ⇐ ein Vulkan jeder Art ≤ 500 km oder ein divergenter Rand ≤ 500 km · sedimentär ⇐ Kruste über ≤ 200 m
  // unter dem Meer, nie Ozean-Boden. true = die Geschichte trägt die Genese.
  const _lqO = {}, _lqP = {}, _lq3 = new Float64Array(3);
  function lagerstaettePasst(plan, breite, laenge, zeitMa, L) {
    if (!L || L.genese === 'keine') return null;
    const tb = zeitMa - L.alterMa, V = VULKAN_ART, R = RAND_ART, km = LAGER.passtKm;
    for (const dtm of [0, -LAGER.passtMa, LAGER.passtMa]) {
      const t = Math.min(zeitMa, tb + dtm);
      if (t < plan.bilder[0]) continue;
      let b = breite, l = laenge;
      if (t !== zeitMa) { planetOrtDerZeit(plan, breite, laenge, zeitMa, t, _lqO); if (!_lqO.existiert) continue; b = _lqO.breite; l = _lqO.laenge; }
      planetRichtung(b, l, _lq3); planetPunktR(planetScheibe(plan, t), _lq3[0], _lq3[1], _lq3[2], 16, _lqP); const P = _lqP;
      const va = P.vulkanArt, vnah = P.vulkanAbstandKm <= km;
      if (L.genese === 'metamorph' && (P.orogenAktiv || (P.randArt === R.konvergent && P.randAbstandKm <= km))) return true;
      if (L.genese === 'magmatisch' && ((vnah && va !== V.keiner) || (P.randArt === R.divergent && P.randAbstandKm <= km))) return true;
      if (L.genese === 'sedimentaer' && P.kruste !== KRUSTE.ozean && P.hoeheKm <= LAGER.passtTiefKm) return true;
    }
    return false;
  }
  // DIE JURY sieht nur die Gestalt im Fels (Form + Wirt): Schliere/Stockwerk/Linse im Basalt → magmatisch, Gang im Schiefer → metamorph,
  // Lager im Kalk → sedimentär
  function lagerstaetteJury(L) {
    if (!L || L.genese === 'keine') return null;
    // zwei Merkmale wie der Feld-Geologe (Form + Wirtgestein): eine Linse im Basalt ist vulkanogen (VMS), eine Linse/ein Lager im Kalk Sediment
    // der Gang im Schiefer ist metamorph; Schliere, Stockwerk im Porphyr und die Linse im Basalt stehen in Erstarrtem
    if (L.form === 'gang' || L.form === 'skarn') return 'metamorph';
    if (L.form === 'schliere' || L.form === 'stockwerk' || L.wirt === 'basalt') return 'magmatisch';
    return 'sedimentaer';
  }
  // ── DAS FELD (Karte 2 planet.geologie.inneres#1, erleben.sinne.feld#1) ──────────────────────────────────────────────────────────
  // Ein zentrierter Dipol aus dem Kern, schief zur Drehachse: die Gauß-Koeffizienten n = 1 (g₁⁰, g₁¹, h₁¹) des IGRF-13 (Alken et al.
  // 2021, Epoche 2020: g₁⁰ −29 405 nT, g₁¹ −1 451, h₁¹ 4 653 → 29,8 µT am Äquator, Pol 80,7° N · 72,7° W, Kippung 9,4°). Die Kippung
  // und die Länge des Pols sind eine Eigenschaft der Saat wie ihre Geographie (Kippung 4–16°: Erde 9,4°, Jupiter 9,6°; die
  // Eis-Riesen mit 47–59° tragen kein Dipol-Gesetz), die Stärke folgt dem Kern: Elsasser-Zahl Λ ≈ 1 im Kern (magnetostrophisches
  // Gleichgewicht, Stevenson 2003: B²_Kern ∝ ρ·η·Ω) ⇒ B ∝ √Ω, an der Oberfläche × (r_Kern/R)³ (der Dipol fällt mit r⁻³) — am Körper der
  // Erde genau b0ErdeNT. B = B₀·[3(m̂·r̂)r̂ − m̂], m̂ = −p̂ (das Moment weist zum Süd-Pol; der geomagnetische NORD-Pol p̂ ist der, an dem
  // die Feldlinien eintauchen): tan I = 2·tan λm, die Nadel weist längs des Großkreises zum Pol p̂.
  // DAS POLARLICHT folgt dem Pol des Felds, nie der Drehachse: das ruhige Oval (Kp 1–2) liegt nachts bei 67° geomagnetischer Breite,
  // in der Morgen- und Abend-Dämmerung bei 70° (Feldstein & Starkov 1967; Starkov 1994: der Äquator-Rand wandert ≈ 2° je Kp-Stufe),
  // Breite des Bands ± 3°; es leuchtet in 100–120 km Höhe — gesehen bis zum Großkreis-Abstand d, an dem seine Höhe den Horizont
  // schneidet (Erhebung atan(h/d − d/2R), Erde ≈ 1 190 km).
  const MAGNET_GESETZ = Object.freeze({
    b0ErdeNT: 29404.8, kippMinGrad: 4, kippSpanneGrad: 12,
    ovalNachtGrad: 67, ovalDaemmerungGrad: 70, ovalHalbGrad: 3, polarlichtHoeheKm: 110,
  });
  // der Pol des Felds je Plan (Memo-frei: zwei Zufalls-Zahlen der Saat, eine Wurzel) → [px, py, pz] geomagnetischer Nord-Pol, B₀ in nT
  function feldPol(plan, out) {
    const kp = plan.koerper;
    if (!(kp.kernAnteil > 0 && kp.kernAnteil < 1)) throw new Error('planetMagnetfeld: der Körper trägt keinen Kern-Anteil (' + kp.kernAnteil + ') (K10)');
    const kipp = (MAGNET_GESETZ.kippMinGrad + MAGNET_GESETZ.kippSpanneGrad * planetZufall(plan.k, 120, 0, 0)) * GRAD;
    const lam = TAU * planetZufall(plan.k, 121, 0, 0) - PI, pb = HALBPI - kipp, cb = kcos(pb);
    out[0] = cb * kcos(lam); out[1] = ksin(pb); out[2] = cb * ksin(lam);
    const k = kp.kernAnteil / PLANET_ERDE.kernAnteil;
    out[3] = MAGNET_GESETZ.b0ErdeNT * Math.sqrt(PLANET_ERDE.tagStunden / kp.tagStunden) * k * k * k;
    return out;
  }
  const _mfP = new Float64Array(4);
  // die Stärke des Polarlichts (0 … 1) an der geomagnetischen Breite |λm| (Grad) zur Orts-Zeit des Felds (Stunden, 0 = Mitternacht):
  // die Mitte des Ovals wandert von 67° um Mitternacht zu 70° in der Dämmerung (6 h und 18 h), Gauß-Band ± ovalHalbGrad; am Tag 0
  function polarlichtStaerke(geomagBetragGrad, stunde) {
    const M = MAGNET_GESETZ, w = (stunde % 24) * (TAU / 24), c = kcos(w);   // c = 1 Mitternacht, 0 Dämmerung, −1 Mittag
    if (c < -1e-9) return 0;
    const mitte = M.ovalDaemmerungGrad - (M.ovalDaemmerungGrad - M.ovalNachtGrad) * c, u = (geomagBetragGrad - mitte) / M.ovalHalbGrad;
    return kexp(-u * u);
  }
  // planetMagnetfeld(plan, breite, laenge, aus?) → { nordOstUnten [nT], staerkeNT, inklinationGrad, deklinationGrad, polBreite,
  // polLaenge (Grad, der geomagnetische Nord-Pol), geomagBreiteGrad, polarlicht { ovalGrad [Nacht, Dämmerung], abstandKm (zum Oval
  // der Nacht, Großkreis), richtungGrad (Azimut zum Oval: zum Pol, oder vom Pol fort jenseits des Ovals), erhebungGrad (des Bands
  // über dem Horizont; < 0 unsichtbar) } }. Eine reine Funktion des Plans und der Lage (rad); kostet 1 Wurzel und 6 Winkel.
  function planetMagnetfeld(plan, breite, laenge, aus) {
    if (!plan || !plan.koerper) throw new Error('planetMagnetfeld: plan fehlt (K10)');
    const P = feldPol(plan, _mfP), px = P[0], py = P[1], pz = P[2], B0 = P[3];
    const sb = ksin(breite), cb = kcos(breite), sl = ksin(laenge), cl = kcos(laenge);
    const rx = cb * cl, ry = sb, rz = cb * sl;                      // r̂
    const mr = -(px * rx + py * ry + pz * rz);                      // m̂·r̂ = −sin λm
    const bx = B0 * (3 * mr * rx + px), by = B0 * (3 * mr * ry + py), bz = B0 * (3 * mr * rz + pz);
    const X = bx * (-sb * cl) + by * cb + bz * (-sb * sl);          // Nord
    const Y = bx * (-sl) + bz * cl;                                 // Ost
    const Zd = -(bx * rx + by * ry + bz * rz);                      // Unten
    const H = Math.sqrt(X * X + Y * Y), o = aus || {};
    o.nordOstUnten = [X, Y, Zd];
    o.staerkeNT = Math.sqrt(H * H + Zd * Zd);
    o.inklinationGrad = katan2(Zd, H) / GRAD;
    o.deklinationGrad = katan2(Y, X) / GRAD;
    o.polBreite = katan2(py, Math.sqrt(px * px + pz * pz)) / GRAD;
    o.polLaenge = katan2(pz, px) / GRAD;
    const sm = -mr, lm = katan2(sm, Math.sqrt(1 - sm * sm));       // geomagnetische Breite (rad)
    o.geomagBreiteGrad = lm / GRAD;
    // das Oval der Nacht auf der Halbkugel des Orts: Großkreis-Abstand längs des magnetischen Meridians
    const M = MAGNET_GESETZ, R = plan.koerper.radiusKm, ovalRad = (lm < 0 ? -1 : 1) * M.ovalNachtGrad * GRAD;
    const dRad = ovalRad - lm, dKm = (dRad < 0 ? -dRad : dRad) * R, h = M.polarlichtHoeheKm;
    // zum Pol: das Azimut des Pols der eigenen Halbkugel ist die Deklination (Nord) bzw. ihr Gegenteil (Süd); jenseits des Ovals fort
    const zumPol = lm >= 0 ? o.deklinationGrad : o.deklinationGrad + 180, fort = (lm >= 0) === (dRad < 0);
    let az = fort ? zumPol + 180 : zumPol; az = az - 360 * Math.floor((az + 180) / 360);
    o.polarlicht = {
      ovalGrad: [M.ovalNachtGrad, M.ovalDaemmerungGrad],
      halbGrad: M.ovalHalbGrad,
      abstandKm: dKm,
      richtungGrad: az,
      erhebungGrad: dKm > 0 ? katan(h / dKm - dKm / (2 * R)) / GRAD : 90,
      staerkeMitternacht: polarlichtStaerke(lm < 0 ? -o.geomagBreiteGrad : o.geomagBreiteGrad, 0),
    };
    return o;
  }
  // DIE PROBE DES FELDS an n Orten der Fibonacci-Kugel (die Sprossen inneres#1 und sinne.feld#1 an IHREM Gesetz): je Ort die Inklination
  // des Vektors gegen den Dipol tan I = 2·tan λm, die Deklination (wie viele verschiedene, auf 0,1° gerundet), das Polarlicht-Oval
  // (geomagnetisch) und die Nadel gegen den Großkreis zum Pol des Ovals → { orte, inklinationAbwGrad (max), deklinationen,
  // ovalMinGrad, ovalMaxGrad, kompassPolAbwGrad (max) }
  const _mfO = {};
  function planetFeldProbe(plan, n) {
    const F = fib(n), D = new Set();
    let abw = 0, nadel = 0, orte = 0;
    for (let i = 0; i < n; i++) {
      const y = F[3 * i + 1], br = katan2(y, Math.sqrt(1 - y * y)), la = katan2(F[3 * i + 2], F[3 * i]);
      const o = planetMagnetfeld(plan, br, la, _mfO), lm = o.geomagBreiteGrad * GRAD;
      const dip = katan(2 * ksin(lm) / kcos(lm)) / GRAD, a = o.inklinationGrad - dip;
      if (a > abw) abw = a; else if (-a > abw) abw = -a;
      D.add(Math.floor(o.deklinationGrad * 10 + 0.5));
      // der Großkreis zum Pol des Felds (Peilung nach der sphärischen Trigonometrie) gegen die Nadel
      const pb = o.polBreite * GRAD, dl = o.polLaenge * GRAD - la;
      const peil = katan2(ksin(dl) * kcos(pb), kcos(br) * ksin(pb) - ksin(br) * kcos(pb) * kcos(dl)) / GRAD;
      let w = o.deklinationGrad - peil; w -= 360 * Math.floor((w + 180) / 360); if (w < 0) w = -w;
      if (w > nadel) nadel = w;
      orte++;
    }
    // das Oval: an 2 000 Orten der Kugel je Stunde der Nacht (18–6 h Orts-Zeit des Felds) die Stärke des Polarlichts; die geomagnetische
    // Breite, wo es mindestens halb so hell leuchtet wie am hellsten (min/max über beide Halbkugeln, Betrag)
    const G = fib(2000);
    let oMin = 90, oMax = 0;
    for (let i = 0; i < 2000; i++) {
      const y = G[3 * i + 1], br = katan2(y, Math.sqrt(1 - y * y)), la = katan2(G[3 * i + 2], G[3 * i]);
      const gm = planetMagnetfeld(plan, br, la, _mfO).geomagBreiteGrad, ag = gm < 0 ? -gm : gm;
      for (let s = 0; s <= 12; s++) if (polarlichtStaerke(ag, 18 + s) >= 0.5) { if (ag < oMin) oMin = ag; if (ag > oMax) oMax = ag; }
    }
    return { orte, inklinationAbwGrad: abw, deklinationen: D.size, ovalMinGrad: oMax > 0 ? oMin : NaN, ovalMaxGrad: oMax > 0 ? oMax : NaN, kompassPolAbwGrad: nadel };
  }

  // DIE UMPOLUNG (Karte 2 planet.geologie.inneres#2): die Chronik der Polarität des Felds als Funktion von Saat und Zeit — Umpolungen
  // als Poisson-Folge, im Mittel 4,5 je Ma (die Skala der letzten 10 Ma nach Cande & Kent 1995: Chrone von 0,2 Ma im Mittel, Cox 1968:
  // Abstände ≈ exponentiell); heute normal (+1, der Dipol von `planetMagnetfeld`), zu jeder anderen Zeit (−1)^(Umpolungen dazwischen).
  // Je Ma-Block eine Zahl der Umpolungen und ihre Lagen aus der Saat — dieselbe Zeit, dieselbe Polarität in jedem Leser.
  // DER STREIFEN IM GESTEIN: der Boden des Ozeans erstarrt am Rücken und friert die Polarität seines Alters ein (Vine & Matthews 1963);
  // `planetStreifenProbe` fliegt quer über n Rücken der Scheibe (Normale aus dem Alter, die Achse am jüngsten Boden) und vergleicht die
  // Polarität links und rechts der Achse je halben km bis 80 km. Gespiegelt wird die FOLGE der Streifen, nie ihre Breite: jeder Streifen
  // ist ein Chron (die Zahl der Umpolungen zwischen heute und seinem Alter), die Folge links gegen die Folge rechts bis zum ältesten
  // Chron, den beide Flanken erreichen — symmetrisch heißt, ≥ 90 % der Streifen stehen beidseits in derselben Reihenfolge (die längste
  // gemeinsame Folge). Gezählt werden die Chrone, die der Flug AUFLÖST: ein Streifen ist auf beiden Flanken mindestens zwei Schritte
  // breit (Dauer × Rate der langsameren Flanke ≥ 2 × `schrittKm`, die Abtastung nach Nyquist) — schmalere fallen je nach Lage des
  // Rasters auf einer Flanke aus oder nicht (am ultra-langsamen Rücken, 80 km ≈ 29 Ma, ist der mittlere Chron 0,6 km breit, gleich
  // dem Schritt), und Cande & Kent 1992 führen Ereignisse unter 30 ka nur als Kryptochron (die „tiny wiggles“). Die BREITE darf ungleich sein: langsame
  // Rücken bauen eine Flanke bis 30–35 % schneller (Searle et al. 2019, MAR 13°20'N: ≈ 30 % nach Chron 2; Hosford 2001, MAR und SWIR
  // über 25 Ma: 35 %), global bis 1,4 : 1 (Müller et al. 2008) — die zweite Zahl des Flugs, `breitenAsym` = Weg der breiten ÷ Weg der
  // schmalen Flanke bis zum selben Alter − 1, im Band 0 … `breitenBand` 0,40.
  const UMPOL = Object.freeze({ jeMa: 4.5, flugKm: 80, schrittKm: 0.5, symmetrischAb: 0.9, breitenBand: 0.4, achseMaxMa: 2 });
  function umpolBlock(plan, i) {
    const n = kraterPoisson(UMPOL.jeMa, planetZufall(plan.k, 150, i, 0)), t = [];
    for (let j = 0; j < n; j++) t.push(i + planetZufall(plan.k, 151 + j, i, 0));
    return t;
  }
  // die Zahl der Umpolungen zwischen heute und der Zeit (der Chron des Alters −zeitMa; gerade = normal)
  function umpolZahl(plan, zeitMa) {
    if (!Number.isFinite(zeitMa)) throw new Error('planetPolaritaet: die Zeit ist keine Zahl');
    const a = Math.min(0, zeitMa), b = Math.max(0, zeitMa);
    let n = 0;
    for (let i = Math.floor(a); i < Math.ceil(b); i++)
      for (const t of umpolBlock(plan, i)) if (t > a && t <= b) n++;
    return n;
  }
  function planetPolaritaet(plan, zeitMa) { return umpolZahl(plan, zeitMa) % 2 ? -1 : 1; }
  // die Alter der Umpolungen (Ma, aufsteigend) von heute bis zum Alter aMax: der Chron k reicht von der k-ten zur (k+1)-ten
  function umpolAlter(plan, aMax) {
    const t = [];
    for (let i = -1; i >= Math.floor(-aMax); i--) for (const q of umpolBlock(plan, i)) if (q > -aMax && q <= 0) t.push(-q);
    return t.sort((u, v) => u - v);
  }
  // die Folge der Chrone einer Flanke (je Schritt der Chron des Alters, gleiche Nachbarn zu einem Streifen), nur die aufgelösten
  function chronFolge(K, los) { const f = []; for (const k of K) if (los(k) && k !== f[f.length - 1]) f.push(k); return f; }
  // die längste gemeinsame Folge zweier Streifen-Folgen
  function gemeinsameFolge(a, b) {
    let v = new Array(b.length + 1).fill(0);
    for (let i = 1; i <= a.length; i++) { const w = [0]; for (let j = 1; j <= b.length; j++) w[j] = a[i - 1] === b[j - 1] ? v[j - 1] + 1 : Math.max(v[j], w[j - 1]); v = w; }
    return v[b.length];
  }
  // der Punkt im Abstand d (km) in Peilung th (rad, von Nord über Ost) auf der Kugel vom Radius R
  function versetzt(breite, laenge, th, dKm, R) {
    const w = dKm / R, sb = ksin(breite) * kcos(w) + kcos(breite) * ksin(w) * kcos(th);
    const b = katan2(sb, Math.sqrt(Math.max(0, 1 - sb * sb)));
    return [b, laenge + katan2(ksin(th) * ksin(w) * kcos(breite), kcos(w) - ksin(breite) * sb)];
  }
  const _spP = {};
  function planetStreifenProbe(plan, n) {
    const S = planetScheibe(plan, 0), R = plan.koerper.radiusKm, F = fib(4000), U = UMPOL, fl = [];
    const alter = (b, l) => { planetPunkt(S, b, l, 4, _spP); return _spP.kruste === KRUSTE.ozean ? _spP.ozeanAlterMa : NaN; };
    for (let i = 0; i < 4000 && fl.length < n; i++) {
      const y = F[3 * i + 1], br = katan2(y, Math.sqrt(1 - y * y)), la = katan2(F[3 * i + 2], F[3 * i]);
      planetPunkt(S, br, la, 4, _spP);
      if (!(_spP.kruste === KRUSTE.ozean && _spP.randArt === RAND_ART.divergent && _spP.randAbstandKm < 30)) continue;
      // die Normale des Rückens: die Peilung, in der das Alter 40 km beiderseits am größten ist
      let th = 0, best = -1;
      for (let q = 0; q < 18; q++) {
        const w = q * PI / 18, p = versetzt(br, la, w, 40, R), m = versetzt(br, la, w + PI, 40, R), s = alter(p[0], p[1]) + alter(m[0], m[1]);
        if (s > best) { best = s; th = w; }
      }
      if (!(best > 0)) continue;
      // die Achse: der jüngste Boden auf der Normale (±40 km)
      let ax = 0, aMin = Infinity;
      const ach = [];
      for (let d = -40; d <= 40; d += 0.5) { const p = versetzt(br, la, th, d, R), a = alter(p[0], p[1]); ach.push([d, a]); if (a < aMin) aMin = a; }
      // die Mitte des jüngsten Bodens (Proben im Abstand 0,5 km: liegen zwei gleich jung, ihre Mitte, nie die erste)
      const jung = ach.filter((q) => q[1] <= aMin + 0.01);
      ax = (jung[0][0] + jung[jung.length - 1][0]) / 2;
      // die Achse liegt IM Fenster: ein jüngster Boden am Rand (±40 km) ist kein gekreuzter Rücken, der Flug fand keine Achse
      if (!(aMin <= U.achseMaxMa) || !(jung[0][0] > -40 && jung[jung.length - 1][0] < 40)) continue;
      const c = versetzt(br, la, th, ax, R), KL = [], KR = [], AL = [], AR = [];
      for (let d = U.schrittKm; d <= U.flugKm; d += U.schrittKm) {
        const pr = versetzt(c[0], c[1], th, d, R), pl = versetzt(c[0], c[1], th + PI, d, R), ar = alter(pr[0], pr[1]), al = alter(pl[0], pl[1]);
        if (!(ar >= 0 && al >= 0)) break;
        AR.push(ar); AL.push(al); KR.push(umpolZahl(plan, -ar)); KL.push(umpolZahl(plan, -al));
      }
      const alle = KL.length;
      if (alle < 40) continue;
      // die Folge bis zum ältesten Chron beider Flanken; die Breite: der Weg jeder Flanke bis zum ältesten Alter, das beide erreichen
      const aMax = Math.min(Math.max(...AL), Math.max(...AR)), weg = (A) => A.findIndex((a) => a >= aMax) + 1, wL = weg(AL), wR = weg(AR);
      const kMax = Math.min(Math.max(...KL), Math.max(...KR)), T = umpolAlter(plan, aMax), rate = (Math.min(wL, wR) * U.schrittKm) / aMax;
      const los = (k) => k < kMax && k < T.length && (T[k] - (k ? T[k - 1] : 0)) * rate >= 2 * U.schrittKm, fL = chronFolge(KL, los), fR = chronFolge(KR, los);
      fl.push({ breite: c[0], laenge: c[1], peilung: th, km: alle * U.schrittKm, streifen: fL.length,
        symmetrie: fL.length + fR.length ? gemeinsameFolge(fL, fR) / Math.max(fL.length, fR.length) : NaN, breitenAsym: Math.max(wL, wR) / Math.min(wL, wR) - 1 });
    }
    const sym = fl.filter((f) => f.symmetrie >= U.symmetrischAb).length, med = (k) => { const m = fl.map((f) => f[k]).sort((u, v) => u - v); return m.length ? m[(m.length - 1) >> 1] : NaN; };
    // die Saat: spiegelsymmetrisch, wenn der mittlere ihrer Flüge (Median) ≥ 90 % der Streifen in derselben Folge trägt
    return { fluege: fl.length, symmetrisch: sym, symMedian: med('symmetrie'), breitenAsymMedian: med('breitenAsym'), streifenMittel: fl.length ? fl.reduce((u, f) => u + f.streifen, 0) / fl.length : NaN, fl };
  }

  // ── DIE PLATTEN-PROBE (Karte 2 planet.geologie.platten#4): Hypsometrie, Rücken-Netz, Gipfel an der Konvergenz ────────────────────
  // ERDE_HYPS: der Anteil der Erdoberfläche mit Höhe ≤ h, h = −11 000 … 9 000 m je 100 m (ETOPO1, NOAA ERDDAP etopo180, Gitter 0,5°,
  // 259 200 Punkte, flächen-gewichtet; Land 29,0 %, über 2 km 3,1 %). Das Rücken-Netz der Erde: 65 000 km des Rücken-Systems sind EIN
  // zusammenhängender Zug (NOAA Ocean Explorer, „mid-ocean ridge“), das ganze System ≈ 80 000 km — der größte Zug trägt ≈ 81 %.
  const ERDE_HYPS = Object.freeze({ abM: -11000, schrittM: 100, F: Object.freeze([0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0.0001,0.0001,0.0001,0.0001,0.0001,0.0001,0.0002,0.0002,0.0002,0.0002,0.0002,0.0002,0.0003,0.0003,0.0003,0.0004,0.0004,0.0005,0.0006,0.0006,0.0007,0.0008,0.0009,0.001,0.0012,0.0014,0.0015,0.0018,0.0022,0.0031,0.0046,0.0076,0.0122,0.0187,0.0269,0.0378,0.0512,0.0676,0.0856,0.1052,0.1274,0.1493,0.1717,0.1935,0.2151,0.2373,0.2605,0.2846,0.3086,0.3316,0.3538,0.375,0.395,0.4143,0.4334,0.4513,0.468,0.4837,0.4981,0.5114,0.5233,0.5331,0.5425,0.5509,0.559,0.5655,0.5712,0.5767,0.5816,0.5866,0.5909,0.5949,0.5985,0.6024,0.6058,0.6091,0.612,0.6151,0.618,0.6209,0.6236,0.6263,0.6287,0.6313,0.6341,0.6369,0.6407,0.6449,0.6499,0.6566,0.6698,0.71,0.7536,0.7913,0.8219,0.8495,0.8717,0.8876,0.8996,0.9092,0.9173,0.9253,0.933,0.94,0.9459,0.9506,0.9548,0.9583,0.9611,0.9641,0.9665,0.9686,0.9706,0.9726,0.9744,0.9761,0.9778,0.9794,0.981,0.9826,0.984,0.9854,0.9869,0.9882,0.9892,0.9902,0.9911,0.9921,0.9931,0.994,0.9944,0.9949,0.9952,0.9955,0.9958,0.9962,0.9966,0.9969,0.9972,0.9976,0.9981,0.9986,0.9989,0.9992,0.9994,0.9996,0.9998,0.9999,0.9999,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]) });
  const PLATTEN = Object.freeze({ proben: 16384, ksSoll: 0.1, netzAnteil: 0.81, netzSollProzent: 80, gipfelKm: 2, konvAb: 0.004, konvSollProzent: 90 });
  // die Konvergenz JEMALS am Punkt (die EINE Lesart für ortRoh `wildnis.ks` und die Probe): das Gebirge der aktiven Grenze oder das
  // Gedächtnis der Nähte (orogenStaerke) — oder die aktive konvergente Grenze selbst, nach Rate und Abstand
  function konvergenzJemals(p) {
    return Math.max(p.orogenStaerke, p.randArt === RAND_ART.konvergent ? glatt(0, 8, p.randRateCmA) * kexpS(-p.randAbstandKm / 600) : 0);
  }
  // die Nachbarn je Probe (Abstand ≤ maxRad, Bogen) über ein Würfel-Gitter der Einheits-Kugel; Memo je (N, Radius)
  const NACHBARN = new Map();
  function fibNachbarn(N, maxRad) {
    const key = N + '|' + maxRad; if (NACHBARN.has(key)) return NACHBARN.get(key);
    const F = fib(N), c = 2 * ksin(0.5 * maxRad), n = Math.ceil(2 / c), zelle = new Map(), id = (i) => Math.min(n - 1, Math.floor((F[i] + 1) / c));
    for (let i = 0; i < N; i++) { const k = (id(3 * i) * n + id(3 * i + 1)) * n + id(3 * i + 2); let L = zelle.get(k); if (!L) zelle.set(k, (L = [])); L.push(i); }
    const start = new Int32Array(N + 1), liste = [], c2 = c * c;
    for (let i = 0; i < N; i++) {
      start[i] = liste.length; const ax = id(3 * i), ay = id(3 * i + 1), az = id(3 * i + 2);
      for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) {
        const L = zelle.get(((ax + dx) * n + ay + dy) * n + az + dz); if (!L) continue;
        for (const j of L) { if (j === i) continue; const ex = F[3 * i] - F[3 * j], ey = F[3 * i + 1] - F[3 * j + 1], ez = F[3 * i + 2] - F[3 * j + 2]; if (ex * ex + ey * ey + ez * ez <= c2) liste.push(j); }
      }
    }
    start[N] = liste.length; const r = { start, liste: Int32Array.from(liste) }; NACHBARN.set(key, r); return r;
  }
  const _ppP = {};
  // EINE Saat: KS der Höhen (Fuß 16 km) gegen ERDE_HYPS · der größte Zug des Rücken-Netzes als Anteil der Rücken-Proben · Gipfel > 2 km
  // (lokales Maximum unter den Nachbarn) und wie viele davon an der Konvergenz JEMALS stehen. Die Grenze ist, wo die PLATTE wechselt:
  // eine Probe liegt an ihr, wenn ein Nachbar (≤ 1,5 Abstände) eine andere Platte trägt — die Grenzen schließen sich so zum Netz
  // (der größte Zug aller Grenzen 0,96 … 0,98). Bis hier las die Probe ein Band im Abstand `randAbstandKm` ≤ 1 Proben-Abstand, und
  // schon das Netz ALLER Grenzen zerfiel darin in 77 … 92 Stücke (65 536 Proben): das Raster, nicht das Gesetz. Rücken oder Transform
  // nach der Art der nächsten Grenze (Bird 2003, PB2002: Transform, wo die Relativbewegung ≤ 20° zur Grenze steht; hier 0,35 ≈ sin 20,5°),
  // der Zug läuft über die Versätze wie der Zug der Erde.
  function planetPlattenSaat(plan) {
    const S = planetScheibe(plan, 0), N = PLATTEN.proben, F = fib(N);
    const abst = Math.sqrt(4 * PI / N), NB = fibNachbarn(N, 1.5 * abst);
    const h = new Float64Array(N), art = new Int8Array(N), konv = new Float64Array(N), pl = new Int32Array(N);
    for (let i = 0; i < N; i++) {
      h[i] = planetPunktR(S, F[3 * i], F[3 * i + 1], F[3 * i + 2], 16, _ppP);
      art[i] = _ppP.randArt === RAND_ART.divergent ? 1 : (_ppP.randArt === RAND_ART.transform ? 2 : 0); pl[i] = _ppP.platte;
      konv[i] = konvergenzJemals(_ppP);
    }
    for (let i = 0; i < N; i++) if (art[i]) { let an = false; for (let q = NB.start[i]; q < NB.start[i + 1] && !an; q++) an = pl[NB.liste[q]] !== pl[i]; if (!an) art[i] = 0; }
    const sortiert = Float64Array.from(h).sort(), E = ERDE_HYPS; let ks = 0;
    for (let k = 0, j = 0; k < E.F.length; k++) { const hm = E.abM + k * E.schrittM; while (j < N && sortiert[j] <= hm) j++; const d = Math.abs(j / N - E.F[k]); if (d > ks) ks = d; }
    // der Zug: Vereinigung über Nachbarn (Rücken und Transform), gezählt werden die Rücken-Proben je Zug
    const eltern = new Int32Array(N); for (let i = 0; i < N; i++) eltern[i] = i;
    const wurzel = (i) => { while (eltern[i] !== i) { eltern[i] = eltern[eltern[i]]; i = eltern[i]; } return i; };
    for (let i = 0; i < N; i++) if (art[i]) for (let q = NB.start[i]; q < NB.start[i + 1]; q++) { const j = NB.liste[q]; if (art[j]) { const a = wurzel(i), b = wurzel(j); if (a !== b) eltern[a] = b; } }
    const zug = new Map(); let ruecken = 0;
    for (let i = 0; i < N; i++) if (art[i] === 1) { ruecken++; const w = wurzel(i); zug.set(w, (zug.get(w) || 0) + 1); }
    let groesster = 0; for (const v of zug.values()) if (v > groesster) groesster = v;
    let gipfel = 0, gipfelKonv = 0; const hg = 1000 * PLATTEN.gipfelKm;
    for (let i = 0; i < N; i++) {
      if (!(h[i] > hg)) continue; let max = true;
      for (let q = NB.start[i]; q < NB.start[i + 1] && max; q++) { const j = NB.liste[q]; if (h[j] > h[i] || (h[j] === h[i] && j < i)) max = false; }
      if (max) { gipfel++; if (konv[i] > PLATTEN.konvAb) gipfelKonv++; }
    }
    const netzAnteil = ruecken ? groesster / ruecken : 0;
    return { ks, ruecken, zuege: zug.size, netzAnteil, geschlossen: netzAnteil >= PLATTEN.netzAnteil, gipfel, gipfelKonv, landAnteil: 1 - (() => { let j = 0; while (j < N && sortiert[j] <= 0) j++; return j / N; })() };
  }
  // die Leiter über viele Saaten (Pläne des Aufrufers): KS im Median · Anteil der Saaten mit geschlossenem Netz · Gipfel > 2 km an der
  // Konvergenz über alle Saaten — die drei Wörter der Sprosse
  function planetPlattenProbe(plaene) {
    const je = plaene.map(planetPlattenSaat), ks = je.map((s) => s.ks).sort((a, b) => a - b), m = ks.length >> 1;
    const gip = je.reduce((u, s) => u + s.gipfel, 0), konv = je.reduce((u, s) => u + s.gipfelKonv, 0);
    return { saaten: je, ksMedian: ks.length % 2 ? ks[m] : 0.5 * (ks[m - 1] + ks[m]), ksUnterSoll: je.filter((s) => s.ks <= PLATTEN.ksSoll).length,
      netzProzent: 100 * je.filter((s) => s.geschlossen).length / Math.max(1, je.length), konvergenzProzent: gip ? 100 * konv / gip : 0, gipfel: gip };
  }
  // DIE KÜSTE DER ZEIT (Karte 2 planet.zeit.klimageschichte#1–#2): das Meer der Zeit steht um `versatzErdM` (Eis der Bahn + Treibhaus,
  // planetOrt `meer.versatzErdM`) über dem der Scheibe; die Wasserlinie wandert längs des mittleren Hangs zwischen Ort und Küste
  // (Höhe ÷ Abstand) — Rückzug = Δh ÷ Neigung (die Bilanz der Überflutung, der Rahmen der Bruun-Regel, Bruun 1962). Land heißt: über
  // dem Meer der Zeit; ein Schelf unter einem gefallenen Meer wird Land (die Landbrücke der Kaltzeit). → { land, kuesteKm }
  function planetKuesteDerZeit(hoeheM, kuesteKm, versatzErdM) {
    if (!Number.isFinite(hoeheM) || !Number.isFinite(kuesteKm) || !Number.isFinite(versatzErdM)) throw new Error('planetKuesteDerZeit: Höhe, Küste oder Versatz fehlt (K10)');
    const h = hoeheM - versatzErdM;
    return { land: h > 0, kuesteKm: hoeheM !== 0 ? kuesteKm * h / hoeheM : kuesteKm };
  }

  // ── DIE WÄRME DER SEE IN JAHREN (für den Regen der Fernwirkung `wetterAt` und die Bleiche der Riffe) ───────────────────────────────
  // Die Schwingung des größten Beckens: ein ONI-artiger Index aus drei Schwingern der Saat mit Perioden 2–7 Jahre (NOAA: El Niño kehrt
  // alle 2–7 Jahre wieder), Streuung 0,8 K (ONI 1950–2020, NOAA CPC; Schwelle El Niño ≥ +0,5 K, La Niña ≤ −0,5 K über drei Monate),
  // im Nord-Winter am stärksten (Phasen-Kopplung an den Jahres-Gang: Hüllkurve 1 + 0,3·cos, Gipfel Mitte Dezember). Die Zunge liegt
  // am Äquator an der Länge der Saat (e-Faltung 15° Breite, das Muster cos Δλ: warm im Osten des Beckens, kalt im Westen) plus eine
  // tropische Nachwärme 0,3 (e-Faltung 25°); gesetzt nach dem Bild der Regression SST ↔ Niño-3.4 (Trenberth 1997).
  // Die HotSpots (NOAA Coral Reef Watch, Liu et al. 2014): je Woche die See-Wärme über dem wärmsten Monatsmittel (MMM) der Klimatologie
  // des Orts — der Jahres-Gang der See mit halber Spanne 0,5 + 0,08·|φ°| K (Tropen 1–2 K, Mittelbreiten 3–4 K), wärmste Woche ≈ 9
  // Wochen nach der Sonnwende der Halbkugel; MMM = halbe Spanne × sinc(π/12) (das Monatsmittel um den Gipfel). Bleiche ab HotSpot ≥ 1 K,
  // Grad-Wochen ≥ 4 (DHW) bedeutend. Eine reine Funktion von Samen, Jahr und Ort (Grad) — kein Plan, keine Scheibe.
  const MEER_WAERME = Object.freeze({ streuK: 0.8, schwelleK: 0.5, periodeMinA: 2, periodeMaxA: 7, schwinger: 3, saisonHub: 0.3, gipfelJahr: 11.5 / 12,
    zungeGrad: 15, nachGrad: 25, nachAnteil: 0.3, spanneK: 0.5, spanneJeGradK: 0.08, gipfelWochen: 9, wochen: 52 });
  const MW_K = new Map();
  function meerSchwinger(samen) {
    let s = MW_K.get(samen);
    if (s) return s;
    const k = planetHash('meer-waerme|' + samen), M = MEER_WAERME, n = M.schwinger;
    s = new Float64Array(3 * n + 1); let q = 0;
    for (let i = 0; i < n; i++) {
      s[3 * i] = M.periodeMinA + (M.periodeMaxA - M.periodeMinA) * planetZufall(k, 1, i, 0);
      s[3 * i + 1] = TAU * planetZufall(k, 2, i, 0);
      s[3 * i + 2] = 0.5 + planetZufall(k, 3, i, 0); q += s[3 * i + 2] * s[3 * i + 2];
    }
    // Streuung der Summe: √(Σa²/2) × die Hülle √(1 + h²/2) ⇒ normiert auf streuK
    const f = M.streuK / Math.sqrt(q / 2 * (1 + M.saisonHub * M.saisonHub / 2));
    for (let i = 0; i < n; i++) s[3 * i + 2] *= f;
    s[3 * n] = TAU * planetZufall(k, 4, 0, 0) - PI;   // die Länge der Zunge (rad)
    if (MW_K.size > 64) MW_K.clear();
    MW_K.set(samen, s); return s;
  }
  function meerIndex(s, jahr) {
    const M = MEER_WAERME, n = M.schwinger; let v = 0;
    for (let i = 0; i < n; i++) v += s[3 * i + 2] * ksin(TAU * jahr / s[3 * i] + s[3 * i + 1]);
    return v * (1 + M.saisonHub * kcos(TAU * (jahr - M.gipfelJahr)));
  }
  function planetMeerWaerme(samen, jahr, breite, laenge) {
    if (typeof samen !== 'string' || !samen) throw new Error('planetMeerWaerme: samen fehlt (K10)');
    if (!Number.isFinite(jahr) || !Number.isFinite(breite) || !Number.isFinite(laenge)) throw new Error('planetMeerWaerme: jahr, breite, laenge sind keine Zahlen (K10)');
    const M = MEER_WAERME, s = meerSchwinger(samen), n = M.schwinger, GR = PI / 180;
    const ab = breite < 0 ? -breite : breite, uz = breite / M.zungeGrad, un = breite / M.nachGrad;
    const muster = kexp(-uz * uz) * kcos(laenge * GR - s[3 * n]) + M.nachAnteil * kexp(-un * un);
    const halb = M.spanneK + M.spanneJeGradK * ab, x = PI / 12, mmm = halb * ksin(x) / x;
    // die wärmste Woche: 9 Wochen nach der Sonnwende der Halbkugel (Woche 25 im Norden, Woche 51 im Süden)
    const gipfel = ((breite < 0 ? 51 : 25) + M.gipfelWochen) % M.wochen;
    const j0 = Math.floor(jahr), hot = new Float64Array(M.wochen);
    for (let w = 0; w < M.wochen; w++) {
      const t = j0 + (w + 0.5) / M.wochen;
      hot[w] = halb * kcos(TAU * (w - gipfel) / M.wochen) + muster * meerIndex(s, t) - mmm;
    }
    return { indexK: meerIndex(s, jahr), hotspotsK: hot };
  }

  // ── DER EINSCHLAG (Karte 2 planet.geologie.einschlag#1, #2): die Population der Krater als Funktion von Saat, Ort und Zeit ──────
  // DIE RATE: N(≥ 20 km) = 0,36·10⁻¹⁴ je km² und Jahr (Grieve & Dence 1979, Nordamerika), N(> D) ∝ D^−2 (S3) — N(≥ 1 km) ≈ 1,4·10⁻¹²;
  // die Luft zerreißt jeden Stein unter 50 m (nur das Eisen, 5 % der Körper, erreicht den Boden: Melosh & Collins 2005, Meteor
  // Crater), und kein Krater unter 100 m zählt. DAS ERHALTEN: Abtrag und Füllung tragen Tiefe und Rand in τ = d₀/E ab
  // (E 30 m/Ma auf einer nassen Welt, Milliman & Syvitski 1992: 20–60; trocken 0,3 m/Ma), die Form schwindet linear mit dem Alter —
  // ein Krater von 1 km steht ≈ 6,5 Ma. DIE FORM (Pike 1977): einfach d = 0,196·D^1,01, Rand 0,036·D^1,01 (km), innen die Parabel,
  // außen die Decke des Auswurfs h_r·(r/R)^−3 (McGetchin et al. 1973) bis 3 R; über dem Übergang 3,2 km·9,81/g (Pike 1980) der
  // komplexe Krater: flacher Boden, d ∝ D^0,301, der Zentralberg 0,0049·D^1,297 (Hale & Grieve 1982). DIE ENERGIE (Pi-Skalierung,
  // Collins, Melosh & Marcus 2005): D_tc = 1,161·(ρi/ρt)^⅓·L^0,78·v^0,44·g^−0,22·sin^⅓θ, einfach D = 1,25·D_tc, komplex
  // D = 1,17·D_tc^1,13 / D_c^0,13 — Meteor Crater (40 m Eisen, 12 km/s; Melosh & Collins 2005) 1 190 m, Ries (1,5 km Stein, 20 km/s;
  // Stöffler et al. 2013) 24 km, Chicxulub (17 km, 12 km/s, 60°; Collins et al. 2020) 180 km. Die Population lebt in Zellen je
  // Größen-Klasse (Kante 1/√λ: ≈ ein Krater je Zelle und Lebenszeit) und Zeit-Schlitzen der Länge τ — ein Ort fragt nur die Zellen
  // seiner Kachel (`kachelKm`), nie alle Krater des Planeten.
  const KRATER = Object.freeze({
    n20JeKm2A: 0.36e-14, steigung: 2, dMinM: 100, klassen: 11, uebergangKm: 3.2,
    tiefeA: 0.196, tiefeB: 1.01, randA: 0.036, randB: 1.01, komplexB: 0.301, bergA: 0.0049, bergB: 1.297, bodenAnteil: 0.4,
    auswurfR: 3, luftLM: 50, eisenAnteil: 0.05, abtragNassMJeMa: 30, abtragTrockenMJeMa: 0.3, kachelKm: 16, frischWahl: 0.95, ddBand: 0.2,
    // DIE WAHL DES ZIELS (B17): der Satz `krater` reist an den nächsten einfachen frischen Napf, den ein Auge aus der Luft als Krater
    // liest — D ≥ 400 m (ein Drittel von Meteor Crater, D 1,186 km, USGS 2013: Rand und Decke bis 3 R tragen dann 2,4 km im Bild),
    // der Raum unter der Ebene ≤ 112 m (der Boden der Welt trägt bis base − 112, gelaende-core kraterY): gemessen wie die scheinbare Tiefe
    // unter der alten Oberfläche (Melosh 1989, Kap. 8), Pike 1977 d − h = 0,160·D^1,01 km → D ≤ 0,70 km; im ersten Ring mit Näpfen der größte.
    // EIN Gesetz für Faden und Studio. Der Napf liegt im TROCKENEN auf Land: P/PET ≤ 0,20 (UNEP 1992, World Atlas of Desertification:
    // arid AI 0,05–0,20; Winslow AZ neben Meteor Crater ≈ 190 mm/a gegen PET ≈ 985 mm → 0,19) — im Feuchten füllt die Bilanz ihn zum See (Lonar)
    // FRISCH wie das Vorbild: Meteor Crater trägt nach 49 ka d 170 m bei D 1 186 m gegen Pike frisch 0,196·D^1,01 = 233 m → 0,73
    // (Grant & Schultz 1993: die Decke verlor < 1 m, der Napf füllte sich) — frischMin 0,70; mit 0,95 fand die Wahl auf 35 von 40 Orten
    // in 10 Saaten keinen trockenen Napf (die Population trägt den Abtrag der nassen Welt), mit 0,70 und D ≥ 400 m auf 0 von 40
    zielWahl: Object.freeze({ frischMin: 0.7, dMinM: 400, unterEbeneMaxM: 112, trockenMax: 0.2 }),
    // DER NAPF (C34): USGS 3DEP West-Ost durch Meteor Crater (D 1170 m, d 163 m) trägt bei r/R 0,25 · 0,5 · 0,75 den Anteil
    // 0,008 · 0,074 · 0,363 der Tiefe (`profilMeteor`). Der Boden ist flach, weil eine FÜLLUNG im wahren Napf liegt: die Brekzien-Linse
    // reicht 190 m unter den Boden (Ackermann et al. 1975, Seismik; Bohrung 220 m), darauf 30 m Seesediment (Shoemaker & Kieffer 1974)
    // — der wahre Napf ist fuellQ = (163 + 190) / 163 = 2,17 mal so tief wie der sichtbare (Grieve & Pilkington 1996: 0,28/0,13 ≈ 2,15),
    // seine Form rho^wahrN, wahrN 1,21 aus Meteors Anteil 0,363 bei 0,75 R; die Füllung steht eben auf der Tiefe d
    wahrN: 1.21, fuellQ: 2.17, profilR: Object.freeze([0.25, 0.5, 0.75]), profilMeteor: Object.freeze([0.008, 0.074, 0.363]),
    // DIE WAND: die Neigung am Rand ist n·q·d/R — Meteor (n 1,21, q 2,17, d 163 m, R 585 m) steht dort bei 36°, steiler als 44° hält
    // der Schutt nicht; ein tieferer Napf (Pike d/D 0,196) flacht n auf tan(44°)·R/(q·d) ab, statt die Wand über den Schutt zu stellen
    wandGrad: 44,
    // DAS RELIEF (C34 R1): ein frischer Krater ist kein Drehkörper — Meteor Crater trägt den Rand 45 m über dem Umland (IUGS/Kring 2007)
    // gegen Pike 0,036·D = 42 m, um den Umfang im Pike-Band ±25 % (Harmonische 2–6 aus der Saat, der Grundriss ist eckig, Shoemaker
    // 1963); die Decke ist ein Hügel-Feld (hummocky, Melosh 1989 Kap. 6), dessen Höhe mit ihrer Dicke t(r) wächst, dazu radiale Rippen
    randSchwank: 0.4, huegel: 0.5, huegelZellen: 48, huegelRho: 0.12, // Strahlen sind Albedo, kein Relief (Melosh 1989: duenne Streifen)
    // DER GRUNDRISS (C34 R1): Meteor Crater ist fast quadratisch, die Diagonalen des Quadrats liegen auf den zwei senkrechten Kluftscharen
    // des Kaibab NE und NW (Shoemaker & Kieffer 1974; Kumar & Kring 2008, JGR 113 E09009) — r(θ) ist die Lamé-Kurve |x|^p + |y|^p = 1
    // im Rahmen der Seiten, p 3 → Ecke/Seite 1,12, auf den mittleren Radius 1 geteilt (D und d/D bleiben); `kluftGrad` die Ecke von Ost
    kluftGrad: 45, lameP: 3,
    // DIE WAND: Rinnen und Sporne im Fels (Bild 001: ≈ 100 Runsen um den Umfang), Tiefe ein Anteil der Kratertiefe, nur wo Fels steht
    rinnen: 96, rinnenTief: 0.05,
    vKmS: 20, rhoImpaktor: 2700, rhoZiel: 2500, winkelGrad: 45,
    vorbilder: Object.freeze([
      Object.freeze({ name: 'Meteor Crater', lM: 40, vKmS: 12, rho: 7800, winkelGrad: 45, dM: 1190 }),
      Object.freeze({ name: 'Ries', lM: 1500, vKmS: 20, rho: 2700, winkelGrad: 45, dM: 24000 }),
      Object.freeze({ name: 'Chicxulub', lM: 17000, vKmS: 12, rho: 2700, winkelGrad: 60, dM: 180000 }),
    ]),
  });
  const potenz = (x, p) => kexp(p * kln(x));
  // die Form eines frischen Kraters vom Durchmesser D (m) auf dem Körper der Schwere g: Tiefe (Rand bis Boden), Rand, Zentralberg (m)
  function kraterForm(D, g) {
    const K = KRATER, dk = D / 1000, uk = K.uebergangKm * PLANET_ERDE.g / g;
    if (dk <= uk) return { tiefeM: 1000 * K.tiefeA * potenz(dk, K.tiefeB), randM: 1000 * K.randA * potenz(dk, K.randB), bergM: 0, komplex: false };
    const du = 1000 * K.tiefeA * potenz(uk, K.tiefeB);
    return { tiefeM: du * potenz(dk / uk, K.komplexB), randM: 1000 * K.randA * potenz(dk, K.randB),
      bergM: Math.min(0.8 * du * potenz(dk / uk, K.komplexB), 1000 * K.bergA * potenz(dk, K.bergB)), komplex: true };
  }
  // der Krater eines Einschlags (Pi-Skalierung): L Durchmesser des Körpers (m), v km/s, ρ, Winkel (Grad), g → D (m), E (Mt TNT)
  function kraterAusEinschlag(lM, vKmS, rho, winkelGrad, g) {
    const K = KRATER, v = vKmS * 1000;
    const dtc = 1.161 * potenz(rho / K.rhoZiel, 1 / 3) * potenz(lM, 0.78) * potenz(v, 0.44) * potenz(g, -0.22) * potenz(ksin(winkelGrad * PI / 180), 1 / 3);
    const dc = 1000 * K.uebergangKm * PLANET_ERDE.g / g;
    const D = 1.25 * dtc <= dc ? 1.25 * dtc : 1.17 * potenz(dtc, 1.13) / potenz(dc, 0.13);
    const masse = rho * PI * lM * lM * lM / 6;
    return { dM: D, energieMt: 0.5 * masse * v * v / 4.184e15 };
  }
  // die Gegenrichtung (für die Population): der Körper, der den Krater D schlug (Bisektion in log L) — Stein mit v und ρ der Tafel,
  // unter dem Filter der Luft Eisen (ρ 7 800, 12 km/s wie Meteor Crater)
  function einschlagAusKrater(D, g, eisen) {
    const K = KRATER, v = eisen ? 12 : K.vKmS, rho = eisen ? 7800 : K.rhoImpaktor;
    let lo = -4, hi = 12;
    for (let i = 0; i < 48; i++) { const m = (lo + hi) / 2; if (kraterAusEinschlag(kexp(m), v, rho, K.winkelGrad, g).dM < D) lo = m; else hi = m; }
    const lM = kexp((lo + hi) / 2);
    return { lM, energieMt: kraterAusEinschlag(lM, v, rho, K.winkelGrad, g).energieMt };
  }
  // die Klassen der Population eines Körpers (Memo je Plan): Durchmesser [D, 2D), Lebenszeit τ (Ma), Dichte λ (je km² über τ), Zelle (km)
  function kraterKlassen(plan) {
    const M = memoVon(plan); if (M.kraterKlassen) return M.kraterKlassen;
    const K = KRATER, kp = plan.koerper;
    if (!(kp.g > 0) || !Number.isFinite(kp.wasserKm)) throw new Error('planetKrater: der Körper trägt keine Schwere oder kein Wasser');
    const abtrag = kp.wasserKm > 0 ? K.abtragNassMJeMa : K.abtragTrockenMJeMa, out = [];
    for (let b = 0; b < K.klassen; b++) {
      const D = K.dMinM * (1 << b), mitte = D * Math.SQRT2;
      const rate = K.n20JeKm2A * (potenz(20000 / D, K.steigung) - potenz(10000 / D, K.steigung));
      const luft = kp.wasserKm > 0 && einschlagAusKrater(mitte, kp.g).lM < K.luftLM ? K.eisenAnteil : 1;
      const tauMa = kraterForm(mitte, kp.g).tiefeM / abtrag, lambda = rate * luft * tauMa * 1e6;
      out.push({ b, D, tauMa, lambda, eisen: luft < 1, zelleKm: Math.max(4 * 2 * D / 1000, 1 / Math.sqrt(lambda)) });
    }
    return (M.kraterKlassen = out);
  }
  function kraterPoisson(mu, u) { let n = 0, p = kexp(-mu), s = p; while (u > s && n < 64) { n++; p *= mu / n; s += p; } return n; }
  // DIE KRATER EINER KACHEL: jeder lebende Krater (zur Zeit `zeitMa`), dessen Auswurf die Scheibe vom Radius `radiusKm` um den Ort
  // berührt — [{ x, z } (m, x Ost, z Süd vom Ort), dM, alterMa, frisch (1 neu … 0 abgetragen), tiefeM, randM, bergM, komplex,
  // breite, laenge (rad), impaktorM, energieMt]
  function planetKrater(plan, breite, laenge, zeitMa, radiusKm) {
    if (![breite, laenge, zeitMa, radiusKm].every(Number.isFinite)) throw new Error('planetKrater: Ort, Zeit oder Radius ist keine Zahl');
    const R = plan.koerper.radiusKm, g = plan.koerper.g, out = [], cb = Math.max(1e-3, kcos(breite)), zweiPi = 2 * PI;
    const lOrt = laenge - zweiPi * Math.floor(laenge / zweiPi);
    for (const C of kraterKlassen(plan)) {
      const c = C.zelleKm, reichKm = radiusKm + KRATER.auswurfR * C.D / 1000, s0 = Math.floor(zeitMa / C.tauMa);
      const i0 = Math.floor((breite * R - reichKm) / c), i1 = Math.floor((breite * R + reichKm) / c);
      for (let iy = i0; iy <= i1; iy++) {
        const phiZ = (iy + 0.5) * c / R;
        if (Math.abs(phiZ) > PI / 2) continue;
        // die Zeile der Zellen: ncol Spalten gleicher Fläche um den Breitenkreis (die Spalte wickelt an der Datumsgrenze)
        const ncol = Math.max(1, Math.floor(zweiPi * R * kcos(phiZ) / c)), w = zweiPi / ncol, weit = reichKm / (R * cb);
        let j0 = Math.floor((lOrt - weit) / w), j1 = Math.floor((lOrt + weit) / w);
        if (j1 - j0 + 1 >= ncol) { j0 = 0; j1 = ncol - 1; }
        for (let jx = j0; jx <= j1; jx++) {
          const ix = ((jx % ncol) + ncol) % ncol;
          for (let s = s0 - 1; s <= s0; s++) {
            const A = Math.imul(C.b + 1, 0x632be5ab) ^ Math.imul(s, 0x2545f491), n = kraterPoisson(C.lambda * c * c, planetZufall(plan.k, A, iy, ix));
            for (let j = 0; j < n; j++) {
              const z = (f) => planetZufall(plan.k, A ^ Math.imul(j * 8 + f + 1, 0x27d4eb2f), iy, ix);
              const alter = zeitMa - (s + z(1)) * C.tauMa;
              if (!(alter >= 0 && alter < C.tauMa)) continue;
              const phi = (iy + z(2)) * c / R, D = C.D / Math.sqrt(1 - z(4) * 0.75);
              if (Math.abs(phi) > PI / 2) continue;
              let dl = (ix + z(3)) * w - laenge; dl -= zweiPi * Math.floor((dl + PI) / zweiPi);
              const x = R * 1000 * cb * dl, zs = -R * 1000 * (phi - breite);
              if (Math.sqrt(x * x + zs * zs) > radiusKm * 1000 + KRATER.auswurfR * D / 2) continue;
              const F = kraterForm(D, g), frisch = 1 - alter / C.tauMa, E = einschlagAusKrater(D, g, C.eisen);
              out.push({ x, z: zs, dM: D, alterMa: alter, frisch, tiefeM: F.tiefeM * frisch, randM: F.randM * frisch, bergM: F.bergM * frisch,
                komplex: F.komplex, breite: phi, laenge: laenge + dl, impaktorM: E.lM, energieMt: E.energieMt });
            }
          }
        }
      }
    }
    return out;
  }
  // DER NÄCHSTE NAPF (der Satz `krater`): je Klasse die Zellen in Ringen um den Ort (50 km, verdoppelt bis `maxKm`) — der nächste
  // einfache Krater, frisch ≥ `wahl.frischMin`, Durchmesser ≥ `wahl.dMinM`, unter der Ebene ≤ `wahl.unterEbeneMaxM` (was der Boden der
  // Welt trägt) — im ersten Ring, der Näpfe trägt, der größte (bei gleichem D der nächste)
  // — und er liegt im Trockenen auf Land (`kraterTrocken` ≤ `wahl.trockenMax`); die Trockenheit trägt der gewählte Napf als `trocken`
  function planetKraterNaechst(plan, breite, laenge, zeitMa, maxKm, wahl) {
    if (!wahl || ![wahl.frischMin, wahl.dMinM, wahl.unterEbeneMaxM, wahl.trockenMax].every(Number.isFinite)) throw new Error('planetKraterNaechst: die Wahl fehlt');
    const S = kraterKlimaScheibe(plan, zeitMa);
    let best = null;
    // der letzte Ring ist `maxKm` selbst (πR: der ganze Planet) — vorher endete die Verdopplung bei 12 800 km vor dem Gegenpunkt
    for (let r = Math.min(50, maxKm); !best; r = Math.min(2 * r, maxKm)) {
      for (const k of planetKrater(plan, breite, laenge, zeitMa, r)) {
        if (!(k.frisch >= wahl.frischMin && !k.komplex && k.dM >= wahl.dMinM && kraterUnterEbene(k) <= wahl.unterEbeneMaxM)) continue;
        if (best && !(k.dM > best.dM || (k.dM === best.dM && k.x * k.x + k.z * k.z < best.x * best.x + best.z * best.z))) continue;
        const trocken = kraterTrockenAus(S, k);
        if (trocken <= wahl.trockenMax) best = { ...k, trocken };
      }
      if (r >= maxKm) break;
    }
    return best;
  }
  // DIE TROCKENHEIT AM NAPF (B17): P/PET seines Orts (Niederschlag des Klimas gegen die Verdunstung nach Turc, `petMm`) — auf See
  // (Höhe ≤ 0) unendlich, er trägt nie ein Ziel. UNEP 1992: hyper-arid < 0,05 · arid < 0,20 · semi-arid < 0,50
  function kraterKlimaScheibe(plan, zeitMa) {
    if (!plan || !plan.lage) throw new Error('kraterTrocken: der Plan trägt kein Klima (lage) — planetPlan, nie kraterPlan');
    return planetScheibe(plan, zeitMa);
  }
  function kraterTrockenAus(S, k) {
    const o = planetKlima(S, k.breite, k.laenge, -1);
    return o.hoeheKm > 0 ? o.niederschlagMm / petMm(o.tJahrC) : Infinity;
  }
  function kraterTrocken(plan, zeitMa, k) { return kraterTrockenAus(kraterKlimaScheibe(plan, zeitMa), k); }
  // DER NERV DES ZIELS (O(1) auf dem Wert, den die Wahl ohnehin rechnet): trägt der gewählte Napf mehr als `trockenMax`, füllt ihn die
  // Bilanz zum See — der Bruch nennt Wert und Schwelle (UNEP 1992), Täter ist die Wahl (planet-core `planetKraterNaechst`) → null | Bruch
  function kraterZielHaelt(k, wahl) {
    if (!k) return null;
    return k.trocken <= wahl.trockenMax ? null : { wert: k.trocken, schwelle: wahl.trockenMax, taeter: 'planet-core planetKraterNaechst (KRATER.zielWahl.trockenMax)' };
  }
  // DER RAUM UNTER DER EBENE eines Napfs (Melosh 1989: die scheinbare Tiefe unter der alten Oberfläche) — Tiefe Rand–Boden minus Rand;
  // Pike 1977: 0,196 − 0,036 = 0,160·D^1,01 km. Das Maß, gegen das der Boden der Welt (base − 112) einen Napf kappt oder trägt
  function kraterUnterEbene(k) { return k.tiefeM - k.randM; }
  // DIE KRATER DES ORTS (B17, Satz 8 FUNKTION): die Liste einer Reise-Welt ist eine Funktion ihres Teils `ort` (Samen, Lage in Grad,
  // Zeit, Schwere `g` — fehlt sie, die der Erde) und ihr Gedächtnis hängt am Teil (WeakMap, der Schlüssel trägt jede Eingabe) — nie
  // ein Δ, das die Geburt EINMAL schrieb (vor dem Gesetz geborene Welten trugen keines). `planetKrater` liest vom Plan nur `k` und
  // den Körper (Radius, Schwere, Wasser), also rechnet der leichte Plan `kraterPlan` dieselbe Population wie der Plan des Fadens
  // (Erde + g, voxel-worker `planetPlanVon`). Form nach Pike 1977 (d = 0,196·D^1,01), Decke bis 3 R (McGetchin 1973).
  // → [{ x, z, dM, tiefeM, randM, bergM, komplex 0|1, frisch }] (dieselben Objekte je Teil: `kraterY` merkt den Grund an ihnen)
  const KRATER_ORT = new WeakMap(), KRATER_PLAN = new Map();
  function kraterPlan(samen, g) {
    const key = samen + '|' + g; let p = KRATER_PLAN.get(key);
    if (!p) { p = { k: planetHash(samen), koerper: Object.freeze({ radiusKm: PLANET_ERDE.radiusKm, g, wasserKm: PLANET_ERDE.wasserKm }) }; KRATER_PLAN.set(key, p); }
    return p;
  }
  function kraterDesOrtsKalt(teil) {
    if (!teil || typeof teil.samen !== 'string' || !teil.samen) throw new Error('kraterDesOrts: der Teil trägt keinen Samen');
    const g = teil.g === undefined ? PLANET_ERDE.g : teil.g;
    if (!(g > 0 && g <= 30)) throw new Error('kraterDesOrts: die Schwere des Teils ' + g + ' liegt nicht in 0–30 m/s²');
    const rad = PI / 180;
    return planetKrater(kraterPlan(teil.samen, g), teil.breite * rad, teil.laenge * rad, teil.zeitMa, KRATER.kachelKm).map((k) => ({
      x: k.x, z: k.z, dM: k.dM, tiefeM: k.tiefeM, randM: k.randM, bergM: k.bergM, komplex: k.komplex ? 1 : 0, frisch: k.frisch }));
  }
  // der Schlüssel des Gedächtnisses trägt JEDE Eingabe (Samen, Lage, Zeit, Schwere; die Kachel ist das Gesetz `KRATER.kachelKm`):
  // springt die Uhr am selben Teil-Objekt, rechnet der nächste Ruf neu — fünf Vergleiche, O(1)
  function kraterDesOrts(teil) {
    const M = KRATER_ORT.get(teil);
    if (M && M.samen === teil.samen && M.breite === teil.breite && M.laenge === teil.laenge && M.zeitMa === teil.zeitMa && M.g === teil.g) return M.liste;
    const liste = Object.freeze(kraterDesOrtsKalt(teil));
    KRATER_ORT.set(teil, { samen: teil.samen, breite: teil.breite, laenge: teil.laenge, zeitMa: teil.zeitMa, g: teil.g, liste });
    return liste;
  }
  // DER NERV DES GEDÄCHTNISSES (B17): das Gedächtnis des Teils ist dieselbe Liste, die der Teil jetzt kalt rechnet (Zahl, Lage und
  // Durchmesser je Krater auf 1 mm) — ein Gedächtnis ist wegwerfbar und nie falsch (Satz 8); O(n) einmal je Satz, nie je Bild
  // → null | der Grund
  function kraterOrtHaelt(teil, liste) {
    const L = liste || kraterDesOrts(teil), K = kraterDesOrtsKalt(teil);
    if (L.length !== K.length) return 'das Gedächtnis trägt ' + L.length + ' Krater, der Teil rechnet kalt ' + K.length + ' (t ' + teil.zeitMa + ' Ma)';
    for (let i = 0; i < K.length; i++)
      if (Math.abs(L[i].x - K[i].x) > 1e-3 || Math.abs(L[i].z - K[i].z) > 1e-3 || Math.abs(L[i].dM - K[i].dM) > 1e-3)
        return 'Krater ' + i + ' des Gedächtnisses (D ' + L[i].dM.toFixed(0) + ' m) liegt neben dem kalten (D ' + K[i].dM.toFixed(0) + ' m)';
    return null;
  }
  // DER NERV DES NAPFS (S1): ein einfacher frischer Krater trägt Tiefe/Durchmesser 0,2 ± `ddBand` (Pike 1977 d = 0,196·D^1,01 km;
  // Stopar et al. 2017, LOLA: 0,17–0,21) und am Boden der Welt die Tiefe seines Gesetzes — `istTiefeM` Rand bis Mitte an der Höhe des
  // Wirts; O(1) auf Werten, die der Satz ohnehin rechnet → null | der Grund (verwitterte und komplexe Krater fragt er nicht)
  function kraterHaelt(k, istTiefeM) {
    if (!k || !(k.dM > 0) || !Number.isFinite(k.frisch)) return 'der Krater trägt keine Form (dM ' + (k && k.dM) + ', frisch ' + (k && k.frisch) + ')';
    if (k.komplex || k.frisch < KRATER.frischWahl) return null;
    const dd = k.tiefeM / (k.frisch * k.dM);
    if (Math.abs(dd / 0.2 - 1) > KRATER.ddBand) return 'Tiefe/Durchmesser des Gesetzes ' + dd.toFixed(3) + ' liegt neben 0,2 ± ' + KRATER.ddBand * 100 + ' % (D ' + k.dM.toFixed(0) + ' m)';
    // der Grundriss (C34): Ecke zu Seite des Kluft-Quadrats 1,05–1,2 (Kumar & Kring 2008: pseudo-rechteckig, Diagonalen auf den
    // Kluftscharen), O(1) mit zwei Proben auf der Diagonale und der Seite der eigenen Drehung
    const s = kraterSaat(k), d0 = ((KRATER.kluftGrad - 45) * Math.PI) / 180 + (s ? (Math.PI / 2) * kraterHash(7, 3, s) : 0);
    const es = kraterGrundriss(s, d0 + Math.PI / 4) / kraterGrundriss(s, d0);
    if (!(es >= 1.05 && es <= 1.2)) return 'der Grundriss trägt Ecke zu Seite ' + es.toFixed(3) + ' statt 1,05–1,2 (Kumar & Kring 2008, D ' + k.dM.toFixed(0) + ' m)';
    const ab = istTiefeM / k.tiefeM - 1;
    if (!(Math.abs(ab) <= KRATER.ddBand)) return 'der Boden trägt ' + (+istTiefeM).toFixed(1) + ' m statt ' + k.tiefeM.toFixed(1) + ' m Tiefe (' + (100 * ab).toFixed(0) + ' %, D ' + k.dM.toFixed(0) + ' m)';
    return null;
  }
  // DIE FORM ÜBER DEM GRUND (C34, die eine Quelle für gelaende-core `kraterY` und das Studio): der Hub eines Kraters bei rho = r/R über
  // dem geebneten Grund — innen der wahre Napf randM − fuellQ·tiefeM·(1 − rho^n), darin die Füllung eben auf randM − tiefeM (Meteor
  // 3DEP + Seismik der Linse), komplex der flache Boden bis 0,4 R mit Zentralberg (Hale & Grieve 1982), außen die Auswurf-Decke
  // randM·(rho^−3 − 1/27)/(1 − 1/27) bis 3 R (McGetchin et al. 1973)
  // der Exponent des wahren Napfs: wahrN, abgeflacht, wo n·q·d/R die Wand über tan(wandGrad) stellte (die Randneigung ist n·q·d/R)
  const WAND_TAN = Math.tan((KRATER.wandGrad * Math.PI) / 180);
  function kraterNapfN(k) {
    return Math.min(KRATER.wahrN, (WAND_TAN * k.dM) / (2 * KRATER.fuellQ * k.tiefeM));
  }
  // die Neigung der Wand am Rand in Grad (die Steigung des wahren Napfs bei rho 1)
  function kraterWandGrad(k) {
    return (Math.atan((kraterNapfN(k) * 2 * KRATER.fuellQ * k.tiefeM) / k.dM) * 180) / Math.PI;
  }
  // der Rand der Füllung in r/R: dort schneidet der wahre Napf die Ebene der Füllung, (1 − 1/q)^(1/n)
  function kraterFuellRho(k) {
    return Math.pow(1 - 1 / KRATER.fuellQ, 1 / kraterNapfN(k));
  }
  // die Saat eines Kraters (Ort und Größe; das Studio ohne Ort trägt 0) und ein Hash auf ihr → 0 … 1
  function kraterSaat(k) {
    return (Math.imul(Math.round(k.x || 0), 73856093) ^ Math.imul(Math.round(k.z || 0), 19349663) ^ Math.round(k.dM)) | 0;
  }
  function kraterHash(i, j, s) {
    let h = Math.imul(i ^ Math.imul(j, 0x27d4eb2d) ^ Math.imul(s, 0x165667b1), 0x9e3779b1);
    h ^= h >>> 15; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13;
    return (h >>> 0) / 4294967296;
  }
  // der Rand um den Umfang: Harmonische 2–6 mit Gewicht 1/m und Phasen aus der Saat → −1 … 1
  function kraterRandSchwank(s, a) {
    let v = 0, n = 0;
    for (let m = 2; m <= 6; m++) { v += Math.cos(m * a + 2 * Math.PI * kraterHash(m, 0, s)) / m; n += 1 / m; }
    return v / n;
  }
  // das Hügel-Feld der Decke: Wert-Rauschen polar (Zellen `huegelRho` radial, `huegelZellen` um den Umfang, periodisch), zwei Oktaven → −1 … 1
  function kraterHuegel(s, rho, a) {
    let v = 0;
    for (let o = 0; o < 2; o++) {
      const N = KRATER.huegelZellen << o, u = ((((a / (2 * Math.PI)) % 1) + 1) % 1) * N, w = (rho / KRATER.huegelRho) * (1 << o);
      const i0 = Math.floor(u), j0 = Math.floor(w), fu = u - i0, fw = w - j0, su = fu * fu * (3 - 2 * fu), sw = fw * fw * (3 - 2 * fw);
      const g = (i, j) => 2 * kraterHash(i % N, j, s + o) - 1;
      v += ((g(i0, j0) * (1 - su) + g(i0 + 1, j0) * su) * (1 - sw) + (g(i0, j0 + 1) * (1 - su) + g(i0 + 1, j0 + 1) * su) * sw) / (1 + o);
    }
    return v / 1.5;
  }
  // der Grundriss r(θ)/R̄ (Lamé, Ecken auf den Kluft-Azimuten): Meteor (Studio, Saat 0) trägt die Ecken NE/NW, jeder andere Krater dreht
  // die Scharen seines Ziels aus der Saat; das Mittel über den Umfang ist 1 (LAME_MITTEL einmal gerechnet)
  const LAME_MITTEL = (() => {
    let m = 0;
    for (let i = 0; i < 720; i++) { const t = (i * Math.PI) / 360; m += potenz(potenz(Math.abs(Math.cos(t)), KRATER.lameP) + potenz(Math.abs(Math.sin(t)), KRATER.lameP), -1 / KRATER.lameP); }
    return m / 720;
  })();
  function kraterGrundriss(s, a) {
    const t = a - ((KRATER.kluftGrad - 45) * Math.PI) / 180 - (s ? (Math.PI / 2) * kraterHash(7, 3, s) : 0);
    const c = Math.max(1e-9, Math.abs(Math.cos(t))), n = Math.max(1e-9, Math.abs(Math.sin(t)));
    return potenz(potenz(c, KRATER.lameP) + potenz(n, KRATER.lameP), -1 / KRATER.lameP) / LAME_MITTEL;
  }
  // die Rinnen der Wand: Wert-Rauschen schmal um den Umfang (`rinnen` Zellen), lang hangab (0,35 R), als Kerbe 1 − 2|v| → −1 … 1
  function kraterRinne(s, rho, a) {
    const N = KRATER.rinnen, u = ((((a / (2 * Math.PI)) % 1) + 1) % 1) * N, w = rho / 0.35;
    const i0 = Math.floor(u), j0 = Math.floor(w), fu = u - i0, fw = w - j0, su = fu * fu * (3 - 2 * fu), sw = fw * fw * (3 - 2 * fw);
    const g = (i, j) => 2 * kraterHash(i % N, j, s + 17) - 1;
    const v = (g(i0, j0) * (1 - su) + g(i0 + 1, j0) * su) * (1 - sw) + (g(i0, j0 + 1) * (1 - su) + g(i0 + 1, j0 + 1) * su) * sw;
    return 1 - 2 * Math.abs(v);
  }
  // kraterNapf(k, rho, a): ohne Azimut `a` der mittlere Drehkörper (Profil, d/D), mit ihm das Relief — der Grundriss streckt rho um
  // kraterGrundriss (das Quadrat der Kluft), der Rand randM·(1 + randSchwank·v(a)) geht innen mit rho^n zur Mitte aus (die Tiefe unter der
  // Ebene bleibt), die Wand trägt Rinnen, wo Fels steht, außen trägt die Decke t·Rand·(1 + Hügel ab 1,3 R)
  // der Rand-Radius in R je Azimut (das Kluft-Quadrat der Saat): wer rho über dem Grundriss misst, multipliziert damit
  function kraterUmriss(k, a) {
    return kraterGrundriss(kraterSaat(k), a);
  }
  function kraterNapf(k, rho, a) {
    if (!Number.isFinite(a)) return kraterNapfRho(k, rho);
    const s = kraterSaat(k), r = rho / kraterGrundriss(s, a), h = kraterNapfRho(k, r, a, s);
    if (k.komplex || !(r > 0.3 && r < 1)) return h;
    return h - KRATER.rinnenTief * k.tiefeM * kraterFelsAnteil(k, r) * (0.5 + 0.5 * kraterRinne(s, r, a));
  }
  function kraterNapfRho(k, rho, a, s) {
    if (rho >= 3) return 0;
    const az = Number.isFinite(a);
    const g = az ? KRATER.randSchwank * kraterRandSchwank(s, a) : 0;
    if (rho > 1) {
      const t = (k.randM * (1 / (rho * rho * rho) - 1 / 27)) / (1 - 1 / 27);
      if (!az) return t;
      const f = Math.min(1, (rho - 1) / 0.3), weich = f * f * (3 - 2 * f);
      return t * (1 + g) * (1 + KRATER.huegel * weich * kraterHuegel(s, rho, a));
    }
    const rand = k.randM * g * Math.pow(rho, k.komplex ? 2 : kraterNapfN(k));
    if (!k.komplex) return Math.max(k.randM - k.tiefeM, rand + k.randM - KRATER.fuellQ * k.tiefeM * (1 - Math.pow(rho, kraterNapfN(k))));
    if (rho > 0.4) return rand + k.randM - k.tiefeM * (1 - ((rho - 0.4) / 0.6) ** 2);
    return rand + k.randM - k.tiefeM + k.bergM * Math.exp(-((rho / 0.12) ** 2));
  }
  // DER GRUND DES KRATERS (C34): welcher Stoff bei rho = r/R obenauf liegt, aus der Form selbst — innen der Fels der Wand, wo die Neigung
  // des Napfs über 30° steht (der Schutt hält ≈ 30–35°, darunter rieselt die Brekzie zum Boden), außen die Auswurf-Decke, solange ihre
  // Dicke (McGetchin et al. 1973, t ~ (r/R)^−3) über 1/8 des Rands liegt — bei ≈ 2 R, wo die geschlossene Decke endet (Melosh 1989)
  // der einfache Napf trägt innen der Füllung (rho unter kraterFuellRho) das Seesediment auf der Linse (Shoemaker & Kieffer 1974)
  // → { fels, auswurf, fuellung } je 0 … 1 (fels nur an der Wand, fuellung nur am Boden, auswurf nur außen)
  const FELS_TAN = [Math.tan(Math.PI / 9), Math.tan(Math.PI / 6)];
  // mit Azimut steht der Grund im selben Grundriss wie die Form (rho durch kraterGrundriss)
  function kraterGrund(k, rho, a) {
    if (!(rho >= 0) || !(k.randM > 0)) return { fels: 0, auswurf: 0, fuellung: 0 };
    const r = Number.isFinite(a) ? rho / kraterGrundriss(kraterSaat(k), a) : rho;
    // der Saum am Rand: die Moenkopi-Schicht (rot, ≈ 9 m über dem Kaibab) steht oben in der Wand und liegt als überkippte Klappe auf
    // dem Rand (Shoemaker 1963; Kring 2007), bis ≈ 0,08 R beidseits der Krone
    const saum = k.komplex ? 0 : Math.max(0, 1 - Math.abs(r - 1) / 0.08);
    if (r > 1) return { fels: 0, auswurf: Math.min(1, (8 * Math.max(0, kraterNapf(k, rho, a))) / k.randM), fuellung: 0, saum };
    return Object.assign(kraterGrundRho(k, r), { saum });
  }
  // DER SCHUTT DES NAPFS (C34, platz6): was der Grund als Blockschutt obenauf trägt, für den Stoff der Welt (gelaende-core `kraterY`
  // legt ihn in `aus.schutt`, Chunk und `felsStoffPunkt` lesen ihn wie jeden Schutt) — außen die Decke (Melosh 1989: geschlossen 1–2 R
  // über den Rand, Dicke ~ (r/R)^-3), innen die Brekzie unter der Wand, nie Fels und nie die Seesedimente der Füllung → 0 … 1
  function kraterSchutt(k, rho, a) {
    if (!(rho >= 0) || !(k.randM > 0)) return 0;
    const G = kraterGrund(k, rho, a);
    const r = Number.isFinite(a) ? rho / kraterGrundriss(kraterSaat(k), a) : rho; // dieselbe Krone wie kraterGrund
    return r > 1 ? G.auswurf : Math.max(0, 1 - G.fels - G.fuellung);
  }
  function kraterFelsAnteil(k, rho) {
    return kraterGrundRho(k, rho).fels;
  }
  // der Grund innen (rho ≤ 1, im Rahmen des Drehkörpers)
  function kraterGrundRho(k, rho) {
    const n = k.komplex ? 2 : kraterNapfN(k), q = k.komplex ? 1 : KRATER.fuellQ, neig = (2 * q * k.tiefeM * n * Math.pow(rho, n - 1)) / k.dM;
    const fuellung = k.komplex ? 0 : Math.max(0, Math.min(1, (kraterFuellRho(k) + 0.03 - rho) / 0.06));
    return { fels: (1 - fuellung) * Math.max(0, Math.min(1, (neig - FELS_TAN[0]) / (FELS_TAN[1] - FELS_TAN[0]))), auswurf: 0, fuellung };
  }
  // das Profil eines Napfs gegen die gemessene Kurve: `anteil(f)` der Tiefe bei r/R f (Rand bis Mitte) → mittlere Abweichung in %
  function kraterProfilAbw(anteil) {
    let s = 0;
    for (let i = 0; i < KRATER.profilR.length; i++) s += Math.abs(anteil(KRATER.profilR[i]) - KRATER.profilMeteor[i]);
    return (100 * s) / KRATER.profilR.length;
  }
  // DAS MASS DES NAPFS (C34, die eine Quelle für den Satz `krater`, den Kern und das Studio): wie die Profis am Höhenmodell — 16 radiale
  // Profile, je Strahl der Kamm als höchster Punkt zwischen 0,8 und 1,25 R, die Tiefe vom mittleren Kamm zur Mitte, das Profil je Strahl
  // auf seinen Kamm-Radius (Stopar et al. 2017, LOLA/NAC: d/D frischer einfacher Krater 0,17–0,21, Tiefe Kamm bis Boden) — ein Ring
  // fest auf R mittelte Kamm und Wand des eckigen Grundrisses und las den Napf 9–11 % zu flach. hub(x, z) die Höhe am Ort (m, x Ost,
  // z Süd) → { tiefeM, dD, profil (% gegen Meteor 3DEP) }
  function kraterMass(k, hub) {
    const R = k.dM / 2, x0 = k.x || 0, z0 = k.z || 0, h0 = hub(x0, z0), N = 16, S = 18, kamm = [];
    let summe = 0, fSumme = 0;
    for (let q = 0; q < N; q++) {
      const c = Math.cos((q * 2 * Math.PI) / N), s = Math.sin((q * 2 * Math.PI) / N);
      let best = -Infinity, fb = 1;
      for (let i = 0; i <= S; i++) { const f = 0.8 + (0.45 * i) / S, h = hub(x0 + f * R * c, z0 + f * R * s); if (h > best) { best = h; fb = f; } }
      kamm.push([fb * R * c, fb * R * s]); summe += best - h0; fSumme += fb;
    }
    const d = summe / N, ring = (f) => kamm.reduce((a, p) => a + hub(x0 + f * p[0], z0 + f * p[1]), 0) / N - h0;
    return { tiefeM: d, dD: d / k.dM, kammDM: (fSumme / N) * k.dM, profil: kraterProfilAbw((f) => ring(f) / d) };
  }
  // S2 DIE ENERGIE: die Abweichung des Gesetzes von den Vorbildern (Prozent, je Vorbild) auf der Schwere der Erde
  function kraterVorbildAbw() {
    return KRATER.vorbilder.map((v) => ({ name: v.name, dM: kraterAusEinschlag(v.lM, v.vKmS, v.rho, v.winkelGrad, PLANET_ERDE.g).dM, sollM: v.dM }))
      .map((r) => Object.assign(r, { abwProzent: 100 * (r.dM - r.sollM) / r.sollM }));
  }
  // ── DER HORIZONT (Karte 2 planet.geologie.platten#3): seine Senkung ist eine Funktion der Krümmung, nie eine Linie der Kuppel ──
  // Die Tangente vom Auge in der Höhe h über der Kugel vom Radius R berührt sie um δ = acos(R/(R+h)) unter der Waagrechten —
  // gerechnet als atan2(√(h(2R+h)), R): bei h = 1 km steht R/(R+h) bei 0,99984, dort verlöre acos die Stellen. R = 6 371 km:
  // 1,015° bei 1 km, 3,209° bei 10 km, 10,13° bei 100 km (Journal of Navigation 1948, 1:272: Dip = 1,93′·√h[m], die Näherung
  // kleiner Winkel derselben Tangente). R und h in derselben Einheit → rad; ein Auge unter dem Grund bricht beim Namen (K10).
  function horizontSenkung(R, h) {
    if (!(R > 0) || !(h >= 0)) throw new Error('horizontSenkung: Radius ' + R + ' und Augenhöhe ' + h + ' tragen keine Tangente (R > 0, h ≥ 0)');
    return katan2(Math.sqrt(h * (2 * R + h)), R);
  }
  // DER LESER DER HORIZONTLINIE IM BILD: Y die Luma je Pixel (Zeilen von oben, w × hPx, beliebiger Bereich), fovGrad das senkrechte
  // Sichtfeld der Kamera, nickGrad die Neigung ihrer Achse (+ nach oben) → die Höhe der Linie in Grad über der Waagrechten (−: darunter)
  // und ihre Streuung über die Bänder. Die Fluchtlinie der Waagrechten liegt bei Neigung 0 in der Mitte (Zeile hPx/2). Je Band von
  // `baender` Spalten das Profil der mittleren Luma (das Mittel des Bands glättet), darin der KNICK: die Zeile, an der die Luma nach unten
  // am steilsten fällt. Der Rand der Kugel ist dort, wo der Strahl den Boden zu treffen beginnt — sein Weg zum Boden fällt mit der Wurzel
  // der Senkung, die Helligkeit springt; der SAUM der Luft darüber (der hellste Strahl streift sie in ≈ 3 km Höhe) steigt und fällt glatt.
  // Subpixel am Schwerpunkt des Falls über die Nachbar-Zeilen, die Kante zwischen r und r + 1 bei y = r + 1; dann der Median der Bänder.
  // Bis hier las der Leser das Maximum der Helligkeit, den Saum: 0,15° über der Tangente bei 100 km, 0,7° bei 10 km
  function horizontImBild(Y, w, hPx, fovGrad, nickGrad = 0, baender = 16) {
    if (!(w > 0 && hPx > 6 && Y && Y.length >= w * hPx && fovGrad > 0 && fovGrad < 180))
      throw new Error('horizontImBild: ein Bild ' + w + ' × ' + hPx + ' mit Sichtfeld ' + fovGrad + '° trägt keine Linie');
    const G = PI / 180, f = (hPx / 2) / (ksin(fovGrad * G / 2) / kcos(fovGrad * G / 2));
    const nb = Math.max(1, Math.min(baender, w)), lagen = [];
    const p = new Float64Array(hPx);
    for (let b = 0; b < nb; b++) {
      const x0 = Math.floor(b * w / nb), x1 = Math.floor((b + 1) * w / nb);
      for (let r = 0; r < hPx; r++) { let s = 0; for (let x = x0; x < x1; x++) s += Y[r * w + x]; p[r] = s / (x1 - x0); }
      let m = 0;
      for (let r = 1; r + 1 < hPx; r++) if (p[r] - p[r + 1] > p[m] - p[m + 1]) m = r;
      if (!(p[m] - p[m + 1] > 0)) continue;
      let sw = 0, sy = 0;
      for (let q = Math.max(0, m - 1); q <= Math.min(hPx - 2, m + 1); q++) { const d = p[q] - p[q + 1]; if (d > 0) { sw += d; sy += d * (q + 1); } }
      const y = sy / sw;
      // die Höhe des Strahls durch die Mitte des Bands: der Kegel gleicher Senkung schneidet die Bildebene als Bogen (am Rand höher)
      const dx = (x0 + x1) / 2 - w / 2;
      lagen.push([nickGrad + katan((hPx / 2 - y) / Math.sqrt(dx * dx + f * f)) / G, y]);
    }
    if (!lagen.length) return null;
    lagen.sort((a, b) => a[0] - b[0]);
    const [grad, y] = lagen[lagen.length >> 1];
    return { grad, zeile: y, streuungGrad: lagen[lagen.length - 1][0] - lagen[0][0], baender: lagen.length };
  }
  // DER NERV „HORIZONT OHNE KRÜMMUNG“ (O(1), wo die Welt die Augenhöhe in die Tafeln des Himmels legt): die Senkung, die die Tafeln
  // tragen (ihr Boden-Radius RTafel), gegen die Senkung aus dem Radius des Planeten RPlanet, beide in km bei der Augenhöhe hKm —
  // reißt über 0,1° (das Band der Sprosse) → null | der Grund
  function horizontHaelt(RTafel, RPlanet, hKm) {
    if (!(RPlanet > 0)) return 'der Planet trägt keinen Radius (' + RPlanet + ' km)';
    const ist = horizontSenkung(RTafel, hKm) / (PI / 180), soll = horizontSenkung(RPlanet, hKm) / (PI / 180);
    return Math.abs(ist - soll) <= 0.1 ? null : 'Senkung der Tafeln ' + ist.toFixed(3) + '° (Boden ' + RTafel + ' km) gegen die Tangente des Planeten ' + soll.toFixed(3) + '° (R ' + RPlanet + ' km) bei Auge ' + hKm + ' km — über 0,1°';
  }
  // DIE PROBE (rein, Millisekunden): je Höhe 1 · 10 · 100 km ein Bild 64 × 1 080 im Sichtfeld 30° — der Himmel steigt glatt zur Linie
  // des Gesetzes, darüber der SAUM der Luft (+60 Luma, 0,3° über der Linie, σ 0,15°: dort läge das Maximum), an der Linie der Fall auf
  // den Boden, der im Dunst dunkelt, und eine zweite Kante 7° tiefer (der Rand des Fern-Rings); der Leser liest die Linie auf ±0,02°, nie
  // den Saum. Der Mutant (der flache Boden: die Linie an der Fluchtlinie) reißt das Band, und der Nerv
  // feuert am Radius der Tafeln von 3 390 km (Mars), schweigt an 6 371 km → { abwGrad, mutantAbwGrad, nervFeuert, nervStill }
  function horizontProbe(R = PLANET_ERDE.radiusKm) {
    const w = 64, h = 1080, fov = 30, G = PI / 180, f = (h / 2) / (ksin(fov * G / 2) / kcos(fov * G / 2));
    const bild = (elGrad) => {
      const Y = new Float32Array(w * h), y0 = h / 2 - f * ksin(elGrad * G) / kcos(elGrad * G), yRing = h / 2 - f * ksin((elGrad - 7) * G) / kcos((elGrad - 7) * G);
      const ys = y0 - f * ksin(0.3 * G) / kcos(0.3 * G), sg = f * ksin(0.15 * G) / kcos(0.15 * G);
      for (let r = 0; r < h; r++) for (let x = 0; x < w; x++)
        Y[r * w + x] = r + 0.5 < y0 ? 60 + 90 * (r + 0.5) / y0 + 60 * kexp((-0.5 * (r + 0.5 - ys) * (r + 0.5 - ys)) / (sg * sg)) : (r + 0.5 < yRing ? 100 - 30 * (r + 0.5 - y0) / (yRing - y0) : 40) + 6 * (((r * 7 + x * 13) % 11) / 11);
      return Y;
    };
    let abw = 0, mutant = 0;
    for (const hKm of [1, 10, 100]) {
      const soll = horizontSenkung(R, hKm) / G;
      abw = Math.max(abw, Math.abs(horizontImBild(bild(-soll), w, h, fov).grad + soll));
      mutant = Math.max(mutant, Math.abs(horizontImBild(bild(0), w, h, fov).grad + soll));
    }
    return { abwGrad: abw, mutantAbwGrad: mutant, nervFeuert: !!horizontHaelt(3390, R, 10), nervStill: !horizontHaelt(R, R, 10) };
  }
  // GLIED Licht/Auge — WO DIE BLENDE NEU BEGINNT (platz7 9.12., Rot an 2f6b60ff, FUND cc7ff6524e): die Blende des Auges ist eine stetige
  // Funktion der Leuchtdichte (≤ 0,1 EV je Uhrschritt, USNO Circular 171: 0,4–0,5 Dekaden je Grad der Sonne); sie springt nur an der
  // GESCHICHTE — dort steht das erste Bild wie kalt geladen, und wer zwei Bilder vergleicht, vergleicht erst ab dort. Geschichte ist:
  // das erste Bild, ein erklärter Sprung des Himmels (Uhr, Jahr — der Schreiber meldet ihn), ein Sprung des Auges über `sprungM` (Reise,
  // Sonde, Ankunft) und DIE ANKUNFT einer vorläufigen Eingabe — an der EINGABE selbst erkannt, nie an einem Merker des Schreibers (der
  // Merker kam ein Bild zu spät: die Belichtung las den neuen Anker, bevor der Tag ihn als Sprung anwandte): (a) die Tafel des ANKERS
  // (klare Luft am Boden, zuerst gezeichnet) weicht der ersten Tafel des Mediums; (b) die Bahn der Bühne (`BUEHNE_BAHN`: Deklination 0,
  // Zeitgleichung 0, kein Mond) weicht der Bahn des Planeten-Ankers. Gemessen nach dem Laden an der OMEN 9.12.: ≈ 17:15 Uhr 16,265 → 16,268 h,
  // k 1,342 → 17,08 (3,67 EV, Tafel Anker → Medium, Mond 0 → 0,016) · 18:13 Uhr 1,666 → 1,667 h, k 1,851e4 → 1,308e5 (2,82 EV, Breite
  // 0,2756 → −0,8816, Dekl 0 → 0,281). Ein späterer Wechsel der Tafel (eine Stufe des Mediums, 100 m der Augenhöhe) ist KEIN Neubeginn.
  // Rein: `z` = { erklaert, wegM, sprungM, vor, jetzt } mit vor/jetzt = { tafel, bahnVorlaeufig } → der Grund des Neubeginns oder null
  function blendeBeginntNeu(z) {
    const v = z && z.vor, j = (z && z.jetzt) || {};
    if (!v || !v.tafel) return 'erstes Bild';
    if (z.erklaert) return 'Sprung des Himmels';
    if (!(z.wegM <= z.sprungM)) return 'Sprung des Auges';
    if (v.tafel.anker === true && j.tafel !== v.tafel) return 'Ankunft des Mediums';
    if (v.bahnVorlaeufig === true && j.bahnVorlaeufig !== true) return 'Ankunft der Sonne';
    return null;
  }
  // DIE PROBE (rein): die Fälle der Welt — Laden (Tafel des Ankers → des Mediums, Bahn der Bühne → des Ankers) beginnt neu, die Stufe des
  // Mediums danach nicht, der Gang ohne Wechsel nicht, Reise und Uhr-Sprung beginnen neu → { ok, faelle }
  function blendeBeginntNeuProbe() {
    const A = { anker: true }, M1 = { anker: false }, M2 = { anker: false };
    const f = (erklaert, wegM, tv, tj, bv = false, bj = false) => blendeBeginntNeu({ erklaert, wegM, sprungM: 50, vor: tv && { tafel: tv, bahnVorlaeufig: bv }, jetzt: { tafel: tj, bahnVorlaeufig: bj } });
    const faelle = { laden: f(false, 0, A, M1), sonne: f(false, 0, M1, M1, true, false), stufe: f(false, 0, M1, M2), gang: f(false, 0.03, M1, M1), buehne: f(false, 0, M1, M1, true, true), anker: f(false, 0, A, A), reise: f(false, 400, M1, M1), uhr: f(true, 0, M1, M1), erstes: f(false, 0, null, M1) };
    const ok = faelle.laden === 'Ankunft des Mediums' && faelle.sonne === 'Ankunft der Sonne' && faelle.stufe === null && faelle.gang === null && faelle.buehne === null && faelle.anker === null && faelle.reise === 'Sprung des Auges' && faelle.uhr === 'Sprung des Himmels' && faelle.erstes === 'erstes Bild';
    return { ok, faelle };
  }
  function scheibeBytes(S) {
    let n = 0; for (const key of ['sw', 'sm', 'sr', 'sAus', 'sgrp', 'qS', 'pz', 'pom', 'rho', 'nbStart', 'nbList', 'ketten', 'kettenIdx', 'nahtAmp', 'randTafel', 'zKopf', 'zListe', 'zLB', 'zF', 'kKopf', 'kAnz', 'kListe', 'sKopf', 'sListe', 'paarTafel', 'paarZeilen']) if (S[key]) n += S[key].byteLength;
    return n + 128;
  }

    // EIS-ANFANG — der KERN des freien Entwurfs artifacts/entwurf/eis/index.html WORTGLEICH, 22 Namen; geschrieben
    // von `werkbank entwurf einbau eis` (scripts/lib/entwurf-saug.cjs), NIE von Hand ändern — der Beweis zahlengleich im selben Ruf.
    // prettier-ignore
    const EIS = (function () {
        const P = {
          doy: 327,      // 23. November: Zufrieren
          hour: 14.6,    // Ortszeit AKST, Sonne knapp über dem Horizont
          wind: 7,       // m/s aus Ost, ablandig
          swell: 0.9,    // Dünung aus Südwest
          sal: 31,       // psu, Norton Sound
          dT: 0,         // Klimaversatz der Luft
          ev: 0,
        };

        // ------------------------------------------------------------ Gesetze (CPU)
        const LAT = 63.876, LON = -160.788, TZ = -9, D2R = Math.PI / 180;

        // Sonnenstand: Spencer-Reihen (NOAA) für Deklination und Zeitgleichung
        function sunVec(doy, hour) {
          const g = 2 * Math.PI / 365 * (doy - 1 + (hour - 12) / 24);
          const eot = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
          const dec = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
          const tst = hour * 60 + eot + 4 * LON - 60 * TZ;
          const ha = (tst / 4 - 180) * D2R, la = LAT * D2R;
          const up = Math.sin(la) * Math.sin(dec) + Math.cos(la) * Math.cos(dec) * Math.cos(ha);
          const east = -Math.cos(dec) * Math.sin(ha);
          const north = Math.sin(dec) * Math.cos(la) - Math.cos(dec) * Math.sin(la) * Math.cos(ha);
          return [north, up, -east];               // Welt: +x Nord, +y oben, +z West
        }

        // Jahresgang der Lufttemperatur in Unalakleet (Jan ~ -15.8 C, Jul ~ +11.4 C)
        const Ta = (d) => -2.2 + P.dT - 13.6 * Math.cos(2 * Math.PI * (d - 20) / 365);
        function smooth(a, b, x) { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }

        // Meereis aus dem Klima, Tag für Tag ab dem 1. September (Meer offen)
        function seaIce(doy) {
          const Tf = -0.0575 * P.sal;                          // Gefrierpunkt (UNESCO 1983, linear in S)
          const ki = 2.03, ks = 0.31, rho = 917, Lf = 3.34e5;  // Eis-/Schnee-Wärmeleitung, Dichte, Schmelzwärme
          const Q0 = 60;                                       // Kelvin-Tage Wärme der Deckschicht
          let Qc = 0, h = 0, hs = 0, days = 0, land = 0, frozen = false, melt = 0;
          const start = 244, n = (doy - start + 365) % 365;
          for (let i = 0; i <= n; i++) {
            const d = (start + i) % 365, T = Ta(d);
            if (T < -0.5) land += 0.0035; else land = Math.max(0, land - 0.004 * Math.max(T, 0.5));
            if (!frozen) {
              if (T < Tf) Qc += Tf - T; else Qc = Math.max(0, Qc - (T - Tf) * 0.5);
              if (Qc > Q0 && T < Tf) frozen = true;
            }
            if (frozen) {
              if (T < Tf) {
                // Stefan: rho L dh/dt = (Tf - T) / (h/ki + hs/ks + 1/hA)   (Maykut 1986)
                h += 86400 * ki * (Tf - T) / (rho * Lf * (h + (ki / ks) * hs + 0.1));
                days++;
                if (T < -1) hs = Math.min(0.35, hs + 0.0022);
              } else {
                const m = Math.max(0, T - Tf) * 0.009;
                if (hs > 0) hs = Math.max(0, hs - m * 2.5); else h -= m;
                melt += Math.max(0, T - Tf);
                if (h <= 0) { h = 0; hs = 0; frozen = false; Qc = 0; days = 0; melt = 0; }
              }
            }
          }
          let c = frozen ? 1 - Math.exp(-days / 11) : 0;
          if (frozen && melt > 0) c *= Math.exp(-melt / 140);
          const fuse = smooth(0.2, 0.5, h);
          const floe = Math.min(3.2, 0.6 + 7.5 * h) * (0.6 + 0.4 * Math.min(P.swell, 1.5));
          return { Tf, h, hs, c, fuse, floe, days, land: Math.min(0.5, land), T: Ta(doy) };
        }
        function formName(s) {
          if (s.c < 0.03) return 'offenes Wasser';
          if (s.h < 0.03) return 'Frazil- und Grease-Eis';
          if (s.fuse < 0.15) return P.swell > 0.2 ? 'Pfannkucheneis in Grease-Eis' : 'Nilas';
          if (s.fuse < 0.85) return 'verkittete Pfannkuchen, graues Jungeis';
          return s.h < 0.7 ? 'einjähriges dünnes Festeis' : 'einjähriges Festeis';
        }

        // Atmosphäre (gleiche Konstanten wie der Himmel-Shader): Sonnenfarbe am Boden
        const RE = 6360e3, RA = 6460e3;
        const BR = [5.802e-6, 13.558e-6, 33.1e-6], BMe = 4.44e-6, BO = [0.65e-6, 1.881e-6, 0.085e-6];
        function sunTransmittance(sd) {
          const y0 = RE + 10, b = y0 * sd[1], c = y0 * y0 - RA * RA;
          const L = -b + Math.sqrt(b * b - c), N = 200, ds = L / N;
          let r = 0, m = 0, o = 0;
          for (let i = 0; i < N; i++) {
            const t = ds * (i + 0.5);
            const alt = Math.hypot(sd[0] * t, y0 + sd[1] * t, sd[2] * t) - RE;
            if (alt < 0) return [0, 0, 0];
            r += Math.exp(-alt / 8000); m += Math.exp(-alt / 1200); o += Math.max(0, 1 - Math.abs(alt - 25000) / 15000);
          }
          r *= ds; m *= ds; o *= ds;
          return [0, 1, 2].map((k) => Math.exp(-(BR[k] * r + BMe * m + BO[k] * o)));
        }

        // Treibholz: gebleichte Stämme auf Strandwall und Hinterstrand
        function makeLogs() {
          let s = 20231004;
          const rnd = () => ((s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
          const A = [], B = [];
          for (let i = 0; i < 16; i++) {
            const x = -26 + rnd() * 46, d = 6 + rnd() * 20, z = 40 + 0.13 * x - d;
            const ang = Math.atan2(0.13, 1) + (rnd() - 0.5) * (rnd() < 0.3 ? 2.8 : 0.6);
            const len = 1.0 + rnd() * rnd() * 5.0, r = 0.11 + rnd() * rnd() * 0.32;
            A.push(x, z, r, len); B.push(Math.cos(ang), Math.sin(ang), rnd(), 0);
          }
          return { A: new Float32Array(A), B: new Float32Array(B) };
        }
        const LOGS = makeLogs();

        // ── PARAMETER: jede Stellgroesse als Zahl — Wert = Zustand der Szene, Bereich = Regler, Quelle = ihr Gesetz ──
        // Gefrierpunkt des Meerwassers: Fofonoff & Millard 1983 (UNESCO), Tf(S=31 psu) = -1.69 C; die Seite rechnet linear -0.0575 S = -1.78 C
        const PARAMETER = [
          { name: 'doy', wert: P.doy, bereich: [1, 365], quelle: 'Jahresgang der Luft: Ta = -2.2 - 13.6 cos(2 pi (d - 20) / 365)' },
          { name: 'hour', wert: P.hour, bereich: [7, 19], quelle: 'Sonnenstand: Spencer-Reihen (NOAA), Deklination und Zeitgleichung' },
          { name: 'wind', wert: P.wind, bereich: [0, 20], quelle: 'Wind m/s aus Ost: Seerauch und Wellen' },
          { name: 'swell', wert: P.swell, bereich: [0, 2], quelle: 'Duenung: Schollengroesse 0.6 + 0.4 min(swell, 1.5)' },
          { name: 'sal', wert: P.sal, bereich: [0, 40], quelle: 'Gefrierpunkt Tf = -0.0575 S (UNESCO 1983)' },
          { name: 'dT', wert: P.dT, bereich: [-15, 15], quelle: 'Klimaversatz der Luft in K' },
          { name: 'ev', wert: P.ev, bereich: [-3, 3], quelle: 'Belichtung EV' },
        ];
        // derive: der Zustand des Orts EINMAL — Sonne, Meereis, Sonnenfarbe am Boden (P ist der Zustand der Szene, p setzt ihn)
        function derive(p) {
          Object.assign(P, p);
          const sd = sunVec(P.doy, P.hour);
          const ice = seaIce(P.doy);
          const T = sunTransmittance(sd[1] > -0.02 ? [sd[0], Math.max(sd[1], 0.0005), sd[2]] : [1, 0.0005, 0]);
          const I = 20;
          const sunCol = sd[1] > -0.01 ? T.map((x) => x * I * smooth(-0.01, 0.005, sd[1])) : [0, 0, 0];
          return { sd, ice, T, I, sunCol, form: formName(ice) };
        }
        // build: das Treibholz als Zahlen (je Stamm x, z, Radius, Laenge · Richtung, Saat); in der Ferne liegen weniger Staemme (16 nah)
        function build(p, naehe = 1) {
          const n = Math.max(4, Math.min(16, Math.round(16 * naehe)));
          return { staemme: LOGS.A.slice(0, 4 * n), achsen: LOGS.B.slice(0, 4 * n) };
        }
        // lehren: jede Lehre als Soll-Band gegen ihren Ist-Wert am selben Zustand, der gezeichnet wird
        function lehren(p) {
          Object.assign(P, p);
          const L = [
            { name: 'Gefrierpunkt bei S psu', soll: [-1.79, -1.59], ist: seaIce(P.doy).Tf, quelle: 'Fofonoff & Millard 1983: Tf(31) = -1.69 C' },
            { name: 'Luft Januar Unalakleet', soll: [-17.5, -14.0], ist: Ta(20), quelle: 'Normalwert Jan ~ -15.8 C' },
            { name: 'Luft Juli Unalakleet', soll: [10.0, 13.0], ist: Ta(202.5), quelle: 'Normalwert Jul ~ +11.4 C' },
          ];
          return L.map((l) => Object.assign(l, { ok: l.ist >= l.soll[0] && l.ist <= l.soll[1] }));
        }
        return { P, LAT, sunVec, Ta, smooth, seaIce, formName, RE, BR, sunTransmittance, makeLogs, LOGS, PARAMETER, derive, build, lehren, LON, TZ, D2R, RA, BMe, BO };
    })();
    // EIS-ENDE
    // FREMDE_ATMOSPHAEREN-ANFANG — der KERN des freien Entwurfs artifacts/entwurf/fremde-atmosphaeren/index.html WORTGLEICH, 13 Namen; geschrieben
    // von `werkbank entwurf einbau fremde-atmosphaeren` (scripts/lib/entwurf-saug.cjs), NIE von Hand ändern — der Beweis zahlengleich im selben Ruf.
    // prettier-ignore
    const FREMDE_ATMOSPHAEREN = (function () {
        // Fremde Atmosphären — das Gesetzbuch. Reine Funktionen: Zahlen hinein, Zahlen/Typed Arrays heraus, Zufall nur aus der Saat.
        // Eine andere Form (Erde-Abend, Mars-Mittag, Staubsturm, Titan) ist ein anderer Wert dieser Tabelle, kein neuer Bau.
        const PARAMETER = [
          // [Name, min, max, Quelle, Wert der Szene]
          ['planetRadius', 2.4397e6, 6.371e6, 'Mars 3 389,5 km (IAU, Archinal 2018); Erde 6 371 km', 3.3895e6],
          ['schwere', 1.35, 9.81, 'Mars 3,71 m/s² · Titan 1,35 · Erde 9,81', 3.71],
          ['druck', 30, 1.0e7, 'Mars 400–1 000 Pa, Gusev ≈ 700 Pa (Haberle 2017) · Erde 101 325 · Venus 9,2 MPa', 700],
          ['molmasse', 0.028, 0.044, 'Mars 95 % CO2 → 0,04334 kg/mol · Luft 0,02897', 0.04334],
          ['rayleighKoeff', 1, 2.6, 'Rayleigh-Querschnitt rel. Luft: N2 ≈ 1, CO2 ≈ 2,45 (Sneep & Ubachs 2005)', 2.45],
          ['temperatur', 90, 740, 'Mars-Mittel 210 K (Haberle 2017) · Erde 288 · Titan 94', 210],
          ['sonnenAbstand', 0.39, 9.6, 'AE; Mars 1,38–1,67, Spirit Sol 489 ≈ 1,49', 1.49],
          ['tauStaub', 0.0, 5, 'Staub-τ bei 880 nm: MER 0,2–1, Staubsturm 2007 > 4 (Lemmon 2015)', 0.55],
          ['staubSkala', 5e3, 15e3, 'Staub gut gemischt bis ~ Gas-Skalenhöhe 11 km (Pollack 1979)', 11e3],
          ['rEff', 0.5, 3, 'effektiver Staubradius 1,5 µm (Wolff & Clancy 2003; Lemmon 2004: 1,47 µm)', 1.5],
          ['nuEff', 0.1, 0.6, 'effektive Varianz 0,3 (Wolff & Clancy 2003)', 0.3],
          ['omegaRot', 0.9, 0.99, 'Einfachstreualbedo 670 nm 0,96–0,98 (Tomasko 1999; Wolff 2009)', 0.97],
          ['omegaGruen', 0.75, 0.95, '550 nm 0,85–0,93 (Ockert-Bell 1997; Wolff 2009)', 0.89],
          ['omegaBlau', 0.5, 0.88, '450 nm 0,60–0,80, Eisenoxid schluckt Blau (Ockert-Bell 1997; Tomasko 1999)', 0.7],
          ['gKoerper', 0.2, 0.5, 'Brechungs-/Reflexionsanteil; ergibt g_gesamt 0,63–0,70 (Wolff 2009)', 0.38],
          ['sonneHoehe', 0, 90, 'Grad über dem Horizont; Foto: Sonnenuntergang', 2.4],
          ['sonneAzimut', -40, 40, 'Grad rechts der Blickachse (Blick nach Westen)', 12],
          ['huegelHoehe', 30, 120, 'Husband Hill ≈ 90 m über der Gusev-Ebene (Squyres 2006)', 92],
          ['hurst', 0.6, 0.9, 'Hurst-Exponent Mars-Gelände 0,7–0,85 (Orosei 2003)', 0.8],
          ['rauheit1m', 0.005, 0.08, 'RMS-Höhe bei 1 m Basis, Gusev-Ebene 0,02–0,04 m (Golombek 2005)', 0.03],
          ['steinEbene', 0.02, 0.2, 'Steinbedeckung k Gusev-Ebene 0,05–0,10 (Golombek 2005)', 0.07],
          ['steinHuegel', 0.1, 0.4, 'Columbia Hills felsiger, k 0,15–0,35 (Golombek 2006)', 0.24],
          ['kraterSaettigung', 0, 0.1, 'Anteil der Gault-Sättigung N(>D) = 1,54·D^-2 m^-2 (Gault 1970); Gusev nahe Gleichgewicht (Golombek 2006)', 0.035],
          ['kraterDDMax', 0.1, 0.2, 'd/D frisch 0,2 (Pike 1977); Gusev-Hohlformen ≈ 0,1 und flacher (Golombek 2006)', 0.2],
          ['windAzimut', 0, 360, 'Windschweife zeigen nach SSO ≈ 150° (Greeley 2004)', 150],
          ['kameraHoehe', 1.0, 2.0, 'Pancam-Mast 1,54 m über Grund (Bell 2003)', 1.54],
          ['kameraX', -400, 400, 'Standort (m, +x = Norden) am Sporn', -95],
          ['kameraZ', -400, 400, 'Standort (m, +z = Osten)', -60],
          ['saat', 1, 1e9, 'Saat', 4711],
        ];
        const WERTE = (tab) => Object.fromEntries(tab.map((z) => [z[0], z[4]]));

        function rng(seed) {
          let a = seed >>> 0;
          return () => {
            a = (a + 0x6d2b79f5) | 0;
            let t = Math.imul(a ^ (a >>> 15), 1 | a);
            t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
          };
        }
        function rauschen2(seed) {
          const r = rng(seed), perm = new Uint16Array(512), gx = new Float32Array(256), gz = new Float32Array(256);
          const p = [...Array(256).keys()];
          for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
          for (let i = 0; i < 512; i++) perm[i] = p[i & 255];
          for (let i = 0; i < 256; i++) { const a = r() * Math.PI * 2; gx[i] = Math.cos(a); gz[i] = Math.sin(a); }
          return (x, z) => {
            const xf = Math.floor(x), zf = Math.floor(z), fx = x - xf, fz = z - zf;
            const X = xf & 255, Z = zf & 255;
            const u = fx * fx * fx * (fx * (fx * 6 - 15) + 10), v = fz * fz * fz * (fz * (fz * 6 - 15) + 10);
            const h00 = perm[perm[X] + Z], h10 = perm[perm[X + 1] + Z], h01 = perm[perm[X] + Z + 1], h11 = perm[perm[X + 1] + Z + 1];
            const a = gx[h00] * fx + gz[h00] * fz, b = gx[h10] * (fx - 1) + gz[h10] * fz;
            const c = gx[h01] * fx + gz[h01] * (fz - 1), d = gx[h11] * (fx - 1) + gz[h11] * (fz - 1);
            return 1.41 * (a + (b - a) * u + (c - a + (a - b + d - c) * u) * v);
          };
        }
        function rauschen3(seed) { // Wert-Rauschen 3D, für die Steingestalt
          const h = (x, y, z) => { let n = (x * 374761393 + y * 668265263 + z * 1274126177 + seed * 974634281) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296 * 2 - 1; };
          return (x, y, z) => {
            const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), fx = x - xi, fy = y - yi, fz = z - zi;
            const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), w = fz * fz * (3 - 2 * fz);
            const L = (a, b, t) => a + (b - a) * t;
            return L(L(L(h(xi, yi, zi), h(xi + 1, yi, zi), u), L(h(xi, yi + 1, zi), h(xi + 1, yi + 1, zi), u), v),
              L(L(h(xi, yi, zi + 1), h(xi + 1, yi, zi + 1), u), L(h(xi, yi + 1, zi + 1), h(xi + 1, yi + 1, zi + 1), u), v), w);
          };
        }
        const glatt = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

        // ---- derive: jede abgeleitete Größe aus den Parametern ----
        function derive(p) {
          const d = { p };
          const NA = 6.02214e23;
          d.skalenHoehe = (8.314462 * p.temperatur) / (p.molmasse * p.schwere); // H = RT/(Mg)
          d.RHs = p.planetRadius / p.staubSkala; // Kugelschale der Luftmasse (Staub)
          d.F = 1361 / (p.sonnenAbstand * p.sonnenAbstand); // Sonnenkonstante 1361 W/m² (Kopp & Lean 2011) / d²
          const saeuleErde = 101325 / ((0.02897 / NA) * 9.80665), saeule = p.druck / ((p.molmasse / NA) * p.schwere);
          d.tauR550 = 0.0973 * (saeule / saeuleErde) * p.rayleighKoeff; // Erde 0,0973 bei 550 nm (Bodhaine 1999)
          d.lambda = [0.65, 0.55, 0.45]; // µm, Kanäle R G B
          d.tauR = d.lambda.map((l) => d.tauR550 * Math.pow(0.55 / l, 4.08));
          d.tauStaub = d.lambda.map(() => p.tauStaub); // Ångström-Exponent ≈ 0 im Sichtbaren (Lemmon 2004)
          d.x = d.lambda.map((l) => (2 * Math.PI * p.rEff) / l); // Größenparameter
          d.omega = [p.omegaRot, p.omegaGruen, p.omegaBlau];
          d.omegaK = d.omega.map((w) => 2 * w - 1); // Q_ext ≈ 2: die Hälfte ist Beugung (verlustfrei), nur die andere Hälfte schluckt
          d.gGesamt = d.omega.map((w, i) => (0.5 * (1 - 1 / (d.x[i] * d.x[i])) + 0.5 * d.omegaK[i] * p.gKoerper) / w);
          // log-normale Größenverteilung, 3-Punkt-Gauß-Hermite, nach Querschnitt gewichtet
          const s = Math.sqrt(Math.log(1 + p.nuEff)), f = Math.exp(Math.sqrt(3) * s);
          const wn = [1 / 6, 2 / 3, 1 / 6], fr = [1 / f, 1, f], wa = wn.map((w, i) => w * fr[i] * fr[i]);
          const sa = wa.reduce((a, b) => a + b, 0);
          d.groessen = fr; d.groessenGewicht = wa.map((w) => w / sa);
          const el = (p.sonneHoehe * Math.PI) / 180, az = (p.sonneAzimut * Math.PI) / 180;
          d.sonne = [Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)];
          d.sonneRadius = ((0.5332 / 2) * Math.PI / 180) / p.sonnenAbstand; // 32′ bei 1 AE
          d.wind = [Math.cos((p.windAzimut * Math.PI) / 180), Math.sin((p.windAzimut * Math.PI) / 180)]; // +x = Norden, +z = Osten
          d.kraterGault = 1.54;
          d.qVon = (k) => 1.79 + 0.152 / k; // Golombek & Rapp 1997
          // Gelände-Anordnung: Blick nach Westen (-z), Husband-Massiv hinten links, ein Sporn läuft vorn links zur Ebene hinab
          d.massiv = [-260, 260, 260];
          d.sporn = [[-190, 70], [150, -720]];
          d.kamera = [p.kameraX, p.kameraZ];
          return d;
        }

        // ---- Gelände: Funktion des Orts ----
        function gelaendeGesetz(d) {
          const p = d.p, S = p.saat;
          const nW1 = rauschen2(S + 11), nW2 = rauschen2(S + 12), nF = rauschen2(S + 13), nO = rauschen2(S + 14), nK = rauschen2(S + 15);
          const [A, B] = d.sporn, bx = B[0] - A[0], bz = B[1] - A[1], bl = Math.hypot(bx, bz), ux = bx / bl, uz = bz / bl;
          // huegel(x,z): großer Bau — Massiv ∪ Sporn, weich vereinigt
          function huegel(x, z) {
            const wx = x + 55 * nW1(x / 420, z / 420), wz = z + 55 * nW2(x / 420, z / 420);
            const mx = (wx - d.massiv[0]) / d.massiv[2], mz = (wz - d.massiv[1]) / (d.massiv[2] * 0.85);
            const m = p.huegelHoehe * Math.exp(-(mx * mx + mz * mz));
            const ax = wx - A[0], az = wz - A[1];
            const tt = (ax * ux + az * uz) / bl, t = Math.min(1.15, Math.max(-0.3, tt)), lat = ax * uz - az * ux;
            const kamm = p.huegelHoehe * Math.max(0, 1 - 0.95 * Math.pow(Math.max(0, t), 1.4)) * glatt(-0.3, 0.05, t);
            const w = 95 + 130 * Math.max(0, t);
            const s = kamm * Math.exp(-(lat / w) * (lat / w)) * (lat < 0 ? 1 : 1);
            const k = 7; return k * Math.log(Math.exp(m / k) + Math.exp(s / k)) - k * Math.log(2) * Math.exp(-Math.abs(m - s) / k) * 0; // glattes Maximum
          }
          // fBm mit Hurst-Exponent; Oktaven nur bis zur Wellenlänge, die das Gitter tragen kann (lamMin)
          function relief(x, z, lamMin, hm) {
            let h = 0, lam = 256, g = 0; // oberhalb ~250 m knickt das Mars-Spektrum ab (Orosei 2003): Ebene bleibt eben
            const a1 = p.rauheit1m / 0.36;
            while (lam > lamMin * 0.5 && g < 20) {
              const fade = glatt(lamMin * 0.5, lamMin, lam);
              h += fade * a1 * Math.pow(lam, p.hurst) * nF(x / lam + g * 17.3, z / lam - g * 7.1) * (1 + 0.5 * hm);
              lam *= 0.5; g++;
            }
            // Felsbänke am Hang: gratartiges Rauschen, 48 m … 1,5 m
            lam = 48;
            let o = 0;
            while (lam > Math.max(1.5, lamMin * 0.5)) {
              const fade = glatt(lamMin * 0.5, lamMin, lam);
              const n = 1 - Math.abs(nO(x / lam + 3.3, z / lam + 1.7));
              o += fade * 0.025 * lam * n * n * n * n;
              lam *= 0.5;
            }
            return h + o * hm * hm;
          }
          const flecken = (x, z) => nK(x / 35, z / 35) * 0.6 + nK(x / 9 + 5, z / 9) * 0.4;
          return { huegel, relief, flecken };
        }

        // ---- build: die Gestalt in Schichten. naehe = { px: Winkel eines Pixels (rad), blickAzimut (rad) } ----
        function build(p, naehe) {
          const d = derive(p), G = gelaendeGesetz(d), R = rng(p.saat);
          const px = naehe.px, blick = naehe.blickAzimut || 0;
          // Schicht 1 · GRUND: polares Gitter um das Auge. Kante tangential = 8 px; radial = 3·tangential, in der Ferne
          //   so weit, dass die verkürzte Kante (Höhe H über der Ebene: Δ = H·dr/r²) ≥ 4 px bleibt. Die Dreiecke folgen den Pixeln.
          const S = Math.max(64, Math.round((2 * Math.PI) / (8 * px) / 8) * 8);
          const dTh = (2 * Math.PI) / S, r0 = 0.22, rMax = 42000, Href = 100;
          const RR = [r0];
          while (RR[RR.length - 1] < rMax) { const r = RR[RR.length - 1]; RR.push(r * (1 + Math.max(3 * dTh, (4 * px * r) / Href))); }
          const NR = RR.length;
          const ringOf = (r) => { // gebrochener Ring-Index
            if (r <= r0) return 0; if (r >= RR[NR - 1]) return NR - 1;
            let lo = 0, hi = NR - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (RR[m] <= r) lo = m; else hi = m; }
            return lo + (r - RR[lo]) / (RR[lo + 1] - RR[lo]);
          };
          const NV = NR * S + 1;
          const X = new Float32Array(NV), Z = new Float32Array(NV), Y = new Float32Array(NV), HM = new Float32Array(NV);
          const staub = new Float32Array(NV), sicht = new Float32Array(NV).fill(1);
          const cx = d.kamera[0], cz = d.kamera[1];
          const sinT = new Float64Array(S), cosT = new Float64Array(S);
          for (let j = 0; j < S; j++) { const th = j * dTh - Math.PI; sinT[j] = Math.sin(th); cosT[j] = Math.cos(th); }
          for (let i = 0; i < NR; i++) {
            const r = RR[i], lamMin = 2 * Math.max(3 * r * dTh, i + 1 < NR ? RR[i + 1] - r : 0), kr = (r * r) / (2 * p.planetRadius);
            for (let j = 0; j < S; j++) {
              const v = i * S + j, x = cx + r * sinT[j], z = cz - r * cosT[j];
              const hb = G.huegel(x, z), hm = glatt(4, 45, hb);
              X[v] = x; Z[v] = z; HM[v] = hm;
              Y[v] = hb + G.relief(x, z, Math.max(lamMin, 0.012), hm) - kr;
              staub[v] = 0.45 + 0.35 * G.flecken(x, z) - 0.25 * hm;
            }
          }
          { const v = NR * S; X[v] = cx; Z[v] = cz; let s = 0; for (let j = 0; j < S; j++) s += Y[j]; Y[v] = s / S; HM[v] = HM[0]; staub[v] = staub[0]; }

          // Polare Gitter-Abfrage: welche Ecken liegen im Kreis (x,z,rad)?
          function proKreis(x, z, rad, fn) {
            const rx = x - cx, rz = z - cz, rc = Math.hypot(rx, rz);
            const iLo = Math.max(0, Math.floor(ringOf(rc - rad)));
            const iHi = Math.min(NR - 1, Math.ceil(ringOf(rc + rad)));
            let jLo = 0, jHi = S - 1;
            if (rc > rad * 1.01) {
              const thc = Math.atan2(rx, -rz), dt = Math.asin(rad / rc);
              jLo = Math.floor((thc - dt + Math.PI) / dTh); jHi = Math.ceil((thc + dt + Math.PI) / dTh);
            }
            for (let i = iLo; i <= iHi; i++) for (let jj = jLo; jj <= jHi; jj++) {
              const j = ((jj % S) + S) % S, v = i * S + j, dx = X[v] - x, dz = Z[v] - z, dd = dx * dx + dz * dz;
              if (dd <= rad * rad) fn(v, dx, dz, Math.sqrt(dd));
            }
          }
          function hoeheBei(x, z) { // genau auf dem gezeichneten Dreieck (a,b,c | b,e,c)
            const rx = x - cx, rz = z - cz, r = Math.hypot(rx, rz);
            if (r < r0) return Y[NR * S];
            const fi = ringOf(r), fj = (Math.atan2(rx, -rz) + Math.PI) / dTh;
            const i0 = Math.min(NR - 2, Math.floor(fi)), j0 = Math.floor(fj), ti = fi - i0, tj = fj - j0;
            const a = (i, j) => Y[i * S + (((j % S) + S) % S)];
            const A = a(i0, j0), Bq = a(i0, j0 + 1), C = a(i0 + 1, j0), E = a(i0 + 1, j0 + 1);
            return ti + tj <= 1 ? A + (Bq - A) * tj + (C - A) * ti : E + (C - E) * (1 - tj) + (Bq - E) * (1 - ti);
          }

          // Schicht 2 · KRATER: Größen-Häufigkeit N(>D) = f·1,54·D^-2 (Gault 1970), nur wo D ≥ 10 px
          const krater = [];
          if (p.kraterSaettigung > 0) for (let b = 0; b < 9; b++) {
            const Dlo = Math.pow(2, b), Dhi = Dlo * 2;
            const Rb = Math.min(16000, Dlo / (10 * px));
            const n = p.kraterSaettigung * d.kraterGault * (1 / (Dlo * Dlo) - 1 / (Dhi * Dhi)) * Math.PI * Rb * Rb;
            const cnt = Math.floor(n + R());
            for (let c = 0; c < cnt; c++) {
              const u = R(), D = 1 / Math.sqrt(1 / (Dlo * Dlo) - u * (1 / (Dlo * Dlo) - 1 / (Dhi * Dhi)));
              const rr = Rb * Math.sqrt(R()), th = R() * Math.PI * 2;
              const x = cx + rr * Math.sin(th), z = cz - rr * Math.cos(th);
              if (Math.hypot(x - cx, z - cz) < D * 0.8 + 3) continue; // das Auge steht nicht im Krater
              const dD = 0.025 + (p.kraterDDMax - 0.025) * Math.pow(R(), 2.2); // die meisten sind abgetragene Hohlformen
              krater.push({ x, z, D, dD });
            }
          }
          for (const k of krater) {
            const Rk = k.D / 2, tiefe = k.dD * k.D, wall = 0.036 * k.D * (k.dD / 0.2), nExp = 2 + 3 * (1 - k.dD / p.kraterDDMax);
            let hmK = 0; proKreis(k.x, k.z, 0.1, (v) => { hmK = HM[v]; });
            const amp = 1 - 0.65 * hmK;
            proKreis(k.x, k.z, Rk * 2.2, (v, dx, dz, rho) => {
              const s = rho / Rk;
              let h;
              if (s < 1) { h = -tiefe + (tiefe + wall) * Math.pow(s, nExp); staub[v] += 0.55 * (1 - s * s) * (1 - k.dD / p.kraterDDMax); }
              else h = wall * Math.pow(s, -3) * (1 - glatt(1.6, 2.2, s)); // Auswurf ∝ (r/R)^-3 (McGetchin 1973)
              Y[v] += h * amp;
            });
          }

          // Schicht 3 · STEINE: Golombek & Rapp 1997 — kumulative Flächenbedeckung F_k(D) = k·e^(-q(k)·D)
          //   Anzahldichte n(D) = k·q·e^(-qD) / (π D²/4). Kleinster Stein = 6 px; nur im Blickfächer ±80°.
          const steine = [];
          const sektor = (80 * Math.PI) / 180, Dmax = 2.4;
          const nDichte = (k, qq, D) => (k * qq * Math.exp(-qq * D)) / ((Math.PI * D * D) / 4);
          let r = 0.35;
          while (r < 600) {
            const dr = Math.max(0.03, r * 0.06), rm = r + dr / 2;
            const Dmin = Math.max(0.012, 4 * px * rm);
            if (Dmin < Dmax) {
              const nTh = Math.max(1, Math.round((2 * sektor * rm) / dr)), dth = (2 * sektor) / nTh;
              for (let c = 0; c < nTh; c++) {
                const th = blick - sektor + (c + 0.5) * dth, x0 = cx + rm * Math.sin(th), z0 = cz - rm * Math.cos(th);
                const hb = G.huegel(x0, z0), hm = glatt(4, 45, hb);
                const k = Math.max(0.01, (p.steinEbene + (p.steinHuegel - p.steinEbene) * hm) * (0.75 + 0.6 * G.flecken(x0 * 1.7, z0 * 1.7)));
                const qq = d.qVon(k);
                let integ = 0; const NQ = 24, lr = Math.log(Dmax / Dmin);
                for (let s = 0; s < NQ; s++) { const D = Dmin * Math.exp(((s + 0.5) / NQ) * lr); integ += nDichte(k, qq, D) * D * (lr / NQ); }
                const lam = integ * rm * dth * dr;
                let cnt;
                if (lam > 30) cnt = Math.max(0, Math.round(lam + Math.sqrt(lam) * Math.sqrt(-2 * Math.log(R() + 1e-9)) * Math.cos(6.2832 * R())));
                else { cnt = 0; let L = Math.exp(-lam), pp = R(); while (pp > L) { cnt++; pp *= R(); } }
                for (let s = 0; s < cnt; s++) {
                  let D; for (;;) { const u = R(); D = 1 / (1 / Dmin - u * (1 / Dmin - 1 / Dmax)); if (R() < Math.exp(-qq * (D - Dmin))) break; }
                  const rr = r + R() * dr, tt = blick - sektor + (c + R()) * dth;
                  const x = cx + rr * Math.sin(tt), z = cz - rr * Math.cos(tt);
                  steine.push({ x, z, D, r: rr, form: Math.floor(R() * 8), dreh: R() * Math.PI * 2, b: 0.62 + 0.3 * R(), c: 0.42 + 0.32 * R(), grab: 0.05 + 0.3 * R(), kipp: R(), kipp2: R() });
                }
              }
            }
            r += dr;
          }
          // Schicht 4 · WINDSCHWEIFE: Sand im Lee jedes Steins, Länge ≈ 3–5·D, flacher als der Stein (Greeley 2004)
          const wx = d.wind[0], wz = d.wind[1];
          for (const s of steine) {
            if (s.D < 0.06 || s.r > 110) continue;
            const Rr = s.D * 0.5, L = s.D * (3 + 2.5 * s.kipp), a0 = Rr * 0.55;
            proKreis(s.x + wx * L * 0.5, s.z + wz * L * 0.5, L * 0.5 + Rr, (v) => {
              const dx = X[v] - s.x, dz = Z[v] - s.z, al = dx * wx + dz * wz, lat = dx * wz - dz * wx;
              if (al <= a0 || al >= L) return;
              const t = (al - a0) / (L - a0), w = Rr * (0.9 - 0.55 * t), h = 0.16 * s.D * Math.pow(1 - t, 1.2) * Math.exp(-(lat / w) * (lat / w)) * glatt(0, Rr * 0.5, al - a0);
              Y[v] += h; staub[v] += Math.min(0.7, (h / (0.16 * s.D)) * 0.9);
            });
          }
          // Sitz auf dem Grund (nach den Schweifen): der Stein liegt AUF dem Regolith — Sitzhöhe = höchster Punkt unter der Grundfläche
          for (const s of steine) {
            const e = Math.max(0.05, s.D * 0.5), f = s.D * 0.35;
            s.y = Math.max(hoeheBei(s.x, s.z), hoeheBei(s.x + f, s.z), hoeheBei(s.x - f, s.z), hoeheBei(s.x, s.z + f), hoeheBei(s.x, s.z - f));
            const gx = (hoeheBei(s.x + e, s.z) - hoeheBei(s.x - e, s.z)) / (2 * e), gz = (hoeheBei(s.x, s.z + e) - hoeheBei(s.x, s.z - e)) / (2 * e);
            const nl = Math.hypot(gx, 1, gz); s.n = [-gx / nl, 1 / nl, -gz / nl];
          }
          for (const s of steine) {
            if (s.r > 140) continue;
            const Rr = s.D * 0.5;
            // Himmelssicht am Fuß: ein Stein der Höhe h verdeckt aus Abstand ρ etwa den Raumwinkelanteil ½·(1 − cos(atan(h/ρ)))
            const hS = s.D * s.c * 0.5 * (1.6 - s.grab);
            proKreis(s.x, s.z, Rr * 2.2, (v, dx, dz, rho) => {
              const rr2 = Math.max(rho - Rr * 0.85, 0.002);
              const occ = 0.5 * (1 - Math.cos(Math.atan(hS / rr2))) * (rho > Rr * 0.85 ? 1 : 0);
              sicht[v] = Math.min(sicht[v], 1 - occ);
            });
          }
          for (let v = 0; v < NV; v++) staub[v] = Math.min(1, Math.max(0, staub[v]));

          // Indizes + Normalen des Grunds
          const idx = new Uint32Array((NR - 1) * S * 6 + S * 3);
          let n = 0;
          for (let i = 0; i < NR - 1; i++) for (let j = 0; j < S; j++) {
            const a = i * S + j, b = i * S + ((j + 1) % S), c = a + S, e = b + S;
            idx[n++] = a; idx[n++] = b; idx[n++] = c; idx[n++] = b; idx[n++] = e; idx[n++] = c;
          }
          for (let j = 0; j < S; j++) { idx[n++] = NR * S; idx[n++] = (j + 1) % S; idx[n++] = j; }
          const pos = new Float32Array(NV * 3), nrm = new Float32Array(NV * 3);
          for (let v = 0; v < NV; v++) { pos[v * 3] = X[v]; pos[v * 3 + 1] = Y[v]; pos[v * 3 + 2] = Z[v]; }
          flaechenNormalen(pos, idx, nrm);
          const grund = { pos, nrm, sicht, staub, idx, S, NR, dTh, r0 };

          // Steinformen: 8 Urformen × 3 Nähen (Ikosaeder 1 / 2 / 4 Teilungen); dieselbe Gestalt-Funktion für jede Nähe
          const formen = [];
          for (let f = 0; f < 8; f++) formen.push([0, 1, 2, 4].map((t) => steinForm(p.saat * 31 + f * 101, t)));
          // Instanz-Matrizen je (Form, Nähe); Nähe aus den Pixeln, die der Stein füllt (≈ 4–16 px² je Dreieck)
          const gruppen = new Map();
          for (const s of steine) {
            const Dpx = s.D / (s.r * px), lod = Dpx > 120 ? 3 : Dpx > 35 ? 2 : Dpx > 10 ? 1 : 0;
            const key = s.form * 4 + lod;
            if (!gruppen.has(key)) gruppen.set(key, []);
            const a = s.D * 1.15 * 0.5, c = s.D * s.c * 0.5, b = s.D * (0.85 * s.b / 0.77) * 0.5;
            // oben = Hangnormale (der Stein ruht auf dem Hang) + Zufallskippung ±8°
            let ux2 = s.n[0] + (s.kipp - 0.5) * 0.28, uy2 = s.n[1], uz2 = s.n[2] + (s.kipp2 - 0.5) * 0.28;
            const ul = Math.hypot(ux2, uy2, uz2); ux2 /= ul; uy2 /= ul; uz2 /= ul;
            let fx = Math.cos(s.dreh), fz = Math.sin(s.dreh), fy = 0;
            const dp = fx * ux2 + fy * uy2 + fz * uz2; fx -= dp * ux2; fy -= dp * uy2; fz -= dp * uz2;
            const fl = Math.hypot(fx, fy, fz); fx /= fl; fy /= fl; fz /= fl;
            const rx = uy2 * fz - uz2 * fy, ry = uz2 * fx - ux2 * fz, rz = ux2 * fy - uy2 * fx;
            const y = s.y + (0.55 - s.grab) * c; // Fuß der Urform liegt bei −0,55: eingesunken um grab·c
            gruppen.get(key).push(rx * a, ry * a, rz * a, 0, ux2 * c, uy2 * c, uz2 * c, 0, fx * b, fy * b, fz * b, 0, s.x, y, s.z, 1);
          }
          const gruppenArr = [...gruppen].map(([k, m]) => ({ form: Math.floor(k / 4), lod: k % 4, matrizen: new Float32Array(m) }));
          // Sicht zur Sonne: höchster Geländewinkel in Sonnenrichtung gegen die Scheibe (für das Objektiv-Streulicht)
          const auge = hoeheBei(cx, cz) + p.kameraHoehe, az = Math.atan2(d.sonne[0], -d.sonne[2]);
          let hor = -Math.PI / 2;
          for (let rr = 0.5; rr < rMax * 0.9; rr *= 1.02) {
            const x = cx + rr * Math.sin(az), z = cz - rr * Math.cos(az);
            hor = Math.max(hor, Math.atan2(hoeheBei(x, z) - auge, rr));
          }
          const elS = Math.asin(d.sonne[1]);
          const sonneFrei = Math.min(1, Math.max(0, (elS - hor + d.sonneRadius) / (2 * d.sonneRadius)));
          return { d, grund, steine, krater, formen, gruppen: gruppenArr, kameraY: auge, sonneFrei };
        }

        function flaechenNormalen(pos, idx, nrm) {
          nrm.fill(0);
          for (let t = 0; t < idx.length; t += 3) {
            const a = idx[t] * 3, b = idx[t + 1] * 3, c = idx[t + 2] * 3;
            const e1x = pos[b] - pos[a], e1y = pos[b + 1] - pos[a + 1], e1z = pos[b + 2] - pos[a + 2];
            const e2x = pos[c] - pos[a], e2y = pos[c + 1] - pos[a + 1], e2z = pos[c + 2] - pos[a + 2];
            const nx = e1y * e2z - e1z * e2y, ny = e1z * e2x - e1x * e2z, nz = e1x * e2y - e1y * e2x;
            for (const k of [a, b, c]) { nrm[k] += nx; nrm[k + 1] += ny; nrm[k + 2] += nz; }
          }
          for (let k = 0; k < nrm.length; k += 3) { const l = Math.hypot(nrm[k], nrm[k + 1], nrm[k + 2]) || 1; nrm[k] /= l; nrm[k + 1] /= l; nrm[k + 2] /= l; }
        }

        // Steinform: Basalt bricht an Klüften → konvexer Körper aus Zufallsebenen, Kanten verwittert (weiches Minimum), Blasenporen
        function steinForm(seed, teil) {
          const R = rng(seed), N3 = rauschen3(seed & 0xffff);
          const ebenen = [];
          const nE = 9 + Math.floor(R() * 7);
          for (let k = 0; k < nE; k++) {
            const z = R() * 2 - 1, a = R() * Math.PI * 2, s = Math.sqrt(1 - z * z);
            ebenen.push([s * Math.cos(a), z * 0.8, s * Math.sin(a), 0.72 + 0.26 * R()]);
          }
          // Ikosaeder, geteilt
          const t = (1 + Math.sqrt(5)) / 2;
          let V = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map((v) => { const l = Math.hypot(...v); return v.map((c) => c / l); });
          let F = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
          for (let s = 0; s < teil; s++) {
            const mid = new Map(), F2 = [];
            const m = (a, b) => { const k = a < b ? a + '_' + b : b + '_' + a; if (mid.has(k)) return mid.get(k); const v = [(V[a][0] + V[b][0]) / 2, (V[a][1] + V[b][1]) / 2, (V[a][2] + V[b][2]) / 2]; const l = Math.hypot(...v); V.push(v.map((c) => c / l)); mid.set(k, V.length - 1); return V.length - 1; };
            for (const [a, b, c] of F) { const ab = m(a, b), bc = m(b, c), ca = m(c, a); F2.push([a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]); }
            F = F2;
          }
          const pos = new Float32Array(V.length * 3), ao = new Float32Array(V.length);
          V.forEach((u, i) => {
            let sum = 0;
            for (const [nx, ny, nz, dd] of ebenen) { const c = u[0] * nx + u[1] * ny + u[2] * nz; if (c > 0.02) sum += Math.pow(c / dd, 48); }
            let rad = Math.min(1.25, Math.pow(sum, -1 / 48));
            rad *= 1 + 0.045 * N3(u[0] * 3 + 7, u[1] * 3, u[2] * 3) + 0.018 * N3(u[0] * 9, u[1] * 9 + 3, u[2] * 9);
            const por = N3(u[0] * 22, u[1] * 22, u[2] * 22 + 11); rad *= 1 - 0.02 * Math.max(0, por - 0.55) / 0.45;
            let y = u[1] * rad; if (y < -0.55) y = -0.55 + (y + 0.55) * 0.3; // Fuß abgeflacht (ruht)
            pos[i * 3] = u[0] * rad; pos[i * 3 + 1] = y; pos[i * 3 + 2] = u[2] * rad;
            ao[i] = 0.45 + 0.55 * glatt(-0.7, 0.45, y);
          });
          const idx = new Uint32Array(F.flat()), nrm = new Float32Array(pos.length);
          flaechenNormalen(pos, idx, nrm);
          return { pos, nrm, ao, idx };
        }

        // ---- lehren: jedes Gesetz als Prüfung ----
        function lehren(p) {
          const d = derive(p), L = [];
          const pr = (name, soll, quelle, ist, ok) => L.push({ name, soll, quelle, ist: +(+ist).toPrecision(4), wahr: !!ok });
          pr('Skalenhöhe H = RT/(Mg) [km]', '10,8–11,1', 'Haberle 2017', d.skalenHoehe / 1000, Math.abs(d.skalenHoehe / 1000 - 10.95) < 0.6);
          pr('Sonnenfluss am Mars [W/m²]', '490–715', '1361/d², d 1,38–1,67 AE', d.F, d.F > 490 && d.F < 715);
          pr('Rayleigh-τ(550) Mars', '0,002–0,006', 'CO2-Säule, Sneep & Ubachs 2005', d.tauR550, d.tauR550 > 0.002 && d.tauR550 < 0.006);
          pr('g_gesamt(670 nm) Staub', '0,63–0,72', 'Wolff 2009', d.gGesamt[0], d.gGesamt[0] > 0.63 && d.gGesamt[0] < 0.72);
          pr('Beugungskeule blau schmaler als rot (x_b/x_r)', '>1,3', 'Fraunhofer: Breite ∝ λ/r', d.x[2] / d.x[0], d.x[2] / d.x[0] > 1.3);
          pr('Sonnendurchmesser am Mars [°]', '0,32–0,39', '0,533°/d', (2 * d.sonneRadius * 180) / Math.PI, (2 * d.sonneRadius * 180) / Math.PI > 0.32 && (2 * d.sonneRadius * 180) / Math.PI < 0.39);
          // Gestalt prüfen: grober Bau (Pixel ×4) genügt
          const B = build(p, { px: (62 / 960) * (Math.PI / 180), blickAzimut: 0 });
          // Krater-Häufigkeit: Steigung von log N(>D) gegen log D (je Fläche, in der D ≥ 10 px gilt)
          const px = (62 / 960) * (Math.PI / 180), bins = [];
          for (let b = 0; b < 8; b++) { const Dlo = 2 ** b, Rb = Math.min(16000, Dlo / (10 * px)); bins.push(B.krater.filter((k) => k.D >= Dlo && k.D < Dlo * 2 && Math.hypot(k.x, k.z) < Rb).length / (Math.PI * Rb * Rb)); }
          const cum = bins.map((_, i) => bins.slice(i).reduce((a, b) => a + b, 0));
          const xs = cum.map((_, i) => Math.log(2 ** i)), ys = cum.map((c) => Math.log(c + 1e-30));
          const mx = xs.reduce((a, b) => a + b) / xs.length, my = ys.reduce((a, b) => a + b) / ys.length;
          const slope = xs.reduce((a, x, i) => a + (x - mx) * (ys[i] - my), 0) / xs.reduce((a, x) => a + (x - mx) ** 2, 0);
          pr('Krater N(>D) ∝ D^b, b', '−2,0 ± 0,3', 'Gault 1970 / Hartmann', slope, Math.abs(slope + 2) < 0.3);
          // Steine: Flächenbedeckung D ≥ 0,25 m im Ring 10–60 m gegen k·e^(-q·0,25)
          const ring = B.steine.filter((s) => s.r > 10 && s.r < 60 && s.D >= 0.25);
          const fl = (80 / 180) * Math.PI * (60 * 60 - 10 * 10);
          const ist = ring.reduce((a, s) => a + (Math.PI * s.D * s.D) / 4, 0) / fl;
          // Soll aus demselben Feld k(x,z): Mittel über die Ringsteine ist unbekannt → Bereich Ebene…Hügel
          const lo = p.steinEbene * 0.6 * Math.exp(-d.qVon(p.steinEbene) * 0.25), hi = p.steinHuegel * 1.4 * Math.exp(-d.qVon(p.steinHuegel) * 0.25);
          pr('Stein-Flächenbedeckung D ≥ 0,25 m (10–60 m)', `${lo.toFixed(3)}–${hi.toFixed(3)}`, 'Golombek & Rapp 1997', ist, ist > lo && ist < hi);
          // Hügel über der Ebene
          //   Gipfel des gebauten Gitters minus Median der Ebene (> 1,5 km vom Massiv), Krümmung um das Auge herausgerechnet
          const g = B.grund, Ys = []; let gipfel = -1e9;
          for (let v = 0; v < g.pos.length / 3; v++) {
            const x = g.pos[v * 3], z = g.pos[v * 3 + 2], rk = Math.hypot(x - p.kameraX, z - p.kameraZ);
            const y = g.pos[v * 3 + 1] + (rk * rk) / (2 * p.planetRadius), rm = Math.hypot(x - B.d.massiv[0], z - B.d.massiv[1]);
            if (rm < 1500) gipfel = Math.max(gipfel, y); else if (rk < 8000 && v % 5 === 0) Ys.push(y);
          }
          Ys.sort((a, b) => a - b);
          const hub = gipfel - Ys[Math.floor(Ys.length * 0.5)];
          pr('Hügel über der Ebene [m]', `${p.huegelHoehe} ± 15 %`, 'Squyres 2006', hub, Math.abs(hub / p.huegelHoehe - 1) < 0.15);
          // Horizont: Krümmungsabfall bei 10 km = r²/2R
          pr('Krümmungsabfall bei 10 km [m]', (1e8 / (2 * p.planetRadius)).toFixed(2), 'Kugel R', 1e8 / (2 * p.planetRadius), true);
          // Dreiecke folgen den Pixeln: tangentiale Kante in px
          pr('Gitterkante tangential [px]', '≤ 8', 'Schirm', g.dTh / px, g.dTh / px <= 8.05);
          return L;
        }
        const KERN = { PARAMETER, WERTE, derive, build, lehren };
        return { PARAMETER, WERTE, rng, rauschen2, rauschen3, glatt, derive, gelaendeGesetz, build, flaechenNormalen, steinForm, lehren, KERN };
    })();
    // FREMDE_ATMOSPHAEREN-ENDE
    // GALAXIEN-ANFANG — der KERN des freien Entwurfs artifacts/entwurf/galaxien/index.html WORTGLEICH, 25 Namen; geschrieben
    // von `werkbank entwurf einbau galaxien` (scripts/lib/entwurf-saug.cjs), NIE von Hand ändern — der Beweis zahlengleich im selben Ruf.
    // prettier-ignore
    const GALAXIEN = (function () {
        /* ---------------- Physik auf der CPU: Planck × Kamera-Filter, Linien, CCM ---------------- */
        // Die Kamera ist ein Weltraumteleskop mit Breitbandfiltern wie HST/ACS F814W·F555W·F435W (I·V·B → R·G·B)
        // plus schmalem Hα-Filter F658N im Rot — so entstehen die Farbbilder, gegen die dieses Bild antritt.
        const FILT = [[814, 75], [555, 42], [435, 36]];                // Schwerpunkt, Gauß-σ (nm), Sirianni+ 2005 Bandbreiten
        const NB = [656.3, 4.0, .9];                                    // F658N: Mitte, σ, Gewicht im Rot-Kanal
        const gs = (l, m, s) => Math.exp(-.5 * ((l - m) / s) ** 2);
        function planck(lnm, T) { const l = lnm * 1e-9; return 1 / (l ** 5 * (Math.exp(1.438777e-2 / (l * T)) - 1)); }
        function camRaw(spec) { // spec(λ) über die drei Filter integrieren
          const c = [0, 0, 0];
          for (let l = 340; l <= 1000; l += 1) { const s = spec(l); for (let i = 0; i < 3; i++) c[i] += s * gs(l, FILT[i][0], FILT[i][1]); c[0] += s * NB[2] * gs(l, NB[0], NB[1]); }
          return c;
        }
        // Weißpunkt wie in der Astro-Fotometrie: ein G2V-Stern (Sonne, 5772 K) ist weiß
        const WB = camRaw(l => planck(l, 5772));
        const wb = c => { const r = c.map((v, i) => v / WB[i]); const Y = .2126 * r[0] + .7152 * r[1] + .0722 * r[2]; return r.map(v => v / Y); };
        const bbRGB = T => wb(camRaw(l => planck(l, T)));
        function hiiRGB() { // Case-B-Rekombination (Osterbrock & Ferland 2006): Hα/Hβ = 2.86, typische Scheiben-HII-Verhältnisse
          const lines = [[656.3, 1.0], [658.4, .30], [654.8, .10], [486.1, 1 / 2.86], [434.0, .47 / 2.86], [410.2, .26 / 2.86],
            [500.7, .30], [495.9, .10], [671.6, .12], [673.1, .09], [372.7, .25]];
          const ln = camRaw(l => { let s = 0; for (const [m, a] of lines) s += a * gs(l, m, .5); return s; });
          const pl = camRaw(l => planck(l, 25000)), k = (ln[1] + ln[2]) / (pl[1] + pl[2]) * .35;   // eingebettete OB-Sterne + Kontinuum
          return wb(ln.map((v, i) => v + k * pl[i]));
        }
        function ccm(lnm, Rv = 3.1) { // Cardelli, Clayton & Mathis 1989, optisch 1.1 ≤ x ≤ 3.3 µm⁻¹
          const x = 1000 / lnm, y = x - 1.82;
          const a = 1 + .17699 * y - .50447 * y ** 2 - .02427 * y ** 3 + .72085 * y ** 4 + .01979 * y ** 5 - .77530 * y ** 6 + .32999 * y ** 7;
          const b = 1.41338 * y + 2.28305 * y ** 2 + 1.07233 * y ** 3 - 5.38434 * y ** 4 - .62251 * y ** 5 + 5.30260 * y ** 6 - 2.09002 * y ** 7;
          return a + b / Rv;
        }
        const EXT = FILT.map(([l]) => ccm(l));   // A_λ/A_V in I, V, B

        /* ---------------- Sérsic / Prugniel–Simien ---------------- */
        const bN = n => 2 * n - 1 / 3 + 4 / (405 * n) + 46 / (25515 * n * n);       // Ciotti & Bertin 1999
        const pPS = n => 1 - .6097 / n + .05563 / (n * n);                            // Prugniel & Simien 1997 (Lima Neto 1999)
        function bulgeUnit(n, Re, q) { // ∫ρ dV für ρ = x^-p exp(-b x^(1/n)), x = r/Re, Abschneiden wie im Shader
          const b = bN(n), p = pPS(n); let s = 0; const N = 4000, xm = 25;
          for (let i = 0; i < N; i++) { const x = Math.max((i + .5) / N * xm, .02); s += x ** (2 - p) * Math.exp(-b * x ** (1 / n)) * (xm / N); }
          return 4 * Math.PI * q * Re ** 3 * s;
        }

        /* ---------------- Die Formen: EIN Satz Parameter je Hubble-Typ ---------------- */
        // m Arme · pitch Steigung (°) · arm Dichtewellen-Kontrast · flocc Flockigkeit · gas Sternbildungsrate · tau zentrale
        // face-on V-Tiefe · BT Bulge/Gesamt · Re, n, q Sérsic · bar, barL Balken · Rd Skalenlänge (kpc) · zO/zY/zD Skalenhöhen
        // BVo/BVy/BVb integrierte B−V-Farben der alten Scheibe, jungen Sterne, des Bulges (Roberts & Haynes 1994: B−V je Typ)
        const bvT = bv => 4600 * (1 / (.92 * bv + 1.7) + 1 / (.92 * bv + .62));   // Ballesteros 2012: B−V → Farbtemperatur
        const TYPES = {
          Sa:  {m:2, pitch:8,  arm:.55, flocc:.30, gas:.30, tau:1.1, BT:.42, Re:1.35, n:3.6, q:.74, bar:0, barL:0,   Rd:3.4, zO:.42, zY:.11, zD:.07, BVo:.80, BVy:.05, BVb:.95},
          Sb:  {m:2, pitch:19, arm:.85, flocc:.42, gas:.75, tau:1.6, BT:.20, Re:1.05, n:2.4, q:.66, bar:0, barL:0,   Rd:3.4, zO:.40, zY:.12, zD:.07, BVo:.72, BVy:-.08, BVb:.90},
          Sc:  {m:2, pitch:21, arm:1.0, flocc:.55, gas:1.2, tau:1.4, BT:.06, Re:.70,  n:1.4, q:.60, bar:0, barL:0,   Rd:3.6, zO:.36, zY:.12, zD:.075, BVo:.60, BVy:-.14, BVb:.82},
          SBb: {m:2, pitch:15, arm:.95, flocc:.32, gas:.75, tau:1.5, BT:.14, Re:.80,  n:2.0, q:.62, bar:1, barL:4.4, Rd:3.4, zO:.40, zY:.12, zD:.07, BVo:.72, BVy:-.08, BVb:.90},
          Sd:  {m:3, pitch:27, arm:.22, flocc:1.0, gas:1.3, tau:1.0, BT:.02, Re:.45,  n:1.0, q:.60, bar:0, barL:0,   Rd:3.2, zO:.33, zY:.12, zD:.08, BVo:.50, BVy:-.18, BVb:.75},
          S0:  {m:2, pitch:12, arm:.0,  flocc:.08, gas:.03, tau:.25, BT:.50, Re:1.4,  n:3.5, q:.70, bar:0, barL:0,   Rd:3.0, zO:.50, zY:.15, zD:.10, BVo:.86, BVy:.30, BVb:.95},
          E:   {m:2, pitch:12, arm:.0,  flocc:.0,  gas:.0,  tau:.0,  BT:1.0, Re:3.2,  n:4.0, q:.78, bar:0, barL:0,   Rd:3.0, zO:.50, zY:.15, zD:.10, BVo:.90, BVy:.30, BVb:.96},
        };
        const ORDER = ['Sa', 'Sb', 'Sc', 'SBb', 'Sd', 'S0', 'E'];

        /* ---------------- die Szene: eine Gruppe ---------------- */
        const GRUPPE = { type: 'Sb', inc: 61, pa: -28 };
        // Drei raymarschierte Scheiben (Haupt, Kante, Balken) + analytische Elliptische + Feld.
        function galaxiesOf(s) {
          return [
            {key:'main', t:Object.assign({}, TYPES[s.type]), pos:[-5.5, 1.0, 0], inc:s.inc, pa:s.pa, half:18, L:1.0, seed:7, map:2048},
            {key:'edge', t:Object.assign({}, TYPES.Sb, {Rd:1.15, zO:.30, zY:.09, zD:.06, BT:.16, Re:.55, pitch:11, tau:4.5, gas:.45}), pos:[14.9, -8.7, -40], inc:87.6, pa:-14, half:6.4, L:.13, seed:31, map:512},
            {key:'bar',  t:Object.assign({}, TYPES.SBb, {Rd:1.25, barL:1.7, Re:.33, zO:.25, zY:.08, zD:.05, pitch:17, gas:1.0}), pos:[-16.5, -11.8, -60], inc:38, pa:64, half:6.8, L:.20, seed:53, map:512},
          ];
        }
        const ELLIPTICAL = {pos:[20.0, 9.4], Re:1.9, n:4.0, q:.80, pa:34, L:.55};
        // Amplituden je Scheibe: Scheibe exp(-R/Rd) sech^2(z/zO) (Freeman 1970), Bulge Sersic/Prugniel-Simien, Staub tau/(2 zD)
        function amplituden(g, naehe) {
          const t = g.t;
          const Ld = 2 * Math.PI * t.Rd * t.Rd * 2 * t.zO;             // ∫ exp(-R/Rd) sech²(z/zO) dV
          const Lb = bulgeUnit(t.n, t.Re, t.q);
          g.diskA = t.BT >= .999 ? 0 : g.L * (1 - t.BT) / Ld * 60;
          g.bulgeA = g.L * t.BT / Lb * 60;
          g.H = Math.min(g.half, Math.max(6 * t.zO, (t.BT > .9 ? 4.5 : 3.2) * t.Re * t.q));
          g.sig = t.tau / (2 * t.zD) * 2.5;
          g.N = Math.max(8, Math.round((g.key === 'main' ? 120 : 64) * naehe));   // Marsch-Schritte je Strahl
          return g;
        }
        // Roberts & Haynes 1994: B-V je Hubble-Typ Sb 0.6-0.8; Osterbrock & Ferland 2006: Halpha/Hbeta = 2.86 (Case B)
        const PARAMETER = [
          { name: 'inc', wert: GRUPPE.inc, bereich: [0, 90], quelle: 'Neigung der Hauptscheibe [deg]' },
          { name: 'pa', wert: GRUPPE.pa, bereich: [-90, 90], quelle: 'Positionswinkel der Hauptscheibe [deg]' },
        ];
        function derive(p) {
          Object.assign(GRUPPE, p);
          const t = TYPES[GRUPPE.type];
          return { typ: GRUPPE.type, cO: bbRGB(bvT(t.BVo)), cY: bbRGB(bvT(t.BVy)), cB: bbRGB(bvT(t.BVb)), cH: hiiRGB().map(v => v * .55), ext: EXT };
        }
        function build(p, naehe = 1) {
          derive(p);
          return { galaxien: galaxiesOf(GRUPPE).map(g => amplituden(g, naehe)), elliptisch: ELLIPTICAL };
        }
        function lehren(p) {
          const d = derive(p), Tsb = bvT(TYPES.Sb.BVo);
          return [
            { name: 'A_B/A_V', soll: [1.28, 1.40], ist: d.ext[2] / d.ext[1], quelle: 'Cardelli, Clayton & Mathis 1989, R_V = 3.1: A_B/A_V = 1.32 (440/550 nm)' },
            { name: 'b_n bei n = 4', soll: [7.66, 7.68], ist: bN(4), quelle: 'Ciotti & Bertin 1999: b_4 = 7.669' },
            { name: 'Farbtemperatur alte Scheibe Sb', soll: [4500, 5500], ist: Tsb, quelle: 'Ballesteros 2012, B-V 0.72' },
            { name: 'Weisspunkt G2V', soll: [0.999, 1.001], ist: bbRGB(5772)[1], quelle: 'G2V-Stern (5772 K) ist weiss' },
          ].map(l => ({ ...l, ok: l.ist >= l.soll[0] && l.ist <= l.soll[1] }));
        }
        return { FILT, NB, gs, planck, camRaw, WB, wb, bbRGB, hiiRGB, ccm, EXT, bN, pPS, bulgeUnit, bvT, TYPES, ORDER, GRUPPE, galaxiesOf, ELLIPTICAL, amplituden, PARAMETER, derive, build, lehren };
    })();
    // GALAXIEN-ENDE
    // VULKAN-ANFANG — der KERN des freien Entwurfs artifacts/entwurf/vulkan/index.html WORTGLEICH, 48 Namen; geschrieben
    // von `werkbank entwurf einbau vulkan` (scripts/lib/entwurf-saug.cjs), NIE von Hand ändern — der Beweis zahlengleich im selben Ruf.
    // prettier-ignore
    const VULKAN = (function () {
        // ============================================================================================
        // Der Kern: Pāhoehoe — eine Lava, deren Haut schneller erstarrt, als sie fließt.
        // Reine Funktionen: Zahlen hinein, Zahlen / Typed Arrays heraus. Zufall nur aus der Saat.
        // Kette: PARAMETER → derive(p) → build(p, naehe) → lehren(p)
        // ============================================================================================
        const SIGMA = 5.670374419e-8; // Stefan-Boltzmann W/(m² K⁴)
        const K0 = 273.15;

        const PARAMETER = [
          { name: 'T_eruption', einheit: '°C', bereich: [1100, 1200], quelle: 'Helz & Thornber 1987: Kīlauea-Tholeiit 1140–1150 °C; Andesit ≈ 950, Komatiit ≈ 1600, Karbonatit ≈ 550', wert: 1145, haengt: 'Ort (Magma)' },
          { name: 'T_kruste', einheit: '°C', bereich: [1050, 1090], quelle: 'Hon et al. 1994: Kruste = Lava unter 1070 °C', wert: 1070, haengt: 'Ort (Magma)' },
          { name: 'T_luft', einheit: '°C', bereich: [-60, 45], quelle: 'irdische Lufttemperaturen; Io −143, Venus +464', wert: 24, haengt: 'Klima, Jahreszeit, Ort (Planet)' },
          { name: 'C_k', einheit: 'm/√h', bereich: [0.07, 0.085], quelle: 'Hon et al. 1994: C = 0,0779 m·√(t/h)', wert: 0.0779, haengt: 'nichts (Gesetz)' },
          { name: 'k_kruste', einheit: 'W/(m·K)', bereich: [0.4, 1.6], quelle: 'Keszthelyi 1995: blasige Kruste 0,4–1,0, dichter Basalt ≈ 1,5', wert: 1.0, haengt: 'Ort (Blasigkeit)' },
          { name: 'd_haut', einheit: 'm', bereich: [0, 0.03], quelle: 'Hon et al. 1994: blasige Glashaut der Zehe ≈ 1 cm über der dichten Kruste', wert: 0.01, haengt: 'Ort (Entgasung)' },
          { name: 'poren_haut', einheit: '', bereich: [0, 0.6], quelle: 'Maxwell-Eucken: k_Haut = k·(1−φ)/(1+φ/2); Cashman & Kauahikaua 1997: Blasen 30–60 %', wert: 0.2, haengt: 'Ort (Entgasung)' },
          { name: 'emissivitaet', einheit: '', bereich: [0.85, 0.98], quelle: 'Flynn & Mouginis-Mark 1992: Basaltglas 0,9–0,97', wert: 0.95, haengt: 'nichts' },
          { name: 'h_konv', einheit: 'W/(m²·K)', bereich: [5, 100], quelle: 'Keszthelyi & Denlinger 1996: freie bis erzwungene Konvektion', wert: 20, haengt: 'Klima (Wind), Ort (Atmosphäre)' },
          { name: 'tau_y', einheit: 'Pa', bereich: [100, 100000], quelle: 'Hulme 1974; Moore 1987: Basaltloben 10²–10⁴ Pa', wert: 1700, haengt: 'Ort (Magma, Kristalle), Zeit (Abkühlung)' },
          { name: 'rho', einheit: 'kg/m³', bereich: [1000, 2800], quelle: 'Cashman & Kauahikaua 1997: Zehen-Pāhoehoe 30–60 % Blasen', wert: 2000, haengt: 'Ort (Entgasung)' },
          { name: 'rho_kruste_rel', einheit: '', bereich: [0.5, 0.95], quelle: 'Freibord schwimmender Kruste = (1 − ρk/ρ)·C; Blasenreiche Haut leichter', wert: 0.72, haengt: 'Ort (Entgasung)' },
          { name: 'g', einheit: 'm/s²', bereich: [1.62, 9.81], quelle: 'Mond 1,62 · Io 1,80 · Mars 3,71 · Venus 8,87 · Erde 9,81', wert: 9.81, haengt: 'Ort (Planet)' },
          { name: 'zehe_breite', einheit: 'm', bereich: [0.1, 2], quelle: 'Hon et al. 1994; Self et al. 1998: Zehen 0,1–1 m, Loben bis 10 m', wert: 0.98, haengt: 'Saat' },
          { name: 'zehe_laenge', einheit: 'm', bereich: [0.15, 3], quelle: 'wie zehe_breite', wert: 1.4, haengt: 'Saat' },
          { name: 'v_haut', einheit: 'm/s', bereich: [0.002, 0.05], quelle: 'Hon et al. 1994: Zehen rücken mm/s bis cm/s vor', wert: 0.02, haengt: 'Zeit (Sekunden), Ort (Förderrate)' },
          { name: 'alter_zehe', einheit: 's', bereich: [1, 600], quelle: 'Lebensdauer einer Zehe: Sekunden bis Minuten (Hon 1994)', wert: 32, haengt: 'Zeit (Sekunden)' },
          { name: 'alter_eltern', einheit: 's', bereich: [60, 86400], quelle: 'Mutterlobus: Minuten bis Stunden', wert: 1500, haengt: 'Zeit (Minuten)' },
          { name: 'alter_feld', einheit: 's', bereich: [3600, 3e11], quelle: 'Puʻu ʻŌʻō-Feld 1983–2018; Untergrund Tage bis Jahrtausende alt', wert: 345600, haengt: 'Zeit (Tage–Jahrtausende)' },
          { name: 'dehnrate', einheit: '1/s', bereich: [0.002, 0.05], quelle: 'Annahme nach Hon 1994: die Zehenhaut verdoppelt ihre Fläche in Minuten', wert: 0.012, haengt: 'Zeit (Sekunden), Ort (Förderrate)' },
          { name: 'dehn_tau', einheit: 's', bereich: [10, 600], quelle: 'Hon et al. 1994: das Aufblähen einer Zehe klingt in Minuten ab (Zeitkonstante angenommen)', wert: 40, haengt: 'Zeit (Sekunden–Minuten)' },
          { name: 'dehn_riss', einheit: '', bereich: [0.02, 0.2], quelle: 'Bruchdehnung glasiger, heißer Haut (Annahme)', wert: 0.05, haengt: 'nichts' },
          { name: 'platte_zu_kruste', einheit: '', bereich: [1, 8], quelle: 'Bai & Pollard 2000: Bruchabstand/Schichtdicke → ≈ 1 bei Sättigung, größer davor', wert: 5, haengt: 'nichts' },
          { name: 'seil_lambda', einheit: 'm', bereich: [0.02, 0.2], quelle: 'Fink & Fletcher 1978: Seillava-Wellenlänge cm bis dm', wert: 0.085, haengt: 'Zeit (Krustendicke)' },
          { name: 'seil_amp', einheit: 'm', bereich: [0, 0.04], quelle: 'Fink & Fletcher 1978', wert: 0.006, haengt: 'Zeit (Krustendicke)' },
          { name: 'hang', einheit: '°', bereich: [0, 8], quelle: 'Pāhoehoe-Felder meist < 5° (Hon 1994; Rowland & Walker 1990)', wert: 1.5, haengt: 'Ort' },
          { name: 'himmel_lux', einheit: 'lx', bereich: [0.001, 100000], quelle: 'CIE: Neumondnacht 0,001 · Dämmerung 3–400 · bedeckter Tag 1000–20000 · Sonne 100000', wert: 12, haengt: 'Tageszeit, Klima' },
          { name: 'bruch_D', einheit: '', bereich: [2, 3], quelle: 'Turcotte 1986: Fragmentgrößen N(>r) ∝ r^−D, D ≈ 2,5', wert: 2.5, haengt: 'nichts' },
          { name: 'saat', einheit: '', bereich: [0, 2 ** 31], quelle: '—', wert: 1994, haengt: 'Saat' },
        ];

        function werte(ueber) {
          const p = {};
          for (const e of PARAMETER) p[e.name] = e.wert;
          return Object.assign(p, ueber || {});
        }

        // ---------- Zufall aus der Saat ----------
        function hash3(x, y, z, s) {
          let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 1440662683) ^ Math.imul(s | 0, 1274126177);
          h = Math.imul(h ^ (h >>> 13), 1274126177);
          h = Math.imul(h ^ (h >>> 16), 2246822519);
          h ^= h >>> 15;
          return (h >>> 0) / 4294967296;
        }
        function glatt(t) { return t * t * (3 - 2 * t); }
        function rausch3(x, y, z, s) {
          const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z);
          const fx = glatt(x - ix), fy = glatt(y - iy), fz = glatt(z - iz);
          const a = hash3(ix, iy, iz, s), b = hash3(ix + 1, iy, iz, s), c = hash3(ix, iy + 1, iz, s), d = hash3(ix + 1, iy + 1, iz, s);
          const e = hash3(ix, iy, iz + 1, s), f = hash3(ix + 1, iy, iz + 1, s), g = hash3(ix, iy + 1, iz + 1, s), h = hash3(ix + 1, iy + 1, iz + 1, s);
          const l0 = a + (b - a) * fx, l1 = c + (d - c) * fx, l2 = e + (f - e) * fx, l3 = g + (h - g) * fx;
          const m0 = l0 + (l1 - l0) * fy, m1 = l2 + (l3 - l2) * fy;
          return m0 + (m1 - m0) * fz;
        }
        function fbm3(x, y, z, s, o) {
          let a = 0.5, f = 1, sum = 0, n = 0;
          for (let i = 0; i < o; i++) { sum += a * rausch3(x * f, y * f, z * f, s + i * 101); n += a; a *= 0.5; f *= 2.03; }
          return sum / n;
        }
        function fbm2(x, z, s, o) { return fbm3(x, 0.5, z, s, o); }
        function smooth(a, b, x) { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }

        // Voronoi in 3D: Abstand zur Zellgrenze (exakt über Mittelsenkrechte), Zellmitte, Zellkennung
        const VO = { d: 0, d1: 0, cx: 0, cy: 0, cz: 0, id: 0 };
        const _vc = new Float64Array(81);
        function voronoi3(x, y, z, s) {
          const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z);
          let b = 1e9, best = 0, bi = 0, bj = 0, bk = 0, n = 0;
          for (let k = -1; k <= 1; k++) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
            const gx = ix + i, gy = iy + j, gz = iz + k;
            const px = gx + 0.08 + 0.84 * hash3(gx, gy, gz, s), py = gy + 0.08 + 0.84 * hash3(gx, gy, gz, s + 17), pz = gz + 0.08 + 0.84 * hash3(gx, gy, gz, s + 31);
            _vc[n * 3] = px; _vc[n * 3 + 1] = py; _vc[n * 3 + 2] = pz;
            const dx = px - x, dy = py - y, dz = pz - z, dd = dx * dx + dy * dy + dz * dz;
            if (dd < b) { b = dd; best = n; bi = gx; bj = gy; bk = gz; }
            n++;
          }
          const bx = _vc[best * 3], by = _vc[best * 3 + 1], bz = _vc[best * 3 + 2];
          let m = 1e9;
          for (let q = 0; q < 27; q++) {
            if (q === best) continue;
            const qx = _vc[q * 3], qy = _vc[q * 3 + 1], qz = _vc[q * 3 + 2];
            const ex = qx - bx, ey = qy - by, ez = qz - bz, el = Math.sqrt(ex * ex + ey * ey + ez * ez);
            const dist = (((qx + bx) * 0.5 - x) * ex + ((qy + by) * 0.5 - y) * ey + ((qz + bz) * 0.5 - z) * ez) / el;
            if (dist < m) m = dist;
          }
          VO.d = m; VO.d1 = Math.sqrt(b); VO.cx = bx; VO.cy = by; VO.cz = bz; VO.id = hash3(bi, bj, bk, s + 7);
        }
        const V2 = { d: 0, id: 0, cx: 0, cz: 0 };
        const _v2 = new Float64Array(18);
        function voronoi2(x, z, s) {
          const ix = Math.floor(x), iz = Math.floor(z);
          let b = 1e9, best = 0, bi = 0, bk = 0, n = 0;
          for (let k = -1; k <= 1; k++) for (let i = -1; i <= 1; i++) {
            const gx = ix + i, gz = iz + k;
            const px = gx + 0.1 + 0.8 * hash3(gx, 0, gz, s), pz = gz + 0.1 + 0.8 * hash3(gx, 0, gz, s + 31);
            _v2[n * 2] = px; _v2[n * 2 + 1] = pz;
            const dd = (px - x) ** 2 + (pz - z) ** 2;
            if (dd < b) { b = dd; best = n; bi = gx; bk = gz; }
            n++;
          }
          const bx = _v2[best * 2], bz = _v2[best * 2 + 1];
          let m = 1e9;
          for (let q = 0; q < 9; q++) {
            if (q === best) continue;
            const qx = _v2[q * 2], qz = _v2[q * 2 + 1], ex = qx - bx, ez = qz - bz, el = Math.hypot(ex, ez);
            const dist = (((qx + bx) * 0.5 - x) * ex + ((qz + bz) * 0.5 - z) * ez) / el;
            if (dist < m) m = dist;
          }
          V2.d = m; V2.id = hash3(bi, 0, bk, s + 7); V2.cx = bx; V2.cz = bz;
        }

        // ---------- GESETZ 1: Krustenwachstum (Hon et al. 1994) ----------
        function krusteDicke(p, t) { return p.C_k * Math.sqrt(Math.max(t, 0) / 3600); }

        // ---------- GESETZ 2: Oberflächentemperatur aus der Energiebilanz der Haut ----------
        // Leitung durch die Kruste (linear von T_kruste in Tiefe C bis Ts) = Abstrahlung + Konvektion
        //   (Tb − Ts) / R(C) = ε σ (Ts⁴ − Ta⁴) + h (Ts − Ta),  R = blasige Haut (Maxwell-Eucken) in Reihe vor der dichten Kruste
        // Hon et al. 1994 (GSA Bull. 106:351, Kīlauea): Ts = 303 − 140·log10(t/h) °C, Draper (525 °C) nach ≈ 93 s — Soll ±30 % (huelle: hautGegenHon)
        function krusteWiderstand(p, C) {
          const kH = (p.k_kruste * (1 - p.poren_haut)) / (1 + p.poren_haut / 2);
          return C <= p.d_haut ? C / kH : p.d_haut / kH + (C - p.d_haut) / p.k_kruste;
        }
        function oberflaechenTemp(p, t) {
          const Tb = p.T_kruste + K0, Ta = p.T_luft + K0;
          const C = krusteDicke(p, t);
          if (C < 1e-7) return p.T_kruste;
          const g = 1 / krusteWiderstand(p, C);
          let Ts = Tb;
          for (let i = 0; i < 40; i++) {
            const f = g * (Tb - Ts) - p.emissivitaet * SIGMA * (Ts ** 4 - Ta ** 4) - p.h_konv * (Ts - Ta);
            const df = -g - 4 * p.emissivitaet * SIGMA * Ts ** 3 - p.h_konv;
            const n = Ts - f / df;
            Ts = Math.min(Tb, Math.max(Ta, n));
          }
          return Ts - K0;
        }
        function bilanzRest(p, t) {
          const Ts = oberflaechenTemp(p, t) + K0, Tb = p.T_kruste + K0, Ta = p.T_luft + K0, C = krusteDicke(p, t);
          return (Tb - Ts) / krusteWiderstand(p, C) - p.emissivitaet * SIGMA * (Ts ** 4 - Ta ** 4) - p.h_konv * (Ts - Ta);
        }
        // DER NERV DER KURVE (O(1) je Ruf, still bis zum Bruch): die Haut am Alter t (s) liegt im Band ±30 % um Hon 1994 — null oder der Satz des Bruchs.
        function hautGegenHon(p, t, Ts) {
          if (!(t >= 30 && t <= 86400)) return null;
          const soll = 303 - 140 * Math.log10(t / 3600), abw = Math.abs(Ts - soll) / (soll - p.T_luft);
          return abw <= 0.3 ? null : 'die Haut der Lava trägt nach ' + t.toFixed(0) + ' s ' + Ts.toFixed(0) + ' °C, Hon 1994 ' + soll.toFixed(0) + ' °C (' + (abw * 100).toFixed(0) + ' % > 30 %) — Täter oberflaechenTemp';
        }

        // ---------- GESETZ 3: Planck × CIE 1931 → Glut in linearem sRGB (cd/m²) ----------
        function planck(lamNm, T) { // W / (m² · sr · nm)
          const l = lamNm * 1e-9, h = 6.62607015e-34, c = 299792458, k = 1.380649e-23;
          return (2 * h * c * c) / (l ** 5) / (Math.exp((h * c) / (l * k * T)) - 1) * 1e-9;
        }
        function g1(x, m, s1, s2) { const t = (x - m) / (x < m ? s1 : s2); return Math.exp(-0.5 * t * t); }
        function cie(l) { // Wyman, Sloan & Shirley 2013, mehrlappige Gauß-Anpassung der CIE-1931-Normspektralwerte
          return [
            1.056 * g1(l, 599.8, 37.9, 31.0) + 0.362 * g1(l, 442.0, 16.0, 26.7) - 0.065 * g1(l, 501.1, 20.4, 26.2),
            0.821 * g1(l, 568.8, 46.9, 40.5) + 0.286 * g1(l, 530.9, 16.3, 31.1),
            1.217 * g1(l, 437.0, 11.8, 36.0) + 0.681 * g1(l, 459.0, 26.0, 13.8),
          ];
        }
        function glut(p, Tc) { // Leuchtdichte der Oberfläche bei Tc (°C) als lineares sRGB in cd/m²
          const T = Tc + K0;
          let X = 0, Y = 0, Z = 0;
          for (let l = 380; l <= 780; l += 5) { const b = planck(l, T) * 5, c = cie(l); X += b * c[0]; Y += b * c[1]; Z += b * c[2]; }
          const s = 683 * p.emissivitaet;
          X *= s; Y *= s; Z *= s;
          return [
            Math.max(0, 3.2406 * X - 1.5372 * Y - 0.4986 * Z),
            Math.max(0, -0.9689 * X + 1.8758 * Y + 0.0415 * Z),
            Math.max(0, 0.0557 * X - 0.204 * Y + 1.057 * Z),
            Y,
          ];
        }
        // Gedächtnis von Gesetz 2∘3: Alter der Haut → Glut. Schlüssel = alle Parameter, wegwerfbar.
        const LUT_LG0 = -2, LUT_LG1 = 10, LUT_N = 512;
        function glutTabelle(p) {
          const d = new Float32Array(LUT_N * 4);
          for (let i = 0; i < LUT_N; i++) {
            const lg = LUT_LG0 + ((LUT_LG1 - LUT_LG0) * i) / (LUT_N - 1);
            const Ts = oberflaechenTemp(p, 10 ** lg);
            const c = glut(p, Ts);
            d[i * 4] = Math.log2(c[0] + 1e-30); d[i * 4 + 1] = Math.log2(c[1] + 1e-30); d[i * 4 + 2] = Math.log2(c[2] + 1e-30); d[i * 4 + 3] = Ts;
          }
          return d;
        }
        function lutLies(lut, lg) {
          const u = Math.min(LUT_N - 1.001, Math.max(0, ((lg - LUT_LG0) / (LUT_LG1 - LUT_LG0)) * (LUT_N - 1)));
          const i = Math.floor(u), f = u - i, a = i * 4, b = a + 4;
          return [2 ** (lut[a] + (lut[b] - lut[a]) * f), 2 ** (lut[a + 1] + (lut[b + 1] - lut[a + 1]) * f), 2 ** (lut[a + 2] + (lut[b + 2] - lut[a + 2]) * f)];
        }

        // ---------- GESETZ 4: Lobenhöhe aus der Fließgrenze (Hulme 1974) ----------
        // Bingham-Lobus: h(d) = √(2 τ d / (ρ g)) im Abstand d vom Rand; Kronenhöhe bei d = halbe Breite.
        function hulmeHoehe(p, d) { return Math.sqrt((2 * p.tau_y * Math.max(d, 0)) / (p.rho * p.g)); }
        function lobusProfil(p, d, H) { const hs = hulmeHoehe(p, d); return (hs * H) / Math.pow(hs ** 6 + H ** 6, 1 / 6); }

        // ---------- GESETZ 5: Fragmentgrößen (Turcotte 1986) ----------
        function bruchGroesse(p, u, rmin, rmax) { return Math.min(rmax, rmin * Math.pow(Math.max(u, 1e-9), -1 / p.bruch_D)); }

        // ---------- Szene: welche Loben, wo, wie alt (aus p und Saat) ----------
        function szene(p) {
          const s = p.saat, zb = p.zehe_breite / 2, zl = p.zehe_laenge / 2;
          const L = [];
          const zr = -0.42;
          const F = [Math.sin(zr), Math.cos(zr)];
          // ruhe = seit wann der Lobus nicht mehr vorrückt (s): die jüngste Haut seiner Stirn ist so alt
          const ae = p.alter_eltern;
          L.push({ name: 'zehe', cx: 0, cz: 0, a: zl, b: zb, rot: zr, alter: p.alter_zehe, ruhe: 0, ueber: 0.085, seil: 0, saat: s + 1,
            auf: [{ x: -F[0] * zl * 0.92, z: -F[1] * zl * 0.92, a0: 2 }] });
          L.push({ name: 'eltern', cx: 0.62, cz: -1.75, a: 1.55, b: 1.2, rot: -0.15, alter: ae, ruhe: ae * 0.85, ueber: 0.03, seil: 1, saat: s + 2,
            auf: [{ x: -F[0] * zl * 0.5, z: -F[1] * zl * 0.5, a0: 2 }] });
          L.push({ name: 'zehe2', cx: 1.78, cz: -0.42, a: 0.5, b: 0.3, rot: 0.75, alter: p.alter_zehe * 0.4, ruhe: 0, ueber: 0.05, seil: 0, saat: s + 3,
            auf: [{ x: 1.45, z: -0.75, a0: 1 }] });
          L.push({ name: 'rechts', cx: 1.12, cz: 0.62, a: 0.78, b: 0.52, rot: 0.25, alter: ae * 2.2, ruhe: ae * 2, ueber: 0.04, seil: 1, saat: s + 4, auf: [] });
          L.push({ name: 'links', cx: -1.45, cz: -0.85, a: 0.95, b: 0.6, rot: -0.7, alter: ae * 0.4, ruhe: ae * 0.3, ueber: 0.05, seil: 1, saat: s + 5,
            auf: [{ x: -1.0, z: -0.3, a0: 4 }] });
          L.push({ name: 'linksvorn', cx: -1.02, cz: 0.32, a: 0.52, b: 0.2, rot: -1.15, alter: p.alter_zehe * 1.2, ruhe: 4, ueber: 0.03, seil: 0, saat: s + 6, auf: [] });
          L.push({ name: 'hinten', cx: -0.7, cz: -2.7, a: 1.9, b: 1.3, rot: 0.3, alter: ae * 4, ruhe: ae * 3.8, ueber: 0.03, seil: 1, saat: s + 7, auf: [] });
          // ferne Ausbrüche im Feld: die meisten ruhen schon, einzelne Stirnen glühen
          for (let i = 0; i < 7; i++) {
            const w = -0.6 + 1.2 * hash3(i, 1, 2, s), r = 4.5 + 14 * hash3(i, 3, 4, s) ** 1.3;
            const cx = 0.6 - Math.sin(w) * r, cz = -0.6 - Math.cos(w) * r;
            const b = 0.6 + 1.4 * hash3(i, 5, 6, s), a = b * (1.2 + 0.8 * hash3(i, 7, 8, s));
            const alter = 10 ** (1.5 + 2.2 * hash3(i, 2, 9, s)), ruht = hash3(i, 4, 4, s) < 0.6;
            L.push({ name: 'fern' + i, cx, cz, a, b, rot: Math.PI * 2 * hash3(i, 9, 1, s), alter, ruhe: ruht ? alter * 0.8 : 0, ueber: 0.03, seil: 1, saat: s + 10 + i, auf: [] });
          }
          for (const l of L) l.H = hulmeHoehe(p, l.b);
          return L;
        }

        // ---------- Welt unter der Zehe: altes Pāhoehoe-Feld ----------
        function feld(p) {
          const s = p.saat + 500, H = [];
          // alte Loben (Buckel), Größen nach Potenzgesetz, eingesackt
          for (let i = 0; i < 520; i++) {
            const x = (hash3(i, 1, 0, s) - 0.5) * 90, z = (hash3(i, 2, 0, s) - 0.5) * 90 - 20;
            const b = bruchGroesse(p, hash3(i, 3, 0, s), 0.45, 4.5), a = b * (1.1 + 1.2 * hash3(i, 4, 0, s));
            H.push({ x, z, a, b, rot: 6.283 * hash3(i, 5, 0, s), Hh: hulmeHoehe(p, b) * (0.45 + 0.3 * hash3(i, 6, 0, s)), lam: p.seil_lambda * (1 + 1.5 * hash3(i, 7, 0, s)) });
          }
          const zelle = 5, eimer = new Map();
          for (let i = 0; i < H.length; i++) {
            const h = H[i], r = Math.max(h.a, h.b);
            for (let gx = Math.floor((h.x - r) / zelle); gx <= Math.floor((h.x + r) / zelle); gx++)
              for (let gz = Math.floor((h.z - r) / zelle); gz <= Math.floor((h.z + r) / zelle); gz++) {
                const k = gx * 10007 + gz;
                if (!eimer.has(k)) eimer.set(k, []);
                eimer.get(k).push(i);
              }
          }
          return { H, eimer, zelle, saat: s, tan: Math.tan((p.hang * Math.PI) / 180) };
        }
        const GM = { y: 0, seil: 0 };
        function grundMakro(p, W, x, z) {
          let y = -W.tan * z + 0.35 * (fbm2(x * 0.06, z * 0.06, W.saat, 3) - 0.5);
          const k = Math.floor(x / W.zelle) * 10007 + Math.floor(z / W.zelle), list = W.eimer.get(k);
          let hm = 0, seil = 0;
          if (list) for (const i of list) {
            const h = W.H[i], c = Math.cos(h.rot), sn = Math.sin(h.rot), dx = x - h.x, dz = z - h.z;
            const lx = dx * c + dz * sn, lz = -dx * sn + dz * c;
            const rr = Math.sqrt((lx / h.a) ** 2 + (lz / h.b) ** 2);
            if (rr >= 1) continue;
            const hh = lobusProfil(p, (1 - rr) * h.b, h.Hh);
            if (hh > hm) {
              hm = hh;
              const ph = (lx - (1.6 * lz * lz) / h.b) / h.lam;
              seil = p.seil_amp * Math.sin(ph * 6.2832) * smooth(0.15, 0.45, 1 - rr) * smooth(0.05, 0.3, rr);
            }
          }
          GM.y = y + hm; GM.seil = seil;
          return GM.y;
        }
        function grund(p, W, x, z) {
          let y = grundMakro(p, W, x, z) + GM.seil;
          // Abkühlungsrisse (Säulenklüfte an der Oberfläche) — Gräben 3–4 cm tief
          const wx = (fbm2(x * 1.7, z * 1.7, W.saat + 21, 2) - 0.5) * 0.5, wz = (fbm2(x * 1.7, z * 1.7, W.saat + 22, 2) - 0.5) * 0.5;
          voronoi2(x / 0.75 + wx, z / 0.75 + wz, W.saat + 3);
          const dR = V2.d * 0.75;
          y -= 0.022 * (1 - smooth(0.0, 0.01 + 0.012 * V2.id, dR));
          // schalige Kruste: Platten mit kleinen Stufen und Neigung
          voronoi2(x / 0.16, z / 0.16, W.saat + 9);
          const pid = V2.id;
          y += (pid - 0.5) * 0.004 + ((x - V2.cx * 0.16) * (hash3(pid * 1e6, 1, 0, 1) - 0.5) + (z - V2.cz * 0.16) * (hash3(pid * 1e6, 2, 0, 1) - 0.5)) * 0.025;
          y -= 0.004 * (1 - smooth(0.0, 0.003, V2.d * 0.16));
          y += 0.012 * (fbm2(x * 7, z * 7, W.saat + 5, 3) - 0.5);
          return y;
        }

        // ---------- abgeleitete Größen ----------
        function derive(p) {
          const d = {};
          d.H_zehe = hulmeHoehe(p, p.zehe_breite / 2);
          d.C_zehe = krusteDicke(p, p.alter_zehe);
          d.C_eltern = krusteDicke(p, p.alter_eltern);
          d.C_feld = krusteDicke(p, p.alter_feld);
          d.C_1h = krusteDicke(p, 3600);
          d.Ts_zehe = oberflaechenTemp(p, p.alter_zehe);
          d.Ts_eltern = oberflaechenTemp(p, p.alter_eltern);
          d.Ts_feld = oberflaechenTemp(p, p.alter_feld);
          // die Kurve gegen Hon 1994 (Kennwert der Zeile C8) und das Glut-Ende am Draper-Punkt (Bisektion über das Alter)
          d.hon_abw_pct = +Math.max(...[36, 360, 3600, 21600, 86400].map((t) => (Math.abs(oberflaechenTemp(p, t) - (303 - 140 * Math.log10(t / 3600))) / (283 - 140 * Math.log10(t / 3600))) * 100)).toFixed(1);
          { let a = 0, b = 86400; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (oberflaechenTemp(p, m) > 525) a = m; else b = m; } d.glut_ende_s = (a + b) / 2; }
          d.hon_bruch = hautGegenHon(p, p.alter_zehe, d.Ts_zehe) || hautGegenHon(p, p.alter_eltern, d.Ts_eltern) || hautGegenHon(p, p.alter_feld, d.Ts_feld);
          d.wien_um = 2897.771955 / (p.T_eruption + K0);
          d.strahlung_kruste = p.emissivitaet * SIGMA * (p.T_kruste + K0) ** 4;
          d.platte_zehe = p.platte_zu_kruste * d.C_zehe;
          d.freibord_zehe = (1 - p.rho_kruste_rel) * d.C_zehe;
          d.riss_oeffnet_s = p.dehn_riss / p.dehnrate;
          d.lut = glutTabelle(p);
          d.lappen = szene(p);
          d.feld = feld(p);
          return d;
        }

        // ---------- Nähe: Kantenlänge folgt den Pixeln ----------
        function kante(naehe, x, y, z, r) {
          const k = naehe.kamera, dist = Math.max(0.5, 0.8 * Math.hypot(x - k[0], y - k[1], z - k[2]));
          return (dist / naehe.fokusPx) * naehe.pxKante;
        }
        function standardNaehe(hoehePx) {
          return { kamera: [0.5, 0.0, 1.42], hoeheAug: 0.34, ziel: [-0.04, 0.07, -0.2], fovGrad: 30, seitenRad: Math.atan(Math.tan((15 * Math.PI) / 180) * 16 / 9), fokusPx: hoehePx / 2 / Math.tan((15 * Math.PI) / 180), pxKante: 6 };
        }

        // ---------- Schicht: ein Lobus (Gerüst → Hülle → Haut) ----------
        function lobusBau(p, d, sp, s, out, naehe) {
          const W = d.feld, H = sp.H;
          const Fx = Math.sin(sp.rot), Fz = Math.cos(sp.rot), Sx = Math.cos(sp.rot), Sz = -Math.sin(sp.rot);
          const harm = [];
          for (let k = 2; k <= 6; k++) harm.push([k, (0.07 / k) * (0.5 + hash3(k, 0, 0, sp.saat)), 6.283 * hash3(k, 1, 0, sp.saat)]);
          const randR = (t0) => {
            const c = Math.cos(t0), sn = Math.sin(t0);
            let m = 1;
            for (const h of harm) m += h[1] * Math.cos(h[0] * t0 + h[2]);
            return ((sp.a * sp.b) / Math.sqrt((sp.b * c) ** 2 + (sp.a * sn) ** 2)) * m * (1 + 0.1 * c);
          };
          // Spalten folgen den Pixeln: dθ = Kante(θ)/R(θ); vom Auge abgewandte Flanken gröber
          const NS = 720, kum = new Float64Array(NS + 1);
          let sMin = 1e9;
          for (let q = 0; q < NS; q++) {
            const t0 = ((q + 0.5) / NS) * Math.PI * 2, c = Math.cos(t0), sn = Math.sin(t0), R = randR(t0);
            const ox = Fx * c + Sx * sn, oz = Fz * c + Sz * sn, x = sp.cx + R * ox, z = sp.cz + R * oz;
            const kx = naehe.kamera[0] - x, kz = naehe.kamera[2] - z, zu = (ox * kx + oz * kz) / Math.hypot(kx, kz);
            // außerhalb des Bildwinkels: grob (Blickwinkel des Randpunkts gegen die Blickachse)
            const bx = naehe.ziel[0] - naehe.kamera[0], bz = naehe.ziel[2] - naehe.kamera[2];
            const wink = Math.abs(Math.atan2(-kx * bz + kz * bx, -kx * bx - kz * bz));
            const ausser = smooth(naehe.seitenRad, naehe.seitenRad + 0.25, wink);
            const sk = Math.max(s, kante(naehe, x, H * 0.5, z)) * (1 + 2.5 * smooth(-0.1, -0.7, zu)) * (1 + 5 * ausser);
            if (ausser < 0.5) sMin = Math.min(sMin, sk);
            kum[q + 1] = kum[q] + ((Math.PI * 2) / NS) * (R / sk);
          }
          const nc = Math.max(32, Math.ceil(kum[NS]));
          const sZeile = Math.max(sMin < 1e8 ? sMin : 0.05, s, 0.6 * kante(naehe, sp.cx, H * 0.5, sp.cz));
          const nr = Math.max(10, Math.ceil((H * 1.5 + sp.b * 1.1) / sZeile));
          const rows = nr + 2; // Reihe 0 = Sockel unter dem Boden
          const nv = rows * nc;
          const P = new Float64Array(nv * 3), arc = new Float64Array(nv), th = new Float64Array(nc);
          for (let i = 0, q = 0; i < nc; i++) {
            const ziel = (i / nc) * kum[NS];
            while (q < NS - 1 && kum[q + 1] < ziel) q++;
            th[i] = ((q + (ziel - kum[q]) / Math.max(1e-12, kum[q + 1] - kum[q])) / NS) * Math.PI * 2;
          }
          for (let i = 0; i < nc; i++) {
            const t0 = th[i];
            const c = Math.cos(t0), sn = Math.sin(t0);
            const R = randR(t0);
            const front = Math.pow(Math.max(0, c), 1.4);
            let ax = 0, ay = 0, az = 0;
            for (let j = 0; j <= nr; j++) {
              const t = j / nr, dd = R * t * t, Hl = H * (0.62 + 0.38 * smooth(-1.0, 0.5, c * (1 - t * t))), h = lobusProfil(p, dd, Hl), eta = h / Hl;
              const o = sp.ueber * front * 4 * eta * (1 - eta) * (1 - t);
              const r = R - dd + o;
              const x = sp.cx + r * (Fx * c + Sx * sn), z = sp.cz + r * (Fz * c + Sz * sn);
              const y = grundMakro(p, W, x, z) + h + 0.004;
              const v = (j + 1) * nc + i;
              P[v * 3] = x; P[v * 3 + 1] = y; P[v * 3 + 2] = z;
              if (j > 0) { const q = v - nc; arc[v] = arc[q] + Math.hypot(x - P[q * 3], y - P[q * 3 + 1], z - P[q * 3 + 2]); }
            }
            // Sockel: unter dem Boden eingeschlagen
            const v0 = nc + i, x0 = P[v0 * 3] - 0.015 * (Fx * c + Sx * sn), z0 = P[v0 * 3 + 2] - 0.015 * (Fz * c + Sz * sn);
            P[i * 3] = x0; P[i * 3 + 1] = grundMakro(p, W, x0, z0) - 0.06; P[i * 3 + 2] = z0;
          }
          // glatte Normalen der Hülle
          const N = new Float64Array(nv * 3);
          for (let j = 0; j < rows; j++) for (let i = 0; i < nc; i++) {
            const v = j * nc + i, il = j * nc + ((i + nc - 1) % nc), ir = j * nc + ((i + 1) % nc);
            const jd = Math.max(0, j - 1) * nc + i, ju = Math.min(rows - 1, j + 1) * nc + i;
            const ax = P[ir * 3] - P[il * 3], ay = P[ir * 3 + 1] - P[il * 3 + 1], az = P[ir * 3 + 2] - P[il * 3 + 2];
            const bx = P[ju * 3] - P[jd * 3], by = P[ju * 3 + 1] - P[jd * 3 + 1], bz = P[ju * 3 + 2] - P[jd * 3 + 2];
            let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
            const l = Math.hypot(nx, ny, nz) || 1;
            nx /= l; ny /= l; nz /= l;
            if (j === rows - 1 || l < 1e-12) { nx = 0; ny = 1; nz = 0; }
            N[v * 3] = nx; N[v * 3 + 1] = ny; N[v * 3 + 2] = nz;
          }
          // Haut: Alter der Haut → Platten, Risse, Freibord, Seile
          const lgA = new Float32Array(nv);
          const L0 = Math.max(0.012, p.platte_zu_kruste * krusteDicke(p, sp.alter));
          const rr = 1 - p.rho_kruste_rel;
          const Q = new Float32Array(nv * 3);
          let rissN = 0, hautN = 0, rissSoll = 0, reliefMax = 0;
          for (let j = 0; j < rows; j++) for (let i = 0; i < nc; i++) {
            const v = j * nc + i;
            const x = P[v * 3], y = P[v * 3 + 1], z = P[v * 3 + 2];
            const c = Math.cos(th[i]);
            // Hautalter: neue Haut reißt am vorderen Fuß auf und wandert mit v_haut zur Krone
            const fr = Math.pow((1 + c) * 0.5, 3);
            let a = Math.min(sp.alter, sp.ruhe + 0.4 + (arc[v] + 0.6 * (1 - fr)) / (p.v_haut * Math.max(fr, 0.015)));
            for (const b of sp.auf) a = Math.min(a, b.a0 * Math.exp(Math.hypot(x - b.x, z - b.z) / 0.06 + Math.max(0, y - grundMakro(p, W, x, z) - 0.12) / 0.03)); // Aufbruch: Riss am Fuß der Mutterhaut, örtlich
            const aRoh = a;
            a *= Math.exp(1.1 * (fbm3(x * 4.5, y * 4.5, z * 4.5, sp.saat + 40, 3) - 0.5));
            a = Math.max(0.3, Math.min(a, sp.alter * 1.6));
            // Risse zweier Ordnungen: öffnen, wenn die Dehnung die Bruchdehnung übersteigt
            let al = a, rel = 0;
            // Meridian (Richtung, in der die Haut von der Stirn zur Krone wandert) – dort wird gedehnt
            const vu = Math.min(rows - 1, j + 1) * nc + i, vd = Math.max(0, j - 1) * nc + i;
            let mx = P[vu * 3] - P[vd * 3], my = P[vu * 3 + 1] - P[vd * 3 + 1], mz = P[vu * 3 + 2] - P[vd * 3 + 2];
            const ml = Math.hypot(mx, my, mz) || 1;
            mx /= ml; my /= ml; mz /= ml;
            const an = 0.75 * (x * mx + y * my + z * mz);
            // Dehnung: die Haut rollt über die Stirn (stärker gedehnt) und bläht sich mit der Zehe (klingt mit dehn_tau ab)
            const tau = p.dehn_tau, eMax = p.dehnrate * (1 + 3 * fr) * tau;
            const e = eMax * (1 - Math.exp(-a / tau));
            // Plattengröße folgt der Krustendicke beim Reißen: L = κ·C(a), gestuft in Oktaven von L0
            const Lw = Math.max(0.007, p.platte_zu_kruste * krusteDicke(p, Math.min(aRoh, sp.alter)));
            const ok = Math.max(0, Math.min(3, Math.round(Math.log(L0 / Lw) / Math.log(2.2))));
            const Lk = L0 / Math.pow(2.2, ok), e0 = p.dehn_riss;
            // Risse laufen nie gerade: das Feld der Zellen ist leicht verwunden
            const wx = (rausch3(x * 1.3 / Lk, y * 1.3 / Lk, z * 1.3 / Lk, sp.saat + 11) - 0.5) * 0.6;
            const wy = (rausch3(x * 1.3 / Lk, y * 1.3 / Lk, z * 1.3 / Lk, sp.saat + 12) - 0.5) * 0.6;
            const wz = (rausch3(x * 1.3 / Lk, y * 1.3 / Lk, z * 1.3 / Lk, sp.saat + 13) - 0.5) * 0.6;
            voronoi3((x + an * mx) / Lk + wx, (y + an * my) / Lk + wy, (z + an * mz) / Lk + wz, sp.saat + 70 + ok);
            const dB = VO.d * Lk;
            hautN++;
            // Platte: kissenförmig gewölbt und leicht gekippt
            const flach = 1 - 0.65 * smooth(120, 900, a); // ältere Platten sind von der Blähung verschweißt
            rel += 0.022 * Lk * flach * Math.max(0, 1 - (VO.d1 / 0.75) ** 2) * smooth(0, 0.3 * Lk, dB);
            rel += (VO.id - 0.5) * 0.035 * Lk * flach * ((x / Lk - VO.cx) * (hash3(VO.id * 1e7, 3, 0, 1) - 0.5) + (z / Lk - VO.cz) * (hash3(VO.id * 1e7, 4, 0, 1) - 0.5));
            // jede Platte hat ihr eigenes Alter: sie riss zu ihrer Zeit von der Haut (±40 %)
            const aPl = a * Math.exp(0.5 * (VO.id - 0.5));
            al = aPl;
            // Naht: wo die junge Haut noch nicht klafft, sind die Plattenränder gestaucht und dicker → dunkle Adern
            if (e < e0 * 1.6) {
              const naht = (1 - smooth(0, 0.07 * Lk, dB)) * (1 - smooth(e0 * 0.9, e0 * 1.6, e));
              al = al * (1 + 2.2 * naht);
            }
            if (e > e0) {
              const phi = (e - e0) / (1 + e), halb = ((phi * Lk) / 4) * (0.25 + 1.5 * rausch3((x * 2.5) / Lk, (y * 2.5) / Lk, (z * 2.5) / Lk, sp.saat + 63));
              rissSoll += phi;
              // Risse zweiter Ordnung: in der Platte reißt die dünnere Haut feiner nach
              voronoi3((x + an * mx) / (Lk / 2.2) + wy, (y + an * my) / (Lk / 2.2) + wz, (z + an * mz) / (Lk / 2.2) + wx, sp.saat + 90 + ok);
              const dB2 = VO.d * (Lk / 2.2), halb2 = halb * 0.35 * smooth(0.3, 0.8, VO.id + 0.3 * fr);
              if (dB2 < halb2) al = Math.min(al, Math.max(a - 2.5 * tau, aPl * (0.3 + 0.7 * (dB2 / halb2))));
              if (dB < halb) {
                // Spreizungsmitte: frisch, solange die Zehe sich bläht; danach altert auch die Fuge
                const tOff = -tau * Math.log(Math.max(1e-6, 1 - e0 / eMax)), aMitte = Math.max(0.15, a - 2.5 * tau);
                al = Math.min(al, aMitte + (dB / halb) * Math.max(0.2, a - tOff - aMitte));
                rissN++;
              }
            }    // Freibord: Haut steht um (1 − ρk/ρ)·C(Alter) über der Schmelze
            rel += rr * (krusteDicke(p, al) - krusteDicke(p, a));
            // Seillava auf älteren Loben (bogig, konvex stromab)
            if (sp.seil) {
              const lx = (x - sp.cx) * Fx + (z - sp.cz) * Fz, lz = (x - sp.cx) * Sx + (z - sp.cz) * Sz;
              const lam = p.seil_lambda * (0.7 + 0.6 * Math.sqrt(krusteDicke(p, a) / 0.05));
              const ph = (lx - (1.3 * lz * lz) / sp.b) / lam + 0.4 * fbm3(x * 2, 0, z * 2, sp.saat + 9, 2);
              const band = smooth(0.4, 0.1, Math.abs(lz) / sp.b) * smooth(0.45, 0.65, fbm3(x * 0.8, 0, z * 0.8, sp.saat + 19, 2));
              rel += p.seil_amp * Math.sin(ph * 6.2832) * smooth(60, 600, a) * band * (j > 1 ? 1 : 0);
            }
            if (j === 0) rel = 0;
            reliefMax = Math.max(reliefMax, Math.abs(rel));
            Q[v * 3] = x + N[v * 3] * rel; Q[v * 3 + 1] = y + N[v * 3 + 1] * rel; Q[v * 3 + 2] = z + N[v * 3 + 2] * rel;
            lgA[v] = Math.log10(al);
          }
          const idx = [];
          for (let j = 0; j < rows - 1; j++) for (let i = 0; i < nc; i++) {
            const a = j * nc + i, b = j * nc + ((i + 1) % nc), c2 = a + nc, d2 = b + nc;
            if (j === rows - 2) { idx.push(a, b, c2); } // Krone: Fächer zum Pol
            else idx.push(a, b, d2, a, d2, c2);
          }
          out.push({ name: sp.name, pos: Q, lgA, idx, nc, rows, s, stat: { rissIst: rissN / Math.max(1, hautN), rissSoll: rissSoll / Math.max(1, hautN), reliefMax, L0, Hmax: H } });
        }

        // ---------- Schicht: das alte Feld (polar um das Auge — nah als Körper, fern als Fläche) ----------
        function feldBau(p, d, naehe, lap) {
          const W = d.feld, k = naehe.kamera, hAug = naehe.hoeheAug;
          const blick = Math.atan2(naehe.ziel[0] - k[0], naehe.ziel[2] - k[2]);
          const halb = (40 * Math.PI) / 180;
          const dphi = naehe.pxKante * 1.25 / naehe.fokusPx;
          const ns = Math.ceil((2 * halb) / dphi) + 1;
          const rr = [0.35];
          while (rr[rr.length - 1] < 120) { const r = rr[rr.length - 1]; rr.push(r + Math.max(r * dphi, (r * r * dphi) / hAug) * 0.9); }
          const nrr = rr.length, nv = nrr * ns;
          const pos = new Float32Array(nv * 3), lgA = new Float32Array(nv);
          const lgF = Math.log10(p.alter_feld);
          for (let j = 0; j < nrr; j++) for (let i = 0; i < ns; i++) {
            const w = blick - halb + (2 * halb * i) / (ns - 1), r = rr[j];
            const x = k[0] + Math.sin(w) * r, z = k[2] + Math.cos(w) * r;
            const v = j * ns + i;
            pos[v * 3] = x; pos[v * 3 + 2] = z;
            pos[v * 3 + 1] = r < 30 ? grund(p, W, x, z) : grundMakro(p, W, x, z);
            lgA[v] = lgF;
          }
          const idx = [];
          for (let j = 0; j < nrr - 1; j++) for (let i = 0; i < ns - 1; i++) {
            const a = j * ns + i, b = a + 1, c = a + ns, e = c + 1;
            idx.push(a, e, b, a, c, e);
          }
          return { name: 'feld', pos, lgA, idx, stat: { ringe: nrr, speichen: ns } };
        }

        // ---------- Schicht: Bruchstücke alter Schalenkruste (Instanzen) ----------
        function scherbenBau(p, d, naehe, lap) {
          const s = p.saat + 900, k = naehe.kamera;
          // Grundform: unregelmäßige, gewölbte Platte
          const n = 9, pos = [], idx = [];
          const ring = [];
          for (let i = 0; i < n; i++) { const w = (i / n) * 6.2832 + 0.3 * (hash3(i, 0, 0, s) - 0.5); const r = 0.7 + 0.3 * hash3(i, 1, 0, s); ring.push([Math.cos(w) * r, Math.sin(w) * r]); }
          pos.push(0, 0.16, 0);
          for (let i = 0; i < n; i++) pos.push(ring[i][0] * 0.55, 0.13 + 0.02 * hash3(i, 2, 0, s), ring[i][1] * 0.55);
          for (let i = 0; i < n; i++) pos.push(ring[i][0], 0.05, ring[i][1]);
          for (let i = 0; i < n; i++) pos.push(ring[i][0] * 0.96, -0.12, ring[i][1] * 0.96);
          pos.push(0, -0.14, 0);
          const T = 0, I1 = 1, I2 = 1 + n, I3 = 1 + 2 * n, B = 1 + 3 * n;
          for (let i = 0; i < n; i++) {
            const j = (i + 1) % n;
            idx.push(T, I1 + j, I1 + i);
            idx.push(I1 + i, I1 + j, I2 + j, I1 + i, I2 + j, I2 + i);
            idx.push(I2 + i, I2 + j, I3 + j, I2 + i, I3 + j, I3 + i);
            idx.push(B, I3 + i, I3 + j);
          }
          const mats = [], groessen = [];
          const blick = Math.atan2(naehe.ziel[0] - k[0], naehe.ziel[2] - k[2]);
          let versuch = 0;
          while (mats.length / 16 < 2600 && versuch < 40000) {
            versuch++;
            const w = blick + (hash3(versuch, 1, 0, s) - 0.5) * 1.5, r = 0.5 + 6 * hash3(versuch, 2, 0, s) ** 1.6;
            const x = k[0] + Math.sin(w) * r, z = k[2] + Math.cos(w) * r;
            let drin = false;
            for (const l of lap) {
              const dx = x - l.cx, dz = z - l.cz, c = Math.cos(l.rot), sn = Math.sin(l.rot);
              const lx = dx * sn + dz * c, lz = dx * c - dz * sn;
              if ((lx / (l.a + 0.08)) ** 2 + (lz / (l.b + 0.08)) ** 2 < 1.15) { drin = true; break; }
            }
            if (drin) continue;
            const g = bruchGroesse(p, hash3(versuch, 3, 0, s), 0.01, 0.07);
            groessen.push(g);
            const y = grund(p, d.feld, x, z);
            const ry = 6.2832 * hash3(versuch, 4, 0, s), tx = (hash3(versuch, 5, 0, s) - 0.5) * 0.35, tz = (hash3(versuch, 6, 0, s) - 0.5) * 0.35;
            const sy = g * (0.25 + 0.25 * hash3(versuch, 7, 0, s));
            // Matrix = T · Rx(tx) · Rz(tz) · Ry(ry) · S(g, sy, g) — spaltenweise
            const cy = Math.cos(ry), syy = Math.sin(ry), cx = Math.cos(tx), sx = Math.sin(tx), cz = Math.cos(tz), sz = Math.sin(tz);
            const Ry = [[cy, 0, syy], [0, 1, 0], [-syy, 0, cy]], Rx = [[1, 0, 0], [0, cx, -sx], [0, sx, cx]], Rz = [[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]];
            const mul = (A, Bm) => A.map((row, i) => [0, 1, 2].map((j) => row[0] * Bm[0][j] + row[1] * Bm[1][j] + row[2] * Bm[2][j]));
            const R = mul(mul(Rx, Rz), Ry), S = [g, sy, g];
            mats.push(R[0][0] * S[0], R[1][0] * S[0], R[2][0] * S[0], 0, R[0][1] * S[1], R[1][1] * S[1], R[2][1] * S[1], 0, R[0][2] * S[2], R[1][2] * S[2], R[2][2] * S[2], 0, x, y + sy * 0.02, z, 1);
          }
          return { name: 'scherben', pos: new Float32Array(pos), idx, matrizen: new Float32Array(mats), anzahl: mats.length / 16, groessen, lgF: Math.log10(p.alter_feld * 3) };
        }

        // ---------- Himmelssicht: Horizontwinkel über dem Höhenraster aller Schichten ----------
        function himmelSicht(p, d, schichten, mitte, ausdehnung, zelle) {
          const n = Math.ceil(ausdehnung / zelle), R = new Float32Array(n * n).fill(-1e9);
          const x0 = mitte[0] - ausdehnung / 2, z0 = mitte[1] - ausdehnung / 2;
          for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) R[j * n + i] = grundMakro(p, d.feld, x0 + (i + 0.5) * zelle, z0 + (j + 0.5) * zelle);
          for (const sch of schichten) {
            const P = sch.pos;
            for (let v = 0; v < P.length / 3; v++) {
              const i = Math.floor((P[v * 3] - x0) / zelle), j = Math.floor((P[v * 3 + 2] - z0) / zelle);
              if (i < 0 || j < 0 || i >= n || j >= n) continue;
              if (P[v * 3 + 1] > R[j * n + i]) R[j * n + i] = P[v * 3 + 1];
            }
          }
          const schritte = [0.025, 0.05, 0.1, 0.18, 0.32, 0.6, 1.1, 2.0];
          const dirs = [];
          for (let k = 0; k < 10; k++) dirs.push([Math.cos((k / 10) * 6.2832), Math.sin((k / 10) * 6.2832)]);
          for (const sch of schichten) {
            const P = sch.pos, nv = P.length / 3, V = new Float32Array(nv);
            for (let v = 0; v < nv; v++) {
              const x = P[v * 3], y = P[v * 3 + 1], z = P[v * 3 + 2];
              let sum = 0;
              for (const dr of dirs) {
                let mt = 0;
                for (const st of schritte) {
                  const i = Math.floor((x + dr[0] * st - x0) / zelle), j = Math.floor((z + dr[1] * st - z0) / zelle);
                  if (i < 0 || j < 0 || i >= n || j >= n) break;
                  const t = (R[j * n + i] - y) / st;
                  if (t > mt) mt = t;
                }
                sum += mt / Math.sqrt(1 + mt * mt);
              }
              V[v] = Math.max(0.05, 1 - sum / dirs.length);
            }
            sch.himmel = V;
          }
        }

        // ---------- build: die Gestalt in benannten Schichten ----------
        function build(p, naehe) {
          const d = derive(p);
          naehe = naehe || standardNaehe(1080);
          const k = naehe.kamera.slice();
          k[1] = grundMakro(p, d.feld, k[0], k[2]) + naehe.hoeheAug;
          const z = naehe.ziel.slice();
          naehe = Object.assign({}, naehe, { kamera: k, ziel: z });
          const loben = [];
          for (const sp of d.lappen) {
            const s = 0.0012;
            lobusBau(p, d, sp, s, loben, naehe);
          }
          const feldS = feldBau(p, d, naehe, d.lappen);
          const scherben = scherbenBau(p, d, naehe, d.lappen);
          himmelSicht(p, d, [...loben, feldS], [0.2, -0.5], 7, 0.012);
          scherben.himmel = new Float32Array(scherben.pos.length / 3).fill(1);
          for (let v = 0; v < scherben.pos.length / 3; v++) scherben.himmel[v] = scherben.pos[v * 3 + 1] < 0 ? 0.55 : 0.95;
          let dreiecke = scherben.anzahl * (scherben.idx.length / 3) + feldS.idx.length / 3;
          for (const l of loben) dreiecke += l.idx.length / 3;
          return { naehe, d, schichten: { loben, feld: feldS, scherben }, dreiecke };
        }

        // ---------- Licht der Glut: aus den heißen Häuten, nach Ort gebündelt ----------
        function lichtquellen(p, bau, tPlus, anzahl, nah) {
          const lut = bau.d.lut, zelle = 0.45, B = new Map();
          for (const l of bau.schichten.loben) {
            const P = l.pos, A = l.lgA, idx = l.idx;
            if (!l.flaeche) {
              const F = new Float32Array(P.length / 3);
              for (let t = 0; t < idx.length; t += 3) {
                const a = idx[t] * 3, b = idx[t + 1] * 3, c = idx[t + 2] * 3;
                const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2];
                const ar = 0.5 * Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx) / 3;
                F[idx[t]] += ar; F[idx[t + 1]] += ar; F[idx[t + 2]] += ar;
              }
              l.flaeche = F;
            }
            for (let v = 0; v < A.length; v++) {
              const a = 10 ** A[v] + tPlus;
              if (a > 3000) continue;
              const c = lutLies(lut, Math.log10(a)), Y = 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
              const w = Y * l.flaeche[v];
              if (w < 1e-4) continue;
              const key = Math.floor(P[v * 3] / zelle) * 7919 + Math.floor(P[v * 3 + 2] / zelle);
              let e = B.get(key);
              if (!e) { e = { I: 0, x: 0, y: 0, z: 0, r: 0, g: 0, b: 0 }; B.set(key, e); }
              e.I += w; e.x += P[v * 3] * w; e.y += P[v * 3 + 1] * w; e.z += P[v * 3 + 2] * w;
              e.r += c[0] * l.flaeche[v]; e.g += c[1] * l.flaeche[v]; e.b += c[2] * l.flaeche[v];
            }
          }
          const gew = (e) => (nah ? e.I / (0.3 + (e.x / e.I - nah[0]) ** 2 + (e.z / e.I - nah[2]) ** 2) : e.I);
          const out = [...B.values()].sort((a, b) => gew(b) - gew(a)).slice(0, anzahl).map((e) => {
            const m = Math.max(e.r, e.g, e.b);
            return { I: e.I, pos: [e.x / e.I, e.y / e.I + 0.06, e.z / e.I], farbe: [e.r / m, e.g / m, e.b / m] };
          });
          return out;
        }

        // ---------- lehren: jedes Gesetz als Prüfung ----------
        function lehren(p) {
          const d = derive(p), L = [];
          const pr = (name, soll, ist, wahr, quelle) => L.push({ name, soll, ist, wahr: !!wahr, quelle });
          const C1 = krusteDicke(p, 3600);
          pr('Kruste nach 1 h (Hon 1994)', 0.0779, +C1.toFixed(5), Math.abs(C1 - 0.0779) < 1e-4, 'Hon et al. 1994');
          pr('Kruste wächst mit √t: C(4 h)/C(1 h)', 2, +(krusteDicke(p, 14400) / C1).toFixed(4), Math.abs(krusteDicke(p, 14400) / C1 - 2) < 1e-6, 'Stefan-Problem');
          const rest = bilanzRest(p, p.alter_zehe);
          pr('Hautbilanz geschlossen (W/m²)', 0, +rest.toFixed(4), Math.abs(rest) < 1, 'Leitung = Strahlung + Konvektion');
          pr('Draper-Punkt: Zehenkrone glüht (°C > 525)', 525, +d.Ts_zehe.toFixed(1), d.Ts_zehe > 525, 'Draper 1847');
          pr('Draper-Punkt: Feld dunkel (°C < 525)', 525, +d.Ts_feld.toFixed(1), d.Ts_feld < 525, 'Draper 1847');
          pr('Haut folgt Hon 1994 an 36 s · 6 min · 1 h · 6 h · 24 h (Abw. %)', 30, d.hon_abw_pct, d.hon_abw_pct <= 30, 'Hon et al. 1994: 303 − 140·log10(t/h) °C');
          pr('Glut-Ende der Haut (s, Hon 93 ±30 %)', 93, +d.glut_ende_s.toFixed(1), Math.abs(d.glut_ende_s - 93) <= 28, 'Hon et al. 1994 + Draper 1847');
          pr('Nerv der Kurve feuert auf 1000 °C nach 1 h, still auf der Haut', 'Bruch · still', [!!hautGegenHon(p, 3600, 1000), !!hautGegenHon(p, 3600, oberflaechenTemp(p, 3600))].join(' · '), hautGegenHon(p, 3600, 1000) && !hautGegenHon(p, 3600, oberflaechenTemp(p, 3600)), 'Selbsttest des Nervs');
          // Planck: Integral über alle Wellenlängen = σT⁴/π
          const T = p.T_kruste + K0;
          let I = 0;
          for (let l = 100; l < 200000; l *= 1.002) I += planck(l, T) * l * 0.002;
          const sb = (SIGMA * T ** 4) / Math.PI;
          pr('Planck-Integral = σT⁴/π (W/m²/sr)', +sb.toFixed(0), +I.toFixed(0), Math.abs(I / sb - 1) < 0.01, 'Stefan-Boltzmann');
          let lm = 0, bm = 0;
          for (let l = 500; l < 6000; l += 1) { const b = planck(l, p.T_eruption + K0); if (b > bm) { bm = b; lm = l; } }
          pr('Wien: Glutmaximum bei T_eruption (µm)', +d.wien_um.toFixed(3), lm / 1000, Math.abs(lm / 1000 - d.wien_um) < 0.005, 'Wien 1893');
          const Hs = hulmeHoehe(p, p.zehe_breite / 2);
          pr('Zehendicke im Bereich 0,1–0,5 m', '0,1–0,5', +Hs.toFixed(3), Hs > 0.1 && Hs < 0.5, 'Hon et al. 1994; Self et al. 1998');
          const pIo = Object.assign({}, p, { g: 1.8 });
          const rIo = hulmeHoehe(pIo, p.zehe_breite / 2) / Hs;
          pr('Io: Zehe √(9,81/1,80) dicker', +Math.sqrt(9.81 / 1.8).toFixed(4), +rIo.toFixed(4), Math.abs(rIo - Math.sqrt(9.81 / 1.8)) < 1e-6, 'Hulme 1974');
          // Geometrie
          const n1 = standardNaehe(540); n1.pxKante = 12;
          const b1 = build(p, n1);
          const z = b1.schichten.loben.find((l) => l.name === 'zehe');
          let hIst = 0;
          for (let v = z.nc; v < z.pos.length / 3; v++) hIst = Math.max(hIst, z.pos[v * 3 + 1] - 0.004 - grundMakro(p, d.feld, z.pos[v * 3], z.pos[v * 3 + 2]));
          pr('Hulme-Krone der gebauten Zehe (m)', +Hs.toFixed(3), +hIst.toFixed(3), Math.abs(hIst / Hs - 1) < 0.12, 'Hulme 1974');
          pr('Rissanteil = Flächendehnung (e−e₀)/(1+e)', +z.stat.rissSoll.toFixed(3), +z.stat.rissIst.toFixed(3), Math.abs(z.stat.rissIst - z.stat.rissSoll) < 0.5 * z.stat.rissSoll + 0.02, 'Flächenerhalt der Haut');
          const n2 = standardNaehe(1080); n2.pxKante = 12;
          const b2 = build(p, n2);
          const zt1 = z.idx.length, zt2 = b2.schichten.loben.find((l) => l.name === 'zehe').idx.length;
          pr('Dreiecke folgen Pixeln: doppelte Auflösung → ≈ 4× Dreiecke', 4, +(zt2 / zt1).toFixed(2), zt2 / zt1 > 3 && zt2 / zt1 < 5, 'Nähe-Gesetz');
          const g = b1.schichten.scherben.groessen.slice().sort((a, b) => a - b), n = g.length;
          const r1 = g[Math.floor(n * 0.5)], r2 = g[Math.floor(n * 0.9)];
          const Dist = Math.log(0.5 / 0.1) / Math.log(r2 / r1);
          pr('Bruchstücke N(>r) ∝ r^−D', p.bruch_D, +Dist.toFixed(2), Math.abs(Dist - p.bruch_D) < 0.35, 'Turcotte 1986');
          const L0 = z.stat.L0;
          pr('Plattengröße = κ·C(Alter) (m)', +(p.platte_zu_kruste * krusteDicke(p, p.alter_zehe)).toFixed(4), +L0.toFixed(4), Math.abs(L0 - p.platte_zu_kruste * krusteDicke(p, p.alter_zehe)) < 1e-6 || L0 === 0.012, 'Bai & Pollard 2000');
          return { wahr: L.filter((x) => x.wahr).length, von: L.length, pruefungen: L };
        }
        return { SIGMA, K0, PARAMETER, werte, hash3, glatt, rausch3, fbm3, fbm2, smooth, VO, _vc, voronoi3, V2, _v2, voronoi2, krusteDicke, krusteWiderstand, oberflaechenTemp, bilanzRest, hautGegenHon, planck, g1, cie, glut, LUT_LG0, glutTabelle, lutLies, hulmeHoehe, lobusProfil, bruchGroesse, szene, feld, GM, grundMakro, grund, derive, kante, standardNaehe, lobusBau, feldBau, scherbenBau, himmelSicht, build, lichtquellen, lehren, LUT_LG1, LUT_N };
    })();
    // VULKAN-ENDE
  const api = Object.freeze({
        VULKAN: VULKAN,
        GALAXIEN: GALAXIEN,
        FREMDE_ATMOSPHAEREN: FREMDE_ATMOSPHAEREN,
        ENTWURF: {
            eis: { ns: "EIS", buehne: "worlds/garage/entwurf-eis.js" },
            "fremde-atmosphaeren": { ns: "FREMDE_ATMOSPHAEREN", buehne: "worlds/tetrapoda/entwurf-fremde-atmosphaeren.js" },
            galaxien: { ns: "GALAXIEN", buehne: "worlds/tetrapoda/entwurf-galaxien.js" },
            vulkan: { ns: "VULKAN", buehne: "worlds/tetrapoda/entwurf-vulkan.js" },
        },
    EIS: EIS,
    STUDIO_VERTRAG: 1, FUNKTION: 1, VERSION,
    planetMathe, planetHash, planetZufall, PLANET_ERDE, RAFFUNG, SONNE_LAUF, sonnenLauf, ortQuelle, RAND_ART, KRUSTE, VULKAN_ART, SCHICHT, BILD_ART,
    planetPlan, planetScheibe, planetRodung, RODUNG_GESETZ, SAUERSTOFF_GESETZ, sauerstoffGeschichte, sauerstoffPal, OZON_GESETZ, ozonQuerschnitt, kanalAntwort, kanalMittel, ozonKanal, ozonProbe, planetRichtung, planetBreiteLaenge, planetPunkt, planetPunktR, planetHuelle, planetMeer, planetVulkane, planetKarte, planetKarteAusschnitt, MEEREIS, meereisDicke, meereisHaelt,
    KLIMA, KOEPPEN, WHITTAKER, planetKlimaGlobal, planetKlima, planetKlimaR, planetBiom, planetPet: petMm, KOHLENSTOFF_GESETZ, BODEN_C_GESETZ, pflanzenNpp, pflanzenKohlenstoff, kohlenstoffNachBrand, CO2_SAEGE_GESETZ, co2Saege,
    PLANET_WASSER_N: WASSER_N, planetWasserGitter, planetWasserR,
    MAGNET_GESETZ, planetMagnetfeld, planetFeldProbe, polarlichtStaerke, MEER_WAERME, planetMeerWaerme, TREIBHAUS, planetKuesteDerZeit, KRATER, planetKrater, planetKraterNaechst, kraterTrocken, kraterZielHaelt, kraterPlan, kraterDesOrts, kraterOrtHaelt, kraterForm, kraterAusEinschlag, kraterVorbildAbw, kraterHaelt, kraterNapf, kraterUmriss, kraterNapfN, kraterWandGrad, kraterFuellRho, kraterGrund, kraterSchutt, kraterProfilAbw, kraterMass, UMPOL, planetPolaritaet, planetStreifenProbe, ERDE_HYPS, PLATTEN, planetPlattenSaat, planetPlattenProbe,
    planetAnker, planetFlaeche, planetKarteVon, planetOrt, planetGrossFeld, GROSS, ortEisZeit, EIS_ZEITEN, planetOrtDerZeit, planetLagerstaette, lagerstaetteHaelt, lagerstaettePasst, lagerstaetteJury, LAGER, LAGER_SETTING, NACHKLANG_MA, sternEpoche,
    horizontSenkung, horizontImBild, horizontHaelt, horizontProbe, blendeBeginntNeu, blendeBeginntNeuProbe,
    _intern: Object.freeze({ terme, planBytes, scheibeBytes, abschnitt, acosF, gdh1, fib, biomFarbe, wasserZellen, wasserLauf, guertelP, scheibeKern, tempoAbl, abschnittIndex,
      bahnElemente, tagesEinstrahlung, bahnKoerper, eisZustand, eisMeerM, klimaStrahlung, EIS_BAHN }),
  });
  root.__planetCore = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof self !== 'undefined' ? self : globalThis);
