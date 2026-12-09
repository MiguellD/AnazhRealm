# V-mensch.menge.bild-S2 - Strassenmenge (Punkt 1187, Stand 09.12.2026, Zeit Zuerich)

REIHE-Text: "Quelle mit Zahl fuer: >= 100 Menschen, >= 40 gehend; Zwillingssuche 0".

Regel von Koordi (neu): Nur gedruckte Zahlen zaehlen. Keine eigenen Rechnungen (keine Verhaeltnisse, Differenzen, Summen), auch nicht mit Vermerk "errechnet". Eine Zaehlung am Foto ist erlaubt als "am Foto gezaehlt, Naeherung" mit Methode. Keine Anteile daraus.
Freigabe von Koordi (09.12.2026): Die Bildsumme einer Rasterzaehlung am Foto darf als "am Foto gezaehlt, Naeherung" in mass (INDEX.csv) stehen, getrennt je Bild fuer gehend und stehend-wartend (siehe Abschnitt "Zaehlung am Foto").

## Ergebnis (12 Bilder: 0 passend, 12 eingeschraenkt, 0 nicht passend)
Alle 12 Bilder sind echte Fotos belebter Strassen, Kreuzungen oder Plaetze (Shibuya Tokio, Antwerpen Meir, New York Fifth Avenue 1908, Oxford Ohio 1912, York Shambles, London Piccadilly Circus 2004). Jedes Bild habe ich selbst angesehen. Lizenzen: PD, CC0, CC BY, CC BY-SA (je Bild im Commons-Wikitext geprueft, belege/*.wikitext.txt). Keine doppelten Dateien (SHA256 alle verschieden).

## Gedruckte Zahl
- Nur Bild 12 (London Piccadilly Circus, Formel-1-Parade 2004) hat eine gedruckte Zahl in der Commons-Beschreibung: "where some of the 500,000 people were crowded for the Formula One parade." Das ist die Zahl der Veranstaltung, nicht die Zahl der im Bild sichtbaren Menschen. Im Bild stehen die Menschen ueberwiegend dicht gedraengt. Deshalb eingeschraenkt.
- Bilder 01-11: keine gedruckte Zahl zur Menge in der Commons-Beschreibung.

## Zaehlung am Foto (am Foto gezaehlt, Naeherung)
- Methode: Raster ueber das Bild (6x4 Zellen, bei 03: 8x6 Zellen), jede Zelle in 3x3 Unterzellen. Zuordnung einer Person nach Koerpermitte bzw. Fuessen. Je Unterzelle zwei Werte: gehend / stehend-wartend.
- Durchgefuehrt fuer 01, 02, 03, 04, 05, 06, 07. Die Zelllisten liegen in belege/zaehlung_*.txt.
- Freigabe Koordi (09.12.2026): Die Bildsumme der Rasterzaehlung darf als "am Foto gezaehlt, Naeherung" in mass (INDEX.csv) stehen, getrennt je Bild fuer gehend und stehend-wartend, mit Verweis auf die Zellliste in belege/. Nicht in die Spalte "Wert wie gedruckt" der Tafel, keine Anteile oder Quoten daraus, die Summanden (Zellwerte) bleiben als Beleg stehen.
- Bildsummen der Rasterzaehlung (am Foto gezaehlt, Naeherung), getrennt je Bild fuer gehend und stehend-wartend:
  - 01: 393 gehend, 4 stehend-wartend (Zellliste belege/zaehlung_01_s000_raster.txt, Rechenweg belege/summe_01.txt)
  - 02: 635 gehend, 1 stehend-wartend (Zellliste belege/zaehlung_02_s005_raster.txt, Rechenweg belege/summe_02.txt)
  - 03: 510 gehend, 0 stehend-wartend (Zellliste belege/zaehlung_03_s012_raster_v2.txt, Rechenweg belege/summe_03.txt)
  - 04: 384 gehend, 0 stehend-wartend (Zellliste belege/zaehlung_04_s047_raster.txt, Rechenweg belege/summe_04.txt)
  - 05: 231 gehend, 0 stehend-wartend (Zellliste belege/zaehlung_05_s052_raster.txt, Rechenweg belege/summe_05.txt)
  - 06: 330 gehend, 1 stehend-wartend (Zellliste belege/zaehlung_06_s058_raster.txt, Rechenweg belege/summe_06.txt)
  - 07: 187 gehend, 0 stehend-wartend (Zellliste belege/zaehlung_07_c07_raster.txt, Rechenweg belege/summe_07.txt)
  Keine Gesamtsumme gehend+stehend, keine Anteile, Quoten, Dichten, keine Vergleiche. Sonderfaelle je Bild (Nachtraege, Randvermerke ohne Zahl, v2-Werte) sind in belege/summe_NN.txt vermerkt.
- Bilder 03: die fruehere Zellliste hatte doppelte Eintraege. Bereinigte Fassung v2: jede Unterzelle steht einmal. Wo zwei Durchgaenge abwichen, ist der Wert der Nachzaehlung ohne Ueberlappung eingetragen und beide frueheren Werte sind vermerkt.
- Bilder 08-12: keine Zaehlung am Foto durchgefuehrt.

## Zwillingssuche 0
Beobachtung beim Ansehen: In keinem der 12 Bilder ist eine sichtbar wiederholte, gleich aussehende Person erkennbar. Das ist eine Sichtbeobachtung, keine maschinelle Pruefung.

## Luecke
- Kein Bild mit einer gedruckten Zahl, die die im Bild sichtbaren Menschen zaehlt (>= 100) und die Gehenden nennt (>= 40). Die einzige gedruckte Zahl (12: 500,000) ist eine Ereigniszahl.
- Die Bildsummen der Rasterzaehlung fuer 01-07 liegen jetzt als "am Foto gezaehlt, Naeherung" vor (siehe oben, INDEX.csv Spalte mass, belege/summe_NN.txt). Sie sind Zaehlungen am Foto, keine gedruckten Zahlen. Eine gedruckte Zahl, die die im Bild sichtbaren Menschen zaehlt, gibt es weiterhin nicht.
- Freie Crowd-Counting-Datensaetze mit gedruckter Kopfzahl je Bild wurden nicht als Beleg aufgenommen (Suchweg siehe SUCHWEG.txt).

## Bei Verwendung
Attribution je Zeile in INDEX.csv/lizenz (CC BY, CC BY-SA: Autor und Lizenz nennen). Ordner ist fertig, wenn FERTIG existiert.
