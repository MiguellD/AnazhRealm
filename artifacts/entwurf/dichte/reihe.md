# Reihe Dichte 2 — ein Gesetzbuch, fünf Arten, vier Jahreszeiten

Jede Adresse hängt an `index.html?`. Die Dreiecke zählt der Kern (`kosten(p, naehe)`), das Budget ist 9 M. Der Bogen `reihe.jpg` nennt unter jedem Bild Holz, Laub, Aufrufe und σ. σ ist die Pixelgröße der Laub-Einheit. Steigt σ über 20, hat das Budget die Nähe vergröbert.

| Bild | Adresse | Dreiecke | Was das Auge sieht |
|---|---|---|---|
| 01-buche-oktober | *(leer, die Szene)* | 5,84 M | Die Szene verliert nichts. Der Hutebaum, das Zwiesel, die Verjüngung und die Herbstfärbung stehen wie in `bild.jpg` (vorher 8,64 M, jetzt 5,84 M). `lehren` 15/15. |
| 02-fichte-januar | `art=fichte&huteBaeume=0&alter=95&doy=20&schnee=35&totholz=40&pitch=16&sdiRel=0.38&saat=5&sonnenHoehe=16&sonnenAzimut=165&bewoelkung=0.25&sichtweite=1.5` | 7,77 M | Ein gleichaltriger Fichtenbestand mit astfreien Säulen. Unter der Krone stehen graue Totast-Quirle, die Kronen tragen Schnee auf den waagrechten Zweigen. 35 cm Schnee liegen, an den Stammfüßen grünt Moos. Unter den Kronen zeichnen sich Baumscheiben ab. Fehler: ein weißer Sonnenfleck-Oval vorn und eine zu gleichförmige Kronenschicht. |
| 03-fichte-januar-oben | `art=fichte&huteBaeume=0&alter=110&doy=20&schnee=35&hoch=40&pitch=-22&weit=260&…` | 5,42 M | **Verliert.** Man sieht eine schwarze Wand aus Zweigen statt eines verschneiten Kronendachs. Die ferne Einheit ist ein Kamm, aber das Dach als Fläche mit Spitzen fehlt. |
| 04-bergmischwald | `art=fichte&art2=buche&anteil2=0.35&huteBaeume=0&doy=290&sdiRel=0.6` | 7,88 M | Fichtensäulen mit rotbrauner Schuppenborke, dazwischen glatte graue Buchen und Buchenstreu im Moos. Die Arten erkennt man am Stamm. Die Buchenkronen gehen im Fichtendach unter. |
| 05-kiefer-sommer | `art=kiefer&huteBaeume=0&alter=120&sdiRel=0.5&doy=200&sonnenHoehe=45&…&pitch=12` | 2,26 M | Unten grobe graubraune Tafelborke, ab etwa zwei Drittel der Höhe die orangefarbene Spiegelrinde. Die Krone sitzt hoch und licht, die Totäste stehen hart ab. Fehler: Die Borke vorn wirkt wie Maserholz, die Kronen lesen sich laubartig. |
| 06-kiefer-oben | `art=kiefer&…&hoch=40&pitch=-25&weit=260` | 1,90 M | **Verliert.** Die orangen Stämme sind sichtbar, das Dach aber nicht: Es fehlen die Schirmkronen als Fläche. |
| 07-eiche-hute-august | `art=eiche&doy=230&dMax=200&dHute=110&huteBaeume=14&sdiRel=0.55` | 5,03 M | Eine Hute-Eiche mit Längsrissborke, gelapptem Laub und Lappenrosetten. Ein Förster erkennt am Stamm die Eiche. Der Dunst liegt zu dicht. |
| 08-eiche-januar | `art=eiche&doy=20&schnee=10&…&sonnenHoehe=14&bewoelkung=0.4` | 2,86 M | Kahle Eichen mit knickigem Astwerk, Schnee auf den Astoberseiten und Baumscheiben im Schnee. Der Wald liest sich als Winterwald. |
| 09-birke-oktober | `art=birke&huteBaeume=0&alter=35&sdiRel=0.6&doy=280&dMax=60&…` | 2,51 M | Weiße Birkenstämme, unten mit schwarzer Borke, darüber gelbgrün-gelbes Laub und Grasboden mit goldener Streu. Fehler: Die Lentizellen sind kaum zu sehen, die Bestandsdichte wirkt plantagenhaft. |
| 10-birke-austrieb | `art=birke&…&doy=118&sonnenHoehe=40` | 2,52 M | Junges hellgrünes Laub, das Unterholz treibt früher aus. Neben 09 ist zu wenig Unterschied: Die Austriebsfarbe ist zu schwach. |
| 11-buche-austrieb | `doy=126` | 5,85 M | Das Maigrün ist halb entfaltet, die Verjüngung ist schon voll. |
| 12-buche-winter | `doy=15&schnee=20&bewoelkung=0.5&sonnenHoehe=14` | 4,19 M | Ein kahler Buchenwald mit feinem Astwerk und 20 cm Schnee. An der Jungbuche hängen trockene Blätter (Marzeszenz). |
| 13-buche-oben | `hoch=42&pitch=-28&weit=240&sichtweite=4` | 5,16 M | **Verliert.** Der Rand des Dachs liest sich als Hecke. Die weißen Äste von früher sind weg, aber das Dach als Fläche fehlt. |
| 14-buche-tele | `fov=14` | 7,97 M | Keine Rauten mehr. Die Blätter haben Umriss, die Stämme füllen das Bild. σ 121 zeigt, dass das Budget die Blätter vergröbert. Fehler: Die Rinde ist im Tele zu weich. |
| 15-ohne-hutebaum | `huteBaeume=0&totholz=550&sdiRel=0.3` | 4,27 M | Kein Absturz mehr: `blick` greift auf den stärksten Baum zurück. Licht, Herbstlaub und viel Totholz am Boden. |
| 16-buche-laubfall | `doy=330&bewoelkung=0.5` | 6,14 M | Tag 330: Die Kronen sind kahl, frische Streu liegt am Boden, einzelne Blätter hängen noch. |

# Reihe Dichte 3 — der Wald von 5 km bis an den Stamm (`reihe-3.jpg`)

Die Landschaft ist eine Adresse: `L = tal=350&wald=5000&grat=750&sichtweite=25&sonnenAzimut=235&bewoelkung=0.25`. Für den Flug kommt `H = art=fichte&art2=buche&anteil2=0.35&doy=290&alter=110&huteBaeume=0&sdiRel=0.6&hang=24&sonnenHoehe=24` + L dazu. `abstand` (m) und `neigung` (°) setzen die Kamera auf die Linie zur Bestandesmitte. Das Budget für die Fernstufen ist 2 M, die Zahlen kommen aus `kosten(p, naehe)`.

| Bild | Adresse | Dreiecke | Was das Auge sieht |
|---|---|---|---|
| 17-flug-5km | `abstand=5000&`H | 1,72 M | Hang und Gegenhang liegen im Dunst. Der Wald ist Farbe und Rauheit, die Lichtungen sind helle Flecken. Fehler: Seitlich endet der Wald am Rand des Kartenfelds, dahinter liegt Wiese. |
| 18-flug-1500m | `abstand=1500&`H | 1,88 M | Grat mit Kuppen und Sätteln, Rinnen im Hang und das Wiesenband im Tal. Die Buche bildet goldene Gruppen im Fichtengrün. |
| 19-flug-300m | `abstand=300&`H | 1,65 M | Die Kronen sind Körper: Fichtenkegel, Buchenkuppeln in Gruppen, dazu Lücken und Lichtungen. Man liest die Art am Dach. |
| 20-flug-40m | `abstand=60&neigung=40&`H | 0,50 M | Fichtenspitzen und Buchenkuppeln einzeln. Fehler: Die Körper sind noch glatte Drehkörper, Zweig-Etagen und Laubklumpen fehlen. |
| 21-flug-stamm | H | 8,06 M | Der volle Bestand am Hang: Fichtensäulen mit Buchen dazwischen, Totholz und Reisig. Zwischen 40 m und Stamm springt das Bild, weil das Dach von innen kein Körper ist (siehe rezept.md §8). |
| 22–26 Dach aus 40 m | `abstand=60&neigung=40&art=…` | 0,34–0,50 M | Buche als Kuppeln in Gelb und Grün, Eiche als breite, lockere Kuppeln. Fichte im Januar als verschneite Kegel, Kiefer als Schirme über Sandboden, Birke als schmale, gelbe Kronen. |
| 27–31 Gegenhang 900 m | `abstand=900&neigung=3&art=…` | 1,59–1,96 M | Jede Art hat ihre eigene Dachfarbe. Fichte im Januar: Schnee auf dem Dach, Lichtung und Talwiese weiß. |
| 32-bergwald-gegenhang | `abstand=1200&neigung=4&`H mit `doy=296&sonnenHoehe=10&sonnenAzimut=150&sichtweite=18` | 1,96 M | **Das Bild:** 35 % Buche als goldene und rostrote Inseln im Dunkelgrün, mit Luftperspektive. Es schlägt die Buchen-Szene noch nicht: Die Fernkronen vorn sind facettig, und der Hang ist nicht nach Sonne schattiert. `bild.jpg` bleibt deshalb die Buche. |
| 33/34 Birke Austrieb | `doy=114` | 1,96 / 3,26 M | Das hellste Grün des Waldes, gegen 31 (Herbst-Gelb). |
| 35-kiefer-pinsel | `art=kiefer&alter=120&…&pitch=24` | 2,76 M | Nadelpinsel an den Astenden (Quirl aus 3–4 Trieben, Nadelkränze außen). Von unten lesen sich die Kronen noch fein-laubig. |
| 36-buche-szene | *(leer)* | 6,29 M | Die Szene aus Dichte 1 ist unverändert, `lehren` 15/15. |
