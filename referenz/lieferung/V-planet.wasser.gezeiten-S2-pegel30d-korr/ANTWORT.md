# Punkt 10 — Gezeiten-Pegel 30 Tage, NOAA-Station Anchorage 9455920 (Alexandria, 09.12.2026; Korrektur 09.12.2026 siehe unten)

**Ergebnis: gefunden.**

- **Station:** NOAA CO-OPS 9455920 Anchorage, AK (lat 61.2375, lng -149.8904 laut Stations-JSON). Tidenhub laut NOAA-Datums: Great Diurnal Range (GT) 8.889 m laut NOAA-Datums (Epoche 1983-2001).
- **Zeitraum:** 01.03.2025 00:00 bis 30.03.2025 23:54 GMT, 6-Minuten-Takt, verifizierte Werte (Qualität „v“). Die API liefert 6-Minuten-Daten höchstens für 1 Monat je Abfrage; 30 Tage passen in eine Abfrage, es wurde nichts geschnitten.
- **Rohdateien (unverändert, CSV wie geliefert):**
  - `9455920_water_level_6min_20250301-20250330.csv` (279582 Byte): Pegel in Meter über MLLW, GMT. Spalten: Date Time, Water Level, Sigma, O or I (for verified), F, R, L, Quality.
  - `9455920_predictions_hilo_20250301-20250330.csv` (2933 Byte): vorhergesagte Hoch- und Niedrigwasser (Type H/L), Meter über MLLW, GMT.
  - `9455920_datums_mdapi.json` (2220 Byte): Bezugshöhen der Station (MHHW, MLLW, GT, MN usw.) in Meter über Stationsnull, wie geliefert.
- **Abruf-URLs** (abgerufen 09.12.2026, 13:57:56 bis 13:58:00 Uhr Zürich):
  - https://api.tidesandcurrents.noaa.gov/api/prod/datagetter?begin_date=20250301&end_date=20250330&station=9455920&product=water_level&datum=MLLW&time_zone=gmt&units=metric&application=Alexandria_AnazhRealm&format=csv
  - https://api.tidesandcurrents.noaa.gov/api/prod/datagetter?begin_date=20250301&end_date=20250330&station=9455920&product=predictions&interval=hilo&datum=MLLW&time_zone=gmt&units=metric&application=Alexandria_AnazhRealm&format=csv
  - https://api.tidesandcurrents.noaa.gov/mdapi/prod/webapi/stations/9455920/datums.json?units=metric (das Produkt „datums“ der Daten-API meldet, es sei dort nicht mehr verfügbar; die mdapi-URL steht in der mdapi-Dokumentation)
- **Lizenz:** gemeinfrei (NOAA). Wortlaut der Seite https://tidesandcurrents.noaa.gov/disclaimers.html: „The information on government servers are in the public domain, unless specifically annotated otherwise, and may be used freely by the public.“
- **Gedruckte Kennwerte (Tafel):** die Datums-Werte der Station wie im JSON geliefert (GT, MN, MHHW, MHW, MSL, MLW, MLLW, DHQ, DLQ, HWI, LWI) sowie die Datenlängen-Grenzen aus der API-Dokumentation.
- **Belege:** Disclaimer-Seite, Stations-Startseite, API- und mdapi-Dokumentation, Stations-JSON.

**Korrektur (09.12.2026):** Die Ortsangabe „Cook Inlet“ stammte aus dem Gedächtnis und ist gestrichen. Ort nur noch laut Stations-JSON: „name“: „Anchorage“, „state“: „AK“, lat 61.2375, lng -149.8904. Rohdateien und Tafel sind unverändert.
