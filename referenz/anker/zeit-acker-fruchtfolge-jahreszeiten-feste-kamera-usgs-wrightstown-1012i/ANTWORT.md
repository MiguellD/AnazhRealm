# Ein Acker im Jahreslauf mit Aussaat, Wachstum und Ernte: USGS-Kamera am Waterway 4 bei Wrightstown, Wisconsin (Runde 1012i)

21 Originalbilder (JPEG, 1920×1080 Pixel), eine Aufnahme alle zwei Wochen aus dem Jahr 2026. Quelle: USGS-NIMS-Kamera WI_GLRI_Waterway_Number_4_near_Wrightstown_FIELD (API https://api.waterdata.usgs.gov/nims/v0, Dateiliste listFiles, Bildverzeichnis overlayDir). Gesamtgroesse 8.2 MB.

Rechtslage: Die Bilder sind von USGS-NIMS-Kameras (Bilddatenbank des US Geological Survey). Die USGS-Seite „Copyrights and Credits“ (Kopie in belege/usgs_copyrights_and_credits.txt, abgerufen 2026-12-10) sagt, von USGS erzeugte Daten und Informationen gelten als US Public Domain; Ausnahmen sind fremde Bilder, die ausdruecklich als urheberrechtlich geschuetzt gekennzeichnet sind. Die USGS-Medienseite zu einer HIVIS-Kamera (belege/usgs_hivis_kamera_mediaseite_public_domain.txt) fuehrt „Public Domain“. Eine Angabe je einzelner Kamera oder je Bild gibt NIMS nicht; einen Urheberrechtsvermerk habe ich weder in den Kameradaten (belege/nims_kamera_*.json) noch in den Bildern gefunden. Im INDEX steht deshalb PD (US-Regierungswerk). Das USGS-Zeichen im Bild, wo es steht, ist eine Marke und darf nicht als Hinweis auf eine Billigung verwendet werden.

Zeitangabe: Massgeblich ist der UTC-Zeitstempel im Dateinamen. Der Zeitaufdruck im Bild kann Standardzeit zeigen, nicht Sommerzeit (in Runde 1012h bei Sea Bright und Reynolds Channel gesichtet; bei den Kameras dieser Runde habe ich es nicht einzeln geprueft). Meine Umrechnung nach Ortszeit (mit Sommerzeit, Zeitzone laut Kameraliste) kann deshalb um eine Stunde vom Aufdruck abweichen.

## Was die Reihe zeigt (Sichtung im Kontaktbogen)
Weitwinkelblick ueber einen Acker, unten ein Grasstreifen. Januar und Februar Schnee, im Maerz und April nackter, nasser Boden mit Wasserlaufspuren, Mai braun mit Furchen und gruenem Streifen unten, ab Juni gruene Pflanzen, die bis in den August hoch wachsen; im September wieder nackter brauner Boden, ab Ende September bis Oktober frisch gruene Saat. Die Aenderung des Zustands ist deutlich und regelmaessig sichtbar.

## Eigene Messungen
Versatz (ORB mit RANSAC, obere und untere 7 Prozent ausgeblendet; eigene Messung): von Bild zu Bild bei 19 von 20 Paaren messbar, x -0 bis +0 px, y -0 bis +0 px; gegen das Referenzbild bei 18 von 20 messbar, x -2 bis +0 px, y -3 bis +0 px. Referenzbild ist das Bild vom 2026-06-10 (UTC-Zeit 17:00:03). Helligkeit ebenfalls eigene Messung. Status passend heisst: Versatz gegen das Referenzbild hoechstens 40 Pixel in x und y; 19 von 21 Bildern sind passend, 2 bedingt (Versatz ueber 40 Pixel oder nicht messbar). Bedingte Bilder: 2026-01-07, 2026-02-04.

## Auswahl und Luecken
Zieltage alle 14 Tage vom 2026-01-07 bis 2026-10-28 (UTC-Datum des Bildes), je Zieltag das Bild, dessen UTC-Zeit im Fenster 17:00 bis 18:59 UTC liegt (die Ortszeit je Bild steht in der tafel-Datei). Ein Zieltag ist nicht geliefert, weil das Bild einheitlich weiss ist (Schnee oder Nebel, nichts erkennbar). Fuer zwei Zieltage im November gibt es kein Bild. Nicht geliefert (Zieltage): 2026-03-18.

## Grenzen
Welche Frucht auf dem Feld steht, nennt keine Quelle, die ich gelesen habe; ich benenne sie nicht. Nur ein Jahr (2026). Die Kamera ist praktisch unbewegt (Versatz hoechstens 3 Pixel). Alle Zahlen zu Versatz und Helligkeit sind eigene Messungen; Pegel- und Abflusswerte gehoeren zu dieser Reihe nicht. Die Dateiliste nennt zu jedem Bild eine Dateigroesse (fs), die von der Groesse der geladenen Datei abweicht; beide Werte stehen im INDEX beziehungsweise in belege/nims_listfiles_auswahl_glri426.json.
