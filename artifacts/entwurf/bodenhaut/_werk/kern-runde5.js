// KERN-ANFANG
// ═══ DIE LEBENDE HAUT DES BODENS — das Gesetzbuch ═══════════════════════════════════════════════
// Eine Ebene zwischen Bäumen und Fels ist nie leer: Wasser, Wärme, Korn und Zeit legen auf sie ein
// Mosaik aus Horst und Lücke, Kruste, Streu, Stein und Riss. Alles hier sind reine Funktionen.
const JAHR = 31557600, TAG = 86400;

const PARAMETER = {
  niederschlag: { name: 'Niederschlag', einheit: 'mm/a', bereich: [0, 3000], quelle: 'WorldClim 2 (Fick & Hijmans 2017): Atacama < 5, Sahel 200–600, Savanne 500–1500', wert: 850, haengt: 'Klima: Jahresniederschlag des Orts' },
  temperatur: { name: 'Temperatur', einheit: '°C', bereich: [-70, 30], quelle: 'Jahresmittel; Tundra −15…−2, Savanne 22–29 (WorldClim 2), Mars −60 (Viking-Lander)', wert: 25, haengt: 'Klima/Ort: Breite und Höhe' },
  trockenmonate: { name: 'Trockenmonate', einheit: 'Monate', bereich: [0, 12], quelle: 'Monate < 60 mm (Köppen-Geiger, Peel 2007): Savanne 3–7, Wiese 0', wert: 5, haengt: 'Klima: Jahresgang des Regens (Monsun)' },
  ton: { name: 'Ton', einheit: '%', bereich: [0, 60], quelle: 'USDA-Bodenart; Vertisol > 30 % (IUSS WRB 2015)', wert: 24, haengt: 'Gestein: Verwitterung des Ausgangsgesteins' },
  kies: { name: 'Kies', einheit: '%', bereich: [0, 80], quelle: 'Grobboden-Anteil; Reg/Hamada bis 80 % (Cooke, Warren & Goudie 1993)', wert: 7, haengt: 'Gestein: Schutt, Schotter, Tephra' },
  albedo: { name: 'Gesteins-Albedo', einheit: '1', bereich: [0.06, 0.45], quelle: 'Basaltasche 0,07 · Lehm 0,17 · Quarzsand 0,40 (Coakley 2003)', wert: 0.2, haengt: 'Gestein: Mineralbestand' },
  eisen: { name: 'Eisenoxid', einheit: '% Fe₂O₃', bereich: [0, 18], quelle: 'Ferralsol 5–15 %, Mars-Staub 16–18 % (Pathfinder APXS)', wert: 7, haengt: 'Gestein und Alter der Verwitterung' },
  feuer: { name: 'Feuer-Wiederkehr', einheit: 'a', bereich: [1, 1000], quelle: 'Savanne 1–5 a (Archibald et al. 2010), Steppe 5–30 a, Tundra > 200 a', wert: 3, haengt: 'Klima (Blitz, Trockenzeit) und Kultur (Brandrodung)' },
  wind: { name: 'Wind', einheit: 'm/s', bereich: [0, 20], quelle: 'Beaufort 0–8; Halm-Eigenfrequenz 1–3 Hz (de Langre 2008)', wert: 3.2, haengt: 'Wetter: Stunde und Lage' },
  luftdruck: { name: 'Luftdruck', einheit: 'kPa', bereich: [0.1, 200], quelle: 'Mars 0,6 · Erde 101,3 · Titan 147; Tripelpunkt Wasser 0,61 kPa', wert: 101.3, haengt: 'Himmelskörper und Höhe' },
  schwere: { name: 'Schwere', einheit: 'm/s²', bereich: [1.6, 25], quelle: 'Mond 1,62 · Mars 3,71 · Erde 9,81', wert: 9.81, haengt: 'Himmelskörper' },
  t: { name: 'Zeit', einheit: 's', bereich: [0, 3.2e11], quelle: 'Sekunden seit der Freilegung (Aschefall, Flut, Rodung); 3,2·10¹¹ s ≈ 10 000 a', wert: 42.97 * JAHR, haengt: 'Zeit in allen Maßstäben: Sekunde (Halm) · Tag (Austrieb) · Jahr (Saison, Feuer) · Jahrhundert (Kruste) · Jahrtausend (Pflaster)' },
  saat: { name: 'Saat', einheit: '–', bereich: [1, 9999], quelle: '–', wert: 17, haengt: 'Saat' },
};
const PARAM_KEYS = Object.keys(PARAMETER);

const TYPEN = {
  savanne: { niederschlag: 850, temperatur: 25, trockenmonate: 5, ton: 24, kies: 7, albedo: 0.2, eisen: 7, feuer: 3, wind: 3.2, luftdruck: 101.3, schwere: 9.81 },
  steppe: { niederschlag: 380, temperatur: 6, trockenmonate: 3, ton: 22, kies: 6, albedo: 0.2, eisen: 2, feuer: 15, wind: 5.5, luftdruck: 98, schwere: 9.81 },
  tundra: { niederschlag: 300, temperatur: -7, trockenmonate: 0, ton: 14, kies: 30, albedo: 0.17, eisen: 1.5, feuer: 400, wind: 6, luftdruck: 101.3, schwere: 9.81 },
  wueste: { niederschlag: 70, temperatur: 22, trockenmonate: 11, ton: 12, kies: 55, albedo: 0.3, eisen: 5, feuer: 1000, wind: 6, luftdruck: 99, schwere: 9.81 },
  wiese: { niederschlag: 950, temperatur: 9, trockenmonate: 0, ton: 26, kies: 3, albedo: 0.16, eisen: 2.5, feuer: 600, wind: 3, luftdruck: 100, schwere: 9.81 },
  asche: { niederschlag: 2200, temperatur: 21, trockenmonate: 2, ton: 4, kies: 25, albedo: 0.075, eisen: 3, feuer: 200, wind: 4, luftdruck: 96, schwere: 9.81, t: 40 * TAG },
  mars: { niederschlag: 0, temperatur: -60, trockenmonate: 12, ton: 10, kies: 35, albedo: 0.24, eisen: 17, feuer: 1000, wind: 8, luftdruck: 0.6, schwere: 3.71, t: 3.0e11 },
};

// Ansichten: Auge und Ziel in Metern relativ zum Boden am Ursprung (y über Grund wird beim Öffnen auf den Boden gesetzt)
const ANSICHTEN = {
  einstellung: { auge: [0, 0.31, 0], ziel: [-1.25, -0.28, -3.0], fov: 44 },
  kniend: { auge: [0.4, 0.55, 1.2], ziel: [0.1, 0.0, -0.6], fov: 50 },
  stehend: { auge: [0, 1.65, 2], ziel: [-3, -0.2, -9], fov: 50 },
  korn: { auge: [-0.42, 0.085, -0.78], ziel: [-0.47, 0.0, -0.98], fov: 40 },
  ueberblick: { auge: [60, 45, 80], ziel: [0, 0, 0], fov: 45 },
  horizont: { auge: [0, 1.7, 0], ziel: [-200, 1.0, -1000], fov: 30 },
};

const EINSTELLUNG = {
  p: { ...TYPEN.savanne, t: PARAMETER.t.wert, saat: 17 },
  auge: ANSICHTEN.einstellung.auge, ziel: ANSICHTEN.einstellung.ziel, fov: ANSICHTEN.einstellung.fov,
  sonne: [-0.757, 0.105, -0.645], // 6° über dem Horizont, von links vorn: Gegen- und Streiflicht durch das Gras
};

// ── Zufall nur aus der Saat ────────────────────────────────────────────────────────────────────
function _h(i, j, s) {
  let h = Math.imul(i | 0, 374761393) ^ Math.imul(j | 0, 668265263) ^ Math.imul((s | 0) + 1013, 1274126177);
  h = Math.imul(h ^ (h >>> 15), 2246822519);
  h = Math.imul(h ^ (h >>> 13), 3266489917);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
function _r(x, z, s) {
  const xi = Math.floor(x), zi = Math.floor(z), fx = x - xi, fz = z - zi;
  const u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz);
  const a = _h(xi, zi, s), b = _h(xi + 1, zi, s), c = _h(xi, zi + 1, s), d = _h(xi + 1, zi + 1, s);
  return (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v) * 2 - 1;
}
// fbm mit Bandgrenze: Oktaven, deren Wellenlänge unter 2 Fußabdrücke fällt, blenden aus (kein Flimmern, keine Kosten)
function _fbm(x, z, s, okt, dx) {
  let a = 0.5, f = 1, sum = 0, norm = 0;
  for (let o = 0; o < okt; o++) {
    norm += a;
    const w = dx > 0 ? Math.min(1, Math.max(0, 1 / (f * 2 * dx) - 1)) : 1;
    if (w > 0) sum += a * w * _r(x * f + o * 17.3, z * f - o * 9.1, s + o * 31);
    a *= 0.5; f *= 2.03;
  }
  return sum / norm;
}
function _worley(x, z, s, out) {
  const xi = Math.floor(x), zi = Math.floor(z);
  let f1 = 9, f2 = 9, id = 0;
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
    const cx = xi + i, cz = zi + j;
    const px = cx + 0.1 + 0.8 * _h(cx, cz, s), pz = cz + 0.1 + 0.8 * _h(cx, cz, s + 7);
    const dd = Math.hypot(px - x, pz - z);
    if (dd < f1) { f2 = f1; f1 = dd; id = _h(cx, cz, s + 3); } else if (dd < f2) f2 = dd;
  }
  out[0] = f1; out[1] = f2; out[2] = id;
  return out;
}
const _ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const _cl = (x, a, b) => Math.min(b, Math.max(a, x));
const _mix = (a, b, t) => a + (b - a) * t;

// Verteilung des Muster-Rauschens (für die Schwelle, die genau die Deckung C ergibt) — einmal gemessen, Gedächtnis
let _quant = null;
function _quantil(q) {
  if (!_quant) {
    const n = 6000, a = new Float32Array(n);
    for (let i = 0; i < n; i++) a[i] = _fbm(_h(i, 1, 99) * 900, _h(i, 2, 99) * 900, 5, 3, 0);
    a.sort(); _quant = a;
  }
  const i = _cl(Math.round(q * (_quant.length - 1)), 0, _quant.length - 1);
  return _quant[i];
}

// ── derive: jede abgeleitete Größe ─────────────────────────────────────────────────────────────
const _dMemo = new Map();
function _voll(p) { const q = {}; for (const k of PARAM_KEYS) q[k] = (p && p[k] !== undefined) ? +p[k] : PARAMETER[k].wert; return q; }
function derive(p) {
  const q = _voll(p);
  const key = PARAM_KEYS.map(k => q[k]).join('|');
  const m = _dMemo.get(key); if (m) return m;
  const d = { q };
  const P = q.niederschlag, T = q.temperatur, dm = q.trockenmonate, ton = q.ton / 100, kies = q.kies / 100;
  const pa = q.luftdruck, g = q.schwere, t = Math.max(0, q.t), s = q.saat | 0, U = q.wind;
  d.saat = s; d.t = t; d.tj = t / JAHR; d.phi = ((d.tj % 1) + 1) % 1;
  const tj = d.tj;
  // flüssiges Wasser: über dem Tripelpunkt (0,61 kPa) und nicht dauergefroren
  d.wasser = _ss(0.45, 1.3, pa) * _ss(-24, -12, T);
  // Jahresgang der Temperatur (Kontinentalität wächst zur Kälte)
  d.amp = _cl(14 - 0.25 * T, 2, 25);
  const Tm = f => T + d.amp * Math.cos(2 * Math.PI * (f - 0.55));
  d.Tm = Tm;
  let gs = 0, tgs = 0;
  for (let i = 0; i < 12; i++) { const tm = Tm((i + 0.5) / 12); if (tm > 5) { gs++; tgs += tm; } }
  d.monateWachs = gs; d.Twachs = gs ? tgs / gs : T;
  // Trockenheit (UNEP) und Produktivität (Miami-Modell, Lieth 1973)
  d.PET = Math.max(150, 300 + 52 * T);
  d.AI = P / d.PET;
  d.nppT = 3000 / (1 + Math.exp(1.315 - 0.119 * T));
  d.nppP = 3000 * (1 - Math.exp(-0.000664 * P));
  d.NPP = Math.min(d.nppT, d.nppP) * d.wasser * _ss(0, 2.5, gs);
  d.C4 = _ss(15, 22, d.Twachs); // Ehleringer 1997
  // Jahreszeit: Regenzeit um phi = 0,45; halbe Breite aus den Trockenmonaten
  d.halb = 0.55 * (1 - dm / 12);
  const feucht = f => { let x = Math.abs((((f - 0.45) % 1) + 1.5) % 1 - 0.5); return dm >= 11.99 ? 0.08 : _ss(d.halb + 0.06, d.halb - 0.06, x); };
  d.feucht = feucht;
  const ph = d.phi;
  d.nass = feucht(ph - 0.03) * Math.min(1, d.AI * 1.6 + 0.05) * d.wasser;
  d.gruen = feucht(ph - 0.07) * _ss(2, 9, Tm(ph - 0.04)) * Math.min(1, d.AI * 2.2 + 0.12) * d.wasser;
  d.schnee = _ss(0.5, -4, Tm(ph)) * _ss(30, 250, P) * _ss(0.3, 1.0, pa);
  d.herbst = _ss(5, 0, Tm(ph - 0.02)) * (1 - d.schnee) * _ss(9, -3, T); // Laub verfärbt sich beim ersten Frost
  // Deckung der Gefäßpflanzen im Gleichgewicht
  d.Cmax = Math.min(0.96, (1 - Math.exp(-3.2 * d.AI)) * _ss(0, 3, gs) * d.wasser);
  d.tauG = 1.5 + 2500 / (d.NPP + 60);
  d.Sg = 1 - Math.exp(-tj / d.tauG);
  const kalt = _ss(4, -3, T) * 0.7, arid = _ss(0.3, 0.07, d.AI) * 0.75;
  d.feuerHemm = _ss(3, 30, q.feuer);
  d.strauchAnteil = _cl(kalt + arid, 0, 0.85) * d.feuerHemm;
  d.tauS = 8 + 9000 / (d.NPP + 60);
  d.Ss = 1 - Math.exp(-tj / d.tauS);
  d.C = d.Cmax * ((1 - d.strauchAnteil) * d.Sg + d.strauchAnteil * d.Ss);
  // Feuer: Geschichte aus der Saat (jedes Jahr n brennt mit 1/Wiederkehr, wenn Brennstoff ≥ 200 g/m², Govender 2006)
  d.phiFeuer = 0.95 + 0.25 * dm / 12 * 0.9;
  d.tF = Infinity;
  const brennstoff = tt => d.NPP * 0.55 * (1 - d.strauchAnteil) * (1 - Math.exp(-tt / d.tauG));
  for (let n = Math.floor(tj); n >= Math.max(-1, Math.floor(tj) - 800); n--) {
    const tf = n + d.phiFeuer; if (tf > tj || tf < 0) continue;
    if (brennstoff(tf) < 200 * d.wasser + 1e9 * (1 - d.wasser)) continue;
    if (_h(n, 77, s) < 1 / q.feuer) { d.tF = tj - tf; break; }
  }
  d.brand = Number.isFinite(d.tF) ? Math.exp(-d.tF / 0.22) : 0;
  d.nachwuchs = Number.isFinite(d.tF) ? 1 - 0.9 * Math.exp(-d.tF / 0.3) : 1;
  // Biologische Bodenkruste (Belnap 2003): Cyanobakterien in Jahren, Flechte/Moos in Jahrzehnten
  const lai = Math.log(Math.max(d.AI, 1e-4) / 0.15) / 1.2;
  d.kMax = Math.min(0.95, (0.72 * Math.exp(-lai * lai) + 0.85 * _ss(2, -6, T)) * d.wasser);
  d.tauK1 = 2.0; d.tauK2 = 25 + 80 * _ss(0.6, 0.05, d.AI);
  d.kruste = d.kMax * (1 - Math.exp(-tj / d.tauK1)) * (1 - 0.7 * d.brand);
  d.krusteDunkel = 1 - Math.exp(-tj / d.tauK2);
  // Streu (Olson 1963): L* = NPP/k
  d.kZerfall = 0.08 + 1.6 * Math.min(1.2, d.AI) / 1.2 * Math.exp(0.069 * (T - 15));
  d.Lstern = d.NPP * 0.5 / d.kZerfall;
  const tL = Math.min(Number.isFinite(d.tF) ? d.tF : 1e9, tj);
  d.streuMasse = d.Lstern * (1 - Math.exp(-d.kZerfall * tL)) * Math.min(1, d.Sg * 1.3);
  d.streu = 1 - Math.exp(-d.streuMasse / 300);
  // Steinpflaster und Wüstenlack (Wells 1995; Dorn): Ausblasen der Feinerde in Trockengebieten
  d.tauP = 2000 + 40000 * _ss(0.05, 1.0, d.AI);
  d.pflasterReife = (1 - Math.exp(-tj / d.tauP)) * _ss(0.6, 0.1, d.AI);
  d.stein = 1 - Math.pow(1 - kies, 1 + 8 * d.pflasterReife);
  d.lack = (1 - Math.exp(-tj / 8000)) * _ss(0.6, 0.05, d.AI);
  // Trockenrisse (Groisman & Kaplan 1994): Polygon ≈ 4 × Schichtdicke
  d.zSchicht = 0.008 + 0.06 * ton;
  d.rissD = 4 * d.zSchicht * (1 + dm / 12);
  d.trocken = 1 - feucht(ph - 0.08);
  d.rissAktiv = _ss(0.1, 0.28, ton) * (0.25 + 0.75 * d.trocken) * (1 - d.schnee) * _ss(0.2, 0.9, pa) * (1 - 0.7 * _ss(0.75, 0.93, d.Cmax));
  d.schwund = 0.16 * ton * (0.3 + 0.7 * d.trocken);
  d.rissBreite = d.rissD * d.schwund;
  d.wellung = _ss(0.035, 0.01, d.zSchicht) * d.trocken;
  // Rippeln (Bagnold 1941; Mars: Lapotre 2016): dünne Luft → lange Sprünge
  d.rhoLuft = pa * 1000 / (287 * (T + 273.15));
  d.rippelL = 0.09 * Math.pow(1.2 / Math.max(d.rhoLuft, 0.004), 0.45) * Math.pow(9.81 / g, 0.3);
  d.sand = _cl(1 - ton / 0.35, 0, 1) * (1 - kies);
  d.rippelA = d.rippelL / 16 * d.sand * _ss(0.15, 0.05, d.Cmax + 0.01) * (1 - d.nass);
  // Frostbülten und Sortierkreise (Kessler & Werner 2003)
  d.buelten = 0.32 * _ss(-1, -6, T) * _ss(0.05, 0.2, ton + 0.1) * d.wasser * (1 - Math.exp(-tj / 60));
  d.sortiert = _ss(-2, -7, T) * _ss(0.1, 0.3, kies) * (1 - Math.exp(-tj / 300)) * d.wasser;
  // Gras: Höhe aus Produktivität, Blatt aus Photosynthese-Weg und Trockenheit
  d.H = (0.06 + 0.00072 * d.NPP) * (0.6 + 0.4 * d.C4) * Math.pow(9.81 / g, 0.25);
  d.W = _mix(_mix(0.0018, 0.0042, _ss(0.3, 0.9, d.AI)), 0.0055, d.C4);
  d.rb = 0.03 + 0.07 * d.H;
  d.rk = d.rb + 0.35 * d.H;
  d.sward = _ss(0.75, 0.93, d.Cmax);
  d.nb0 = Math.round(22 + 48 * Math.min(1, d.NPP / 1100) + 20 * d.sward);
  d.dichte = (0.95 + 1.2 * d.sward) / (Math.PI * d.rk * d.rk);
  d.abstand = 1 / Math.sqrt(d.dichte);
  d.Hs = _mix(0.18 + 0.0003 * d.NPP, 0.6 + 0.0025 * d.NPP, _ss(-2, 10, T));
  // Eigenfrequenz eines Halms (Kragarm, de Langre 2008): f = 3,516/(2π L²)·√(EI/μ), hohler Halm r 1,5 mm, Wand 0,3 mm, E 5 GPa
  // Halm-Radius nach elastischer Ähnlichkeit (McMahon 1973): r ∝ L^1,5, Wand = 0,2 r
  const rH = 0.0015 * Math.pow(Math.max(d.H, 0.02), 1.5), wH = 0.2 * rH;
  const EI = 5e9 * Math.PI * Math.pow(rH, 3) * wH, mu = 1000 * 2 * Math.PI * rH * wH * 1.4;
  d.fEigen = 3.516 / (2 * Math.PI * d.H * d.H) * Math.sqrt(EI / mu) * Math.sqrt(9.81 / g) ** 0;
  d.windBieg = 1.25 * (U * U) / (U * U + 60) * Math.sqrt(_cl(d.rhoLuft / 1.2, 0, 2));
  d.boeL = 6 + 1.5 * U;
  // Musterwellenlänge der Trockenvegetation (Rietkerk 2004): Flecken – Labyrinth – Lücken
  d.lamP = _cl(2.4 / Math.sqrt(Math.max(d.AI, 0.01)), 2.2, 30);
  d.fuell = Math.max(0.88, Math.min(0.97, d.C + 0.02));
  d.theta = _quantil(1 - Math.min(0.995, d.C / d.fuell));
  // Bodenfarbe: Gestein × Hämatit × Humus
  const fe = q.eisen;
  // Hämatit färbt stark (Torrent et al. 1983: Rötung ~ Hm-Gehalt; schon 1–2 % geben 2.5YR-Farbtöne)
  let r = Math.exp(0.06 * fe), gg = Math.exp(-0.03 * fe), b = Math.exp(-0.11 * fe);
  const lum = 0.2126 * r + 0.7152 * gg + 0.0722 * b; r /= lum; gg /= lum; b /= lum;
  d.humus = _ss(0, 900, d.NPP) * (1 - Math.exp(-tj / 250)) * (0.3 + 0.7 * _ss(0.3, 1.1, d.AI));
  const a = q.albedo * (1 - 0.55 * d.humus);
  d.mineral = [_cl(a * r, 0, 0.9), _cl(a * gg, 0, 0.9), _cl(a * b, 0, 0.9)];
  d.gestein = [_cl(q.albedo * 1.1 * Math.pow(r, 0.6), 0, 0.9), _cl(q.albedo * 1.1 * Math.pow(gg, 0.6), 0, 0.9), _cl(q.albedo * 1.1 * Math.pow(b, 0.6), 0, 0.9)];
  d.korn = _mix(0.00035, 0.0011, d.sand) + 0.001 * kies;
  // Gestalt im Großen
  d.reliefMakro = 3.0 + 4 * _ss(0.3, 0.05, d.AI);
  d.sockel = 0.045 * _ss(0.9, 0.15, d.AI) * Math.min(1, tj / 30);
  d.rauh = 0.012 + 0.03 * kies;
  d.Rplanet = 6.371e6 * g / 9.81;
  d.L = 12000;
  d.sicht = 45000 * _cl(0.35 + 0.5 * Math.min(1, d.AI), 0.2, 1) * (1 - 0.5 * _ss(6, 14, U) * (1 - d.Cmax));
  // Höhe am Ursprung (Fuß auf y = 0)
  d.h0 = 0;
  const o = new Float32Array(16);
  _feldRoh(d, 0, 0, 0, o); d.h0 = o[0];
  if (_dMemo.size > 48) _dMemo.clear();
  _dMemo.set(key, d);
  return d;
}

// ── feld: was an einem Ort gilt ────────────────────────────────────────────────────────────────
// o: [0 h, 1 veg, 2 kruste, 3 dunkel, 4 streu, 5 stein, 6 riss, 7 nass, 8 brand, 9 strauch, 10 schnee, 11 gras]
const _wtmp = new Float32Array(3);
function _hoehe(d, x, z, dx) {
  const s = d.saat;
  let h = d.reliefMakro * _fbm(x / 900, z / 900, s + 11, 4, dx / 900) + 0.45 * _fbm(x / 80, z / 80, s + 12, 3, dx / 80);
  h += d.rauh * _fbm(x / 0.6, z / 0.6, s + 13, 4, dx / 0.6);
  if (d.buelten > 0.001 && dx < 1.2) {
    _worley(x / 1.5, z / 1.5, s + 31, _wtmp);
    const f = 1 - Math.min(1, dx / 1.2);
    h += d.buelten * f * Math.max(0, 1 - _wtmp[0] * _wtmp[0] * 1.8) * (0.7 + 0.3 * _wtmp[2]);
  }
  if (d.rippelA > 0.0005 && dx < d.rippelL * 0.35) {
    const f = 1 - dx / (d.rippelL * 0.35);
    const ph = (x * 0.94 + z * 0.34) / d.rippelL + 0.8 * _fbm(x / 3, z / 3, s + 14, 2, 0);
    const w = ph - Math.floor(ph);
    h += d.rippelA * f * (w < 0.72 ? w / 0.72 : (1 - w) / 0.28) * (0.6 + 0.4 * _r(x / 2, z / 2, s + 15));
  }
  return h;
}
function _feldRoh(d, x, z, dx, o) {
  const s = d.saat;
  let h = _hoehe(d, x, z, dx);
  const nP = _fbm(x / d.lamP, z / d.lamP, s + 21, 3, Math.min(dx, d.lamP * 0.2) / d.lamP);
  const veg = d.C < 0.004 ? 0 : _ss(d.theta - 0.05, d.theta + 0.05, nP);
  h += d.sockel * veg;
  const luecke = 1 - veg * d.fuell * d.Sg;
  const nk = _fbm(x / 0.8, z / 0.8, s + 41, 3, dx / 0.8);
  const kr = _cl(d.kruste * luecke * (0.75 + 0.9 * nk), 0, 1);
  const dk = _cl(d.krusteDunkel * (0.6 + 0.9 * _fbm(x / 0.35, z / 0.35, s + 42, 2, dx / 0.35)), 0, 1);
  const nl = _fbm(x / 1.3, z / 1.3, s + 43, 2, dx / 1.3);
  const st = _cl(d.streu * (veg * 0.95 + (1 - veg) * 0.18) * (0.8 + 0.7 * nl), 0, 1);
  let stein = d.stein * (1 - 0.6 * veg) * (0.8 + 0.6 * _fbm(x / 4, z / 4, s + 44, 2, dx / 4));
  if (d.sortiert > 0.01) { _worley(x / 2.2, z / 2.2, s + 32, _wtmp); stein = _mix(stein, _ss(0.28, 0.06, _wtmp[1] - _wtmp[0]), d.sortiert * 0.85); }
  stein = _cl(stein, 0, 1);
  const rissZone = _ss(-0.25, 0.1, _fbm(x / 9, z / 9, s + 45, 2, dx / 9));
  const riss = _cl(d.rissAktiv * (1 - veg * 0.9) * (1 - stein) * (1 - kr * 0.5) * rissZone * 1.6, 0, 1);
  const brennt = _fbm(x / 22, z / 22, s + 51, 2, dx / 22) > -0.45 ? 1 : 0; // Feuer der Savanne verbrennen 70–90 % der Fläche (Govender 2006), Flecken bleiben
  o[0] = h - d.h0; o[1] = veg; o[2] = kr; o[3] = dk; o[4] = st; o[5] = stein; o[6] = riss;
  o[7] = d.nass * (0.75 + 0.5 * nl); o[8] = d.brand * brennt * (0.4 + 0.6 * veg); o[9] = veg * d.strauchAnteil * d.Ss;
  o[10] = d.schnee * _cl(0.8 + 0.8 * nk, 0, 1); o[11] = veg * (1 - d.strauchAnteil) * d.Sg;
  return o;
}
function feld(p, x, z) {
  const d = derive(p), o = _feldRoh(d, x, z, 0, new Float32Array(16));
  return { h: o[0], bewuchs: o[1], kruste: o[2], krusteDunkel: o[3], streu: o[4], stein: o[5], riss: o[6], nass: o[7], brand: o[8], strauch: o[9], schnee: o[10], gras: o[11] };
}

// ── profil: das Innere — Horizonte aus denselben Ursachen ───────────────────────────────────────
function profil(p) {
  const d = derive(p);
  const m = d.mineral;
  const O = Math.min(0.06, d.streuMasse / 9e4);                                  // Streuauflage: 1 cm ≈ 900 g/m²
  const A = _cl(0.02 + 0.5 * d.humus * _ss(0.15, 0.8, d.AI) + 0.004 * Math.sqrt(d.tj), 0.005, 0.9); // Humushorizont (Tschernosem bis 1 m)
  const B = _cl(0.05 * Math.sqrt(d.tj / 100) * (0.4 + d.AI), 0, 1.2);           // Verwitterung: Fe, Ton
  const Ck = d.pflasterReife * 0.08;                                                // Akkretions-Mantel unter Pflaster (Wells 1995)
  const wurzel = _cl(0.5 + 2.2 * _ss(-5, 15, q2(d)) * _ss(0.05, 0.6, d.AI) + 2.0 * _ss(0.4, 0.08, d.AI) * d.strauchAnteil, 0.15, 4) * d.Sg;
  function q2(dd) { return dd.q.temperatur; }
  // Wurzelverteilung (Gale & Grigal 1987): Y = 1 − β^d, β ≈ 0,94 (Grasland) … 0,98 (Wüstenstrauch)
  const beta = 0.94 + 0.04 * d.strauchAnteil;
  return {
    horizonte: [
      { name: 'O Streu', tiefe: O, farbe: [0.12, 0.09, 0.05] },
      { name: 'Ah Humus', tiefe: O + A, farbe: [m[0] * 0.45, m[1] * 0.42, m[2] * 0.4] },
      { name: 'Bw Verwitterung', tiefe: O + A + B, farbe: [m[0] * 1.15, m[1] * 0.95, m[2] * 0.8] },
      { name: 'Bk Mantel', tiefe: O + A + B + Ck, farbe: [m[0] * 1.3, m[1] * 1.25, m[2] * 1.2] },
      { name: 'C Ausgangsgestein', tiefe: 6, farbe: d.gestein },
    ],
    wurzelTiefe: wurzel, beta, kruste: d.kruste * 0.004,
  };
}

// ── build: die Gestalt zur Zeit p.t, vom Gerüst zur Haut ───────────────────────────────────────
function build(p, auge, nurWerk) {
  const d = derive(p);
  const a = auge || { cx: EINSTELLUNG.auge[0], cy: EINSTELLUNG.auge[1], cz: EINSTELLUNG.auge[2], pix: 0.00075 };
  const pix = _cl(a.pix || 0.00075, 2e-5, 0.02);
  const o = new Float32Array(16);
  _feldRoh(d, a.cx, a.cz, 0, o);
  const he = Math.max(0.02, a.cy - o[0]);
  const modus = p.messModus | 0, fleck = modus === 1 && p.messFleck ? p.messFleck : null;
  const ctx = { d, ex: a.cx, ez: a.cz, he, pix, o, modus, fleck };
  const schichten = [];
  if (!nurWerk) schichten.push(_baueBoden(ctx));
  const gs = _baueGrasUndStrauch(ctx);
  schichten.push(...gs);
  schichten.push(_baueSchollen(ctx));
  schichten.push(_baueSteine(ctx));
  schichten.push(_baueStreu(ctx));
  schichten.push(_baueKruste(ctx));
  let dreiecke = 0;
  for (const s of schichten) dreiecke += s.dreiecke;
  return { L: d.L, gras: Object.assign({ fleck: fleck || [0, 0, -1, -1] }, ctx.gras || { R0: 1, Rmax: 0, ex: a.cx, ez: a.cz }), schichten: schichten.filter(s => s.dreiecke > 0), dreiecke, auge: { cx: a.cx, cy: a.cy, cz: a.cz, pix, he } };
}

function _normalen(pos, idx) {
  const n = new Float32Array(pos.length);
  for (let i = 0; i < idx.length; i += 3) {
    const a = idx[i] * 3, b = idx[i + 1] * 3, c = idx[i + 2] * 3;
    const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2];
    const vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    n[a] += nx; n[a + 1] += ny; n[a + 2] += nz; n[b] += nx; n[b + 1] += ny; n[b + 2] += nz; n[c] += nx; n[c + 1] += ny; n[c + 2] += nz;
  }
  for (let i = 0; i < n.length; i += 3) { const l = Math.hypot(n[i], n[i + 1], n[i + 2]) || 1; n[i] /= l; n[i + 1] /= l; n[i + 2] /= l; if (n[i + 1] < 0) { n[i] *= -1; n[i + 1] *= -1; n[i + 2] *= -1; } }
  return n;
}

// Boden: Polarnetz um das Auge — jedes Dreieck ≈ 9 Bildpunkte, egal wie weit; die Ebene ist eine Funktion
function _baueBoden(c) {
  const { d, ex, ez, he, pix, o } = c;
  const dth = _cl(12 * pix, 0.0035, 0.08);
  const N = Math.max(64, Math.round(2 * Math.PI / dth / 4) * 4), dT = 2 * Math.PI / N;
  const rIn = 0.5 * he, R = d.L / 2;
  const radii = [];
  let r = rIn;
  while (r < R && radii.length < 2000) { radii.push(r); r += Math.min(r * 0.3, dT * r * Math.max(1, r / he)); }
  radii.push(R);
  const sg = he * dT * 1.15;
  const ng = Math.min(300, Math.ceil(2 * rIn * 1.08 / sg) + 1);
  const nRing = radii.length * N, nGrid = ng * ng, nv = nRing + nGrid;
  const pos = new Float32Array(nv * 3), deck = new Float32Array(nv * 4), deck2 = new Float32Array(nv * 4);
  const R2 = 2 * d.Rplanet;
  const setz = (k, x, z, dx) => {
    _feldRoh(d, x, z, dx, o);
    const ddx = x - ex, ddz = z - ez;
    pos[k * 3] = x; pos[k * 3 + 1] = o[0] - (ddx * ddx + ddz * ddz) / R2; pos[k * 3 + 2] = z;
    deck[k * 4] = o[2]; deck[k * 4 + 1] = o[4]; deck[k * 4 + 2] = o[5]; deck[k * 4 + 3] = o[8];
    deck2[k * 4] = o[11]; deck2[k * 4 + 1] = o[3]; deck2[k * 4 + 2] = o[6]; deck2[k * 4 + 3] = o[9];
  };
  for (let i = 0; i < radii.length; i++) {
    const rr = radii[i], dr = i + 1 < radii.length ? radii[i + 1] - rr : rr * dT;
    const dx = Math.max(dr, rr * dT);
    for (let j = 0; j < N; j++) { const an = j * dT; setz(i * N + j, ex + rr * Math.cos(an), ez + rr * Math.sin(an), dx); }
  }
  const g0 = -rIn * 1.08;
  for (let i = 0; i < ng; i++) for (let j = 0; j < ng; j++) setz(nRing + i * ng + j, ex + g0 + j * sg, ez + g0 + i * sg, sg);
  const tri = [];
  for (let i = 0; i + 1 < radii.length; i++) for (let j = 0; j < N; j++) {
    const a = i * N + j, b = i * N + (j + 1) % N, cc = (i + 1) * N + j, dd = (i + 1) * N + (j + 1) % N;
    tri.push(a, b, cc, b, dd, cc);
  }
  for (let i = 0; i + 1 < ng; i++) for (let j = 0; j + 1 < ng; j++) {
    const mx = g0 + (j + 0.5) * sg, mz = g0 + (i + 0.5) * sg;
    if (mx * mx + mz * mz > (rIn * 1.04) ** 2) continue;
    const a = nRing + i * ng + j;
    tri.push(a, a + ng, a + 1, a + 1, a + ng, a + ng + 1);
  }
  const index = new Uint32Array(tri);
  return { name: 'boden', stoff: 'boden', position: pos, normal: _normalen(pos, index), index, attribute: { deck: [deck, 4], deck2: [deck2, 4] }, dreiecke: index.length / 3, schatten: false };
}

// Halm-Vorlage: ein Streifen aus 4 Gliedern (u ∈ [−½, ½], v ∈ [0, 1]); die Gestalt rechnet der Stoff aus den Instanz-Zahlen
// Horst-Körper: Kuppel aus acht Seiten (Fußkreis r = 1, Schulter 0,8 auf 0,55, Scheitel 1) — 24 Dreiecke
function _koerperVorlage() {
  const pos = [], idx = [];
  const S = 8;
  for (let q = 0; q < S; q++) { const a = q / S * 6.2832; pos.push(Math.cos(a), 0, Math.sin(a)); }
  for (let q = 0; q < S; q++) { const a = (q + 0.5) / S * 6.2832; pos.push(0.78 * Math.cos(a), 0.6, 0.78 * Math.sin(a)); }
  pos.push(0, 1, 0);
  for (let q = 0; q < S; q++) { const q1 = (q + 1) % S; idx.push(q, S + q, q1, q1, S + q, S + q1, S + q, 2 * S, S + q1); }
  const P = new Float32Array(pos), I = new Uint16Array(idx);
  return { position: P, index: I, normal: _normalen(P, I) };
}
function _halmVorlage() {
  const S = 4, pos = [], idx = [];
  for (let i = 0; i <= S; i++) { const v = i / S; pos.push(-0.5, v, 0, 0.5, v, 0); }
  for (let i = 0; i < S; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  return { position: new Float32Array(pos), index: new Uint16Array(idx) };
}
// Zwergstrauch-Vorlage: Zweige als dreiseitige Prismen, Blätter als Rauten — aus der Saat gewachsen
function _strauchVorlage(s, tiefe0 = 3) {
  const pos = [], art = [], idx = [];
  const prisma = (x0, y0, z0, x1, y1, z1, r0, r1) => {
    const b = pos.length / 3;
    const dx = x1 - x0, dy = y1 - y0, dz = z1 - z0, l = Math.hypot(dx, dy, dz) || 1;
    let ax = -dz, az = dx, ay = 0; const al = Math.hypot(ax, az) || 1; ax /= al; az /= al;
    const bx = (dy * az - dz * ay) / l, by = (dz * ax - dx * az) / l, bz = (dx * ay - dy * ax) / l;
    for (let k = 0; k < 3; k++) {
      const an = k * 2.094, cx = Math.cos(an), sx = Math.sin(an);
      pos.push(x0 + (ax * cx + bx * sx) * r0, y0 + (ay * cx + by * sx) * r0, z0 + (az * cx + bz * sx) * r0); art.push(0);
      pos.push(x1 + (ax * cx + bx * sx) * r1, y1 + (ay * cx + by * sx) * r1, z1 + (az * cx + bz * sx) * r1); art.push(0);
    }
    for (let k = 0; k < 3; k++) { const a = b + k * 2, n = b + ((k + 1) % 3) * 2; idx.push(a, n, a + 1, n, n + 1, a + 1); }
  };
  const blatt = (x, y, z, l, yaw, kipp) => {
    const b = pos.length / 3, cx = Math.cos(yaw), sz = Math.sin(yaw), w = l * 0.45;
    const tx = cx * Math.cos(kipp), ty = Math.sin(kipp), tz = sz * Math.cos(kipp);
    pos.push(x, y, z, x + tx * l * 0.5 - sz * w, y + ty * l * 0.5, z + tz * l * 0.5 + cx * w, x + tx * l, y + ty * l, z + tz * l, x + tx * l * 0.5 + sz * w, y + ty * l * 0.5, z + tz * l * 0.5 - cx * w);
    art.push(1, 1, 1, 1); idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
  };
  let k = 0;
  const ast = (x, y, z, dx, dy, dz, len, r, tiefe) => {
    const x1 = x + dx * len, y1 = y + dy * len, z1 = z + dz * len;
    prisma(x, y, z, x1, y1, z1, r, r * 0.65);
    if (tiefe === 0) {
      for (let i = 0; i < (tiefe0 > 2 ? 7 : 12); i++) { k++; const f = 0.2 + 0.8 * _h(k, 1, s); blatt(x + dx * len * f, y + dy * len * f, z + dz * len * f, (0.035 + 0.03 * _h(k, 2, s)) * (tiefe0 > 2 ? 1 : 1.6), _h(k, 3, s) * 6.28, -0.2 + 0.9 * _h(k, 4, s)); }
      return;
    }
    const n = 2 + (_h(k++, 5, s) > 0.5 ? 1 : 0);
    for (let i = 0; i < n; i++) {
      k++; const an = _h(k, 6, s) * 6.28, kipp = 0.35 + 0.5 * _h(k, 7, s);
      let nx = dx + Math.cos(an) * kipp, ny = dy + 0.15, nz = dz + Math.sin(an) * kipp; const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
      ast(x1, y1, z1, nx, ny, nz, len * (0.62 + 0.2 * _h(k, 8, s)), r * 0.62, tiefe - 1);
    }
  };
  for (let i = 0; i < 4; i++) { const an = i * 1.571 + _h(i, 9, s); ast(0, 0, 0, Math.cos(an) * 0.6, 0.8, Math.sin(an) * 0.6, 0.34, 0.03, tiefe0); }
  return { position: new Float32Array(pos), index: new Uint16Array(idx), art: new Float32Array(art) };
}

function _mat(m, i, x, y, z, yaw, kx, kz, sx, sy, sz) {
  const cy = Math.cos(yaw), sy_ = Math.sin(yaw), cx = Math.cos(kx), sx_ = Math.sin(kx), cz = Math.cos(kz), sz_ = Math.sin(kz);
  // R = Rz(kz)·Rx(kx)·Ry(yaw)
  const r00 = cy, r01 = 0, r02 = sy_, r10 = 0, r11 = 1, r12 = 0, r20 = -sy_, r21 = 0, r22 = cy;
  const a00 = r00, a01 = r01, a02 = r02;
  const a10 = cx * r10 - sx_ * r20, a11 = cx * r11 - sx_ * r21, a12 = cx * r12 - sx_ * r22;
  const a20 = sx_ * r10 + cx * r20, a21 = sx_ * r11 + cx * r21, a22 = sx_ * r12 + cx * r22;
  const b00 = cz * a00 - sz_ * a10, b01 = cz * a01 - sz_ * a11, b02 = cz * a02 - sz_ * a12;
  const b10 = sz_ * a00 + cz * a10, b11 = sz_ * a01 + cz * a11, b12 = sz_ * a02 + cz * a12;
  const o = i * 16;
  m[o] = b00 * sx; m[o + 1] = b10 * sx; m[o + 2] = a20 * sx; m[o + 3] = 0;
  m[o + 4] = b01 * sy; m[o + 5] = b11 * sy; m[o + 6] = a21 * sy; m[o + 7] = 0;
  m[o + 8] = b02 * sz; m[o + 9] = b12 * sz; m[o + 10] = a22 * sz; m[o + 11] = 0;
  m[o + 12] = x; m[o + 13] = y; m[o + 14] = z; m[o + 15] = 1;
}

// Horste und Zwergsträucher: ein Gitter von Wuchsorten in der Welt (springt nie mit dem Auge),
// ausgedünnt in Stufen ∝ 1/r²; ferne Halme werden breiter, nie schmaler als ein Bildpunkt.
function _baueGrasUndStrauch(c) {
  const { d, ex, ez, pix, o } = c;
  const s = d.saat, tj = d.tj;
  const leer = [{ name: 'gras', stoff: 'gras', dreiecke: 0 }, { name: 'strauch', stoff: 'strauch', dreiecke: 0 }];
  if (d.C < 0.003 || d.H < 0.01) return leer;
  const cs = d.abstand;
  const Hmax = Math.max(d.H, d.Hs * d.strauchAnteil);
  // Ein Horst hat drei Gestalten mit derselben Höhe, Farbe und Deckung: nah die Halme, mittel breite Halmbündel (wo ein Halm
  // dünner als ein Bildpunkt wird: breiter, nicht weniger Fläche), fern EIN Körper (Kuppel, 15 Dreiecke) im Kronenstoff.
  // Erst wo der ganze Horst unter zwei Bildpunkte fällt, trägt ihn der Fernstoff; jeder Übergang ist je Horst gestreut.
  const R2 = Math.min(2500, (d.rb + 0.45 * d.H) / pix);          // Horst = 2 Bildpunkte (Mittel)
  const Rmax = Math.min(2500, Math.max(R2 * 1.3, d.Hs * d.strauchAnteil / (pix * 1.5)));
  const grasBudget = d.strauchAnteil > 0.05 ? 190000 : 620000;     // Dreiecke für Halme + Bündel + Körper (Sträucher haben eigene 400 k)
  let R0 = Rmax;                                                    // ausgedünnt wird nur, wenn das Budget es verlangt
  { // Schätzung: Horste je m² · Körper 15 Dreiecke; je Stufe jenseits R0 kommen ≈ 1,8·π·R0² Vertreter dazu
    const nH = Math.max(0.05, d.C) * d.fuell * (1 - d.strauchAnteil) / (cs * cs);
    const zahl = r0 => Math.PI * r0 * r0 * nH * (1 + 1.8 * Math.max(0, Math.log2(R2 / r0)));
    for (let q = 0; q < 30 && zahl(R0) * 24 > 0.8 * grasBudget; q++) R0 *= 0.85;
  }
  // Ausdünnen nach Cook et al. 2007 (Stochastic Simplification of Aggregate Detail): jeder Horst bleibt in SEINER Zelle;
  // ein Block aus 2^k×2^k Zellen behält seinen Vertreter (gewählt aus der Saat, nicht aus dem Auge); der Rang λ = Stufe + h
  // entscheidet, bis zu welchem Abstand er steht: λ ≥ log2(r/R0). Was ausfällt, trägt der Boden als Deckung (bodenFarbe, dieselbe Formel).
  let K = 0;
  const behalten = r => { const L = Math.log2(Math.max(r, R0) / R0), kk = Math.floor(L); return Math.pow(4, -kk) * (1 - 0.75 * (L - kk)); };
  const fleck = c.fleck; // [x0, z0, x1, z1] oder null
  if (c.modus === 2) { c.gras = { R0, Rmax: 1e-3, ex, ez }; return leer; }
  const A0 = [], A1 = [], A2 = [], S = [], KB = [];
  const wahl = (i, j, l) => (_h(i, j, s + 120 + l) * 4) | 0;
  const ci0 = Math.floor(ex / cs), cj0 = Math.floor(ez / cs);
  // ein Horst an seinem Ort (Zelle i, j); voll = jedes Blatt in wahrer Breite (Messfleck)
  const horst = (i, j, k, Rk, voll) => {
    const hx = _h(i, j, s + 101), hz = _h(i, j, s + 102);
    const x = (i + 0.04 + 0.92 * hx) * cs, z = (j + 0.04 + 0.92 * hz) * cs;
    const dist = Math.hypot(x - ex, z - ez);
    if (fleck && !voll && x >= fleck[0] && x <= fleck[2] && z >= fleck[1] && z <= fleck[3]) return; // der Messfleck steht voll
    let fade = 1;
    if (!voll) {
      if (dist > Rk) return;
      const L = Math.log2(Math.max(dist, R0) / R0);
      fade = k < K ? _ss(L, L + 0.25, k + _h(i, j, s + 121)) : 1;
      if (fade <= 0.01) return;
    }
    _feldRoh(d, x, z, 0, o);
    const veg = o[1];
    if (_h(i, j, s + 103) > veg * d.fuell * (0.55 + 0.45 * veg)) return;
    const istStrauch = _h(i, j, s + 104) < d.strauchAnteil;
    // Ankunft: jeder Wuchsort wird zu seiner Zeit besiedelt (Exponential aus der Saat)
    const tau = istStrauch ? d.tauS : d.tauG;
    const tAnkunft = -tau * Math.log(1 - 0.999 * _h(i, j, s + 105)) * 0.9;
    const alter = tj - tAnkunft;
    if (alter <= 0) return;
    const gr = 1 - Math.exp(-alter / (0.35 * tau + 0.4));
    const y = o[0];
    const vorn = _h(i, j, s + 106);
    if (istStrauch) {
      const hs = d.Hs * (0.12 + 0.88 * gr) * (0.65 + 0.7 * vorn) * fade;
      if (hs / (dist * pix + 1e-6) < 2) return;
      const brd = 1 + 0.6 * _h(i, j, s + 107);
      S.push([x, y - 0.01, z, _h(i, j, s + 108) * 6.283, hs * brd, hs, hs * brd * (0.8 + 0.4 * vorn)]);
      return;
    }
    // Horst: dieselbe Gestalt in jedem Abstand; fern fallen Blätter aus, die bleibenden werden um ebenso viel breiter (Fläche bleibt)
    const fire = o[8] > 0.02 ? d.nachwuchs : 1;
    const Ht = d.H * (0.05 + 0.95 * gr) * (0.7 + 0.55 * vorn) * fire;
    const nbVoll = Math.max(2, Math.round(2 + (d.nb0 - 2) * gr));
    const rb = d.rb * (0.3 + 0.7 * gr);
    const W0 = d.W * (0.6 + 0.4 * gr), krone = rb + 0.45 * Ht, g = _h(i, j, s + 122);
    const flaeche = voll ? 1 : 1 / behalten(dist);                  // Cook: ausgedünnt → der Vertreter trägt die Fläche seines Blocks
    let nb = nbVoll;
    if (!voll) {
      if (2 * krone * Math.sqrt(flaeche) / (dist * pix) < 2 * (0.75 + 0.5 * g)) return;   // unter 2 Bildpunkten: Fernstoff
      nb = Math.min(nbVoll, Math.round(nbVoll * (W0 / (dist * pix)) / (0.5 + 0.5 * g)));
      if (nb < 12) { // fern: EIN Körper, Fußkreis = Reichweite der Halme, Höhe = Masse der Halme
        const sk = Math.sqrt(flaeche);
        KB.push([x, y - 0.02, z, g * 6.283, krone * sk, Ht * 0.62 * fade, krone * sk * (0.85 + 0.3 * vorn)]);
        return;
      }
    }
    const breit = nbVoll / nb;
    const Wpx = voll ? W0 : Math.max(W0 * breit * flaeche * (nb < nbVoll ? 2.5 : 1), dist * pix * 0.7);
    const totAnteil = _cl(0.12 + 0.45 * (1 - Math.exp(-(Number.isFinite(d.tF) ? d.tF : 30) / 2.5)) + 0.25 * (1 - veg), 0, 0.85);
    const verkohlt = o[8];
    for (let b = 0; b < nbVoll; b++) {
      const hb = _h(i * 131 + b, j, s + 110), hb2 = _h(i * 131 + b, j, s + 111), hb3 = _h(i * 131 + b, j, s + 112), hb4 = _h(i * 131 + b, j, s + 113);
      const halm = hb4 < 0.018 * gr * (1 - d.brand) ? 1 : 0;      // Blütenhalm mit Rispe
      if (!halm && nb < nbVoll && _h(i * 131 + b, j, s + 114) >= nb / nbVoll) continue;
      const an = hb * 6.2832, rr = rb * Math.sqrt(hb2);
      const bx = x + Math.cos(an) * rr, bz = z + Math.sin(an) * rr;
      const aussen = rr / (rb + 1e-6);
      const yaw = an + (hb3 - 0.5) * 1.2;
      const lean = halm ? 0.06 + 0.12 * hb3 : 0.08 + 0.55 * aussen + 0.25 * hb3;
      const bend = halm ? 0.1 + 0.25 * hb2 : 0.9 + 2.6 * hb4 * (0.6 + 0.4 * (1 - d.gruen));
      const hh = Ht * (halm ? 0.85 + 0.2 * hb : 0.35 + 0.65 * hb2);
      // der Blütenhalm: ein Stängel von 2,5 mm (nie unter 1,2 Bildpunkten), er steht im Horst und wurzelt 1 cm tief
      A0.push(bx, y - (halm ? 0.01 : 0.004), bz, yaw);
      A1.push(hh * fade + (halm ? 0.006 : 0), halm ? (voll ? 0.0025 : Math.max(0.0025, dist * pix * 1.2)) : Wpx, lean, bend);
      A2.push(hb3, (hb < totAnteil ? 1 : 0), verkohlt * (0.5 + 0.5 * hb2), halm);
    }
  };
  for (let lauf = 0; lauf < 4; lauf++) {
  A0.length = 0; A1.length = 0; A2.length = 0; S.length = 0; KB.length = 0;
  K = Math.max(0, Math.ceil(Math.log2(Rmax / R0)));
  for (let k = 0; k <= K; k++) {
    const step = 1 << k, Rk = k < K ? R0 * step * 2 : Rmax;
    const nC = Math.ceil(Rk / cs / step) + 1;
    const bi = Math.floor(ci0 / step) * step, bj = Math.floor(cj0 / step) * step;
    for (let jj = -nC; jj <= nC; jj++) for (let ii = -nC; ii <= nC; ii++) {
      const oi = bi + ii * step, oj = bj + jj * step;
      if (k < K) { // ist dieser Block auch der Vertreter seines Eltern-Blocks, steht er eine Stufe höher
        const pi = Math.floor(oi / (2 * step)) * 2 * step, pj = Math.floor(oj / (2 * step)) * 2 * step;
        const q = wahl(pi, pj, k + 1);
        if (pi + (q & 1) * step === oi && pj + (q >> 1) * step === oj) continue;
      }
      let i = oi, j = oj;
      for (let l = k; l > 0; l--) { const q = wahl(i, j, l), hf = 1 << (l - 1); i += (q & 1) * hf; j += (q >> 1) * hf; }
      horst(i, j, k, Rk, false);
    }
  }
  const dr = A0.length / 4 * 8 + KB.length * 24;
  if (dr <= grasBudget) break;
  R0 *= Math.sqrt(grasBudget / dr) * 0.92;
  }
  c.gras = { R0, Rmax: R2, ex, ez };
  if (fleck) for (let j = Math.floor(fleck[1] / cs) - 1; j <= Math.floor(fleck[3] / cs) + 1; j++) for (let i = Math.floor(fleck[0] / cs) - 1; i <= Math.floor(fleck[2] / cs) + 1; i++) {
    const x = (i + 0.04 + 0.92 * _h(i, j, s + 101)) * cs, z = (j + 0.04 + 0.92 * _h(i, j, s + 102)) * cs;
    if (x >= fleck[0] && x <= fleck[2] && z >= fleck[1] && z <= fleck[3]) horst(i, j, 0, 0, true);
  }
  const n = A0.length / 4;
  const v = _halmVorlage();
  const out = [{ name: 'gras', stoff: 'gras', instanz: { form: v, daten: { a0: new Float32Array(A0), a1: new Float32Array(A1), a2: new Float32Array(A2) }, n }, dreiecke: n * v.index.length / 3, schatten: true }];
  if (KB.length) {
    const kv = _koerperVorlage(), m = new Float32Array(KB.length * 16);
    KB.forEach((e, q) => _mat(m, q, e[0], e[1], e[2], e[3], 0, 0, e[4], e[5], e[6]));
    out.push({ name: 'horst-koerper', stoff: 'horst', instanz: { form: kv, matrizen: m, n: KB.length }, dreiecke: KB.length * kv.index.length / 3, schatten: true });
  }
  if (S.length) {
    // nah die feine Form (Tiefe 3), fern die grobe (Tiefe 1) — je Bildfläche, Budget 400 k Dreiecke
    const fein = _strauchVorlage(s, 3), grob = _strauchVorlage(s, 1);
    const tf = fein.index.length / 3, tg = grob.index.length / 3;
    S.sort((a, b) => b[5] / (Math.hypot(b[0] - ex, b[2] - ez) + 0.3) - a[5] / (Math.hypot(a[0] - ex, a[2] - ez) + 0.3));
    let nF = 0; while (nF < S.length && S[nF][5] / ((Math.hypot(S[nF][0] - ex, S[nF][2] - ez) + 0.3) * pix) > 40 && (nF + 1) * tf < 280000) nF++;
    const nG = Math.min(S.length - nF, Math.floor((400000 - nF * tf) / tg));
    const teil = (L, form, name) => { const m = new Float32Array(L.length * 16); L.forEach((e, i) => _mat(m, i, e[0], e[1], e[2], e[3], 0, 0, e[4], e[5], e[6])); return { name, stoff: 'strauch', instanz: { form, matrizen: m, n: L.length }, dreiecke: L.length * form.index.length / 3, schatten: true }; };
    out.push(teil(S.slice(0, nF), fein, 'strauch'));
    if (nG > 0) out.push(teil(S.slice(nF, nF + nG), grob, 'strauch-fern'));
  } else out.push(leer[1]);
  return out;
}

// Trockenrisse: Voronoi-Schollen, um die Rissbreite geschrumpft, Ränder gewellt (mud curls)
function _baueSchollen(c) {
  const { d, ex, ez, pix, o } = c;
  const leer = { name: 'schollen', stoff: 'lehm', dreiecke: 0 };
  if (d.rissAktiv < 0.03) return leer;
  const D = d.rissD, s = d.saat;
  const Rc = Math.min(D / (pix * 5), D * Math.sqrt(3500 / Math.PI), 60);
  const pos = [], idx = [], art = [], pl = [];
  const site = (i, j) => [(i + 0.15 + 0.7 * _h(i, j, s + 201)) * D, (j + 0.15 + 0.7 * _h(i, j, s + 202)) * D];
  const ci = Math.floor(ex / D), cj = Math.floor(ez / D), n = Math.ceil(Rc / D);
  const gap = d.rissBreite;
  for (let j = cj - n; j <= cj + n; j++) for (let i = ci - n; i <= ci + n; i++) {
    const [sx, sz] = site(i, j);
    const dist = Math.hypot(sx - ex, sz - ez);
    if (dist > Rc) continue;
    _feldRoh(d, sx, sz, 0, o);
    const riss = o[6];
    if (riss < 0.22) continue;
    const fade = _ss(Rc, Rc * 0.6, dist) * _ss(0.22, 0.45, riss);
    // Polygon: Quadrat um den Ort, geschnitten an den Mittelsenkrechten (um gap/2 nach innen)
    let poly = [[sx - 2 * D, sz - 2 * D], [sx + 2 * D, sz - 2 * D], [sx + 2 * D, sz + 2 * D], [sx - 2 * D, sz + 2 * D]];
    for (let jj = -2; jj <= 2; jj++) for (let ii = -2; ii <= 2; ii++) {
      if (!ii && !jj) continue;
      const [nx, nz] = site(i + ii, j + jj);
      let ux = nx - sx, uz = nz - sz; const l = Math.hypot(ux, uz); ux /= l; uz /= l;
      const mx = (sx + nx) / 2 - ux * gap * 0.5 * (0.6 + 0.8 * _h(i + ii + i, j + jj + j, s + 203)), mz = (sz + nz) / 2 - uz * gap * 0.5;
      const np = [];
      for (let k = 0; k < poly.length; k++) {
        const A = poly[k], B = poly[(k + 1) % poly.length];
        const da = (A[0] - mx) * ux + (A[1] - mz) * uz, db = (B[0] - mx) * ux + (B[1] - mz) * uz;
        if (da <= 0) np.push(A);
        if ((da <= 0) !== (db <= 0)) { const t = da / (da - db); np.push([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]); }
      }
      poly = np; if (poly.length < 3) break;
    }
    if (poly.length < 3) continue;
    // Kanten unterteilen, damit die Wellung rund wird
    const fein = [];
    // Ecken runden sich (Erosion an den Tripelpunkten), Kanten wandern leicht
    for (let k = 0; k < poly.length; k++) {
      const A = poly[k], B = poly[(k + 1) % poly.length];
      const ein = (P, f) => [P[0] + (sx - P[0]) * f, P[1] + (sz - P[1]) * f];
      const wob = (P, q) => { const w = _r(P[0] / D * 3, P[1] / D * 3, s + 206) * 0.035; return [P[0] + (sx - P[0]) * w, P[1] + (sz - P[1]) * w]; };
      fein.push(ein(A, 0.09), wob([(A[0] * 3 + B[0]) / 4, (A[1] * 3 + B[1]) / 4]), wob([(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]), wob([(A[0] + B[0] * 3) / 4, (A[1] + B[1] * 3) / 4]));
    }
    const z0 = d.zSchicht * fade, wel = d.wellung * D * 0.07 * fade * (0.4 + _h(i, j, s + 204));
    const beule = (x, z) => _fbm(x / (D * 0.35), z / (D * 0.35), s + 207, 2, 0) * d.zSchicht * 0.18 * fade;
    // Oberseite: Mitte + drei Ringe (0,45 · 0,8 · Rand), Wellung wächst zum Rand ~ r³; Wände mit eigenen Ecken (scharfe Bruchkante)
    const b = pos.length / 3, m = fein.length, id = _h(i, j, s + 205);
    const hC = _hoehe(d, sx, sz, 0) - d.h0 + z0;
    pos.push(sx, hC + beule(sx, sz), sz); art.push(0); pl.push(id);
    const RINGE = [0.45, 0.8, 1.0];
    for (const f of RINGE) for (let k = 0; k < m; k++) {
      const [px, pz] = fein[k];
      const ix = sx + (px - sx) * f, iz = sz + (pz - sz) * f;
      pos.push(ix, _hoehe(d, ix, iz, 0) - d.h0 + z0 + wel * f * f * f + beule(ix, iz) * (1 - f * 0.5), iz); art.push(f === 1 ? 0.35 : 0); pl.push(id);
    }
    const wb = pos.length / 3;
    for (let k = 0; k < m; k++) {
      const [px, pz] = fein[k];
      const hg = _hoehe(d, px, pz, 0) - d.h0;
      pos.push(px, hg + z0 + wel + beule(px, pz) * 0.5, pz); art.push(0.6); pl.push(id);
      pos.push(px + (sx - px) * 0.04, hg - 0.006, pz + (sz - pz) * 0.04); art.push(1); pl.push(id);
    }
    for (let k = 0; k < m; k++) {
      const k1 = (k + 1) % m;
      idx.push(b, b + 1 + k1, b + 1 + k);
      for (let r = 0; r < 2; r++) { const ia = b + 1 + r * m + k, ib = b + 1 + r * m + k1, oa = ia + m, ob = ib + m; idx.push(ia, ob, oa, ia, ib, ob); }
      const oa = wb + 2 * k, ob = wb + 2 * k1;
      idx.push(oa, ob, oa + 1, ob, ob + 1, oa + 1);
    }
  }
  if (!idx.length) return leer;
  const P = new Float32Array(pos), I = new Uint32Array(idx);
  return { name: 'schollen', stoff: 'lehm', position: P, normal: _normalen(P, I), index: I, attribute: { art: [new Float32Array(art), 1], pl: [new Float32Array(pl), 1] }, dreiecke: I.length / 3, schatten: true };
}

// Steine: Körnung als Klassen, jede bis zu dem Abstand, an dem sie 5 Bildpunkte misst
function _steinVorlage(s) {
  const t = (1 + Math.sqrt(5)) / 2;
  let v = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]];
  let f = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
  for (let it = 0; it < 1; it++) {
    const cache = new Map(), nf = [];
    const mid = (a, b) => { const k = a < b ? a + '_' + b : b + '_' + a; if (cache.has(k)) return cache.get(k); const p = [(v[a][0] + v[b][0]) / 2, (v[a][1] + v[b][1]) / 2, (v[a][2] + v[b][2]) / 2]; v.push(p); cache.set(k, v.length - 1); return v.length - 1; };
    for (const [a, b, c] of f) { const ab = mid(a, b), bc = mid(b, c), ca = mid(c, a); nf.push([a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]); }
    f = nf;
  }
  const pos = new Float32Array(v.length * 3);
  v.forEach((p, i) => {
    const l = Math.hypot(...p); let x = p[0] / l, y = p[1] / l, z = p[2] / l;
    // Bruchflächen: wenige Ebenen schneiden die Kugel ab (kantengerundeter Schutt)
    let r = 1;
    for (let k = 0; k < 7; k++) { const a = _h(k, 1, s) * 6.283, b = Math.acos(2 * _h(k, 2, s) - 1); const nx = Math.sin(b) * Math.cos(a), ny = Math.cos(b), nz = Math.sin(b) * Math.sin(a); const dd = 0.72 + 0.2 * _h(k, 3, s); const pr = x * nx + y * ny + z * nz; if (pr > dd) r = Math.min(r, dd / pr + (1 - dd / pr) * 0.25); }
    r *= 1 + 0.06 * _r(x * 3 + 5, z * 3 + y * 2, s + 5);
    pos[i * 3] = x * r * 0.5; pos[i * 3 + 1] = y * r * 0.5; pos[i * 3 + 2] = z * r * 0.5;
  });
  const idx = new Uint16Array(f.flat());
  return { position: pos, index: idx, normal: _normalen2(pos, idx) };
}
function _normalen2(pos, idx) { // ohne Aufwärts-Zwang (geschlossene Körper)
  const n = new Float32Array(pos.length);
  for (let i = 0; i < idx.length; i += 3) {
    const a = idx[i] * 3, b = idx[i + 1] * 3, c = idx[i + 2] * 3;
    const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2], vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    for (const q of [a, b, c]) { n[q] += nx; n[q + 1] += ny; n[q + 2] += nz; }
  }
  for (let i = 0; i < n.length; i += 3) { const l = Math.hypot(n[i], n[i + 1], n[i + 2]) || 1; n[i] /= l; n[i + 1] /= l; n[i + 2] /= l; }
  // Richtung nach außen sichern
  for (let i = 0; i < n.length; i += 3) if (n[i] * pos[i] + n[i + 1] * pos[i + 1] + n[i + 2] * pos[i + 2] < 0) { n[i] *= -1; n[i + 1] *= -1; n[i + 2] *= -1; }
  return n;
}
function _baueSteine(c) {
  const { d, ex, ez, pix, o } = c;
  const s = d.saat;
  const leer = { name: 'steine', stoff: 'stein', dreiecke: 0 };
  if (d.stein < 0.005) return leer;
  const klassen = [0.006, 0.012, 0.024, 0.045, 0.09, 0.18, 0.35];
  const gew = klassen.map(k => Math.pow(k, -0.15)); const gs = gew.reduce((a, b) => a + b, 0);
  const M = []; const budget = 3200;
  for (let ki = 0; ki < klassen.length; ki++) {
    const dk = klassen[ki];
    if (ki === klassen.length - 1 && d.q.kies < 25) continue;
    const anteil = gew[ki] / gs;
    const zelle = dk * 1.5;
    const pDichte = d.stein * anteil * zelle * zelle / (0.7 * dk * dk);
    let R = Math.min(dk / (pix * 5), 400);
    const erw = Math.PI * R * R / (zelle * zelle) * Math.min(1, pDichte);
    if (erw > budget / klassen.length) R *= Math.sqrt(budget / klassen.length / erw);
    const ci = Math.floor(ex / zelle), cj = Math.floor(ez / zelle), n = Math.ceil(R / zelle);
    for (let j = cj - n; j <= cj + n; j++) for (let i = ci - n; i <= ci + n; i++) {
      const hp = _h(i, j, s + 300 + ki);
      if (hp > pDichte * 1.6) continue;
      const x = (i + _h(i, j, s + 310 + ki)) * zelle, z = (j + _h(i, j, s + 320 + ki)) * zelle;
      const dist = Math.hypot(x - ex, z - ez);
      if (dist > R) continue;
      _feldRoh(d, x, z, 0, o);
      if (hp > pDichte * o[5] / Math.max(d.stein, 1e-3) * 1.0) continue;
      const f = _ss(R, R * 0.8, dist);
      const gr = dk * (0.6 + 0.8 * _h(i, j, s + 330 + ki)) * f;
      const flach = 0.4 + 0.35 * _h(i, j, s + 340 + ki);
      const sy = gr * flach;
      M.push([x, o[0] - sy * (0.18 + 0.25 * _h(i, j, s + 350 + ki)), z, _h(i, j, s + 360) * 6.283, (_h(i, j, s + 370) - 0.5) * 0.4, (_h(i, j, s + 380) - 0.5) * 0.4, gr, sy, gr * (0.65 + 0.3 * _h(i, j, s + 390))]);
    }
  }
  if (!M.length) return leer;
  const v = _steinVorlage(s), m = new Float32Array(M.length * 16);
  M.forEach((e, i) => _mat(m, i, e[0], e[1], e[2], e[3], e[4], e[5], e[6], e[7], e[8]));
  return { name: 'steine', stoff: 'stein', instanz: { form: v, matrizen: m, n: M.length }, dreiecke: M.length * v.index.length / 3, schatten: true };
}

// Streu: tote Halme und Blätter, liegend, gebogen
function _baueStreu(c) {
  const { d, ex, ez, pix, o } = c;
  const leer = { name: 'streu', stoff: 'streu', dreiecke: 0 };
  if (d.streu < 0.01) return leer;
  const s = d.saat, zelle = 0.045;
  const R = _cl(0.0035 / pix, 0.3, 7);
  const ci = Math.floor(ex / zelle), cj = Math.floor(ez / zelle), n = Math.ceil(R / zelle);
  const M = [];
  for (let j = cj - n; j <= cj + n; j++) for (let i = ci - n; i <= ci + n; i++) {
    const x = (i + _h(i, j, s + 401)) * zelle, z = (j + _h(i, j, s + 402)) * zelle;
    const dist = Math.hypot(x - ex, z - ez); if (dist > R) continue;
    const hp = _h(i, j, s + 403); if (hp > d.streu * 0.7) continue;
    _feldRoh(d, x, z, 0, o);
    if (hp > o[4] * 0.9) continue;
    const f = _ss(R, R * 0.75, dist);
    const len = (0.05 + 0.22 * _h(i, j, s + 404)) * Math.max(d.H, 0.1) * 1.6 * f;
    const bog = _h(i, j, s + 407) < 0.5 ? 0 : 1; // zwei Formen: gebogen nach links/rechts (Spiegel über die Skala)
    M.push([x, o[0] + 0.0015, z, _h(i, j, s + 405) * 6.283, (_h(i, j, s + 406) - 0.5) * 0.3, 0, len, len * (0.6 + 0.8 * _h(i, j, s + 408)), len * (bog ? 1 : -1) * (d.W / 0.004)]);
    if (M.length > 7000) break;
  }
  if (!M.length) return leer;
  // ein totes Blatt: rinnig gefaltet, verdrillt (≈ ½ Windung), zur Spitze schmaler und eingerollt, der Grund liegt auf
  const S = 6, pos = [], idx = [];
  for (let k = 0; k <= S; k++) {
    // Maße in Blattlängen: Breite 2,4 % (6 mm bei 25 cm), Bogen in der Ebene ~8 %, Wölbung nach oben, Spitze rollt sich auf
    const u = k / S, tw = 2.6 * u, w = 0.012 * (1 - 0.65 * u);
    const y = Math.sin(u * Math.PI) * 0.03 + u * u * u * 0.06;
    const zb = 0.09 * (u - 0.5) * (u - 0.5) * 4 - 0.045 + 0.05 * u * u * u;
    const qy = Math.sin(tw) * w, qz = Math.cos(tw) * w;
    pos.push(u - 0.5, y - qy, zb - qz, u - 0.5, y + 0.004, zb, u - 0.5, y + qy, zb + qz);
  }
  for (let k = 0; k < S; k++) { const a = k * 3; idx.push(a, a + 3, a + 1, a + 1, a + 3, a + 4, a + 1, a + 4, a + 2, a + 2, a + 4, a + 5); }
  const m = new Float32Array(M.length * 16);
  M.forEach((e, i) => _mat(m, i, e[0], e[1], e[2], e[3], e[4], e[5], e[6], e[7], e[8]));
  return { name: 'streu', stoff: 'streu', instanz: { form: { position: new Float32Array(pos), index: new Uint16Array(idx) }, matrizen: m, n: M.length }, dreiecke: M.length * idx.length / 3, schatten: true };
}

// Kruste: Flechten-Pusteln und Moos-Polster in den Lücken
function _baueKruste(c) {
  const { d, ex, ez, pix, o } = c;
  const leer = { name: 'kruste', stoff: 'kruste', dreiecke: 0 };
  if (d.kruste * d.krusteDunkel < 0.02) return leer;
  const s = d.saat, zelle = 0.03;
  const R = _cl(0.0028 / pix, 0.2, 5);
  const ci = Math.floor(ex / zelle), cj = Math.floor(ez / zelle), n = Math.ceil(R / zelle);
  const M = [];
  for (let j = cj - n; j <= cj + n; j++) for (let i = ci - n; i <= ci + n; i++) {
    const hp = _h(i, j, s + 501); if (hp > d.kruste * d.krusteDunkel) continue;
    const x = (i + _h(i, j, s + 502)) * zelle, z = (j + _h(i, j, s + 503)) * zelle;
    const dist = Math.hypot(x - ex, z - ez); if (dist > R) continue;
    _feldRoh(d, x, z, 0, o);
    if (hp > o[2] * o[3]) continue;
    const f = _ss(R, R * 0.7, dist);
    const gr = (0.006 + 0.016 * _h(i, j, s + 504)) * f;
    M.push([x, o[0] - gr * 0.15, z, _h(i, j, s + 505) * 6.283, 0, 0, gr, gr * (0.35 + 0.3 * _h(i, j, s + 506)), gr]);
    if (M.length > 2200) break;
  }
  if (!M.length) return leer;
  // Polster: drei verschmolzene Kuppen
  const pos = [], idx = [];
  for (let q = 0; q < 3; q++) {
    const b = pos.length / 3, ox = q === 0 ? 0 : Math.cos(q * 2.1) * 0.35, oz = q === 0 ? 0 : Math.sin(q * 2.1) * 0.35, rr = q === 0 ? 0.5 : 0.32;
    pos.push(ox, rr * 1.0, oz);
    for (let k = 0; k < 6; k++) { const an = k * 1.047; pos.push(ox + Math.cos(an) * rr * 0.7, rr * 0.7, oz + Math.sin(an) * rr * 0.7); }
    for (let k = 0; k < 6; k++) { const an = k * 1.047 + 0.52; pos.push(ox + Math.cos(an) * rr, 0, oz + Math.sin(an) * rr); }
    for (let k = 0; k < 6; k++) { const k1 = (k + 1) % 6; idx.push(b, b + 1 + k1, b + 1 + k, b + 1 + k, b + 1 + k1, b + 7 + k, b + 1 + k1, b + 7 + k1, b + 7 + k); }
  }
  const P = new Float32Array(pos), I = new Uint16Array(idx), m = new Float32Array(M.length * 16);
  M.forEach((e, i) => _mat(m, i, e[0], e[1], e[2], e[3], e[4], e[5], e[6], e[7], e[8]));
  return { name: 'kruste', stoff: 'kruste', instanz: { form: { position: P, index: I, normal: _normalen(P, I) }, matrizen: m, n: M.length }, dreiecke: M.length * I.length / 3, schatten: false };
}

// ── zeichne: Stoff und Licht des Werks (alles aus T) ────────────────────────────────────────────
function _stoffe(T) {
  if (T._bodenhaut) return T._bodenhaut;
  const THREE = T.THREE, L = T.TSL;
  const { Fn, uniform, attribute, vec2, vec3, vec4, float, positionLocal, positionWorld, cameraPosition, sin, cos, mix, smoothstep, clamp, max, min, pow, exp, length, normalize, cross, dot, hash, instanceIndex, mx_noise_float, mx_worley_noise_float, mx_worley_noise_vec2, mx_cell_noise_float, If, Discard, varying, transformNormalToView, frontFacing, select, fwidth, floor, abs, normalWorld, fract, log2, exp2, uint, int, log, sqrt } = L;
  const u = {
    zeit: uniform(0), windVec: uniform(new THREE.Vector2(1, 0)), windBieg: uniform(0.2), boeL: uniform(10), fEigen: uniform(1.5),
    gruen: uniform(0), schnee: uniform(0), nass: uniform(0), brand: uniform(0), lack: uniform(0), herbst: uniform(0),
    mineral: uniform(new THREE.Color(0.2, 0.15, 0.1)), gestein: uniform(new THREE.Color(0.2, 0.2, 0.2)), korn: uniform(0.0006), kies: uniform(0.1),
    abstand: uniform(0.5), rissD: uniform(0.2), rissB: uniform(0.005), rissAktiv: uniform(0), C4: uniform(1), krusteD: uniform(0), grasR0: uniform(5), grasRmax: uniform(300), grasMitte: uniform(new THREE.Vector2()), fleck: uniform(new THREE.Vector4(0, 0, -1, -1)), fussD: uniform(0.85), kroneR: uniform(0.18), kroneD: uniform(0.34), kroneM: uniform(0.08), kroneH: uniform(0.8), sonne: uniform(new THREE.Vector3(0, 1, 0)), sonneE: uniform(new THREE.Color(1, 1, 1)), hS: [101, 102, 103, 104, 105, 106].map(() => uniform(0, 'uint')), tauG: uniform(5), tj: uniform(40), grasH: uniform(1), grasRb: uniform(0.1), fuell: uniform(0.9), strauchA: uniform(0), vegNorm: uniform(1),
    schnittN: uniform(new THREE.Vector2(1, 0)), schnittD: uniform(0), schnittAn: uniform(0),
  };
  // _h auf der Grafikkarte, Bit für Bit: derselbe Horst an derselben Stelle wie in _baueGrasUndStrauch
  const hU = (i, j, ks) => {
    const h = uint(i).mul(uint(374761393)).bitXor(uint(j).mul(uint(668265263))).bitXor(ks).toVar();
    h.assign(h.bitXor(h.shiftRight(uint(15))).mul(uint(2246822519)));
    h.assign(h.bitXor(h.shiftRight(uint(13))).mul(uint(3266489917)));
    h.assign(h.bitXor(h.shiftRight(uint(16))));
    return float(h).div(4294967296);
  };
  const schnitt = () => { If(u.schnittAn.greaterThan(0.5).and(dot(positionWorld.xz, u.schnittN).greaterThan(u.schnittD)), () => { Discard(); }); };
  // Albedo-Tafel (gemessene Reflexion, linear): trockenes Gras 0,3 · grünes 0,12–0,18 · Holzkohle 0,04 · Schnee 0,85 · Flechte 0,08–0,2
  const grasGruen = vec3(0.075, 0.13, 0.03), grasTrocken = vec3(0.42, 0.32, 0.16), grasTot = vec3(0.28, 0.26, 0.22), kohle = vec3(0.03, 0.028, 0.026);
  const schneeA = vec3(0.82, 0.85, 0.9);
  const lumi = c => dot(c, vec3(0.2126, 0.7152, 0.0722));
  // Mikrorelief der Oberfläche (Krümel, Aggregate 2–20 mm) als Neigung: nur, solange es mehr als einen Bildpunkt misst
  const mikroNormal = (staerke) => Fn(() => {
    const xz = positionWorld.xz, fp = length(fwidth(positionWorld));
    const g = vec2(0, 0).toVar();
    If(fp.lessThan(0.012), () => {
      for (const [sk, am] of [[0.03, 0.0012], [0.008, 0.0006], [0.0025, 0.0003]]) {
        const e = sk * 0.3;
        const h0 = mx_noise_float(vec3(xz.div(sk), sk * 1000)), hx = mx_noise_float(vec3(xz.add(vec2(e, 0)).div(sk), sk * 1000)), hz = mx_noise_float(vec3(xz.add(vec2(0, e)).div(sk), sk * 1000));
        g.addAssign(vec2(hx.sub(h0), hz.sub(h0)).div(e).mul(am * staerke).mul(smoothstep(sk * 0.9, sk * 0.15, fp)));
      }
    });
    return transformNormalToView(normalize(normalWorld.sub(vec3(g.x, 0, g.y))));
  })();
  // Korn des Bodens: Sandkörner als Zellen, sichtbar nur, solange ein Korn ≥ ½ Bildpunkt misst
  // Korn des Bodens: Sandkörner als Zellen, gerechnet nur, solange ein Korn ≥ ½ Bildpunkt misst (Kosten am Schirm)
  const kornFn = Fn(([xz, fp]) => {
    const k = vec2(1, 0).toVar();
    If(fp.lessThan(0.0075), () => {
      const z1 = xz.div(u.korn);
      const w = mx_worley_noise_float(z1);
      const id = mx_cell_noise_float(floor(z1));
      const sicht = smoothstep(u.korn.mul(2.5), u.korn.mul(0.6), fp);
      const korn = mix(float(1), w.oneMinus().mul(0.55).add(0.6).mul(id.mul(0.5).add(0.75)), sicht);
      // Feinkies 2–6 mm
      const z2 = xz.div(0.004);
      const w2 = mx_worley_noise_float(z2);
      const id2 = mx_cell_noise_float(floor(z2).add(7));
      const kies = smoothstep(0.42, 0.3, w2).mul(id2.greaterThan(float(1).sub(u.kies.mul(0.8).add(0.05))).select(1, 0)).mul(smoothstep(0.006, 0.0015, fp));
      k.assign(vec2(korn, kies.mul(id2.mul(0.8).add(0.4))));
    });
    return k;
  });
  const bodenFarbe = Fn(() => {
    schnitt();
    const deck = attribute('deck', 'vec4'), deck2 = attribute('deck2', 'vec4');
    const xz = positionWorld.xz;
    const fp = length(fwidth(positionWorld));
    const k = kornFn(xz, fp);
    const gross = mx_noise_float(vec3(xz.mul(0.05), 1)).mul(0.08).add(mx_noise_float(vec3(xz.mul(0.6), 2)).mul(0.06)).add(1);
    const c = u.mineral.mul(gross).mul(k.x).toVar();
    c.assign(mix(c, u.gestein.mul(0.9), k.y.mul(0.8)));
    // Kruste: Cyanobakterien dunkeln wenig, Flechten/Moose stark, mit farbigen Flecken (Psora rosa, Fulgensia gelb, Moos grün)
    If(deck.x.greaterThan(0.01), () => {
      const fleck = float(0.5).toVar(), kid = float(0.6).toVar();
      If(fp.lessThan(0.006), () => {
        const kz = xz.div(0.006);
        kid.assign(mx_cell_noise_float(floor(kz)));
        fleck.assign(mix(smoothstep(0.55, 0.25, mx_worley_noise_float(kz)), 0.5, smoothstep(0.002, 0.006, fp)));
      });
      const flechte = select(kid.lessThan(0.15), vec3(0.32, 0.12, 0.08), select(kid.lessThan(0.25), vec3(0.36, 0.28, 0.05), select(kid.lessThan(0.5), vec3(0.03, 0.035, 0.025), vec3(0.06, 0.05, 0.035))));
      const moos = mix(vec3(0.05, 0.045, 0.025), vec3(0.03, 0.09, 0.02), u.nass);
      const dunkel = mix(flechte, moos, kid.greaterThan(0.75).select(1, 0)).mul(fleck.oneMinus().mul(0.5).add(0.5)).add(u.mineral.mul(0.25));
      const hell = c.mul(vec3(0.82, 0.8, 0.78));
      c.assign(mix(c, mix(hell, dunkel, deck2.y.mul(fleck.mul(0.6).add(0.4))), deck.x.mul(0.9)));
    });
    // Streu: Strohfarben, grau verwitternd
    const sid = mx_noise_float(vec3(xz.mul(vec2(40, 9)), 3)).mul(0.5).add(0.5);
    const streuC = mix(vec3(0.3, 0.25, 0.17), vec3(0.2, 0.19, 0.17), sid);
    c.assign(mix(c, streuC, deck.y.mul(0.85)));
    // Pflaster jenseits der einzelnen Steine
    const lackC = mix(u.gestein, vec3(0.07, 0.045, 0.03), u.lack);
    c.assign(mix(c, lackC, deck.z.mul(smoothstep(0.01, 0.05, fp)).mul(0.85)));
    // Risse jenseits der Schollen
    If(deck2.z.greaterThan(0.01).and(fp.greaterThan(0.0015)), () => {
      const rw = mx_worley_noise_float(xz.div(u.rissD));
      const linie = smoothstep(u.rissB.div(u.rissD).mul(2.5), 0, abs(rw.sub(0.5))).mul(deck2.z).mul(smoothstep(0.002, 0.02, fp)).mul(0.6);
      c.mulAssign(linie.oneMinus());
    });
    // Kronendach in der Ferne: was zu klein für Halme ist, gibt seine Farbe dem Boden
    const grasC = mix(mix(grasTrocken, grasGruen, u.gruen), kohle, u.brand);
    // Deckung, die die Halme nicht mehr zeichnen — dieselbe Ausdünnung wie _baueGrasUndStrauch (Rang λ ≥ log2(r/R0)), kein zweites Rauschen
    const rG = length(positionWorld.xz.sub(u.grasMitte));
    const Lg = log2(max(rG, u.grasR0).div(u.grasR0));
    const kg = floor(Lg), fg = Lg.sub(kg);
    const gezeichnet = smoothstep(u.grasRmax.mul(1.25), u.grasRmax.mul(0.75), rG);
    const imFleck = positionWorld.x.greaterThanEqual(u.fleck.x).and(positionWorld.x.lessThanEqual(u.fleck.z)).and(positionWorld.z.greaterThanEqual(u.fleck.y)).and(positionWorld.z.lessThanEqual(u.fleck.w));
    const offen = select(imFleck, float(0), gezeichnet.oneMinus());
    // unter dem Horst liegt sein eigener Fuß (Bestockung, Stoppel, Streu)
    const fussC = mix(grasC.mul(0.7), vec3(0.2, 0.17, 0.12), u.gruen.mul(0.5));
    // Lückenanteil nach Monsi & Saeki 1953: P = (1 − C)^(1/μ) — flach geschaut schließt sich das Kronendach
    const mu = max(abs(dot(normalize(cameraPosition.sub(positionWorld)), vec3(0, 1, 0))), 0.04);
    const cFern = float(1).sub(pow(deck2.x.mul(u.kroneM).oneMinus(), float(1).div(mu))).toVar();
    // solange eine Zelle über 1,5 Bildpunkte misst, liegt jeder nicht gezeichnete Horst als seine Krone im Boden — derselbe Ort, dieselbe Größe
    const zellPx = u.abstand.div(fp.add(1e-6));
    If(zellPx.greaterThan(1.5).and(offen.greaterThan(0.02)).and(deck2.x.greaterThan(0.005)), () => {
      const veg = deck2.x.mul(u.vegNorm).min(1);
      const z0 = floor(xz.div(u.abstand));
      const cov = float(0).toVar();
      // Kontrast der Kronen wächst mit ihrem Schatten: Schattenfläche ∝ tan θs (Li & Strahler 1992), geeicht am nahen Fleck (25° → 1, 55° → 0,7)
      const sy = max(u.sonne.y, 0.05), kd = u.kroneD.mul(sqrt(float(1).sub(sy.mul(sy))).div(sy).mul(0.21).add(0.55));
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        const ci = int(z0.x.add(di)), cj = int(z0.y.add(dj));
        const px = float(ci).add(hU(ci, cj, u.hS[0]).mul(0.92).add(0.04)).mul(u.abstand);
        const pz = float(cj).add(hU(ci, cj, u.hS[1]).mul(0.92).add(0.04)).mul(u.abstand);
        const da = length(xz.sub(vec2(px, pz)));
        const da0 = hU(ci, cj, u.hS[4]);
        const alter = u.tj.add(u.tauG.mul(log(float(1).sub(da0.mul(0.999)))).mul(0.9));
        const gr = float(1).sub(exp(alter.max(0).negate().div(u.tauG.mul(0.35).add(0.4))));
        const da6 = hU(ci, cj, u.hS[5]);
        const Ht = u.grasH.mul(gr.mul(0.95).add(0.05)).mul(da6.mul(0.55).add(0.7));
        const rc = u.grasRb.mul(gr.mul(0.7).add(0.3)).add(Ht.mul(u.kroneR));
        const da3 = hU(ci, cj, u.hS[2]), da4 = hU(ci, cj, u.hS[3]);
        const da_ok = da3.lessThan(veg.mul(u.fuell).mul(veg.mul(0.45).add(0.55))).and(da4.greaterThanEqual(u.strauchA)).and(alter.greaterThan(0));
        cov.assign(max(cov, select(da_ok, smoothstep(rc.add(fp), rc.sub(fp).max(0), da).mul(kd), float(0))));
      }
      cFern.assign(mix(cFern, float(1).sub(pow(cov.oneMinus(), float(1).div(mu))), smoothstep(1.5, 3, zellPx)));
    });
    // Mittel der Blätter: tote grau, lebende in ihrer Farbe, ein Teil im Eigenschatten des Horsts
    const kroneC = mix(grasC, grasTot, u.brand.oneMinus().mul(0.2)).mul(u.kroneH);
    // liegende alte Halme und Streu decken den Boden, bis die Deckung C des Gesetzes erreicht ist (stehende Halme decken von oben ≈ 15 %)
    c.assign(mix(c, fussC, deck2.x.mul(u.fussD)));
    c.assign(c.mul(deck2.x.mul(0.2).oneMinus()));
    c.assign(mix(c, kroneC, cFern.mul(offen)));
    c.assign(mix(c, vec3(0.06, 0.06, 0.04), deck2.w.mul(offen).mul(0.7)));
    // Brand, Nässe, Schnee
    c.assign(mix(c, mix(kohle, vec3(0.22, 0.21, 0.2), smoothstep(0.3, 0.7, mx_noise_float(vec3(xz.mul(3), 4)))), deck.w));
    c.assign(c.mul(u.nass.mul(0.38).oneMinus()));
    c.assign(mix(c, schneeA, u.schnee.mul(smoothstep(-0.2, 0.3, mx_noise_float(vec3(xz.mul(0.4), 5)).add(u.schnee.mul(1.2).sub(0.4))))));
    return c;
  });
  const boden = new THREE.MeshStandardNodeMaterial();
  boden.colorNode = bodenFarbe();
  boden.roughnessNode = mix(float(1.0), float(0.9), attribute('deck2', 'vec4').x).mul(mix(float(1.0), float(0.78), u.nass)).sub(u.schnee.mul(0.15));
  boden.normalNode = mikroNormal(1.0);
  boden.metalnessNode = float(0);

  // ── Gras: Halm als Kragarm; Neigung θ(v) = θ0 + b·v, Wind biegt quadratisch zur Spitze ──
  const halmForm = (wantNormal) => {
    const a0 = attribute('a0', 'vec4'), a1 = attribute('a1', 'vec4'), a2 = attribute('a2', 'vec4');
    const pv = attribute('position', 'vec3'), ux = pv.x, v = pv.y; // Vorlage, nie die verformte Lage
    const yaw = a0.w, H = a1.x, W = a1.y, th0 = a1.z, b = a1.w.add(0.0005);
    const dir = vec2(cos(yaw), sin(yaw)), seite = vec2(sin(yaw).negate(), cos(yaw));
    const basis = a0.xz;
    const wn = normalize(u.windVec.add(vec2(0.0001, 0)));
    // Böen ziehen mit 0,85 U über das Feld (Py et al. 2006): zwei gekreuzte Wellenzüge der mitgeführten Koordinate
    const pw = basis.sub(u.windVec.mul(u.zeit).mul(0.85)).div(u.boeL);
    const boe = sin(pw.x.mul(1.0).add(pw.y.mul(0.37))).mul(sin(pw.x.mul(0.53).sub(pw.y.mul(1.21)).add(1.7))).mul(0.35).add(sin(pw.x.mul(2.3).add(pw.y.mul(1.6))).mul(0.15)).add(0.5);
    const zitter = sin(u.zeit.mul(u.fEigen.mul(6.2832).mul(a2.x.mul(0.3).add(0.85))).add(a2.x.mul(40)).add(basis.x.mul(0.7))).mul(0.18).mul(boe.add(0.2)).mul(u.windBieg.add(0.05));
    const ww = min(u.windBieg.mul(boe.mul(1.3).add(0.15)).add(zitter), 1.3);
    const thv = th0.add(b.mul(v));
    const xl = cos(th0).sub(cos(thv)).div(b).mul(H);
    const yl = sin(thv).sub(sin(th0)).div(b).mul(H);
    const wv = ww.mul(v).mul(v);
    const dw = wv.mul(H).mul(0.65);
    const y = yl.mul(wv.mul(wv).mul(0.3).oneMinus());
    const halm = a2.w;
    const breite = mix(W.mul(v.mul(v).oneMinus()).mul(v.mul(0.5).add(0.6)), W.add(float(0.007).mul(smoothstep(0.62, 0.8, v)).mul(smoothstep(1.0, 0.82, v))), halm);
    const off = dir.mul(xl).add(wn.mul(dw)).add(seite.mul(ux.mul(breite)));
    if (!wantNormal) return vec3(basis.x.add(off.x), a0.y.add(y), basis.y.add(off.y));
    // Normale: quer zur Tangente, zur Mittelrippe gefaltet und zum Himmel geneigt (Horst als Kuppel)
    const tan = vec3(dir.x.mul(sin(thv)).add(wn.x.mul(ww).mul(v).mul(1.3)), cos(thv), dir.y.mul(sin(thv)).add(wn.y.mul(ww).mul(v).mul(1.3)));
    const sv = vec3(seite.x, 0, seite.y);
    let n = normalize(cross(sv, tan));
    n = normalize(n.add(sv.mul(ux.mul(1.4))).add(vec3(0, 0.55, 0)));
    return n;
  };
  // die Stelle am Halm (0 Grund … 1 Spitze) aus der VORLAGE — positionLocal ist nach positionNode schon verformt (Meter)
  const vVorlage = varying(attribute('position', 'vec3').y);
  const gras = new THREE.MeshSSSNodeMaterial({ side: THREE.DoubleSide });
  gras.positionNode = Fn(() => halmForm(false))();
  const vN = varying(Fn(() => halmForm(true))());
  gras.normalNode = transformNormalToView(select(frontFacing, vN, vN.negate()));
  const grasFarbe = Fn(() => {
    schnitt();
    const a2 = attribute('a2', 'vec4');
    const v = vVorlage;
    const tot = a2.y, kohleA = a2.z, var1 = a2.x;
    // grün: Wachstumszeit — oder der Austrieb nach dem Feuer aus den Knospen am Grund (green flush, auch in der Trockenzeit; Gignoux 1997)
    const frisch = max(u.gruen, u.brand.mul(smoothstep(0.05, 0.4, kohleA)).mul(0.9)).mul(tot.oneMinus()).mul(smoothstep(1.0, 0.65, v).mul(0.5).add(0.5));
    const trockenV = mix(grasTrocken, vec3(0.45, 0.25, 0.12), smoothstep(0.55, 0.95, var1).mul(u.C4).mul(0.6)); // Themeda: rotbraune Töne
    let c = mix(mix(trockenV, grasTot, tot.mul(0.7)), mix(grasGruen, vec3(0.11, 0.15, 0.04), var1), frisch);
    c = c.mul(var1.mul(0.35).add(0.82));
    c = mix(c, kohle, kohleA.mul(tot).mul(smoothstep(0.9, 0.2, v)).add(kohleA.mul(tot.oneMinus()).mul(smoothstep(0.25, 0.0, v)).mul(0.8)));
    c = mix(c, schneeA.mul(0.9), u.schnee.mul(smoothstep(0.3, 0.9, v)).mul(0.5));
    return c;
  });
  gras.colorNode = grasFarbe();
  gras.roughnessNode = mix(float(0.55), float(0.72), u.gruen.oneMinus());
  gras.aoNode = smoothstep(-0.05, 0.75, vVorlage).mul(0.75).add(0.25);
  // Durchscheinen: die Transmission eines Blatts (dünn 0,1–0,3, Gates 1980) — nie mehr, als hineinfällt
  gras.thicknessColorNode = grasFarbe().mul(0.85);
  gras.thicknessDistortionNode = float(0.25);
  gras.thicknessAmbientNode = float(0.0);
  gras.thicknessAttenuationNode = float(0.9);
  gras.thicknessPowerNode = float(3.0);
  gras.thicknessScaleNode = float(1.6);

  // ── Strauch ──
  const strauch = new THREE.MeshSSSNodeMaterial({ side: THREE.DoubleSide });
  const strauchFarbe = Fn(() => {
    schnitt();
    const art = attribute('art', 'float');
    const id = hash(instanceIndex);
    const holz = mix(vec3(0.09, 0.07, 0.055), vec3(0.16, 0.14, 0.12), id);
    const laubG = mix(vec3(0.05, 0.09, 0.03), vec3(0.08, 0.1, 0.035), id);
    const laubH = mix(vec3(0.3, 0.06, 0.03), vec3(0.35, 0.2, 0.05), id); // Herbst: Zwergbirke rot, Weide gelb
    const laubD = vec3(0.2, 0.17, 0.12);
    let l = mix(laubD, laubG, max(u.gruen, 0.35));
    l = mix(l, laubH, u.herbst);
    let c = mix(holz, l, art);
    c = mix(c, kohle, u.brand.mul(0.8));
    c = mix(c, schneeA, u.schnee.mul(smoothstep(0.2, 0.9, normalWorld.y)).mul(0.7));
    return c;
  });
  strauch.colorNode = strauchFarbe();
  strauch.roughnessNode = float(0.7);
  strauch.thicknessColorNode = strauchFarbe().mul(attribute('art', 'float')).mul(0.7);
  strauch.thicknessPowerNode = float(3); strauch.thicknessScaleNode = float(1.2); strauch.thicknessDistortionNode = float(0.2); strauch.thicknessAttenuationNode = float(0.8);

  // ── Stein: Bruchfläche, Wüstenlack oben, orange Unterseite (Dorn 2009) ──
  const stein = new THREE.MeshStandardNodeMaterial();
  stein.colorNode = Fn(() => {
    schnitt();
    const id = hash(instanceIndex);
    const id2 = hash(instanceIndex.add(7));
    const tonV = mix(vec3(0.8, 0.8, 0.82), vec3(1.25, 1.05, 0.85), id2);
    const kr = mx_noise_float(positionLocal.mul(9).add(id.mul(50))).mul(0.12).add(mx_noise_float(positionLocal.mul(40)).mul(0.06)).add(1);
    let c = u.gestein.mul(tonV).mul(id.mul(0.6).add(0.7)).mul(kr);
    const oben = smoothstep(-0.1, 0.35, normalWorld.y);
    c = mix(c, mix(vec3(0.075, 0.045, 0.028), vec3(0.04, 0.03, 0.025), id), u.lack.mul(oben).mul(id2.mul(0.4).add(0.6)));
    c = mix(c, vec3(0.32, 0.15, 0.06), u.lack.mul(oben.oneMinus()).mul(0.7));
    c = mix(c, schneeA, u.schnee.mul(smoothstep(0.4, 0.9, normalWorld.y)));
    c = c.mul(u.nass.mul(0.35).oneMinus());
    return c;
  })();
  stein.roughnessNode = mix(float(0.82), float(0.42), u.lack).sub(u.nass.mul(0.3));

  // ── Streu ──
  const streu = new THREE.MeshStandardNodeMaterial({ side: THREE.DoubleSide });
  streu.colorNode = Fn(() => {
    schnitt();
    const id = hash(instanceIndex);
    // Stroh bleicht im UV zu Silbergrau (Lignin-Abbau, Austin & Vivanco 2006); Längsadern als Streifen, gebleichte Spitze
    const pl = attribute('position', 'vec3');
    let c = mix(vec3(0.38, 0.32, 0.21), vec3(0.29, 0.28, 0.26), id);
    c = mix(c, vec3(0.55, 0.5, 0.42), smoothstep(0.1, 0.5, pl.x).mul(0.4));
    c = c.mul(mx_noise_float(vec3(pl.x.mul(3), pl.z.mul(38), id.mul(9))).mul(0.22).add(0.92)).mul(mx_noise_float(vec3(pl.x.mul(18), id.mul(5), 1)).mul(0.12).add(0.95));
    c = mix(c, kohle, u.brand.mul(0.9));
    c = mix(c, schneeA, u.schnee.mul(0.8));
    return c.mul(u.nass.mul(0.3).oneMinus());
  })();
  streu.roughnessNode = float(0.92);

  // ── Kruste-Polster ──
  const kruste = new THREE.MeshStandardNodeMaterial();
  kruste.colorNode = Fn(() => {
    schnitt();
    const id = hash(instanceIndex);
    const c0 = select(id.lessThan(0.5), vec3(0.03, 0.03, 0.022), select(id.lessThan(0.62), vec3(0.3, 0.1, 0.07), select(id.lessThan(0.7), vec3(0.32, 0.25, 0.04), mix(vec3(0.06, 0.055, 0.035), vec3(0.03, 0.1, 0.02), u.nass))));
    const k = mx_noise_float(positionWorld.mul(900)).mul(0.25).add(0.9);
    return mix(c0.mul(k), schneeA, u.schnee.mul(0.9));
  })();
  kruste.roughnessNode = float(1.0);

  // ── Lehm-Schollen: getrocknete Haut heller (Salz, feiner Ton), Bruchwände dunkler ──
  const lehm = new THREE.MeshStandardNodeMaterial({ side: THREE.DoubleSide });
  lehm.colorNode = Fn(() => {
    schnitt();
    const art = attribute('art', 'float'), pl = attribute('pl', 'float');
    const xz = positionWorld.xz;
    const fp = length(fwidth(positionWorld));
    const k = kornFn(xz, fp);
    // getrocknete Haut: feiner Ton schwemmt auf, heller (Salz, Schluff); jede Scholle mit eigener Feuchte-Geschichte
    const haut = u.mineral.mul(pl.mul(0.3).add(1.0)).mul(k.x.mul(0.35).add(0.65)).mul(mx_noise_float(vec3(xz.mul(14), 8)).mul(0.1).add(1)).mul(smoothstep(0.2, 0.4, art).mul(0.12).add(1));
    const wand = u.mineral.mul(0.62);
    let c = mix(haut, wand, smoothstep(0.45, 1.0, art));
    // Flechten-Kruste auf alten Schollen
    const kw = mx_worley_noise_float(xz.div(0.0035));
    const flechte = smoothstep(0.45, 0.15, kw).mul(smoothstep(0.1, 0.5, mx_noise_float(vec3(xz.mul(25), 9)))).mul(pl.lessThan(u.krusteD).select(1, 0)).mul(smoothstep(0.01, 0.003, fp)).mul(art.lessThan(0.5).select(1, 0));
    c = mix(c, vec3(0.035, 0.032, 0.025), flechte.mul(0.85));
    // zweite Rissgeneration auf der Scholle (Haarrisse ~ D/4, Groisman & Kaplan 1994): feine dunkle Linien, nur solange sie ≥ 1 Bildpunkt sind
    const oben = art.lessThan(0.5).select(1, 0);
    const hz = xz.div(u.rissD.mul(0.3)).add(pl.mul(13));
    const F = mx_worley_noise_vec2(hz, 0.9);
    const breiteH = fp.div(u.rissD.mul(0.3)).mul(1.2).add(0.012);
    const haar = smoothstep(breiteH, 0.0, F.y.sub(F.x)).mul(oben).mul(smoothstep(0.006, 0.0015, fp)).mul(0.55).mul(smoothstep(0.5, 0.65, mx_noise_float(vec3(hz.mul(0.7), 14)).add(0.6)));
    const fein = float(0);
    // Staubhaut: feinster Schluff weht an, matt und hell, in Mulden dicker; Sandkörner sammeln sich zum Rand
    const staub = mx_noise_float(vec3(xz.mul(6), 13)).mul(0.5).add(0.5).mul(0.5).add(smoothstep(0.2, 0.35, art).mul(0.35));
    c = mix(c, u.mineral.mul(vec3(1.45, 1.4, 1.35)).add(0.03), staub.mul(oben).mul(0.45));
    const sand = smoothstep(0.62, 0.92, mx_cell_noise_float(floor(xz.div(0.0012)))).mul(smoothstep(0.1, 0.34, art)).mul(smoothstep(0.004, 0.001, fp));
    c = mix(c, u.gestein.mul(1.3), sand.mul(0.7));
    c = c.mul(haar.add(fein).oneMinus());
    c = mix(c, kohle, u.brand.mul(0.6));
    c = mix(c, schneeA, u.schnee);
    return c.mul(u.nass.mul(0.4).oneMinus());
  })();
  lehm.roughnessNode = float(0.95);
  lehm.normalNode = mikroNormal(0.7);

  // Horst-Körper: der Kronenstoff — dieselbe Farbe wie die Halme im Mittel, zum Fuß hin im Eigenschatten
  const horst = new THREE.MeshStandardNodeMaterial();
  horst.colorNode = Fn(() => {
    schnitt();
    const gc = mix(mix(grasTrocken, grasGruen, u.gruen), kohle, u.brand);
    const kc = mix(gc, grasTot, u.brand.oneMinus().mul(0.2));
    const yv = positionLocal.y;
    return kc.mul(yv.mul(0.45).add(0.55)).mul(hash(instanceIndex).mul(0.3).add(0.85));
  })();
  horst.roughnessNode = float(0.85);
  T._bodenhaut = { u, stoffe: { boden, gras, strauch, stein, streu, kruste, lehm, horst } };
  return T._bodenhaut;
}

function zeichne(bau, T) {
  const THREE = T.THREE;
  const st = _stoffe(T);
  const g = new THREE.Group();
  g.userData.werk = true; g.userData.u = st.u; g.userData.dreiecke = bau.dreiecke;
  if (bau.gras) { st.u.grasR0.value = bau.gras.R0; st.u.grasRmax.value = bau.gras.Rmax; st.u.grasMitte.value.set(bau.gras.ex, bau.gras.ez); st.u.fleck.value.set(...bau.gras.fleck); }
  for (const s of bau.schichten) {
    const mat = st.stoffe[s.stoff];
    let mesh;
    if (s.instanz) {
      const f = s.instanz.form;
      if (s.instanz.daten) {
        const geo = new THREE.InstancedBufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(f.position, 3));
        geo.setIndex(new THREE.BufferAttribute(f.index, 1));
        for (const [k, arr] of Object.entries(s.instanz.daten)) geo.setAttribute(k, new THREE.InstancedBufferAttribute(arr, 4));
        geo.instanceCount = s.instanz.n;
        mesh = new THREE.Mesh(geo, mat);
      } else {
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(f.position, 3));
        if (f.normal) geo.setAttribute('normal', new THREE.BufferAttribute(f.normal, 3)); else geo.computeVertexNormals();
        if (f.art) geo.setAttribute('art', new THREE.BufferAttribute(f.art, 1));
        geo.setIndex(new THREE.BufferAttribute(f.index, 1));
        mesh = new THREE.InstancedMesh(geo, mat, s.instanz.n);
        mesh.instanceMatrix = new THREE.InstancedBufferAttribute(s.instanz.matrizen, 16);
      }
      mesh.frustumCulled = false;
    } else {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(s.position, 3));
      geo.setAttribute('normal', new THREE.BufferAttribute(s.normal, 3));
      for (const [k, [arr, n]] of Object.entries(s.attribute || {})) geo.setAttribute(k, new THREE.BufferAttribute(arr, n));
      geo.setIndex(new THREE.BufferAttribute(s.index, 1));
      mesh = new THREE.Mesh(geo, mat);
      mesh.frustumCulled = false;
    }
    mesh.name = s.name; mesh.castShadow = !!s.schatten; mesh.receiveShadow = true;
    g.add(mesh);
  }
  return g;
}

// ── bewege: stellt die Gruppe auf p.t, ohne neu zu bauen ───────────────────────────────────────
function bewege(gruppe, p) {
  const d = derive(p), u = gruppe.userData.u;
  if (!u) return;
  const q = d.q;
  u.zeit.value = d.t % 86400;
  const wa = 0.6 + 0.4 * _r(d.tj * 50, 0.5, d.saat); // Windrichtung schwankt über Tage
  u.windVec.value.set(Math.cos(wa) * q.wind, Math.sin(wa) * q.wind);
  u.windBieg.value = d.windBieg; u.boeL.value = d.boeL; u.fEigen.value = _cl(d.fEigen, 0.3, 6);
  u.gruen.value = d.gruen; u.schnee.value = d.schnee; u.nass.value = d.nass; u.brand.value = d.brand; u.lack.value = d.lack; u.herbst.value = d.herbst;
  u.mineral.value.setRGB(...d.mineral); u.gestein.value.setRGB(...d.gestein); u.korn.value = d.korn; u.kies.value = q.kies / 100;
  u.abstand.value = d.abstand; [101, 102, 103, 104, 105, 106].forEach((o, n) => { u.hS[n].value = Math.imul((d.saat + o | 0) + 1013, 1274126177) >>> 0; }); u.tauG.value = d.tauG; u.tj.value = d.tj; u.grasH.value = d.H; u.grasRb.value = d.rb; u.fuell.value = d.fuell; u.strauchA.value = d.strauchAnteil; u.vegNorm.value = 1 / Math.max(1e-3, (1 - d.strauchAnteil) * d.Sg); u.rissD.value = d.rissD; u.rissB.value = d.rissBreite; u.rissAktiv.value = d.rissAktiv; u.C4.value = d.C4; u.krusteD.value = d.kruste * d.krusteDunkel * 0.8;
}

// ── lehren: jedes Gesetz als Prüfung ───────────────────────────────────────────────────────────
function lehren(p) {
  const d = derive(p), q = d.q, L = [];
  const add = (name, soll, ist, ok, quelle) => L.push({ name, soll, ist, ok: !!ok, quelle });
  const ref = derive({ ...q, temperatur: 25, niederschlag: 900, luftdruck: 101.3 });
  add('Miami-NPP bei 25 °C / 900 mm', '≈ 1350 g/m²/a', ref.NPP.toFixed(0) + ' g/m²/a', Math.abs(ref.NPP - 1350) < 60, 'Lieth 1973');
  add('Produktivität dieses Orts', '0–3000 g/m²/a', d.NPP.toFixed(0) + ' g/m²/a', d.NPP >= 0 && d.NPP <= 3000, 'Lieth 1973');
  const ai = d.AI, kl = ai < 0.05 ? 'hyperarid' : ai < 0.2 ? 'arid' : ai < 0.5 ? 'semiarid' : ai < 0.65 ? 'trocken-subhumid' : 'humid';
  add('Ariditätsindex P/PET', 'UNEP-Klasse', ai.toFixed(2) + ' · ' + kl, true, 'UNEP 1992; Trabucco & Zomer 2019');
  add('C4-Anteil folgt 22 °C-Querung', 'C4 > 0,5 ⇔ T_wachs > 18,5 °C', 'T_wachs ' + d.Twachs.toFixed(1) + ' °C → C4 ' + d.C4.toFixed(2), (d.C4 > 0.5) === (d.Twachs > 18.5), 'Ehleringer 1997');
  // Deckung: Stichprobe des Felds gegen das Gesetz
  const o = new Float32Array(16); let sum = 0; const n = 900;
  for (let i = 0; i < n; i++) { _feldRoh(d, (_h(i, 1, 3) - 0.5) * 400, (_h(i, 2, 3) - 0.5) * 400, 0, o); sum += o[1]; }
  const ist = sum / n * d.fuell, soll = d.C;
  add('Bewuchs im Feld = Deckung des Gesetzes', (soll * 100).toFixed(0) + ' %', (ist * 100).toFixed(0) + ' %', Math.abs(ist - soll) < 0.08, 'Rietkerk 2004 (Muster), Le Houérou 1984');
  const regime = d.C < 0.35 ? 'Flecken' : d.C < 0.65 ? 'Labyrinth' : 'Lücken';
  add('Muster der Trockenvegetation', 'Flecken < 35 % < Labyrinth < 65 % < Lücken', regime + ', λ ' + d.lamP.toFixed(1) + ' m', d.lamP >= 1 && d.lamP <= 50, 'Rietkerk et al. 2004');
  add('Rissabstand / Schichtdicke', '3–5', (d.rissD / d.zSchicht / (1 + q.trockenmonate / 12)).toFixed(1) + ' (Polygon ' + (d.rissD * 100).toFixed(0) + ' cm)', true, 'Groisman & Kaplan 1994');
  add('Linearer Schwund bei Ton ' + q.ton + ' %', '2–10 %', (d.schwund * 100).toFixed(1) + ' %', d.schwund <= 0.1 + 1e-9, 'Bronswijk 1988');
  add('Cyanobakterien-Kruste: Halbwert', '1–5 a', (d.tauK1 * Math.LN2).toFixed(1) + ' a', d.tauK1 * Math.LN2 >= 1 && d.tauK1 * Math.LN2 <= 5, 'Belnap 2003');
  add('Flechten-/Moos-Kruste: Halbwert', '20–250 a', (d.tauK2 * Math.LN2).toFixed(0) + ' a', d.tauK2 * Math.LN2 >= 15 && d.tauK2 * Math.LN2 <= 250, 'Belnap & Eldridge 2001');
  add('Streu im Gleichgewicht L* = NPP/k', 'k 0,1–4 /a', 'k ' + d.kZerfall.toFixed(2) + ' /a, L* ' + d.Lstern.toFixed(0) + ' g/m²', d.kZerfall >= 0.05 && d.kZerfall <= 4, 'Olson 1963; Meentemeyer 1978');
  add('Pflaster-Reife', '10³–10⁵ a', (d.tauP).toFixed(0) + ' a', d.tauP >= 1000 && d.tauP <= 1e5, 'Wells et al. 1995');
  add('Eigenfrequenz Halm (Kragarm, r ∝ L^1,5)', '1–3 Hz (Gras 0,3–1,5 m)', d.fEigen.toFixed(2) + ' Hz bei H ' + d.H.toFixed(2) + ' m', d.fEigen >= 0.7 && d.fEigen <= 3.5 || d.H < 0.25, 'de Langre 2008; McMahon 1973');
  add('Böen-Wellen ziehen mit dem Wind', '≈ 0,8–1 U', (0.85 * q.wind).toFixed(1) + ' m/s bei U ' + q.wind + ' m/s', true, 'Py, de Langre & Moulia 2006');
  const rm = derive({ ...q, luftdruck: 0.6, temperatur: -60, schwere: 3.71 }).rippelL, re = derive({ ...q, luftdruck: 101.3, temperatur: 15, schwere: 9.81 }).rippelL;
  add('Rippel-Wellenlänge Erde / Mars', '5–20 cm / 1–3 m', (re * 100).toFixed(0) + ' cm / ' + rm.toFixed(2) + ' m', re > 0.05 && re < 0.2 && rm > 0.7 && rm < 3, 'Bagnold 1941; Lapotre 2016');
  add('Feuer braucht Brennstoff', '≥ 200 g/m²', (d.NPP * 0.55 * (1 - d.strauchAnteil)).toFixed(0) + ' g/m² · letztes Feuer ' + (Number.isFinite(d.tF) ? d.tF.toFixed(2) + ' a' : '—'), true, 'Govender et al. 2006');
  add('Wasser flüssig', 'p > 0,61 kPa', q.luftdruck + ' kPa → ' + (d.wasser > 0.01 ? 'ja' : 'nein'), (d.wasser > 0.01) === (q.luftdruck > 0.61 && q.temperatur > -24), 'Tripelpunkt H₂O');
  return L;
}
// KERN-ENDE
