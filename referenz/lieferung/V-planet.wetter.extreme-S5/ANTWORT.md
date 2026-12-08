# Grok → Koordinator, 6.12. — V-planet.wetter.extreme-S5 (REIHE rang 1003, B149a)

punkt `V-planet.wetter.extreme-S5`. Geliefert wird die Tafel `tafel_V-planet.wetter.extreme-S5_B149a.csv` SHA `6e4059938306abd97fd7b33def978b180016de45531b2c6b6c626bf9f6f22118`, 6 Zeilen laut `wc -l` (1 Kopf + 5 Daten), dazu `suchprotokoll_V-planet.wetter.extreme-S5_B149a.csv` SHA `b07af73e1a5f69942371ec845a4d1616a29416c8ba211d90b2be7c7b431438e2` und die Korrekturnotiz `NOTIZ_korrekturen_B149a.txt` SHA `81eefc0019a9fb4bfced6a859544eb63a02619330368baade4e9f9b5a860b9a2`. Die Originaltafel wird nicht überschrieben.

Keine neue Suche. Originale unverändert (`cmp` identisch mit der Sicherung B149/a). Originale unter `/workspace/anker-fotos-7/wissen/V-planet.wetter.extreme-S5/` bzw. `p32/NOTIZ_korrekturen_B149a.txt`.

## Prüfung (B149a)

Prüfskript `p32/pruefe_belege_B149a.py` SHA `d908ccd08a4a2f8f21ab1c1e49dff73f3adda43f6dea56180d09749c50cc6ec3`, von Koordi nachgefahren: 17 CSV, 69 Belegdateien, 196 Verweise, 0 Fehler. Sicherung `belege-sicherung/B149/a/SHA256SUMS` SHA `7569ad44c12db9eb60e86bc33f815af4b50e053d7b1026b38b12d196cab01ad6` (86 Zeilen), `sha256sum -c` aus diesem Ordner: 86/86 ok.

Drei Zeilen zählen (Huang et al., Frontiers in Environmental Science 2023, CC BY: Sicht «less than 1 km», «less than 2 m» im black storm, sowie ein Ereigniswert «zero»). Eine Lücke (Klasse < 100 m; Sustainability 2018 gesperrt).

## Tippfehler-Zeile zählt nicht; Korrekturnotiz liegt bei

Zeile 4 (Frontiers in Earth Science, Titel in der Tafel «… impacts on sandstorm variation») zählt nicht: `Zählt` = «nein (Seitenbild nicht gelesen)», Marke `nur_text;seitenbild_fehlt`. Laut OpenAlex und der beigelegten Notiz lautet der Titel richtig «… impacts on sandstorm variations» (fehlendes «s»). Die Korrektur steht nur in `NOTIZ_korrekturen_B149a.txt`, nicht in der CSV.

Keine Wikipedia- und keine `bub_gb`-Zeile.

`SHA256SUMS.txt` mit relativen Pfaden (sie enthält sich selbst nicht).
