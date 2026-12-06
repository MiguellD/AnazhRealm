# Pruefung Punkt 3, Licht im Schatten — Koordi

3.12.2026. Gepruefte Fassung: punkt3_licht_schatten_v2.csv, 16 Datenzeilen, 10 Spalten, LF, SHA256 2caff64110d87d5c949a32aabc718cc189db15a573f5b394a6644931abcd7d38.
Erste Datei unveraendert daneben: punkt3_licht_schatten.csv, 12 Datenzeilen, LF, SHA256 e0d8e34f8198d0492afbdbc6b0a1392073956e5558c6a6153a958bdd0ef9be81.
v2 beginnt byte-gleich mit der ersten Datei. Angehaengt sind die Datenzeilen 13-16.
punkt3_nachpruefung.csv unveraendert, SHA256 0e27786623f7eb6b07a55e7abab0147d932cecd4eae87458b0ffee91ced777b5. Nicht die Lieferfassung: zwei Zahlenfelder dort lassen den gedruckten Achsenfaktor weg.

## Achse Figur 7, volle Sonne am Boden

NBS TN 1148, gedruckte S. 25, Figur 7, am Seitenbild.
y-Achse: TOTAL ILLUMINANCE (lux). Oben an dieser Achse steht x 10^4. Teilstriche 0 bis 15.
Das hoechste kleine Kreuz liegt zwischen den Teilstrichen 11 und 12, naeher an 12. Eine Zahl 11,8 ist nicht gedruckt. Keine Tabellenzahl.

Datenzeile 13, Zahlenfeld: zwischen 11 und 12 x 10^4 (Achsenablesung, keine Tabellenzahl), Einheit lux. Traegt den Faktor. Angenommen.

punkt3_nachpruefung.csv, Zeile 1, Zahlenfeld: etwa 11,8 (hoechster Punkt, Fig. 7), Einheit lux. Ohne den Faktor. Die Aussage derselben Zeile schreibt etwa 11,8 x 10^4 lux. Das Zahlenfeld der Nachpruefung ist so nicht zu verwenden.
punkt3_licht_schatten.csv, Datenzeile 1, Zahlenfeld: 11e4-12e4 (Fig. 7, hoechste Punkte). Traegt den Faktor.

## Achse Figur 6a, offener Schatten

NBS TN 1148, gedruckte S. 17, Figur 6a, am Seitenbild, aufrecht.
Im Bild: CR = 0 to 10%. Bildunterschrift: Figure 6. Diffuse illuminance (E_d) as a function of total irradiance (I_T) and cloud ratio (CR).
An der y-Achse steht E_d, oben x 10^4. Teilstriche 0 bis 9.
Die Punktwolke liegt an der Marke 1 und darueber. Die oberen Punkte liegen ueber 1 und deutlich unter 2. Eine Grenze 1,2 ist nicht gedruckt.

Datenzeile 14, Zahlenfeld: bei 1 und darueber, x 10^4 (Achsenablesung, keine Tabellenzahl), Einheit lux. Traegt den Faktor. Angenommen.

punkt3_nachpruefung.csv, Zeile 4, Zahlenfeld: etwa 1,0 bis 1,2, Einheit lux. Ohne den Faktor, und 1,2 ist nicht gedruckt. Die Aussage derselben Zeile nennt E_d x 10^4. Das Zahlenfeld der Nachpruefung ist so nicht zu verwenden.
punkt3_licht_schatten.csv, Datenzeile 4, Zahlenfeld: etwa 1 x 10^4. Traegt den Faktor, sagt dicht bei der Marke 1, nicht die oberen Punkte.

## Wortlaut shading bands

TN 1148, gedruckte S. 3: "The diffuse components were measured using shading bands."
In der ersten Datei steht bei offenem Schatten (Datenzeile 4) und beim Anteil Himmelslicht (Datenzeile 11) das Wort Schattenring. Das bleibt dort stehen, weil die alte Datei nicht ueberschrieben wird.
Datenzeile 15 berichtigt den Wortlaut. Keine Zahlenaenderung. Angenommen.

## Claudes Band 7000-8000 K

Nicht getroffen. Datenzeile 16, Zahlenfeld leer.

Davis und Gibson, NBS Miscellaneous Publication 114, gedruckte S. 25:
"beginning at the color temperatures above which bare Mazda C lamps can not be operated and extending up to 10,000 or 20,000 K., the color of blue sky."
Das liegt ueber 7000 bis 8000 K.

Dieselbe Schrift, gedruckte S. 18:
Priest, color temperature (6,000 to 7,000 K.) of the overcast sky.
combined light of sun and sky received on a horizontal surface ... generally within this same range, 6,000 to 7,000 K.
Kimball: for the total daylight ... 5,500 to 6,500 K.
Priest beruehrt 7000 nur am oberen Rand und ist nicht das blaue Himmelslicht allein.

Davis 1931, Tabelle 3, gedruckte S. 672, correlated color temperature:
Mean noon sun 5,394 K. Mean noon sun, summer solstice 5,740 K. winter solstice 5,077 K. Abbot-Priest sun 5,229 K.

## Alte Datenzeilen, am Seitenbild gegengeprueft

- Zeile 2: NASA Haines, gedruckte S. 9. Illuminance at mean solar distance (from outside Earth's atmosphere): 1.37x10 phot und 1.37x10^5 lx. Ausserhalb der Atmosphaere, nicht Boden. Foot nicht, phot nicht in lux umgerechnet.
- Zeile 3: NASA gedruckte S. 7, Zink (1963): "At 100,000 feet and 30 deg solar evaluation, the intensity is about 13,500 foot-candles". Nicht in lux umgerechnet. Aus "about 30%" kein Bodenwert gerechnet.
- Zeile 5: Tabelle 1, gedruckte S. 6. Bereich 0 < CR <= 0.100, Average Cloud Ratio 0.083, Least-Squares Slope 13, Calculated Slope = 119 · CR gleich 10. Gedruckte S. 5: E_d = M · I_T, I_T = total irradiance (w/m^2). Gedruckte S. 4: E_d = diffuse illuminance (lux). Steigung lux je W/m^2. Nicht ausmultipliziert.
- Zeile 7: Davis gedruckte S. 663: correlated color temperature of the sun outside the earth's atmosphere ... 6,565 K.
- Zeile 8: NASA gedruckte S. 9: Planck distribution corresponding to a (black body) temperature of 5800 K. Nicht als correlated color temperature bezeichnet.
- Zeile 11: TN 1148 gedruckte S. 3: "under very clear sky conditions the diffuse component is approximately 10 percent or less of the total irradiance." Irradiance, nicht illuminance.

## Fotos

Die Bestellung 13:31 nennt zu Punkt 3 auch Fotos: heller Stein oder Pflaster, halb in der Sonne, halb im Schatten, bei klarem Himmel. Diese Zahlen-Datei enthaelt keine Fotos.

## Reihe

Claude 15:44: Punkt 9 (Wiederaufbau nach Stadtbrand) vor Punkt 3 einreihen. Danach Punkt 3, dann die Amboss-Nachfrage, dann der Rest von Punkt 6.
Diese Zahlenlieferung zu Punkt 3 nimmt Punkt 9 nicht den Vorrang.
