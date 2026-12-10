# Pflanzenwachstum und Jahreslauf in Gebirge und an der Kueste: 5 PhenoCam-Standorte, je zwoelf Monatsbilder (1012k, Korrektur 1012k2)

Korrektur: Dieser Ordner ersetzt, ohne ihn zu ueberschreiben, den Ordner pflanzenwachstum-phenocam-gebirge-kueste-12-monatsbilder-1012k. Dessen Lizenzzeilen nannten die Datenrichtlinie des Netzwerks mit den Woertern „Fair Use“; die Wache liest diese Woerter als unfreie Lizenz und hat die Zeilen auf „ganz unfrei“ gesetzt (Zeilen 0, Bilder 0 in LIEFERUNGEN.csv). Die Bilder sind byte-gleich (gleiche sha256), nur die Lizenzzeile ist geaendert; das war mein eigener Fehler, meine Pruefung kannte das Wort nicht. Die Lizenz selbst ist unveraendert CC BY 4.0.

60 Bilder in 5 Reihen aus dem PhenoCam-Netzwerk (Northern Arizona University): drei Standorte im Gebirge (Matsch/Mazia zweimal, Monte Bondone) und zwei an der Kueste (Salzmarsch Vancouver, Donana-Marschen). Jede Reihe zeigt denselben Bildausschnitt ueber zwoelf Monate eines Jahres (2025), eine feste Kamera am Mast. Das schliesst die Luecken Pflanzenwachstum im Gebirge und an der Kueste der Bilanz 1012j; fuer das Dorf liefert PhenoCam nichts (kein Standort zeigt ein Dorf, siehe SUCHWEG: 141 Standorte per Neuestem-Bild-Bogen gesichtet).

Rechtslage: Die Seite phenocam.nau.edu/webcam/fairuse_statement nennt in der Fair Use Data Policy (Stand 3. Maerz 2026): „imagery and data from the PhenoCam archive are made publicly available, without restriction, following the CC BY 4.0 license“; zusaetzlich wird die Danksagung an das Netzwerk und den Standort erbeten. Der Wortlaut steht in belege/phenocam_fairuse_policy.txt (abgerufen 2026-12-10 mit curl). Die Einzelbilder tragen keine eigene Lizenzzeile; die Aussage gilt fuer das ganze Archiv. Wo eine Standortseite etwas Strengeres sagen wuerde, gilt das Strengere; bei den fuenf Standorten gibt die API keine Einschraenkung an. Gezaehlt nach INDEX: CC BY 4.0: 60.

Danksagung (verlangt): Data used in this research were provided by the PhenoCam Network, which has been supported by the Northeastern States Research Cooperative, the National Science Foundation, the Long-Term Agroecosystem Research (LTAR) network supported by the United States Department of Agriculture, the National Ecological Observatory Network (NEON) program sponsored by the National Science Foundation and operated under cooperative agreement by Battelle, the U.S. Department of Energy, Oak Ridge National Laboratory managed by UT-Battelle, the U.S. National Park Service Inventory and Monitoring Program, the USA National Phenology Network, and the North Central Climate Science Center of the United States Geological Survey. Standortdanksagungen stehen je Reihe unten.

Messung (eigene Messung): Fuer jede Reihe habe ich die zwoelf Bilder mit ORB-Merkmalen (OpenCV) gegen das Bild der Jahresmitte abgeglichen. Treffer unter 25 gemeinsamen Merkmalen gelten als nicht belastbar (Schnee, Nebel). Das Ergebnis steht je Bild in der Spalte mass des INDEX.


## matsch-wiese-b2: Matsch (Mazia), Suedtirol (Italien): Bergwiese Station B2, 1490 m, Kamera nach Norden; 2025, 12 Monatsbilder
- PhenoCam-Standort „it25matschb2“ (LTSER IT25 - Matsch/Mazia - Meadow station B2), Koordinaten 46.6863 N, 10.5798 O, Hoehe 1490 m, Kamera StarDot NetCam SC, Blickrichtung N laut Standortdaten; Archiv 2015-03-11 bis 2026-12-09; Betreuer laut API: Alessandro Zandonai; Hauptarten laut Standortdaten: Dactylis glomerata, Taraxacum oficinale, Trifolium pratenese.
- Danksagung des Standorts laut Metadaten: Eurac Research: project open air laboratory LTSER Matsch/Mazia; Funding: Autonomous Province of Bolzano
- Sichtung: Auswahl je Monat das Mittagsbild, das dem 15. am naechsten liegt; Wetter, Schnee, Nebel und Wassertrueb wurden nicht aussortiert, damit die Jahreszeit sichtbar bleibt. Bildabgleich (eigene Messung, ORB mit OpenCV) gegen das Bild der Jahresmitte: groesster Versatz 0,7 Prozent waagrecht und 0,3 Prozent senkrecht der Bildbreite, Massstab 0,99 bis 1,01; die Kamera ist fest.
- Status: passend – feste Kamera am Mast, ein Mittagsbild je Monat; Bildabgleich: 11 von 11 Bildern messbar, groesster Versatz 0,7 % waagrecht und 0,3 % senkrecht der Bildbreite

## matsch-weide-p2: Matsch (Mazia), Suedtirol (Italien): Weide Station P2, 1550 m, Kamera nach Norden; 2025, 12 Monatsbilder
- PhenoCam-Standort „it25matschp2“ (LTSER IT25 - Matsch/Mazia - Pasture station P2), Koordinaten 46.6842 N, 10.5851 O, Hoehe 1550 m, Kamera StarDot NetCam SC, Blickrichtung N laut Standortdaten; Archiv 2017-03-23 bis 2026-12-09; Betreuer laut API: Alessandro Zandonai; Hauptarten laut Standortdaten: Festuca valesiaca, Brachypodium rupestre, Juniperus communis.
- Danksagung des Standorts laut Metadaten: Eurac Research: project open air laboratory LTSER Matsch/Mazia; Funding: Autonomous Province of Bolzano
- Sichtung: Auswahl je Monat das Mittagsbild, das dem 15. am naechsten liegt; Wetter, Schnee, Nebel und Wassertrueb wurden nicht aussortiert, damit die Jahreszeit sichtbar bleibt. Bildabgleich (eigene Messung, ORB mit OpenCV) gegen das Bild der Jahresmitte: groesster Versatz 0,5 Prozent waagrecht und 0,2 Prozent senkrecht der Bildbreite, Massstab 0,99 bis 1,01; die Kamera ist fest.
- Status: passend – feste Kamera am Mast, ein Mittagsbild je Monat; Bildabgleich: 11 von 11 Bildern messbar, groesster Versatz 0,5 % waagrecht und 0,2 % senkrecht der Bildbreite

## bondone-grasland: Monte Bondone, Trentino (Italien): Grasland (FLUXNET-Station), 1550 m, Kamera nach Norden; 2025, 12 Monatsbilder
- PhenoCam-Standort „montebondonegrass“ (Monte Bondone grassland FLUXNET site, Monte Bondone, Italy), Koordinaten 46.0147 N, 11.0458 O, Hoehe 1550 m, Kamera StarDot NetCam SC, Blickrichtung N laut Standortdaten; Archiv 2015-04-30 bis 2026-12-09; Betreuer laut API: Damiano Gianelle; Hauptarten laut Standortdaten: Festuca rubra, Nardus stricta, Trifolium sp..
- Danksagung des Standorts laut Metadaten: The research activiteis are supported by Fondazione E. Mach 
- Sichtung: Auswahl je Monat das Mittagsbild, das dem 15. am naechsten liegt; Wetter, Schnee, Nebel und Wassertrueb wurden nicht aussortiert, damit die Jahreszeit sichtbar bleibt. Bildabgleich (eigene Messung, ORB mit OpenCV) gegen das Bild der Jahresmitte: groesster Versatz 0,3 Prozent waagrecht und 0,1 Prozent senkrecht der Bildbreite, Massstab 0,99 bis 1,01; die Kamera ist fest.
- Status: passend – feste Kamera am Mast, ein Mittagsbild je Monat; Bildabgleich: 11 von 11 Bildern messbar, groesster Versatz 0,3 % waagrecht und 0,1 % senkrecht der Bildbreite

## salzmarsch-vancouver: Salzmarsch an der Kueste bei Vancouver, Britisch-Kolumbien (Kanada), 4 m, Kamera nach Sueden; 2025, 12 Monatsbilder
- PhenoCam-Standort „vancouversaltmarsh“ (Coastal tidal salt marsh, British Columbia, Canada.), Koordinaten 49.0888 N, -122.8954 O, Hoehe 4 m, Kamera StarDot NetCam SC, Blickrichtung S laut Standortdaten; Archiv 2022-06-22 bis 2026-12-09; Betreuer laut API: Sara Knox; Hauptarten laut Standortdaten: Distichlis spicata.
- Danksagung des Standorts laut Metadaten: NSERC Discovery and Alliance grants & CFI JELF
- Sichtung: Auswahl je Monat das Mittagsbild, das dem 15. am naechsten liegt; Wetter, Schnee, Nebel und Wassertrueb wurden nicht aussortiert, damit die Jahreszeit sichtbar bleibt. Bildabgleich (eigene Messung, ORB mit OpenCV) gegen das Bild der Jahresmitte: groesster Versatz 0,2 Prozent waagrecht und 0,1 Prozent senkrecht der Bildbreite, Massstab 0,99 bis 1,01; die Kamera ist fest.
- Status: passend – feste Kamera am Mast, ein Mittagsbild je Monat; Bildabgleich: 11 von 11 Bildern messbar, groesster Versatz 0,2 % waagrecht und 0,1 % senkrecht der Bildbreite

## donana-marsch: Donana-Marschen (Andalusien, Spanien), Vermessungsturm El Palacio, 3 m, Kamera nach Norden; 2025, 12 Monatsbilder
- PhenoCam-Standort „torrepalacio“ (Doñana marshes from the survey tower located at El Palacio), Koordinaten 36.9905 N, -6.4426 O, Hoehe 3 m, Kamera StarDot NetCam SC., Blickrichtung N laut Standortdaten; Archiv 2017-03-24 bis 2026-12-09; Betreuer laut API: Abel Valero Lancho; Hauptarten laut Standortdaten: Bolboschoenus maritimus.
- Danksagung des Standorts laut Metadaten: This site is maintained by the ICTS Doñana Scientific Reserve (ICTS-2009-39) funded by Spanish Ministry of Science, Innovation and Universities. Phenocam camera was acquired by funding from the Structural Project "Adaptation and improvement of the ICTS e-Infrastructure ICTS-RBD for LifeWatch (FEDER FICTS-2014/01/AIC-A-2011-0706)
- Sichtung: Auswahl je Monat das Mittagsbild, das dem 15. am naechsten liegt; Wetter, Schnee, Nebel und Wassertrueb wurden nicht aussortiert, damit die Jahreszeit sichtbar bleibt. Bildabgleich (eigene Messung, ORB mit OpenCV) gegen das Bild der Jahresmitte: groesster Versatz 0,1 Prozent waagrecht und 0,1 Prozent senkrecht der Bildbreite, Massstab 0,99 bis 1,01; die Kamera ist fest.
- Status: passend – feste Kamera am Mast, ein Mittagsbild je Monat; Bildabgleich: 11 von 11 Bildern messbar, groesster Versatz 0,1 % waagrecht und 0,1 % senkrecht der Bildbreite

## Zurueckgehalten und verworfen
- torgnon-nd (Torgnon, Aostatal, Alpenwiese 2160 m): im Jahr 2024 sind die Mittagsbilder grossteils weiss ueberbelichtet oder leer; das Archiv endet 2025-03; verworfen.
- alfacada (Ebro-Delta, Spanien, Kueste): das Archiv beginnt erst 2026-01 und hat nur etwa 100 Mittagsbilder; keine zwoelf Monate Abdeckung; nur sechs Monate waeren moeglich, Messung nur bei drei Bildern; verworfen.
- tidmarshplymouth (Moor, Grossbritannien): kein Kuestenbild; verworfen.
- Standorte mit Infrarotbildern (Dateien mit _IR_ im Pfad): ausgesondert, weil sie keine Farbbilder zeigen.
- Das Bild-Archiv ist der Dauerbestand; ich habe nur 12 von etwa 365 Mittagsbildern je Standort uebernommen und das Jahr 2025 gewaehlt, weil es bei allen fuenf Standorten vollstaendig ist.

## Verwendung
- Wachstumsphasen, Schneedecke und Laubfarbe im Jahreslauf bei fester Kamera: Wiese (Matsch B2, Bondone), Weide mit Wacholder (Matsch P2), Salzmarsch (Gezeitenwasser und Gras), Donana (Ueberflutung im Winter, Austrocknung im Sommer).
- Die Messwerte zur Kamerafestigkeit gelten nur fuer das gewaehlte Jahr.


## Offen
- Kein Dorf und kein Garten: Pflanzenwachstum im Dorf bleibt offen (PhenoCam-Standorte liegen auf Wiesen, in Wald und Marsch).
- Die Monatsbilder sind eine Auswahl; tagesgenaue Wachstumsreihen (alle Mittagsbilder) liegen im Archiv, nicht in dieser Lieferung (Umfang und Groesse).
- Einzelne Monatsbilder zeigen Schnee oder Nebel, dort ist der Bildabgleich schwaecher.

