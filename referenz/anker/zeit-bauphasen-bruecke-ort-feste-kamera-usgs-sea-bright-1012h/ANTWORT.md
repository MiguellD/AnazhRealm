# Eine Brueckenbaustelle in einem Ort ueber ein Jahr: USGS-Kamera Shrewsbury River bei Sea Bright, New Jersey (Runde 1012h)

26 Originalbilder (JPEG, 2560×1440), eine Aufnahme alle zwei Wochen, 4. Januar bis 20. Dezember 2023, nahe 12:00 Ortszeit (Aufdruck 11:00, siehe Zeitangabe). Quelle: USGS-NIMS-Kamera NJ_Shrewsbury_River_at_Sea_Bright (API https://api.waterdata.usgs.gov/nims/v0, Dateiliste listFiles, Bildverzeichnis overlayDir). Gesamtgroesse 11.8 MB.

Rechtslage: Die Bilder sind von USGS-NIMS-Kameras (Bilddatenbank des US Geological Survey) und tragen den USGS-Aufdruck. Die USGS-Seite „Copyrights and Credits“ (Kopie in belege/usgs_copyrights_and_credits.txt, abgerufen 2026-12-10) sagt, von USGS erzeugte Daten und Informationen gelten als US Public Domain; Ausnahmen sind fremde Bilder, die ausdruecklich als urheberrechtlich geschuetzt gekennzeichnet sind. Die USGS-Medienseite zu einer HIVIS-Kamera (belege/usgs_hivis_kamera_mediaseite_public_domain.txt) fuehrt „Public Domain“. Eine Angabe je einzelner Kamera oder je Bild gibt NIMS nicht; einen Urheberrechtsvermerk habe ich weder in den Kameradaten (belege/nims_kamera_*.json) noch in den Bildern gefunden. Im INDEX steht deshalb PD (US-Regierungswerk). Das USGS-Zeichen im Bild ist eine Marke und darf nicht als Hinweis auf eine Billigung verwendet werden.

Zeitangabe: Der Zeitaufdruck im Bild kann Standardzeit zeigen, nicht Sommerzeit (bei Sea Bright und Reynolds Channel gesichtet: Aufdruck 11:00:02 bei UTC 16:00:02 am 5. Juli 2023, bei Port Henry steht dagegen EDT im Aufdruck). Meine Umrechnung des UTC-Zeitstempels im Dateinamen nach Ortszeit (mit Sommerzeit) kann deshalb um eine Stunde vom Aufdruck abweichen; massgeblich ist der UTC-Zeitstempel im Dateinamen.

## Was die Reihe zeigt (Sichtung im Kontaktbogen)
Die Kamera blickt ueber den Shrewsbury River auf eine Brueckenbaustelle im Ort Sea Bright: Im Januar stehen Rammpfaehle und ein Kran, danach wechselnd Kraene, Baumaschinen und Erdarbeiten, ab Herbst grossflaechige Bauflaechen im Vordergrund; was genau gebaut wird und die einzelnen Bauschritte habe ich nicht geprueft. Die Himmelsbilder (Wolken, Dunst, Sonne) wechseln stark. Koordinaten laut NIMS 40.36555556 N, -73.9747222 E, Station 01407600. Das heutige Miniaturbild der Kamera (Dezember 2026) zeigt eine Strasse mit Auto ohne sichtbare Baustelle.

## Eigene Messungen
Versatz (ORB mit RANSAC, obere und untere 7 Prozent ausgeblendet; eigene Messung): von Bild zu Bild bei 25 von 25 Paaren messbar, x -3 bis +4 px, y -3 bis +4 px; gegen das Referenzbild bei 25 von 25 messbar, x -0 bis +5 px, y -0 bis +2 px. Referenzbild ist das Bild vom 2023-07-05 (UTC-Zeit 16:00:02). Helligkeit ebenfalls eigene Messung. Status passend heisst: Versatz gegen das Referenzbild hoechstens 40 Pixel in x und y; 26 von 26 Bildern sind passend, 0 bedingt (Versatz ueber 40 Pixel oder nicht messbar, meist wegen wenig Merkmalen bei Schnee, Dunst oder Wasser).

## Auswahl und Luecken
Die Zieltage sind woechentlich ab 4. Januar 2023 (alle 52 hatten ein Bild), geliefert sind alle geraden Zieltage (26 Bilder). Das Bild vom 5. April war verschmiert und gehoert zu den nicht gelieferten ungeraden Tagen.

## Grenzen
Das Bild ist 2560×1440 gross (rund 450 KB je Bild). Der Baufortschritt ist nicht gemessen, sondern nur nach der Sichtung beschrieben. Gedruckte Messwerte (Pegel, Abfluss) gehoeren zu dieser Reihe nicht; alle Zahlen zu Versatz und Helligkeit sind eigene Messungen. Die Dateiliste nennt zu jedem Bild eine Dateigroesse (fs), die von der Groesse der geladenen Datei abweicht; beide Werte stehen im INDEX beziehungsweise in belege/nims_listfiles_auswahl_seab.json.
