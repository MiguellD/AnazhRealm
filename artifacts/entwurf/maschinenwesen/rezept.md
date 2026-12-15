# Rezept maschinenwesen

Ein Humanoid, dessen Gestalt aus Höhe, Schwerkraft und Epoche gerechnet wird — Proportion, Gliedstärke, Antrieb, Hand und Haut folgen Gesetzen, die Szene (Testgelände, Flutlicht, Dämmerung nach Regen) aus Sonnenstand und Wetter.

## Gesetze, nach Bildanteil
1. Körperbau `skelett` / `bauen` — Segmentlängen nach Drillis & Contini 1966 (Oberschenkel 0,245·H, Unterschenkel 0,246·H, Oberarm 0,186·H); Massen nach Winter 2009; Kosten: ~215 k Dreiecke Körper bei naehe 7 m.
2. Gliedstärke `derive` — Galilei Quadrat-Würfel: r ∝ (m·g·H)^(1/3), m = kDichte·H³; Mars/Erde = (3,71/9,81)^(1/3) = 0,723; Kosten 0 (Zahl).
3. Antrieb nach Epoche `derive` — Hydraulik bis ~2020 (Atlas 2013, 20,7 MPa = 3000 psi, F = p·A → Kniebohrung 24 mm), elektrisch ab 2024, Kunstmuskel ab ~2080; Leine bis 2014, Akku ab 2015 (ATLAS Unplugged); Hand 2/3/5 Finger (1973/2013/2021).
4. Stoffe `staubLage`, `abrieb`, `naesse`, `schliff` — Staub auf Oberseiten (n·y), Abrieb an Kanten nach Dienstjahren (nur Lack), Nässefilm nach Regen (Rauheit ↓, Albedo ↓), Schleifriefen im Chrom; Kosten in einem Stoff.
5. Licht `sonne`, `himmelLicht` — Deklination δ = −23,44°·cos(2π(N+10)/365) (Cooper 1969), Stundenwinkel 15°/h; Rayleigh-Rötung über Luftmasse 1/sin e; Mars blauer Untergang (Lemmon 2004); Flutlicht schaltet bei Sonne < 0° (E = I/d²); 2 Schattenkarten 4096².
6. Optik `optik` — Zerstreuungskreis c = A·f·|z−zf|/(z(zf−f)) (85 mm f/2,8), Bildraum-Verdeckung in zwei Maßstäben (6 cm, 45 cm), Nebel nach Koschmieder V = 3,9/σ, Vignette, Korn; ein Durchgang.
7. Stand `lehren` — Schwerpunkt im Stützpolygon (Vukobratović 1972, ZMP); tiefste Sohle auf y = 0.

## Formen und Parameter (Wert in der Szene · Spanne · Quelle · Wirkung · hängt)
- saat 7 · 1–999999 · Fertigungsstreuung · Schlauchführung, Lack, Steinlage · Saat
- epoche 2013 · 1965–2150 · WABOT-1 1973, Atlas 2013/2024, Optimus 2023 · Antrieb, Schale, Hand, Masse · Zeit: Jahrzehnte
- hoehe 1,88 m · 0,5–3 · Atlas 1,88, NAO 0,58, Guardian XT 3 · Masse ∝ H³, Gliedstärke · Kultur/Zweck
- planet Erde · Erde/Mars/Mond/Titan/Supererde · g 9,81/3,71/1,62/1,35/18 (NASA) · Glieder, Himmel, Boden · Ort
- alter 1,5 J · 0–40 · Dienstjahre · Staub, Abrieb, Ölfilm · Zeit: Jahre
- breite 42,4° · −90–90 · Waltham MA · Sonnenbahn · Ort
- tagImJahr 160 · 1–365 · Cooper 1969 · Deklination · Zeit: Monate
- stunde 19,72 · 0–24 · 15°/h · Dämmerung, Flutlicht · Zeit: Stunden
- wetter 1 nach Regen · 0–5 · klar/Regen/Nebel/Staub/Schnee · Nässe, Pfützen, Nebel, Decke · Klima
- gang 0 · 0–1 · ~0,9 Hz Atlas DRC · Schrittphase · Zeit: Sekunden
- zahl 1 · 1–60 · Flotte · Exemplare je Saat gestreut · Kultur/Wohlstand
- naehe 7 m, kamera −40°, blick 0,5, brennweite 85 mm, blende 2,8 · Kamera · —
Vorkommen: Testgelände (Betonplatten, Fugen alle 4 m, ASTM-C90-Blöcke) auf Erde; Regolith mit Brocken auf Mars/Mond; immer dort, wo Leine oder Akku den Roboter tragen.

## Kosten (bild.jpg, 1920×1080, dieses Gerät, Browser-Fenster)
Hauptdurchgang 306 k Dreiecke (Körper 215 k), mit zwei Schattenkarten und Pfützenspiegel 1,32 M; 15 Zeichen-Aufrufe; 18 ms je Bild. Körperdetail folgt Pixeln (`build(p, naehe)`), Ränder: 0,7 m → 460 k, Flotte 25× → 5,5 M.

## Was noch falsch ist
- Gesamtwirkung noch CG: Kopf liest sich spielzeughaft, Platten zu glatt, keine Kabelbinder/Beschriftung; das Foto (Atlas 2013) trägt mehr Kleinteil und Dreck.
- alter: bei 28 J kaum Wirkung — Abrieb greift nur Lack, Atlas ist eloxiert (Reihe 06).
- zahl: Ferne Exemplare dünnen nicht aus — 25× kostet 5,5 M Dreiecke (Reihe 11); Kosten hängen dort an Weltgröße.
- Unschärfe: 32 Proben zeigen bei großem Zerstreuungskreis Ringstreifen (Reihe 10), Sterne werden Scheiben (Reihe 05).
- Mond/Mars bei Dämmerung: kein Flutlicht, Roboter fast schwarz (Reihe 04/05) — physikalisch richtig, bildlich schwach.
- hoehe: Kamera folgt der Größe nicht selbst (Reihe 12 braucht naehe 10,8).
- epoche 2026: Schale 0,29 kaum sichtbar; Hand-Gelenke ohne Sehnen.

## Kern
`node -e "const s=require('fs').readFileSync('index.html','utf8');const K=new Function(s.split('// KERN-ANFANG')[1].split('// KERN-ENDE')[0]+';return KERN')();const L=K.lehren(K.defaults());console.log(L.filter(l=>l.ok).length+'/'+L.length)"` → lehren 11 von 11.
