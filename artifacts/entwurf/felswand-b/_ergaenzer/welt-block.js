// WELT-ANFANG
// =====================================================================================================
//  DIE FELSWAND IN DER WELT — der Block des Ergänzers (Glied 3, artifacts/meister-1512/ergaenzer.md, 16.12. 22:04). EIN Kern: der
//  Block bindet nur. Die Wand ist GELÄNDE: sie steht, wo der Boden der Welt eine zusammenhängende Steilstufe trägt (gelaende-core
//  `wandOrtLinie`, A164: Fuß, Kopf, Richtung, Höhe) und trägt das Gestein ihres Orts (gelaende-core `felsGeologie` ← `ortGestein` aus
//  der Kruste). Klima und Uhr liest die Bindung aus den Büchern der Welt (dieselben Namen wie `FORM_BUECHER.wandKoerper.welt`); was
//  die Welt nicht gibt (Abfuhr am Fuß, Zeit seit der Freilegung, Aerosol), steht als `fund` und kommt bis dahin rein aus Saat und Ort.
//  Drei Zeilen des Kerns sind an ihrer Stelle geheilt (zeichne liest T.tsl, feld füllt den Kanal-Satz der Welt, build nimmt das Auge
//  der Welt { pos, dir, fov, px }); die Seite ist sonst unberührt.
// =====================================================================================================
const KERN = { PARAMETER: Object.keys(PARAMETER).map((k) => Object.assign({}, PARAMETER[k], { name: k, titel: PARAMETER[k].name })), TYPEN, ANSICHTEN, derive, feld, gelaende, build, zeichne, bewege, lehren, sonne, JAHR }; // prettier-ignore
const WELT = (() => {
  const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
  const im = (k, v) => clamp(v, PARAMETER[k].min, PARAMETER[k].max);
  // Saat → Normal-Abweichung je Kanal (Box-Muller über hs des Kerns), rein
  const nrm = (s, k) => { const u = Math.max(1e-9, hs(s, k, 11, 4711)), v = hs(s, k, 13, 4711); return clamp(Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v), -2.5, 2.5); }; // prettier-ignore
  const u01 = (s, k) => hs(s, k, 17, 4711);
  // DIE GESTEINE DER WELT (gelaende-core `ortGestein`, Zeilen 1..7: Turbidit · Kalk · Granit · Basalt · Gneis · Tafel-Sandstein ·
  // Tonschiefer) → die Ursachen des Gesteins im Kern, Median je Gestein: σc nach ISRM 1978 / Goodman 1989 / Hoek & Brown 1997
  // (Tabelle UCS); Bankmächtigkeit nach Ingram 1954 und Gross 1993; Kluftabstand Priest & Hudson 1976 (Granit-Entlastungsklüfte
  // 10–25 m, Jahns 1943); Knotenwinkel 120° nur im Säulenbasalt (Goehring & Morris 2009); Albedo frisch nach Hapke 1993 / ASTER
  // Spectral Library (Baldridge et al. 2009). Streuung aus der Saat: lognormal, σ_ln 0,25 (σc) und 0,4 (Bank, Kluft) — Selby 1993.
  const GESTEIN = [
    { name: 'Turbidit (Flysch)', festigkeit: 40, schicht: 0.3, kluft: 1.5, fallen: 30, winkel: 90, eisen: 2.0, hell: 0.2 },
    { name: 'Kalk', festigkeit: 110, schicht: 2.2, kluft: 6, fallen: 6, winkel: 90, eisen: 0.3, hell: 0.5 },
    { name: 'Granit', festigkeit: 210, schicht: 25, kluft: 16, fallen: 0, winkel: 90, eisen: 0.6, hell: 0.38 },
    { name: 'Basalt', festigkeit: 160, schicht: 0.75, kluft: 0.9, fallen: 0, winkel: 118, eisen: 0.3, hell: 0.09 },
    { name: 'Gneis', festigkeit: 150, schicht: 3, kluft: 5, fallen: 40, winkel: 90, eisen: 1.0, hell: 0.25 },
    { name: 'Tafel-Sandstein', festigkeit: 45, schicht: 4, kluft: 9, fallen: 1, winkel: 90, eisen: 3.5, hell: 0.36 },
    { name: 'Tonschiefer', festigkeit: 22, schicht: 0.14, kluft: 1.1, fallen: 45, winkel: 90, eisen: 2.0, hell: 0.17 },
  ];
  const TYP_NAMEN = Object.keys(TYPEN);
  const WAND_GRAD = 70; // gelaende-core.js WAND_ORT.grad (Selby 1993: Wand = Fels steiler als 70°)
  const GROESSEN = [
    { name: 'typ', achse: 'Art', werte: ['Ort'].concat(TYP_NAMEN), wert: 'Ort', buch: 'stamm/werkstatt-vorschau.js _studioStampFor (der Bauplan-Name; „Ort“ = das Gestein des Orts)', quelle: 'TYPEN des Kerns: Yosemite, Dolomiten, Zion, Svartifoss, Flysch, Valles Marineris, Mondkrater' },
    { name: 'saat', achse: 'Saat', einheit: '1', min: 1, max: 99999, wert: 7, buch: 'stamm/feld-dsl.js _bauSame (die Saat des Orts)', quelle: 'Saat der Wand: Kluftnetz, Türme, Stürze, Streuung im Band des Gesteins' },
    { name: 'breite', achse: 'Ort', einheit: '°', min: -90, max: 90, wert: 37.7, buch: 'gelaende-core.js FORM_BUECHER.wandKoerper.welt .breite (planet-core Ort)', quelle: 'Yosemite 37,7° N' },
    { name: 'wandHoehe', achse: 'Ort', einheit: 'm', min: 10, max: 1500, wert: 900, buch: 'gelaende-core.js wandOrtLinie (Höhe der zusammenhängenden Steilstufe, Fuß bis Kopf)', quelle: 'Selby 1993: Wandhöhen lognormal je Gestein; El Capitan 900 m, Civetta 1200 m' },
    { name: 'exposition', achse: 'Ort', einheit: '°', min: 0, max: 360, wert: 170, buch: 'gelaende-core.js wandOrtLinie .richtung (Gefälle hinauf = lokal +z; die Wand blickt das Gefälle hinab: Azimut + 180°)', quelle: 'Azimut der Wandnormalen, 180 = Süd' },
    { name: 'abfuhr', achse: 'Ort', einheit: '1/ka', min: 0.00001, max: 2, wert: 0.15, fund: 'Abfuhr des Schutts am Fuß (Fluss oder Gletscher): stamm/wasser-hydro.js trägt den Lauf, nicht seine Räumung je Wandfuß; bis dahin aus der Saat (log-gleich 0,02–0,5 /ka) — dieser Wert gilt, wenn gesetzt', quelle: 'Hinchliffe & Ballantyne 1999; Kern PARAMETER abfuhr' },
    { name: 'gestein', achse: 'Standort', werte: [1, 2, 3, 4, 5, 6, 7], wert: 3, buch: 'gelaende-core.js felsGeologie(L).gestein ← ortGestein (Zeile + 1)', quelle: 'ISRM 1978; Goodman 1989; Hoek & Brown 1997; Ingram 1954; Priest & Hudson 1976; Hapke 1993' },
    { name: 'regenMm', achse: 'Standort', einheit: 'mm/a', min: 0, max: 4000, wert: 900, buch: 'gelaende-core.js FORM_BUECHER.wandKoerper.welt .regenMm (klimaHeute.niederschlagMm)', quelle: 'WorldClim 2 (Fick & Hijmans 2017)' },
    { name: 'tSommer', achse: 'Standort', einheit: '°C', min: -40, max: 40, wert: 18, buch: 'gelaende-core.js FORM_BUECHER.wandKoerper.welt .tSommer (klimaHeute.sommer)', quelle: 'WorldClim 2; Yosemite Valley Juli ≈ 18 °C' },
    { name: 'tWinter', achse: 'Standort', einheit: '°C', min: -60, max: 30, wert: 2, buch: 'gelaende-core.js FORM_BUECHER.wandKoerper.welt .tWinter (klimaHeute.winter)', quelle: 'WorldClim 2; Yosemite Valley Januar ≈ 2 °C' },
    { name: 'hoeheNN', achse: 'Standort', einheit: 'm', min: -400, max: 8000, wert: 1200, buch: 'gelaende-core.js wildnisY (Höhe des Fußes über dem Meer)', quelle: 'Yosemite Valley 1 200 m; barometrische Höhenformel H = 8 434 m (US Standard Atmosphere 1976)' },
    { name: 'zeitKa', achse: 'Epoche', einheit: 'ka', min: 0, max: 22, wert: 0, buch: 'gelaende-core.js FORM_BUECHER.wandKoerper.welt .zeitKa (die Epoche der Welt, ka vor heute)', quelle: 'LGM 21 ka (Clark et al. 2009): eine frühere Epoche sieht eine jüngere Wand' },
    { name: 'freiKa', achse: 'Alter', einheit: 'ka', min: 0.1, max: 3000, wert: 15, fund: 'Zeit seit der Freilegung der Wand (Rückzug des Eises, Einschneidung, Verwerfung): kein Buch der Welt führt sie je Steilstufe; bis dahin dieser Wert', quelle: 'Yosemite eisfrei seit ≈ 15 ka (Wahrhaftig et al. 2019); Kern PARAMETER t' },
    { name: 'tagImJahr', achse: 'Jahreszeit', einheit: 'd', min: 0, max: 365, wert: 291, buch: 'stamm Welt-Uhr: weltTag mod 365,25 (dieselbe Uhr wie studio-bruecke _entwurfEreignisRufen)', quelle: 'Kern sonne(p): Deklination aus dem Tag im Jahr (Cooper 1969)' },
    { name: 'stunde', achse: 'Tageszeit', einheit: 'h', min: 0, max: 24, wert: 16.6, buch: 'stamm Welt-Uhr: Ortszeit des Tages', quelle: 'Kern sonne(p): Stundenwinkel' },
  ];
  const ACHSEN = {
    Art: { gilt: true, wie: 'typ: ein Typ des Kerns setzt Gestein und Himmelskörper (Mars, Mond); „Ort“ liest das Gestein der Welt' },
    Saat: { gilt: true },
    Ort: { gilt: true, wie: 'breite, wandHoehe, exposition, abfuhr' },
    Kultur: { gilt: false, grund: 'eine Felswand trägt keine Kultur; Steinbruch und Kletterroute gehören der Siedlung, nicht dem Gestein' },
    Standort: { gilt: true, wie: 'gestein, regenMm, tSommer, tWinter, hoeheNN' },
    Epoche: { gilt: true, wie: 'zeitKa verkürzt die Zeit seit der Freilegung: Patina, Rückversatz, Halde' },
    Alter: { gilt: true, wie: 'freiKa → t (Jahre seit Freilegung)' },
    Jahreszeit: { gilt: true, wie: 'tagImJahr → t mod Jahr → Deklination der Sonne und Schneelinie (sonne, bewege); derive merkt nur das Jahr' },
    Tageszeit: { gilt: true, wie: 'stunde → t mod Tag → Stundenwinkel der Sonne (sonne, bewege)' },
    'Nähe': { gilt: true, weg: 'build(p, naehe, nurWerk, auge) — das Auge der Welt (Werk-Meter) wählt die Kacheln am Schirm (waehle: Kante/(Abstand·Pixelwinkel))' },
  };
  // RECHNE: w trägt je Größe einen Wert → ein VOLLSTÄNDIGER Satz der Ursachen des Kerns
  function bindung(w) {
    const v = {}; for (const g of GROESSEN) v[g.name] = w && w[g.name] != null ? w[g.name] : g.wert;
    const s = Math.round(+v.saat) || 1;
    const typ = TYPEN[v.typ] || null;
    const G = GESTEIN[clamp(Math.round(+v.gestein) || 3, 1, 7) - 1];
    const p = {};
    if (typ) Object.assign(p, typ);
    else {
      p.festigkeit = im('festigkeit', G.festigkeit * Math.exp(0.25 * nrm(s, 1)));
      p.schicht = im('schicht', G.schicht * Math.exp(0.4 * nrm(s, 2)));
      p.kluft = im('kluft', G.kluft * Math.exp(0.4 * nrm(s, 3)));
      p.fallen = im('fallen', G.fallen * (0.6 + 0.8 * u01(s, 4)) * (u01(s, 5) < 0.5 ? -1 : 1));
      p.winkel = im('winkel', G.winkel);
      p.eisen = im('eisen', G.eisen * Math.exp(0.3 * nrm(s, 6)));
      p.hell = im('hell', G.hell * Math.exp(0.1 * nrm(s, 7)));
      p.schwere = 9.81; p.tag = 86400;
    }
    // der Ort, das Klima und die Luft gelten auch für einen Typ der Erde; Mars und Mond behalten ihren Himmel
    const erde = !typ || typ.schwere > 9;
    p.hoehe = im('hoehe', +v.wandHoehe);
    p.exposition = ((+v.exposition % 360) + 360) % 360;
    if (erde) {
      p.breite = im('breite', +v.breite);
      p.niederschlag = im('niederschlag', +v.regenMm);
      p.temperatur = im('temperatur', 0.5 * (+v.tSommer + +v.tWinter));
      p.druck = im('druck', 101.325 * Math.exp(-(+v.hoeheNN) / 8434));
      // Aerosol (fund): AERONET-Mittel 0,05–0,1 im Feuchten, 0,2–0,5 in Trockengebieten (Holben et al. 2001)
      p.staub = im('staub', 0.05 + 0.3 * Math.exp(-p.niederschlag / 250));
    }
    p.abfuhr = im('abfuhr', +v.abfuhr);
    // Zeit: ganze Jahre seit der Freilegung (Alter − Epoche) + Tag im Jahr + Stunde — dieselbe Zerlegung wie sonne(p) des Kerns
    const jahre = typ && !erde ? Math.floor(typ.t / JAHR) : 4 * Math.max(1, Math.round((+v.freiKa - +v.zeitKa) * 250)); // ganze Schaltzyklen: 4 Jahre = 1 461 Tage, so steht die Stunde des Tags (t mod Tag) fest
    p.t = im('t', jahre * JAHR + Math.floor(clamp(+v.tagImJahr, 0, 365)) * 86400 + clamp(+v.stunde, 0, 24) * 3600);
    p.saat = s;
    for (const k in PARAMETER) if (!(k in p) || !Number.isFinite(p[k])) p[k] = PARAMETER[k].wert;
    // DIE WAND DES ORTS IST STEILER ALS 70° (gelaende-core WAND_ORT.grad: wandOrtLinie zählt nur Glieder über 70°): die Höhe der Wand ist
    // höchstens die Grenzhöhe, die das Gestein bei 70° trägt (Culmann 1866 mit der Gebirgskohäsion des Kerns) — der Rest der Stufe ist Hang
    if (!typ) { const hc = derive(p).Hc(WAND_GRAD * RAD); if (p.hoehe > hc) p.hoehe = im('hoehe', Math.floor(hc)); }
    return p;
  }
  const VORKOMMEN = {
    art: 'gelaendeform',
    buch: 'gelaende-core.js FORM_BUECHER.wandKoerper (Tafel je Gestein: gelaende.sH, neigung, schuttWinkel) · Ort: wandOrtLinie (Fuß, Kopf, Richtung und Höhe der zusammenhängenden Steilstufe ab WAND_ORT.werkMin 10 m) × felsGeologie(L).gestein',
    dichte: 'eine Wand je Steilstufe steiler als WAND_ORT.grad 70° mit Höhe ≥ 10 m (Selby 1993); niemand setzt sie',
  };
  // was die Welt vom Werk zeigt (die Kinder der Gruppe von zeichne): Boden, Himmel und Licht trägt die Welt
  const ZEICHNET = ['haut', 'haut-tiefe', 'haut-decke', 'haut-decke-tiefe', 'bloecke', 'saeulen', 'sturz', 'staub'];
  const LICHT = 100; // die Sonne des Kerns in klx (Kopf des Kern-Blocks)
  function lehren(w) {
    const v = {}; for (const g of GROESSEN) v[g.name] = w && w[g.name] != null ? w[g.name] : g.wert;
    const p = bindung(w), L = [];
    const add = (name, soll, quelle, ist, wahr) => L.push({ name, soll, quelle, ist, wahr: !!wahr });
    const aus = KERN.PARAMETER.filter((q) => !(p[q.name] >= q.min - 1e-9 && p[q.name] <= q.max + 1e-9)).map((q) => q.name);
    add('Ursachen im Bereich des Kerns', 'jede Ursache in [min, max]', 'Kern PARAMETER', aus.join(',') || 'alle', aus.length === 0);
    if (!TYPEN[v.typ]) {
      const G = GESTEIN[clamp(Math.round(+v.gestein) || 3, 1, 7) - 1];
      const r = p.festigkeit / G.festigkeit;
      add('σc im Band des Gesteins', `${G.name}: ${G.festigkeit} MPa × e^(±2,5·0,25)`, 'Goodman 1989; Hoek & Brown 1997', +p.festigkeit.toFixed(1), (r >= 0.53 && r <= 1.87) || p.festigkeit === PARAMETER.festigkeit.min || p.festigkeit === PARAMETER.festigkeit.max);
      const pd = 101.325 * Math.exp(-(+v.hoeheNN) / 8434);
      add('Luftdruck aus der Höhe des Fußes', `${pd.toFixed(1)} kPa (H = 8 434 m)`, 'US Standard Atmosphere 1976', +p.druck.toFixed(1), Math.abs(p.druck - clamp(pd, 0, 120)) < 0.05);
    }
    const doy = (((p.t % JAHR) + JAHR) % JAHR) / 86400, std = (((p.t % p.tag) + p.tag) % p.tag) / 3600;
    add('Uhr: Tag im Jahr aus t', `${(+v.tagImJahr + +v.stunde / 24).toFixed(2)} d (Tag + Stunde)`, 'Kern sonne(p)', +doy.toFixed(2), TYPEN[v.typ] && TYPEN[v.typ].schwere < 9 ? true : Math.abs(doy - ((Math.floor(clamp(+v.tagImJahr, 0, 365)) + clamp(+v.stunde, 0, 24) / 24) % 365.25)) < 0.01);
    add('Uhr: Stunde aus t', `${(+v.stunde).toFixed(2)} h`, 'Kern sonne(p)', +std.toFixed(2), p.tag !== 86400 ? true : Math.abs(std - clamp(+v.stunde, 0, 24)) < 0.01 || Math.abs(std + 24 - clamp(+v.stunde, 0, 24)) < 0.01);
    if (!TYPEN[v.typ]) add('Wand steiler als 70° (das Vorkommen)', '≥ 70° (WAND_ORT.grad)', 'gelaende-core.js WAND_ORT; Selby 1993', +(derive(p).beta / RAD).toFixed(1), derive(p).beta / RAD >= WAND_GRAD - 0.5 || p.hoehe <= PARAMETER.hoehe.min);
    const s = sonne(p);
    add('Sonne Einheitsvektor', '|s| = 1', 'Kern sonne(p)', +Math.hypot(s[0], s[1], s[2]).toFixed(4), Math.abs(Math.hypot(s[0], s[1], s[2]) - 1) < 1e-6);
    return L;
  }
  // DER SPIEGEL (die Tafel mit Datei:Zeile ist _ergaenzer/spiegel.md): je GESETZ das Buch der Welt und das Urteil
  const SPIEGEL = [
    { gesetz: 'Wo eine Wand steht (Steilstufe, Richtung, Höhe)', einheit: 'm', buch: 'gelaende-core.js wandOrtLinie', urteil: 'lesen', grund: 'die Bahn gehört der Welt; der Rufer (PLAN A215) reicht Ort, Richtung, Höhe' },
    { gesetz: 'Gestein am Ort', einheit: 'Zeile 1..7', buch: 'gelaende-core.js ortGestein / felsGeologie', urteil: 'lesen', grund: 'GESTEIN dieses Blocks übersetzt die Zeile in σc, Bank, Kluft, Albedo' },
    { gesetz: 'Wandneigung aus Festigkeit (Culmann, Hoek-Brown)', einheit: '°', buch: '', urteil: 'heben', grund: 'die Welt setzt das Kliff aus dem Regler (landformRegler kliffWinkel) bzw. aus der Tafel des alten Entwurfs; Culmann 1866 + Gebirgskohäsion fehlt ihr' },
    { gesetz: 'Halde im Ruhewinkel', einheit: '°', buch: 'gelaende-core.js WAND_KOERPER / FORM_BUECHER.wandKoerper.quer.halde', urteil: 'lesen', grund: 'beide 35° (Statham 1976); der Kern rechnet die Halde zusätzlich mit Fisher-Lehmann-Geschichte' },
    { gesetz: 'Haldengeschichte und Felskern (Fisher, Lehmann)', einheit: 'm', buch: '', urteil: 'ergaenzen', grund: 'kein Buch der Welt rechnet dA/dt' },
    { gesetz: 'Bank × Kluft = Blockgefüge', einheit: 'm', buch: 'gelaende-core.js wandKoerper (Stufe der Bank, Kluft im Abstand F.kluft)', urteil: 'heben', grund: 'die Welt stuft im Höhenfeld (≥ 4,5 m); der Kern trägt 3D-Blöcke mit Versatz und Alter der Fläche' },
    { gesetz: 'Bankfläche, Einfallen, harte/weiche Bank', einheit: '—', buch: 'gelaende-core.js felsWandZO / felsHartO', urteil: 'lesen', grund: 'für den Stoff der Welt in der Ferne; das Werk zeichnet nah selbst' },
    { gesetz: 'Rückwitterung mit Frostfenster', einheit: 'mm/a', buch: 'gelaende-core.js FELSWAND (Kopie des alten Entwurfs, d.frost)', urteil: 'heben', grund: 'beide Hales & Roering 2007; der Kern addiert chemisch + thermisch und rechnet r·t' },
    { gesetz: 'Patina, Flechte, Wüstenlack über das Alter der Fläche', einheit: '1', buch: 'gelaende-core.js felsStoffPunkt (Fels-Ton ohne Alter)', urteil: 'heben', grund: 'die Welt trägt kein Alter der Fläche' },
    { gesetz: 'Steinschlag N(>V) ∝ V^−b, Fall mit Luftwiderstand', einheit: '1/a', buch: '', urteil: 'ergaenzen', grund: 'kein Buch der Welt; Ereignis im Werk (sturz, staub)' },
    { gesetz: 'Schnee, Nässe', einheit: '1', buch: 'stamm Wetter der Welt (Schneedecke)', urteil: 'lesen', grund: 'der Kern rechnet Schnee aus temperatur; die Welt trägt das Wetter — offen in DIE LISTE' },
    { gesetz: 'Himmel, Sonne, Licht, Luftperspektive', einheit: 'klx', buch: 'stamm/bild-himmel.js', urteil: 'lesen', grund: 'Kulisse der Seite; ZEICHNET nennt sie nicht' },
    { gesetz: 'Schnitt (Ansicht)', einheit: '—', buch: 'samen-core.js entwurfWerkBauArgs auge.schnitt', urteil: 'lesen', grund: 'Studio-Werkzeug, vom Einbau gereicht' },
  ];
  return { GROESSEN, ACHSEN, bindung, VORKOMMEN, ZEICHNET, LICHT, lehren, SPIEGEL, GESTEIN };
})();
// WELT-ENDE
