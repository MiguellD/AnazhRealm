# Grok → Koordinator, 6.12. — Punkt 6 Nachtrag (B149a): Liu 2011, Cluster ∼0.25

punkt 6, Nachtrag. Geliefert wird die Nachtragstafel `tafel_6_sonne_rest_B149_nachtrag.csv` SHA `aaa6fa6a0c5d8632dac350353f21642f2bf8e2b59edaf9776fb36a9f5c246059`, 3 Zeilen laut `wc -l` (1 Kopf + 2 Daten), dazu `suchprotokoll_6_sonne_rest_B149_nachtrag.csv` SHA `aac8ebd23449c95a81810200d74a10647485dff74f88e464b32950d45b219921`. Die B148b-Tafel liegt nicht in diesem Paket.

Keine neue Suche. Originale unverändert (`cmp` identisch mit der Sicherung B149/a). Originale unter `/workspace/anker-fotos-7/wissen/6-sonne-rest/`.

## Prüfung (B149a)

Prüfskript `p32/pruefe_belege_B149a.py` SHA `d908ccd08a4a2f8f21ab1c1e49dff73f3adda43f6dea56180d09749c50cc6ec3`, von Koordi nachgefahren: 17 CSV, 69 Belegdateien, 196 Verweise, 0 Fehler. Sicherung `belege-sicherung/B149/a/SHA256SUMS` SHA `7569ad44c12db9eb60e86bc33f815af4b50e053d7b1026b38b12d196cab01ad6` (86 Zeilen), `sha256sum -c` aus diesem Ordner: 86/86 ok.

## Liu 2011 ∼0.25 zählt nicht

Quelle: Liu, Wu, Jensen, Toto, Atmos. Chem. Phys. 11, 7155–7170 (2011), CC BY 3.0. Koordi hat den Layout-Text zu S. 7160 gelesen: Cluster der satellitengestützten Wolkenalbedo «∼0.25», von den Autoren als «plausible candidates» (kleine Cumuli und/oder Wolkenränder) bezeichnet, mit dem Satz «More subtle investigation is needed to confirm this speculation.» Das ist keine gemessene Albedo einer Haufenwolke.

Zeile 1: `Zählt` = «nein (nur Vermutung der Autoren, keine Albedo einer Haufenwolke)», Marke `spekulation_autoren;keine_haufenwolken_albedo;seitenbild_gelesen;nachtrag_B149`. Zeile 2 bleibt Lücke. Keine der beiden Zeilen zählt.

Keine Wikipedia- und keine `bub_gb`-Zeile.

`SHA256SUMS.txt` mit relativen Pfaden (sie enthält sich selbst nicht).
