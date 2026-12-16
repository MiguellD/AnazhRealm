// WELT-ANFANG
// =====================================================================================================
//  DAS MOOS IN DER WELT — der Block des Ergänzers (Glied 3, artifacts/meister-1512/ergaenzer.md, 16.12.). Der Block des Entwerfers
//  oben bleibt byte-gleich. Das Moos ist eine FLÄCHE: es steht auf Fels, Rohboden, Torf, Waldboden und Rinde, wo Feuchte, Licht und
//  Grund es tragen, und niemand setzt es. Wo es steht, rechnet die Welt schon (gelaende-core `moosDeckung` × `moosKlima`: de Martonne
//  aus Niederschlag und Wärme, Schatten des Nordhangs, Steile) — das LIEST das Vorkommen. Was am Ort wächst (Art, Zuwachs, Form, Torf)
//  rechnet der Kern aus den Ursachen, die die Bindung aus den Büchern der Welt zieht: Klima (planet-core `planetKlima`), Wind
//  (phyto-wetter `wetterFeldAm`), Kronendach (planet-core `planetOrt().wuchs.wald`), Höhe und Schwere (planet-core). Was die Welt nicht
//  gibt (Grund, Luftfeuchte, Alter der Fläche, Bodendruck), steht als `fund` und wird bis dahin rein aus Saat und Klima im Band der
//  Literatur abgeleitet. Bult und Moosbank heben den Boden bis 3,4 m: sie sind GELÄNDE (zweite Art des Vorkommens, `feld` → o[0]).
// =====================================================================================================
const KERN = { PARAMETER: Object.keys(PARAMETER).map((k) => Object.assign({}, PARAMETER[k], { name: k, titel: PARAMETER[k].name })), TYPEN, ANSICHTEN, derive, feld, build, zeichne, bewege, lehren, wetter, einstellung, erklaere, JAHR, TAG, STUNDE }; // prettier-ignore
const WELT = (() => {
  const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
  const hh = (id, k) => h01(Math.round(Number(id) || 0), k, 4711);                 // Saat → [0,1), je Gesetz ein Kanal k (h01 des Kerns)
  const logU = (lo, hi, u) => Math.exp(Math.log(lo) + (Math.log(hi) - Math.log(lo)) * u);
  const GRUENDE = ['fels', 'rohboden', 'torf', 'waldboden', 'rinde'];
  // DAS RINDENMOOS (die Art der Rinde; keiner der Typen des Entwerfers wächst epiphytisch): Hypnum cupressiforme — kriechend-pleurokarp,
  // Blätter 1–2 mm sichelförmig, Rasen 1–3 cm, Kapseln häufig (Smith 2004, The Moss Flora of Britain and Ireland, 2. Aufl., S. 868 f.;
  // Zuwachs 10–20 mm/a, Glime Kap. 5). Wuchswinkel 55° (unter der Etagen-Schwelle 42–72° des Kerns: kriechend, nicht bogig).
  const RINDENMOOS = { _art: 'Hypnum cupressiforme — Zypressen-Schlafmoos, kriechende Decken auf Rinde und Fels', zuwachs: 14, aufrichtung: 55, verzweigung: 6, blattlaenge: 1.5, schlankheit: 3.5, glashaar: 0, dichte: 25, seta: 15, fruchtrate: 0.15 }; // prettier-ignore
  const ERBE = ['zuwachs', 'aufrichtung', 'verzweigung', 'blattlaenge', 'schlankheit', 'glashaar', 'dichte', 'seta', 'fruchtrate'];
  // DIE ART AM ORT (rein): welcher Typ auf welchem Grund in welchem Klima — Glime (Bryophyte Ecology, Kap. 4 Adaptive Strategies, Kap. 9
  // Light; 2017); Smith 2004; Mägdefrau 1982 (Wuchsformen). Auf einem anderen Himmelskörper (g < 9 m/s²) S. caninervis, das einzige
  // Moos mit gemessener Mars-Duldung (Li et al. 2024, The Innovation 5:100745) — unter 3 kPa wächst es nicht (der Kern: fP = 0).
  //  torf: T < 0 °C und P < 800 mm → Moosbank (Chorisodontium, maritime Antarktis, Fenton 1980) · P ≥ 700 mm und RF ≥ 80 % →
  //  Sphagnum (Rydin & Jeglum 2013, The Biology of Peatlands: Hochmoor ab ≈ 700 mm/a) · sonst Polytrichum commune (Heide, trockener Torf)
  //  · waldboden: T < 10 °C → Hylocomium (boreal, Tamm 1953) · sonst Polytrichum formosum (Smith 2004) · fels: Trockenheit P/PET < 0,3
  //  → Syntrichia (Wüsten-Kruste) · Licht ≥ 70 % → Grimmia (Silikat-Fels in der Sonne) · sonst Ceratodon · rohboden: P/PET < 0,3 →
  //  Syntrichia · sonst Ceratodon (Pionier auf Brand- und Rohboden) · rinde: Hypnum cupressiforme.
  function typVon(grund, P, T, RH, licht, ai, g) {
    if (g < 9) return 'Wüstenmoos';
    if (grund === 'torf') return T < 0 && P < 800 ? 'Moosbank' : P >= 700 && RH >= 80 ? 'Torfmoos' : 'Haarmützenmoos';
    if (grund === 'waldboden') return T < 10 ? 'Etagenmoos' : 'Haarmützenmoos';
    if (grund === 'fels') return ai < 0.3 ? 'Wüstenmoos' : licht >= 70 ? 'Kissenmoos' : 'Hornzahnmoos';
    if (grund === 'rohboden') return ai < 0.3 ? 'Wüstenmoos' : 'Hornzahnmoos';
    return 'Rindenmoos';
  }
  // der Grund des Orts, solange die Welt keinen trägt (FUND): aus Klima und Saat — Torf, wo das Moor wächst (P ≥ 700 mm, T ≤ 12 °C,
  // Rydin & Jeglum 2013), Waldboden unter geschlossenem Kronendach, Fels und Rohboden sonst, Rinde zu einem Fünftel im Wald
  function grundErsatz(v, wald, u) {
    if (v.niederschlagMm >= 700 && v.tJahrC <= 12 && u < 0.35) return 'torf';
    if (wald > 0.5) return u < 0.55 ? 'waldboden' : u < 0.75 ? 'rinde' : u < 0.9 ? 'rohboden' : 'fels';
    return u < 0.55 ? 'fels' : 'rohboden';
  }
  // DAS ALTER DER FLÄCHE (FUND: die Welt trägt keine Zeit seit der Freilegung): log-gleich aus der Saat im Band des Grunds —
  // Rohboden 1–30 a (Ceratodon nach Brand, Glime Kap. 4: Pionier in 1–3 a) · Fels 5–200 a (Grimmia-Polster wachsen 1–3 mm/a, Kissen
  // 2–5 cm: Jahrzehnte, Smith 2004) · Waldboden 10–150 a (Hylocomium-Decken, Tamm 1953; Callaghan et al. 1997) · Rinde 5–80 a (das
  // Alter der Borke) · Torf 20–2 000 a (Bult: Rydin & Jeglum 2013 — Bulte und Schlenken eines Hochmoors bestehen Jahrhunderte bis Jahrtausende), die Moosbank 500–5 500 a (Fenton 1980; Björck et al. 1991)
  const ALTER = { rohboden: [1, 30], fels: [5, 200], waldboden: [10, 150], rinde: [5, 80], torf: [20, 2000], bank: [500, 5000] };
  const GROESSEN = [
    { name: 'grund', achse: 'Art', werte: GRUENDE, wert: 'fels', fund: 'der Grund der Fläche (Fels · Rohboden · Torf · Waldboden · Rinde): die Welt trennt nur Fels und Erde (gelaende-core felsStoff/moosErde), kein Moor, keine Rinde; bis dahin aus Klima und Saat (grundErsatz)', quelle: 'Glime 2017 Kap. 4; Smith 2004; Mägdefrau 1982 — wählt mit dem Klima den Typ (typVon)' },
    { name: 'ortSaat', achse: 'Saat', einheit: '–', min: 1, max: 9999, wert: 12, buch: 'stamm/feld-dsl.js _bauSame (die Saat des Orts)', quelle: 'Saat der Kolonie: Gründer, Regen-Kalender, freie Variation der Erbe im Band der Art (±15 %)' },
    { name: 'niederschlagMm', achse: 'Standort', einheit: 'mm/a', min: 30, max: 4000, wert: 950, buch: 'planet-core.js planetKlima .niederschlagMm', quelle: 'Mojave 100 mm … Hoh 3 500 mm (Kern PARAMETER niederschlag)' },
    { name: 'tJahrC', achse: 'Standort', einheit: '°C', min: -20, max: 28, wert: 9, buch: 'planet-core.js planetKlima .tJahrC (die Luft am Ort, in seiner Höhe)', quelle: 'Kern PARAMETER temperatur (Signy −2 … Tropen 26 °C)' },
    { name: 'tSommerC', achse: 'Standort', einheit: '°C', min: -40, max: 40, wert: 17, buch: 'planet-core.js planetKlima .tSommerC (der Jahresgang der Welt)', quelle: 'die Temperatur der Wuchszeit: Moos wächst in der Schneeschmelze und im Sommer (Longton 1988, Biology of Polar Bryophytes)' },
    { name: 'tWinterC', achse: 'Standort', einheit: '°C', min: -50, max: 30, wert: 1, buch: 'planet-core.js planetKlima .tWinterC (der Jahresgang der Welt)', quelle: 'wie tSommerC' },
    { name: 'nebel', achse: 'Standort', einheit: '0..1', min: 0, max: 1, wert: 0, buch: 'planet-core.js planetKlima .nebel', quelle: 'Nebelhäufigkeit hebt die Luftfeuchte (Nebelwald 90–98 %, Kern PARAMETER luftfeuchte)' },
    { name: 'rhPct', achse: 'Standort', einheit: '%', min: 0, max: 100, wert: 0, fund: 'relative Luftfeuchte im Jahresmittel: die Welt trägt keine (planetKlima .feuchte ist die Feuchte der Luftmasse, keine RF); bis dahin aus dem Trockenheitsindex P/PET (petMm der Welt) und dem Nebel', quelle: 'New et al. 2002 (CRU CL 2.0, Clim. Res. 21:1): Wüste 25–35 %, gemäßigt feucht 75–85 %, Nebelwald 90–98 %' },
    { name: 'windMs', achse: 'Standort', einheit: 'm/s', min: 0, max: 15, wert: 4, buch: 'phyto-wetter.js wetterFeldAm(...).wind × WIND_FELD.sturmMS × windProfil(2), Mittel über das Jahr (24 Stichzeiten; Heimat 4,5 m/s)', quelle: 'Wind in 2 m (Kern PARAMETER wind; im Polster ≈ 0, Monteith & Unsworth 2013)' },
    { name: 'wald', achse: 'Standort', einheit: '0..1', min: 0, max: 1, wert: 0.3, buch: 'planet-core.js planetOrt().wuchs.wald (pflanzenDeckung)', quelle: 'Kronendach → Lichtgenuss I/I0 = (1 − D) + D·e^(−k·LAI), k 0,5, LAI 5 (Monsi & Saeki 1953; Bréda 2003, J. Exp. Bot. 54:2403: LAI 3–7)' },
    { name: 'nord', achse: 'Standort', einheit: '0..1', min: 0, max: 1, wert: 0, buch: 'gelaende-core.js moosDeckung(fe, km, nord, ny) — nord = max(0, −n_z)', quelle: 'Nordhang: der direkte Strahl im Jahresmittel auf 30° Nord bei 50° Breite ≈ die Hälfte der Ebene (Oke 1987, Boundary Layer Climates, Tab. 5.1) → Licht × (1 − 0,5·nord)' },
    { name: 'hoeheM', achse: 'Ort', einheit: 'm', min: 0, max: 6000, wert: 300, buch: 'planet-core.js planetKlima .hoeheKm × 1000', quelle: 'Luftdruck nach der Standard-Atmosphäre, Skalenhöhe 8 434 m (U.S. Std. Atm. 1976)' },
    { name: 'g', achse: 'Ort', einheit: 'm/s²', min: 1.62, max: 9.81, wert: 9.81, buch: 'planet-core.js planetPlan(...).koerper.g', quelle: 'Schwere: Tropfen, Knickhöhe, Spiralwuchs (Kern PARAMETER schwere)' },
    { name: 'bodenDruckKPa', achse: 'Ort', einheit: 'kPa', min: 0.6, max: 101.3, wert: 101.3, fund: 'Bodendruck des Himmelskörpers: plan.koerper trägt keinen (wie Vulkan B); bis dahin der der Erde', quelle: 'Mars 0,6 · Erde 101,3 kPa (Kern PARAMETER druck; Paul & Ferl 2006)' },
    { name: 'alterA', achse: 'Alter', einheit: 'a', min: 0, max: 5500, wert: 0, fund: 'Alter der Fläche (Zeit seit Freilegung, Brand, Fall der Borke, Beginn des Bults): die Welt trägt keines; bis dahin log-gleich aus der Saat im Band des Grunds (ALTER)', quelle: 'Glime 2017 Kap. 4; Tamm 1953; Rydin & Jeglum 2013; Fenton 1980 (Bank 5 350 a; die Uhr des Kerns reicht bis 1,6e11 s = 5 070 a, das Band endet bei 5 000 a)' },
    { name: 'saison', achse: 'Jahreszeit', einheit: '0..1', min: 0, max: 1, wert: 0.25, buch: 'stamm/bild-himmel.js state.seasonPhase (0 = Frühlingspunkt wie planet-core planetKlima saison)', quelle: 'Jahresgang des Zuwachses und der Sporophyt-Jahrgang (Kern jahresIntegral, sporophyt): t des Kerns beginnt am 21. März' },
    { name: 'stunde', achse: 'Tageszeit', einheit: '0..1 Tag', min: 0, max: 1, wert: 0.5, buch: 'worlds/huelle/huelle.js weltUhr = heimatStand.uhr (B.weltStunde)', quelle: 'Tau 03:00–07:30, Regen und Trocknung je Stunde (Kern wetter): die Ortszeit des Kerns ist (t/3600 + 6) mod 24' },
  ];
  const ACHSEN = {
    Art: { gilt: true },
    Saat: { gilt: true },
    Ort: { gilt: true },
    Kultur: { gilt: false, grund: 'kein Gesetz der Form liest eine Kultur: das Moos wächst, wo Wasser, Licht und Grund es tragen; der gepflegte Moosgarten (Kyoto, Saihō-ji) ist ein Ort mit Pflege, keine andere Form — er käme über den Grund und das Alter, nie über eine Achse der Kultur' },
    Standort: { gilt: true },
    Epoche: { gilt: false, grund: 'das Moos ist seit ≈ 470 Ma dasselbe Gesetz (Goffinet & Shaw 2009); die Menschen-Epoche ändert seine Form nicht — die Schwefel-Zeit (1850–1980) leerte Rinde und Stadt (Gilbert 1970), das ist Vorkommen (Dichte), kein Glied der Form: Zeile der LISTE' },
    Alter: { gilt: true },
    Jahreszeit: { gilt: true },
    Tageszeit: { gilt: true },
    'Nähe': { gilt: true, weg: 'build(p, naehe, nurWerk, auge) — das zweite Argument des Vertrags; ohne Auge setzt WELT.KERN.build das Budget am Schirm (Überschreibung)' },
  };
  const wert = (w, g) => (w && w[g.name] !== undefined && w[g.name] !== null && w[g.name] !== '' ? w[g.name] : g.wert);
  const PET = (t) => 400 + 45 * (t > 0 ? t : 0);                                  // planet-core petMm, dieselbe Zahl (Fund: nicht exportiert)
  // RF aus P/PET und Nebel (FUND-Ersatz): 25 % in der Wüste (P/PET 0,05) · 67 % bei 1 · 80 % bei 2 · + bis 15 % im Nebel (New et al. 2002)
  const rhAus = (P, T, nebel) => clamp(25 + 60 * (1 - Math.exp(-1.2 * P / PET(T))) + 15 * clamp(nebel, 0, 1), 15, 100);
  const LAI_WALD = 5, K_LICHT = 0.5;
  function satz(w) {
    const v = {}; for (const g of GROESSEN) v[g.name] = wert(w, g);
    const id = Math.max(1, Math.round(+v.ortSaat || 1));
    const P = clamp(+v.niederschlagMm, 30, 4000), T = clamp(+v.tJahrC, -20, 28), ai = P / PET(T);
    const RH = +v.rhPct > 0 ? clamp(+v.rhPct, 15, 100) : rhAus(P, T, +v.nebel);
    const wald = clamp(+v.wald, 0, 1);
    const grund = GRUENDE.includes(v.grund) ? v.grund : grundErsatz({ niederschlagMm: P, tJahrC: T }, wald, hh(id, 1));
    // unter dem Kronendach (Waldboden, Rinde unten am Stamm) dämpft das Laub; Fels, Rohboden und Torf liegen in den Lücken (der Wald
    // schließt dort nicht): Lichtgenuss = 100·((1 − D) + D·e^(−k·LAI)) × (1 − 0,5·nord)
    const D = grund === 'waldboden' || grund === 'rinde' ? wald : wald * 0.3;
    const licht = clamp(100 * ((1 - D) + D * Math.exp(-K_LICHT * LAI_WALD)) * (1 - 0.5 * clamp(+v.nord, 0, 1)), 1, 100);
    const g = clamp(+v.g, 1.62, 9.81);
    const druck = clamp(+v.bodenDruckKPa * Math.exp(-Math.max(0, +v.hoeheM) / 8434), 0.6, 101.3);
    const typ = typVon(grund, P, T, RH, licht, ai, g);
    const E = typ === 'Rindenmoos' ? RINDENMOOS : TYPEN[typ];
    const band = grund === 'torf' && typ === 'Moosbank' ? ALTER.bank : ALTER[grund];
    const alter = +v.alterA > 0 ? +v.alterA : logU(band[0], band[1], hh(id, 2));
    // DIE TEMPERATUR DER WUCHSZEIT (dritter Gang, platz6: 48 Tundra-Orte, Kern Φ = 0 am Jahresmittel −8 °C): der Kern liest EINE
    // Temperatur und rechnet mit ihr Wuchs (fT), Trocknung und Frost — das Moos lebt aber nur, wenn es nicht gefroren ist. Gebunden
    // wird das Mittel des Jahresgangs der Welt (T_m + A·cos φ, A = (T_Sommer − T_Winter)/2) über die frostfreie Zeit:
    // T_w = T_m + A·sin φ₀/φ₀ mit cos φ₀ = −T_m/A; ganzjährig frostfrei T_w = T_m, nie frostfrei T_w = T_Sommer (Longton 1988: die
    // Polarmoose wachsen in der Schneeschmelze und den Sommerwochen). Die Wahl des Typs bleibt am Jahresmittel (Klimazone).
    const tS = +v.tSommerC, tW = +v.tWinterC, A = Number.isFinite(tS) && Number.isFinite(tW) ? Math.max(0, (tS - tW) / 2) : 0, Tm = Number.isFinite(tS) && Number.isFinite(tW) ? (tS + tW) / 2 + (T - (tS + tW) / 2) : T;
    let Tw = Tm; if (A > 0 && Tm < A) { if (Tm <= -A) Tw = Tm + A; else { const c = -Tm / A, f0 = Math.acos(c); Tw = Tm + A * Math.sin(f0) / f0; } }
    return { v, id, P, T, Tw: clamp(Tw, -20, 28), ai, RH, wald, grund, licht, g, druck, typ, E, alter };
  }
  // die Welt-Uhr → t des Kerns (s seit dem Keimen; t = 0 am 21. März 06:00 Ortszeit): ganze Jahre des Alters + der Tag des Jahres aus der
  // Saison + die Stunde; die Ortszeit des Kerns ist (t/3600 + 6) mod 24 (Kern wetter Z. 277) — ein Sprung der Uhr ist ein neuer Satz, rein
  function tAus(alter, saison, stunde) {
    const n = Math.max(0, Math.floor(alter)), tag = Math.floor((((+saison % 1) + 1) % 1) * 365.25);
    const t0 = Math.round((n * JAHR + tag * TAG) / TAG) * TAG;
    return Math.max(0, t0 + ((((+stunde % 1) + 1) % 1) * 24 - 6) * STUNDE);
  }
  function bindung(w) {
    const s = satz(w), p = {};
    for (const k of ERBE) p[k] = s.E[k];
    // freie Variation der Erbe aus der Saat im Band der Art (±15 % Zuwachs und Dichte, ±10 % Blattlänge; Glime Kap. 5: Streuung je Polster)
    p.zuwachs = clamp(p.zuwachs * (0.85 + 0.3 * hh(s.id, 3)), 0.5, 60);
    p.dichte = clamp(p.dichte * (0.85 + 0.3 * hh(s.id, 4)), 1, 150);
    p.blattlaenge = clamp(p.blattlaenge * (0.9 + 0.2 * hh(s.id, 5)), 0.4, 12);
    p.niederschlag = s.P; p.temperatur = s.Tw; p.luftfeuchte = s.RH; p.licht = s.licht;
    p.wind = clamp(+s.v.windMs, 0, 15); p.schwere = s.g; p.druck = s.druck;
    p.t = tAus(s.alter, s.v.saison, s.v.stunde);
    p.saat = s.id;
    return p;
  }
  // WO: die Welt rechnet die Deckung des Mooses schon (`moosDeckung`: Feuchte des Bodens oder Klima nach de Martonne, Schatten,
  // Steile; × FELS.moosDeckung 0,314) — die Fläche LIEST sie. Bult und Bank sind Gelände: `feld(p, x, z, o)` o[0] = Höhe in m.
  const VORKOMMEN = Object.assign([
    { art: 'flaeche', buch: 'gelaende-core.js moosDeckung(fe, km, nord, ny) × moosKlima(L) × FELS.moosDeckung (felsFarbe, moosErde)', dichte: 'die Deckung der Welt; was dort wächst, bindet satz/typVon' },
    { art: 'gelaendeform', buch: 'gelaende-core.js moosDeckung (dieselbe Fläche) — WELT.KERN.feld o[0]: Bult und Bank als Höhe des Bodens (bis 3,4 m)', dichte: 'wo der Grund Torf ist' },
  ], { art: 'flaeche', buch: 'gelaende-core.js moosDeckung × moosKlima' });

  /*GETRAGEN*/

  // DIE FORM DES POLSTERS (Überschreibung von hoeheAus, getragen in feld/build): die Höhe an r ist das Integral des Wuchses über das
  // ÖRTLICHE Alter — die Front kam bei a_Ank(r) = −R_cap/(v_seit k)·ln(1 − r/R_cap) an (dasselbe Gesetz wie zustandGruender und build
  // Z. 552), dort ist der Spross a = a_G − a_Ank alt: lebend v_Säule·min(a, lebJahre) (≤ Greenhill), darunter Torf nach Clymo. Die
  // Die Vereinigung der Gründer ist das Maximum (statt der p-Norm 8 des Kerns: sie hebt zwei gleich hohe Böschungen um 9 % und
  // macht 45° aus 35,5°; das Maximum hält jede Böschung). Die Kopplung ψ des Kerns mischt die Kuppel (Wuchs normal zur Fläche: die Kuppe als Paraboloid — h(½R)/H 0,75, Kissen H:D 1:4–1:6 wie MOOS_KUPPE der Welt; die Halbellipse stünde am Rand senkrecht) mit dem Rasen (Wuchs zum Lot: Profil des Alters).
  // Der Torf rutscht: über dem Lebenden höchstens die Böschung des Kerns selbst (Z. 229: r ≥ 1,4·H_Torf → 35,5°).
  const TAN_TORF = 1 / 1.4;
  // DER BULT UND SEIN ENDE (Überschreibung von derive und zustandGruender über _gruenderBei, getragen): der Kern legt Torf nach Clymo
  // 1984 ohne Wasserspiegel auf — ein Torfmoos-Bult wuchs in 300 a auf 3,16 m. Belyea & Clymo 2001 (Proc. R. Soc. B 268:1315): die
  // Torfbildung hängt höckerförmig an der Dicke des belüfteten Akrotelms (Abstand der Oberfläche zum Wasserspiegel); hinter dem Höcker
  // sinkt der Zuwachs (der Spiegel trägt das Wasser kapillar nicht mehr hinauf) und der Verlust wächst (aerobe Zersetzung ∝ Dicke) —
  // der Bult strebt gegen den Abstand z*, bei dem Zuwachs = Verlust. Auf dem fallenden Ast linear: dz/dt = v₀(1 − z/z*) mit v₀ = v_Kato
  // des Kerns (was das Akrotelm überlebt, Z. 171), geschlossen: z(A) = z*·(1 − e^(−k·v₀·A/z*)). Der Spiegel ist ein Fund aus P/PET
  // (PET = 400 + 45·T, planet-core pflanzenDeckung): nasser liegt er höher, das Akrotelm dünner (Belyea & Clymo 2001: der Bult gleicht
  // die Nässe des Klimas über die Dicke des Akrotelms aus) — z* = 0,5 − 0,28·klemm((P/PET − 1)/1,5) ∈ [0,22; 0,5] m (nach 3τ steht 95 % davon: ≥ 0,21 m), Bulte 20–50 cm
  // (Rydin & Jeglum 2013). Kein Spiegel steht unter der Moosbank (dichte Polytrichaceae, Dichte ≥ 30/cm², Blätter ≥ 4 mm: Permafrost-Hang, Schmelzwasser; Fenton 1980) —
  // dort gilt Clymo des Kerns weiter. Die Böschung bleibt die des Kerns: r ≥ 1,4·H_Torf.
  // DIE KOLONIE WÄCHST AUCH ZUR SEITE (Überschreibung von derive Z. 173): v_seit = G·(1,2 sin α + 0,5 + 0,03·Verzweigung) kennt keine
  // Rhizome — die Polytrichaceae (Blätter 4–12 mm, Glime Kap. 2) breiten sich über unterirdische Rhizome aus: Corradini & Clément 1999
  // (Plant Ecol. 143:67) messen P. commune-Kolonien, deren Durchmesser in einem Jahr auf das 4,0-Fache wuchs. Der Kern gab v_seit =
  // v_Säule/2 — der Rand stand mit atan 2 = 63° (Haarmützenmoos 41–46 % der Fläche > 60°, ein Turm). Hier v_seit ≥ 1,5·v_Säule
  // (vorsichtig unter dem gemessenen Vielfachen): der Rand ≤ 34°.
  function deriveWelt(p) {
    const d = derive(p);
    const rh = glatt(4, 6, p.blattlaenge) * (1 - glatt(30, 50, p.aufrichtung));
    d.vSeite = d.vSeite + rh * Math.max(0, 1.5 * d.vSaeule - d.vSeite);
    const spiegel = !(p.blattlaenge >= 4 && p.dichte >= 30);   // die Bank (dichte Polytrichaceae, Fenton 1980) steht auf Permafrost, ohne Spiegel
    const ppet = p.niederschlag / PET(p.temperatur);
    d.bultZ = spiegel ? 0.5 - 0.28 * klemm((ppet - 1) / 1.5, 0, 1) : 0;
    d.bultTau = d.bultZ > 0 ? d.bultZ / Math.max(1e-9, d.vKato) : 0;
    return d;
  }
  function bultSetze(z, d) {
    if (!(d.bultZ > 0)) return;
    for (let j = 0; j < z.n; j++) {
      if (!(z.aG[j] > 0)) continue;
      const tot = Math.max(0, z.aG[j] - d.lebJahre), k = z.k[j];
      const Ht = d.bultZ * (1 - Math.exp(-k * tot / d.bultTau));
      const Rl = d.Rcap * (1 - Math.exp(-d.vSeite * z.aG[j] * k / d.Rcap));
      z.H[j] = z.Hleb[j] + Ht; z.r[j] = Math.max(Rl + Math.min(z.rp[j], 0.003), 1.4 * Ht);
    }
  }
  // DIE RUNDUNG (zweiter Gang, Koordinator: „spitze Zelte“): Höhe = Rate × örtliches Alter mit linear fallendem Alter und die Vereinigung
  // als Maximum gaben Kegel mit Spitze und Kanten (Knick bis 66°, 7–10 % der Fläche > 15°). Zwei Gesetze runden: (1) die lebende Schicht
  // ist das Mittel des Wuchses über ihre Lebenszeit, und in dieser Zeit lief die Front λ = v_seit·t_leb weiter — der Scheitel ist über
  // λ gemittelt (Alter aus r_λ = √(r² + λ²) − λ statt r: Steigung 0 am Scheitel, Krümmung endlich); (2) wo zwei Säulen sich berühren,
  // stützen sie sich seitlich und das Wasser gleicht ihre Höhe aus (Sphagnum-Rasen leiten Wasser kapillar quer, Hayward & Clymo 1982):
  // jedes Minimum (Sättigung, Rand, Böschung) und das Maximum der Vereinigung ist weich über die Höhe κ = 0,35·λ·tan 35,5°
  // (Polynom-Glättung: die Neigung bleibt eine Mischung der beiden Neigungen, keine Flanke wird steiler). Der Torf gilt ÖRTLICH:
  // H_Torf(r) aus dem Torf-Alter am Ort (Bult-Gesetz bzw. Clymo des Kerns), nicht eine Höhe je Gründer.
  const sminK = (a, b, k) => { if (!(k > 0)) return Math.min(a, b); const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
  const smaxK = (a, b, k) => { if (!(k > 0)) return Math.max(a, b); const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + h * h * k * 0.25 * klemm(Math.min(a, b) / k, 0, 1); };
  const smaxGlatt = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + h * h * k * 0.25; };
  function lamVon(d) { return Math.max(4 * d.l, d.vSeite * d.lebJahre); }
  // die Höhe, über die sich berührende Säulen ausgleichen: die lebende Schicht selbst (sie wächst im Kontakt so hoch wie der Nachbar) oder
  // die Rundung des Scheitels über λ, das Größere
  function kappaVon(d) { return Math.max(0.35 * lamVon(d) * TAN_TORF, Math.min(d.HlebMax, d.vSaeule * d.lebJahre + 0.4 * d.l)); }
  function ortAlter(z, d, i, r) {
    const k = z.k[i], aG = z.aG[i], vk = d.vSeite * k + 1e-12, lam = Math.min(lamVon(d), 0.5 * z.r[i]);
    const rl = Math.sqrt(r * r + lam * lam) - lam;
    const ank = rl >= d.Rcap * 0.999999 ? aG : Math.min(aG, (-d.Rcap / vk) * Math.log(1 - rl / d.Rcap));
    return Math.max(0, aG - ank);
  }
  function torfLoc(z, d, i, r, aR) {
    if (!(z.H[i] - z.Hleb[i] > 0)) return 0;
    const tot = Math.max(0, aR - d.lebJahre), k = z.k[i];
    const Ht = d.bultZ > 0 ? d.bultZ * (1 - Math.exp(-k * tot / d.bultTau)) : torfHoehe(d, tot) * k;
    // der Torf rutscht: die Fläche ist das Größere aus der örtlichen Ablage und dem Böschungs-Kegel vom Scheitel (H_c − tan 35,5°·r,
    // Kern Z. 229: r ≥ 1,4·H_Torf) — der Scheitel rund aus der Ablage, die Flanke die Böschung, weich verbunden
    const Hc = z.H[i] - z.Hleb[i];
    const ablage = aR > 0 ? Math.max(0, sminK(Math.min(Ht, Hc), TAN_TORF * (z.r[i] - r), kappaVon(d))) : 0;   // auch die Ablage rutscht zum Rand
    return Math.max(0, ablage, Hc - TAN_TORF * r);
  }
  function hGruender(z, d, i, r) {
    const k = z.k[i], ri = z.r[i], Rl = Math.max(1e-6, ri - Math.min(z.rp[i], 0.003)), kap = kappaVon(d);
    const aR = r < Rl ? ortAlter(z, d, i, r) : 0;                                   // lebend nur, wo die Front war
    const randT = d.vSaeule / Math.max(1e-12, d.vSeite);
    // die lebende Schicht: Wuchs über ihre Lebenszeit (weich gesättigt), höchstens H_leb,max; ihr Rand steht nie steiler als v_Säule/v_seit
    const hLeb = aR > 0 ? sminK(sminK(d.vSaeule * aR * k, d.vSaeule * d.lebJahre * k, kap) + 0.4 * d.l, d.HlebMax, kap) : 0;
    const hlA = aR > 0 ? Math.max(0, sminK(hLeb, randT * (Rl - r) + 0.4 * d.l, kap)) : 0;
    const torf = torfLoc(z, d, i, r, aR);
    // auf dem Torf liegt die lebende Haut ganz; ihr Fuß ist der lebende Rand — weiches Minimum statt Summe der Neigungen
    const innen = sminK(torf + Math.max(hLeb, Math.min(z.Hleb[i], torf)), randT * (ri - r) + 0.4 * d.l, kap);
    const rasen = torf > 0 ? hlA + (smaxK(hlA, innen, kap) - hlA) * klemm(torf / (0.25 * kap), 0, 1) : hlA;   // stetig, wo der Torf beginnt
    const u = r / ri, kuppel = z.H[i] * Math.max(0, 1 - u * u);   // Paraboloid: gewölbt (h(½R)/H = 0,75), am Rand endlich steil (2H/R)
    const h = d.psiG * kuppel + (1 - d.psiG) * rasen;
    return Math.max(0, Math.min(h, rasen));
  }
  // DER AUSGLEICH DES RASENS (vierter Gang, Koordinator: „die Bulte sind Kegel“): jeder Gründer trug seine eigene Säule und die
  // höchste gewann — Spitzen und Kanten, und kein Nachstellen der Vereinigung half. Der Rasen gleicht sich selbst aus: ein Köpfchen, das
  // übersteht, trocknet und wächst langsamer, eines in der Mulde streckt sich (Hayward & Clymo 1983, J. Ecol. 71:845–863: das Wachstum
  // des Sphagnum-Rasens folgt Licht und Tiefe des Wasserspiegels — wer höher über dem Spiegel steht, bekommt weniger Wasser). Das ist eine Diffusion der Höhe über die Nachbarn mit
  // geschlossener Lösung: jede Säule (Höhe H_i am Scheitel aus Wuchs, Torf und Bult-Gesetz, Halbwert-Radius R_i) wird mit der Breite
  // σ_i² = σ_Rand² + λ²·A_i/t_leb geglättet — λ = v_seit·t_leb die Front einer Lebenszeit, die Breite wächst mit der Wurzel des Alters;
  // σ_Rand = H_i/(√(2π)·tan β) hält die Flanke unter dem Rand-Winkel β = min(atan(v_Säule/v_seit), Böschung 35,5°). Die Säule ist dann
  // H_i·g_i mit g_i = ½·erfc((r² − R²)/(2√2·R'·σ)) (in r², also flach am Scheitel), auf 1 am Scheitel normiert; die Gründer vereinen sich
  // als Mittel der Höhen, gewogen mit g_i·H_i (die höhere Säule führt das Wasser quer; ein junger Gründer im Hang reißt keine Grube), mal Deckung 1 − Π(1 − g_i) (überlappende Säulen gleichen sich aus statt sich zu stapeln) — eine Funktion aus Saat, Ort und Alter, kein Wechsel der „zwei höchsten“. Junge Polster bleiben einzelne runde
  // Kissen (σ ≪ Abstand), alte werden EINE Kuppe (σ ≫ Abstand).
  function erfc(x) { const z = Math.abs(x), t = 1 / (1 + 0.5 * z); const r = t * Math.exp(-z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277))))))))); return x >= 0 ? r : 2 - r; }
  function formDer(z) {
    if (z._form) return z._form;
    const d = z.d, n = z.n, F = { H: new Float64Array(n), Ht: new Float64Array(n), R: new Float64Array(n), Re: new Float64Array(n), s: new Float64Array(n), g0: new Float64Array(n), cut2: new Float64Array(n) };
    const tanB = Math.min(d.vSaeule / Math.max(1e-12, d.vSeite), TAN_TORF) * 0.65,   // Spielraum: die Deckung zweier gleichgerichteter Flanken ist bis 1,4× steiler
      lam = lamVon(d);
    for (let i = 0; i < n; i++) {
      if (!(z.r[i] > 0)) continue;
      const H = hGruender(z, d, i, 0), Ht = Math.max(0, Math.min(H, torfLoc(z, d, i, 0, ortAlter(z, d, i, 0))));
      const sR = H / (2.5066 * tanB), sD = Math.min(lam * Math.sqrt(1 + Math.max(0, z.aG[i]) / Math.max(1e-6, d.lebJahre)), 0.4 * z.r[i]);   // die lebende Schicht ist das Mittel über λ (zweiter Gang) — dazu die Diffusion mit dem Alter; sie gleicht nur INNERHALB der Front aus (jenseits wächst kein Moos), darum höchstens 0,4·R_Front
      const sg = Math.sqrt(sR * sR + sD * sD) + 1e-6, R = Math.max(0, z.r[i] - 2.2 * sg), Re = Math.max(R, sg);   // der Saum der Glocke endet an der Front
      F.H[i] = H; F.Ht[i] = Ht; F.R[i] = R; F.Re[i] = Re; F.s[i] = sg;
      F.g0[i] = 0.5 * erfc(-R * R / (2.8284 * Re * sg));
      F.cut2[i] = R * R + 7.8 * Re * sg;
      // die Flanke der Glocke in r² ist steiler als H/(√(2π)·σ), sobald R klein gegen σ ist (bis 1,9×): ihre größte Neigung wird an 48
      // Stellen gemessen und σ so weit, dass sie tan β trifft — die Form bleibt die Diffusion, nur die Breite hält den Rand-Winkel
      for (let it = 0; it < 3; it++) {
        let gm = 0; const rc = Math.sqrt(F.cut2[i]); for (let k = 1; k < 48; k++) { const a = rc * (k - 0.5) / 48, b2 = rc * (k + 0.5) / 48; gm = Math.max(gm, (saeule(F, i, a * a) - saeule(F, i, b2 * b2)) / (b2 - a)); }
        const f = H * gm / tanB; if (f <= 1.02) break;
        const s2 = F.s[i] * f, Re2 = Math.max(R, s2); F.s[i] = s2; F.Re[i] = Re2; F.g0[i] = 0.5 * erfc(-R * R / (2.8284 * Re2 * s2)); F.cut2[i] = R * R + 7.8 * Re2 * s2;
      }
    }
    return (z._form = F);
  }
  // der Rand der geglätteten Form (die Glocken reichen bis √cut2 um ihren Gründer): das Gitter des Körpers und die Kacheln der Triebe
  function formRand(z) { const F = formDer(z); let R = 0; for (let i = 0; i < z.n; i++) if (F.H[i] > 0) R = Math.max(R, Math.hypot(z.x[i], z.z[i]) + Math.sqrt(F.cut2[i])); return R; }
  const saeule = (F, i, q) => 0.5 * erfc((q - F.R[i] * F.R[i]) / (2.8284 * F.Re[i] * F.s[i])) / F.g0[i];
  // die Fläche des Torfs allein (die Lehre der Böschung misst sie): dieselbe Glättung mit der Höhe des Torfs am Scheitel
  function torfAus(z, d, x, y) {
    const F = formDer(z); let leer = 1, sg = 0, sh = 0;
    for (let i = 0; i < z.n; i++) { if (!(F.H[i] > 0)) continue; const dx = x - z.x[i], dy = y - z.z[i], q = dx * dx + dy * dy; if (q >= F.cut2[i]) continue; const g = saeule(F, i, q), w = g * F.H[i]; leer *= 1 - g; sg += w; sh += w * F.Ht[i]; }
    return sg > 0 ? (sh / sg) * (1 - leer) : 0;
  }
  function hoeheAus(z, m, x, y) {
    const F = formDer(z); let leer = 1, sg = 0, sh = 0, best = -1, bw = 0;
    for (let i = 0; i < z.n; i++) {
      if (!(F.H[i] > 0)) continue;
      const dx = x - z.x[i], dy = y - z.z[i], q = dx * dx + dy * dy;
      if (q >= F.cut2[i]) continue;
      const g = saeule(F, i, q); if (g > bw) { bw = g; best = i; }
      const w = g * F.H[i]; leer *= 1 - g; sg += w; sh += w * F.H[i];
    }
    const h = sg > 0 ? (sh / sg) * (1 - leer) : 0;   // die Höhe gleicht sich aus (Mittel der Säulen, die hier stehen) × Deckung (Vereinigung der Glocken)
    const h0 = 0.2 * z.d.l;   // unter einem Fünftel der Blattlänge ist kein Rasen mehr, nur der Saum der Glocke
    return { h: h > h0 ? h : 0, i: h > h0 ? best : -1 };
  }
  // DAS BUDGET AM SCHIRM (Überschreibung von build, Bruchstelle 1 des Rezepts): ohne Auge baute der Kern bis 6,7 M Dreiecke (Nähe 1,
  // Aufnahme bindung.json) — die Welt reicht ein Auge im Raum des Werks ODER nur die Nähe; dann setzt dieses Budget die Grenze:
  // Blätter 1,5e5 + 6,5e5·Nähe, Hüllen 1e5 + 2e5·Nähe, Seten und Kapseln 5e4 + 2,5e5·Nähe (der Kern zählte sie nie: Kissenmoos
  //  1,17 M Kapsel-Dreiecke + 0,45 M Seten bei Nähe 1), Tropfen 1 500 — höchstens ≈ 1,8 M Dreiecke. Quelle: das Profi-Band (p95 ≤ 33 ms,
  // Radeon) und die Kosten des Rezepts (§4: 3,5–7,8 M Dreiecke → 10–46 ms; ein Viertel davon trägt neben der Welt).
  const BUDGET = { blatt: [1.5e5, 6.5e5], huelle: [1e5, 2e5], sporophyt: [5e4, 2.5e5], tropfen: 1500 };
  function budgetBei(n) { return { blatt: Math.round(BUDGET.blatt[0] + BUDGET.blatt[1] * n), huelle: Math.round(BUDGET.huelle[0] + BUDGET.huelle[1] * n), sporophyt: Math.round(BUDGET.sporophyt[0] + BUDGET.sporophyt[1] * n), tropfen: BUDGET.tropfen }; }
  // DER STOFF AUS DER FERNE (zweiter Gang, Koordinator: „der Körper ist nackter Teig“): jenseits der Triebe setzte der Kern die
  // Sichttiefe des Körpers auf 0 — sein Stoff las dort die Farbe des JÜNGSTEN Blatts im vollen Licht (hellgrün), während die Decke
  // mit Trieben aus der Ferne das Mittel über die Tiefe der Krone ist: Blattfarbe des Alters in der Tiefe z (z / v_Säule Jahre, das
  // Farbgesetz des Kerns), gesehen mit der Wahrscheinlichkeit des ersten Treffers ½·LAI·e^(−½·LAI·z) und beleuchtet mit dem Licht in
  // der Krone 0,9·e^(−½·LAI·z) + 0,04 (Beer–Lambert, Monsi & Saeki 1953; dasselbe kronenLicht wie zeichne), dazu der Durchblick
  // e^(−½·LAI·H) auf den Grund und die Nässe des Wetters. stoffFern liefert diese Farbe, ihre Streuung über die Tiefe und die Rauigkeit;
  // der Körper liest sie jenseits der Triebe als seine Farbe (Gewicht 1 − Nähe der Triebe, attrA.y; zeichneWelt mischt sie in den
  // Stoff 'moospolster'), platz6 als Stoff des Bodens. Gemessen: die Sichttiefe des Kern-Stoffs allein trifft sie nicht (sein Dunkel
  // altert die Farbe ins Braune, die Decke ist dunkles GRÜN: Fehler 22–39 % je Kanal) — darum trägt der Stoff die Farbe selbst.
  const _ss = (a, b, x) => { const t = klemm((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const _mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  function blattFarbeJS(alter, zuf, nass, d) {
    const a = alter + (zuf - 0.5) * 0.35;
    let c = _mix([0.105, 0.235, 0.022], [0.042, 0.105, 0.016], _ss(0, 0.7, a));
    c = _mix(c, [0.06, 0.058, 0.018], _ss(0.9, 2.0, a)); c = _mix(c, [0.04, 0.024, 0.01], _ss(2.0, 3.2, a)); c = _mix(c, [0.014, 0.009, 0.005], _ss(4.0, 9.0, a));
    c = _mix(c, [0.13, 0.12, 0.018], d.gold * _ss(1.5, 0.0, a));
    c = _mix(c, [0.15, 0.028, 0.024], d.pigment * _ss(2.5, 0.2, a) * (zuf * 0.5 + 0.6));
    return _mix([c[0] * 1.25 + 0.02, c[1] * 0.95 + 0.016, c[2] * 1.3 + 0.008], c, nass);
  }
  // DAS LICHT DER DECKE (vierter Gang, Koordinator: „Sonnenflecken und Schatten in den Lücken fehlen“): die Decke ist ein trübes
  // Medium aus Blättern (Campbell & Norman 1998, Kap. 15; Kuusk 1985 für den Hotspot). Je Schicht ℓ (Blattfläche über ihr) sieht das
  // Auge sie mit der Dichte K_v·e^(−K_v·ℓ), K_v = G/cos θ_v; besonnt ist ein gesehenes Blatt mit P = e^(−K_s·ℓ + √(K_s·K_v)·ℓ·c),
  // K_s = G/sin(Sonnenhöhe), c = e^(−α/q) die Korrelation der Lücken nahe der Sonnenrichtung (α Phasenwinkel, q = Blattlänge/Höhe
  // der Decke); G = ½ (kugelige Blattstellung). Ein besonntes Blatt fängt die direkte Strahlung mit G/sin(Sonnenhöhe) = K_s je Einheit
  // der waagrechten Einstrahlung, jedes Blatt das Himmelslicht mit kronenLicht(ℓ) wie der Stoff des Kerns (aoNode). Der Anteil aller
  // besonnten Blätter ist (1 − e^(−K_s·L))/(K_s·L) — das Mittel, das die ferne Decke rechnet, wo die nahen Triebe ihren Schatten
  // wirklich werfen. Die Farbe ist bezogen auf eine waagrechte Fläche im selben Licht (dem Körper): seine Albedo.
  //   licht = { el: Sonnenhöhe, blick: Zenitwinkel des Blicks, phase: Winkel Sonne–Blick, direkt: Anteil der direkten Einstrahlung }
  //   ohne licht: der Spieler (Auge 1,7 m, 5 m entfernt: 71°), Sonne 40°, Phase 90°, direkt 0,7
  // DIE STREUFUNKTION DER BLATTFLÄCHE (fünfter Gang, Koordinator: „die gerenderten Blätter sind 2,4-mal dunkler, als das Gesetz rechnet“):
  // ein besonntes Blatt hat zwei Seiten — das Auge sieht die beleuchtete (Rückstrahlung ρ) oder die Schattenseite (durchgelassenes Licht τ).
  // Das Mittel über die Blattneigungen ist die Streufunktion der Blattfläche nach Ross & Nilson (Ross 1981, „The radiation regime and
  // architecture of plant stands“, Kap. 6; Shultis & Myneni 1988, JQSRT 39:115; Myneni, Ross & Asrar 1989, Agric. For. Met. 45:1) für
  // kugelige Blattstellung (G = ½) und bi-lambertsche Blätter, β der Winkel zwischen Einfall und Ausfall (β = π − Phasenwinkel α):
  //   Γ(β) = ρ/(3π)·(sin β − β·cos β) + τ/(3π)·(sin β + (π − β)·cos β) = ω/(3π)·(sin β − β·cos β) + τ/3·cos β     (ω = ρ + τ)
  // Geprüft am Ursprung (γ = ⟨|n·s|·|n·v|⟩ je Seite über die Kugel, 2·10⁶ Normalen in node): Rückstreuung α = 0 → γ_r = 1/3, γ_t = 0 ·
  // α = 90° → γ_r = γ_t = 1/(3π) · α = 180° → γ_r = 0, γ_t = 1/3 — die Formel trifft auf 3 Stellen. Ein gesehenes besonntes Blatt strahlt
  // dann gegen eine waagrechte weiße Platte im selben Licht (ρ·γ_r + τ·γ_t)/(G·sin h_Sonne); das alte Gesetz nahm K_s·ALB = 0,775·G/sin h,
  // also jede Seite als beleuchtet (Faktor G²·0,775/γ_r = 1,83 bei α = 90°, 2,4 mit dem Schatten der Hüllen — gemessen, funde.md).
  // τ = ρ: ein Moosblatt ist EINE Zellschicht (PROSPECT N ≈ 1, Jacquemoud & Baret 1990, Remote Sens. Environ. 34:75: bei N = 1 liegt τ
  // im Sichtbaren bei oder über ρ); derselbe Satz trägt den Stoff der Blätter und Hüllen (zeichneWelt: die Schattenseite lässt τ durch).
  const T_ZU_R = 1;
  function gammaBlatt(alpha) { const a = klemm(alpha, 0, Math.PI), s = Math.sin(a), c = Math.cos(a); return { r: (s + (Math.PI - a) * c) / (3 * Math.PI), t: (s - a * c) / (3 * Math.PI) }; }
  const LICHT_SPIELER = { el: 40 * GRAD, blick: 71 * GRAD, phase: 90 * GRAD, direkt: 0.7 };
  // die Schicht der Decke in der Tiefe z: ihre Farbe (bezogen auf die waagrechte Platte) und ihr Gewicht im Blick — EIN Gesetz für das
  // Mittel (stoffFern) und das Korn (kornFern: dieselbe Verteilung als Quantile, die der Körper je Trieb liest)
  function deckeSchichten(p0, d0, licht, N) {
    const p = voll(p0), d = d0 || deriveWelt(p), W = wetter(p, p.t).W, Lg = Object.assign({}, LICHT_SPIELER, licht || {});
    const lai = Math.max(1, d.laiDichte), vS = Math.max(1e-6, d.vSaeule), H = Math.max(d.l, Math.min(d.HlebMax, d.vSaeule * d.lebJahre + 0.4 * d.l));
    const G = 0.5, mus = Math.max(0.05, Math.sin(Lg.el)), Ks = G / mus, Kv = G / Math.max(0.05, Math.cos(Lg.blick)), q = Math.max(1e-3, d.l / H), cH = Math.exp(-Lg.phase / q);
    const gm = gammaBlatt(Lg.phase), fS = (gm.r + T_ZU_R * gm.t) / (G * mus);   // ein gesehenes besonntes Blatt (Ross–Nilson), je Einheit ρ
    const dir = Lg.el > 0 ? Lg.direkt : 0, amb = 1 - dir;
    const n = N || 48, dz = H / n, S = [];
    for (let k = 0; k < n; k++) {
      const z = (k + 0.5) * dz, l = lai * z, w = Kv * lai * Math.exp(-Kv * l) * dz;
      const P = Math.min(1, Math.exp(-Ks * l + Math.sqrt(Ks * Kv) * l * cH));
      // Himmel: mit τ = ρ trägt jedes Blatt ρ·E_Himmel(ℓ) — die Vorderseite (1 + n_y)/2, die Rückseite lässt (1 − n_y)/2 durch
      const E = dir * P * fS + amb * (0.9 * Math.exp(-0.5 * l) + 0.04);
      S.push({ z, w, P, f: blattFarbeJS(z / vS, 0.5, W, d).map((v) => v * E) });
    }
    const gap = Math.exp(-Kv * lai * H), grund = [0.07, 0.04, 0.018], Eg = dir * Math.min(1, Math.exp(-Ks * lai * H + Math.sqrt(Ks * Kv) * lai * H * cH)) + amb * 0.04;
    return { S, gap, grundF: grund.map((v) => v * Eg), W, Ks, Kv, lai, H, fS };
  }
  function stoffFern(p0, d0, licht) {
    const D = deckeSchichten(p0, d0, licht, 96);
    let c = [0, 0, 0], c2 = [0, 0, 0], sw = 0;
    for (const s of D.S) { for (let j = 0; j < 3; j++) { c[j] += s.w * s.f[j]; c2[j] += s.w * s.f[j] * s.f[j]; } sw += s.w; }
    const farbe = c.map((v, j) => (v + D.gap * D.grundF[j]) / (sw + D.gap));
    const streuung = c2.map((v, j) => Math.sqrt(Math.max(0, v / sw - (c[j] / sw) ** 2)));
    const besonnt = (1 - Math.exp(-D.Ks * D.lai * D.H)) / (D.Ks * D.lai * D.H);
    return { farbe, streuung, rauigkeit: 0.92 + (0.6 - 0.92) * D.W, nass: D.W, besonnt, luecke: D.gap, blattSonne: D.fS };
  }
  // DAS KORN DER FERNE (fünfter Gang, Koordinator: „ein Mittelwert allein sieht immer wie Filz aus“): dieselben Triebe an denselben Plätzen
  // aus derselben Saat wie build (Raster d.s = 1 cm/√Dichte, Platz (i + h01(i, k, 3·saat + 1), k + h01(i, k, 3·saat + 2))·s, Spitze
  // h01(i, k, saat + 101) wie spitzeY = h + (r1 − ½)·½·l). Je Punkt der Fläche führt der höchste Trieb der Nachbarschaft: seine Krone
  // v = ½·(r1 − ½) − KORN_C·(Abstand/s)² (Kuppel, Rand bei ≈ ½·s). Der Rang u = F(v) ist gleichverteilt über die Fläche (F aus 20 000
  // Punkten derselben Saat); u liest die Decke als Tiefe: oben (u → 1) die Spitzen, unten (u → 0) die Lücken. Die vier Viertel des
  // Gewichts im Blick (deckeSchichten, dasselbe Gesetz wie stoffFern, die Lücke zum Grund im untersten) geben je ihre mittlere Farbe —
  // ihr Mittel IST stoffFern.farbe, ihre Spreizung seine Streuung. Der Stoff mittelt das Korn weg, wo ein Trieb unter ein Pixel fällt.
  // Schräg gesehen zeigt ein Trieb nicht nur seine Spitze (s·cos θ_v), sondern seine Flanke über den Nachbarn (≈ s·sin θ_v): die Krone ist
  // längs des Blicks um k = 1 + tan θ_v gestreckt (höchstens KORN_K[2]) — gemessen ohne Streckung: Korn des Körpers 0,17 gegen 0,33 der
  // Triebe bei 1,55 Pixel je Trieb, weil die flache Kuppel quer zum Blick auf ein halbes Pixel verkürzt. F(v) je k aus derselben Saat.
  const KORN_C = 1.5, KORN_K = [1, 1.75, 2.5];
  function kornV(gx, gz, saat, k) {
    const cx = Math.floor(gx), cz = Math.floor(gz), k2 = (k || 1) * (k || 1); let v = -1e9;
    for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) {
      const ix = cx + a, iz = cz + b, rx = gx - (ix + h01(ix, iz, saat * 3 + 1)), rz = gz - (iz + h01(ix, iz, saat * 3 + 2));
      v = Math.max(v, 0.5 * (h01(ix, iz, saat + 101) - 0.5) - KORN_C * (rx * rx / k2 + rz * rz));
    }
    return v;
  }
  function kornFern(p0, d0, licht) {
    const p = voll(p0), d = d0 || deriveWelt(p), D = deckeSchichten(p, d, licht, 96), saat = Math.round(p.saat);
    const tot = D.S.reduce((a, s) => a + s.w, 0) + D.gap, viertel = tot / 4, C = [0, 1, 2, 3].map(() => [0, 0, 0, 0]);
    let acc = 0;
    const lege = (w, f) => { while (w > 1e-15) { const b = Math.min(3, Math.floor(acc / viertel + 1e-9)), take = Math.min(w, (b + 1) * viertel - acc); if (take <= 1e-15) { acc += 1e-12; continue; } for (let j = 0; j < 3; j++) C[b][j] += take * f[j]; C[b][3] += take; acc += take; w -= take; } };
    for (const s of D.S) lege(s.w, s.f);
    lege(D.gap, D.grundF);
    const farben = C.map((c) => [c[0] / c[3], c[1] / c[3], c[2] / c[3]]);
    const n = 12000, V = KORN_K.map((kk) => {
      const v = new Float64Array(n);
      for (let k = 0; k < n; k++) v[k] = kornV(h01(k, 1, 7771) * 400 - 200, h01(k, 2, 7771) * 400 - 200, saat, kk);
      v.sort(); return [0.002, 0.25, 0.5, 0.75, 0.998].map((q) => v[Math.floor(q * (n - 1))]);
    });
    return { s: d.s, saat, V, C: farben, mittel: [0, 1, 2].map((j) => farben.reduce((a, c) => a + c[j], 0) / 4) };
  }
  function buildWelt(p0, naehe, nurWerk, auge) {
    const n = clamp(naehe === undefined ? 0.3 : +naehe, 0.01, 1);
    let A = auge;
    if (!(A && A.pos)) {
      const d = deriveWelt(voll(p0)), dN = 0.05 * Math.pow(1 / n, 2.2) + d.Hwerk;
      A = { pos: [0, dN, 0.0001], dir: [0, -1, 0], fov: 40, px: 1080, frei: true };
    }
    if (!A.budget) A = Object.assign({}, A, { budget: budgetBei(n) });
    const bau = buildGetragen(p0, n, nurWerk, A);
    // der Körper liest stoffFern: die Farbe der Decke aus der Ferne als Uniform des Stoffs (zeichneWelt), ihr Gewicht trägt attrA.y
    const pv = voll(p0), sf = stoffFern(pv, deriveWelt(pv), A.licht);
    bau.uni.fernR = sf.farbe[0]; bau.uni.fernG = sf.farbe[1]; bau.uni.fernB = sf.farbe[2];
    bau.stoffFern = sf;
    // das Korn derselben Decke (zeichneWelt liest es im Körper): Raster, Saat, Knoten des Rangs, die vier Schichten
    const kf = kornFern(pv, deriveWelt(pv), A.licht);
    bau.uni.kornS = kf.s; bau.uni.kornSaat = kf.saat; bau.uni.kornKMax = bau.kMax || 0;   // sechster Gang: die Kante der Triebe im Schlüssel
    { const dd = deriveWelt(pv); bau.uni.setaR = dd.setaR || 0; bau.uni.kapR = dd.kapR || 0; bau.uni.kapL = dd.kapL || 0; }   // Deckung der Sporophyten im Pixel
    kf.V.forEach((Vk, j) => Vk.forEach((v, i) => (bau.uni['kornV' + j + i] = v)));
    kf.C.forEach((c, i) => { bau.uni['kornC' + i + 'R'] = c[0]; bau.uni['kornC' + i + 'G'] = c[1]; bau.uni['kornC' + i + 'B'] = c[2]; });
    bau.kornFern = kf;
    return bau;
  }
  // DER VERTRAG DES FELDS (wie Fluss): die Welt liest o[0..3] = Höhe · Bewuchs · Nässe · Torf (m); das Objekt des Kerns bleibt die Antwort
  function feldWelt(p0, x, z, o) {
    const r = feldGetragen(p0, x, z);
    if (o) { o[0] = r.hoehe; o[1] = r.bewuchs; o[2] = r.nass; o[3] = r.torf; }
    return r;
  }
  // was das Werk in der Welt zeigt (die Kinder der Gruppe von zeichne, je Schicht von build): Boden, Himmel und Licht trägt die Welt
  const ZEICHNET = ['polster', 'protonema', 'staemmchen', 'huellen', 'blaetter-nah', 'blaetter-mittel', 'blaetter-fern', 'seten', 'kapseln-nah', 'kapseln-fern', 'tropfen'];
  const KERN_WELT = Object.assign({}, KERN, { stoffFern, kornFern, zeichne: zeichneWelt, derive: deriveWelt, feld: feldWelt, build: buildWelt, lehren: lehrenGetragen });
  const UEBERSCHRIEBEN = [
    { name: 'derive', was: 'v_seit mit den Rhizomen der Polytrichaceae (≥ 1,5·v_Säule) und das Ende des Bults am Wasserspiegel (d.bultZ, d.bultTau; zustandGruender über _gruenderBei: H_Torf = z*·(1 − e^(−k·A/τ)) statt Clymo ohne Spiegel)', grund: 'ein Torfmoos-Bult wuchs in 300 a auf 3,16 m (die Welt hätte ihn als Gelände gehoben); der Rand des Haarmützenmooses stand mit 63° (46 % der Fläche > 60°: ein Turm)', quelle: 'Belyea & Clymo 2001 (Proc. R. Soc. B 268:1315); Rydin & Jeglum 2013 (Bulte 20–50 cm); Corradini & Clément 1999 (Plant Ecol. 143:67: Kolonie-Durchmesser ×4,0 in einem Jahr)', lehre: 'Bult über der Schlenke · Kante folgt dem Alter der Sprosse' },
    { name: 'feld', was: 'die Form der Fläche: hoeheAus (Kern Z. 245–256, Profil Z. 242) als Ausgleich des Rasens (Diffusion, geschlossene Lösung: Glocke je Gründer, Breite σ² = σ_Rand² + λ²(1 + A/t_leb) ≤ 0,4·R_Front, Höhen gemittelt, Deckung 1 − Π(1 − g)) statt Superellipse × Höhe des Gründers und Maximum; der Torf rutscht mit 35,5°; o[0..3] für die Welt', grund: 'die Superellipse m = 2 + 5(1 − ψ) setzt jedem Gründer seine GANZE Höhe bis an den Rand: flache Kappe mit senkrechter Kante (Haarmütze 41 % der Fläche > 60°, Moosbank 42 %, gegen die eigene Böschung des Kerns, Z. 229)', quelle: 'Clymo 1984 (Höhe = Integral des Zuwachses über das Alter); Mägdefrau 1982 (Rasen flach, Polster gewölbt); der Kern Z. 229 und Z. 552', lehre: 'Böschung des Torfs ≤ 36° · Kante über 60° an der Fläche' },
    { name: 'build', was: 'derselbe Körper (Kern Z. 449–808, getragen) mit der Form von feld; ohne Auge das Budget am Schirm (budgetBei); das Torfmoos-Köpfchen im Hüllen-Takt aus 9 einzeln abstehenden Ästen (Z. 695) statt einer Hülle von 0,55·astMax Radius, die als gebogene Platte las', grund: 'ohne Auge baute build bis 6,7 M Dreiecke (Rezept §7.4, Aufnahme Nähe 1); und der Körper las die alte Form', quelle: 'Profi-Band p95 ≤ 33 ms; Rezept §4 (3,5–7,8 M → 10–46 ms)', lehre: 'Dreiecke ohne Auge ≤ 1,8 M (vorher bis 6,3 M)' },
    { name: 'zeichne', was: 'derselbe Stoff (Kern Z. 820–1070, getragen); der Körper mischt jenseits der Triebe (Gewicht 1 − Nähe, attrA.y) die Farbe aus stoffFern(p, d) statt der Farbe des jüngsten Blatts im vollen Licht', grund: 'der Körper war nackter Teig: hellgrün, harte Grenze zu den Trieben; die Sichttiefe des Kern-Stoffs trifft die Decke nicht (sie altert ins Braune, Fehler 22–39 % je Kanal)', quelle: 'Monsi & Saeki 1953 (Beer–Lambert in der Krone), das Farbgesetz und kronenLicht des Kerns', lehre: 'die Probe gerendert: Fläche mit Trieben gegen Körper, gleiche Sonne, je Kanal (funde.md, dritter Gang; Soll ≤ 5 % noch offen)' },
    { name: 'temperatur', was: 'derive liest die Temperatur der Wuchszeit T_w (Mittel des Jahresgangs der Welt über die frostfreie Zeit, tSommerC/tWinterC aus planetKlima) statt des Jahresmittels; die Wahl des Typs bleibt am Jahresmittel', grund: 'Tundra (Fels, Sommer > 0 °C, Jahresmittel < 0): der Kern wuchs nicht an 112 von 136 Orten, mit T_w an 0', quelle: 'Longton 1988 (Biology of Polar Bryophytes): Wuchs in Schneeschmelze und Sommer', lehre: 'nerv.cjs: Tundra-Fels mit Moos der Welt, Sommer > 0 °C, Jahresmittel < 0 — Kern ohne Wuchs 0 von 136' },
    { name: 'lehren', was: 'die Lehren des Kerns (Z. 1114–1156, getragen) lesen die Form von feld; Seta-Eigenfrequenz, Seta-Bö und Tiefe mit 1 % Licht an ihrem Gültigkeits-Band', grund: 'das Band der Seta (Niklas 1992) gilt für L um 26 mm: die eigene Vorgabe Kissenmoos (L 6 mm) gab 411 Hz; die Auslenkung ∝ L³ (Kragträger, Kern Z. 188) trägt Polytrichum 40–80 mm über 3 mm hinaus, und in der Windstille ist 0 wahr; die Tiefe ≤ 20 mm gilt für dichte, aufrechte Rasen in der Sonne — Decken (Aufrichtung ≥ 40) und lockere Rasen (< 20/cm²) tragen 2–300 mm, der vergeilte Rasen im Schatten wächst um den Faktor des Kerns Z. 156', quelle: 'Niklas 1992 (Plant Biomechanics, Kragträger); Tamm 1953; Glime, Bryophyte Ecology Kap. 4 und 9; Monsi & Saeki 1953', lehre: 'Seta-Eigenfrequenz · Seta-Spitze bei Bö · Tiefe mit 1 % Licht im Polster' },
  ];

  // DIE LEHREN DER BINDUNG
  function lehren(w) {
    const s = satz(w), p = bindung(w), d = KERN_WELT.derive(p), L = [];
    const add = (name, soll, quelle, ist, wahr) => L.push({ name, soll, quelle, ist, wahr: !!wahr });
    add('Ursachen im Bereich des Kerns', 'jede Ursache in [min, max]', 'Kern PARAMETER', KERN.PARAMETER.filter((q) => !(p[q.name] >= q.min - 1e-9 && p[q.name] <= q.max + 1e-9)).map((q) => q.name).join(',') || 'alle', KERN.PARAMETER.every((q) => p[q.name] >= q.min - 1e-9 && p[q.name] <= q.max + 1e-9));
    add('Luftfeuchte aus P/PET und Nebel', '25–35 % Wüste · 75–85 % feucht · ≤ 100', 'New et al. 2002 (CRU CL 2.0)', +s.RH.toFixed(1), s.ai < 0.1 ? s.RH <= 45 : s.ai > 1.5 ? s.RH >= 70 : s.RH >= 15 && s.RH <= 100);
    add('Lichtgenuss unter dem Kronendach', '≥ 8 % (e^(−0,5·5)) … 100 %', 'Monsi & Saeki 1953; Bréda 2003', +s.licht.toFixed(1), s.licht >= 100 * Math.exp(-K_LICHT * LAI_WALD) * 0.5 - 1e-9 && s.licht <= 100);
    add('Torfmoos nur im Moor-Klima', 'Sphagnum: P ≥ 700 mm, RF ≥ 80 %', 'Rydin & Jeglum 2013', s.typ, s.typ !== 'Torfmoos' || (s.P >= 700 && s.RH >= 80));
    add('Moosbank nur im kalten Seeklima', 'Chorisodontium: T < 0 °C', 'Fenton 1980; Björck et al. 1991', s.typ, s.typ !== 'Moosbank' || s.T < 0);
    // die Form: über Strahlen durch den größten Gründer — Böschung des Torfs und senkrechte Kante
    const f = formMass(p);
    add('Böschung des Torfs (Bank, Bult)', '≤ 36° (Kern Z. 229: r ≥ 1,4·H_Torf)', 'der Kern selbst; Clymo 1984', +f.torfMax.toFixed(1), f.torfMax <= 36.5);
    const rand = Math.atan(d.vSaeule / Math.max(1e-12, d.vSeite)) * 180 / Math.PI;
    add('Kante folgt dem Alter der Sprosse', '≤ max(atan(v_Säule/v_Seite), Böschung 35,5°) + 10° = ' + (Math.max(rand, 35.5) + 10).toFixed(0) + '°', 'Mägdefrau 1982 (Rand aus jüngeren Sprossen); Clymo 1984; der Kern Z. 229', +f.max.toFixed(1), f.max <= Math.max(rand, 35.5) + 10);
    if (s.grund === 'torf' && d.bultZ > 0) { const reif = s.alter >= 3 * d.bultTau; add('Bult über der Schlenke' + (reif ? '' : ' (jung)'), reif ? '0,2–0,5 m (erwachsen: Alter ≥ 3τ = ' + (3 * d.bultTau).toFixed(0) + ' a)' : '≤ 0,5 m (jung: Alter ' + s.alter.toFixed(0) + ' a < 3τ = ' + (3 * d.bultTau).toFixed(0) + ' a)', 'Rydin & Jeglum 2013 (Bulte 20–50 cm); Belyea & Clymo 2001 (Gleichgewicht am Wasserspiegel)', +f.torfHoch.toFixed(3), f.torfHoch <= 0.5 && (!reif || f.torfHoch >= 0.2)); }
    return L;
  }
  // die Form der Fläche: Strahlen durch die drei größten Gründer, 48 Punkte je Strahl; Neigung je Schritt; Torf, wo feld torf > 5 mm
  function formMass(p) {
    const d = KERN_WELT.derive(p), zs = _gruenderBei(voll(p), d);
    const idx = [...Array(zs.n).keys()].filter((i) => zs.r[i] > 0).sort((a, b) => zs.r[b] - zs.r[a]).slice(0, 3);
    let mx = 0, n = 0, steil = 0, torfMax = 0, hMax = 0, hlebMax = 0, torfHoch = 0;
    for (const i of idx) for (const a of [0, 1.7, 3.4, 5.1]) {
      const R = zs.r[i] * 1.05, N = 48, e = R / N, ux = Math.cos(a), uz = Math.sin(a);
      let h0 = feldGetragen(p, zs.x[i], zs.z[i]);
      for (let j = 1; j <= N; j++) {
        const x = zs.x[i] + ux * j * e, z = zs.z[i] + uz * j * e, h1 = feldGetragen(p, x, z);
        if (h0.hoehe > 0 || h1.hoehe > 0) {
          const w = Math.atan(Math.abs(h1.hoehe - h0.hoehe) / e) * 180 / Math.PI; n++;
          if (w > 60) steil++; if (h0.hoehe > 0 && h1.hoehe > 0 && Math.abs(h1.hoehe - h0.hoehe) > d.l) mx = Math.max(mx, w);
          const t0 = torfAus(zs, d, zs.x[i] + ux * (j - 1) * e, zs.z[i] + uz * (j - 1) * e), t1 = torfAus(zs, d, x, z);
          if (t0 > 0.005 || t1 > 0.005) torfMax = Math.max(torfMax, Math.atan(Math.abs(t1 - t0) / e) * 180 / Math.PI);
        }
        hMax = Math.max(hMax, h1.hoehe); hlebMax = Math.max(hlebMax, h1.hoehe - h1.torf); torfHoch = Math.max(torfHoch, h1.torf); h0 = h1;
      }
    }
    return { max: mx, steil: n ? steil / n : 0, torfMax, hMax, hlebMax, torfHoch };
  }
  return { GROESSEN, ACHSEN, bindung, VORKOMMEN, ZEICHNET, lehren, KERN: KERN_WELT, UEBERSCHRIEBEN, satz, tAus, formMass, budgetBei };
})();
// WELT-ENDE
