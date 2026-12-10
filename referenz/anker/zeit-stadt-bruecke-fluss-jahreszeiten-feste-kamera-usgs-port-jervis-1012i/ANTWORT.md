# Eine Kleinstadt mit Stahlbruecke im Jahreslauf: USGS-Kamera am Delaware River bei Port Jervis, New York (Runde 1012i)

24 Originalbilder (JPEG, 1920×1080 Pixel), eine Aufnahme alle zwei Wochen aus dem Jahr 2026. Quelle: USGS-NIMS-Kamera NY_Delaware_River_at_Port_Jervis (API https://api.waterdata.usgs.gov/nims/v0, Dateiliste listFiles, Bildverzeichnis overlayDir). Gesamtgroesse 5.8 MB.

Rechtslage: Die Bilder sind von USGS-NIMS-Kameras (Bilddatenbank des US Geological Survey). Die USGS-Seite „Copyrights and Credits“ (Kopie in belege/usgs_copyrights_and_credits.txt, abgerufen 2026-12-10) sagt, von USGS erzeugte Daten und Informationen gelten als US Public Domain; Ausnahmen sind fremde Bilder, die ausdruecklich als urheberrechtlich geschuetzt gekennzeichnet sind. Die USGS-Medienseite zu einer HIVIS-Kamera (belege/usgs_hivis_kamera_mediaseite_public_domain.txt) fuehrt „Public Domain“. Eine Angabe je einzelner Kamera oder je Bild gibt NIMS nicht; einen Urheberrechtsvermerk habe ich weder in den Kameradaten (belege/nims_kamera_*.json) noch in den Bildern gefunden. Im INDEX steht deshalb PD (US-Regierungswerk). Das USGS-Zeichen im Bild, wo es steht, ist eine Marke und darf nicht als Hinweis auf eine Billigung verwendet werden.

Zeitangabe: Massgeblich ist der UTC-Zeitstempel im Dateinamen. Der Zeitaufdruck im Bild kann Standardzeit zeigen, nicht Sommerzeit (in Runde 1012h bei Sea Bright und Reynolds Channel gesichtet; bei den Kameras dieser Runde habe ich es nicht einzeln geprueft). Meine Umrechnung nach Ortszeit (mit Sommerzeit, Zeitzone laut Kameraliste) kann deshalb um eine Stunde vom Aufdruck abweichen.

## Was die Reihe zeigt (Sichtung im Kontaktbogen)
Eine gruene Stahlfachwerkbruecke fuehrt ueber den Fluss; dahinter ein bewaldeter Hang und einzelne Haeuser. Im Januar Eis auf dem Fluss; die Bilder vom 4. und 18. Februar und vom 4. Maerz zeigen einen anderen, naeheren Ausschnitt (Eisschollen, die Bruecke ist am Rand oder nicht im Bild), danach wieder der gewohnte Ausschnitt. Laub treibt im April und Mai aus, ab Juni belaubt, im Herbst Laubfaerbung, im November kahl. Im Vordergrund links wachsen Zweige ins Bild.

## Eigene Messungen
Versatz (ORB mit RANSAC, obere und untere 7 Prozent ausgeblendet; eigene Messung): von Bild zu Bild bei 22 von 23 Paaren messbar, x -3 bis +707 px, y -5 bis +160 px; gegen das Referenzbild bei 20 von 23 messbar, x -4 bis +4 px, y +2 bis +5 px. Referenzbild ist das Bild vom 2026-06-10 (UTC-Zeit 16:00:06). Helligkeit ebenfalls eigene Messung. Status passend heisst: Versatz gegen das Referenzbild hoechstens 40 Pixel in x und y; 21 von 24 Bildern sind passend, 3 bedingt (Versatz ueber 40 Pixel oder nicht messbar). Bedingte Bilder: 2026-02-04, 2026-02-18, 2026-03-04.

## Auswahl und Luecken
Zieltage alle 14 Tage vom 2026-01-07 bis 2026-11-25 (UTC-Datum des Bildes), je Zieltag das Bild, dessen UTC-Zeit im Fenster 16:00 bis 17:59 UTC liegt (die Ortszeit je Bild steht in der tafel-Datei). Alle Zieltage mit Bild sind geliefert; die abweichenden Ausschnitte stehen als bedingt im INDEX.

## Grenzen
Nur ein Jahr (2026). Die Reihe 2025 derselben Kamera ist nicht geliefert (Kamera im Mai 2025 neu ausgerichtet). Der Versatz von Bild zu Bild misst bis zu 707 Pixel, und zwar beim Wechsel vom 4. zum 18. Maerz (Rueckkehr zum gewohnten Ausschnitt). Alle Zahlen zu Versatz und Helligkeit sind eigene Messungen; Pegel- und Abflusswerte gehoeren zu dieser Reihe nicht. Die Dateiliste nennt zu jedem Bild eine Dateigroesse (fs), die von der Groesse der geladenen Datei abweicht; beide Werte stehen im INDEX beziehungsweise in belege/nims_listfiles_auswahl_pjer26.json.
