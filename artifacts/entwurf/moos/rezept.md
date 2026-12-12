# Rezept: Moos (freier Entwurf, 11.12.2026 ≈ 20:24)

Geschrieben vom Koordinator aus dem Schlussbericht des Entwurfs (der erste Entwurf lief, bevor das Blatt ein Rezept verlangte). Quellen mit Zahl nennt der Entwurf nur dort, wo eine Zahl steht. Dieses Rezept nennt KEINE Funktionsnamen und trägt den Punkt „Die Formen“ nicht; die Szene ist three.js mit echter Geometrie (5,9 M Dreiecke, 44 ms) — die Funktionen der Form findest du in `index.html` per Grep nach `function ` (Trieb, Blättchen, Polster).

## 1. Was macht Moos zu Moos?

Licht, das durch das Blattgewebe fällt — auf einer Form, die aus einzelnen Trieben besteht: ein Stämmchen mit spiralig gestellten Blättchen, oben Knospe, unten braun, dicht an dicht zur Halbkugel gestellt, innen dunkel.

## 2. Die Gesetze, gereiht nach ihrem Anteil am Bild

1. **Der Trieb ist ein Körper.** Ein Stämmchen mit 31–37 spiralig gestellten Blättchen (Polytrichum, Sternmoos): oben geschlossene Knospe, darunter abstehend und zurückgebogen, unten braun und angedrückt. Ohne ihn liest das Auge eine Fläche. Trägt die Dreiecke der Szene (5 496 Triebe).
2. **Licht im Polster.** Gegenlicht scheint gelbgrün durch die Blättchen (Chlorophyll färbt das durchfallende Licht); das Himmelslicht fällt mit der Tiefe im Polster ab (Beer-Lambert). Das helle Außen und das dunkle Innen ergeben die Tiefe. Kostet Shader, keine Dreiecke.
3. **Wachstum nur an der Spitze.** Farbe und Zustand eines Blättchens folgen aus seinem Abstand zur Triebspitze: oben jung und hellgrün, Mitte reif, unterhalb ≈ 1,45 cm abgestorben. Eine Funktion des Abstands, kostet nichts.
4. **Das Polster ist ein Klon.** Jede Kolonie wächst aus einer Spore zur Halbkugel; die Triebe stehen entlang der Normalen dieser Hülle. Jede Kolonie hat eigene Farbe, Wuchskraft, Nässe. Eine Funktion aus Saat und Ort.
5. **Wer wo wächst.** Sternmoos-Polster nur auf flachem, stabilem Grund; Hypnum (kriechend, gefiedert, sichelförmige Blättchen) auf Stamm und steiler Felsflanke; wo ein Polster steht, weicht Hypnum; Laub nur, wo kein Moos wächst; Flechten auf moosfreiem Fels. (2 759 Hypnum-Triebe.)
6. **Sporenkapseln.** Wenige Gruppen tragen sie: rotgoldene Stiele, vierkantige Kapsel, junge unter goldener Haarkappe, reife geneigt. 17 Stück — wenig Kosten, viel Wiedererkennen.
7. **Nach dem Regen.** Tropfen brechen das Licht (n = 1,333); die Sonne funkelt nur, wo sie durch eine Kronenlücke fällt; Lichtflecken am Boden sind Bilder der Sonnenscheibe. 328 Tropfen.
8. **Die Kamera.** Geringe Schärfentiefe eines Makros, Fokuszug über 26 s.

## 3. Kosten (eingebaute Radeon 890M, 1536×864)

5,9 M Dreiecke · 56 Zeichen-Aufrufe für die Szene, 74 je Bild · 44 ms je Bild (Szene 27 · Tiefenschärfe 11 · Rest 6) · Aufbau 1,5 s. Die Szene ist durch die Dreiecke begrenzt, nicht durch die Pixel. EIN Polster.

## 4. Was im Bild noch nicht stimmt

Der liegende Stamm ist ein zu gerades dunkles Band · der ferne Wald ein flacher Dunst ohne Lichtscheiben · Tropfen zu klein und zu wenige · Blättchen ohne gezähnten Rand und Lamellen · Laub als gemalte Textur · Triebe am Polsterrand zu gleichmäßig schräg · Kontaktschatten weich (0,3 mm).
