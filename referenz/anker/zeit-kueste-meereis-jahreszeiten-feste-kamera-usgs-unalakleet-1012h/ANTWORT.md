# Kueste mit Meereis, Strand und Schnee ueber ein Jahr: USGS-Kamera Unalakleet, Alaska (Runde 1012h)

41 Originalbilder (JPEG, 2048×1536), hoechstens eine Aufnahme je Woche von April 2023 bis Maerz 2024, jeweils nahe 12:00 Ortszeit (Alaska). Quelle: USGS-NIMS-Kamera AK_Unalakleet_C1 (API https://api.waterdata.usgs.gov/nims/v0, Dateiliste listFiles, Bildverzeichnis overlayDir). Gesamtgroesse 7.7 MB.

Rechtslage: Die Bilder sind von USGS-NIMS-Kameras (Bilddatenbank des US Geological Survey) und tragen den USGS-Aufdruck. Die USGS-Seite „Copyrights and Credits“ (Kopie in belege/usgs_copyrights_and_credits.txt, abgerufen 2026-12-10) sagt, von USGS erzeugte Daten und Informationen gelten als US Public Domain; Ausnahmen sind fremde Bilder, die ausdruecklich als urheberrechtlich geschuetzt gekennzeichnet sind. Die USGS-Medienseite zu einer HIVIS-Kamera (belege/usgs_hivis_kamera_mediaseite_public_domain.txt) fuehrt „Public Domain“. Eine Angabe je einzelner Kamera oder je Bild gibt NIMS nicht; einen Urheberrechtsvermerk habe ich weder in den Kameradaten (belege/nims_kamera_*.json) noch in den Bildern gefunden. Im INDEX steht deshalb PD (US-Regierungswerk). Das USGS-Zeichen im Bild ist eine Marke und darf nicht als Hinweis auf eine Billigung verwendet werden.



## Was die Reihe zeigt (Sichtung im Kontaktbogen)
Blick auf die Kueste der Beringsee bei Unalakleet (Kamera 1 des Projekts „Evaluation of coastal change, sea-ice dynamics, beach slope“). Im April liegt Meereis vor dem Strand mit Schneewall; im Mai bricht das Eis auf (Schollen, Schneereste am Ufer); im Sommer offenes Wasser und schneefreier Strand mit Treibholz; im Oktober und bis Mitte November Schnee am Strand bei noch offenem Wasser; ab Ende November bis Maerz 2024 ist das Meer zugefroren und der Strand verschneit (einige Winterbilder haben einen blauen Farbstich, vermutlich Weissabgleich im Daemmerlicht; nicht geprueft). Koordinaten laut NIMS 63.875909 N, -160.7955352 E.

## Eigene Messungen
Versatz (ORB mit RANSAC, obere und untere 7 Prozent ausgeblendet; eigene Messung): von Bild zu Bild bei 38 von 40 Paaren messbar, x -1 bis +1 px, y -0 bis +1 px; gegen das Referenzbild bei 39 von 40 messbar, x -1 bis +1 px, y -1 bis +0 px. Referenzbild ist das Bild vom 2023-09-13 (UTC-Zeit 20:00:19). Helligkeit ebenfalls eigene Messung. Status passend heisst: Versatz gegen das Referenzbild hoechstens 40 Pixel in x und y; 40 von 41 Bildern sind passend, 1 bedingt (Versatz ueber 40 Pixel oder nicht messbar, meist wegen wenig Merkmalen bei Schnee, Dunst oder Wasser).

## Auswahl und Luecken
Zieltage woechentlich ab 5. April 2023 bis 27. Maerz 2024 (52); fuer die Zieltage 24. Mai bis 19. Juli 2023 gibt es kein Bild in der Dateiliste (neun Zieltage), 43 Bilder wurden geladen; zwei Nachtbilder (30. August 2023 mit dunklem Bild, 27. September) habe ich nicht genommen, geliefert sind 41 Bilder.

## Grenzen
Das Bild ist 2048×1536 gross. Die Zeit im Aufdruck habe ich nicht gegen die Dateizeit geprueft; massgeblich ist der UTC-Zeitstempel im Dateinamen. Gedruckte Messwerte (Pegel, Abfluss) gehoeren zu dieser Reihe nicht; alle Zahlen zu Versatz und Helligkeit sind eigene Messungen. Die Dateiliste nennt zu jedem Bild eine Dateigroesse (fs), die von der Groesse der geladenen Datei abweicht; beide Werte stehen im INDEX beziehungsweise in belege/nims_listfiles_auswahl_unac1.json.
