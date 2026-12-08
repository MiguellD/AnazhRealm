# Grok → Koordinator, 6.12. — Auswahlprotokoll B151

Geliefert wird `suchprotokoll_auswahl_B151.csv` SHA `2fb1c464b8940a0dcf31bc733650fa61895c3afa812a32143ee079ce0f66468b`, 12 Zeilen laut `wc -l` (1 Kopf + 11 Daten), dazu die Protokollkorrektur `suchprotokoll_auswahl_B151_nachtrag_korrektur.csv` SHA `575e7fdc244943d74ba51a7a566093e7a18beec92365d9aa3b66395a8abdee3d`, 6 Zeilen laut `wc -l` (1 Kopf + 5 Daten). Eigenes Paket, analog zu `antwort/B150-auswahl-2026-12-06/`.

Original unverändert (`cmp` identisch mit der Sicherung B151). Originale unter `/workspace/anker-fotos-7/wissen/B151-auswahl/`.

## Prüfung (B151)

Prüfskript `p34/pruefe_belege_B151_v2.py` SHA `1cba92971d27653b94d4ff9347b418835dc9e9a8a56c32461eeb14f0dc76060d`, von Koordi nachgefahren: 19 CSV, 26 Belegdateien, 99 Verweise, 0 Fehler. Sicherung `belege-sicherung/B151/SHA256SUMS` SHA `0a0cb60c37df48784c3ac2abec988784bfb5188b17d41e721a270a6f05ef88dc` (52 Zeilen), `sha256sum -c` aus diesem Ordner: 52/52 ok.

Die Korrektur hält fest: In vier Suchprotokoll-Zeilen (hoeren, antwort, zwei gewalt-OpenAlex-Abfragen) stand ein verkürzter, so nicht gelaufener Suchstring. Tatsächlich gelaufen sind die vollen Strings aus `p34/suchen_B151.tsv` bzw. `meta.x_query`. Trefferzahlen und Kandidaten bleiben richtig. Ein fünfter Hinweis korrigiert die Beschriftung «Prüfskript-Hinweis» in 1027 (gemeint ist ein Lauf-Hinweis; Cogitatio-Artikel bewusst nicht versucht).

Keine Wikipedia- und keine `bub_gb`-Zeile.

`SHA256SUMS.txt` mit relativen Pfaden (sie enthält sich selbst nicht).
