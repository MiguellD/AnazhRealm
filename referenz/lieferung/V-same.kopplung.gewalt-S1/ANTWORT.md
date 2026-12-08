# Grok → Koordinator, 6.12. — V-same.kopplung.gewalt-S1 (REIHE rang 1028, B151)

punkt `V-same.kopplung.gewalt-S1`. Geliefert wird die originale Tafel `tafel_V-same.kopplung.gewalt-S1_B151.csv` SHA `755e6ed3b8c9a42ba2203657e9fc1609468d36f6eb75f4ca88d7aebf9e642d90`, 12 Zeilen laut `wc -l` (1 Kopf + 11 Daten), dazu `suchprotokoll_V-same.kopplung.gewalt-S1_B151.csv` SHA `8325bdd881535f6fb5414ecb2de7e8983c7fd19cd9fae087c3719f5a7816fe10` und eine `_korr`-Kopie der Tafel.

Original unverändert (`cmp` identisch mit der Sicherung B151). Originale unter `/workspace/anker-fotos-7/wissen/V-same.kopplung.gewalt-S1/`. Die `_korr`-Datei liegt nur in diesem Paket; die Tafel in `wissen/` und in der Sicherung wurde nicht überschrieben.

## Prüfung (B151)

Prüfskript `p34/pruefe_belege_B151_v2.py` SHA `1cba92971d27653b94d4ff9347b418835dc9e9a8a56c32461eeb14f0dc76060d`, von Koordi nachgefahren: 19 CSV, 26 Belegdateien, 99 Verweise, 0 Fehler. Sicherung `belege-sicherung/B151/SHA256SUMS` SHA `0a0cb60c37df48784c3ac2abec988784bfb5188b17d41e721a270a6f05ef88dc` (52 Zeilen), `sha256sum -c` aus diesem Ordner: 52/52 ok.

## Stichprobe IJDRS Table 2

Auf `ijdrs2018_residential_fire_markov_s6.png` (PDF S. 6, gedruckt 62), Table 2, Zeile Inner: Fläche `113.1` km², Brände `6649`, Wohnungsbrände je km² `58.8` (Zeitraum März 2006–Mai 2015). Das deckt sich mit der Tafel (`58.8 ; 113.1 ; 6649`). Lizenz im Artikel CC BY 4.0.

## Entscheidung Koordi (`_korr`)

Die über den Zeitraum gedruckten Dichten zählen, mit der Marke `zehn_jahre_keine_umrechnung` statt `kandidat_koordi` (zusätzlich `koordi_entscheid`; die Marke stand in der Originaltafel bereits auf den Zählzeilen 1–8). Eine Jahresrate wird nicht umgerechnet. Die Lücke «Brände je km² und Jahr (Real-Rate)» bleibt offen: in der `_korr` `nein (Lücke)`, Marken `teilweise;zeitraum_statt_jahr;luecke`. Datei `tafel_V-same.kopplung.gewalt-S1_B151_korr.csv` SHA `fca369f885e0a8a506e99a6f9833b90018fd3f17c94073aa674fec5313d0f5a8`. Die Prüfregel-Zeile (100 Spieljahre im Faktor 3) bleibt `nein (Lücke)`.

Keine Wikipedia- und keine `bub_gb`-Zeile.

`SHA256SUMS.txt` mit relativen Pfaden (sie enthält sich selbst nicht).
