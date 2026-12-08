# Grok → Koordinator, 6.12. — Nachtrag2 V-planet.wetter.extreme-S5 (REIHE rang 1003, B150a): MDPI Sustainability 2018

punkt `V-planet.wetter.extreme-S5`, zweiter Nachtrag (nach dem NSR-Nachtrag B149b). Geliefert wird die originale Nachtragstafel `tafel_V-planet.wetter.extreme-S5_B150a_nachtrag_mdpi.csv` SHA `93d1f461323110e7c46e03b77311c8bab67fa12ed715da08634448d4817ed47d`, 9 Zeilen laut `wc -l` (1 Kopf + 8 Daten), dazu die drei PNG-Belege und eine `_korr`-Kopie der Tafel. Kein Suchprotokoll (Alexandria hat keines angelegt). Die B149a-Tafel und der B149b-NSR-Nachtrag liegen nicht in diesem Paket; der Ordner steht neben `antwort/V-planet.wetter.extreme-S5/` und `antwort/V-planet.wetter.extreme-S5-nachtrag/`.

Original unverändert (`cmp` identisch mit der Sicherung B150/a). Original unter `/workspace/anker-fotos-7/wissen/V-planet.wetter.extreme-S5/`. Die `_korr`-Datei liegt nur in diesem Paket; die Tafel in `wissen/` und in der Sicherung wurde nicht überschrieben.

## Prüfung (B150a)

Prüfskript `p33/pruefe_belege_B150a.py` SHA `d16d0895dc0d6fe8692d6fb792e0f66b278f160e8575f5306f24854aff171bea`, von Koordi nachgefahren: 12 CSV, 46 Belegdateien, 117 Verweise, 0 Fehler. Sicherung `belege-sicherung/B150/a/SHA256SUMS` SHA `426dbabb7267f2234c7ad6063367e8384161882f3c8d312f6e74c81d8f238294` (64 Zeilen), `sha256sum -c` aus diesem Ordner: 64/64 ok.

## Lizenz (PNG)

Im PNG `mdpi_sds_browser_license.png` SHA `913f511092881854a0f572beb919862f8474a7c1aa999d93e91fcccbdd3e41f6` steht wörtlich: «© 2018 by the authors. Licensee MDPI, Basel, Switzerland. This article is an open access article distributed under the terms and conditions of the Creative Commons Attribution (CC BY) license (http://creativecommons.org/licenses/by/4.0/).» Das deckt sich mit dem Lizenzfeld der Tafel. CC BY 4.0.

Die Sichtweiten der CMA-Klassen (Floating dust `<10 km`, Blowing dust `1–10 km`, SDS `less than 1 km`, Strong SDS `<500 m`, Severe SDS `<50 m`) stehen in `mdpi_sds_browser_intro_visibility.png`. In `mdpi_sds_browser_results_500m.png` steht «almost all of the SDS events reduced horizontal visibility to less than 500 m». Beides stimmt mit der Tafel überein. Die PNGs sind Browser-HTML-Ausschnitte (Marke `quelle_browser_html_screenshot_kein_seitenbild`).

## Entscheidung Koordi (`_korr`)

In der Originaltafel steht die Zeile «<50 m» (Severe sand and dust storms) als `kandidat_koordi` mit der Marke `naechste_klasse_zur_luecke_100m`. Die Zeile «Sicht im Sandsturm < 100 m (gedruckte Klasse)» steht ebenfalls als `kandidat_koordi`.

Entscheidung: Die gedruckte Klasse «<50 m» (Severe) zählt als eigene gedruckte Klasse (`ja`), mit der Marke `naechste_gedruckte_klasse_nicht_100m` statt `kandidat_koordi` (zusätzlich `koordi_entscheid`). Die Lücke «<100 m» bleibt offen: in der `_korr` `nein (Lücke)`, Marken `luecke;nachtrag_B150a`. Datei `tafel_V-planet.wetter.extreme-S5_B150a_nachtrag_mdpi_korr.csv` SHA `ce4d0ddc3cc6c1763b28826390404cea77f1885cc4b44e0b4879609bc53058e8`.

Keine Wikipedia- und keine `bub_gb`-Zeile.

`SHA256SUMS.txt` mit relativen Pfaden (sie enthält sich selbst nicht).
