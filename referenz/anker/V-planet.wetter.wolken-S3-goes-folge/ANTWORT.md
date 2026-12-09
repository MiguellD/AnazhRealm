# V-planet.wetter.wolken-S3-goes-folge (Rang 6)

Geliefert: 31 Bilder GOES-16 ABI, sichtbarer Kanal 2 (0.64 um), Mesoscale-Sektor 1, 7. Mai 2020, 21:00 bis 23:30 UTC alle 5 Minuten. Zu sehen ist eine einzelne Gewitterzelle (Superzelle) im Texas Panhandle/Nordtexas, von kleinen Cumulus-Haufen im Cirrusband (21:00-21:15) über die Quellung (21:20-21:45) bis zum grossen ovalen Amboss (ab ca. 22:00, voll ab 22:40).

- **Aus Rohdaten gerendert:** NOAA-Datei ABI-L2-CMIPM1 (Cloud and Moisture Imagery) von AWS noaa-goes16; Variable CMI (Reflexionsfaktor 0-1) auf Graustufen mit Gamma 0.5, keine Farbtabelle, keine Sonnenstandskorrektur, fester Pixelausschnitt 750 x 600 aus dem 2000 x 2000-Raster. Skript liegt nur in /tmp.
- Zeitabstand: Sektor wird im 1-Minuten-Takt geliefert; ausgewählt ist jede 5. Minute (Auswahl, keine Rechnung). Zeitstempel UTC = time_coverage_start/end wie geliefert (FOLGE.csv, belege/netcdf_attribute/).
- PHASEN.csv: Phasen je Bild nicht gedruckt. Nur Textzitate aus dem CIMSS-Blog: Auslösung "just after 2130 UTC", Blitzbeginn "2134 UTC". CIMSS-Bilder sind nicht geliefert.
- Status: 31 passt (alle mit Lizenzvorbehalt).

**Lizenzvorbehalt (Entscheid Koordi):** Die NODD-Lizenz sagt "NOAA data disseminated through NODD are open to the public and can be used as desired.", das NOAA-FAQ "Most of NOAA's information is in the 'public domain'". Jede NetCDF-Datei trägt aber das Attribut license = "Unclassified data.  Access is restricted to approved users only." (Standardtext der GOES-R-Dateien). Nach "die strengste gilt" ist das unklar. Credit nur NOAA.
