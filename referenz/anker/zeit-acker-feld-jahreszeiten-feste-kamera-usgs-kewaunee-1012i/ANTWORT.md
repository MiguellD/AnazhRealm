# Ein Acker im Jahreslauf: USGS-Kamera am Feldrand nahe Kewaunee, Wisconsin (Discovery Farms, Runde 1012i)

24 Originalbilder (JPEG, 1920×1080 Pixel), eine Aufnahme alle zwei Wochen aus dem Jahr 2026. Quelle: USGS-NIMS-Kamera WI_KD1_FIELD (API https://api.waterdata.usgs.gov/nims/v0, Dateiliste listFiles, Bildverzeichnis overlayDir). Gesamtgroesse 6.1 MB.

Rechtslage: Die Bilder sind von USGS-NIMS-Kameras (Bilddatenbank des US Geological Survey). Die USGS-Seite „Copyrights and Credits“ (Kopie in belege/usgs_copyrights_and_credits.txt, abgerufen 2026-12-10) sagt, von USGS erzeugte Daten und Informationen gelten als US Public Domain; Ausnahmen sind fremde Bilder, die ausdruecklich als urheberrechtlich geschuetzt gekennzeichnet sind. Die USGS-Medienseite zu einer HIVIS-Kamera (belege/usgs_hivis_kamera_mediaseite_public_domain.txt) fuehrt „Public Domain“. Eine Angabe je einzelner Kamera oder je Bild gibt NIMS nicht; einen Urheberrechtsvermerk habe ich weder in den Kameradaten (belege/nims_kamera_*.json) noch in den Bildern gefunden. Im INDEX steht deshalb PD (US-Regierungswerk). Das USGS-Zeichen im Bild, wo es steht, ist eine Marke und darf nicht als Hinweis auf eine Billigung verwendet werden.

Zeitangabe: Massgeblich ist der UTC-Zeitstempel im Dateinamen. Der Zeitaufdruck im Bild kann Standardzeit zeigen, nicht Sommerzeit (in Runde 1012h bei Sea Bright und Reynolds Channel gesichtet; bei den Kameras dieser Runde habe ich es nicht einzeln geprueft). Meine Umrechnung nach Ortszeit (mit Sommerzeit, Zeitzone laut Kameraliste) kann deshalb um eine Stunde vom Aufdruck abweichen.

## Was die Reihe zeigt (Sichtung im Kontaktbogen)
Weite Flaeche mit Horizont und einer Baumgruppe rechts. Januar bis Maerz Schnee auf kahlem Boden, im Maerz und April Feldboden ohne Schnee mit einer Wasserflaeche (1. April), ab Mai gruener Bewuchs, der den Sommer ueber gruen bleibt; im Bild vom 16. September ist der untere Bildteil dunkelbraun und kahl. Danach wieder gruen.

## Eigene Messungen
Versatz (ORB mit RANSAC, obere und untere 7 Prozent ausgeblendet; eigene Messung): von Bild zu Bild bei 23 von 23 Paaren messbar, x -2 bis +1 px, y -2 bis +2 px; gegen das Referenzbild bei 23 von 23 messbar, x -0 bis +2 px, y -0 bis +1 px. Referenzbild ist das Bild vom 2026-06-24 (UTC-Zeit 17:00:02). Helligkeit ebenfalls eigene Messung. Status passend heisst: Versatz gegen das Referenzbild hoechstens 40 Pixel in x und y; 24 von 24 Bildern sind passend, 0 bedingt (Versatz ueber 40 Pixel oder nicht messbar). Bedingte Bilder: keine.

## Auswahl und Luecken
Zieltage alle 14 Tage vom 2026-01-07 bis 2026-11-25 (UTC-Datum des Bildes), je Zieltag das Bild, dessen UTC-Zeit im Fenster 17:00 bis 18:59 UTC liegt (die Ortszeit je Bild steht in der tafel-Datei). Alle Zieltage mit Bild sind geliefert, ohne Auslassung.

## Grenzen
Welche Frucht auf dem Feld steht, nennt keine Quelle, die ich gelesen habe; ich benenne sie nicht. Nur ein Jahr (2026). Alle Bilder liegen praktisch deckungsgleich (Versatz hoechstens 2 Pixel). Alle Zahlen zu Versatz und Helligkeit sind eigene Messungen; Pegel- und Abflusswerte gehoeren zu dieser Reihe nicht. Die Dateiliste nennt zu jedem Bild eine Dateigroesse (fs), die von der Groesse der geladenen Datei abweicht; beide Werte stehen im INDEX beziehungsweise in belege/nims_listfiles_auswahl_kd126.json.
