# Felswand — Plan (geschrieben vor der ersten Zeile, das Urteil steht am Ende)

## 1. Von den Profis

**Wissenschaft — wie man eine Felswand misst**
- *Grenzhöhe einer Wand (Culmann 1866, Taylor 1948):* `H_c(β) = 4c·sinβ·cosφ / (γ·(1−cos(β−φ)))`, γ = ρ·g. Für β = 90°:
  `H_c = 4c·tan(45°+φ/2)/γ`. Mit Gebirgskohäsion c ≈ 1–4 MPa, φ ≈ 35–45°, γ = 26 kN/m³ folgen 300–1100 m — genau die
  Höhen der großen Wände (El Capitan 900 m, Civetta 1200 m). Auf dem Mond (g = 1,62) wird dieselbe Wand sechsmal höher stabil.
- *Gebirgsfestigkeit (Hoek & Brown 1997; Selby 1980 „rock mass strength", Wandneigung 45–90° bei RMS 60–100):*
  c_Gebirge ≈ 0,4–2,5 % von σc, je nach Kluftabstand. σc: Schiefer 10–30, Sandstein 20–80, Kalk 60–150, Basalt 100–250,
  Granit 150–250 MPa (ISRM / Goodman 1989).
- *Rückwitterung:* 0,01–0,1 mm/a in Wüsten, 0,1–1 mm/a in Hochgebirgen, bis 3 mm/a an Frostwänden (André 1997; Hoffmann &
  Schrott 2002; Moore et al. 2009, Yosemite 0,02–0,07 mm/a für Granit). Frostsprengung ist am stärksten zwischen −3 und −8 °C
  ("frost cracking window", Hales & Roering 2007; Anderson 1998).
- *Steinschlag-Häufigkeit:* N(>V) ∝ V^−b, b ≈ 0,4–0,7 (Dussauge et al. 2003; Stock et al. 2013 Yosemite).
- *Schutthalde:* Böschung im Ruhewinkel α ≈ 33–38° (Statham 1976; Carson 1977), auch auf Mond und Mars (Atwood-Stone & McEwen
  2013: 33–37°). Größensortierung: große Blöcke rollen bis an den Fuß (Kirkby & Statham 1975). Begräbt die Halde die Wand,
  bleibt darunter ein konvexer Felskern (Fisher 1866, Lehmann 1933) — das zeigt der Schnitt.
- *Rauheit von Bruchflächen:* selbstaffin, Amplitude ∝ λ^H mit H ≈ 0,8 (Power & Tullis 1991; Candela et al. 2012).
- *Säulenklüfte:* Knotenwinkel reift von 90° (T-Knoten, orthogonal) zu 120° (Y-Knoten, hexagonal) mit jeder Abkühlfront
  (Goehring & Morris 2009); Säulendurchmesser 0,2–3 m wächst mit sinkender Abkühlrate (Goehring et al. 2009: Ø·v ≈ konst.).
- *Patina über Zeit:* Wüstenlack 1–40 µm/ka, Sättigung nach ~10⁴ a (Liu & Broecker 2000); Krustenflechten (Rhizocarpon)
  0,1–0,5 mm/a Radialwachstum (Armstrong 1983); Tintenstriche (Cyanobakterien) unter Tropfkanten nach Jahrzehnten; Mond:
  Weltraumverwitterung verdunkelt frischen Ausbruch in ~10⁶–10⁸ a (Lucey et al. 2000).
- *Atmosphäre:* Rayleigh-Streuung β_R = (5,8; 13,5; 33,1)·10⁻⁶ /m bei 101 kPa (Bruneton & Neyret 2008), skaliert mit dem Druck;
  Mars 0,6 kPa + Staub τ ≈ 0,5 (Lemmon 2004) → butterfarbener Himmel; Mond: schwarz.

**Film und Echtzeit — wie die Besten Felsen rechneten**
- Epic, *Nanite* (Karis, SIGGRAPH 2021): Dreiecke an den Bildpunkt gebunden, Kosten am Schirm, nicht an der Szene → mein
  Quadbaum mit Fehler „Kantenlänge ≤ k·Bildpunktwinkel·Abstand".
- Quixel-Megascans-Felsen: das Echte liegt in der Kante — gerundete Kluftkanten, frische helle Bruchflächen neben patinierten.
- Ubisoft *Far Cry 5* (GDC 2018) und Guerrilla *Horizon Zero Dawn* (GDC 2017): Klippe = Höhenfeld + Gerüst + Streuung nach
  Regeln (Neigung, Höhe, Feuchte) → meine Scharen (Blöcke nach Größensortierung, Bäume nach Klima).
- Iñigo Quilez (*Elevated*, Terrain-Raymarching): fBm mit Ableitung, Detail nur bis zur Bildpunktgröße → bei mir Oktaven
  nach Abstand, darunter dasselbe Gesetz als Normale im Stoff.
- Weta/ILM-Making-ofs (Herr der Ringe, *Free Solo*-Fotografie): Klippen wirken durch Luftperspektive, Streiflicht und die Skala
  eines Menschen davor.

## 2. Die Klasse

**Ursachen** (je mit Einheit, Spanne, Quelle — vollständig im Kern `PARAMETER`):
Relief H [5–1500 m] · Druckfestigkeit σc [5–250 MPa] · Bankmächtigkeit [0,1–30 m] · Schichtfallen [−60–60°] ·
Kluftabstand [0,3–25 m] · Kluftwinkel am Knoten [90–120°] · Fe₂O₃ [0–20 %] · Albedo frisch [0,05–0,6] ·
Niederschlag [0–4000 mm/a] · Jahresmitteltemperatur [−80–30 °C] · Abfuhr am Fuß [0–2 /ka] · Schwere [1–25 m/s²] ·
Luftdruck [0–120 kPa] · Staub τ [0–3] · Breite [−90–90°] · Exposition [0–360°] · Tageslänge [s] · t [s] · Saat.

| Typ | Stellung der Ursachen (Kern) |
|---|---|
| Kalk-Großwand (Dolomiten) | σc 110, Bänke 2,5 m, Klüfte 7 m/90°, Albedo 0,45, 1400 mm, 3 °C |
| Granit-Bigwall (Yosemite) | σc 210, Bänke 25 m (massig), Klüfte 18 m, Albedo 0,35, 900 mm, 10 °C |
| Sandstein (Zion / Wadi Rum) | σc 45, Bänke 4 m, Fe₂O₃ 3,5 %, 250 mm, 17 °C → Wüstenlack |
| Säulenbasalt (Svartifoss) | σc 160, Querklüfte 0,7 m, Säulen 0,9 m/118°, Albedo 0,09 |
| Schieferwand (Flysch) | σc 25, Bänke 0,12 m, Fallen 50°, Klüfte 1,2 m → H_c klein, Wand flacher |
| Mars-Canyon (Valles Marineris) | g 3,71, 0,6 kPa, τ 0,6, −60 °C, Fe₂O₃ 14 %, H 1200 m |
| Mond-Kraterwand | g 1,62, 0 kPa, kein Wasser, Albedo 0,12 |

Gleich bleibt in jeder Form: anstehender Fels mit Trennflächen, Wandneigung aus Festigkeit gegen Schwere, Schutt im Ruhewinkel
am Fuß, Patina, die mit der Freilegungszeit wächst, und helle Ausbruchnischen, wo sie frisch ist.
**Der eine Blickwinkel, an den keiner denkt:** Jede Stelle der Wand hat ein ALTER — die Zeit seit der Block davor fiel. Daraus
folgt die Farbe (Patina, Flechte, Lack, Weltraumverwitterung) als Funktion von `t`. Das Alter der Oberfläche ist die
Geschichte der Wand, ausgerechnet aus Saat und `t`.

Zeit in allen Maßstäben: Jahrmillionen (Rückwitterung, Halde begräbt die Wand) · Jahrtausende (Lack, Ausbruchnischen) ·
Jahre (Flechten, Steinschläge) · Jahreszeit (Schneelinie wandert, Bänder füllen sich mit Schnee) · Tag (Sonnenlauf,
Streiflicht, Regen macht dunkel) · Sekunden (der fallende Stein mit der Schwere des Ortes, Staubwolke — auf dem Mond ohne Luft
fliegt der Staub ballistisch).
Vorkommen: Wände stehen dort, wo Einschneidung (Fluss, Gletscher, Verwerfung) schneller ist als Rückwitterung, also
H/τ_Einschneidung > r. Menschen: Kletterwände, Steinbrüche, Felsenstädte (Petra, Mesa Verde).

## 3. Die zwanzig Merkmale (nach Gewicht)
1. Die Gestalt: steil, mit Rand oben und Schutthalde unten im Ruhewinkel.
2. Trennflächen: Bänke und Klüfte zerlegen die Wand in Blöcke, die Wand folgt ihnen.
3. Licht: Streiflicht über Kanten, harte Schatten unter Bändern.
4. Skala: Luftperspektive, ein Mensch, Bäume.
5. Gerundete Kluftkanten, Kluftfugen als dunkle Rillen.
6. Helle frische Ausbruchnischen in dunkler Patina.
7. Bänder und Gesimse aus härteren Bänken.
8. Rinnen und Pfeiler entlang großer Klüfte, Schuttkegel darunter.
9. Wasserstreifen / Tintenstriche / Wüstenlack in Fallrichtung.
10. Schutt: Größensortierung, Blöcke am Fuß, Feinschutt oben.
11. Rauheit aller Maßstäbe (selbstaffin).
12. Farbe aus Mineralogie (Eisenoxid, Albedo).
13. Schnee auf Gesimsen, Schneelinie nach Höhe und Jahreszeit.
14. Flechten auf alten Flächen.
15. Korn des Gesteins aus nächster Nähe.
16. Steinschlag mit realer Fallzeit.
17. Nässe nach Regen.
18. Bewuchs auf Plateau und Talboden nach Klima.
19. Säulen- vs. Blockgefüge (Knotenwinkel).
20. Das Innere: Bänke, Klüfte, Felskern unter der Halde.

## 4. Drehbuch der Einstellung
Granit-Bigwall im Spätnachmittag, Herbst. Kamera 1,7 m über dem Schutt, kniend wenige Meter vor dem Wandfuß, 28 mm (fov 58°),
Blick 30° nach oben die Wand hinauf. Vordergrund: grobe Blöcke der Halde, jedes Korn, Flechten. Mitte: die Wand mit hellen
Ausbruchnischen, Kluftfugen, Wasserstreifen, im Streiflicht der tiefen Sonne. Ferne: die Wand verliert sich 900 m höher im Dunst,
Bäume am Rand. Die Sonne streift von der Seite (Azimut ≈ 240°), Schatten der Gesimse wandern. Im Film: ein Stein löst sich
oben, fällt in echter Schwere (≈ 13 s aus 900 m wären zu lang — er löst sich bei 150 m Höhe, 5,5 s Fall), schlägt auf, Staub.

## 5. Bauweise
Ein Quadbaum über (x, Bogenlänge s) eines Profils Talboden→Halde→Wand→Rand→Plateau; je Knoten 32×32 Felder; Verschiebung
aus dem 3D-Blockgefüge (Bänke × Kluftgitter, das sich zwischen Quadrat und Sechseck dreht), Blöcke fallen zur Zeit
t_f = (Grenze − Tiefe)/r. Gerechnet in vier Arbeitern; die Scharen (Blöcke, Feinschutt, Bäume, fallender Stein) als Instanzen.

## 6. Urteil über jedes Merkmal (nach dem letzten Blick, zweite Runde nach dem Blick des Koordinators)
Massiges Gestein (Granit) hat jetzt einen eigenen Weg im Gesetz: Großformen aus Kluftzellen in drei Größen (≈ 270/77/19 m, hoch
statt breit), Schalen entlang von Höhenlinien, wenige durchlaufende Risse; jede Stufe auf das Gitter aufgelöst (kein Treppen-Aliasing).
1. Gestalt — HALB: Granit liest sich in der Einstellung als Bigwall mit Verschneidung und Pfeilern; am Horizont ein Damm mit gerader Oberkante.
2. Trennflächen — HALB: Granit ohne Kästchen; Basalt zeigt senkrechte Säulenabschnitte, aber weich, keine scharfen Prismen.
3. Licht — HALB: 18-%-Graukarte geprüft (Belichtung wie ein Lichtmesser); Mittag grau und blau statt khaki/schwarz.
4. Skala — HALB: Bäume als schlanke Fichten in der Ferne, Auge auf einer Lichtung; kein Mensch.
5. Kanten — HALB: Großformen scharf; Kanten unter 1 m nur so scharf wie das Gitter.
6. Helle Ausbruchnischen — HALB: je Großzelle unter einer Schalen-Höhenlinie; Ränder wirken noch wie Vielecke.
7. Bänder — STEHT bei Kalk; Granit richtig ohne.
8. Rinnen/Pfeiler — STEHT bei Granit; Schuttkegel unter Rinnen nur angedeutet.
9. Wasserstreifen — STEHT: wenige breite dunkle Bahnen.
10. Schutt — HALB: Bruchblöcke kantig (Kluftflächen, Rundung nach Alter); Kniend-Ansicht schwer lesbar.
11. Rauheit — STEHT.
12. Farbe — HALB: Granit grau, Korn (Biotit, Quarz, Feldspat) aus 1 m sichtbar; Basalt bei tiefer Sonne olivgrau.
13.–17. Schnee, Flechten, Korn, Steinschlag, Nässe — GEBAUT; Flechten und Korn gesehen, Rest nicht am Bild geprüft.
18. Bewuchs — HALB: Fichten statt Kegel, Wald unter 30 Bildpunkten ist Bodenfarbe.
19. Säulen — HALB: Säulen laufen durch die Querklüfte, Abschnitte ≈ 6 m; nicht scharf.
20. Schnitt — GEBAUT, nicht am Bild geprüft.

## 7. Urteil dritte Runde (nach dem Blick des Koordinators; je Ansicht selbst gesehen, 1920×1080)
Gebaut: der Umriss der Oberkante als EIN Gesetz `oberkante(D,x)` (Scharte am Kopf jeder Rinne, zwei Seitentäler, flache Sättel,
Granit-Türme mit flachem Kopf, gestufter Abstieg an Klüften, weiche Enden ab 0,32 U) — dieselbe Funktion gibt der Einstellung die
Kante und dem Horizont den Umriss · Ausbruchnischen als Form (Bogen oben = Überhang, Stufe unten, 2–7 Schalen tief) · Säulen als
eigene Körper (scharfes Sechseck-Prisma je Säule und Abschnitt, Köpfe am Fuß als Treppe), fern die Fläche · Bäume: Fehler an der
Wurzel (positionLocal trug nach dem Instanzieren Meter → Krone schwarz), Kronen bis zum Boden, Wiesen-Boden statt Gesteinsgrus ·
Belichtung: Neutral statt AgX (eine Blende bleibt eine Blende), Lichtmessung halb an der Wand, Weißabgleich der Kamera ·
Budget: höchstens 1 600 Bäume und 300 Blöcke je Bild, die im Bild größten.
- Einstellung (Granit) — HALB: 2 km, fov 35, Blick 10,8° hinauf; Senkrechte stehen, Kante mit Türmen und Scharte, Wald grün.
  Türme lesen sich noch spitz, Schultern der Pfeiler weich; Nischen-Form aus 2 km kaum zu sehen. 1,29 M, 27 B/s, GPU 13 ms.
- Am Horizont (Granit) — HALB: Umriss aus Türmen, Scharten und Seitentälern statt Damm; 2,17 → 1,29 M Dreiecke, 34 B/s.
  Schuttkegel unter den Rinnen nicht verstärkt (offen), Seitentäler mit senkrechten Wänden.
- Kniend am Fuß — HALB: aufrecht 1,7 m, waagrecht, Wand links, Halde vorn, Tal rechts. Basalt liest sich dort als Säulen;
  Granit auf der Halde 33 m hoch. 1,21 M (nach Block-Budget), 25 B/s, GPU 17 ms.
- Streiflicht — nicht neu geprüft seit Runde 2 (28 B/s, GPU 17 ms).
- Säulenbasalt — HALB: scharfe Prismen nah, grau statt oliv (Mittag, Sonne tief noch warm); Entablatur oben nur als wirre Fläche
  im Gitter, kein eigener Körper; Säulendicke = Kluftabstand 0,9 m.
- Bäume — HALB: grün, im Gegenlicht nicht mehr schwarz, kein weißer Streifen; Kronen noch flächig (keine Nadeltextur).
- Kalk und die übrigen Typen — OFFEN (Lehren 16/16 in allen 7; Mars und Mond blicken in der Einstellung 17–19° hinauf).

## 8. Runde 4 — die eine Einstellung (Zwischenstand)
- Bäume ganz heraus (wiese, baumGeo, Schicht, Stoff, Worker-Puffer); den Maßstab tragen Blockschutt, Bänder, Wasserstreifen.
- Oberkante aus dem Gestein: Poisson-Großklüfte (Priest & Hudson 1976), Blöcke verlieren Höhe nur in ganzen Bänken; Türme > 0.86, Ausbrüche < 0.3.
- Halde: Kegel an der geglätteten Front, nur der oberste Saum schließt an die lmin-genaue Front. feld() und die Blöcke lesen die Höhe aus DERSELBEN punkt() (bodenY, Bisektion über s) — Auge kniend vorher 6,7 m UNTER der gezeichneten Halde, jetzt 1 m darüber.
- Ansichten: Einstellung (2 km, fov 35, Startbild), Kniend am Fuss, Aus 800 m. Zeichnen nur bei Änderung (Signatur).
- Tiefen-Vorlauf für die Haut. GPU (messe, 1920×1080): Einstellung 16,7 · Aus 800 m 20,6 · Kniend 22,5 ms — über 12 ms; Haut ohne = 1–6 ms, also der Haut-Stoff ist der Täter.