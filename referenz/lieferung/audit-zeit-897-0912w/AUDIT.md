# Audit der 897 Anker-Fotos der Zeit-Sammlungen (09.12.2026, Zürich)

Gemessen: Pixelgrösse der Originale auf Commons (API imageinfo), Zuordnung zu Orten über Jahr (a-zeitreihe-ort) oder gerundete Koordinate (Jahreszeit, Tageszeit). Die Anker liegen als Zeilen mit Commons-Link vor, nicht als Dateien.

## Auflösung
- a-zeitreihe-ort: 122 Bilder, mediane lange Seite 2692 px, unter 1280 px: 29 (24 %), 1280 bis 1999 px: 21 (17 %), kein jpg oder png: 6
- a-jahreszeit: 168 Bilder, mediane lange Seite 4032 px, unter 1280 px: 8 (5 %), 1280 bis 1999 px: 13 (8 %), kein jpg oder png: 0
- a-tageszeit-licht: 187 Bilder, mediane lange Seite 4032 px, unter 1280 px: 7 (4 %), 1280 bis 1999 px: 11 (6 %), kein jpg oder png: 0
- a-wetterlage: 219 Bilder, mediane lange Seite 3072 px, unter 1280 px: 33 (15 %), 1280 bis 1999 px: 28 (13 %), kein jpg oder png: 0
- bew: 201 Bilder, mediane lange Seite 9568 px, unter 1280 px: 0 (0 %), 1280 bis 1999 px: 0 (0 %), kein jpg oder png: 0

## Echte Folgen
- a-zeitreihe-ort: 19 Orte; 14 Orte mit mindestens 6 verschiedenen Jahren (108 Bilder, Spannweite median 55.0 Jahre); 5 Orte darunter (14 Bilder): Trafalgar Square (2 Jahre), Alexanderplatz (2 Jahre), Statue of Liberty (4 Jahre), Empire State Building (2 Jahre), Neuschwanstein Castle (4 Jahre)
- a-jahreszeit: 168 Bilder an 163 Orten (Koordinate auf 0,01 Grad gerundet); Orte mit mindestens 2 Bildern: 5 (10 Bilder); Orte mit mindestens 6 Bildern: 0; Bilder ohne Folge: 158
- a-tageszeit-licht: 187 Bilder an 180 Orten (Koordinate auf 0,01 Grad gerundet); Orte mit mindestens 2 Bildern: 7 (14 Bilder); Orte mit mindestens 6 Bildern: 0; Bilder ohne Folge: 173
- a-wetterlage: 219 Bilder, davon 121 mit Datum, 98 ohne Datum; keine Ortsangabe, also keine Folge
- bew (Muybridge): 201 Platten, kleinste lange Seite 7732 px; jede Platte ist selbst eine Phasenreihe, Takt steht in takt.txt

## Schwächste Bereiche (nach Zahlen)
1. a-jahreszeit und a-tageszeit-licht: 0 Orte mit 6 oder mehr Bildern; 158 von 168 und 173 von 187 Bildern stehen allein. Das sind Einzelbilder mit Datum, keine Folgen.
2. a-wetterlage: 219 Einzelbilder ohne Ort; 98 ohne Datum; höchste Quote kleiner Bilder der vier Foto-Tabellen nach Zeitreihe-Ort.
3. a-zeitreihe-ort: die einzige Tabelle mit echten Folgen (14 von 19 Orten mit 6 oder mehr Jahren), aber 41 % der Bilder unter 2000 px und 6 Dateien in nicht-jpg Formaten.
4. Stärkster Bereich: bew (Muybridge), alle über 7700 px.

Die Zeile-für-Zeile-Tabelle steht in audit-897.csv.
