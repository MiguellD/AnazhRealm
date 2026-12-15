// WELT-ANFANG
// =====================================================================================
//  DIE BINDUNG AN DIE WELT (Ergaenzer, Glied 3, 15.12.). Umfang: der AUSBRUCH ganz — die Form des Bergs (derive + feld: Hoehe,
//  Decken, Formtyp, Krater, Caldera, Maar) und der Ausbruch in Menschen-Zeit (Saeule, Fahne, Bomben, Strom: rate · dauer · t ·
//  wind · windri). w ist ein Eintrag von planet-core `planetVulkane` (art · id · alterMa · hoeheKm · breite · aktiv) plus g des
//  Koerpers, Niederschlag des Orts, Wind der Welt, das Jahr der Welt (Epoche) und der Tag der Prozesse (Welt-Uhr). Rein; Zufall nur
//  aus der Saat (der Kennung des Vulkans der Welt). Zwei Ausbrueche, zwei Groessen: der PRAEGENDE (Caldera, Maar, Kammer — er
//  formte das Bauwerk) und der LAUFENDE (Saeule, Fahne, Bomben, Strom — er ist GESCHICHTE: ein Ereignis mit Zeit aus dem Kalender
//  der Saat, `ereignis`; danach gilt wieder die Funktion, und nach einem Sprung der Uhr steht derselbe Ausbruch, wie er kalt stuende).
// =====================================================================================
const WELT = (() => {
  const ARTEN = ['keiner', 'bogen', 'hotspot', 'ruecken', 'trapp'];   // planet-core VULKAN_ART, dieselbe Reihenfolge
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const mix = (a, b, t) => a + (b - a) * t;
  const logU = (lo, hi, u) => Math.pow(10, mix(Math.log10(lo), Math.log10(hi), u));
  const frac = (x) => x - Math.floor(x);
  // Saat -> [0,1): ganzzahliger Hash der Kennung des Vulkans der Welt (planetVulkane .id), je Gesetz ein eigener Kanal k
  const hh = (id, k) => {
    let h = Math.imul((Number(id) % 2147483647) | 0, 0x85ebca6b) ^ Math.imul((k | 0) + 0x632be5ab, 0xc2b2ae35);
    h ^= h >>> 16; h = Math.imul(h, 0x7feb352d); h ^= h >>> 15; h = Math.imul(h, 0x846ca68b); h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };

  // DAS MAGMA DER LAGE (je Art der Welt das Band; der Ort waehlt darin aus der Saat)
  //  sio2: bogen Basalt-Andesit bis Dazit (Gill 1981, Orogenic Andesites; TAS Le Bas et al. 1986) · hotspot Tholeiit (Hawaii 46-50)
  //  · ruecken MORB 49-51 (Gale et al. 2013, Mittel 50,5) · trapp Flutbasalt 48-52 (Self et al. 2006)
  //  gas (H2O Gew.-%): Bogen 2-6, Hotspot 0,2-0,7 (Wallace 2005; Plank et al. 2013 Bogen-Mittel 3,9) · MORB 0,1-0,3 (Michael 1988)
  //  · Flutbasalt 0,3-0,8 (Thordarson & Self 1996, Laki)
  //  Q: Langzeit-Foerderrate des Bauwerks km³/ka (White, Crisp & Spera 2006, G³ 7 Q03010: Systeme 1e-3-1e-1 km³/a;
  //  ozeanische Schilde am oberen, Boegen am unteren Ende) · tLeben: Wachsdauer a (Hawaii-Schild ~1 Ma, Clague & Dalrymple 1987;
  //  Trapp baut 1 Ma, planet-core punktRoh; Bogen-Bauwerke 1e4-1e6 a, Davidson & de Silva 2000; Rueckenkegel klein und kurz)
  //  alter0: Alter des Bauwerks, wenn die Welt keines gibt (bogen/ruecken tragen alterMa 0, planet-core.js:1670/1691)
  const LAGE = {
    bogen:   { sio2: [53, 66], gas: [2, 6],     Q: [0.3, 2],  tLeben: 5e5, alter0: [1e4, 1e5] },
    hotspot: { sio2: [46, 50], gas: [0.2, 0.7], Q: [10, 100], tLeben: 1e6, alter0: [1e4, 4e5] },
    ruecken: { sio2: [49, 51], gas: [0.1, 0.3], Q: [0.1, 1],  tLeben: 1e5, alter0: [3e3, 1e5] },
    trapp:   { sio2: [48, 52], gas: [0.3, 0.8], Q: [1, 10],   tLeben: 1e5, alter0: [1e4, 1e5] },
  };
  // DER KALENDER DER LAGE (der laufende Ausbruch, bis die Welt ein Buch der Ausbrueche traegt — Fund):
  //  ruheA: Ruhezeit zwischen Ausbruechen, je Vulkan log-gleich aus der Saat — bogen 3-300 a (Siebert, Simkin & Kimberly 2010,
  //  Volcanoes of the World: offene Schlote Jahre, geschlossene Jahrhunderte) · hotspot 1-10 a (Mauna Loa 39 Ausbrueche 1832-2022,
  //  Mittel 4,9 a; Lockwood & Lipman 1987) · ruecken 5-30 a (EPR 9°50'N 1991 -> 2005, Tan et al. 2016; Axial 1998/2011/2015)
  //  · trapp 100-3000 a (Self et al. 2006: Flutbasalt-Felder in Jahrzehnten, Ruhe Jahrhunderte bis Jahrtausende)
  //  dauerD: Dauer je Ausbruch, log-gleich aus der Saat des Ausbruchs — bogen 7-350 d (geometrische Mitte 49 d = Median 7 Wochen,
  //  Siebert et al. 2010) · hotspot 3-300 d (Mauna Loa 1950 23 d, 1984 21 d) · ruecken 1-30 d (EPR 2005-06 Wochen) · trapp
  //  100-1000 d (Laki 1783-84: 8 Monate, Thordarson & Self 1993)
  //  rate: das Band der Foerderrate, an dem die Lehre misst (Mastin et al. 2009: Saeulen 1-1e5 m³/s; strombolianisch 0,01-1;
  //  Mauna Loa 1984 ~120 m³/s, Lockwood et al. 1987; Laki ~700 im Mittel, Spitze 8 700, Thordarson & Self 1993)
  const LAUF = {
    bogen:   { ruheA: [3, 300],    dauerD: [7, 350],    rate: [0.01, 2000] },
    hotspot: { ruheA: [1, 10],     dauerD: [3, 300],    rate: [0.1, 5000] },
    ruecken: { ruheA: [5, 30],     dauerD: [1, 30],     rate: [0.1, 1000] },
    trapp:   { ruheA: [100, 3000], dauerD: [100, 1000], rate: [1, 1e4] },
  };
  const JAHR_D = 365.2425, VOR_D = 30, T_MIN = -VOR_D * 86400, T_MAX = 3.2e9;   // die Uhr des Kerns: -30 d ... 3,2e9 s (PARAMETER t)
  // Schmelztemperatur aus SiO2, linear in den Baendern von Spera 2000 (Basalt 1 100-1 250, Andesit 950-1 050, Rhyolith 700-900 °C):
  // 50 % -> 1 175 °C, 60 % -> 1 029 °C, 72 % -> 854 °C; die Steigung haelt die Grenze Andesit|Dazit (63 %) im Band der Zaehigkeit
  // des Kerns (Giordano et al. 2008: Andesit-Strom <= 10^9,3 Pa s)
  const tempAus = (sio2) => clamp(1175 - 14.6 * (sio2 - 50), 700, 1650);
  // Luftdruck am Fuss: Standard-Atmosphaere, Skalenhoehe 8 434 m (U.S. Std. Atm. 1976; Bs eigene Probe: 0,65 bar auf 3,7 km)
  const luftAus = (p0, hM) => clamp(p0 * Math.exp(-Math.max(hM, 0) / 8434), 0, 1);
  // Aeusseres Wasser: Meer ueber dem Fuss — surtseyanisch bis ~100 m, mit der Tiefe unterdrueckt, ab ~1 km keine Fragmentation durch
  // Wasser (Kokelaar 1986; Head & Wilson 2003), surtseyanisch nur am kleinen Bau (White & Ross 2011: Maare und Tuffkegel < 1 km³;
  // der grosse Schild im Flachmeer ist eine Insel); an Land das Grundwasser nach Niederschlag, unter der Schwelle der Maare (0,15) —
  // es schaerft die Explosivitaet auch am grossen Bau (Kilauea 1790 und 1924: phreatische Phasen am nassen Schild, McPhie et al. 1990)
  const wasserAus = (hM, regenMm, Vm3) => {
    const tief = -hM, klein = 1 - sstep(1e9, 1e11, Vm3);
    const meer = tief > 0 ? 0.6 * (1 - sstep(100, 1000, tief)) * klein : 0;
    const grund = tief > 0 ? 0 : 0.12 * sstep(300, 3000, regenMm);
    return clamp(Math.max(meer, grund), 0, 1);
  };
  // DER PRAEGENDE AUSBRUCH (GESCHICHTE des Bauwerks, nicht der laufende): sein Volumen als Anteil des Bauwerks, log-gleich aus der Saat.
  //  explosiv (bogen): 1e-4 ... 0,3 (Fuego 1974 0,1 km³ an 73 km³ ~ 1e-3; Mazama 50 km³ an ~120 km³ ~ 0,4, Bacon 1983)
  //  effusiv (hotspot, ruecken, trapp): 3e-6 ... 3e-5 (Mauna Loa 1950 0,38 km³ an ~8e4 km³)
  const praegAus = (Vm3, u, explosiv) => Math.max(Vm3 * (explosiv ? logU(1e-4, 0.3, u) : logU(3e-6, 3e-5, u)), 1e5);

  const GROESSEN = [
    { name: 'art', achse: 'Art', werte: ['bogen', 'hotspot', 'ruecken', 'trapp'], wert: 'bogen', buch: 'planet-core.js planetVulkane', quelle: 'VULKAN_ART der Welt (Zahl oder Name); waehlt das Band von SiO2, Gas, Foerderrate, Wachsdauer, Ruhe und Dauer (Gill 1981; Wallace 2005; White, Crisp & Spera 2006; Siebert et al. 2010)' },
    { name: 'id', achse: 'Saat', einheit: '', min: 1, max: 999999999, wert: 7, buch: 'planet-core.js planetVulkane', quelle: 'Kennung je Kegel der Welt (vulkanId) -> Saat des Feldes, jede freie Variation im Band der Art und der Kalender der Ausbrueche' },
    { name: 'alterMa', achse: 'Alter', einheit: 'Ma', min: 0, max: 84, wert: 0, buch: 'planet-core.js planetVulkane', quelle: 'Zeit seit dem Ausbruch der Stuetze (hotspot tau, trapp a; bogen/ruecken 0)' },
    { name: 'aktiv', achse: 'Alter', werte: [1, 0], wert: 1, buch: 'planet-core.js planetVulkane', quelle: 'aktiv der Welt (hotspot tau < 3,5 Ma; bogen s·wBogen > 0,12; ruecken dv·wRift > 0,15; trapp a < 2 Ma) — erloschen: kein laufender Ausbruch, die Uhr des Kerns steht an ihrem Ende' },
    { name: 'bergAlterA', achse: 'Alter', einheit: 'a', min: 1e3, max: 1e6, wert: 0, fund: 'Alter des Bauwerks fuer bogen/ruecken: die Welt kennt das Alter der Kette, nicht das des Bergs (vAlter = 0, planet-core.js:1670/1691); bis dahin aus der Saat im Band der Art', quelle: 'Davidson & de Silva 2000 (Encycl. Volcanoes): Bogen-Bauwerke 1e4-1e6 a' },
    { name: 'praegKm3', achse: 'Alter', einheit: 'km³', min: 1e-4, max: 100, wert: 0, fund: 'Volumen des praegenden Ausbruchs (Caldera, Maar, Kammer): die Welt traegt keine Geschichte des Bauwerks; bis dahin aus der Saat als Anteil des Bauwerks', quelle: 'Bacon 1983 (Mazama 50 km³ -> Crater Lake); Lorenz 1986 (Maare); Fuego 1974 0,1 km³' },
    { name: 'hoeheKm', achse: 'Ort', einheit: 'km', min: -6, max: 6, wert: 1.35, buch: 'planet-core.js planetVulkane', quelle: 'Hoehe des Fusses ueber dem Meer: Luftdruck (Standard-Atmosphaere) und Wassertiefe (Kokelaar 1986; Head & Wilson 2003)' },
    { name: 'breite', achse: 'Ort', einheit: 'rad', min: -1.22, max: 1.22, wert: 0.2525, buch: 'planet-core.js planetVulkane', quelle: 'geographische Breite -> p.breite in Grad (Bs Sonne im Studio; in der Welt leuchtet die Welt)' },
    { name: 'g', achse: 'Ort', einheit: 'm/s²', min: 1.6, max: 24.8, wert: 9.81, buch: 'planet-core.js planetPlan', quelle: 'plan.koerper.g — die Schwere traegt den hoechsten Berg (B: Hmax ~ g^-0,8; Erde 9,81, Mars 3,71)' },
    { name: 'bodenDruckBar', achse: 'Ort', einheit: 'bar', min: 0, max: 1.013, wert: 1.013, fund: 'Bodendruck des Koerpers: plan.koerper traegt keinen; bis dahin der der Erde (1,013 bar)', quelle: 'U.S. Standard Atmosphere 1976' },
    { name: 'regenMm', achse: 'Standort', einheit: 'mm/a', min: 0, max: 4000, wert: 1500, buch: 'planet-core.js planetKlima', quelle: 'niederschlagMm des Orts -> Grundwasser am kleinen Bau (Lorenz 1986; White & Ross 2011)' },
    { name: 'windMs', achse: 'Standort', einheit: 'm/s', min: 0, max: 30, wert: 6.4, buch: 'phyto-wetter.js wetterFeldAm(...).wind × WIND_FELD.sturmMS × windProfil(h)', quelle: 'der Wind der Welt am Ort beim Beginn des Ausbruchs (p.weltBeginnTag), in der halben Hoehe der Saeule h = Hsaeule/2 aus WELT.KERN.derive (der Wind liest derive nicht zurueck) — Bomben, Fahne, Kiste der Saeule' },
    { name: 'windri', achse: 'Standort', einheit: '°', min: 0, max: 360, werte: [0, 90, 180, 270], wert: 110, buch: 'phyto-wetter.js windGrund(saat) -> atan2(x, z)', quelle: 'die Grundrichtung der Welt, wohin der Wind weht (Spiel x Ost, z Sued; dieselbe Konvention wie windvek des Kerns) — der Durchbruch des Stroms im Lee (Kern Z. 305), Fahne und Bomben' },
    { name: 'jahr', achse: 'Epoche', einheit: 'a', min: -3000, max: 2100, wert: 2000, buch: 'stamm/feld-dsl.js _entwurfAkt akt.jahrOrt (studio-wort.js _werkDerZeit)', quelle: 'das Jahr der Welt am Ort: der Kalender der Ausbrueche zaehlt ab ihm (Uhr des Kalenders = Jahr · 365,2425 d + Tag der Prozesse)' },
    { name: 'ruheA', achse: 'Epoche', einheit: 'a', min: 1, max: 3000, wert: 0, fund: 'Ruhezeit zwischen Ausbruechen: die Welt traegt kein Buch der Ausbrueche; bis dahin aus der Saat im Band der Art', quelle: 'Siebert, Simkin & Kimberly 2010; Lockwood & Lipman 1987; Tan et al. 2016; Self et al. 2006' },
    { name: 'dauerD', achse: 'Epoche', einheit: 'd', min: 0.02, max: 3650, wert: 0, fund: 'Dauer des laufenden Ausbruchs: kein Buch der Ausbrueche; bis dahin aus der Saat des Ausbruchs im Band der Art (hoechstens 0,8 Ruhe)', quelle: 'Siebert et al. 2010 (Median 7 Wochen); Thordarson & Self 1993' },
    { name: 'weltTag', achse: 'Tageszeit', einheit: 'd', min: 0, max: 3650, wert: 0, buch: 'stamm/feld-leben.js _weltTag (der Tag der Prozesse; Lava, Narbe, Pegel lesen ihn; 1 d = 86 400 s Natur-Zeit, kalender.stundeS)', quelle: 'die Welt-Uhr -> t des Kerns (s seit dem Beginn des laufenden Ausbruchs) und die Ortszeit bei t = 0' },
  ];
  const ACHSEN = {
    Art: { gilt: true },
    Saat: { gilt: true },
    Ort: { gilt: true },
    Kultur: { gilt: false, grund: 'ein Vulkan traegt keine Kultur; Menschen bauen nicht am Kegel' },
    Standort: { gilt: true },
    Epoche: { gilt: true },
    Alter: { gilt: true },
    Jahreszeit: { gilt: false, grund: 'kein Gesetz des Ausbruchs liest die Saison: der Wind der Welt liest Uhr und Jahr, nicht die Phase (phyto-wetter windGrund, wetterAt); den Schnee legt die Welt (gelaende-core schneePegel), B kennt keinen; Schmelzwasser als wasser kippte X und den Formtyp im Jahr — der Kern traegt EIN wasser fuer Bau und Ausbruch' },
    Tageszeit: { gilt: true },
    // OFFEN mit Grund: die Welt reicht die Naehe als Zahl (Pixel, feld-dsl.js entwurfNaehe -> build(p, naehe, true)), der Kern liest ein
    // Auge {cx, cy, cz, pix, dichte} (Kern Z. 386-391) — die Zahl faellt dort auf die Vorgabe (Auge 3 L, pix 0,0006), und das Werk
    // (Strom, Saeule) stuft nicht nach Naehe, nur Boden, Steine und Gras um das Auge (Fund: der Leser reicht das Auge im Raum des Werks)
    'Nähe': { gilt: true, weg: 'build(p, naehe) — das zweite Argument des Vertrags, nicht die Bindung' },
  };

  const artVon = (a) => (typeof a === 'number' ? ARTEN[a] : a) in LAGE ? (typeof a === 'number' ? ARTEN[a] : a) : 'bogen';
  const wert = (w, g) => (w && w[g.name] !== undefined && w[g.name] !== null ? w[g.name] : g.wert);

  // w -> der Zwischenstand der Bindung (alles, was lehren lesen)
  function satz(w) {
    const v = {}; for (const g of GROESSEN) v[g.name] = wert(w, g);
    const art = artVon(v.art), L = LAGE[art], id = v.id;
    const u = (k) => hh(id, k);
    const sio2 = mix(L.sio2[0], L.sio2[1], u(1));
    const gas = mix(L.gas[0], L.gas[1], u(2));
    const Q = logU(L.Q[0], L.Q[1], u(3));                                     // km³/ka
    const alterWelt = v.alterMa * 1e6;
    const alter = clamp(v.bergAlterA > 0 ? v.bergAlterA : (alterWelt >= 1e3 ? alterWelt : logU(L.alter0[0], L.alter0[1], u(4))), 1, 1e9);
    const tWachs = Math.min(alter, L.tLeben);
    const Vm3 = Q * 1e9 * tWachs / 1000;
    const hM = v.hoeheKm * 1000;
    return { v, art, L, sio2, gas, Q, alter, tWachs, Vm3, hM, u };
  }
  // DER LAUFENDE AUSBRUCH (rein, aus der Uhr): die Uhr des Kalenders tau [d] = Jahr · 365,2425 + Tag der Prozesse. Je Vulkan ein Raster
  // aus Fenstern der Ruhezeit P mit der Phase phi (Saat-Kanaele 6, 7); im Fenster k genau EIN Ausbruch: Dauer (Kanal 1000+k, hoechstens
  // 0,8 P), Beginn im Fenster (Kanal 2000+k) — Fenster ueberlappen nie. Es gilt der Ausbruch des Fensters, sobald seine Unruhe beginnt
  // (30 d vor dem Beginn: die Uhr des Kerns setzt dort ein), sonst der vorige. Das Volumen ist, was die Langzeit-Rate in der Ruhe
  // nachfuellt (zeitgebunden, Bacon 1982; Mauna Loa: 30 km³/ka × 4,9 a = 0,15 km³ ↔ 1984 0,22 km³), die Rate Volumen / Dauer.
  function ereignis(s) {
    const B = LAUF[s.art], v = s.v, id = v.id;
    const P = (v.ruheA > 0 ? v.ruheA : logU(B.ruheA[0], B.ruheA[1], s.u(6))) * JAHR_D;
    const phi = s.u(7), tau = v.jahr * JAHR_D + v.weltTag;
    const fenster = (k) => {
      const dauer = Math.min(v.dauerD > 0 ? v.dauerD : logU(B.dauerD[0], B.dauerD[1], hh(id, 1000 + k)), 0.8 * P);
      return { k, dauer, beginn: (k + phi) * P + hh(id, 2000 + k) * (P - dauer) };
    };
    const k = Math.floor(tau / P - phi);
    let e = fenster(k);
    if (tau < e.beginn - VOR_D) e = fenster(k - 1);
    const Ve = s.Q * 1e6 * P / JAHR_D;                                     // m³ (Q km³/ka = 1e6 m³/a)
    return { P, tau, k: e.k, beginn: e.beginn, dauer: e.dauer, ende: e.beginn + e.dauer, Ve, rate: Ve / (e.dauer * 86400), naechstes: fenster(e.k + 1), t: (tau - e.beginn) * 86400 };
  }
  // die Uhr des Kerns an ihrem Ende (3,2e9 s), die Sonne des Kerns (stunde + t/3600) auf der Stunde der Uhr des Kalenders
  const amEnde = (tau) => T_MAX - ((((T_MAX / 3600 - 24 * frac(tau)) % 24) + 24) % 24) * 3600;
  // rein: w -> p, der VOLLSTAENDIGE Ursachen-Satz fuer KERN.derive / feld / build / bewege
  function bindung(w) {
    const s = satz(w), v = s.v;
    const p = KERN.grundwerte('fuego');
    p.buehne = 0;                                                           // die Kulisse ist Studio; die Welt traegt den Ort
    p.sio2 = s.sio2; p.temp = tempAus(s.sio2); p.gas = s.gas;
    p.alter = s.alter;
    p.wuchs = clamp(s.Q * s.tWachs / s.alter, 0.01, 150);                   // Mittel ueber das Alter: V = Q · tWachs
    p.g = clamp(v.g, 1.6, 24.8);
    p.luft = luftAus(v.bodenDruckBar, s.hM);
    p.wasser = wasserAus(s.hM, v.regenMm, s.Vm3);
    // der praegende Ausbruch -> Caldera, Maar, Kammer (WELT.KERN liest weltVerPraeg; der Kern las sie aus rate · dauer des laufenden)
    p.weltVerPraeg = v.praegKm3 > 0 ? v.praegKm3 * 1e9 : praegAus(s.Vm3, s.u(5), s.art === 'bogen');
    // der laufende Ausbruch -> rate, dauer, t (Saeule, Fahne, Bomben, Strom); erloschen: die kleinste Foerderung des Kerns (kein Strom,
    // Qf <= 0,02) und die Uhr an ihrem Ende (aktiv -> 0)
    const E = ereignis(s);
    if (v.aktiv >= 0.5) {
      p.rate = clamp(E.rate, 0.01, 2e5); p.dauer = clamp(E.dauer, 0.02, 3650);
      if (E.t < T_MAX) { p.t = E.t; p.stunde = 24 * frac(E.beginn); } else { p.t = amEnde(E.tau); p.stunde = 0; }
    } else { p.rate = 0.01; p.dauer = 0.02; p.t = amEnde(E.tau); p.stunde = 0; }
    p.weltRuht = v.aktiv >= 0.5 ? 0 : 1;                                     // erloschen: WELT.KERN stellt den Ausbruch ganz still
    p.wind = clamp(v.windMs, 0, 30);
    p.windri = ((v.windri % 360) + 360) % 360;
    p.breite = clamp(v.breite * 180 / Math.PI, -70, 70);
    p.saat = 1 + (Math.abs(Math.trunc(Number(v.id))) % 999);
    // fuer den Leser der Welt: Beginn und Ende des laufenden Ausbruchs im Tag der Prozesse (dort liest er den Wind)
    p.weltBeginnTag = E.beginn - v.jahr * JAHR_D; p.weltEndeTag = E.ende - v.jahr * JAHR_D;
    // fuer das Versinken der Hotspot-Inseln (WELT.KERN): Meerestiefe am Fuss, Absinken seit dem Hotspot, Zeit seit dem Hotspot
    // (keine Ursachen des Kerns: sein Gedaechtnis-Schluessel liest sie nicht, nur WELT.KERN — korrigiere prueft sie selbst)
    p.weltTiefeM = s.art === 'hotspot' ? Math.max(0, -s.hM) : 0;
    p.weltAlterMa = s.art === 'hotspot' ? Math.max(0, v.alterMa) : 0;
    p.weltSinkM = absinken(p.weltAlterMa);
    return p;
  }
  const VORKOMMEN = { art: 'gelaendeform', buch: 'planet-core.js planetVulkane' };
  // die Lehren der Bindung: [{ name, soll, quelle, ist, wahr }]
  function lehren(w) {
    const s = satz(w), p = bindung(w), d = KERN_WELT.derive(p), L = [];
    const add = (name, soll, quelle, ist, wahr) => L.push({ name, soll, quelle, ist, wahr: !!wahr });
    const B = s.L;
    add('Magma der Lage', `${s.art}: SiO2 ${B.sio2[0]}–${B.sio2[1]} %, H2O ${B.gas[0]}–${B.gas[1]} %`, 'Gill 1981; Gale et al. 2013; Wallace 2005; Plank et al. 2013',
      `SiO2 ${p.sio2.toFixed(1)} %, H2O ${p.gas.toFixed(2)} %`, p.sio2 >= B.sio2[0] && p.sio2 <= B.sio2[1] && p.gas >= B.gas[0] && p.gas <= B.gas[1]);
    const t50 = tempAus(50), t60 = tempAus(60), t72 = tempAus(72);
    add('Temperatur aus SiO2', 'Basalt 1 100–1 250 · Andesit 950–1 050 · Rhyolith 700–900 °C', 'Spera 2000 (Encycl. Volcanoes)',
      `${t50.toFixed(0)} · ${t60.toFixed(0)} · ${t72.toFixed(0)} °C (hier ${p.temp.toFixed(0)})`, t50 >= 1100 && t50 <= 1250 && t60 >= 950 && t60 <= 1050 && t72 >= 700 && t72 <= 900);
    const ws = d.wSchild + d.wKegel + d.wStrato + d.wDom + 1e-9, nass = d.phreato > 0.4;
    if (s.art === 'bogen') add('Formtyp der Lage', 'Bogen: Kegel oder Strato (Gewicht >= 0,6)', 'Davidson & de Silva 2000; Wood 1980',
      `Kegel ${(d.wKegel / ws).toFixed(2)} · Strato ${(d.wStrato / ws).toFixed(2)}${nass ? ' · Maar' : ''}`, nass || (d.wKegel + d.wStrato) / ws >= 0.6);
    else add('Formtyp der Lage', `${s.art}: Schild (Gewicht >= 0,6)`, 'Walker 1993 (Basalt-Schilde); Rowland & Garbeil 2000',
      `Schild ${(d.wSchild / ws).toFixed(2)}${nass ? ' · Maar' : ''}`, nass || d.wSchild / ws >= 0.6);
    add('Langzeit-Foerderrate', `${s.art}: ${B.Q[0]}–${B.Q[1]} km³/ka`, 'White, Crisp & Spera 2006', `${s.Q.toFixed(2)} km³/ka · Bau ${(d.V / 1e9).toFixed(1)} km³ in ${(s.tWachs / 1e3).toFixed(0)} ka`,
      s.Q >= B.Q[0] && s.Q <= B.Q[1] && Math.abs(d.V - s.Vm3) <= 1e-6 * s.Vm3 + 1);
    if (!(s.v.alterMa * 1e6 >= 1e3) && !(s.v.bergAlterA > 0)) add('Alter des Bauwerks (Saat)', `${(B.alter0[0] / 1e3).toFixed(0)}–${(B.alter0[1] / 1e3).toFixed(0)} ka`, 'Davidson & de Silva 2000; Hildreth 2007',
      `${(s.alter / 1e3).toFixed(1)} ka`, s.alter >= B.alter0[0] && s.alter <= B.alter0[1]);
    const l37 = luftAus(1.013, 3700);
    add('Luftdruck der Hoehe', '0,65 bar auf 3,7 km', 'U.S. Std. Atm. 1976 (Bs Probe)', `${l37.toFixed(3)} bar (hier ${p.luft.toFixed(3)} auf ${(s.hM / 1000).toFixed(2)} km)`, Math.abs(l37 - 0.65) < 0.03);
    const pS = KERN.derive(Object.assign({}, p, { wasser: wasserAus(-130, 0, 1e9) })).phreato, pT = KERN.derive(Object.assign({}, p, { wasser: wasserAus(-1500, 0, 1e9) })).phreato;
    add('Wasser ueber dem Schlot', 'Surtsey 130 m: phreatomagmatisch · 1,5 km: keine Fragmentation durch Wasser', 'Kokelaar 1986; Head & Wilson 2003',
      `phreato ${pS.toFixed(2)} · ${pT.toFixed(2)} (hier ${d.phreato.toFixed(2)})`, pS > 0.6 && pT < 0.05);
    if (s.art === 'bogen') add('Volumen des Bogen-Bauwerks', '1–350 km³ (Kaskaden meist 10–100, Shasta ~350)', 'Hildreth 2007 (USGS PP 1744)', `${(d.V / 1e9).toFixed(1)} km³`, d.V >= 1e9 && d.V <= 3.5e11);
    if (s.art === 'bogen' && !nass) add('Hoehe ueber dem Fuss (Bogen)', '0,2–4,5 km', 'Paricutin 0,4 · Fuego 2,4 · Mayon 2,5 · Kljutschewskaja ~4,3 km ueber der Senke (GVP Smithsonian)', `${(d.H / 1000).toFixed(2)} km`, d.H >= 200 && d.H <= 4500);
    // DER AUSBRUCH
    const E = ereignis(s), BL = LAUF[s.art], P = E.P / JAHR_D, eps = 1e-9;
    const ruheFrei = !(s.v.ruheA > 0), dauerFrei = !(s.v.dauerD > 0);
    if (ruheFrei) add('Ruhezeit der Lage', `${s.art}: ${BL.ruheA[0]}–${BL.ruheA[1]} a`, 'Siebert, Simkin & Kimberly 2010; Lockwood & Lipman 1987; Tan et al. 2016; Self et al. 2006',
      `${P.toFixed(1)} a`, P >= BL.ruheA[0] * (1 - eps) && P <= BL.ruheA[1] * (1 + eps));
    if (dauerFrei) add('Dauer des Ausbruchs', `${s.art}: ${BL.dauerD[0]}–${BL.dauerD[1]} d (bogen Mitte 49 d), hoechstens 0,8 der Ruhe`, 'Siebert et al. 2010 (Median 7 Wochen); Thordarson & Self 1993 (Laki 8 Monate)',
      `${E.dauer.toFixed(1)} d bei Ruhe ${P.toFixed(1)} a`, E.dauer <= 0.8 * E.P * (1 + eps) && E.dauer <= BL.dauerD[1] * (1 + eps) && (E.dauer >= BL.dauerD[0] * (1 - eps) || Math.abs(E.dauer - 0.8 * E.P) < 1e-6 * E.P));
    if (ruheFrei && dauerFrei) add('Foerderrate des Ausbruchs', `${s.art}: ${BL.rate[0]}–${BL.rate[1]} m³/s`, 'Mastin et al. 2009; Lockwood et al. 1987 (Mauna Loa 1984 ~120); Thordarson & Self 1993 (Laki ~700)',
      `${E.rate.toPrecision(3)} m³/s · ${(E.Ve / 1e9).toPrecision(2)} km³`, E.rate >= BL.rate[0] && E.rate <= BL.rate[1]);
    const vML = 30 * 1e6 * 4.9;
    add('Volumen je Ausbruch (Mauna-Loa-Probe)', '30 km³/ka × 4,9 a ↔ 1984: 0,22 km³ (Faktor 2)', 'Lockwood & Lipman 1987; Lockwood et al. 1987', `${(vML / 1e9).toFixed(2)} km³`, vML / 2.2e8 >= 0.5 && vML / 2.2e8 <= 2);
    add('Ein Ausbruch je Fenster', 'Ende <= Beginn des naechsten · die Uhr des Kerns in [−30 d, 3,2e9 s] · die Unruhe beginnt 30 d vor dem Beginn', 'DENKWEISE Satz 8 (GESCHICHTE: ein Ereignis mit Zeit, danach Funktion)',
      `Fenster ${E.k}: ${(E.ende - E.beginn).toFixed(1)} d, naechstes nach ${(E.naechstes.beginn - E.ende).toFixed(0)} d · t ${p.t.toExponential(2)} s`,
      E.ende <= E.naechstes.beginn + eps && p.t >= T_MIN && p.t <= T_MAX && (s.v.aktiv >= 0.5 ? E.tau >= E.beginn - VOR_D - eps : true));
    if (!(s.v.aktiv >= 0.5)) add('Erloschen ruht', 'keine Saeule, kein Gas, keine Explosion, kein Strom, keine Taetigkeit', 'planet-core planetVulkane aktiv',
      `Saeule ${d.Hsaeule.toFixed(0)} m · Gas ${d.gasFluss} · Explosionen ${KERN_WELT.explosionen(p, p.t - 3600, p.t).length} · Strom ${d.Lstrom.toFixed(0)} m · aktiv ${KERN_WELT.aktiv(p, p.t).toExponential(1)}`,
      d.Hsaeule === 0 && d.gasFluss === 0 && d.Lstrom === 0 && KERN_WELT.explosionen(p, p.t - 3600, p.t).length === 0 && KERN_WELT.aktiv(p, p.t) < 1e-6);
    return L;
  }
  // =====================================================================================
  //  UEBERSCHRIEBEN — Fehler im Gesetz des Entwerfers, an den Saetzen der Welt gemessen, hier korrigiert (sein Block bleibt byte-gleich).
  //  Der Weg: der Kern liest seine Form aus dem EINEN Gedaechtnis D(p) (KERN.D gibt dasselbe Objekt zurueck). korrigiere(p) schreibt die
  //  korrigierten Groessen in dieses Objekt (Marke _welt = die Welt-Werte des Satzes) — feld, gelaende, bett, build, bewege, lehren des
  //  Kerns lesen danach die korrigierte Form, auch das Versinken, ohne dass eine Zeile des Kerns doppelt steht. Ein Satz mit anderen
  //  Welt-Werten unter demselben Schluessel rechnet aus dem rohen derive neu (fest.cjs: jede Reihenfolge gibt dasselbe).
  // =====================================================================================
  const DEG = Math.PI / 180;
  // Absinken der Insel seit sie den Hotspot verliess: wiedererwaermte Lithosphaere kuehlt wie Meeresboden (Detrick & Crough 1978;
  // Parsons & Sclater 1977: 350 m · √t), Bezugsalter 25 Ma — m, t in Ma
  function absinken(tMa) { return tMa > 0 ? 350 * (Math.sqrt(tMa + 25) - 5) : 0; }
  // Abtrag des Teils ueber dem Meer nach Ende des Schildstadiums (~1 Ma), Zeitskala 3 Ma (Hawaii-Kette: Kauai 5,1 Ma 1,6 km, Nihoa 7,2 Ma
  // 0,27 km, Necker 10,3 Ma 0,08 km, Midway 28 Ma Atoll; Clague & Dalrymple 1987) — danach die Plattform an der Wellenbasis (Guyot,
  // Menard & Ladd 1963), die mit dem Absinken unter das Meer geht
  function kappe(p, H) {
    if (!(p.weltTiefeM > 0)) return Infinity;
    const ueber = Math.max(0, H - (p.weltTiefeM - p.weltSinkM));
    if (ueber <= 0) return Infinity;
    // nie unter den Fuss: liegt der Meeresboden der Welt flacher als das Absinken (ihr eigener Kegel steht dort, Fund 2), bleibt der Fuss
    return Math.max(0, H - ueber * (1 - Math.exp(-Math.max(0, p.weltAlterMa - 1) / 3)));
  }
  const weltWerte = (p) => p.weltTiefeM + '|' + p.weltAlterMa + '|' + p.weltSinkM + '|' + p.weltVerPraeg + '|' + p.weltRuht;
  function korrigiere(p) {
    const d = KERN.D(p), wk = weltWerte(p);
    if (d._welt === wk) return d;
    const r = d._welt === undefined ? d : KERN.derive(p);                  // roh: das Gedaechtnis, solange nichts darin korrigiert ist
    const n = {};
    // (1) SCHLACKENKEGEL SIND KLEIN: der Kern mischt Kegel und Strato ueber 0,3-30 km³ und baut „Kegel“ bis 1 km Hoehe; Schlackenkegel
    //     haben im Mittel 0,02 km³ und 90 m Hoehe, kaum einer ueber 1 km³ (Hasenaka & Carmichael 1985; Wood 1980) -> Uebergang 0,05-1 km³
    const klein = 1 - sstep(0.05e9, 1e9, r.V), xs = sstep(0.3, 0.6, r.X);
    n.wDom = sstep(9.5, 11.5, r.logEtaStrom) * (1 - xs); n.wSchild = (1 - xs) * (1 - n.wDom); n.wKegel = xs * klein; n.wStrato = xs * (1 - klein);
    const ws = n.wDom + n.wSchild + n.wKegel + n.wStrato + 1e-9;
    n.theta = mix(r.thetaLava, 30 + 3 * n.wKegel / ws, r.X);
    n.a = (n.wSchild * 2 + n.wKegel * 1 + n.wStrato * 1 + n.wDom * 2) / ws;
    n.b = (n.wSchild * 0.7 + n.wKegel * 1 + n.wStrato * 1.5 + n.wDom * 0.33) / ws;
    n.rho0 = 0.4 * n.wKegel / ws;
    let kv = n.rho0 * n.rho0; for (let i = 0; i < 64; i++) { const s = (i + 0.5) / 64, q = n.rho0 + (1 - n.rho0) * s; kv += 2 * q * Math.pow(1 - Math.pow(s, n.a), n.b) * (1 - n.rho0) / 64; }
    n.kv = kv;
    const tn = Math.tan(n.theta * DEG) * (1 - n.rho0), H0 = Math.cbrt(r.V * tn * tn / (Math.PI * kv));
    n.H0 = H0 / Math.pow(1 + Math.pow(H0 / r.Hmax, 4), 0.25);
    n.R = n.H0 / tn * Math.sqrt(H0 / n.H0);
    n.H = n.H0 * (1 - 0.12 * r.erosion * (1 - Math.exp(-p.alter / 400000))) * (1 - 0.9 * r.phreato);
    n.Rk = n.R * (0.40 * n.wKegel + 0.025 * n.wStrato + 0.012 * n.wSchild + 0.02 * n.wDom) / ws + 12;
    n.tiefK = n.Rk * (0.35 * n.wKegel + 0.55 * n.wStrato + 0.3 * n.wSchild + 0.1 * n.wDom) / ws;
    // (2) DER PRAEGENDE AUSBRUCH formt Caldera, Maar und Kammer: der Kern las sie aus rate · dauer — dem laufenden Ausbruch, der in der
    //     Welt mit der Uhr wechselt; die Caldera von Crater Lake ist die von Mazama 7,7 ka (Bacon 1983), nicht die der heutigen Unruhe
    const Vp = p.weltVerPraeg > 0 ? p.weltVerPraeg : r.Ver;
    n.VerPraeg = Vp;
    // (3) DIE SCHILD-CALDERA LEBT NUR IM SCHILDSTADIUM: der Kern laesst sie ab 0,2 Ma fuer immer stehen (243 von 249 Hotspots der Welt
    //     mit Caldera > 2 km); die Nachschild-Decke fuellt sie, Mauna Kea und Haleakala (~1 Ma) tragen keine (Clague & Dalrymple 1987)
    n.Rcal = Math.sqrt(Vp / (Math.PI * r.calTief)) * sstep(2e9, 2e10, Vp) * sstep(0.5, 0.8, r.X)
      + 0.035 * n.R * n.wSchild / ws * sstep(2e4, 2e5, p.alter) * (1 - sstep(6e5, 1.2e6, p.alter));
    n.Rmaar = 0.75 * Math.cbrt(Math.max(Vp, 1)) * r.phreato; n.Dmaar = 0.32 * n.Rmaar;
    n.kammerR = clamp(Math.cbrt(Math.max(Vp, 1e6) * 10 / (4.19)), 400, 9000);
    // (4) DAS VERSINKEN steht im Gedaechtnis: das Profil H(1 − s^a)^b wird an der Kappe k abgeschnitten — H -> k, der Rand der Plattform
    //     rho0 -> rho* mit H(1 − s*^a)^b = k; Krater und Caldera sind nach 200 m Abtrag fort (stetig). So sehen feld, gelaende, bett,
    //     build und bewege des Kerns die Plattform selbst (bis hier eine Huelle um feld/gelaende: build und bewege sahen den alten Gipfel)
    n.Hkern = n.H;
    const k = kappe(p, n.H);
    if (k < n.H) {
      const kk = Math.max(k, 1), sk = Math.pow(1 - Math.pow(kk / n.H, 1 / n.b), 1 / n.a), f = sstep(0, 200, n.H - kk);
      n.rho0 = n.rho0 + (1 - n.rho0) * sk; n.H = kk;
      n.Rk = mix(n.Rk, 12, f); n.tiefK *= 1 - f; n.Rcal *= 1 - f;
    }
    n.Dbarranca = n.H * (0.045 + 0.08 * r.erosion) * (0.3 + 0.7 * sstep(5, 500, p.alter));
    // die Folgen derselben Rechnung des Kerns (Strom, Schichten, groesste Laenge) mit der korrigierten Form
    const sa = Math.sin(clamp(n.theta * 0.75, 1.5, 30) * DEG);
    n.hStrom = clamp(Math.cbrt(3 * r.etaS * r.Qf / (r.rho * p.g * sa * r.wStrom)), 0.3, 60);
    // (5) KEIN STROM IST DICKER ALS EIN VIERTEL SEINER BREITE: bei kleiner Foerderung zaeher Lava rechnete der Kern 60 m dick auf 3 m Breite
    //     und damit Stroeme bis 2,5 km aus 0,03 m³/s; Loben und Coulees tragen Breite/Dicke >= 3-10 (Fink & Griffiths 1998) -> wo
    //     w < 4h, gilt w = 4h und Jeffreys gibt h = (3 eta Qf / (rho g sin a · 4))^(1/4)
    n.wStrom = r.wStrom;
    if (n.wStrom < 4 * n.hStrom) { n.hStrom = clamp(Math.pow(3 * r.etaS * r.Qf / (r.rho * p.g * sa * 4), 0.25), 0.3, 60); n.wStrom = Math.max(r.wStrom, 4 * n.hStrom); }
    n.Lstrom = r.Qf > 0.02 && n.wDom < 0.6 ? clamp(r.Qf * n.hStrom / (300 * 7e-7 * n.wStrom), 30, 3 * n.R + 2000) : 0;
    n.uStrom = Math.min(r.rho * p.g * sa * n.hStrom * n.hStrom / (3 * r.etaS), Math.sqrt(p.g * n.hStrom * sa / 0.01));
    // (6) DER ERLOSCHENE VULKAN RUHT: der Kern kennt keinen Vulkan ohne Ausbruch — seine kleinste Foerderung (0,01 m³/s) stellte an den
    //     erloschenen Hotspots der Welt eine Saeule von 80 m und entgaste; erloschen (planetVulkane aktiv 0) gibt es keine Saeule,
    //     keine Explosion, keine Fontaene, kein Gas, keinen Strom
    n.Hsaeule = r.Hsaeule; n.saeuleStetig = r.saeuleStetig; n.explRate = r.explRate; n.explMini = r.explMini; n.fontaene = r.fontaene; n.Hfontaene = r.Hfontaene; n.gasFluss = r.gasFluss; n.Qf = r.Qf;
    if (p.weltRuht > 0) { n.Hsaeule = 0; n.saeuleStetig = 0; n.explRate = 0; n.explMini = 0; n.fontaene = 0; n.Hfontaene = 0; n.gasFluss = 0; n.Qf = 0; n.Lstrom = 0; }
    n.schicht = clamp(n.H / 60, 4, 120);
    n.L = Math.max(2 * n.R, n.Hsaeule, 2 * (n.Rmaar + n.Rcal), 300);
    if (r !== d) Object.assign(d, r);
    Object.assign(d, n); delete d._bett; d._welt = wk;
    return d;
  }
  // (7) STROMLAENGE: die Lehre des Kerns misst jeden Strom an einem festen Band (zaeh: Fuego 0,5-3 km; hawaiianisch 2-50 km), gleich ob
  //     0,07 oder 27 m³/s fliessen; die Laenge folgt der Foerderrate unterlinear (Walker 1973; Malin 1980; Calvari & Pinkerton 1998:
  //     Etna 1 m³/s ~1 km, 10 m³/s ~4 km) -> L = c · Qf^0,6 km, c zaeh 0,3-4 (Fuego 0,67 m³/s: 0,24-3,2 km), hawaiianisch 0,5-5
  //     (Mauna Loa 1984 27 km bei ~120 m³/s: c 1,5; Kilauea 2018 Spalte 8 13 km bei ~100 m³/s: c 0,8)
  const STROM_C = { zaeh: [0.3, 4], hawaii: [0.5, 5] };
  const KERN_WELT = Object.assign({}, KERN);
  // jedes Glied, das p liest, geht durch das korrigierte Gedaechtnis; zeichne liest den Bau (build), nicht p
  for (const f of ['feld', 'gelaende', 'build', 'kennwerte', 'warum', 'bett', 'front', 'aktiv', 'explosionen']) KERN_WELT[f] = (p, ...a) => (korrigiere(p), KERN[f](p, ...a));
  KERN_WELT.bewege = (G, p, opt) => (korrigiere(p), KERN.bewege(G, p, opt));
  KERN_WELT.D = (p) => korrigiere(p);
  KERN_WELT.derive = (p) => { const d = Object.assign({}, korrigiere(p)); delete d._bett; return d; };
  KERN_WELT.lehren = (p) => {
    const d = korrigiere(p), L = KERN.lehren(p);
    const i = L.findIndex((l) => l.name === 'Stromlaenge (Graetz)');
    if (i >= 0) {
      const haw = p.sio2 < 52 && d.X < 0.2, c = haw ? STROM_C.hawaii : STROM_C.zaeh, q = Math.pow(d.Qf, 0.6), lo = c[0] * q, hi = c[1] * q;
      L[i] = { name: 'Stromlaenge (Graetz)', soll: `${haw ? 'hawaiianisch' : 'zaeh'}: L = ${c[0]}–${c[1]} km × Qf^0,6 = ${lo.toFixed(2)}–${hi.toFixed(2)} km`, quelle: 'Walker 1973; Malin 1980; Calvari & Pinkerton 1998; Lockwood et al. 1987 (Mauna Loa 1984: 27 km); Neal et al. 2019 (Kilauea 2018: 13 km) — UEBERSCHRIEBEN', ist: (d.Lstrom / 1000).toFixed(2) + ' km', ok: d.Lstrom >= 1000 * lo * 0.8 && d.Lstrom <= 1000 * hi * 1.25 };
    }
    for (const l of lehrenUeber(p)) L.push(l);
    return L;
  };
  // die Lehren der ueberschriebenen Stellen (Format des Kerns: ok)
  function lehrenUeber(p) {
    const L = [], add = (name, soll, quelle, ist, ok) => L.push({ name, soll, quelle, ist, ok: !!ok });
    const d = korrigiere(p), H = d.H, Hkern = d.Hkern, wKegel = d.wKegel, phreato = d.phreato, V = d.V, Rcal = d.Rcal, Ver = d.Ver, Vp = d.VerPraeg;
    if (wKegel > 0.4 && phreato < 0.4) add('Schlackenkegel ist klein', 'H <= 300 m, V <= 1 km³', 'Wood 1980; Hasenaka & Carmichael 1985 (Mittel 0,021 km³, 90 m)', `${H.toFixed(0)} m · ${(V / 1e9).toFixed(2)} km³`, H <= 300 && V <= 1e9);
    // die Caldera folgt dem praegenden Ausbruch, nie dem laufenden (Bezug: derselbe Satz mit tausendfacher Foerderung)
    const dl = korrigiere(Object.assign({}, p, { rate: Math.min(p.rate * 1000, 2e5) }));
    add('Caldera aus dem praegenden Ausbruch', 'Caldera und Maar bleiben, wenn der laufende Ausbruch wechselt', 'Bacon 1983 (Crater Lake aus Mazama, nicht aus der Unruhe von heute); Lorenz 1986',
      `praegend ${(Vp / 1e9).toPrecision(2)} km³, laufend ${(Ver / 1e9).toPrecision(2)} km³ · Caldera ${(2 * Rcal).toFixed(0)} m ↔ ${(2 * dl.Rcal).toFixed(0)} m bei ×1000`, Math.abs(dl.Rcal - Rcal) < 1e-6 * (Rcal + 1));
    // Probe der Kegel-Gesetze an einem reinen Kegel (Paricutin-Mass) — der Kern mischt sie sonst nie mehr in die Welt
    const pk = Object.assign({}, p, { sio2: 55, temp: 1080, gas: 2, wuchs: 80, alter: 2, wasser: 0, luft: 0.8, g: 9.81, weltTiefeM: 0, weltAlterMa: 0, weltSinkM: 0 }), dk = korrigiere(pk);
    add('Reiner Schlackenkegel (Probe 0,16 km³)', 'H/W 0,18 ± 0,05 · Krater/Basis 0,40 ± 0,1', 'Wood 1980 (910 Kegel)', `${(dk.H / (2 * dk.R)).toFixed(3)} · ${((dk.Rk - 12) / dk.R).toFixed(2)} (Kegel ${dk.wKegel.toFixed(2)})`,
      Math.abs(dk.H / (2 * dk.R) - 0.18) < 0.05 && Math.abs((dk.Rk - 12) / dk.R - 0.4) < 0.1);
    // die Schild-Caldera im Schildstadium und danach (Bezug: Hotspot-Schild, 0,4 Ma und 1,5 Ma, ohne Versinken)
    const wsd = (a) => korrigiere(Object.assign({}, p, { sio2: 48.5, temp: 1200, gas: 0.4, wasser: 0, wuchs: 50, alter: a, weltTiefeM: 0, weltAlterMa: 0, weltSinkM: 0, weltVerPraeg: 1e7 }));
    const c4 = 2 * wsd(4e5).Rcal, c15 = 2 * wsd(1.5e6).Rcal;
    add('Schild-Caldera nur im Schildstadium', '0,4 Ma: 2–8 km (Mauna Loa 3×5, Fernandina 4×6) · 1,5 Ma: keine (Mauna Kea, Haleakala)', 'Clague & Dalrymple 1987; Rowland & Munro 1992',
      `${(c4 / 1000).toFixed(1)} km · ${(c15 / 1000).toFixed(1)} km`, c4 >= 2000 && c4 <= 8000 && c15 < 100);
    // das Versinken der Hawaii-Kette (Bezug: Schild 8,5 km ueber einem Fuss in 4,5 km Tiefe)
    const gipfel = (t) => { const q = { weltTiefeM: 4500, weltAlterMa: t, weltSinkM: absinken(t) }, k = kappe(q, 8500); return Math.min(8500, k) - 4500; };
    const g5 = gipfel(5.1), g7 = gipfel(7.2), g10 = gipfel(10.3), g28 = gipfel(28), g80 = gipfel(80);
    add('Inseln versinken (Hawaii-Emperor)', 'Kauai 5,1 Ma 0,5–2 km · Nihoa 7,2 Ma 0–0,6 · Necker 10,3 Ma −0,3–0,3 · Midway 28 Ma −1–0 · Emperor 80 Ma −2,5…−1 km', 'Clague & Dalrymple 1987; Detrick & Crough 1978; Menard & Ladd 1963',
      [g5, g7, g10, g28, g80].map((x) => (x / 1000).toFixed(2)).join(' · ') + ' km',
      g5 >= 500 && g5 <= 2000 && g7 >= 0 && g7 <= 600 && g10 >= -300 && g10 <= 300 && g28 >= -1000 && g28 <= 0 && g80 >= -2500 && g80 <= -1000);
    // das Feld traegt die Plattform: kein Punkt ueber der Kappe (81 Punkte bis 0,8 R, gelesen am rohen Kern nach der Korrektur — wie build)
    const kp = kappe(p, Hkern);
    if (kp < Hkern) {
      const o = new Float32Array(4), R = korrigiere(p).R; let top = -1e9;
      for (let i = 0; i < 81; i++) top = Math.max(top, KERN_WELT.feld(p, (i - 40) * R / 50, 0, o)[0]);
      add('Plattform im Feld (Guyot)', `Gipfel <= Kappe ${kp.toFixed(0)} m ueber dem Fuss (${(kp - p.weltTiefeM).toFixed(0)} m zum Meer) + Relief 2 %`, 'Menard & Ladd 1963', `${top.toFixed(0)} m`, top <= kp * 1.02 + 30);
    }
    return L;
  }
  const UEBERSCHRIEBEN = [
    { name: 'derive', was: 'Uebergang Schlackenkegel -> Strato (klein): 0,3-30 km³ -> 0,05-1 km³; daraus Profil, Hoehe, Radius, Krater, Strom neu', grund: 'an 679 Vulkanen der Welt Kegel-Lehren falsch (H/W ×38, Krater/Basis ×70) und „Kegel“ bis 1 km hoch', quelle: 'Wood 1980; Hasenaka & Carmichael 1985', lehre: 'Schlackenkegel ist klein · Reiner Schlackenkegel' },
    { name: 'derive', was: 'Caldera, Maar und Kammer aus dem praegenden Ausbruch (p.weltVerPraeg) statt aus rate · dauer', grund: 'rate · dauer ist in der Welt der laufende Ausbruch, der mit der Uhr wechselt — die Caldera sprang mit jeder Unruhe', quelle: 'Bacon 1983; Lorenz 1986; Lipman 1997', lehre: 'Caldera aus dem praegenden Ausbruch' },
    { name: 'derive', was: 'Schild-Caldera nur im Schildstadium: × (1 − sstep(0,6; 1,2 Ma; Alter))', grund: '243 von 249 Hotspots der Welt trugen eine Caldera > 2 km, auch nach 80 Ma', quelle: 'Clague & Dalrymple 1987; Rowland & Munro 1992', lehre: 'Schild-Caldera nur im Schildstadium' },
    { name: 'derive', was: 'Versinken der Hotspot-Inseln im Gedaechtnis: Profil an der Kappe geschnitten (H -> k, rho0 -> Rand der Plattform), Krater und Caldera abgetragen; Absinken 350 m·(√(t+25) − 5), Abtrag ueber dem Meer 3 Ma', grund: 'der Hotspot von 80 Ma stand 7 094 m ueber dem Fuss, sein Gipfel ueber dem Meer; Guyots liegen 1–2 km darunter — feld, gelaende, bett, build und bewege lesen jetzt dieselbe Plattform', quelle: 'Detrick & Crough 1978; Parsons & Sclater 1977; Menard & Ladd 1963; Clague & Dalrymple 1987', lehre: 'Inseln versinken (Hawaii-Emperor) · Plattform im Feld (Guyot)' },
    { name: 'derive', was: 'Strom: Breite >= 4 × Dicke (Jeffreys mit w = 4h), daraus Dicke und Laenge', grund: 'bei 0,03 m³/s zaeher Lava 60 m dick auf 3 m Breite, Stroeme bis 2,5 km', quelle: 'Fink & Griffiths 1998; Jeffreys 1925', lehre: 'Stromlaenge (Graetz)' },
    { name: 'derive', was: 'Ruhe des erloschenen Vulkans (p.weltRuht): Saeule, Explosionen, Fontaene, Gas, Strom 0', grund: 'der Kern kennt keinen Vulkan ohne Ausbruch: seine kleinste Foerderung stellte an 154 Saetzen erloschener Hotspots eine Saeule von 80 m (Lehre Saeule hier falsch)', quelle: 'planet-core planetVulkane aktiv', lehre: 'Erloschen ruht' },
    { name: 'lehren', was: 'Stromlaenge: L = c · Qf^0,6 km (zaeh c 0,3–4, hawaiianisch 0,5–5) statt fester Baender', grund: 'an 24 Boegen falsch (0,06–0,23 km bei einem Zehntel von Fuegos Foerderung), an 66 Saetzen des laufenden Ausbruchs falsch (Hotspot 1,2 km bei 3 m³/s; Bogen 15 km bei 27 m³/s gegen 20–120 km linear)', quelle: 'Walker 1973; Malin 1980; Calvari & Pinkerton 1998; Lockwood et al. 1987; Neal et al. 2019', lehre: 'Stromlaenge (Graetz)' },
  ];
  return { GROESSEN, ACHSEN, bindung, VORKOMMEN, lehren, KERN: KERN_WELT, UEBERSCHRIEBEN };
})();
// WELT-ENDE
