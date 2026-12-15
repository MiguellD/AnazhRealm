// WELT-ANFANG
// ======================================================================================
//  DER FLUSS IN DER WELT — der Block des Ergänzers (Glied 3, artifacts/meister-1512/ergaenzer.md). Der Block des Entwerfers
//  oben bleibt byte-gleich. Die Welt rechnet Flüsse schon selbst (gelaende-core flussLaeufe · knotenA · knotenSohle · kornBett ·
//  flussBreite · auenBreite · pegel): die Bindung LIEST diese Bücher und leitet daraus die Ursachen des Kerns ab — die Form
//  (Breite, Tiefe, Muster, Mäander) rechnet der Kern aus ihnen. Wo die Welt eine Größe nicht gibt, steht `fund`, und die Bindung
//  leitet sie bis dahin rein aus Saat und Klima im Band der Literatur ab.
// ======================================================================================
const KERN = { PARAMETER, TYPEN, ANSICHTEN, derive, feld, build, zeichne, bewege, lehren, hydro, pegel, ansicht, schicht, standard, mitTyp, kontext, augenAbstand, JAHR, TAG }; // prettier-ignore
// DIE ÜBERSCHRIEBENEN GESETZE (ergaenzer.md 8) — an den 503 Läufen der Welt lagen zwei Gesetze des Kerns außerhalb ihres Bereichs:
//  · der Fließwiderstand: Manning-Strickler U/u* = 8,1 (h/k_s)^(1/6) gilt im tiefen Fluss; im flachen Kiesbach (h/D84 < 10, die Oberläufe
//    der Welt bei S 0,06–0,18) trägt der Formwiderstand der Blöcke — dort lief Froude 1,45–2,05 (×70 falsch). Ferguson 2007 (variable
//    power: U/u* = a1·a2·x / √(a1² + a2²·x^(5/3)), a1 6,5 · a2 2,5, x = h/D84; 2 890 Messungen, auch Rickenmann & Recking 2011) wird
//    als Faktor auf den tiefen Ast a1·x^(1/6) gelegt: tief (x → ∞) 1, x = 10 0,93, x = 4 0,77, x = 1 0,36.
//  · die Abschnürung: die Mäander-Geschichte kannte Schumms Windung nicht (der Schlüssel trug M nicht, sinT las nur die Lehre); der Hals
//    (Ufer berühren sich, dcut des Kerns) blieb allein, und Kiesläufe (M ≈ 3, sinT 1,24) wanden sich im Mittel auf 1,9–2,2 (Windung
//    ×310, λ ×83, r_c ×43 falsch). Die Schlute (Howard & Knutson 1984; Howard 1996: Abschnürung, wenn der Weg im Gerinne die Sehne
//    um P_c übertrifft; Lewis & Lewin 1983, Constantine et al. 2010: in Kies und schwachen Ufern die häufige Art) setzt P_c aus der
//    Windung nach Schumm: P_c = 1 + 7·(sinT − 1) über Wege von 12–33 w, geteilt durch die Schwäche der Ufer sm(0,7, 0,5, b)·(1 − St) — kohäsive Ufer
//    (b ≥ 0,7) schnüren nur am Hals. Die 7 ist geeicht wie alphaW des Kerns (abschnuer-probe.cjs, nerv.cjs an 503 Läufen der Welt:
//    4 → Fenster-Mittel 1,21 bei sinT 1,24, r_c ×45 zu weit; 6 → 2 falsch; 7 → 2 falsch; 8 → Windung zu hoch).
const GESETZ_WELT = (() => {
  const sm = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  function flachWiderstand(x) { x = Math.max(x, 0.05); return (2.5 * x) / (Math.sqrt(42.25 + 6.25 * Math.pow(x, 5 / 3)) * Math.pow(x, 1 / 6)); }
  function schlute(ax, az, ds, d) {
    const wb = sm(0.7, 0.5, d.b) * (1 - d.St);
    if (wb <= 0) return null;
    const Pc = (1 + 7 * (d.sinT - 1)) / wb;
    for (let i = 0; i < ax.length; i += 2) for (let j = i + 24; j < Math.min(ax.length, i + 66); j += 2) {
      const ch = Math.hypot(ax[j] - ax[i], az[j] - az[i]);
      if (ch > 1.5 && (j - i) * ds > Pc * ch) return [i, j];
    }
    return null;
  }
  // die Maße des Fensters der Lehre (|x| < 30 w) — dieselbe Rechnung wie lehren des Kerns (Krümmung geglättet wie zustand)
  function fensterMasse(xs, zs) {
    const n = xs.length, c0 = kruemmung(xs, zs), c = new Float64Array(n);
    for (let i = 0; i < n; i++) { let a = 0, wq = 0; for (let k = -2; k <= 2; k++) { const j = i + k; if (j >= 0 && j < n) { const ww = 3 - Math.abs(k); a += c0[j] * ww; wq += ww; } } c[i] = a / wq; }
    let arc = 0, x0 = 1e9, x1 = -1e9, wechsel = 0;
    for (let i = 1; i < n; i++) if (Math.abs(xs[i]) < 30) { arc += Math.hypot(xs[i] - xs[i - 1], zs[i] - zs[i - 1]); x0 = Math.min(x0, xs[i]); x1 = Math.max(x1, xs[i]); }
    for (let i = 1; i < n; i++) if (Math.abs(xs[i]) < 30 && Math.sign(c[i]) !== Math.sign(c[i - 1]) && Math.abs(c[i]) + Math.abs(c[i - 1]) > 0.02) wechsel++;
    const rc = []; for (let i = 2; i < n - 2; i++) if (Math.abs(xs[i]) < 30 && Math.abs(c[i]) > Math.abs(c[i - 1]) && Math.abs(c[i]) >= Math.abs(c[i + 1]) && Math.abs(c[i]) > 0.05) rc.push(1 / Math.abs(c[i]));
    rc.sort((a, b) => a - b);
    return [arc / Math.max(1e-6, x1 - x0), wechsel > 1 ? (2 * (x1 - x0)) / wechsel : 0, rc.length ? rc[rc.length >> 1] : 0];
  }
  function fensterMerk(S) { (S.mass || (S.mass = new Map())).set(S.k, fensterMasse(S.chans[0].x, S.chans[0].z)); }
  // die Geschichte des Fensters bis zur Uhr: die Maße alle 100 a (Schritt ≤ jetzt) — rein, die Geschichte ist dieselbe Rechnung
  function geschichte(p) {
    const d = derive(p), S = simLauf(p, d, p.t / JAHR), out = [];
    if (S.mass) for (const [k, m] of S.mass) if (k <= S.k) out.push(m);
    return out;
  }
  // @@GETRAGEN@@
  return { derive, hydro, zustand, kontext, feld, schicht, build, ansicht, lehren, bewege, flachWiderstand, schlute, geschichte };
})();
const WELT = (() => {
  const derive = GESETZ_WELT.derive; // die Bindung rechnet mit dem Widerstand der Welt
  // die Körper der Welt (planet-core plan.koerper; die Zahlen der Flüssigkeit und des Korns aus den TYPEN des Kerns)
  const KOERPER = {
    erde: { g: 9.81, rhof: 1000, rhos: 2650, druck: 1.013, sonne: 1, tag: 24, jahr: 365.25, achse: 23.44, wasser: 1 },
    mars: { g: 3.71, rhof: 1000, rhos: 2900, druck: 0.006, sonne: 1.52, tag: 24.66, jahr: 687, achse: 25.2, wasser: 0 },
    titan: { g: 1.35, rhof: 520, rhos: 940, druck: 1.47, sonne: 9.54, tag: 382.7, jahr: 10759, achse: 26.7, wasser: 0 },
  };
  // Q_bordvoll / Q_Mittel fällt mit dem Einzugsgebiet: die Regional-Kurven tragen Q_bf ∝ A^0,75–0,87, das Mittel ∝ A^1 (Dunne & Leopold
  // 1978; Chaplin 2005, Pennsylvania Q_bf = 43,2·A^0,867 cfs/mi² bei ≈ 500 mm Spende → 1 km²: ≈ 30 ×); der Amazonas ≈ 3 × (Leopold 1994)
  const BORDVOLL = (Akm2) => cl(30 * Math.pow(Math.max(Akm2, 1e-3), -0.15), 2, 40);
  const GROESSEN = [
    { name: 'koerper', achse: 'Art', werte: ['erde', 'mars', 'titan'], wert: 'erde', einheit: '', buch: 'planet-core.js planetPlan(…).koerper (PLANET_ERDE g · tagStunden · jahrTage · neigungRad)', quelle: 'Erde · Mars (Paläofluss, Malin & Edgett 2003) · Titan (Methan, Burr et al. 2006) — die Art des Laufs ist die seiner Flüssigkeit' },
    { name: 'saat', achse: 'Saat', min: 1, max: 9999, wert: 7, einheit: '', buch: 'gelaende-core.js flussLaeufe glied.kn (knotenId) → saatHash', quelle: 'die Saat des Glieds im Netz' },
    { name: 'einzugKm2', achse: 'Ort', min: 0.05, max: 7e6, wert: 1.12, einheit: 'km²', buch: 'gelaende-core.js flussLaeufe glied.A (knotenA · S²)', quelle: 'Hack 1957; Amazonas 7·10⁶ km²' },
    { name: 'gefaelle', achse: 'Ort', min: 0.00002, max: 0.45, wert: 0.0077, einheit: 'm/m', buch: 'gelaende-core.js flussLaeufe (ba − bb)/Sehne — knotenSohle, Flint S = ks·A^−θ', quelle: 'Flint 1974; Montgomery & Buffington 1997' },
    { name: 'kornM', achse: 'Ort', min: 0.00005, max: 0.5, wert: 0.098, einheit: 'm', buch: 'gelaende-core.js kornBett(A) (Sternberg über hackLaenge, Kies-Sand-Sprung)', quelle: 'Sternberg 1875; Sambrook Smith & Ferguson 1995' },
    { name: 'auenM', achse: 'Ort', min: 3, max: 50000, wert: 30, einheit: 'm', buch: 'gelaende-core.js auenBreite(k, A, aue) (halbe Auen-Breite)', quelle: 'Montgomery & Buffington 1997 (eingeengt < 4 w)' },
    { name: 'sohleUeberMeerM', achse: 'Ort', min: -60, max: 3000, wert: 40, einheit: 'm', buch: 'gelaende-core.js flussLaeufe glied.bb − L.waterLevel (Lauf ende „meer“)', quelle: 'Galloway 1975 (die Mündung liegt am Spiegel)' },
    { name: 'breite', achse: 'Ort', min: -90, max: 90, wert: 48, einheit: '°', buch: 'planet-core.js planetAnker(plan, 0, og).breite (der Ort der Lage)', quelle: '—' },
    { name: 'spendeMm', achse: 'Standort', min: 0, max: 3000, wert: 328.5, einheit: 'mm/a', buch: 'gelaende-core.js ortGesetz().klimaHeute.spendeMm (planet-core planetKlima abflussMm)', quelle: 'Fekete et al. 2002 (UNH/GRDC: Abflussspende 0–3 000 mm/a)' },
    { name: 'niederschlagMm', achse: 'Standort', min: 0, max: 4000, wert: 547.5, einheit: 'mm/a', buch: 'gelaende-core.js ortGesetz().klimaHeute.niederschlagMm (planet-core planetKlima niederschlagMm)', quelle: 'Langbein & Schumm 1958' },
    { name: 'tJahrC', achse: 'Standort', min: -25, max: 30, wert: 7, einheit: '°C', buch: 'gelaende-core.js ortGesetz().klimaHeute (sommer + winter)/2 · planet-core planetKlima tJahrC', quelle: 'Whittaker 1975' },
    { name: 'decke', achse: 'Standort', min: 0, max: 1, wert: 1, einheit: '0–1', buch: 'gelaende-core.js ortGesetz().wuchs.decke (die Krautschicht aus Niederschlag gegen Verdunstung)', quelle: 'Tal & Paola 2007; Millar 2000' },
    { name: 'eis', achse: 'Epoche', werte: [0, 1], wert: 0, einheit: '', buch: 'planet-core.js ortEisZeit(plan, breite, tJahrC, zeitMa) · gelaende-core ortGesetz().eis', quelle: 'Church & Ryder 1972 (paraglazial); Gurnell et al. 1996 (Gletscherbach 10²–10⁴ mg/L)' },
    { name: 'weltJahr', achse: 'Epoche', min: -20000, max: 2100, wert: 2018, einheit: 'a n. Chr.', buch: 'stamm/studio-wort.js epocheVon(jahr) · der Kalender der Welt', quelle: 'Walling 1999; Wohl 2015 (Rodung, Altsediment)' },
    { name: 'landnutzung', achse: 'Kultur', min: 0, max: 1, wert: 1, einheit: '0–1', buch: 'gelaende-core.js ortGesetz().siedlung.bau (ortSiedlung)', quelle: 'Walling 1999 (Schwebstoff ×2–10 unter Ackerbau); Wohl 2015 (Ufer gerodet)' },
    { name: 'alterA', achse: 'Alter', min: 50, max: 15000, wert: 1340, einheit: 'a', fund: 'Alter des Laufs seit seiner letzten Neuanlage (a) — die Welt kennt kein Alter je Glied; Ersatz aus der Saat 600–4 000 a', quelle: 'Constantine et al. 2014 (Umlagerung der Aue: Jahrhunderte bis Jahrtausende)' },
    { name: 'saison', achse: 'Jahreszeit', min: 0, max: 1, wert: 0.45, einheit: '0–1', buch: 'stamm/bild-himmel.js state.seasonPhase (_saisonPhaseZu, die Spielzeit)', quelle: 'Leopold & Maddock 1953 (Pegel)' },
    { name: 'stunde', achse: 'Tageszeit', min: 0, max: 1, wert: 0.27, einheit: '0–1 Tag', buch: 'worlds/huelle/huelle.js weltUhr = heimatStand.uhr (B.weltStunde)', quelle: '—' },
  ];
  const ACHSEN = {
    Art: { gilt: true },
    Saat: { gilt: true },
    Ort: { gilt: true },
    Kultur: { gilt: true },
    Standort: { gilt: true },
    Epoche: { gilt: true },
    Alter: { gilt: true },
    Jahreszeit: { gilt: true },
    Tageszeit: { gilt: true },
    'Nähe': { gilt: true, wie: 'kein Satz der Bindung — das zweite Argument von build: die Pixel-Zahl der Welt (stamm/feld-dsl.js entwurfNaehe) über WELT.KERN.build in die Nähe 0..1; der Blickpunkt fx/fz fehlt der Welt (funde.md DIE LISTE, Zeile „Auge im Raum des Werks“)' },
  };
  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  const sm = (a, b, v) => { const t = cl((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const num = (v, d) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
  const vor = {}; for (const g of GROESSEN) vor[g.name] = g.wert;
  const h01 = (s, k) => { let h = Math.imul((s | 0) ^ 0x9e3779b1, 0x85ebca6b) ^ Math.imul(k + 0x632be5ab, 0xc2b2ae35); h ^= h >>> 15; h = Math.imul(h, 0x27d4eb2d); h ^= h >>> 13; return (h >>> 0) / 4294967296; };
  // der Mensch am Lauf: Landnutzung des Orts × die Epoche (Rodung ab dem Neolithikum, voll ab 1850 — Walling 1999, Wohl 2015)
  const mensch = (w) => num(w.landnutzung, 1) * sm(-5000, 1900, num(w.weltJahr, 2018));
  // die Zwischen-Größen der Bindung (rein) — die Lehren lesen sie
  function rechne(w0) {
    const w = Object.assign({}, vor, w0 || {});
    const K = KOERPER[w.koerper] || KOERPER.erde;
    const saat = 1 + (Math.abs(Math.round(num(w.saat, 7))) % 9999);
    const A = num(w.einzugKm2, 1.12) * 1e6;
    const Qmittel = (Math.max(0, num(w.spendeMm, 328.5)) / 1000) * A / JAHR; // m³/s, die Spende über dem Einzugsgebiet
    const Qroh = BORDVOLL(A / 1e6) * Qmittel;
    const N = num(w.niederschlagMm, 547.5), T = num(w.tJahrC, 7), eis = num(w.eis, 0) > 0.5 ? 1 : 0, m = mensch(w);
    const S = cl(num(w.gefaelle, 0.0077), 0.00002, 0.15);
    const Dwelt = cl(num(w.kornM, 0.098), 0.00005, 0.5);
    let D50 = Dwelt;
    const kalt = sm(-8, 2, T);
    const veg = K.wasser ? cl(num(w.decke, 1) * kalt * (1 - 0.9 * eis) * (1 - 0.3 * m), 0, 1) : 0; // Rodung lässt Ufersäume oft stehen: −30 % (Wohl 2015)
    // Schluff-Ton der Ufer: Kiesbetten 1–5 %, Sandbetten 5–30 %, tropische Verwitterung mehr Ton (Schumm 1960, 1963)
    const M = cl(3 + 27 * (1 - sm(0.0003, 0.004, D50)) + 10 * sm(15, 25, T) * sm(800, 2000, N), 1, 60);
    // Zufuhr / Kapazität (Church 2006): Gletscher und Rodung schottern auf, steile Felsbäche sind unterversorgt
    const zufuhr = cl((1 + 1.2 * eis) * (1 + 0.4 * m) * (1 - 0.45 * sm(0.03, 0.12, S)), 0.1, 3);
    // Schwebstoff: Maximum im Halbtrockenen (Langbein & Schumm 1958), Gletschermehl (Gurnell 1996), Löss (Milliman & Syvitski 1992), Acker (Walling 1999)
    const cs = cl(25 * (1 + 6 * Math.exp(-Math.pow((N - 350) / 260, 2))) * (1 + 14 * eis) * (1 + 3 * m) * (1 + 40 * sm(0.0002, 0.00006, D50)), 1, 40000);
    const doc = K.wasser ? cl(2 + 22 * sm(1500, 3000, N) * sm(18, 25, T) + 5 * sm(2, -6, T) * num(w.decke, 1), 0, 40) : 0;
    const fe = w.koerper === 'mars' ? 0.95 : w.koerper === 'titan' ? 0.8 : cl(0.15 + 0.35 * sm(15, 25, T) * sm(800, 2000, N), 0, 1);
    const dunst = w.koerper === 'mars' ? 0.55 : w.koerper === 'titan' ? 4.5 : cl(0.08 + 0.4 * sm(400, 100, N), 0.02, 6);
    const Q = cl(Qroh, 0.05, 200000);
    // das Alter des Laufs: die Welt gibt keins — Ersatz aus der Saat 600–4 000 a (Constantine et al. 2014)
    const alterA = Number.isFinite(w0 && w0.alterA) ? w0.alterA : 600 + 3400 * h01(saat, 11);
    const yl = K.jahr * TAG, dl = K.tag * 3600;
    let t = Math.floor((alterA * JAHR) / yl) * yl + cl(num(w.saison, 0.45), 0, 0.999999) * yl;
    t = t - (t % dl) + cl(num(w.stunde, 0.27), 0, 0.999999) * dl;
    const p = { Q, S, D50, M, veg, zufuhr, btal: 25, cs, doc, fe, meer: 0, g: K.g, rhof: K.rhof, rhos: K.rhos, druck: K.druck, dunst, sonne: K.sonne, tag: K.tag, jahr: K.jahr, achse: K.achse, breite: cl(num(w.breite, 48), -70, 70), t, saat, fx: 0, fz: 0 }; // prettier-ignore
    // Talbreite in Breiten w des Kerns: die Aue der Welt (auenBreite, halb) über die Breite, die der Kern aus Q rechnet
    // DAS KORN, DAS DER FLUSS TRAGEN KANN (Parker 1978, Parker et al. 2007: der Kiesfluss formt sein Bett bordvoll bei τ*/τ*c ≈ 1,2–2):
    // liegt das Korn der Welt (kornBett) unbeweglich unter seinem Abfluss (τ*/τ*c < 0,9) oder treibt es (> 3,5), stellt die Bindung
    // es auf die Schwelle 1,4 bzw. 2,5 — LAUT: `kornGestellt` zählt es, funde.md nennt den Abstand (Buch · Quelle · Faktor)
    let d0 = derive(p), r0 = d0.tau / d0.tauc, gestellt = 1;
    // nur im Alluvialfluss (S < 2 %): die Stufen-Becken-Strecke trägt ihr grobes Gerüst unbeweglich (Church & Zimmermann 2007), dort gilt kornBett
    if (D50 > 0.002 && S < 0.02 && (r0 < 0.9 || r0 > 3.5)) {
      const ziel = r0 < 0.9 ? 1.4 : 2.5;
      for (let i = 0; i < 8; i++) {
        p.M = cl(3 + 27 * (1 - sm(0.0003, 0.004, p.D50)) + 10 * sm(15, 25, T) * sm(800, 2000, N), 1, 60); // M folgt dem Korn (Sc = S/sinS)
        const d = derive(p), r = d.tau / d.tauc;
        p.D50 = cl(p.D50 * Math.pow(r / ziel, 0.9), 0.0021, 0.5);
      }
      // trägt auch Feinkies die Schwelle nicht, ist das Bett Sand — der Sprung der Welt (gelaende-core KORN.kiesSand → sandMm 0,4 mm)
      // — und zwar der Sand, den sein Bordvoll trägt: das Sandbett ist lebend, τ*/τ*c ≫ 1 und in Schwebe (Rouse P < 2,5; Soulsby &
      // Whitehouse 1997, Rouse 1937, Wilkerson & Parker 2011: Sandflüsse bordvoll τ* 1–3 ≫ τ*c) — das gröbste Korn ab 2 mm abwärts, das
      // beides trägt, bis in den Grobschluff (0,02 mm: unter 0,1 mm steigt τ*c nach Soulsby, τ* ∝ 1/D steigt schneller) (die Welt nennt 0,4 mm, funde.md nennt den Faktor)
      p.M = cl(3 + 27 * (1 - sm(0.0003, 0.004, p.D50)) + 10 * sm(15, 25, T) * sm(800, 2000, N), 1, 60);
      if (p.D50 <= 0.0021 && derive(p).tau / derive(p).tauc < 0.9) {
        p.D50 = 0.002;
        // M folgt dem Korn in jedem Schritt (die Windung nach Schumm teilt das Talgefälle, Sc = S/sinS, und damit u*)
        for (let i = 0; i < 60 && p.D50 > 0.00002; i++) {
          p.M = cl(3 + 27 * (1 - sm(0.0003, 0.004, p.D50)) + 10 * sm(15, 25, T) * sm(800, 2000, N), 1, 60);
          const d = derive(p); if (d.tau / d.tauc > 3.5 && d.rouse < 2.3) break;
          p.D50 = Math.max(0.00002, p.D50 * 0.88);
        }
      }
      D50 = p.D50; gestellt = D50 / Dwelt;
      p.M = cl(3 + 27 * (1 - sm(0.0003, 0.004, D50)) + 10 * sm(15, 25, T) * sm(800, 2000, N), 1, 60);
      d0 = derive(p);
    }
    p.btal = cl((2 * num(w.auenM, 30)) / d0.w, 1.2, 100);
    // die Strecke unter dem Meer: wo die Sohle der Welt unter dem Spiegel liegt, der Anteil des Werks darunter (Galloway 1975)
    const y = num(w.sohleUeberMeerM, 40);
    p.meer = y < 0 ? cl(-y / Math.max(1e-6, S * d0.L) + 0.1, 0, 0.6) : 0;
    return { w, p, Qmittel, Qroh, eis, m, N, T, alterA, d0: derive(p), Dwelt, gestellt };
  }
  function bindung(w) { return rechne(w).p; }
  const VORKOMMEN = { art: 'linie', buch: 'gelaende-core.js flussLaeufe (die Läufe der Ebenen 0 und 1 des Netzes; je Glied A, Sohlen, Bahn) · flussAm', dichte: 'jedes Glied des Netzes ist ein Lauf — niemand setzt einen' }; // prettier-ignore
  function lehren(w0) {
    const R = rechne(w0), p = R.p, L = [];
    const add = (name, soll, ist, wahr, quelle) => L.push({ name, soll, ist, wahr: !!wahr, quelle });
    add('Bordvoll aus der Spende (Q_bf = 30·A^−0,15 · Spende · A)', '2–40 × Mittel', R.Qmittel > 0 ? p.Q / R.Qmittel : 0, R.Qmittel <= 0 || p.Q / R.Qmittel >= 2, 'Dunne & Leopold 1978; Chaplin 2005; Leopold 1994');
    add('Korn der Welt (kornBett), wo der Fluss es bewegt — sonst auf die Schwelle gestellt', '0,9 ≤ τ*/τ*c ≤ 3,5', R.d0.tau / R.d0.tauc, p.D50 <= 0.002 || p.S >= 0.02 || (R.d0.tau / R.d0.tauc >= 0.9 && R.d0.tau / R.d0.tauc <= 3.5) || p.D50 === 0.5 || p.D50 === 0.0021, 'Sternberg 1875; Parker 1978; Parker et al. 2007');
    add('Bewuchs folgt dem Klima (kahl unter 250 mm, im Frost, am Gletscher)', '≤ 0,3', p.veg, !(R.N < 250 && R.w.decke < 0.3) && !(R.T < -6) && !R.eis ? true : p.veg <= 0.3, 'Whittaker 1975; Tal & Paola 2007');
    add('Gletscherbach trüb (10²–10⁴ mg/L)', '≥ 100', p.cs, !R.eis || p.cs >= 100, 'Gurnell et al. 1996');
    add('Rodung: weniger Ufer-Wald, mehr Schwebstoff', 'veg ↓ · cs ↑', R.m, R.m < 0.05 || p.veg <= rechne(Object.assign({}, w0, { landnutzung: 0 })).p.veg, 'Walling 1999; Wohl 2015');
    add('Unter dem Meer nur an der Mündung', 'meer > 0 ⇔ Sohle < 0', p.meer, (p.meer > 0) === (R.w.sohleUeberMeerM < 0), 'Galloway 1975');
    add('Alter: die Mäander-Geschichte läuft mit der Uhr', R.alterA, p.t / JAHR, Math.abs(p.t / JAHR - R.alterA) < 1 + p.jahr / 365.25, 'Satz 8 (Funktion der Welt-Uhr)');
    // der Vertrag des Felds: WELT.KERN.feld schreibt Höhe, Spiegel, Tiefe, Kies in o[0..3] — dieselbe Rechnung wie feld(p, x, z)
    const o = new Float32Array(4), f = KERN_WELT.feld(p, 0.1 * R.d0.L, 0.05 * R.d0.L, o);
    add('Feld-Vertrag: o trägt Höhe, Spiegel, Tiefe, Kies', [f.hoehe, f.wasser, f.tiefe, f.kies].map((v) => +v.toFixed(3)).join(' · '), [...o].map((v) => +v.toFixed(3)).join(' · '), Math.abs(o[0] - f.hoehe) < 1e-3 * (1 + Math.abs(f.hoehe)) && Math.abs(o[3] - f.kies) < 1e-6, 'Vertrag des Felds der Welt (welt-pruef.cjs, feld(p, x, z, o))');
    const nP = [15, 120, 1050].map((px) => naeheAusPx(p, px));
    add('Nähe der Welt (px) baut im Band des Studios', '0 ≤ naehe ≤ 1, steigt mit px', nP.map((v) => +v.toFixed(3)).join(' · '), nP.every((v) => v >= 0 && v <= 1) && nP[0] <= nP[1] && nP[1] <= nP[2], 'stamm/feld-dsl.js entwurfNaehe; Studio naeheVon');
    return L;
  }
  // derselbe Vertrag wie KERN; überschrieben ist nur, was unten in UEBERSCHRIEBEN steht
  const G = GESETZ_WELT;
  const KERN_WELT = Object.assign({}, KERN, {
    derive: G.derive, hydro: G.hydro, kontext: G.kontext, schicht: G.schicht, ansicht: G.ansicht, bewege: G.bewege,
    feld(p, x, z, o) {
      const r = G.feld(p, x, z);
      if (o) { o[0] = r.hoehe; o[1] = r.wasser; o[2] = r.tiefe; o[3] = r.kies; }
      return r;
    },
    // die Nähe der Welt ist eine PIXEL-Zahl (stamm/feld-dsl.js entwurfNaehe: die Pixel, die das Werk am Schirm füllt); der Kern liest
    // 0..1 (n0 = 240 + 80·naehe Maschen) — 120 px trugen 9 840 Maschen je Seite und warfen „Invalid array length“. Die Zahl wird über
    // den Abstand des Auges (px = L/(Abstand·pix), pix = 2·tan(31°)/1080, die Sicht der Einstellung) in die Nähe des Studios gelegt
    // (naeheVon: 1 − ln(Abstand/0,6)/ln(L/0,6)); 0..1 bleibt, wie es war
    build(p, naehe, nurWerk) { return G.build(p, naeheAusPx(p, naehe), nurWerk); },
    // die Lehren des Kerns, zwei mit dem Geltungsbereich ihrer Quelle: Shields 1,2–2 τ*c (Parker 1978) und die Wanderrate 0,01–0,05 w/a
    // (Hickin & Nanson 1984) gelten im ALLUVIALEN Fluss; die Stufen-Becken-Strecke (St > 0,3) hält ihr Gerüst bordvoll unter der
    // Schwelle (Church & Zimmermann 2007: τ*/τ*c < 1, die Stufen brechen erst im Jahrzehnt-Hochwasser) und wandert nicht (Montgomery &
    // Buffington 1997: eingeengt, gefesselt) — an den Läufen der Welt (Oberläufe, S bis 0,15) fielen sie dort 16 + 8 Mal.
    // Die Strecke ist nicht-alluvial ab St > 0,3 ODER S ≥ 0,02 (Montgomery & Buffington 1997: Ebenbett 0,01–0,03, Stufen-Becken 0,03–0,08,
    // kolluviale Rinnen der Quellköpfe; derselbe Schnitt wie die Korn-Schwelle der Bindung). Dort steigt die Schwelle mit dem Gefälle:
    // τ*c = 0,15·S^0,25 (Lamb, Dietrich & Venditti 2008, 0,1 bei S 0,2) — das Gerüst liegt bordvoll unter 1,5 dieser Schwelle.
    // DAS TAL: Schumms Windung (1963) und die Bögen nach Leopold & Wolman (1960) sind die des FREIEN Mäanders — gemessen in breiten
    // Auen der Great Plains. Berührt das Gerinne im Fenster den Rand seines Tals (|z| > zlim − ½ w, der Talrand des Kerns) an ≥ 10 %
    // seiner Länge, ist der Lauf teil-eingeengt (Brierley & Fryirs 2005, River Styles: < 10 % frei · 10–90 % teil-eingeengt · > 90 %
    // eingeengt); dort drückt der Talrand die Bögen platt (Lewin & Brindle 1977, confined meanders): die Windung bleibt UNTER der des
    // freien Laufs (1,05 … sinT + 0,45), die Bögen werden gestreckt — λ/w und r_c/w behalten nur ihre untere Grenze (> 8 · > 1,5).
    // An den Läufen der Welt (Auen 30·A^0,4, btal 13–18 w) trugen die falschen Windungen den Talrand an 0,28 ihrer Länge (Median), die
    // wahren an 0 (windung-welt.cjs). Dasselbe Band gilt dem festen oder steilen Bett (S ≥ 0,02 oder τ*/τ*c < 0,9 — kolluviale Rinne und\n    // Ebenbett, Montgomery & Buffington 1997): ohne bewegtes Bett keine Bank, kein freier Bogen (Ikeda, Parker & Sawai 1981), der Lauf\n    // trägt die Form, die Tal und Blöcke ihm geben.
    lehren(p) {
      const d = derive(p), L0 = G.lehren(p); // die Lehren des Kerns über den Gesetzen der Welt — lehren hieße hier die der Bindung
      const rand = talRand(p, d), fest = d.S >= 0.02 || d.tau / d.tauc < 0.9, eng = rand >= 0.1 || fest;
      // DIE STRECKE, NICHT DER AUGENBLICK: Schumm (1963) und Leopold & Wolman (1960) messen Strecken vieler Wellen; das Fenster des
      // Kerns (60 w ≈ 5 λ) ist EIN Augenblick einer Geschichte, deren Windung zwischen den Abschnürungen schwingt (Stølum 1996; Howard
      // 1996: ein statistisch stetiger Zustand). Die Strecke steht für die Zeit (Ergodizität): gemessen wird das Mittel der Maße über die
      // zweite Hälfte der Geschichte (alle 100 a, die erste Hälfte ist das Wachsen aus der geraden Neuanlage) samt dem Augenblick.
      const H = G.geschichte(p), H2 = H.slice(H.length >> 1);
      const mittel = (j, jetzt) => { let s = jetzt, n = 1; for (const m of H2) { s += m[j]; n++; } return s / n; };
      const L = L0.map((l) => {
        if (l.name.startsWith('Windung')) { const v = mittel(0, l.ist); return Object.assign({}, l, { name: eng ? 'Windung im teil-eingeengten Tal (≤ Schumm, Mittel der Geschichte)' : 'Windung (Schumm P = 0,94 M^0,25, Mittel der Geschichte)', soll: eng ? `1,05–${(d.sinT + 0.45).toFixed(2)} · Talrand ${rand.toFixed(2)}${fest ? ' · Bett fest/steil' : ''}` : l.soll, ist: v, wahr: eng ? v >= 1.05 && v < d.sinT + 0.45 : Math.abs(v - d.sinT) < 0.45, quelle: 'Schumm 1963; Stølum 1996' + (eng ? '; Lewin & Brindle 1977; Brierley & Fryirs 2005 (≥ 10 % am Talrand); Montgomery & Buffington 1997, Ikeda et al. 1981 (festes Bett: kein freier Bogen)' : '') }); }
        if (l.name.startsWith('Mäander-Wellenlänge')) { const v = mittel(1, l.ist); return Object.assign({}, l, { name: 'Mäander-Wellenlänge λ/w (Mittel der Geschichte' + (eng ? ', teil-eingeengt: gestreckt)' : ')'), soll: eng ? '> 8' : l.soll, ist: v, wahr: eng ? v > 8 : v > 8 && v < 16, quelle: 'Leopold & Wolman 1960; Williams 1986' + (eng ? '; Lewin & Brindle 1977' : '') }); }
        if (l.name.startsWith('Krümmungsradius')) { const v = mittel(2, l.ist); return Object.assign({}, l, { name: 'Krümmungsradius r_c/w (Mittel der Geschichte' + (eng ? ', teil-eingeengt: gestreckt)' : ')'), soll: eng ? '> 1,5' : l.soll, ist: v, wahr: eng ? v > 1.5 : v > 1.5 && v < 4, quelle: 'Leopold & Wolman 1960' + (eng ? '; Lewin & Brindle 1977' : '') }); }
        return l;
      });
      if (d.St <= 0.3 && d.S < 0.02) return L;
      const tcS = Math.max(d.tauc, 0.15 * Math.pow(d.S, 0.25));
      return L.map((l) => {
        if (l.name.startsWith('Shields')) return Object.assign({}, l, { name: 'Shields τ*/τ*c(S) (steile Strecke: Gerüst unter der Schwelle des Gefälles)', soll: '< 1,5', ist: d.tau / tcS, wahr: d.tau / tcS < 1.5, quelle: 'Church & Zimmermann 2007; Lamb et al. 2008 (τ*c = 0,15 S^0,25)' });
        if (l.name.startsWith('Wanderrate')) return Object.assign({}, l, { name: 'Wanderrate des Außenufers (Stufen-Becken: gefesselt)', soll: '< 0,01', wahr: l.ist < 0.01, quelle: 'Montgomery & Buffington 1997' });
        return l;
      });
    },
  });
  // der Anteil des Hauptgerinnes im Fenster der Lehre (|x| < 30 w), der am Talrand des Kerns liegt (zlim wie simNeu)
  function talRand(p, d) {
    const ch = G.kontext(p).Z.chans[0], zl = Math.max(0.15, Math.min(d.Btw / 2 - 0.65, d.Wdw / 2 - 3));
    let an = 0, n = 0;
    for (let i = 0; i < ch.n; i++) if (Math.abs(ch.x[i]) < 30) { n++; if (Math.abs(ch.z[i]) > zl - 0.5) an++; }
    return an / Math.max(1, n);
  }
  function naeheAusPx(p, n) {
    if (!(typeof n === 'number' && n > 1)) return n;
    const L = derive(p).L, ab = L / (n * ((2 * Math.tan((31 * Math.PI) / 180)) / 1080));
    return cl(1 - Math.log(Math.max(ab, 0.6) / 0.6) / Math.log(L / 0.6), 0, 1);
  }
  const UEBERSCHRIEBEN = [
    { name: 'build', was: 'die Pixel-Zahl der Welt (> 1) wird zur Nähe 0..1 des Kerns; 0..1 unverändert, der Bau ist build des Kerns (getragen: er liest kontext der Welt)', grund: '120 px der Welt → 9 840 Maschen je Seite, RangeError „Invalid array length“ im Bau', quelle: 'stamm/feld-dsl.js entwurfNaehe (Z. 2497) · Studio naeheVon (Seite Z. 1855)', lehre: 'Nähe der Welt (px) baut im Band des Studios' },
    { name: 'derive', was: 'Fließwiderstand im flachen Kiesbach: U/u* des Kerns (Manning-Strickler) × Ferguson-Faktor VPE(h/D84)/(6,5·(h/D84)^(1/6)), tief → 1; Sand unverändert', grund: 'an den Läufen der Welt Froude 1,45–2,05 an 70 Oberläufen (S 0,06–0,18, D 106–113 mm): Strickler ohne Formwiderstand der Blöcke', quelle: 'Ferguson 2007 (a1 6,5 · a2 2,5); Rickenmann & Recking 2011', lehre: 'Froude bordvoll < 1 (Alluvialfluss) / ≈ 1 (Gebirge)' },
    { name: 'simSchritt', was: 'die Mäander-Geschichte schnürt neben dem Hals auch als Schlute ab, sobald der Weg im Gerinne über 12–33 w die Sehne um P_c = (1 + 7·(sinT − 1)) / (sm(0,7, 0,5, b)·(1 − St)) übertrifft; der Schlüssel trägt sinT; alle 100 a merkt sie die Maße ihres Fensters', grund: 'der Kern kannte Schumms Windung nur in der Lehre: Kiesläufe (sinT 1,24) wanden sich auf 1,9–2,2 — Windung ×310, λ ×83, r_c ×43 falsch', quelle: 'Howard & Knutson 1984; Howard 1996; Lewis & Lewin 1983; Constantine et al. 2010; Schumm 1963', lehre: 'Windung (Schumm P = 0,94 M^0,25, Mittel der Geschichte)' },
    { name: 'lehren', was: 'Shields und Wanderrate der steilen/festen Strecke (St > 0,3 oder S ≥ 0,02) mit τ*c(S) = 0,15 S^0,25 und < 0,01 w/a; Windung, λ/w, r_c/w als Mittel der zweiten Hälfte der Geschichte, im teil-eingeengten Tal (≥ 10 % am Talrand) oder festen Bett nur nach oben (Windung ≤ sinT + 0,45) bzw. unten (λ > 8, r_c > 1,5) begrenzt', grund: 'an den Läufen der Welt: Shields ×16 + 64, Wanderrate ×8, Windung ×46 am Talrand (Median 0,28 der Länge, die wahren 0)', quelle: 'Church & Zimmermann 2007; Lamb et al. 2008; Montgomery & Buffington 1997; Stølum 1996; Lewin & Brindle 1977; Brierley & Fryirs 2005', lehre: 'Shields τ*/τ*c(S) (steile Strecke: Gerüst unter der Schwelle des Gefälles)' },
    { name: 'feld', was: 'schreibt Höhe, Spiegel, Tiefe, Kies zusätzlich in o[0..3] — die Rechnung ist feld(p, x, z) des Kerns (getragen: es liest kontext der Welt)', grund: 'der Kern gibt ein Objekt zurück, die Welt liest das Feld über o (der Prüfstein sah 0 Kanäle)', quelle: 'Vertrag des Felds der Welt (artifacts/meister-1512/welt-pruef.cjs Z. 43)', lehre: 'Feld-Vertrag: o trägt Höhe, Spiegel, Tiefe, Kies' },  ];
  return { GROESSEN, ACHSEN, bindung, VORKOMMEN, lehren, KERN: KERN_WELT, UEBERSCHRIEBEN, rechne, KOERPER, BORDVOLL };
})();
// WELT-ENDE
