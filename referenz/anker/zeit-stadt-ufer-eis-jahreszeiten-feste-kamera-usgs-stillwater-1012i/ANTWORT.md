# Ein Ort am Fluss im Jahreslauf: USGS-Kamera am St. Croix River bei Stillwater, Minnesota (Runde 1012i)

24 Originalbilder (JPEG, 1920×1080 Pixel), eine Aufnahme alle zwei Wochen aus dem Jahr 2025. Quelle: USGS-NIMS-Kamera MN_St_Croix_River_at_Stillwater (API https://api.waterdata.usgs.gov/nims/v0, Dateiliste listFiles, Bildverzeichnis overlayDir). Gesamtgroesse 4.9 MB.

Rechtslage: Die Bilder sind von USGS-NIMS-Kameras (Bilddatenbank des US Geological Survey). Die USGS-Seite „Copyrights and Credits“ (Kopie in belege/usgs_copyrights_and_credits.txt, abgerufen 2026-12-10) sagt, von USGS erzeugte Daten und Informationen gelten als US Public Domain; Ausnahmen sind fremde Bilder, die ausdruecklich als urheberrechtlich geschuetzt gekennzeichnet sind. Die USGS-Medienseite zu einer HIVIS-Kamera (belege/usgs_hivis_kamera_mediaseite_public_domain.txt) fuehrt „Public Domain“. Eine Angabe je einzelner Kamera oder je Bild gibt NIMS nicht; einen Urheberrechtsvermerk habe ich weder in den Kameradaten (belege/nims_kamera_*.json) noch in den Bildern gefunden. Im INDEX steht deshalb PD (US-Regierungswerk). Das USGS-Zeichen im Bild, wo es steht, ist eine Marke und darf nicht als Hinweis auf eine Billigung verwendet werden.

Zeitangabe: Massgeblich ist der UTC-Zeitstempel im Dateinamen. Der Zeitaufdruck im Bild kann Standardzeit zeigen, nicht Sommerzeit (in Runde 1012h bei Sea Bright und Reynolds Channel gesichtet; bei den Kameras dieser Runde habe ich es nicht einzeln geprueft). Meine Umrechnung nach Ortszeit (mit Sommerzeit, Zeitzone laut Kameraliste) kann deshalb um eine Stunde vom Aufdruck abweichen.

## Was die Reihe zeigt (Sichtung im Kontaktbogen)
Die Kamera blickt ueber das Wasser auf das gegenueberliegende Ufer mit Gebaeuden. Im Januar bis Maerz liegt Eis oder Schnee auf dem Wasser; in zwei Februarbildern (5. und 19. Februar) liegt der Schatten eines Fachwerks auf dem Eis; von April bis November offenes Wasser, im Herbst tiefblau, Ende Dezember wieder Eisflaeche mit Schnee. Himmel und Licht wechseln stark, einzelne Bilder sind diesig.

## Eigene Messungen
Versatz (ORB mit RANSAC, obere und untere 7 Prozent ausgeblendet; eigene Messung): von Bild zu Bild bei 22 von 23 Paaren messbar, x -5 bis +2 px, y -2 bis +2 px; gegen das Referenzbild bei 22 von 23 messbar, x -1 bis +3 px, y -0 bis +7 px. Referenzbild ist das Bild vom 2025-05-14 (UTC-Zeit 17:00:04). Helligkeit ebenfalls eigene Messung. Status passend heisst: Versatz gegen das Referenzbild hoechstens 40 Pixel in x und y; 23 von 24 Bildern sind passend, 1 bedingt (Versatz ueber 40 Pixel oder nicht messbar). Bedingte Bilder: 2025-12-10.

## Auswahl und Luecken
Zieltage alle 14 Tage vom 2025-01-08 bis 2025-12-24 (UTC-Datum des Bildes), je Zieltag das Bild, dessen UTC-Zeit im Fenster 17:00 bis 18:59 UTC liegt (die Ortszeit je Bild steht in der tafel-Datei). Zwei Zieltage sind nicht geliefert, weil das Bild fast einfarbig grau ist und nichts erkennen laesst. Nicht geliefert (Zieltage): 2025-03-05, 2025-11-26.

## Grenzen
Das Fachwerk im Vordergrund der Februarbilder habe ich nicht benannt; ob es eine Bruecke ist, steht in keiner Quelle, die ich gelesen habe. Nur ein Jahr (2025). Alle Zahlen zu Versatz und Helligkeit sind eigene Messungen; Pegel- und Abflusswerte gehoeren zu dieser Reihe nicht. Die Dateiliste nennt zu jedem Bild eine Dateigroesse (fs), die von der Groesse der geladenen Datei abweicht; beide Werte stehen im INDEX beziehungsweise in belege/nims_listfiles_auswahl_stil.json.
