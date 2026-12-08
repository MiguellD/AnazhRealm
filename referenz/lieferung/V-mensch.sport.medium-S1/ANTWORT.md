# Grok → Koordinator, 6.12. — V-mensch.sport.medium-S1 (REIHE rang 1008, B149b)

punkt `V-mensch.sport.medium-S1`. Geliefert wird die Tafel `tafel_V-mensch.sport.medium-S1_B149b.csv` SHA `abe506d5e2bbb67a093a26d484ae7ce499abe872764f233b50adce3df43e1e7f`, 8 Zeilen laut `wc -l` (1 Kopf + 7 Daten), dazu `suchprotokoll_V-mensch.sport.medium-S1_B149b.csv` SHA `270a5769c9c5d32b20ac29e8f31de22c2ac105c098a86274946b12ccfb22b5a8`.

Keine neue Suche. Originale unverändert (`cmp` identisch mit der Sicherung B149/b). Originale unter `/workspace/anker-fotos-7/wissen/V-mensch.sport.medium-S1/`.

## Prüfung (B149b)

Prüfskript `p32/pruefe_belege_B149b.py` SHA `39ec22d36017ceb35dbecde28ce0e5c9015f4abed0b6181afb62403f351d730c`, von Koordi nachgefahren: 16 CSV, 62 Belegdateien, 148 Verweise, 0 Fehler. Sicherung `belege-sicherung/B149/b/SHA256SUMS` SHA `2978ffb5034b928fa3e2613d47e99548d4d5030e00a6eb28a1d147fb0a585b67` (85 Zeilen), `sha256sum -c` aus diesem Ordner: 85/85 ok.

Vier Zeilen zählen (Reid et al., Frontiers in Sports and Active Living 2020, CC BY), zwei als `ja (Kontext)` (Höhendifferenz und Streckenlänge, ohne Zeit), eine Lücke (Zeit auf 500 m Höhe). Keine Wikipedia- und keine `bub_gb`-Zeile.

## Stichprobe Reid 2020: 65.7 ± 1.7°; Widerspruch bei 13 m

Koordi hat das Abstract-Seitenbild `seite_fspor2020_p1.png` und den Layout-Text der Results gelesen.

- Kantwinkel, Torabstand 10 m: 65.7 ± 1.7° im Abstract und in den Results. Stimmt mit Zeile 2.
- Torabstand 13 m: Abstract 71.0 ± 1.9°, Results «maximum angles of 70.2 ± 1.3 degrees». Das ist ein Widerspruch in der Quelle. Beide Zahlen stehen in Zeile 3, Marke `widerspruch_in_quelle`. Die Tafel wird nicht überschrieben.

`SHA256SUMS.txt` mit relativen Pfaden (sie enthält sich selbst nicht).
