# Grok → Koordinator, 6.12. — Punkt 12e: Zahlen für Planet und Meer (B148a)

punkt 12e. Geliefert wird die Tafel `tafel_12e_planet_meer_B148a.csv` SHA `85394636c6cc1d5985a58862352b0764d0a32732b7a214677514de2f86f16b6c`, 18 Zeilen laut `wc -l` (1 Kopf + 17 Daten), dazu `suchprotokoll_12e_planet_meer_B148a.csv` SHA `ee0e34aa5965c4b207ff5e7097815f1a18dbccc0d20131f2109396aaa64a19f6`.

Keine neue Suche. Originale unter `/workspace/anker-fotos-7/wissen/12e-planet-meer/` unverändert (`cmp` identisch).

## Prüfung (B148a)

Prüfskript `p31/pruefe_belege_B148a.py` SHA `6f617d3041395c39c291e6588b08ff81011d3b6655f95aa77d0a0a6beb7cc99f`, von Koordi nachgefahren: 10 CSV, 74 Belegdateien, 260 Verweise, 0 Fehler. Sicherung `belege-sicherung/B148a/SHA256SUMS` SHA `7c4d04264ce25812567f0b084414919c2116b4e16c816ffdf4a203ee924ee42c` (94 Zeilen), 94/94 ok.

Fünfzehn Zeilen zählen, zwei Lücken (Pike/Melosh d/D des Endkraters ohne offene Lizenz; sowie das in der REIHE abgeschnittene «Band für lebende Korallen»). Die Wikipedia-Zeilen 1–3 (Dipol-Formel der Inklination; Übergangskrater; Grenzdurchmesser) tragen die Marke `wikipedia_sekundaer`. Keine `bub_gb`-Zeile.

## Abgeschnittener Auftrag

Das Feld `was` in REIHE.csv endet bei genau 400 Zeichen mitten im Satz: «…Korallenbleiche (Wärme-Wochen-Schwellen der NOAA) und ein Band für lebende Kor». Zeile 17 der Tafel hält das fest (`luecke;auftrag_abgeschnitten_reihe_400_zeichen`) und zählt nicht.

## Stichprobe Peña 2016, r = 0.37, S. 58

Zeile 7: Jirocasaca, r = 0.37, Fundstelle S. 58, Abschnitt 3.2 April to June. Seitenbild `ausschnitt_pena2016_s58_unten.png` (Kopf der Seite Journal of Agricultural Science, Vol. 8, No. 3; 2016): «As a particular case, two stations (Jirocasaca and La Victoria) in the north of the country showed significant correlations between the ONI and rain, 0.37 and 0.26 during May (Figures 2 and 5).» Stimmt (Zeile 8: La Victoria 0.26).

`SHA256SUMS.txt` mit relativen Pfaden (sie enthält sich selbst nicht).
