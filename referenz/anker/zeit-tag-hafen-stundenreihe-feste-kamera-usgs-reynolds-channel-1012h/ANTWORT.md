# Ein Tag im Yachthafen, stuendlich: USGS-Kamera am Reynolds Channel bei Point Lookout, New York (Runde 1012h)

16 Originalbilder (JPEG, 1280×800), 16 Aufnahmen vom 23. August 2023, jeweils nahe der vollen Stunde von 05:00 bis 20:00 Ortszeit (Aufdruck eine Stunde frueher, siehe Zeitangabe). Quelle: USGS-NIMS-Kamera NY_Reynolds_Channel_at_Point_Lookout (API https://api.waterdata.usgs.gov/nims/v0, Dateiliste listFiles, Bildverzeichnis overlayDir). Gesamtgroesse 2.1 MB.

Rechtslage: Die Bilder sind von USGS-NIMS-Kameras (Bilddatenbank des US Geological Survey) und tragen den USGS-Aufdruck. Die USGS-Seite „Copyrights and Credits“ (Kopie in belege/usgs_copyrights_and_credits.txt, abgerufen 2026-12-10) sagt, von USGS erzeugte Daten und Informationen gelten als US Public Domain; Ausnahmen sind fremde Bilder, die ausdruecklich als urheberrechtlich geschuetzt gekennzeichnet sind. Die USGS-Medienseite zu einer HIVIS-Kamera (belege/usgs_hivis_kamera_mediaseite_public_domain.txt) fuehrt „Public Domain“. Eine Angabe je einzelner Kamera oder je Bild gibt NIMS nicht; einen Urheberrechtsvermerk habe ich weder in den Kameradaten (belege/nims_kamera_*.json) noch in den Bildern gefunden. Im INDEX steht deshalb PD (US-Regierungswerk). Das USGS-Zeichen im Bild ist eine Marke und darf nicht als Hinweis auf eine Billigung verwendet werden.

Zeitangabe: Der Zeitaufdruck im Bild kann Standardzeit zeigen, nicht Sommerzeit (bei Sea Bright und Reynolds Channel gesichtet: Aufdruck 11:00:02 bei UTC 16:00:02 am 5. Juli 2023, bei Port Henry steht dagegen EDT im Aufdruck). Meine Umrechnung des UTC-Zeitstempels im Dateinamen nach Ortszeit (mit Sommerzeit) kann deshalb um eine Stunde vom Aufdruck abweichen; massgeblich ist der UTC-Zeitstempel im Dateinamen.

## Was die Reihe zeigt (Sichtung im Kontaktbogen)
Dieselbe Kamera wie in der Jahresreihe. Das erste Bild (05:01 Uhr Sommerzeit, im Aufdruck 04:01) ist dunkel mit Hafenbeleuchtung, danach folgt der Tagesverlauf mit Sonnenstand und Wolken, das letzte Bild (20:00 Uhr) zeigt Daemmerung und Hafenlichter. Die Boote bleiben bis auf wenige Bewegungen am Platz; der Tidenstand ist nicht gemessen.

## Eigene Messungen
Versatz (ORB mit RANSAC, obere und untere 7 Prozent ausgeblendet; eigene Messung): von Bild zu Bild bei 14 von 15 Paaren messbar, x -8 bis +2 px, y -7 bis +7 px; gegen das Referenzbild bei 12 von 15 messbar, x -5 bis +2 px, y -2 bis +28 px. Referenzbild ist das Bild vom 2023-08-23 (UTC-Zeit 16:02:51). Helligkeit ebenfalls eigene Messung. Status passend heisst: Versatz gegen das Referenzbild hoechstens 40 Pixel in x und y; 13 von 16 Bildern sind passend, 3 bedingt (Versatz ueber 40 Pixel oder nicht messbar, meist wegen wenig Merkmalen bei Schnee, Dunst oder Wasser).

## Auswahl und Luecken
Je Stunde von 05:00 bis 20:00 Uhr Ortszeit (Sommerzeit-Umrechnung) das Bild mit dem geringsten Abstand zur vollen Stunde, hoechstens 30 Minuten Abstand; alle 16 Stunden haben ein Bild. Den Tag habe ich ohne weitere Auswahlregel gewaehlt.

## Grenzen
Nur ein Tag, ein Standpunkt. Die Nacht- und Daemmerungsbilder (05:00, 20:00 und spaeter) haben wenige Merkmale, die Versatzmessung schlaegt dort fehl. Gedruckte Messwerte (Pegel, Abfluss) gehoeren zu dieser Reihe nicht; alle Zahlen zu Versatz und Helligkeit sind eigene Messungen. Die Dateiliste nennt zu jedem Bild eine Dateigroesse (fs), die von der Groesse der geladenen Datei abweicht; beide Werte stehen im INDEX beziehungsweise in belege/nims_listfiles_auswahl_reyday.json.
