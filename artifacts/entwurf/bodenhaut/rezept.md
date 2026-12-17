# Rezept — die lebende Haut des Bodens

## 1. Ursachen (PARAMETER)
niederschlag (mm/a), temperatur (°C), trockenmonate, ton (%), kies (%), albedo, eisen (% Fe₂O₃), feuer (Wiederkehr a), wind (m/s),
luftdruck (kPa), schwere (m/s²), t (s, Welt-Uhr), saat. Alles andere ist abgeleitet.

## 2. Gesetze (derive)
- NPP nach Miami (Lieth 1973), Aridität P/PET (UNEP, PET = max(150, 300+52 T)), Deckung C = 1 − e^(−3,2·AI).
- Mosaik: Rietkerk-Schwelle auf fbm, Wellenlänge λ = 2,4/√AI m (Flecken – Labyrinth – Lücken).
- C4-Anteil (Ehleringer 1997), Horsthöhe aus NPP, Halm-Eigenfrequenz Kragarm mit McMahon r ∝ L^1,5.
- Kruste: Cyanobakterien τ ≈ 2 a, Flechten/Moos 25–105 a (Belnap 2003). Streu L* = NPP/k (Olson 1963).
- Risse: Polygon D = 4·z·(1+dm/12), Schrumpf 0,16·Ton; Haarrisse zweiter Generation D/3.
- Pflaster-Reife und Lack (Wells 1995), Rippeln (Bagnold), Frostbülten/Sortierkreise, Schnee aus Temperatur und Phase.
- Feuer: Geschichte aus der Saat, Jahr n brennt mit 1/feuer, wenn Brennstoff ≥ 200 g/m²; Brandfläche 70–90 %, Rückschnitt, grüner Austrieb.
- Bodenfarbe: Gestein × Hämatit (Torrent 1983) × Humus. Profil O/Ah/Bw/Bk/C, Wurzeln Y = 1 − β^d (Gale & Grigal 1987).

## 3. Bau (build, reine Funktion, in node < 0,7 s, ≤ 1,4 M Dreiecke)
- boden: Polarnetz ums Auge (dθ = 12·pix, dr ∝ r·max(1, r/h)) + Mittelgitter; je Ecke deck/deck2 (Kruste, Streu, Stein, Brand, Gras, Dunkel, Riss, Strauch).
- gras: ein Halm als Instanz (8 Dreiecke), Wuchsorte auf einem Weltgitter, Stufen ∝ 1/r², Ort streut über die ganze Zelle seiner Stufe, ferne Halme breiter, nie < 1 px; 85 000 Halme.
- schollen: Voronoi-Platten mit Ringen, Wellung ~ r³, Bruchwand, Kennung je Platte.
- steine (Ikosaeder, 1 Teilung, Bruchflächen), streu (verdrilltes, gebogenes totes Blatt, 6 Glieder), kruste (Polster), strauch (fein nah / grob fern, 400 k Budget).

## 4. Stoffe (zeichne, TSL)
Boden: Korn/Kies nur, solange ≥ ½ px; Mikronormalen 3 Skalen; fern Kronen-Zellen im Horstabstand, flach geschaut geschlossen.
Gras: MeshSSS, Vorlage-v als varying (nie positionLocal nach positionNode), Farbe aus Grün/Trocken/Tot/Kohle, Austrieb nach Feuer.
Platten: Staubhaut, Sand am Rand, Haarrisse (Worley F2−F1), Flechten. Licht: Sonne/Mond aus Transmission, Himmel aus Rayleigh+Mie, Belichtung aus Beleuchtungsstärke.

## 5. Zeit
t ist eine Achse: jeder Zustand ist Funktion von (Ursachen, t, saat). Der Bau-Schlüssel quantisiert t logarithmisch (0,4 %) und jedes Feuer der letzten 3 a in 12-Tage-Stufen; bewege() setzt Jahreszeit, Wind, Schnee, Nässe ohne Neubau.

## 6. Kosten
Werk 1,1–1,5 M Dreiecke, 13 Aufrufe. Studio zeichnet nur bei Änderung. Bau im Arbeiter 0,3–0,6 s. Aufnahme in 24 Scheiben à < 0,15 s.

## 7. Offen
Fernfeld als Teppich statt Horsten · Mittag-Himmel zu dunkel, Nacht ohne Purkinje · Keimlinge unsichtbar · Brandboden im Blick · Pflaster-Mosaik · Tundra-Sträucher · 30 fps @1080p nicht erreicht.

## 8. Fernfeld (Runden 2–3)
- Ein Horst = eine Zelle, in jeder Höhe. Ausgedünnt wird nach Cook et al. 2007: Der Vertreter eines 2^k-Blocks wird aus der Saat gewählt, und der Rang λ entscheidet, ob er steht (λ ≥ log2(r/R0)).
- Der Boden rechnet dieselbe Formel. Zellen über 1,5 Bildpunkte zeigen jeden nicht gezeichneten Horst als Krone, gerechnet aus `_h` auf der Grafikkarte (Bit für Bit). Darunter steht stetig das Mittel mit Lückenanteil (1−C)^(1/μ) (Monsi & Saeki 1953).
- Der Kronen-Kontrast folgt tan θs (Schattenfläche, Li & Strahler 1992).
- Geeicht wird am Messfleck `_werk/mess.js` (10 × 10 m, nah in Geometrie 16×16 überabgetastet gegen fern). Die Sätze kroneR 0,18 · kroneD 0,34 · kroneM 0,08 · kroneH 0,8 treffen Farbe ≤ 4,2 % und Streuung ≤ 12,8 % bei Sonne 25° und 55°.
- Blütenhalm: Stängel 2,5 mm, nie unter 1,2 Bildpunkten, wurzelt 1 cm tief.

## 9. Belichtung an der Graukarte (Runde 4)
- Neue Belichtung: k = K0·π / E_waagrecht. Lambert: L = ρ·E/π, K0 = 1,18, Abzug ev 0; bisher galt k ≈ 1,04/E mit ev −1, das war 3,7-mal zu dunkel.
- Prüfstein ist die Graukarte `studio.karte()`: eine waagrechte, matte Platte mit Albedo 0,18 im selben Stoffweg, gemessen mit `_werk/karte.js`. Sie steht bei sRGB 119–124 für Sonne 25°, 40° und 55° (Soll 118 ± 8).
- Liegende alte Halme und Streu decken den Boden bis 0,85·C (`fussD`). Dieselbe Zeile gilt für nah und fern.
- Albedo der Wiese gegen die Karte (Savanne, Sonne 25°): 0,19 nah und 0,21 fern.

## Was noch nicht stimmt
- **Das Büschel hat noch keine drei Gestalten.** Runde 5 ist zurückgenommen, die Seite steht auf der Fassung von Runde 4. Der Entwurf von Runde 5 liegt im Scratchpad unter `kern-runde5.js`. Er öffnet, trägt aber nicht:
  - Die Deckung von oben gegen C lag bei 1,7 · 6 · 20 m um −56, −48 und −80 % daneben.
  - Die Körper sahen aus wie fünfeckige Steine.
- **Der gedachte Schnitt** (in `_baueGrasUndStrauch`):
  - Gestalt je Horst nach Bildpunkten: Halme, solange ein Halm ≥ 1 Bildpunkt misst. Dann Bündel mit der Breite W0·nbVoll/nb, also gleiche Fläche. Unter 12 Bündeln EIN Körper: eine Kuppel aus 8 Seiten (24 Dreiecke), Fußkreis rb + 0,45·H, Höhe 0,62·H, im Kronenstoff mit Schatten.
  - Erst unter zwei Bildpunkten Horst-Größe übernimmt der Fernstoff (`grasRmax` = Abstand, ab dem der Horst unter 2 Bildpunkte fällt).
  - Jeder Übergang ist je Horst gestreut, über den Hash s + 122.
  - Ausgedünnt wird nur nach Budget (Cook), mit Flächenausgleich 1/behalten(r).
- **Was dafür fehlt:** Die Halme selbst decken von oben nur ≈ 18 %. Ein Büschel braucht eine Breite der Halm-Fächer, die C trägt (bei der Savanne ≈ 0,58 m Fußkreis bei 1,64 Horsten/m²), sonst springt die Deckung zwischen Bündel und Körper.
- **Messwerkzeuge:** `_werk/deckung.js` (Deckung von oben), `_werk/mess.js` (Fleck nah gegen fern), `_werk/karte.js` (Graukarte).
- **Wiese und Tundra im Sommer:** `jahre` 42,58 (Schnee 0, grün ≈ 1).
