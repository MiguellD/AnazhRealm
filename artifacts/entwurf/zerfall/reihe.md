# zerfall: die Reihe (zweite Fassung, 13.12.)

Adresse: `index.html?rein&<name>=<wert>`. Gesetzt werden kann jeder Wert aus `PARAMETER`, dazu:
- `naehe` (Dreieck-Stufe),
- `abstand` (Faktor auf den Kamera-Abstand, nur Bühne),
- `zx` (Zielversatz in m, nur Bühne).

Der Bildausschnitt wächst mit L ∝ m^⅓. Damit steht ein Keiler so im Bild wie der Frischling.
Ohne Angabe ist das Bild byte-gleich `bild.jpg` (617 857 Bytes, gleicher SHA-256, nachgeprüft nach jedem Schnitt).
Gespeichert ist jedes Bild mit `ZERFALL.speichern(name)` bei 1920×1080 auf der Radeon 890M. Die GPU teilt sich das Gerät mit einer laufenden Welt; die Wandzeit je Bild im Bogen schwankt deshalb um das 2- bis 5-fache.
GPU-Zeit (Zeitstempel-Abfrage, Pane-Größe, naehe 726):

| Stunden | Dreiecke | ms GPU |
|---|---|---|
| 34 | 6.0 M | 15.7 |
| 130 | 10.1 M | 16.4 |
| 350 | 9.1 M | 18.3 |
| 2400 | 4.7 M | 16.6 |
| 20000 | 3.8 M | 9.0 |

Bogen: `reihe.jpg`. Unter jedem Bild stehen Stufe, ADD, TBS mit den Megyesi-Teilwerten (Kopf / Rumpf / Glied), Maden, Käfer, Dreiecke und Aufbau.

| Bild | Adresse | was das Auge sieht |
|---|---|---|
| bild.jpg | `?rein` | Die Szene: Frischling, 34 h, 31 Gelege, 7 Fliegen. Unverändert, byte-gleich. |
| 01-34h-eier | `?rein&stunden=34` | Wie bild.jpg (Kontrolle im Bogen). |
| 02-130h-blaehung | `?rein&stunden=130` | 92 ADD. Der Bauch ist gebläht (+42 %), am Kopf liegt die erste Madenmasse. Die leeren Eihüllen lesen sich noch als weißer Flaum an Maul und Auge. |
| 03-220h-ausfluss | `?rein&stunden=220` | 156 ADD. Unter Maul und Nase liegt rotbraun der Ausfluss (Megyesi Kopf 5). Kopf und After tragen Massen. Die Bauchdecke ist noch zu. |
| 04-350h-madenmassen | `?rein&stunden=350` | 248 ADD, Kopf 7.4 / Rumpf 5.7. Die Massen liegen an Kopf, After und dem aufgebrochenen Bauch und quellen am Auflagesaum hervor. Die Larven liegen parallel im Strömungsfeld; tiefer liegende sind dunkler. Das Fell bleibt großteils und klebt nass. 14 Käfer, darunter ein Kurzflügler (Creophilus) und Stutzkäfer. **Noch falsch:** die Larven lesen sich als einzelne Reiskörner, nicht als nasse Masse; der Kopf ist eine Kiste unter Maden. |
| 05-600h-wanderung | `?rein&stunden=600` | 425 ADD. Rumpf 6.7: der Leib sackt ein, die Haut liegt auf den Rippen. Die satten Larven wandern radial ab, 2 % davon sichtbar. Puparien liegen im Ring. |
| 06-900h-einsinken | `?rein&stunden=900` | 638 ADD. Die Rippen zeichnen sich durch die Lederhaut, der Boden ist nass-dunkel (Zersetzungsinsel). Die Massen ziehen sich zurück. **Noch falsch:** der Kopf ist eine glänzende orangebraune Form statt Schädel mit Geweberesten. |
| 07-2400h-gerippe | `?rein&stunden=2400` | 1 700 ADD. Galloway-Reihenfolge Kopf > Rumpf > Glied: der Schädel liegt frei (Zahnreihe, Jochbogen, spitzer Gesichtsschädel), dazu Wirbelsäule und Rippenbögen. Die Läufe sind noch Haut (Glied 6.1). 21 Käfer aus den späten Fenstern der Sukzession (Matuszewski). **Noch falsch:** der Brustkorb ist eine geschlossene Tonne, kein Korb aus 14 einzelnen Bögen mit Lücken. |
| 08-8000h-knochen | `?rein&stunden=8000` | 0.9 Jahre. Die Läufe sind skelettiert, die Knochen liegen verschleppt um den Ort und sind noch gelbbraun. |
| 09-20000h-bleiche | `?rein&stunden=20000` | 2.3 Jahre. Die Knochen sind gebleicht (Behrensmeyer Stufe 1–2) und zerstreut. Der Haarteppich ist vergangen. **Noch falsch:** Schädel und Unterkiefer sind glatte Seifenformen; die Rippen liegen als gerade Stäbe. |
| 10-wueste-mumie | `?rein&stunden=500&temperatur=32&feuchte=0.15` | Trockenheit: die Haut bleibt, schrumpft und legt sich als Pergament über Rippen und Becken. Die Taille ist eingezogen, das Fell bleibt. Wenige Maden am Kopf. Das stärkste Bild der späten Reihe. |
| 11-kaelte | `?rein&stunden=240&temperatur=4` | 40 ADD. Unter 10 °C fliegt keine Lucilia, deshalb gibt es kein Gelege. Der Leib bleibt frisch: Kälte konserviert. |
| 12-ueberlaeufer-30kg | `?rein&masse=30&alterWochen=40` | L 0.81 m. Rotbraunes Kleid (Phäomelanin), keine Streifen, der Kopf ist gestreckt. **Noch falsch:** Gestalt und Läufe sind noch nah am Frischling. |
| 13-keiler-110kg | `?rein&masse=110&alterWochen=300` | Schwarzgrau, Schild, Borstenkamm, Kopf 0.36 der Länge, Gewaff 8.5 cm frei. Der Boden reicht bis zum Bildrand. |
| 14-keiler-2400h | `?rein&stunden=2400&masse=110&alterWochen=300` | Keilerschädel mit Gewaff, Wirbel, Rippen. 139 Käfer: √m skaliert die Sukzession. **Noch falsch:** über dem Widerrist schwebt Borstenglanz ohne Haut darunter. |
| 15-naehe-madenmasse | `?rein&stunden=350&abstand=0.45` | Nah: die Masse am Bauch und der Saum unter dem Leib. Die Käfer sind auf Art lesbar. |
| 16-ferne-insel | `?rein&stunden=2400&abstand=2.6` | Die Zersetzungsinsel ist ein dunkler Hof. Der Boden reicht bis zum Bildrand, der Sonnenkegel deckt das Feld. Der Lichtung-Hof liegt weich. |

## Wurf 3 — `reihe-3/` und `reihe-zerfall-3.jpg`

Die Bilder 01–09 oben stammen aus Wurf 2. Wurf 3 hat sie nicht neu gerechnet; was sich daran ändert, steht in der Tabelle unten.

| Bild | Abfrage | Was zu sehen ist |
|---|---|---|
| 01-bache-frisch | `stunden=2&masse=80&alterWochen=150&geschlecht=0` | Winterschwarte: Grannen mit hellen, gespaltenen Spitzen über dunkler Unterwolle, Kamm (Mähne), dunkle Läufe. Suhlschlamm (`suhle`, Fernández-Llario 2005) liegt als fleckige Kruste am Unterleib und an den Läufen; das Haar verklumpt darin. **Noch offen:** Der Kopf ist ein glatter Kegel: Teller, Lichter und Wurf lesen sich nicht. Am Rücken liegt ein heller Glanzsaum. |
| 02-bache-130h | `stunden=130` dazu | Die Madenmasse sitzt am Kopf. |
| 03-keiler-frisch | `masse=95&alterWochen=200&geschlecht=1` | Grau meliert, Gewaff sichtbar, kein schwarzer Klumpen mehr. Der Überläufer (40 kg) ist braun statt orange. |
| 04-keiler-2400h | `stunden=2400` dazu | Lederhaut auf den Rippen, Schädel mit Gewaff. |
| 05-madenmasse-350h-nah | `stunden=350&abstand=0.45&zx=0.12` | Die Masse ist EIN nasser Körper: eine Lache mit Klarlack. Die Leiber liegen als Worley-Zellen im Strömungsraum der Masse (F2−F1 ergibt die Saftfuge, 12 Segmentringe je Leib). Einzelne Larven gibt es nur am Saum. **Noch offen:** Dampf fehlt. Die Zellen sind flach und groß. An der Rüsselscheibe endet die Lache hart. |
| 06-bleiche | `stunden=20000` | Die Wirbel bleiben eine Kette, verschleppt wird nur je Abschnitt. Die Rippen fallen flach als Bögen (Fischgräte), ohne den Kollaps des Leibs. Der Schädel ist ein Keil mit Hinterhauptkamm. Beim Verschleppen dreht die Außenrichtung mit, deshalb sind die Zähne nicht mehr schwarz. **Noch offen:** Die Rippen sind zu lang und zu gleichförmig. |
| 07–09 Paar 2/20/80 m | Bache `abstand=0.877/8.77/35.1` | Links voll (Commit 0ca63d93be), rechts Budget. Dreiecke je Bild einschließlich Schatten und Bühne: 14,37 M → 4,71 M, 731 k → 138 k, 268 k → Leib 5 k. Der Leib allein (node): 8,3 M → 1,11 M, 272 k → 39 k, 134 k → 5 k. Bei Pixelgröße ist kein Verlust sichtbar. Die Kamera reicht nur 20 m weit (far 20); die 80-m-Bilder sind deshalb mit far 400 gerechnet. |
| 10 Paar bild 34 h | Grundeinstellung | voll 10,14 M · 18,0 ms ↔ Budget 8,64 M · 23,8 ms. Das Bild verliert nichts. Die ms stammen aus Läufen in einem verdeckten Tab und streuen. |

**Was die Gestalt trägt:**
- `stunden` über die Megyesi-Teilwerte je Region.
- `temperatur` über ADD und den Flug.
- `feuchte` über die Mumie.
- `masse` und `alterWochen` über die Gestalt des Keilers.
- `geschlecht`, nur ab Reife: Gewaff, Schild.

Ob das Bild bei 350 h stärker ist als das bei 34 h: **nein**. bild.jpg bleibt das stärkste Bild. 10-wueste-mumie und 07-2400h kommen am nächsten heran.
