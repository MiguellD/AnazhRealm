# Bilanz der Luecken nach Runde 1012k

Dieser Ordner enthaelt nur Text und Tabellen, keine Bilder. Gezaehlt sind die 43 Reihen und 306 Bilder der Lieferung 1012k aus den INDEX-Dateien der acht Bildordner; die Zahlen stehen in tafel_bilanz-1012k.csv (eine Zeile je Reihe) und tafel_luecken-1012k.csv (eine Zeile je Luecke aus dem Auftrag). Die Bestandszahlen vor der Runde stehen in bilanz-zeitreihen-1012j (226 Reihen, 3651 Bilder); zusammen ergibt das 269 Reihen und 3957 Bilder, ohne Doppelgaenger zu pruefen.

## Kurzfassung

Nach meinem Befund (Status je Reihe im INDEX): 29 Reihen passend (227 Bilder), 12 bedingt (72 Bilder), 2 schwach (7 Bilder). Neu ist in dieser Runde: eine Messung des Standpunkts fuer jedes Bild (Spalte mass im INDEX, eigene Messung mit ORB und OpenCV), die PhenoCam-Quelle (CC BY 4.0, 60 Bilder) und die Wiederholungsfotos mit mehr als zwei Zeitpunkten.

Familien (Bilder je Quelle): Commons-Video 117, PhenoCam-Netzwerk 60, Commons-Video (Bauherr) 24, Commons-Video (Bresson) 24, Wiederholungsfoto (NPS ueber Commons) 23, Commons-Video (ESO) 16, Wiederholungsfoto (Commons, Hochlader VSchagow) 12, Commons-Video (Behoerde) 8, Commons-Video (NPS) 8, Commons-Video (Baukamera) 7, Commons-Video (Film 1895) 7.

## Die Luecken aus dem Auftrag und ihr Stand

| Luecke | Stand | Beleg |
|---|---|---|
| Dorf ueber Monate, feste Kamera | offen | Keine Reihe gefunden; alle Dorf-Reihen sind Zeitraffer von Sekunden bis Minuten (dorf-und-land-wetter-tiere-fester-blick-1012k). |
| Dorf: Wetter | teilweise | Seloncourt (Ortsrand, 3 Reihen, 24 Bilder), kein Haus im Bild. |
| Dorf: Tiere | teilweise | Vojnikov, Kuehe (8 Bilder, Ausschnitt wechselt leicht); Tay Valley (Tiere nur als Punkte). |
| Dorf: Fahrzeuge | teilweise | Rathen, Elbfaehre (8 Bilder, feste Kamera); keine Dorfstrasse. |
| Dorf: Pflanzenwachstum | offen | Nichts gefunden (PhenoCam: kein Dorf; iNaturalist: nur Einzelbeobachtungen). |
| Nacht ausserhalb der Stadt: Gebirge | gefuellt | La Silla (zwei Reihen, 16 Bilder). |
| Nacht: Landschaft | gefuellt | Joshua Tree, Calgary, Saguenay (vier Reihen). |
| Nacht: Dorf | teilweise | Loneriacco (8 Bilder, Feuerwerk) und Dorfrand Seloncourt; je eine Nacht. |
| Nacht: Kueste | schwach | Halibut Point, 3 fast gleiche Bilder (schwach). |
| Rauch in der Stadt | teilweise | 3 Reihen, 20 Bilder; keine lange Beobachtung ueber Stunden. |
| Fahrzeuge mit fester Kamera: Bahn | schwach | Nur La Ciotat 1895 (7 Bilder); keine moderne Bahnreihe. |
| Fahrzeuge: Schiff | gefuellt | Rathen, Sydney, Helsinki (3 Reihen, 24 Bilder). |
| Fahrzeuge: Strasse | offen | Keine freie Reihe mit fester Kamera (Koeln Eifeltor verworfen: Fahrzeuge zu klein). |
| Bau statt Abbruch | gefuellt | 8 Reihen, 53 Bilder; Atlanta 4 Videos ueber 2,5 Jahre aus gleicher Position; Zuerich Abbruch und Neubau. |
| Pflanzenwachstum Gebirge | gefuellt | 3 PhenoCam-Reihen, 36 Bilder, 12 Monate 2025. |
| Pflanzenwachstum Kueste | gefuellt | 2 PhenoCam-Reihen, 24 Bilder. |
| Wiederholungsfotos mit mehr als zwei Zeitpunkten, gemessener Standpunkt | teilweise | 6 Glacier-NP-Reihen (23 Bilder; 3 mit Messung an mindestens zwei Bildern) und Pirna (acht Zeitpunkte, nicht messbar). |

## Grenzen

- Die Dorf-Luecke bleibt weitgehend offen: weder Commons noch PhenoCam, Zenodo, EnviDat, PANGAEA, opendata.swiss, data.public.lu, iNaturalist oder die per Websuche gefundenen Behoerden- und Fachseiten haben eine freie Bildserie eines Dorfes ueber Monate mit fester Kamera geliefert. Der naechste Schritt waere eine Anfrage bei einer Gemeinde oder einem Webcam-Betreiber um eine CC-BY-Freigabe; das ist keine Aufgabe fuer diese Runde.
- Der Standpunkt ist nur dort gemessen, wo die Bilder genug gemeinsame Merkmale haben (mindestens 25); sonst steht „nicht belastbar“.
- Alle Reihen aus Videos sind Zeitraffer von Sekunden bis Minuten, nicht Wochen und Monate; Baufortschritt ueber Jahre gibt es nur in den Atlanta-Videos, die der Bauherr zusammengeschnitten hat.

## Programm-Messpunkte (REIHE.csv auf origin/welt)

Auf origin/welt (Stand 4226e62160, abgerufen 2026-12-10) hat REIHE.csv 275 Zeilen und neun Punkte mit dem Stand „offen“: 30, 34, 35, 36, 37, 38, 39, 40 und 41. Alle neun sind Programm-Messwerte (Spalte was: eine Zahl mit Einheit, die das Soll des Gegenstands traegt), zum Beispiel Punkt 41 „Korn der Erde unter voller Decke“. Seit der Runde 1012j ist kein Punkt neu hinzugekommen. Kein Punkt verlangt Bildmaterial; ich habe keinen Messwert geliefert (die Punkte werden vom Programm gemessen, nicht von Bildern).
