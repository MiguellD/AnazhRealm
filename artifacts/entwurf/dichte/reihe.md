# dichte — die Reihe

Adresse: `index.html?<name>=<wert>` — jeder Wert aus `PARAMETER` (die Tabelle wird vor `derive` überschrieben; `art` als Wort), dazu die Kamera über das bestehende `naehe.kamera` von `build`: `fov` und `pitch` in Grad, `weit` (Sicht-Grenze in m), und `hoch` (m über dem Auge, nur Bühne). Ohne Angabe ist das Bild byte-gleich `bild.jpg` (521 330 Bytes, gleicher Hash, 13.12.). Gespeichert mit `__schnapp(datei)` bei 1280×960, Radeon 890M. Bogen: `reihe.jpg`.

| Bild | Adresse | was das Auge sieht |
|---|---|---|
| bild.jpg | `?` | Szene: Hutebuchen-Zwiesel im Altbestand, 666 Bäume im Schirm, 8.64 M Dreiecke. |
| 01-saat | `?saat=7` | anderer Zwiesel (2 Stämmlinge statt 3), andere Lücken, 636 Bäume — die Saat trägt Gestalt und Lage. |
| 02-eiche | `?art=eiche` | 493 Bäume, waagrechte Starkäste aus dem Zwiesel, Laub noch grün (Verfärbung Tag 300). FALSCH ≈ 40 %: Buchenrinde glatt-grau statt Eichen-Borke, Blätter dasselbe Fiederbild wie die Buche. |
| 03-kiefer | `?art=kiefer` | BRUCH: Bild schwarz, 201.6 M Dreiecke — die Streu baut 6.26 M Nadeln als Blätter (16 Dreiecke je), dazu 1.2 M Fern-Triebe. Bleibt als Befund im Bogen. (`fichte` bricht ebenso, 452 M, aus dem Auftrag bekannt, nicht neu gerendert.) |
| 04-licht-sdi025 | `?sdiRel=0.25` | 117 Bäume, offener Bestand, Licht am Boden, Dürrständer sichtbar — die Dichte trägt die Gestalt. |
| 05-hallenwald-sdi1 | `?sdiRel=1` | 778 Bäume, enge Halle, dunkler, ein zweiter Zwiesel rückt ins Bild. |
| 06-mai | `?doy=130` | Krone frisch grün; Geometrie byte-gleich zur Szene (8 640 796 Dreiecke) — der Austrieb ist nur Farbe, die Streu bleibt Herbstlaub (als Vorjahreslaub vertretbar). |
| 07-november | `?doy=330` | Krone braun-orange. FALSCH ≈ 60 %: kein Laubfall — 314 440 Triebe wie am Tag 287, die Buche müsste Ende November kahl stehen. |
| 08-nebel | `?sichtweite=0.15` | Koschmieder-Dunst schluckt alles hinter 30 m; nur Luft, keine Gestalt. |
| 09-abendsonne | `?sonnenHoehe=6&bewoelkung=0.1&sichtweite=2` | klarere Tiefe, etwas wärmer. FALSCH ≈ 50 %: bei 6° Sonne fehlen Gegenlicht-Strahlen und warmes Streiflicht — die Sonnenhöhe ändert fast nur Fleck-Anteil. |
| 10-naehe-tele | `?fov=14` | Zwiesel-Gabel nah, 5.77 M Holz-Dreiecke. FALSCH ≈ 35 %: Blätter der Nachbarn lesen sich als Rauten, Stämmlinge glatt und wurstförmig, keine Wülste an der Gabel (rezept.md §5). |
| 11-ferne-ueber-dem-dach | `?hoch=42&pitch=-28&weit=240` | Blick über das Dach, 928 Bäume, 10.2 M Dreiecke. FALSCH ≈ 60 %: die oberen Äste leuchten weiß (Licht über dem Dach = 1, die Rinde wird gebleicht), das Dach ist nicht geschlossen, Dunst flach grün. |
| 12-stangenholz-jung | `?qFaktor=1.8&dMax=60&dHute=50&huteBaeume=2&totholz=10` | 2 390 Stangen im Schirm, kein Riese, dichter Unterstand — das junge Ende steht. |
| 13-zerfallsphase | `?totholz=550&sdiRel=0.3&huteBaeume=30` | Urwald-Zerfallsphase: Dürrständer mit Bruchkronen, liegende Stämme, lichter Rest. FALSCH ≈ 25 %: liegende Stämme lesen sich als flache dunkle Bänder. Mit `huteBaeume` 11 Absturz (siehe unten). |

Abstürze (kein Bild): `?huteBaeume=0` und `?totholz=550&sdiRel=0.3` — `blick` findet keinen lebenden offenen Baum (`hute[0]` undefiniert, TypeError in Zeile 459), die Seite bleibt bei „rechne den Bestand …".

Was die Gestalt trägt: `saat`, `art` (Astwinkel, Kronenform), `sdiRel`, `qFaktor`/`dMax`/`dHute`/`huteBaeume` (Stammzahl und Stärke), `totholz`, die Kamera. Nur Farbe/Luft: `doy` (kein Austrieb, kein Laubfall), `sichtweite`, `sonnenHoehe`/`sonnenAzimut`/`bewoelkung` (Fleck-Anteil, Licht-Ton).
