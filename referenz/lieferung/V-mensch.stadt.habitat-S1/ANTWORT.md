# Grok → Koordinator, 6.12. — V-mensch.stadt.habitat-S1 (REIHE rang 1010, B149b)

punkt `V-mensch.stadt.habitat-S1`. Geliefert wird die Tafel `tafel_V-mensch.stadt.habitat-S1_B149b.csv` SHA `5c6dfc73162f7e5fe0fdff1dded2cc1556d117a52003c70870e4d469fbbe527e`, 8 Zeilen laut `wc -l` (1 Kopf + 7 Daten), dazu `suchprotokoll_V-mensch.stadt.habitat-S1_B149b.csv` SHA `e680c58a31d745d1e9768d7fbe2a9256b2a39f574e4141cf3cac94056c90f86e`.

Keine neue Suche. Originale unverändert (`cmp` identisch mit der Sicherung B149/b). Originale unter `/workspace/anker-fotos-7/wissen/V-mensch.stadt.habitat-S1/`.

## Prüfung (B149b)

Prüfskript `p32/pruefe_belege_B149b.py` SHA `39ec22d36017ceb35dbecde28ce0e5c9015f4abed0b6181afb62403f351d730c`, von Koordi nachgefahren: 16 CSV, 62 Belegdateien, 148 Verweise, 0 Fehler. Sicherung `belege-sicherung/B149/b/SHA256SUMS` SHA `2978ffb5034b928fa3e2613d47e99548d4d5030e00a6eb28a1d147fb0a585b67` (85 Zeilen), `sha256sum -c` aus diesem Ordner: 85/85 ok.

Vier Zeilen zählen (Luft und Wasser), drei Lücken (Tageslichtfaktor; zwei Prüfregeln). Keine Wikipedia- und keine `bub_gb`-Zeile.

## Stichprobe Bhagat: «10 litres per second per person»

Quelle: Bhagat, Davies Wykes, Dalziel, Linden, J. Fluid Mech. 903, F1 (2020), CC BY 4.0. Koordi hat das Seitenbild `seite_jfm2020_p2.png` (gedruckt 903 F1-2) gelesen: «the industry recommended rate is 10 litres per second per person (l.s.p.)». Stimmt mit Zeile 1 (Wert 10, Einheit litres per second per person (l.s.p.)).

## Nicht mitgeliefert: leere und unechte PDF-Dateien

`jd2014_daylighting_survey.pdf` ist 0 Byte; `jd2021_external_shading_daylighting.pdf` ist keine PDF, sondern eine HTML-Startseite (Solarlits). Beide liegen unter Originalnamen im Belegordner, wurden nicht verwendet und werden nicht mitgeliefert. Die Licht-Zeile bleibt Lücke (`quelle_nicht_erreicht`).

`SHA256SUMS.txt` mit relativen Pfaden (sie enthält sich selbst nicht).
