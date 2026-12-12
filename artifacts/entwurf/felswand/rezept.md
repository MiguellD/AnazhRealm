# Rezept: gefaltete Felswand (Chevron-Falten, Millook Haven)

**1.** Eine gefaltete Küstenwand entsteht so: Ein Wechselpaket aus hartem Sandstein und weichem Tonstein wurde unter seitlichem Druck zu Knickfalten gestaucht, und die Brandung legt es heute so frei, dass der Härteunterschied jede Bank als Rippe nachzeichnet.

**2. Die Gesetze, nach ihrem Anteil am Bild** (alle als Abstandsfeld im Shader, also 0 Dreiecke je Gesetz; die ms habe ich nicht je Gesetz getrennt gemessen, nur gesamt, siehe 3.)
1. **Chevron-Faltung** (`chev`, `cliffZ`): `asin(c·sin)` bildet einen Knick mit geraden Schenkeln. Die Schenkel stehen 35° zur Achsenebene (Öffnungswinkel 70°), Periode 13 m, Achsenebene 6° (liegend), Scharnierschärfe c = 0,997, Achse taucht mit 0,22 ab. Quellen: Ramsay 1974, GSA Bull. 85:1741–1754 (Knickfalten in Wechselfolgen, die Schenkel sperren bei etwa 60° Öffnung); Geol. Soc. „Millook Haven“: liegende Chevrons.
2. **Differentielle Erosion**: Der Tonstein wittert bis 0,22 m zurück, der Sandstein bleibt mit abgebrochenen Kanten stehen. Sandreiche Pakete stehen als Rippen bis ±0,45 m heraus. Der Sandstein bricht in Terrassen, der Tonstein blättert entlang der Schichtung. Die Werte sind geschätzt, eine Zahlenquelle fehlt.
3. **Turbidit-Rhythmus** (Bouma 1962): Zellen von 0,42 m, Sandanteil 0,5 ± 0,45, 14 % amalgamierte Bänke, nach oben feiner gradiert. Crackington-Formation, Oberkarbon, etwa 320 Ma, variszisch gefaltet um 300 Ma.
4. **Klüfte senkrecht zur Bank**: Abstand 1,25 × Bankdicke (Narr & Suppe 1991, J. Struct. Geol. 13:1037). Jeder Block ist eigens versetzt und gekippt; 20 % sind ausgebrochen und zeigen helle, frische Narben.
5. **Verwerfungen und Pfeiler**: Schollen von 17 m, je Scholle bis ±1,4 m versetzt, 0,35 m tiefe Störungsletten. Rinnen von 1,2–3,5 m Tiefe folgen den Störungen, die Facetten haben je eine eigene Streichrichtung und damit eigenes Licht.
6. **Licht**: Die Sonne steht 12° hoch, ihre Scheibe misst 0,53° und gibt so den Halbschatten. Atmosphäre mit Einfachstreuung nach Nishita 1993: Rayleigh β = (5,8; 13,5; 33,1)·10⁻⁶ m⁻¹ mit Skalenhöhe 8 km, Mie 21·10⁻⁶ m⁻¹ mit 1,2 km, für Küstendunst ×1,8. Oberfläche nach Oren-Nayar 1994 (σ 0,45). Pfadverfolgung mit Sonnenschatten und einer diffusen Reflexion, 64 Proben.
7. **Brandungsgeröll**: Blöcke r 0,2–0,95 m, Gerölle 0,07–0,27 m, ein dichtes Kiesfeld im Raster von 0,21 m. Die Größe folgt Zufall², also gibt es viele kleine. Abgeplattet, mit einzelnen Quarzadern. Klassen nach Wentworth 1922 (Block > 256 mm).
8. **Leben in Zonen nach Gischt** (Lewis 1964, *The Ecology of Rocky Shores*): Abrieb bis 3,2 m, schwarze Verrucaria 1,8–5,6 m, orange Xanthoria/Caloplaca 3,6–15 m, darüber graue Krusten. Dazu Sickerstreifen, Hangschutt, Gras und Stechginster an der Kante.
9. **Wolken**: eine Altocumulus-Schicht in 1 900 m Höhe, von der Sonne durchleuchtet.

**3. Kosten** (gemessen mit EXT_disjoint_timer_query; Gerät AMD Radeon 890M iGPU, ANGLE/D3D11, geteilt mit einer laufenden Welt)
- Dreiecke: 1 Vollbild-Dreieck je Durchgang. Zeichen-Aufrufe: 1 × Himmel einmalig, je Probe etwa 70–80 Kacheln + 1 Anzeige, insgesamt rund 5 000. Danach 0: Die Seite steht still, sobald 64 Proben erreicht sind.
- GPU-Zeit: 2,0–2,9 s je Probe bei 1920×1080, rund 190 s bis zum fertigen Bild. Die Shader-Übersetzung dauert 17–21 s (vorher 87 s, bis map nur noch an einer Stelle eingesetzt wird).
- Das ist **kein Echtzeit-Bild**, sondern ein Standbild, das sich aufsummiert.
- Ein Lauf mit 165-ms-Kacheln verlor den GPU-Kontext. Seitdem regelt sich jede Kachel selbst auf 35 ms oder weniger.

**4. Was im Bild noch nicht stimmt**
- Die Wand ist 48 m hoch, die echte bei Millook etwa 80 m (Craven & Lloyd 2023).
- Rechts im Schatten liest sich das Kluftnetz noch zu sehr als Mauerwerk.
- Die Tonstein-Kehlen sind zu sauber: kein loser Schiefergrus, keine Schuttkegel am Fuß.
- Das Falten-Gesetz ist nur EINE Funktion: Es fehlen parasitäre Kleinfalten, Verdickung im Scharnier und Sattelriffe als echter Hohlraum.
- Die Gerölle sind zu hell und zu trocken: kein Nassglanz, keine Algen, kein Meer im Bild.
- Die Flechtenzonen sind kaum zu sehen. Die Tiefe des Kliffs liest sich nur über die Perspektive, kaum über den Dunst.
- Gemessen habe ich gegen keine Fotoreferenz, nur gegen die Zahlen oben.

**5. Die Formen**
- **Arten:** Chevron- oder Knickfalten (Millook, Hartland); konzentrische Biegefalten (Lulworth Crumple); ähnliche Fließfalten in duktilem Gestein; Knickbänder; Kofferfalten. Dazu die Orientierung: aufrecht, geneigt, liegend.
- **Auf anderen Planeten:** gefaltete Schichtpakete in Valles Marineris auf dem Mars (Metz et al. 2010, JGR). Dort gilt `spray=0`, `veg=0`, und es gibt keine Brandung.
- **Was in jeder Form gleich bleibt:** Wechsel von Hart und Weich, Stauchung parallel zur Schicht, Klüfte senkrecht zur Bank, und die Erosion macht den Härtekontrast sichtbar.
- **Was noch keine Form ist, sondern Konstante:** die Atmosphäre (β Rayleigh/Mie) und die Wandgeologie unter der Zeit (Rückwitterungsrate). Ein Marshimmel ist deshalb heute ein Umbau und kein Wert.

Jeder Parameter ist URL-Wert = Bereich (Quelle) → was er im Bild ändert · **Wert in dieser Szene**:
- `limb`: Schenkel zur Achsenebene, Öffnung = 2 × limb, von 0° isoklinal über 30° eng und 70° offen bis 120° flach (Fleuty 1964). Ändert die Spitze der Zickzacks · **35°**
- `axial`: Achsenebene, 0–10° liegend bis 80–90° aufrecht (Fleuty 1964). Ändert, ob die Spitzen seitlich oder nach oben zeigen · **6°**
- `sharp`: 0,5 sinusartig, konzentrisch, bis 0,999 Knick, also Biege- gegen Knickfalte · **0,997**
- `hinge`: Periode, von cm (Runzelschieferung) bis km. Ändert die Zahl der Zickzacks je Wand · **13 m**
- `cell` · `sand` · `amalg`: dünnbankige Crackington-Fm. bis Sandsteinbänke der Bude-Fm. im Meterbereich. Ändern den Streifenrhythmus und die Rippenbreite · **0,42 m · 0,5 · 0,14**
- `joint`: Kluftabstand ÷ Bankdicke, 1,0–1,3 (Narr & Suppe 1991). Ändert die Blockgröße · **1**
- `shale` · `step` · `rough`: Tiefe der Kehlen, der Abbruchstufen und der Rauheit · **0,22 · 0,55 · 0,05 m**
- `height`: 10–150 m, Millook etwa 80 m · **48 m**
- `spray`: Höhenfaktor der Flechtenzonen, bei geschützter bis exponierter Küste etwa ×0,5 bis ×5 (Lewis 1964) · **1**
- `veg` · `seep` · `abr`: Bewuchs, Sickerstreifen, Abriebhöhe · **1 · 1 · 3,2 m**
- `sunel` · `sunaz`: Tages- und Jahreszeit; eine NW-Wand bekommt im Sommer Abendsonne · **12° · 68°**
- `haze`: Dunst, von klar 1 bis Seenebel 10 · **1,8**

Gegenprobe: `?axial=90&limb=50&sharp=0.6&hinge=18&cell=0.25` ergibt aufrechte, runde Biegefalten mit demselben Bau und nur anderen Werten.
