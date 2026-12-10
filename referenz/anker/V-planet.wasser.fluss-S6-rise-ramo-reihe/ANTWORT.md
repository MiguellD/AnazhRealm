# V-planet.wasser.fluss-S6-rise-ramo-reihe

Stand 10.12.2026 (Zürich), Runde 9.

RISE-Datenfreigabe der USGS (DOI 10.5066/P92QS4YE): Ausgewertet wurde die CSV-Datei 01387998_RamapoAboveDamAtPomptonLakesNJ.csv (11656 Zeilen, 2019-09-04 bis 2021-03-01). Die Bilder der Freigabe liegen in 7z-Archiven (0,2 bis 26 GB), die ich von hier nicht laden konnte (die Download-Adresse des ScienceBase-Managers lieferte eine HTML-Seite statt des Archivs, der S3-Behälter antwortete 403). Dieselben Kamerabilder mit identischem Zeitstempel liegen aber im öffentlichen HIVIS-Behälter der USGS (Kamera NJ_Ramapo_River_above_dam_at_Pompton_Lakes); daraus sind 10 Bilder gewählt, gleichmässig über den Wertebereich des Pegels (10.08 bis 11.47 ft) bei Tageslicht (14 bis 19 Uhr UTC), höchstens zwei je Monat. Zu jedem Bild stehen die Werte der CSV-Zeile (Abfluss, Pegel, Wassertemperatur, jeweils mit Qualitätscode; A heisst approved).
Der Ramapo oberhalb des Wehrs hat in der Freigabe nur den Pegel, keinen Abfluss.
Grenzen: Die Bildgleichheit zwischen HIVIS-Bild und dem Bild im 7z-Archiv ist nicht per Hash geprüft (gleiche Kamera, gleiche Sekunde im Dateinamen). Die Wetterspalten der Freigabe (Wind, Temperatur, Niederschlag) stammen laut Metadaten aus Meteostat und werden hier nicht verwendet, weil die Lizenz von Meteostat nicht in die erlaubte Liste fällt.
