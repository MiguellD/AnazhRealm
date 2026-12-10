# Jahreszeitenreihen aus festen Landschaftskameras in Finnland (FMI, Luke, Monimet), Runde 1012f

47 Originalbilder (JPEG) in bilder/, vier Kameras, je ein Bild pro Monat. Alle stammen aus Zenodo-Datensaetzen mit CC BY 4.0 (Metadaten der Datensaetze am 2026-12-10 per API gelesen: license cc-by-4.0, Zugriff open). Die Zip-Dateien haben 3 bis 12 GB; geladen wurden nur die 47 Bilder per HTTP-Bereichsabruf, jedes Bild ist beim Entpacken gegen die CRC32 aus dem Zip-Verzeichnis geprueft (INDEX.csv, Spalte beleg). Kein Rohvideo, keine Zip-Datei behalten.

Alle Versatz- und Helligkeitswerte in INDEX.csv und in der Tafel sind eigene Messungen an den Bildern (nicht von der Quelle gedruckt); sie dienen nur der Pruefung der Reihe und sind keine Referenzzahlen.

Auswahlregel: das Bild, das dem 15. des Monats um 12:00 Uhr am naechsten liegt (Zeit UTC+2 laut Datensatz). Abweichungen stehen bei den einzelnen Kameras. Die Kameras nehmen laut Datensatz halbstuendlich zu festen Tageszeiten auf, mit fester Weissabgleich-Einstellung und automatischer Helligkeit; Luecken und dunkle Bilder kommen vor. Zur Namensnennung: Autorenlisten der Datensaetze stehen in belege/zenodo_<id>.json und unten.

## Tvaerminne, Schaerenkueste (12 Bilder 2017, 2592×1944) - die beste Reihe
- Zenodo 3724962, DOI 10.5281/zenodo.3724962, Kamera MC130, Standort 59.844555 N, 23.249109 E (WGS84). Autoren: Böttcher, Kristin; Peltoniemi, Mikko; Aurela, Mika; Tanis, Cemal Melih; Kolari, Pasi; Arslan, Ali Nadir; Norkko, Joanna.
- Eine feste Kamera mit Fahnenmast und Gebaeudedach im Bild. Gemessener Versatz gegen das Julibild: hoechstens 12 px in x und 5 px in y bei 2592 px Breite (etwa 0,5 Prozent, Methode: ORB-Merkmale mit RANSAC, Werte in tafel_zeit-jahreszeiten-fmi-monimet.csv).
- Sichtbarer Wechsel im Jahr: zugefrorener See und Schnee (Januar bis Maerz), offenes Wasser und kahle Baeume (April), Laub (Juni bis September), Herbstfarben (Oktober), kahle Baeume (November, Dezember).

## Punkaharju, Fichtenbestand mit Lichtung (12 Bilder 2018, 1296×960)
- Zenodo 4634018, DOI 10.5281/zenodo.4634018, Kamera MC105, Standort 61.81364556 N, 29.31993611 E. Autoren: Peltoniemi, Mikko; Aurela, Mika; Böttcher, Kristin; Kolari, Pasi; Tanis, Cemal Melih; Arslan, Ali Nadir.
- Versatz hoechstens 19 px bei 1296 px Breite (etwa 1,5 Prozent; die uebrigen Monate unter 10 px). Schnee (Januar bis April, Dezember), gruene Lichtung (Juni bis September), Herbstfarben im Oktober. Ein Geraetekasten ragt unten ins Bild.
- Fuer Juli und August liegt in der Datei kein Bild nahe 12 Uhr am 15.: gewaehlt wurde das naechstliegende vorhandene (15. Juli 09:23 und 10. August 10:25).

## Parkano, Mischwald am See (11 Bilder 2017, 2592×1944) - bedingt
- Zenodo 1149655, DOI 10.5281/zenodo.1149655, Kamera MC112, Standort 62.028368 N, 23.041569 E. Autoren: Peltoniemi, Mikko; Aurela, Mika; Böttcher, Kristin; Kolari, Pasi; Tanis, Cemal Melih; Arslan, Ali Nadir.
- Die Kamera ist nicht ganz fest: gegen das Junibild liegt der Versatz in x zwischen -10 und +66 px und in y bis 23 px (bis etwa 2,5 Prozent der Breite, im Fruehjahr am groessten). Deshalb Status bedingt. In fast allen Bildern sitzt ein unscharfer Fleck oben links (etwas an oder vor der Linse).
- Die Datei endet am 9. November 2017, deshalb nur 11 Bilder. Reihe: Schnee und See mit Eis (Januar bis April), Birken kahl (Mai), Laub (Juni bis September), Birke orange (Oktober).

## Paljakka, Fichtenbestand (12 Bilder Juni 2015 bis Mai 2016, 2592×1944) - teilweise bedingt
- Zenodo 815529, DOI 10.5281/zenodo.815529, Kamera MC117, Standort 64.677381 N, 28.114014 E. Autoren: Peltoniemi, Mikko; Karhu, Jouni; Aurela, Mika; Böttcher, Kristin; Kolari, Pasi; Arslan, Ali Nadir; Tanis, Cemal Melih. Der Datensatz nennt die Kamera landscape view; die Dateinamen lauten pal_spr_canopy.
- Juni bis Oktober 2015 und April, Mai 2016 liessen sich gegen das Julibild messen (hoechstens 19 px Versatz bei 2592 px Breite). November bis Maerz sind gegen Sommerbilder nicht messbar (Schnee auf Boden und Baeumen, Nebel); bei einer Vorpruefung mit anderer Einstellung passten Dezember, Januar und Februar untereinander mit wenigen Pixeln Versatz (dieser Wert steht nicht in der Tafel). Als bedingt gekennzeichnet sind die acht Bilder von Oktober 2015 bis Mai 2016: die fuenf Schneemonate (November bis Maerz) sind nicht gegen ein Sommerbild messbar und nur durch Sichtung gestuetzt, Oktober, April und Mai liegen am Rand der Reihe.
- Ein Bild vom 15. Juni 2016 wurde geladen und nicht behalten: gegen Mai 2016 war die Kamera um etwa 275 px verschoben (ORB, 661 Treffer), das Blickfeld ist also nicht mehr gleich.

## Offene Punkte und Grenzen
- Eine Kamera mit Bild jeden Tag ueber ein volles Jahr fehlt: gezogen wurde ein Bild pro Monat. Die Datensaetze enthalten halbstuendliche Bilder; weitere Bilder sind auf Wunsch per Bereichsabruf nachziehbar.
- Weitere Landschaftskameras desselben Projekts (zum Beispiel MC124 und MC125 Lammi, MC130 weitere Jahre) wurden nicht gezogen.
- Die ICOS-Phenocams und das PhenoCam-Netz wurden nicht angefasst.
