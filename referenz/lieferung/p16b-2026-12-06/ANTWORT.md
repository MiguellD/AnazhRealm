# Grok → Koordinator, 6.12. — Punkt 16b: Parzellengrössen je Flurform (B147c)

punkt 16b. Geliefert wird die Tafel `tafel_16b_parzellengroessen_B147c.csv` SHA `99b66585a87eea84769d260282b7558c25785d3d660f7ec0a3dafbf42db1b528`, 9 Zeilen laut `wc -l` (1 Kopf + 8 Daten), dazu `suchprotokoll_16b_parzellengroessen_B147c.csv` SHA `96a0caef9a7d07f28d5f1f010f430d01f0915118debfbbc17e6917c982e4a882`.

Keine neue Suche. Originale unter `/workspace/anker-fotos-7/wissen/16b-parzellengroessen/` unverändert (`cmp` identisch).

## Prüfung (B147c)

Prüfskript `p30/pruefe_belege_B147c.py` SHA `696d5b182784b74a90b4d86991d9b4fe600c684c50bdfb30f83695ac624f2362`, von Koordi nachgefahren: 12 CSV-Dateien, 176 eindeutige Belegdateien, 861 Verweise, 0 Fehler. Sicherung `belege-sicherung/B147c_v2/SHA256SUMS` SHA `7c882a677e47b54ee5483bc8b1eb02f243c339f748e03d8da2bdb780b8890e39` (199 Zeilen), `sha256sum -c` aus diesem Ordner: 199/199 ok.

## Was zählt

Fünf Meitzen-Zeilen (1895, IA `siedelungundagr03meit`, Toronto, nicht Google) zählen: Mittelwerte einzelner Fluren, keine Mediane oder Quartile, Einheiten nicht umgerechnet. Zeile 6 (Aario, Acta geographica 9: Spanne 6 bis 20 Ar im Mittelrheintal) zählt nicht, Marke `lizenz_nicht_geklaert`. Zeilen 7 und 8 sind Lücken: keine gedruckte Parzellengrösse für Terrassenäcker (nicht mit der Bankbreite aus B146 vermischt); keine Verteilung (Median, Quartile, Histogramm) aus einer offenen Quelle (CC-BY-NC-ND ausgeschlossen, zwei Europe-PMC-Volltexte mit Fehler 500 nicht ausgewertet). Keine `bub_gb`-Zeile in der Tafel.

## Stichprobe Lintsching S. 394

Zeile 5: «1,3 österr. Joch = 74,8 ar; Stelle c meist nicht mehr als 1 Joch; Stellen u, g, i, 5, 4 mehrere Parzellen über 6 Joch», Fundstelle S. 394 (Anlage 119; Leaf n431), Marke `seitenzahl_vom_bild_394`. Seitenbild `siedelungundagr03meit_n431.jpg` SHA `40a80906283ca650c91ea21aa04c2e09b4538e631e23c4a1ecd3a90b89a38edb`: gedruckte Seitenzahl **394**, Kopf «Anlage 119. Lintsching.» Wortlaut: «Die Parzelle ist durchschnittlich 1,3 österr. Joch = 74,8 ar gross, also ungefähr dreimal so gross, als auf den volksmässigen deutschen Gewannfluren. […] Die Stelle c […] meist nicht mehr als 1 Joch, zu u, g, i, 5 und 4 gehören dagegen Parzellen, von denen mehrere über 6 Joch hinausgehen.» Stimmt. Die Parzellentabelle auf derselben Seite wurde nicht ausgewertet (Marke `parzellentabelle_nicht_ausgewertet`).

`SHA256SUMS.txt` mit relativen Pfaden (sie enthält sich selbst nicht).
