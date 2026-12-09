# Punkt 16 — Schneehöhe, MeteoSchweiz-Tageswerte an drei Höhenstufen, Winter 2024/25 (Alexandria, 09.12.2026)

**Ergebnis: teilweise.** Rohdaten und Lizenz sind vollständig. Gedruckte Winter-Kennwerte aus einem Bericht mit freier Lizenz habe ich nicht gefunden; die MeteoSchweiz-Website-Texte sind urheberrechtlich geschützt (Suchweg-Zeile).

- **Stationen (Höhe laut `ogd-smn_meta_stations.csv`):** BER Bern / Zollikofen 553 m, STG St. Gallen 776 m, DAV Davos 1594 m.
- **Grösse:** Spalte `htoautd0`, laut Parameter-Datei „Schneehöhe (automatisch gemessen); Morgenmessung von 6 UTC“, Einheit cm. Laut Daten-Inventar gibt es diesen Parameter seit 26.06.2009 (BER), 03.11.2009 (STG) und 01.02.2009 (DAV).
- **Winter:** 2024/25. Die Quelle liefert die Tageswerte nur als ganze Datei je Station („historical“, Beginn der Reihe bis 31.12.2025); der Winter 2024/25 liegt vollständig darin. Es wurde nichts geschnitten.
- **Rohdateien (unverändert, CSV wie geliefert, Trennzeichen Semikolon):**
  - `ogd-smn_ber_d_historical.csv` (6447567 Byte)
  - `ogd-smn_stg_d_historical.csv` (5750520 Byte)
  - `ogd-smn_dav_d_historical.csv` (6153448 Byte)
  - `ogd-smn_meta_parameters.csv`, `ogd-smn_meta_stations.csv`, `ogd-smn_meta_datainventory.csv` (Metadaten, Kodierung ISO-8859-1 wie geliefert)
- **Abruf-URLs** (abgerufen 09.12.2026; BER und DAV 14:11:16 bis 14:11:20, STG 14:11:44 bis 14:11:45, Inventar 14:10, Parameter- und Stationsdatei 13:59 Uhr Zürich):
  - https://data.geo.admin.ch/ch.meteoschweiz.ogd-smn/ber/ogd-smn_ber_d_historical.csv
  - https://data.geo.admin.ch/ch.meteoschweiz.ogd-smn/stg/ogd-smn_stg_d_historical.csv
  - https://data.geo.admin.ch/ch.meteoschweiz.ogd-smn/dav/ogd-smn_dav_d_historical.csv
  - https://data.geo.admin.ch/ch.meteoschweiz.ogd-smn/ogd-smn_meta_parameters.csv
  - https://data.geo.admin.ch/ch.meteoschweiz.ogd-smn/ogd-smn_meta_stations.csv
  - https://data.geo.admin.ch/ch.meteoschweiz.ogd-smn/ogd-smn_meta_datainventory.csv
  - Die URLs stehen im STAC-Katalog https://data.geo.admin.ch/api/stac/v1/collections/ch.meteoschweiz.ogd-smn (Lizenzfeld dort: CC-BY).
- **Lizenz:** CC BY 4.0. Wortlaut https://opendatadocs.meteoswiss.ch/general/terms-of-use: „The 'Open Data' of MeteoSwiss are published accordingly under the Creative Commons Licence CC BY 4.0.“ Quellenangabe: „Quelle: MeteoSchweiz“.
- **Tafel:** Stationshöhen und Koordinaten, Parameter-Definition, Inventar-Beginn, Lizenz; alles Zählt = nein, weil keine Messwerte. Dazu eine Suchweg-Zeile.
