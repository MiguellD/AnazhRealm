# Felswand — Funde des Ergänzers (16.12.)

Vorher: kein Welt-Block, kein `feld`, 19 von 31 Ursachen `wert: null` (durch `voll()` geheilt), `lehren` wirft nicht mehr.
Nachher: Welt-Block (`_ergaenzer/welt-block.js`, gelegt mit `lege.cjs`), 23 Größen, Matrix 8 trägt · 1 gilt nicht (Kultur) · Nähe trägt im build.

## DIE LISTE

Was die Welt nicht gibt oder doppelt hält — Größe · Einheit · Buch + Funktion · Quelle · Zwilling.

| Größe | Einheit | Buch + Funktion | Quelle | Zwilling (Datei:Zeile) |
|---|---|---|---|---|
| wandHoehe — Höhe der zusammenhängenden Steilstufe | m | FEHLT: gelaende-core.js `wildnisY` kennt nur `mess.hang` je Punkt; gesucht eine reine Funktion der Stufe (Länge des Hangs über tan 30° entlang des Gefälles) | Selby 1993 (lognormal je Gestein); Ersatz heute: Heimat × exp(0,5·N(Saat)) in `WELT.bindung` | — |
| Liste der Wand-Orte (Lage, Streichen der Wand, Gestein) | Ort, ° | FEHLT als Buch-Eintrag: `_gelaendeFormRufen` (mp stamm/gelaende-boden.js:1355) filtert nur `/planetVulkane/` und legt ein POLARES Gitter um einen Schlot (d.R); eine Wand braucht ein Band LÄNGS ihres Streichens (x längs, z quer, Fuß d.yFuss) | `VORKOMMEN.buch` (gelaende-core `wildnisY` × `felsGeologie`) | — |
| Kanäle des Felds 1–3 | 0/1 | `_gelaendeFormRufen` liest out[1..3] als Tephra/Lava/Bewuchs (Vulkan); die Wand legt dort Fels nackt / Schutt / Boden | `WELT.KERN.feld` | — |
| build + zeichne der gelaendeform | — | `ENTWURF_RUFT.gelaendeform = ["bindung","derive","feld"]` (mp samen-core.js:1099) ruft den Körper nicht — Bänke, Scharniere, Schutt-Blöcke (Welt-Stufe ≤ 1,4 Mio Dreiecke, `WELT.KERN.build(p, naehe, true)`) bleiben ungesehen | Budget-Lehre des Welt-Blocks | — |
| Tafel GESTEIN + PARAMETER | — | gelaende-core.js `FELSWAND` (mp :17283) | die Seite felswand/index.html (Kern-Block) | **ZWILLING**: Kopie statt Leser der Seite — mp gelaende-core.js:17283 |
| Ausbiss-Relief der Wand (Rippe/Kehle) | m | gelaende-core.js `felsWandZO` (mp :8317): WAND rippe 1,35 / kehle 0,66 fest | Kern: Vorstand ∝ 1/UCS (vorHart, zurueckWeich, Sunamura 1992) | **ZWILLING** des Ausbiss-Gesetzes: mp gelaende-core.js:8317 |
| Gestein Kalk am Ort | Zeile 2 | gelaende-core.js `ortGestein` (mp :7586): an 1 293 Land-Orten (3 Saaten, 6°) 0× Kalk, 820× Tafel — Kalk fällt nur bei Kruste ≤ kratonMa ohne Orogen/Vulkan | Heimat der Seite ist Kalk (GESTEIN_HEIMAT 2) | — |
| Licht der Dämmerung | — | die Bühne der Seite (Z. nach WELT-ENDE, Lichtstärke 5,2 ab sonneV.y > 0,01) | die Welt bringt ihr Licht (stamm/bild-himmel.js) | Licht der Seite, nicht Gesetz — 12-abend schwarz und 10-winter rosa sind Bühne |

## Der zweite Gang (16.12. 03:00–04:00) — geschnitten im Welt-Block, Kern byte-gleich

- Umriss: `bauWelt` verkleinert mit pxS die Reichweite der Körper nur dort, wo eine Zelle den Umriss nicht bilden kann (Höhenwinkel unter Knick und Kamm, `kronW`); die Fläche bleibt auf dem 9-px-Raster. 17,5 px → 0 px.
- Budget: die Fläche ausserhalb des Schirms (Rahmen + 15 %: Spalten mit Fuß, Mitte und Kamm daneben, Zeilen mit Boden daneben) tastet 16× gröber (`qF` in build, getragen). Basalt n400 1,56 → ≤ 1,40 Mio.
- Stufe ohne Deckel: `STUFEN` bis 72, `stufeVonW` ohne Kappe; Kanten-Lehre zählt verdeckte Blöcke nicht. Kante falsch 10 → 0.
- Bankdicke: die Lehre misst 2 000 Bänke über `bankDicke` und schätzt σ an gekappten Bänken aus q50 − q16 (Cohen 1959). Falsch 8 → 0; das Gesetz blieb.
- Nischen und Pfeiler (die fehlende Ursache der Rampe, 02/03/06): `gelaende` trägt `nische(x)` unter den Rinnen und entlang der Hauptklüfte, Tiefe ∝ Wandhöhe·(0,15 + 0,6·Abtrag)·(0,5 + n) bis 1,4 Breiten (Laity & Malin 1985), Kerbe im Kamm. Die Grundriss-Lehre gilt ab Abtrag 0,3 (Schumm & Chorley 1966: Nischen sind ein Erzeugnis der Rückverlegung).

## Der dritte Gang (16.12. 04:00–04:25) — getragen, Kern byte-gleich, 27 Zeilen

- Pfeiler im Abstand der Hauptklüfte (`gelaende` `pfeiler`): Kluft-Hierarchie, der Abstand einer Schar folgt der Dicke der durchschlagenen Einheit (Gross 1993; Bonnet u. a. 2001); die Einheit über der Bank ist das Paket des Bank-Gitters (6,1 Bänke, `paket()`), sH = 6,1·Bank/Kluftindex: Granit 14 m, Tafel-Sandstein 81 m. Nischen tragen nur noch die Rinnen.
- Rk nach Pixeln je Dreieck: pxB·t/(6·√Kluftindex) (Stirn t × t/k deckt ≥ 36 px = Dreiecke der Stufe 0; Karis 2021). Gneis Nähe 120: 2,07 Mio Säulen-Dreiecke → Lehre 0,067 → 0,43.
- Gras nach Pixeln je Halm: (0,3·pxB/(38,6·Abstand))².
- Blick-Kegel auch unter 3 m, geweitet um atan(2·tMax/Abstand): 3,8 Mio Dreiecke an Steinen ausserhalb des Bilds → 0.
- `blick`: Ziel auf der Wand, z = Küste + Höhe/tan(Neigung); an der 37°-Stufe ging der Blick 63° in den Himmel (7 % Fels im Bild → 110 %).
- Anwitterung gilt nicht im Granit (massig, Schalen = Entlastungsklüfte; Twidale 1982).
- nerv5: 548 von 551 wahr, falsch 3; Welt-Stufe ≤ 1,40 Mio; Umriss 0 px; Sprung 0 von 280.

## Der vierte Gang (16.12. 04:15–04:45) — getragen, Kern byte-gleich, 28 Zeilen

- Platten zurück: Rk der Platte wieder 1,5 px Bank (Kern); nur die Säule (Gitter 1, 36 Dreiecke) nach Pixeln je Dreieck. Granit Nähe 330: Körper 1 650 → 16 677.
- `pfeiler` als Prisma: ebene Front je Pfeiler in eigener Tiefe, Spalt 2·witter an der Kluft, Fase d.rund·sH (Twidale 1982).
- Neue Lehre „Fugen im Bild“ (`kantenAnteil`): Wandzellen 5 × 5 m auf nacktem Fels mit Platte ≥ 2 px / Zellen, in denen die Bank ≥ 1,5 px misst; Soll ≥ 0,04 (06 in Gang 2: 0,045). Granit: Gang 2 0,50 · Gang 3 0,003 (rot) · jetzt 0,50.
- `gelaende` q ohne Pfeiler-Stufen: die Kluftflächen der Prismen trieben q bis ≈ 7, das Vorland stieg je Kluft-Spalte als Hügel (03, 21 m vor dem Auge) und Decke/Schutt reichten zu weit (06, der orange Keil). Danach: Auge 1,8 m über Grund, Sichtlinie frei in 03 und 06.
- nerv7: 572 von 573 wahr, falsch 1; Welt-Stufe ≤ 1,40 Mio; Umriss 0 px; Sprung 0 von 280. Bilder 03, 06 (04:33), 07 (04:25) frisch; Tafel `_ergaenzer/reihe-nachher.jpg`.

## Offen (nerv7, 16.12. 04:40: falsch 1)

- „Fugen im Bild“ an w-sweepbeta −10/−54 (Säulenbasalt, Nähe 400): 0,011, Soll ≥ 0,04. Die Säulen fallen ab pxB·t/(6·√k) aus dem Bild — der Tausch für die Pixel-Lehre (Basalt Nähe 120: 2,07 Mio Säulen-Dreiecke). Adresse: Kern `sechseck` (Stufe 0 mit 36 Dreiecken; eine Säule ohne gewölbten Kopf braucht 20) und getragenes `build` Rk.
- Netz je Stufe isotrop (die dünne Achse wird mitgeteilt). Adresse: Kern `klotz`, Stufen-Wahl in `build`.
- 10-winter rot und Budget der Bühne: nicht meins (Koordinator).
