# Ein Yachthafen im Jahreslauf: USGS-Kamera am Reynolds Channel bei Point Lookout, New York (Runde 1012h)

52 Originalbilder (JPEG, 1280×800), eine Aufnahme je Woche, 4. Januar bis 27. Dezember 2023, nahe 12:00 Ortszeit (Aufdruck oft 11:00, siehe Zeitangabe). Quelle: USGS-NIMS-Kamera NY_Reynolds_Channel_at_Point_Lookout (API https://api.waterdata.usgs.gov/nims/v0, Dateiliste listFiles, Bildverzeichnis overlayDir). Gesamtgroesse 6.1 MB.

Rechtslage: Die Bilder sind von USGS-NIMS-Kameras (Bilddatenbank des US Geological Survey) und tragen den USGS-Aufdruck. Die USGS-Seite „Copyrights and Credits“ (Kopie in belege/usgs_copyrights_and_credits.txt, abgerufen 2026-12-10) sagt, von USGS erzeugte Daten und Informationen gelten als US Public Domain; Ausnahmen sind fremde Bilder, die ausdruecklich als urheberrechtlich geschuetzt gekennzeichnet sind. Die USGS-Medienseite zu einer HIVIS-Kamera (belege/usgs_hivis_kamera_mediaseite_public_domain.txt) fuehrt „Public Domain“. Eine Angabe je einzelner Kamera oder je Bild gibt NIMS nicht; einen Urheberrechtsvermerk habe ich weder in den Kameradaten (belege/nims_kamera_*.json) noch in den Bildern gefunden. Im INDEX steht deshalb PD (US-Regierungswerk). Das USGS-Zeichen im Bild ist eine Marke und darf nicht als Hinweis auf eine Billigung verwendet werden.

Zeitangabe: Der Zeitaufdruck im Bild kann Standardzeit zeigen, nicht Sommerzeit (bei Sea Bright und Reynolds Channel gesichtet: Aufdruck 11:00:02 bei UTC 16:00:02 am 5. Juli 2023, bei Port Henry steht dagegen EDT im Aufdruck). Meine Umrechnung des UTC-Zeitstempels im Dateinamen nach Ortszeit (mit Sommerzeit) kann deshalb um eine Stunde vom Aufdruck abweichen; massgeblich ist der UTC-Zeitstempel im Dateinamen.

## Was die Reihe zeigt (Sichtung im Kontaktbogen)
Von Januar bis Anfang April sind die Liegeplaetze und Stege leer (Wasser, Pfaehle, Bruecke im Hintergrund). Ab dem 12. April steht ein Kran mit Arbeitsboot am Steg, ab dem 26. April liegen die ersten Boote im Hafen, von Mai bis Oktober ist der Hafen dicht mit Booten belegt. Ab November werden die Boote herausgenommen, im Dezember bleiben nur wenige. Der Kamerastandpunkt ist ein Mast am Steg im Ort Point Lookout (Koordinaten laut NIMS 40.5934366 N, -73.5837396 E, Station 01310740).

## Eigene Messungen
Versatz (ORB mit RANSAC, obere und untere 7 Prozent ausgeblendet; eigene Messung): von Bild zu Bild bei 51 von 51 Paaren messbar, x -17 bis +11 px, y -37 bis +41 px; gegen das Referenzbild bei 36 von 51 messbar, x -22 bis +8 px, y -15 bis +37 px. Referenzbild ist das Bild vom 2023-07-05 (UTC-Zeit 16:02:35). Helligkeit ebenfalls eigene Messung. Status passend heisst: Versatz gegen das Referenzbild hoechstens 40 Pixel in x und y; 37 von 52 Bildern sind passend, 15 bedingt (Versatz ueber 40 Pixel oder nicht messbar, meist wegen wenig Merkmalen bei Schnee, Dunst oder Wasser).

## Auswahl und Luecken
Die Zieltage sind woechentlich ab dem 4. Januar 2023; fuer jeden Zieltag das Bild, das 12:00 Ortszeit am naechsten liegt (hoechstens 2,5 Stunden Abstand). Alle 52 Zieltage haben ein Bild.

## Grenzen
Das Bild ist 1280×800 Pixel gross (kleiner als bei den neueren Kameras). Die Messung gegen ein Sommerbild (viele Boote) gelingt im Winter nur teils, weil Wasser und leere Stege wenig Merkmale haben; Versatz von Bild zu Bild bis etwa 40 Pixel ist ein Messwert der Boote und Stege, nicht sicher eine Kamerabewegung. Gedruckte Messwerte (Pegel, Abfluss) gehoeren zu dieser Reihe nicht; alle Zahlen zu Versatz und Helligkeit sind eigene Messungen. Die Dateiliste nennt zu jedem Bild eine Dateigroesse (fs), die von der Groesse der geladenen Datei abweicht; beide Werte stehen im INDEX beziehungsweise in belege/nims_listfiles_auswahl_reyn.json.
