# Eis und offenes Wasser vor einer Stadt: USGS-Kamera Kennebec River bei Augusta, Maine (Runde 1012h)

28 Originalbilder (JPEG, 2560×1920), eine Aufnahme alle zwei Wochen, 1. Januar bis 17. Dezember 2025, dazu der 10. und der 24. Dezember, jeweils nahe 12:00 Ortszeit. Quelle: USGS-NIMS-Kamera ME_Kennebec_River_at_Calumet_Bridge_at_Augusta (API https://api.waterdata.usgs.gov/nims/v0, Dateiliste listFiles, Bildverzeichnis overlayDir). Gesamtgroesse 11.7 MB.

Rechtslage: Die Bilder sind von USGS-NIMS-Kameras (Bilddatenbank des US Geological Survey) und tragen den USGS-Aufdruck. Die USGS-Seite „Copyrights and Credits“ (Kopie in belege/usgs_copyrights_and_credits.txt, abgerufen 2026-12-10) sagt, von USGS erzeugte Daten und Informationen gelten als US Public Domain; Ausnahmen sind fremde Bilder, die ausdruecklich als urheberrechtlich geschuetzt gekennzeichnet sind. Die USGS-Medienseite zu einer HIVIS-Kamera (belege/usgs_hivis_kamera_mediaseite_public_domain.txt) fuehrt „Public Domain“. Eine Angabe je einzelner Kamera oder je Bild gibt NIMS nicht; einen Urheberrechtsvermerk habe ich weder in den Kameradaten (belege/nims_kamera_*.json) noch in den Bildern gefunden. Im INDEX steht deshalb PD (US-Regierungswerk). Das USGS-Zeichen im Bild ist eine Marke und darf nicht als Hinweis auf eine Billigung verwendet werden.

Zeitangabe: Der Zeitaufdruck im Bild kann Standardzeit zeigen, nicht Sommerzeit (bei Sea Bright und Reynolds Channel gesichtet: Aufdruck 11:00:02 bei UTC 16:00:02 am 5. Juli 2023, bei Port Henry steht dagegen EDT im Aufdruck). Meine Umrechnung des UTC-Zeitstempels im Dateinamen nach Ortszeit (mit Sommerzeit) kann deshalb um eine Stunde vom Aufdruck abweichen; massgeblich ist der UTC-Zeitstempel im Dateinamen.

## Was die Reihe zeigt (Sichtung im Kontaktbogen)
Am 1. Januar offenes Wasser, vom 8. Januar bis 12. Maerz ist der Fluss von Eisdecke und Eisschollen bedeckt (am gegenueberliegenden Ufer Haeuser der Stadt Augusta), ab dem 19. Maerz offenes Wasser; im Sommer belaubte Baeume am Stadtufer; am 3. Dezember offenes Wasser, ab dem 10. Dezember wieder Eis auf dem Fluss. Koordinaten laut NIMS 44.3186111 N, -69.7716667 E, Station 01049320.

## Eigene Messungen
Versatz (ORB mit RANSAC, obere und untere 7 Prozent ausgeblendet; eigene Messung): von Bild zu Bild bei 26 von 27 Paaren messbar, x -2 bis +3 px, y -3 bis +1 px; gegen das Referenzbild bei 26 von 27 messbar, x -0 bis +4 px, y -4 bis +1 px. Referenzbild ist das Bild vom 2025-07-02 (UTC-Zeit 16:00:07). Helligkeit ebenfalls eigene Messung. Status passend heisst: Versatz gegen das Referenzbild hoechstens 40 Pixel in x und y; 27 von 28 Bildern sind passend, 1 bedingt (Versatz ueber 40 Pixel oder nicht messbar, meist wegen wenig Merkmalen bei Schnee, Dunst oder Wasser).

## Auswahl und Luecken
Zieltage woechentlich ab 1. Januar 2025 geladen (alle 52 hatten ein Bild), geliefert sind alle geraden Zieltage (alle zwei Wochen) und die Zieltage 10. und 24. Dezember. Fuer 2023 zeigen die Bilder vom 7. Juni bis 15. November nur den Platzhalter „Current image temporarily unavailable“ im Bild, deshalb wurde 2025 genommen.

## Grenzen
Das Bild ist 2560×1920 gross. Der Blick ist fest (Versatz hoechstens wenige Pixel), aber Lichtreflexe auf dem Wasser und Eis erzeugen grosse Helligkeitsunterschiede. Gedruckte Messwerte (Pegel, Abfluss) gehoeren zu dieser Reihe nicht; alle Zahlen zu Versatz und Helligkeit sind eigene Messungen. Die Dateiliste nennt zu jedem Bild eine Dateigroesse (fs), die von der Groesse der geladenen Datei abweicht; beide Werte stehen im INDEX beziehungsweise in belege/nims_listfiles_auswahl_kenn25.json.
