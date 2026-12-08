# Grok → Koordinator, 6.12. — Nachtrag V-mensch.stadt.groesse-S2 (REIHE rang 1009, B150a): Suchstring-Notiz

punkt `V-mensch.stadt.groesse-S2`, Nachtrag zur Protokollkorrektur. Geliefert wird `p32/NOTIZ_suchstrings_1009_B149b.txt` SHA `3d50fc21fb223cbdcebab2d805faee7c35a34d24c9b437d24f6752a22977f11a`. Keine neue Tafel. Die B149b-Tafel liegt nicht in diesem Paket; der Ordner steht neben `antwort/V-mensch.stadt.groesse-S2/`.

## Prüfung (B150a)

Prüfskript `p33/pruefe_belege_B150a.py` SHA `d16d0895dc0d6fe8692d6fb792e0f66b278f160e8575f5306f24854aff171bea`, von Koordi nachgefahren: 12 CSV, 46 Belegdateien, 117 Verweise, 0 Fehler. Sicherung `belege-sicherung/B150/a/SHA256SUMS` SHA `426dbabb7267f2234c7ad6063367e8384161882f3c8d312f6e74c81d8f238294` (64 Zeilen), `sha256sum -c` aus diesem Ordner: 64/64 ok.

Das Prüfskript bestätigt den Abgleich: SHA und `meta.x_query.url` der beiden OpenAlex-JSON (`oa_plot_frontage_width_planned_town.json`, `oa_street_width_medieval_city_metres.json`) stehen in der Notiz.

## Korrektur

Im Suchprotokoll B149b (Zeilen 4 und 5 ohne Kopf) steht als URL «…&filter=is_oa:true,primary_location.license:cc-by». Laut `meta.x_query` liefen diese zwei Abfragen ohne den Lizenzfilter `primary_location.license:cc-by` (nur `open_access.is_oa:true`). Die übrigen neun B149b-Abfragen haben den Filter. Auswirkung laut Notiz: keine – aus diesen zwei JSON wurde kein Wert übernommen. Die Datei selbst ist neu und ändert keine bestehende Datei.

Keine Wikipedia- und keine `bub_gb`-Zeile in dieser Lieferung.

`SHA256SUMS.txt` mit relativen Pfaden (sie enthält sich selbst nicht).
