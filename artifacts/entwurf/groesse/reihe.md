# Größe — Reihe über die Adresse

Die Seite las schon diese Werte aus der Adresse: `pop g n seed yaw pitch zoom t exp still w h frames save`. Neu sind zwei Teile, beide vor
`makePerson` und vor dem Licht:
- `muM sdM muF sdF` überschreiben die Zeile der Populations-Tabelle (`POP` ist jetzt eine Kopie, kein Verweis).
- `sonne` setzt die Sonnenhöhe in Grad; das Azimut bleibt.

Ohne diese Werte bleibt der Ausdruck derselbe. `00-szene` (1920×1080) zeigt dieselbe Menge wie `bild.jpg` (2560×1440). Dieser Vergleich war
mit dem Auge, nicht byte-gleich, weil die Auflösung anders ist.

Zum Rendern bei verborgenem Fenster: rAF steht still. Darum wird `render()` aus dem Werkzeug von Hand getrieben. Der `/save`-POST der Seite
wird auf `/speichern` des Bild-Dienstes umgelenkt.
Adresse je Bild: `index.html?still&w=1920&h=1080&frames=40&<Wert>`.

| Bild | Adresse | Was das Auge sieht |
|---|---|---|
| 01-pop-nl | `pop=nl` | Größere Menge (µ 182,5/168,7 cm). Im Weitblick ist sie von bild.jpg kaum zu unterscheiden (≈ 95 % gleich): aus 30 m fehlt der Maßstab, an dem Größe lesbar wäre. |
| 02-pop-pyg | `pop=pyg` | µ 155/145 cm. Ebenfalls ≈ 95 % gleich mit bild.jpg; Zebra und Autos lassen den Unterschied kaum ablesen. |
| 03-mond-g1.62 | `g=1.62` | Gang langsamer, die Menge ist kürzer gewandert, der Rumpf ist gestreckt. Die Form folgt, aber nur schwach. |
| 04-dichte-n3000 | `n=3000` | Die Menge ist dreifach dicht und quillt über die Wartebereiche. Stimmig. |
| 05-duenn-n150 | `n=150` | Die Kreuzung ist fast leer, Einzelne mit langen Schatten. Stimmig. |
| 06-sonne-7grad | `sonne=7` | **BEFUND:** Die Schatten sind kaum länger als bei 31°, das Licht kaum röter (≈ 90 % wie bild.jpg). Erwartet wären Schatten von ≈ 8 × H. Die Bildzeile nennt diese Erwartung, das Auge sieht sie nicht. |
| 07-nah-zoom0.3 | `zoom=0.3` | **BEFUND (rezept §5 bestätigt):** Im Nahblick sind es Kapsel-Puppen ohne Gesicht und Hände, die Köpfe sind Halbkugeln mit Haar-Kappe (≈ 60 % falsch). Die Statur-Streuung ist gut zu lesen. |
| 08-streuung-sd14 | `muM=195&sdM=14&muF=185&sdF=14&zoom=0.55` | Die Köpfe streuen sichtbar, Riesen neben Kleinen. Die Proportionen skalieren mit H; kein Bruch. |
| 09-seed99-gegenseite | `seed=99&yaw=2.4&pitch=0.25` | Andere Menge, Blick von der Gegenseite. **BEFUND:** Hinter einer einzigen Häuserreihe endet die Stadt in leerem Boden; der Weltrand ist sichtbar (≈ 30 % des Bilds). |
| 10-schwere-g0.3 | `g=0.3&zoom=0.55` | Fast stehender Gang, die Menge ist kaum von den Ecken losgekommen, die Schritte sind kurz. Die Form folgt dem Wert, kein Bruch. |

**Form tragen:** n · seed · g (Tempo, Weg, Rumpf) · muM/sdM/muF/sdF (Streuung der Köpfe) · die Kamera (yaw, pitch, zoom).
**Kaum lesbar im Weitblick:** pop allein (Mittelwert-Verschiebung). **Licht:** sonne wirkt kaum (Befund 06).

**Offen:** Der Anteil der Kinder (3,5 %), der Anteil der Alten (12 %), die Körperbau-Streuung (0,07) und der Jahrgang stehen als Zahl in `makePerson`.
Sie sind nicht über die Adresse setzbar, weil die Funktion des Gesetzes unberührt bleibt.
