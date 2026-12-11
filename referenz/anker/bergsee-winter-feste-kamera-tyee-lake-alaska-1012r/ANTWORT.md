# Bergsee im Winter mit fester Kamera: Tyee Lake bei Wrangell, Alaska (1012r)

24 Originalbilder (JPEG, je 1296x960 Pixel, zusammen 3,3 MB) der USGS-NIMS-Kamera AK_Tyee_Lake_Outlet_near_Wrangell, Messstelle 15019990 (56,1996 N, 131,5084 W): ein See zwischen steilen Berghaengen, aufgenommen vom Ausfluss aus immer demselben Blick. Zeitraum 1. November 2023 bis 17. Mai 2024, je ein Bild pro Aufnahmetag gegen 11:00 Uhr (AKST) bzw. 12:00 Uhr (AKDT) Ortszeit. Die Reihe zeigt den ganzen Winter: offenes Wasser im November, Zufrieren zwischen dem 13. und 20. Januar 2024, geschlossene Eisdecke mit Schnee von Februar bis Mitte April, Aufbrechen ab Ende April, offenes Wasser im Mai.

Kamera-Seite: https://api.waterdata.usgs.gov/nims/v0/cameras?camId=AK_Tyee_Lake_Outlet_near_Wrangell (Kopie in belege/nims_kamera_tyee_lake_1012r.json). Bilder: https://usgs-nims-images.s3.amazonaws.com/overlay/AK_Tyee_Lake_Outlet_near_Wrangell/ (Dateinamen siehe INDEX.csv).

## Rechtslage

Rechtsgrundlage ist der USGS-Satz auf der Seite "Copyrights and Credits" (Kopie in belege/usgs_copyrights_and_credits.txt, aus 1012h): "USGS-authored or produced data and information are considered to be in the U.S. Public Domain". Vorbehalt wie bei den frueheren USGS-Lieferungen (1012h, 1012q): Dieselbe Seite sagt auch "not all information, illustrations, or photographs on our site are" gemeinfrei, und NIMS gibt keine Angabe je Kamera oder Bild. Im INDEX steht deshalb "Public domain" mit diesem Vorbehalt. Das USGS-Zeichen im Bild ist eine Marke.

## Was die Reihe zeigt (Sichtung im Kontaktbogen belege/kontaktbogen_tyee_lake_1012r.jpg und in Einzelansichten)

Blick ueber den See auf eine steile, verschneite Bergflanke; links im Vordergrund ein Holzsteg mit Tonne, rechts das Dach einer Huette, in der Mitte eine Tanne. Der Seezustand (eigene Sichtung, Einzelwerte in tafel_bergsee-winter-tyee-lake-1012r.csv):

- 01.11. und 06.11.2023: offenes Wasser, kein Schnee am Ufer. 18.11.2023: offen, Neuschnee an Ufer und Hang.
- 13.01.2024: offenes Wasser, Gegenlicht. 17.01.: offen, Gegenlicht. 18.01.: Eisschollen und Eisflaechen auf dem Wasser. 19.01.: Eisdecke mit Rissen, Schnee darauf. 20.01.: ganze Flaeche weiss mit Schnee auf dem Eis.
- 07.02. bis 28.03.2024: geschlossene weisse Eisdecke mit Schnee; im Vordergrund geht der Schnee auf dem Dach zurueck (grosse Schneelast Anfang Februar, Dach ab Mitte Maerz weitgehend aper).
- 04.04. bis 17.04.: Eisflaeche hell, Randbereich wird dunkler. 23.04.: Eisflaeche grau, Wasser am Rand. 29.04.: Aufbruch, dunkles Wasser mit Resteisfeld am rechten Ufer.
- 05.05., 11.05., 17.05.2024: offenes Wasser; Schnee nur noch auf den hoeheren Flanken.

## Eigene Messungen (alle als eigene Messung gekennzeichnet)

Helligkeit (Graustufen 0 bis 255, Zeilen 100 bis 760 von 960 ohne Aufdruckbaender): Mittel der 24 Bilder 91,4 bis 121,3 (Median 102,6); Anteil ueberbelichteter Pixel (Wert 250 oder mehr) 0,0 bis 18,0 Prozent (Median 9,8 Prozent), hoch bei Schnee und Eis im Gegenlicht.

Blick (ORB-Merkmale mit RANSAC, nur Zeilen 50 bis 800 von 960, also ohne Aufdruck; Versatz gegen das vorige Bild der Reihe, Schnitt bei Schnee und Wasser auf festen Merkmalen wie Fels, Steg und Huette):
- Versatz von Bild zu Bild: dx -6,9 bis +12,4 Pixel, dy -12,1 bis +3,6 Pixel bei 1296 Pixel Breite; Massstabsaenderung hoechstens 0,7 Prozent.
- Aufsummiert gegen das erste Bild: dx -6,2 bis +5,9 Pixel, dy -6,8 bis 0,0 Pixel (hoechstens 0,5 Prozent der Bildbreite).
- Mindestens 119 Treffer je Schritt. Zwischen 18.11.2023 und 13.01.2024 findet ORB direkt nur 5 Treffer (Nebel, Neuschnee), deshalb ist dieser Schritt ueber Zwischenbilder gemessen (steht im INDEX bei 13.01.2024, belege/blick_kette_eigene_messung.json).
- Sichtung: Bergkante, Steg, Tonne, Tanne und Huette bleiben in allen 24 Bildern an gleicher Stelle; gleicher Blick. Die kleinen Spruenge (um 12 Pixel am 26.02. und 16.03.2024) fallen mit Schneelast oder Tauwetter an der Kamerahalterung zusammen; das ist eine Vermutung, keine Angabe der Quelle.

## Wichtige Grenze: Stillstand der Kamera

Die Kamera meldet ueber Satellit einmal am Tag (laut Kamerabeschreibung gegen 19:00 UTC). Die Dateiliste nennt fuer den Zeitraum 1.11.2023 bis 20.5.2024 an allen 202 Tagen eine abrufbare Datei, aber nur 96 verschiedene Bilder: an 106 der Tage wiederholt sich ein frueheres Bild, waehrend nur der eingeblendete Zeitaufdruck weiterlaeuft (eigene Messung, belege/stillstand_gruppen_eigene_messung.json). Grosse Bloecke:
- 18.11.2023 bis 08.01.2024 (52 Tage): immer dasselbe Bild. Das Zufrieren vor Mitte Januar und der erste Schnee im Dezember sind deshalb nicht dokumentiert. Das Bild vom 18.11.2023 ist das letzte echte Bild vor dem Block.
- 20.01. bis 06.02.2024 (18 Tage): immer dasselbe wiederholte Bild.
- 10. bis 15.03.2024 (6 Tage): dunkles Bild (mittlere Helligkeit 30 von 255, eigene Messung), nicht geliefert.
- Kuerzere Wiederholungen von 2 bis 6 Tagen (zum Beispiel 06. bis 10.11.2023, 13. bis 17.11.2023, 13. bis 16.01.2024, 07. bis 12.02.2024).
Von den wiederholten Bildern vom 18.11.2023 bis 08.01.2024 und vom 20.01. bis 06.02.2024 ist nur der erste Tag je Block genommen (18.11.2023 bzw. 20.01.2024). Allgemein gilt: die gelieferten Bilder sind je der erste Tag eines Blocks, also das Bild mit dem plausibelsten Aufnahmetag. Sicher datierbar ist ein Bild nur, wenn es sich vom Vortag unterscheidet; beim ersten Tag eines Blocks nehmen wir den Zeitaufdruck als Aufnahmezeit. Die Reihenfolge Offen, Eisschollen, Eisdecke, Aufbruch ist in sich stimmig (Januar 9 bis 13 und 17 bis 20 sind je Tag eigene Bilder).

## Verfuegbarkeit und andere Winter

Zeitraum der Kamera: 02.11.2022 bis 23.11.2026 (belege/verfuegbarkeit_alle_30_tage_tyee.txt, belege/nims_listfiles_alle_2022-11_bis_2026-11_tyee.json). Andere Winter sind schlechter: Winter 2022/23 hat viele Bilder mit beschlagener Linse oder Gegenlicht (Sichtung). Fuer die Winter 2024/25 und 2025/26 nennt die Dateiliste nur wenige Dateien (Dezember 2024 und Januar 2025 je 3, November 2025 4, Dezember 2025 21, Januar 2026 10, Februar 2026 12, Maerz 2026 20 Eintraege), und die HEAD-Stichproben vom 21.12.2024, 20.01.2025, 21.03.2025, 16.12.2025, 15.01.2026, 14.02.2026 und 16.03.2026 fanden keine abrufbare Datei. Deshalb enthaelt die Lieferung nur den Winter 2023/24.

## Grenzen

- Einmal pro Tag, kein dichter Zeitraffer; Wiederholungen siehe oben.
- Gegenlicht und Linsenflecken in einigen Bildern (17.01., 07.02., 13.02.2024); Dunst am 06.11.2023.
- Eine Huette und ein Steg im Vordergrund; die Seehoehe liegt nicht als gedruckte Zahl vor und ist hier nicht genannt.
