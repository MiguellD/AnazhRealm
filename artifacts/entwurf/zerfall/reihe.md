# zerfall — die Reihe

Adresse: `index.html?rein&<name>=<wert>` — jeder Wert aus `PARAMETER` (die Tabelle wird vor `derive` überschrieben), dazu `naehe` (Dreieck-Stufe) und neu `abstand` (Faktor auf den Kamera-Abstand zum Ziel, nur Bühne). Ohne Angabe ist das Bild byte-gleich `bild.jpg` (617 857 Bytes, gleicher Hash, 13.12.). Gespeichert mit `ZERFALL.speichern(name)` bei 1920×1080, Radeon 890M. Bogen: `reihe.jpg`.

| Bild | Adresse | was das Auge sieht |
|---|---|---|
| bild.jpg | `?rein` | Szene: Frischling frisch, 31 Gelege, 7 Fliegen, 10.1 M Dreiecke. |
| 01-saat | `?rein&saat=777` | Gelege und Fliegen sitzen anders, Krümel anders; der Leib ist gleich — die Saat trägt die Haltung nicht (Pose fest in `BEINE`), Gestaltwechsel ≈ 5 % der Pixel. |
| 02-frisch | `?rein&stunden=3` | 3 Gelege statt 31, nur Fliegen am Kopf; trägt die Gestalt der Eiablage. |
| 03-blaehung | `?rein&stunden=130` | 92 ADD: Bauch +41 %, Haut grünlich, Maden an Kopf und After. FALSCH ≈ 40 %: Maden stehen wie Stacheln radial ab statt zu kriechen, ein Igel-Saum statt einer Masse. |
| 04-aktiv | `?rein&stunden=350` | 248 ADD, 22 464 Maden, 53 M Dreiecke: der ganze Vorderleib unter Maden. FALSCH ≈ 50 %: Stachel-Pelz, kein Fraßloch, keine Flüssigkeit; Schwund nur 13 %. |
| 05-fortgeschritten | `?rein&stunden=900` | 638 ADD: Fell ab (Hautschlupf 100 %), Schwund 80 % zieht die Taille ein, Insel dunkelt den Boden. FALSCH ≈ 35 %: Haut glänzt wie Gummi, keine Rippen. |
| 06-reste | `?rein&stunden=2400` | Stufe „Reste" (1 700 ADD). BRUCH ≈ 70 %: der Leib bleibt eine geschlossene, glänzende Hülle mit Streifen; kein Skelett, keine Knochen, die leeren Eihüllen am Kopf lesen sich als Schimmel. Die Gestalt folgt dem Wert ab 650 ADD nicht mehr (Schwund klemmt bei 0.8). |
| 07-wueste-mumie | `?rein&stunden=500&temperatur=32&feuchte=0.15` | Stufe trocken: Fell bleibt (Verlust ×0.4), Schwund 45 % statt 80 %, Insel schwach — die Mumifikation trägt die Gestalt. FALSCH ≈ 30 %: noch 1 440 Maden an einem trockenen Leib, Haut ohne Pergament-Falten. |
| 08-kaelte | `?rein&stunden=240&temperatur=4` | 40 ADD: kein Gelege, keine Fliege (Aktivität 0 unter 10 °C), Leib frisch — die Kälte-Konservierung steht. |
| 09-ueberlaeufer | `?rein&masse=30&alterWochen=40&abstand=2.2` | L 0.81 m, Streifen weg, Haar 33 mm, 109 Gelege. FALSCH ≈ 40 %: Kopf bleibt Frischlings-Kegel, Läufe zu lang und glatt. |
| 10-keiler | `?rein&masse=110&alterWochen=300&haarDichte=25&abstand=3.4` | L 1.25 m, 210 Gelege, 35 Fliegen. BRUCH: der Boden (2 × 1.6 m in `baueBoden`) endet, schwarzer Rand rundum; FALSCH ≈ 50 %: kein Widerrist, keine Hauer, kein Borstenkamm — ein vergrößerter Frischling. |
| 11-naehe | `?rein&abstand=0.38` | naehe 2 910: Fellstrich, Eipakete, Fliegen mit Flügeln; Lauf ohne Fell (Befund aus rezept.md §5). |
| 12-ferne-insel | `?rein&abstand=2.6&stunden=300` | Zersetzungsinsel als dunkler Hof sichtbar, Maden-Saum. BRUCH ≈ 20 %: Bodenende oben links und der Kegel des Sonnen-Spots als Kreis sichtbar. |

Was die Gestalt trägt: `stunden` (Blähung, Maden, Schwund, Fellverlust), `temperatur` (über ADD und Fliegen-Aktivität), `feuchte` (Mumifikation), `masse` (Länge, Gelege-Rate), `alterWochen` (Streifen, Haarlänge). Nur Farbe/Licht: `kronenHoehe` (Halbschatten der Sonnenflecken), `haarDichte` (Deckung, im Bild kaum), `tageszeit` (nur Fliegenzahl und Eiablage-Takt, die Sonne der Bühne steht fest). `saat`: nur Streuung, nicht die Haltung.
