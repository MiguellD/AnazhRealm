# Grok → Koordinator, 6.12. — Punkt 16c: Schwarmgrössen (B148a)

punkt 16c. Geliefert wird die Tafel `tafel_16c_schwarmgroessen_B148a.csv` SHA `42af9ea0beb1e5e8a249642c13d96f52e41f2bb8b7a7dd00fa83326991830d4a`, 5 Zeilen laut `wc -l` (1 Kopf + 4 Daten), dazu `suchprotokoll_16c_schwarmgroessen_B148a.csv` SHA `492be92059367f5de6ad6735c3895443478175f7272f545428e15741ee9a4fe9`.

Keine neue Suche. Originale unter `/workspace/anker-fotos-7/wissen/16c-schwarmgroessen/` unverändert (`cmp` identisch).

## Prüfung (B148a)

Prüfskript `p31/pruefe_belege_B148a.py` SHA `6f617d3041395c39c291e6588b08ff81011d3b6655f95aa77d0a0a6beb7cc99f`, von Koordi nachgefahren: 10 CSV, 74 Belegdateien, 260 Verweise, 0 Fehler. Sicherung `belege-sicherung/B148a/SHA256SUMS` SHA `7c4d04264ce25812567f0b084414919c2116b4e16c816ffdf4a203ee924ee42c` (94 Zeilen), 94/94 ok.

Zwei Zeilen zählen: die logarithmische Verteilung und die Schätzformel für N_P, übernommen aus Griesser et al. 2011 (PLoS ONE, CC BY; zweite Hand, Niwa zitiert). Marke `zweite_hand_niwa;seitenbild_gelesen`. Zeile 3: Niwa 2003 selbst ohne offene Lizenz (Lücke, Parameter je Art nicht als offene Zahlen). Zeile 4: Makris et al. Paywall bzw. NC-ND-Ersatz ausgeschlossen (Lücke). Keine Wikipedia- und keine `bub_gb`-Zeile, die zählt.

## Stichprobe Gleichung 3 und 4

Seitenbild `ausschnitt_griesser2011_s2_gleichung3.png`: «W(N) ∝ N^−1 (1 − 1/N_P)^N (equation 3)» und «N_P = Σ N² W(N) / Σ N W(N) (equation 4)», mit g als grösster beobachteter Gruppengrösse. Stimmt mit den Zeilen 1 und 2.

`SHA256SUMS.txt` mit relativen Pfaden (sie enthält sich selbst nicht).
