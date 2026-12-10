# Ein Wasserfall und Flussbett im Jahreslauf: USGS-Kamera Mohawk River bei Cohoes, New York (Runde 1012h)

26 Originalbilder (JPEG, 1280×800), eine Aufnahme alle zwei Wochen, 4. Januar bis 20. Dezember 2023, nahe 12:00 Ortszeit. Quelle: USGS-NIMS-Kamera NY_MOHAWK_RIVER_AT_COHOES_NY (API https://api.waterdata.usgs.gov/nims/v0, Dateiliste listFiles, Bildverzeichnis overlayDir). Gesamtgroesse 2.3 MB.

Rechtslage: Die Bilder sind von USGS-NIMS-Kameras (Bilddatenbank des US Geological Survey) und tragen den USGS-Aufdruck. Die USGS-Seite „Copyrights and Credits“ (Kopie in belege/usgs_copyrights_and_credits.txt, abgerufen 2026-12-10) sagt, von USGS erzeugte Daten und Informationen gelten als US Public Domain; Ausnahmen sind fremde Bilder, die ausdruecklich als urheberrechtlich geschuetzt gekennzeichnet sind. Die USGS-Medienseite zu einer HIVIS-Kamera (belege/usgs_hivis_kamera_mediaseite_public_domain.txt) fuehrt „Public Domain“. Eine Angabe je einzelner Kamera oder je Bild gibt NIMS nicht; einen Urheberrechtsvermerk habe ich weder in den Kameradaten (belege/nims_kamera_*.json) noch in den Bildern gefunden. Im INDEX steht deshalb PD (US-Regierungswerk). Das USGS-Zeichen im Bild ist eine Marke und darf nicht als Hinweis auf eine Billigung verwendet werden.

Zeitangabe: Der Zeitaufdruck im Bild kann Standardzeit zeigen, nicht Sommerzeit (bei Sea Bright und Reynolds Channel gesichtet: Aufdruck 11:00:02 bei UTC 16:00:02 am 5. Juli 2023, bei Port Henry steht dagegen EDT im Aufdruck). Meine Umrechnung des UTC-Zeitstempels im Dateinamen nach Ortszeit (mit Sommerzeit) kann deshalb um eine Stunde vom Aufdruck abweichen; massgeblich ist der UTC-Zeitstempel im Dateinamen.

## Was die Reihe zeigt (Sichtung im Kontaktbogen)
Blick auf die Cohoes Falls im Mohawk River. Der Wasserstand wechselt: im Fruehjahr fuehrt der Fluss mehr Wasser (breite, braune Flaeche vor dem Fall), im Sommer und Herbst liegt im Vordergrund Felsband frei (nach Sichtung, nicht gemessen). Die Linse ist oft beschlagen, die Bilder sind dunstig. Koordinaten laut NIMS 42.78538889 N, -73.70777778 E, Station 01357500.

## Eigene Messungen
Versatz (ORB mit RANSAC, obere und untere 7 Prozent ausgeblendet; eigene Messung): von Bild zu Bild bei 25 von 25 Paaren messbar, x -1 bis +1 px, y -1 bis +1 px; gegen das Referenzbild bei 25 von 25 messbar, x -0 bis +2 px, y -1 bis +2 px. Referenzbild ist das Bild vom 2023-07-05 (UTC-Zeit 16:00:03). Helligkeit ebenfalls eigene Messung. Status passend heisst: Versatz gegen das Referenzbild hoechstens 40 Pixel in x und y; 26 von 26 Bildern sind passend, 0 bedingt (Versatz ueber 40 Pixel oder nicht messbar, meist wegen wenig Merkmalen bei Schnee, Dunst oder Wasser).

## Auswahl und Luecken
Die Zieltage sind woechentlich ab 4. Januar 2023 (alle 52 hatten ein Bild), geliefert sind alle geraden Zieltage (26 Bilder).

## Grenzen
Kleine Bilder (1280×800) und dunstig; ein gedruckter Pegel- oder Abflusswert ist nicht beigegeben (ich habe keinen NWIS-Wert abgerufen), die Wasserstandsaussage gilt deshalb nur nach Sichtung. Gedruckte Messwerte (Pegel, Abfluss) gehoeren zu dieser Reihe nicht; alle Zahlen zu Versatz und Helligkeit sind eigene Messungen. Die Dateiliste nennt zu jedem Bild eine Dateigroesse (fs), die von der Groesse der geladenen Datei abweicht; beide Werte stehen im INDEX beziehungsweise in belege/nims_listfiles_auswahl_coho.json.
