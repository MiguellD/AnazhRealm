# Ein Flussufer in der Stadt im Jahreslauf: USGS-Kamera am Mississippi bei St. Paul, Minnesota (Runde 1012i)

24 Originalbilder (JPEG, 1920×1080 Pixel), eine Aufnahme alle zwei Wochen aus dem Jahr 2025. Quelle: USGS-NIMS-Kamera MN_Mississippi_River_at_St_Paul (API https://api.waterdata.usgs.gov/nims/v0, Dateiliste listFiles, Bildverzeichnis overlayDir). Gesamtgroesse 6.2 MB.

Rechtslage: Die Bilder sind von USGS-NIMS-Kameras (Bilddatenbank des US Geological Survey). Die USGS-Seite „Copyrights and Credits“ (Kopie in belege/usgs_copyrights_and_credits.txt, abgerufen 2026-12-10) sagt, von USGS erzeugte Daten und Informationen gelten als US Public Domain; Ausnahmen sind fremde Bilder, die ausdruecklich als urheberrechtlich geschuetzt gekennzeichnet sind. Die USGS-Medienseite zu einer HIVIS-Kamera (belege/usgs_hivis_kamera_mediaseite_public_domain.txt) fuehrt „Public Domain“. Eine Angabe je einzelner Kamera oder je Bild gibt NIMS nicht; einen Urheberrechtsvermerk habe ich weder in den Kameradaten (belege/nims_kamera_*.json) noch in den Bildern gefunden. Im INDEX steht deshalb PD (US-Regierungswerk). Das USGS-Zeichen im Bild, wo es steht, ist eine Marke und darf nicht als Hinweis auf eine Billigung verwendet werden.

Zeitangabe: Massgeblich ist der UTC-Zeitstempel im Dateinamen. Der Zeitaufdruck im Bild kann Standardzeit zeigen, nicht Sommerzeit (in Runde 1012h bei Sea Bright und Reynolds Channel gesichtet; bei den Kameras dieser Runde habe ich es nicht einzeln geprueft). Meine Umrechnung nach Ortszeit (mit Sommerzeit, Zeitzone laut Kameraliste) kann deshalb um eine Stunde vom Aufdruck abweichen.

## Was die Reihe zeigt (Sichtung im Kontaktbogen)
Links eine Ufermauer mit dunklem Holzverbau, rechts eine Uferstrasse, im Hintergrund eine Bruecke und Gebaeude. Im Winter Schnee und Eis an Ufer und Strasse, im Sommer Gras am Strassenrand, junge Baeume am Strassenrand ab Sommer sichtbar; der Wasserstand wechselt von Bild zu Bild. In einzelnen Bildern fahren Autos auf der Strasse.

## Eigene Messungen
Versatz (ORB mit RANSAC, obere und untere 7 Prozent ausgeblendet; eigene Messung): von Bild zu Bild bei 23 von 23 Paaren messbar, x -1 bis +1 px, y -1 bis +1 px; gegen das Referenzbild bei 23 von 23 messbar, x -0 bis +2 px, y -0 bis +1 px. Referenzbild ist das Bild vom 2025-05-14 (UTC-Zeit 17:00:04). Helligkeit ebenfalls eigene Messung. Status passend heisst: Versatz gegen das Referenzbild hoechstens 40 Pixel in x und y; 24 von 24 Bildern sind passend, 0 bedingt (Versatz ueber 40 Pixel oder nicht messbar). Bedingte Bilder: keine.

## Auswahl und Luecken
Zieltage alle 14 Tage vom 2025-01-08 bis 2025-12-24 (UTC-Datum des Bildes), je Zieltag das Bild, dessen UTC-Zeit im Fenster 15:00 bis 18:59 UTC liegt (die Ortszeit je Bild steht in der tafel-Datei). Zwei Zieltage sind nicht geliefert: das Bild vom 25. Juni ist verschmiert (Linse), das Bild vom 29. Oktober hat einen anderen Bildausschnitt als die uebrigen. Nicht geliefert (Zieltage): 2025-06-25, 2025-10-29.

## Grenzen
Nur ein Jahr (2025). Einzelne Bilder liegen bei UTC-Zeiten 15:01 bis 16:01 statt 17:00/18:00 (siehe tafel-Datei), die Zeitfenster der Reihe wurden vom Bildbestand bestimmt. Alle Zahlen zu Versatz und Helligkeit sind eigene Messungen; Pegel- und Abflusswerte gehoeren zu dieser Reihe nicht. Die Dateiliste nennt zu jedem Bild eine Dateigroesse (fs), die von der Groesse der geladenen Datei abweicht; beide Werte stehen im INDEX beziehungsweise in belege/nims_listfiles_auswahl_stp.json.
