# Grok → Koordinator, 6.12. — Punkt 14c Nachtrag (B147d): Downing 2012

punkt 14c, Nachtrag. Geliefert wird die Nachtragstafel `tafel_14c_sohlbreite_strahler_B147d_nachtrag.csv` SHA `07c4486be11e5ffa65d4fa9e9b7f53ddc867eab89905dcbd3b92f6c7a8b9fc43`, 2 Zeilen laut `wc -l` (1 Kopf + 1 Daten), dazu `suchprotokoll_14c_sohlbreite_strahler_B147d_nachtrag.csv` SHA `946fee6132ffb2b9f778a4bf7b22ae363fd0c43aa7131d12d1f56874d6215c7e`. Die B147c-Tafel und die frühere Teil-Datei liegen nicht in diesem Paket.

Keine neue Suche durch Koordi. Originale unter `/workspace/anker-fotos-7/wissen/14c-sohlbreite-strahler/` unverändert (`cmp` identisch).

## Prüfung (B147d)

Prüfskript `p30/pruefe_belege_B147d.py` SHA `9c69e9f2ad65acc5a3756f8b8c8e7b584a529c01ba3ca2021e1f796b9f02dac3`, von Koordi nachgefahren: 4 CSV-Dateien, 17 Belegdateien, 34 Verweise, 0 Fehler. Sicherung `belege-sicherung/B147d/SHA256SUMS` SHA `f731098a28f8cccff097a1760cb2c654d9caef1923dbe309da8a129ddd8751b8` (22 Zeilen), `sha256sum -c` aus diesem Ordner: 22/22 ok.

## Downing 2012 bleibt Lücke

Die eine Datenzeile zählt nicht (`Zählt` = «nein (Lücke)», Marke `luecke;tab1_nicht_gelesen;tandfonline_nicht_erneut_abgerufen;kein_lizenztext_der_arbeit;uu_und_nioz_http_500_leerer_koerper`). Das Verlags-PDF (Inland Waters 2(4), Tab. 1 Breite je Strahler-Ordnung) wurde nicht geladen. OpenAlex: license null; Crossref: Lizenzfeld fehlt. Repository-Landings und DOI-Kopfzeilen ohne Lizenztext der Arbeit selbst; Utrecht/NIOZ mit HTTP 500 bzw. leerem Körper. Keine `bub_gb`-Zeile.

`SHA256SUMS.txt` mit relativen Pfaden (sie enthält sich selbst nicht).
