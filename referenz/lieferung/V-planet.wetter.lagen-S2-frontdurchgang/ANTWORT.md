# Punkt 11 — Frontdurchgang, MeteoSchweiz-10-Minuten-Werte, Sturmtief „Boelo“ 25.10.2026 (Alexandria, 09.12.2026)

**Ergebnis: teilweise.** Rohdaten und Lizenz sind vollständig. Gedruckte Kennwerte zum Frontdurchgang gibt es nur im MeteoSchweiz-Blog; dessen Inhalte sind urheberrechtlich geschützt, darum stehen sie nur als Suchweg in der Tafel.

- **Stationen (West nach Ost):** GVE Genève / Cointrin (411 m), BER Bern / Zollikofen (553 m), SMA Zürich / Fluntern (604 m), STG St. Gallen (776 m); Höhen und Koordinaten laut `ogd-smn_meta_stations.csv`.
- **Ereignis:** Kaltfront des Sturmtiefs „Boelo“ am Sonntag, 25.10.2026 (Datum laut MeteoSchweiz-Blog vom 26.10.2026, nur als Hinweis).
- **Zeitraum der Rohdateien:** 01.01.2026 00:00 bis 08.12.2026 23:50, Zeitstempel in UTC. Die Quelle liefert die 10-Minuten-Werte des laufenden Jahres nur als ganze Datei je Station („recent“); der 25.10.2026 liegt darin. Es wurde nichts geschnitten.
- **Rohdateien (unverändert, CSV wie geliefert, Trennzeichen Semikolon):**
  - `ogd-smn_gve_t_recent.csv` (6290793 Byte)
  - `ogd-smn_ber_t_recent.csv` (6703941 Byte)
  - `ogd-smn_sma_t_recent.csv` (6257422 Byte)
  - `ogd-smn_stg_t_recent.csv` (6591610 Byte)
  - `ogd-smn_meta_parameters.csv` und `ogd-smn_meta_stations.csv` (Metadaten, Kodierung ISO-8859-1 wie geliefert)
  - Wichtige Spalten laut Parameter-Datei: tre200s0 (Lufttemperatur 2 m, °C), prestas0 (Luftdruck QFE, hPa), pp0qffs0 (Druck QFF), fkl010z0 (Wind Zehnminutenmittel, m/s), fkl010z1 (Böenspitze, m/s), dkl010z0 (Windrichtung, °), rre150z0 (Niederschlag Zehnminutensumme, mm).
- **Abruf-URLs** (abgerufen 09.12.2026, 13:59:47 bis 13:59:56 Uhr Zürich):
  - https://data.geo.admin.ch/ch.meteoschweiz.ogd-smn/gve/ogd-smn_gve_t_recent.csv
  - https://data.geo.admin.ch/ch.meteoschweiz.ogd-smn/ber/ogd-smn_ber_t_recent.csv
  - https://data.geo.admin.ch/ch.meteoschweiz.ogd-smn/sma/ogd-smn_sma_t_recent.csv
  - https://data.geo.admin.ch/ch.meteoschweiz.ogd-smn/stg/ogd-smn_stg_t_recent.csv
  - https://data.geo.admin.ch/ch.meteoschweiz.ogd-smn/ogd-smn_meta_parameters.csv
  - https://data.geo.admin.ch/ch.meteoschweiz.ogd-smn/ogd-smn_meta_stations.csv
  - Die URLs stehen im STAC-Katalog https://data.geo.admin.ch/api/stac/v1/collections/ch.meteoschweiz.ogd-smn (Lizenzfeld dort: CC-BY).
- **Lizenz:** CC BY 4.0. Wortlaut https://opendatadocs.meteoswiss.ch/general/terms-of-use: „The 'Open Data' of MeteoSwiss are published accordingly under the Creative Commons Licence CC BY 4.0.“ Quellenangabe: „Quelle: MeteoSchweiz“.
- **Gedruckte Kennwerte (Tafel):** Stationsdaten (Höhe, Koordinaten) und Parameter-Definitionen aus den Metadaten-Dateien, Zählt = nein, weil keine Messwerte. Zum Frontdurchgang selbst: Suchweg-Zeile.
