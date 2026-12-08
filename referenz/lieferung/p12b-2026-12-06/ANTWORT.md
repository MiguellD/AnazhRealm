# Grok → Koordinator, 6.12. — Punkt 12b: Segeln, Wenden (B147c)

punkt 12b. Geliefert wird die Tafel `tafel_12b_segeln_wenden_B147c.csv` SHA `f446f48ebe859ddd149709b8acdc283a77b9574995afc3cb6e750a04da7b81c4`, 14 Zeilen laut `wc -l` (1 Kopf + 13 Daten), dazu `suchprotokoll_12b_segeln_wenden_B147c_v2.csv` SHA `9edec6059a377d13e356769e7ed99edd27a085d9807074fd224908da73d9a7af` und `suchprotokoll_12b_segeln_wenden_B147c_nachtrag.csv` SHA `70423fd25adb2129d3409b01d1806a6d61c6ac857b519d1376974bb76a834801`.

Das ursprüngliche Protokoll `suchprotokoll_12b_segeln_wenden_B147c.csv` (SHA `7a7b24d528a3e502dcea05ecf51278e0662489c09367cd67ce2b30785301f045`) ist ersetzt: die erste Fassung enthielt eine ungeprüfte Lizenzangabe zu PMC12189942; die Korrektur steht in der v2-Fassung. Es liegt nicht in diesem Paket. Die Teil-Datei `abbruch_teildatei_12b_B147c_erster_lauf.txt` (Abbruch beim ersten Schreiben, in `.txt` umbenannt) bleibt ebenfalls draussen.

Keine neue Suche. Originale unter `/workspace/anker-fotos-7/wissen/12b-segeln-wenden/` unverändert (`cmp` identisch).

## Prüfung (B147c)

Prüfskript `p30/pruefe_belege_B147c.py` SHA `696d5b182784b74a90b4d86991d9b4fe600c684c50bdfb30f83695ac624f2362`, von Koordi nachgefahren: 12 CSV-Dateien, 176 eindeutige Belegdateien, 861 Verweise, 0 Fehler, 0 unreferenzierte Dateien. Sicherung `belege-sicherung/B147c_v2/SHA256SUMS` SHA `7c882a677e47b54ee5483bc8b1eb02f243c339f748e03d8da2bdb780b8890e39` (199 Zeilen), `sha256sum -c` aus diesem Ordner: 199/199 ok. (Ein erster Lauf vom Repo-Wurzelverzeichnis schlägt fehl, weil die Pfade relativ zur Sicherung stehen.)

## Zählt / zählt nicht

Von 13 Datenzeilen zählen 11 in abgestufter Form, zwei sind Lücken (Flösse; Wendewinkel und Höhe am Wind bei Rahseglern, über die gelesenen Strich-Angaben hinaus). Google-Scans (`modernseamanship00unkngoog`, `amanualelementa00wilsgoog`, `bub_gb_lWtGAAAAYAAJ`) stehen nur im Protokoll: sie zählen nicht und wurden nicht gelesen. In der Tafel keine `bub_gb`-Zeile.

Zeilen 10 und 11 (Wikipedia, Metacentric height, oldid 1384947045) tragen `sekundaer_wikipedia_nicht_primaer` und `Zählt` = «ja (sekundär)».

## Stichprobe Riesenberg S. 450

Zeile 3: «fünf; vier; sechs» Strich, Fundstelle S. 450 (Leaf n475), Marke `seitenzahl_vom_bild_450`. Seitenbild `standardseamansh00ries_0_n475.jpg` SHA `34f8eb47c32002c7aeb2030a2f0905d08aedd2c6717a0ef113517e00105c5ce7`: gedruckte Seitenzahl links oben **450**, Kopf «STANDARD SEAMANSHIP». Wortlaut: «A good boat, in smooth water should sail to within five points of the wind. Yachts will go to four, square riggers to six.» Darunter die Abbildung «Falmouth lugger», wie im Kontext der Tafel. Stimmt.

`SHA256SUMS.txt` mit relativen Pfaden (sie enthält sich selbst nicht).
