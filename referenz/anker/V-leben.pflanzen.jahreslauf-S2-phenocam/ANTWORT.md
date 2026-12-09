# V-leben.pflanzen.jahreslauf-S2-phenocam (Rang 3)

Geliefert: 52 Mittagsbilder der PhenoCam **harvard** (EMS-Turm, Harvard Forest, Petersham MA; Laubmischwald DB/EN, Hauptarten laut Site-Seite Quercus rubra, Acer rubrum, Pinus strobus), ein Bild je Woche über das Jahr 2023 (Wochenraster ab 01.01.2023, je Sonntag; dreimal ein Nachbartag, weil am Soll-Tag kein Mittagsbild 11-12 Uhr vorlag: 20.01. statt 22.01., 11.09. statt 10.09., 30.10. statt 29.10.). Originaldateien unverändert (1296 x 960 px).

- FOLGE.csv: Zeitstempel = `datetime_original` aus der .meta-Datei der Kamera (EST, UTC-5, wie geliefert), alle .meta in belege/meta/. Der Bildaufdruck oben links zeigt eine eigene Kamerazeit, die um Sekunden abweicht (z. B. 09.04.: Aufdruck 11:59:38, Metadatum 11:59:06).
- PHASEN.csv: die von PhenoCam katalogisierten GCC-Übergangsdaten 2023 (rising/falling, transition_10/25/50) wie geliefert, keine eigene Zuordnung.
- GCC-Zeitreihe unverändert in daten/: harvard_DB_1000_1day.csv, harvard_DB_1000_3day.csv, dazu die beiden transition_dates-Dateien; Quell-URLs in daten/QUELLEN.txt.
- INDEX.csv mass: midday_gcc und gcc_90 des Tages aus harvard_DB_1000_1day.csv, nur wo die Datei dort als midday_filename steht (51 von 52; Bild 39 nicht, dort Vermerk).
- Status: 50 passt, 2 eingeschraenkt (23 Regentropfen auf der Optik, 27 Dunst). Bei mehreren Bildern ein dunkler Fleck auf der Optik oben Mitte; Referenztafel und Halterung immer unten rechts im Bild.

**Lizenzvorbehalt (Entscheid Koordi):** Die Fair-Use-Seite (Stand 3 March 2026) sagt CC BY 4.0 für Archivbilder und Daten, für Datensatz v3.0 (2000-2023) "and associated camera imagery" ebenfalls CC BY. Die Site-Metadatei harvard_meta.txt (last_updated 2026-12-09) trägt aber noch den Alttext "for non-commercial scientific and educational purposes" (wörtlich in belege/LIZENZ_WOERTLICH.txt). Nach der Regel "die strengste gilt" wären die Bilder ausgeschlossen; ich halte den Metadatei-Text für veraltet, entscheide das aber nicht selbst.

Lücken: keine gedruckte Zahl am einzelnen Bild ausser den GCC-Tageswerten; Einheiten von MAT_site und MAP_site nicht gedruckt.
