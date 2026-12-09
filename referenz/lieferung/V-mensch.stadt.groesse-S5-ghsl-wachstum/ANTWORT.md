# Punkt 15 — GHSL-Bebauungsfläche einer Metropole 1975–2020: Dhaka, Bangladesch (Alexandria, 09.12.2026)

**Ergebnis: gefunden.** Werte je Epoche und ein Rasterbild je Epoche liegen vor. Gedruckte Werte für Dhaka selbst stehen im Bericht nicht (Suchweg-Zeile); die Tafel hat die gedruckten Definitionen.

- **Metropole:** Urban Centre „Dhaka“, Land „Bangladesh“, ID_UC_G0 = 6090 (Spalten ID_UC_G0, GC_UCN_MAI_2025, GC_CNT_GAD_2025 der CSV).
- **Werte je Epoche (CSV wie geliefert):** Spalten GH_BUS_TOT_1975 bis GH_BUS_TOT_2020 (dazu 2025 und 2030), Einheit m2 laut Indikator-Dokumentation. Die CSV `GHS_UCDB_THEME_GHSL_GLOBE_R2024A.csv` (36098293 Byte, ISO-8859-1) liegt in der ZIP-Datei, so wie die Quelle sie ausliefert; die ZIP-Datei ist unverändert. Die Quelle liefert die Werte nur für alle Urban Centres zusammen; es wurde nichts geschnitten.
- **Rohdatei:** `GHS_UCDB_THEME_GHSL_GLOBE_R2024A_V1_2.zip` (80490852 Byte). Inhalt laut ZIP-Verzeichnis: CSV, GPKG, XLSX, Indikator-PDF, Bericht-PDF „Stats in the City – the GHSL Urban Centre Database 2025“, readme_V1_2.txt.
- **Rasterbild je Epoche (`raster/`):** GHS-BUILT-S R2023A, 100 m, Mollweide (EPSG:54009), Kachel R7_C27, je Epoche 1975, 1980, …, 2020 eine ZIP-Datei wie geliefert (GeoTIFF darin). Die Kachel enthält das ganze Umriss-Rechteck für Dhaka; die Kachel habe ich mit dem Kachel-Schema der Quelle (`GHSL_data_54009_shapefile.zip`) und dem Umriss-Rechteck aus der GPKG gewählt. Abfrage-URLs und Zeiten stehen in `raster/abruf_raster.txt`.
- **Abruf-URLs** (abgerufen 09.12.2026, ZIP 14:22:13 bis 14:23:17 Uhr Zürich; Verzeichnis laut JRC-Datenkatalog https://data.jrc.ec.europa.eu/dataset/1a338be6-7eaf-480c-9664-3a8ade88cbcd):
  - https://jeodpp.jrc.ec.europa.eu/ftp/jrc-opendata/GHSL/GHS_UCDB_GLOBE_R2024A/GHS_UCDB_THEME_GLOBE_R2024A/GHS_UCDB_THEME_GHSL_GLOBE_R2024A/V1-2/GHS_UCDB_THEME_GHSL_GLOBE_R2024A_V1_2.zip
  - Kachel-Schema: https://ghsl.jrc.ec.europa.eu/download/GHSL_data_54009_shapefile.zip (Weiterleitung auf human-settlement.emergency.copernicus.eu)
  - Der Server antwortete langsam; einige Verzeichnis-Abrufe brauchten mehrere Versuche.
- **Lizenz:** CC BY 4.0. Wortlaut FAQ https://human-settlement.emergency.copernicus.eu/faq.php: „The GHSL data are provided under the Creative Commons Attribution 4.0 International (CC BY 4.0) license.“ Datei copyright.txt im Verzeichnis: „Any copyright and/or sui generis right on the dataset is licensed under the Creative Commons Attribution 4.0 International (CC BY 4.0) licence“.
- **Tafel:** Einheit, Zeitabdeckung und Methode zu GH_BUS_TOT (Indikator-PDF S. 3), Definition Urban Centre (Bericht S. 13), Lizenz (Bericht S. 2, FAQ, copyright.txt), Kachel-Grenzen R7_C27.
