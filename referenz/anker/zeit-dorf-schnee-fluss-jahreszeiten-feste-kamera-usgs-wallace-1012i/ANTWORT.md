# Ein Bergdorf im Jahreslauf: USGS-Kamera am South Fork Coeur d'Alene River bei Wallace, Idaho (Runde 1012i)

26 Originalbilder (JPEG, 1920×1080 Pixel), eine Aufnahme alle zwei Wochen aus dem Jahr 2025. Quelle: USGS-NIMS-Kamera ID_South_Fork_Coeur_d_Alene_River_above_Placer_Creek_at_Wallace (API https://api.waterdata.usgs.gov/nims/v0, Dateiliste listFiles, Bildverzeichnis overlayDir). Gesamtgroesse 9.1 MB.

Rechtslage: Die Bilder sind von USGS-NIMS-Kameras (Bilddatenbank des US Geological Survey). Die USGS-Seite „Copyrights and Credits“ (Kopie in belege/usgs_copyrights_and_credits.txt, abgerufen 2026-12-10) sagt, von USGS erzeugte Daten und Informationen gelten als US Public Domain; Ausnahmen sind fremde Bilder, die ausdruecklich als urheberrechtlich geschuetzt gekennzeichnet sind. Die USGS-Medienseite zu einer HIVIS-Kamera (belege/usgs_hivis_kamera_mediaseite_public_domain.txt) fuehrt „Public Domain“. Eine Angabe je einzelner Kamera oder je Bild gibt NIMS nicht; einen Urheberrechtsvermerk habe ich weder in den Kameradaten (belege/nims_kamera_*.json) noch in den Bildern gefunden. Im INDEX steht deshalb PD (US-Regierungswerk). Das USGS-Zeichen im Bild, wo es steht, ist eine Marke und darf nicht als Hinweis auf eine Billigung verwendet werden.

Zeitangabe: Massgeblich ist der UTC-Zeitstempel im Dateinamen. Der Zeitaufdruck im Bild kann Standardzeit zeigen, nicht Sommerzeit (in Runde 1012h bei Sea Bright und Reynolds Channel gesichtet; bei den Kameras dieser Runde habe ich es nicht einzeln geprueft). Meine Umrechnung nach Ortszeit (mit Sommerzeit, Zeitzone laut Kameraliste) kann deshalb um eine Stunde vom Aufdruck abweichen.

## Was die Reihe zeigt (Sichtung im Kontaktbogen)
Ein Steg mit Gelaender fuehrt ueber ein gemauertes Flussbett; am anderen Ufer stehen Haeuser an einer Strasse, dahinter bewaldete Haenge. Im Januar und Februar liegt Schnee am Ufer und auf dem Steg (8. Januar bis 19. Februar); ab Maerz ist es schneefrei, ab Mai belaubt, im Oktober zeigt Laub Herbstfarben (zum Beispiel am 15. Oktober); im Dezember wieder kahler. Der Wasserstand im Flussbett wechselt im Lauf des Jahres sichtbar.

## Eigene Messungen
Versatz (ORB mit RANSAC, obere und untere 7 Prozent ausgeblendet; eigene Messung): von Bild zu Bild bei 25 von 25 Paaren messbar, x -0 bis +0 px, y -1 bis +1 px; gegen das Referenzbild bei 25 von 25 messbar, x -1 bis +0 px, y -0 bis +1 px. Referenzbild ist das Bild vom 2025-06-11 (UTC-Zeit 17:00:02). Helligkeit ebenfalls eigene Messung. Status passend heisst: Versatz gegen das Referenzbild hoechstens 40 Pixel in x und y; 26 von 26 Bildern sind passend, 0 bedingt (Versatz ueber 40 Pixel oder nicht messbar). Bedingte Bilder: keine.

## Auswahl und Luecken
Zieltage alle 14 Tage vom 2025-01-08 bis 2025-12-24 (UTC-Datum des Bildes), je Zieltag das Bild, dessen UTC-Zeit im Fenster 17:00 bis 17:59 UTC liegt (die Ortszeit je Bild steht in der tafel-Datei). Alle Zieltage mit Bild sind geliefert, ohne Auslassung.

## Grenzen
Nur ein Jahr (2025). Die Kamera ist ungewoehnlich stabil ausgerichtet (Versatz hoechstens 2 Pixel). Alle Zahlen zu Versatz und Helligkeit sind eigene Messungen; Pegel- und Abflusswerte gehoeren zu dieser Reihe nicht. Die Dateiliste nennt zu jedem Bild eine Dateigroesse (fs), die von der Groesse der geladenen Datei abweicht; beide Werte stehen im INDEX beziehungsweise in belege/nims_listfiles_auswahl_wall.json.
