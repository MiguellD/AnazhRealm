# Ein Ort mit Yachthafen im Jahreslauf: USGS-Kamera Shark River bei Belmar, New Jersey (Runde 1012h)

16 Originalbilder (JPEG, 3840×2160), eine Aufnahme alle drei Wochen, 16. Februar bis 27. Dezember 2023, nahe 12:00 Ortszeit. Quelle: USGS-NIMS-Kamera NJ_Shark_River_at_Belmar (API https://api.waterdata.usgs.gov/nims/v0, Dateiliste listFiles, Bildverzeichnis overlayDir). Gesamtgroesse 15.6 MB.

Rechtslage: Die Bilder sind von USGS-NIMS-Kameras (Bilddatenbank des US Geological Survey) und tragen den USGS-Aufdruck. Die USGS-Seite „Copyrights and Credits“ (Kopie in belege/usgs_copyrights_and_credits.txt, abgerufen 2026-12-10) sagt, von USGS erzeugte Daten und Informationen gelten als US Public Domain; Ausnahmen sind fremde Bilder, die ausdruecklich als urheberrechtlich geschuetzt gekennzeichnet sind. Die USGS-Medienseite zu einer HIVIS-Kamera (belege/usgs_hivis_kamera_mediaseite_public_domain.txt) fuehrt „Public Domain“. Eine Angabe je einzelner Kamera oder je Bild gibt NIMS nicht; einen Urheberrechtsvermerk habe ich weder in den Kameradaten (belege/nims_kamera_*.json) noch in den Bildern gefunden. Im INDEX steht deshalb PD (US-Regierungswerk). Das USGS-Zeichen im Bild ist eine Marke und darf nicht als Hinweis auf eine Billigung verwendet werden.

Zeitangabe: Der Zeitaufdruck im Bild kann Standardzeit zeigen, nicht Sommerzeit (bei Sea Bright und Reynolds Channel gesichtet: Aufdruck 11:00:02 bei UTC 16:00:02 am 5. Juli 2023, bei Port Henry steht dagegen EDT im Aufdruck). Meine Umrechnung des UTC-Zeitstempels im Dateinamen nach Ortszeit (mit Sommerzeit) kann deshalb um eine Stunde vom Aufdruck abweichen; massgeblich ist der UTC-Zeitstempel im Dateinamen.

## Was die Reihe zeigt (Sichtung im Kontaktbogen)
Hochaufgenommener Blick ueber den Shark River auf Marina, Parkplaetze und Wohnhaeuser des Ortes Belmar. Von Februar bis Dezember sind die Anlegeplaetze mit Booten belegt; im Fruehjahr und Sommer liegen deutlich mehr Boote als im Februar, im Dezember liegen noch viele. Koordinaten laut NIMS 40.18555556 N, -74.0261111 E, Station 01407770. Das Bild ist 3840×2160 gross (rund 1 MB je Bild); die Reihe ist darum mit 16 Bildern knapp gehalten.

## Eigene Messungen
Versatz (ORB mit RANSAC, obere und untere 7 Prozent ausgeblendet; eigene Messung): von Bild zu Bild bei 15 von 15 Paaren messbar, x -6 bis +1 px, y -8 bis +2 px; gegen das Referenzbild bei 15 von 15 messbar, x -1 bis +11 px, y -2 bis +6 px. Referenzbild ist das Bild vom 2023-07-12 (UTC-Zeit 16:00:00). Helligkeit ebenfalls eigene Messung. Status passend heisst: Versatz gegen das Referenzbild hoechstens 40 Pixel in x und y; 16 von 16 Bildern sind passend, 0 bedingt (Versatz ueber 40 Pixel oder nicht messbar, meist wegen wenig Merkmalen bei Schnee, Dunst oder Wasser).

## Auswahl und Luecken
Die NIMS-Reihe dieser Kamera beginnt am 16. Februar 2023 (aeltestes Bild, abgefragt), die Zieltage 4. Januar bis 8. Februar haben deshalb kein Bild. Geladen wurde woechentlich (46 Bilder), geliefert ist jedes dritte (16 Bilder).

## Grenzen
Nur Februar bis Dezember, Januar fehlt (aeltestes Bild der Kamera). Die Zeit im Aufdruck wurde nicht geprueft. Gedruckte Messwerte (Pegel, Abfluss) gehoeren zu dieser Reihe nicht; alle Zahlen zu Versatz und Helligkeit sind eigene Messungen. Die Dateiliste nennt zu jedem Bild eine Dateigroesse (fs), die von der Groesse der geladenen Datei abweicht; beide Werte stehen im INDEX beziehungsweise in belege/nims_listfiles_auswahl_belm.json.
