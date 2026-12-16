# Moos — der Plan (vor der ersten Zeile)

Gegenstand: das **Laubmoos (Bryophyta)** als KOLONIE — vom Keimen der einen Spore (`t = 0`) bis zur
jahrtausendealten Moosbank. Das Werk ist die Kolonie auf ihrem Grund: Polster, Rasen, Decke, Bult, Bank.

## 1. Von den Profis lernen

### Wie die Wissenschaft Moos misst (Formel · Zahl · Quelle)

| Größe | Gesetz / Zahl | Quelle |
|---|---|---|
| Artenzahl | ≈ 12 700 Laubmoose, ältester Landpflanzen-Zweig (≈ 470 Ma) | Goffinet & Shaw, *Bryophyte Biology* 2009 |
| Blatt | **eine Zellschicht** (10–100 µm Zellen), nur Rippe (Costa) mehrschichtig; Polytrichum: Lamellen | Glime, *Bryophyte Ecology* Bd. 1 Kap. 2 |
| Blattstellung | Scheitelzelle mit drei Schnittflächen → Divergenz 2/5 bzw. 3/8 (135°–144°) | Crandall-Stotler 1980 |
| Poikilohydrie | Wasser außen kapillar gehalten, 3–10 g/g, Sphagnum 15–30 g/g | Proctor 2000; Glime Kap. 7 |
| Kapillarhub | `h = 2γ cosθ / (ρ_w g r)`, γ = 0,072 N/m | Young–Laplace |
| Wiederbelebung | Syntrichia caninervis: Blätter öffnen in 2–20 s, volle Photosynthese < 2 min | Li et al. 2024, *The Innovation* 5:100657 |
| Austrocknung | Verdunstung `E ∝ D·VPD/δ`, `D ∝ T^1.75/P`; Tetens `e_s = 0,6108·exp(17,27T/(T+237,3))` kPa | Monteith & Unsworth; Tetens 1930 |
| Knickhöhe | Greenhill: `H_c = 1,26·(E r²/(ρ g))^(1/3)` — ein freier Spross knickt darüber | Greenhill 1881 |
| Torf/Bank | Clymo: `D(a) = (v/α)(1−e^{−αa})`, Zersetzung α mit Q10 ≈ 2,5 | Clymo 1984 *Phil Trans B* 303 |
| Moosbank | Antarktis bis 3,4 m, 5 500 a; Aufwuchs 0,9–1,3 mm/a ≈ halber Sprosszuwachs | Fenton 1980 *J Ecol*; Royles et al. 2012 |
| Zuwachs | Polytrichum commune 2–6 cm/a, Sphagnum 1–3 cm/a, Grimmia 1–3 mm/a, Hylocomium 1 Etage/a | Glime Kap. 5; Tamm 1953; Callaghan et al. 1997 |
| Höhe | größtes Laubmoos Dawsonia superba ≈ 60 cm; kleinstes Ephemerum < 1 mm | Glime |
| Protonema | Spitzenwachstum Ceratodon ≈ 25 µm/h (0,6 mm/d); Knospen nach 2–4 Wochen | Cove & Knight 1993 |
| Schwere | Ceratodon-Protonema wächst in Schwerelosigkeit **spiralig** statt gerade | Kern et al. 2005 *Planta* 221 |
| Sporenkanone | Sphagnum-Kapsel: 16 m/s, Wirbelring trägt Sporen 11–17 cm hoch | Whitaker & Edwards 2010 *Science* 329:406 |
| Kronenlicht | Beer–Lambert im Polster: `I = I₀·e^{−k·LAI(z)}`, 1 % Licht wenige mm unter der Oberfläche | Glime Kap. 9 |
| Reflexion | grünes Moos ρ(550 nm) ≈ 0,08–0,12, rot ≈ 0,04, NIR 0,4; trocken: rot ↑ | Vogelmann & Moss 1993; Bubier 1997 |
| Seta | Kragträger `f₁ = (1/2π)·√(3EI/((0,24 μL + M)L³))` ≈ 5–20 Hz | Euler–Bernoulli |
| Wind im Polster | log-Profil `u(z) = u*/κ·ln(z/z₀)`; im Polster ≈ 0 | Monteith & Unsworth |
| Tropfen | Kapillarlänge `l_c = √(γ/ρg)` = 2,7 mm (Erde), 4,4 mm (Mars) | — |
| Grannen | Glashaare von S. caninervis sammeln Nebel- und Tauwasser | Pan et al. 2016 *Nature Plants* 2:16076 |
| Weltraum | P. patens-Sporen: > 80 % überleben 283 Tage außen an der ISS | Maeng et al. 2025 *iScience* |
| Mars | S. caninervis überlebt Mars-Simulation (−60…20 °C, CO₂, UV), 5 000 Gy | Li et al. 2024 |

### Wie Film und Echtzeit es rechneten
- **Pixar „Moss“** (seit *Brave*): Bodendecker als regelgestreute Instanzen, nicht als Textur — Streuung nach Gesetz, Instanz je Element.
- **Weta „Totara“** (*War for the Planet of the Apes*, *Avatar 2*): Pflanzen WACHSEN aus Regeln (Licht, Raum, Alter), statt modelliert zu werden — die Kolonie wächst hier ebenso aus `t`.
- **Disney *Moana***: Milliarden Instanzen, wenige Prototypen — „wenige Gitter, riesige Scharen“.
- **Unreal Nanite Foliage / Witcher-4-Demo 2025**: nah volle Geometrie, fern ein gemitteltes Aggregat — hier: nah Blatt-Instanzen, mittel „Spross-Hüllen“ (Prisma mit Blattradius), fern der Polsterkörper aus `feld`.
- **Schalen-Fell** (Lengyel 2001, *Shadow of the Colossus*, *Ryse*) — der Stand der Spiele für Moos; teuer in Overdraw und nur ein Fern-Trick. **Verworfen**: es ist die „vergrößerte Tapete“.
- **Durchscheinen** dünner Blätter: Barré-Brisebois & Bouchard, GDC 2011 (schnelle Transluzenz) → `MeshSSSNodeMaterial`; PROSPECT (Jacquemoud & Baret 1990) für die Blattfarbe aus Pigment.
- **Tiefenschärfe & weiche Schatten** durch Akkumulation (Haeberli & Akeley 1990): Dünnlinse und Sonnenscheibe (0,53°) über viele kurze Bilder gemittelt → die „Aufnahme“.

## 2. Die Klasse

**Was in jeder Form gleich bleibt:** ein beblättertes Stämmchen (Gametophyt, haploid) aus einer Scheitelzelle,
Blätter einschichtig in 3/8-Spirale, keine Leitbündel/Wurzeln (Rhizoide), Wasser AUSSEN, wechselfeucht
(öffnet nass, schließt trocken), der Sporophyt (Seta + Kapsel) sitzt dem Gametophyten auf, braucht für die
Befruchtung einen Wasserfilm, und jede Kolonie beginnt als Faden (Protonema) aus einer Spore.

**Die Ursachen** (die Parameter — Umwelt und messbare Erbmerkmale):

| Ursache | Einheit | Spanne | hängt an |
|---|---|---|---|
| `t` | s seit Keimung | 0 … 1,6·10¹¹ (5 000 a) | Zeit (Sekunde … Jahrtausend) |
| `saat` | – | 1 … 9 999 | Saat |
| niederschlag | mm/a | 30 … 4 000 | Klima |
| temperatur | °C Jahresmittel | −20 … 28 | Klima |
| luftfeuchte | % | 15 … 100 | Wetter |
| licht | % Lichtgenuss | 1 … 100 | Ort (Kronendach, Hang) |
| wind | m/s (2 m) | 0 … 15 | Wetter |
| schwere | m/s² | 1,62 … 9,81 | Himmelskörper |
| druck | kPa | 0,6 … 101,3 | Himmelskörper, Höhe |
| zuwachs | mm/a (Φ=1) | 0,5 … 60 | Art |
| aufrichtung | ° von der Lotrechten | 0 … 85 | Art (akrokarp ↔ pleurokarp) |
| verzweigung | Äste/cm | 0 … 25 | Art |
| blattlaenge | mm | 0,4 … 12 | Art |
| schlankheit | L/B | 1,5 … 14 | Art |
| glashaar | mm | 0 … 2,5 | Art × Licht |
| dichte | Sprosse/cm² | 1 … 150 | Art × Ort |
| seta | mm | 0 … 80 | Art |
| fruchtrate | Sporophyten/Spross | 0 … 0,6 | Art × Nässe |

**Die Typen als Stellungen** (keiner hat einen eigenen Zweig):

| Typ | Stellung (Kern) |
|---|---|
| Hornzahnmoos *Ceratodon purpureus* (die Einstellung) | zuw 8, aufr 5, verz 0,5, blatt 1,8, schl 6, haar 0, dichte 60, seta 26, frucht 0,35, N 900, T 9, Licht 70 |
| Kissenmoos *Grimmia pulvinata* | zuw 2, aufr 8, verz 1, blatt 2,2, schl 5, haar 1,6, dichte 120, seta 4, N 700, Licht 90 |
| Haarmützenmoos *Polytrichum commune* | zuw 40, aufr 0, verz 0, blatt 9, schl 11, haar 0, dichte 6, seta 60, N 1 100, Licht 55 |
| Torfmoos *Sphagnum capillifolium* | zuw 22, aufr 0, verz 22, blatt 1,2, schl 2,5, dichte 6, seta 6, N 1 200, T 5, RF 95 |
| Etagenmoos *Hylocomium splendens* | zuw 30, aufr 72, verz 12, blatt 1,4, schl 2,8, dichte 3, seta 18, N 600, T 2, Licht 30 |
| Wüsten-Drehzahnmoos *Syntrichia caninervis* | zuw 1,5, aufr 4, blatt 2,4, schl 3, haar 2,2, dichte 70, N 110, RF 30, T 12 |
| Antarktische Moosbank *Chorisodontium aciphyllum* | zuw 3, blatt 6, schl 12, dichte 50, T −2, N 400, `t` = 5 000 a |
| Mars-Gewächshaus (hypothetisch, S. caninervis) | g 3,71, druck 25 kPa, T 10, N 400 |

Ein anderer Himmelskörper ist nur `schwere`, `druck`, `temperatur`: dort folgt aus denselben Gesetzen
schnelleres Trocknen (D ∝ 1/P), höhere Knickhöhe (∝ g^−1/3), größere Tropfen (l_c ∝ g^−1/2) und
— der Blickwinkel, an den keiner denkt — **der Verlust der Richtung**: Schwerkraft-Wahrnehmung
schwächer → Sprosse wachsen gewunden (Kern 2005) und folgen mehr dem Licht als dem Lot.

**Raum und Zeit, jeder Maßstab zugleich:**
- Jahrmillionen: Linie seit dem Ordovizium; Jahrtausende: Bank/Bult wächst nach Clymo, unten Torf mit Jahresbändern.
- Jahre: Polster wächst als Wachstumsfront normal zur Oberfläche; Etagen (Hylocomium) je Jahr; Sporophyt je Jahr.
- Jahreszeit: Zuwachs im Frühjahr/Herbst; Seta streckt sich in Wochen, Kapsel reift über Monate, Deckel fällt.
- Tage: Regen kommt und geht (Poisson aus der Saat), Tau am Morgen bei hoher Feuchte; Trocknung in Stunden.
- Minuten/Sekunden: Blätter öffnen in ~15 s nach Benetzung, Tropfen; Seta schwingt bei 5–20 Hz im Wind.
- Ort: Nordseite, Kronenschatten (Licht ↓ → lockerer, dunkler, längere Internodien), Fels/Mauer (Grimmia),
  Moor (Sphagnum), Wüste (Syntrichia), Antarktis (Bänke). Kultur: Moosgärten (Kyōto, Saihō-ji, seit 14. Jh.),
  Torfstich (Brennstoff seit der Römerzeit), Sphagnum als Wundauflage (1. Weltkrieg, Millionen Verbände) — als Hinweis im Lernen.

## 3. Die zwanzig Merkmale (nach Gewicht im Bild) — mit dem letzten Urteil (nach Bild, Film, Flug und Reihe)

1. Unzählige kleine, überlappende Blättchen in Spirale am Stämmchen. **steht** (Lupe, Flug-Ende; aus 0,5–1 m nur noch Hülle/Körper).
2. Durchscheinen gegen die Sonne. **steht** (bild.jpg, Polsterrand).
3. Alter längs des Sprosses: Spitze hell → braun am Grund. **steht halb** (im Schnitt/nah lesbar, im Gesamtbild schwach).
4. Großform aus dem Wachstum. **steht halb** — Polster lesbar, aber oben zu flach (Stumpf); Bank, Bult, Decke aus der Ferne glatte Körper ohne Relief.
5. Nass ↔ trocken. **steht halb** — Gesetz und Blattgelenk rechnen, im Gesamtbild kaum sichtbar (Reihe 13).
6. Sporophyten. **steht** (Seta, Kapsel, Reife; Peristom fehlt; Farbe zu rosa/rot).
7. Tiefe dunkle Zwischenräume. **steht**.
8. Tropfen an Blattspitzen. **steht halb** (da, aber im Bild selten lesbar; keine Kaustik).
9. Glashaare. **steht** (Kissenmoos, Wüstenmoos, Mars-Gewächshaus).
10. Kein Spross gleicht dem anderen. **steht**.
11. Maßstab durch Tiefenschärfe. **steht halb** — Aufnahme mit Dünnlinse gut, die Unschärfe im Hintergrund zeigt Stufen.
12. Blattform. **steht halb** (lanzettlich mit Rippe; Kiel/Hohlform nur nah).
13. Glanz. **fehlt** (nasse Lichter kaum, Pleurokarpe matt).
14. Grund. **steht halb** — Granit gut; Kulisse (Stämme, Ballen) ist sichtbar gerechnet.
15. Verzweigung (Etagen, Köpfchen). **steht halb** — Köpfchen nah als vierkantige Hüllen, Etagen nicht lesbar.
16. Rote Pigmente. **steht** (eher zu stark an Seten).
17. Bewegung. **steht halb** — Seten schwingen (film.webm), Blätter öffnen nach Regen; kein Fallen von Tropfen, keine Kopplung.
18. Zellnetz. **steht halb** (Stoff, keine Geometrie).
19. Protonema. **steht halb** (Reihe 10: da, aber dunkel).
20. Schnitt. **steht halb** — Schnitt rechnet, aber die Ansichten zeigen ihn nicht prominent; Torfbänder nicht im Bild der Reihe.
## 4. Das Drehbuch der einen Einstellung

- **Ort/Stunde:** ein Granitblock im atlantischen Laubwald, Spätfrühling, 20 Uhr, 25 min nach einem Schauer.
- **Kamera:** man kniet; Auge 6 cm über dem Polster, 22 cm vor dem Brennpunkt, Blick leicht nach oben gegen
  die tiefe Sonne (≈ 7° Höhe), Kleinbild-Äquivalent ≈ 90 mm (vertikal 15°), Blende f/5,6: der Schärfe-Streifen
  liegt auf einer Gruppe roter Seten.
- **Vordergrund:** unscharfe Blattspitzen mit Tropfen, die als helle Scheiben (Bokeh) leuchten.
- **Mitte (scharf):** der Rasen des Hornzahnmooses — jedes Blättchen, die purpurnen Seten mit geneigten
  Kapseln, Tropfen an den Spitzen, Gegenlicht macht die Blätter grün glühen.
- **Ferne:** die Kolonie fällt über den Block ab, dahinter Waldboden, Stämme, die sich im Dunst verlieren, die
  Sonne als Glut im Nebel, Lichtbahnen.
- **Bewegung (12 s):** eine Bö läuft durch: Seten neigen sich (quasistatisch, mm), schwingen mit 6–12 Hz
  gedämpft nach; die Tropfen bleiben; die Kamera schiebt 1 cm vor.

## 5. Bauweise (wie es flüssig bleibt)

- `build` streut Sprosse auf das Polster aus `feld`, sortiert sie nach Pixelgröße: nah Blatt-Instanzen
  (Vorlage 28/12/4 Dreiecke), mittel Spross-Hülle, fern nur der Körper. Ein Budget an Blättern hält die Kosten am Schirm.
- Bau im **Worker** (derselbe Kern-Text, aus der Seite geschnitten), das Bild läuft weiter.
- `bewege` stellt nur Uniforms: Blattgelenk (Δθ aus der Nässe), Tropfengröße, Seta-Auslenkung, Wind.
- Aufnahme: 64 Teilbilder (Linse, Subpixel, Sonnenscheibe), je < 0,1 s, akkumuliert.
