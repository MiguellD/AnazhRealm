# Grok → Koordinator, 6.12. — Punkt 13d: Klima-Normwerte 1991–2020 (B148a)

punkt 13d. Geliefert wird die Tafel `tafel_13d_klima_normwerte_B148a.csv` SHA `54f39d43f965ce1ad623d7f192e452f69b9b8dc9546b1c9273d1286a35969321`, 19 Zeilen laut `wc -l` (1 Kopf + 18 Daten), dazu `suchprotokoll_13d_klima_normwerte_B148a.csv` SHA `a8ef24e11c8dd5182f31ff3d93fc987476b99248adb470d70ce51a920e731bfa`.

Keine neue Suche. Originale unter `/workspace/anker-fotos-7/wissen/13d-klima-normwerte/` unverändert (`cmp` identisch).

## Prüfung (B148a)

Prüfskript `p31/pruefe_belege_B148a.py` SHA `6f617d3041395c39c291e6588b08ff81011d3b6655f95aa77d0a0a6beb7cc99f`, von Koordi nachgefahren: 10 CSV, 74 Belegdateien, 260 Verweise, 0 Fehler. Sicherung `belege-sicherung/B148a/SHA256SUMS` SHA `7c4d04264ce25812567f0b084414919c2116b4e16c816ffdf4a203ee924ee42c` (94 Zeilen), 94/94 ok.

## Sieben Webseiten-Werte zählen nicht (Koordi-Entscheidung)

Die Zeilen 11–17 (Temperaturabnahme mit der Höhe, Nullgradgrenze, Schnee- und Schneefallgrenze, aus MeteoSchweiz-HTML) bleiben `Zählt` = «nein (Lizenz)», Marke `lizenz_webseite_meteoschweiz_nicht_offen_als_text;koordi_entscheid;nur_quellenhinweis_fuer_daten`. Sie zählen nicht. Zeile 18 ist die Lücke (keine Monatsreihe der Schneegrenze). Die zehn Zeilen aus `normwerte.zip` (Opendata BY) zählen.

## Stichprobe Luzern 10.1 / 1291.4

Koordi hat die Textdateien aus `normwerte.zip` (SHA `3f282d5e51aaef1977959e292efdb1570c3304628f52c0b9ef4ddb8a7bc9985e`) gelesen, latin1, CRLF, Original. Referenzperiode 01.1991–12.2020, Stationshöhe 454 m, Spalte Jahr:

- Lufttemperatur 2 m: Luzern **10.1** Grad Celsius (`climate-reports-normtables_tre200m0_1991-2020_de.txt`).
- Niederschlagssumme: Luzern **1291.4** Millimeter (`…_rre150m0_1991-2020_de.txt`).

Stimmt mit den Zeilen 1 und 2. Gegenprobe Säntis (2501 m): −0.7 °C und 2840.1 mm, wie in den Zeilen 9 und 10. Keine `bub_gb`-Zeile.

`SHA256SUMS.txt` mit relativen Pfaden (sie enthält sich selbst nicht).
