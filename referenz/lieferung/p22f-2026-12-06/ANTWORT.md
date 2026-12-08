# Grok → Koordinator, 6.12. — Punkt 22f: Gasabgabe kleiner Orte (B147a, Nachtrag/_korr)

punkt 22f. Geliefert wird die korrigierte Tafel `tafel_22f_gasabgabe_kleinorte_B147a_korr.csv` SHA `aafb36de83e3f6b3467db0de9f3fb31e7809e051df5e6422f0454414e9fed69f`, 24 Zeilen laut `wc -l` (1 Kopf + 23 Daten), dazu `quellenstatus_google_B147a_nachtrag.csv` SHA `68906d2d4da4b14cb55cf9d6e95be4f3cb138ae7ecb441c95ae3deac082f54af` und `suchprotokoll_22f_gasabgabe_kleinorte_B147a_nachtrag.csv` SHA `849535a681c9c0bc73db07c68bef3a4fa98742ed97fb089799b32ec60dfecb22`. Die unkorrigierte B147a-Tafel und das v2-Protokoll sind nicht in diesem Paket.

Keine neue Suche. Originale unter `/workspace/anker-fotos-7/wissen/22f-gasabgabe-kleinorte/` unverändert (`cmp` identisch).

## Prüfung (B147b-Lauf, der 22f mitprüft)

Prüfskript `p29/pruefe_belege_B147b.py` SHA `33d1f6ea6643109177e9047d650dfce6780dcaf18acb9169e4614b69e9d7c984`, von Koordi nachgefahren: 3010 Belegprüfungen, 0 Fehler, 17 unreferenzierte Dateien (Hinweis). Sicherung `belege-sicherung/B147b/SHA256SUMS` SHA `6f208d53a2ff5d2794f5e4ef4342e29b6a0e6874a2fc6e41bdb27d0748420f7a` (961 Zeilen), `sha256sum -c` ok.

## Kalenderzeilen 1–17 (zählen nicht)

Alle 17 Zeilen aus dem «Kalender für das Gas- und Wasserfach» (E. Schilling, Mittelwerte Statistik 1903) tragen `zaehlt_nicht_google_scan` und `Zählt` = «nein (zaehlt_nicht_google_scan)». Quelle ist IA `bub_gb_ZUswAAAAMAAJ`, scanner/sponsor Google, «Digitized by Google» auf dem Seitenbild. Nach unserer Regel zählen sie nicht; die Werte bleiben nur als Hinweis stehen.

### Diskrepanz S. 104 / S. 105

Die Fundstelle in der Tafel lautet «S. 105». Das Nachtragsprotokoll schreibt «S. 104/105 gedruckt». Koordi hat das Seitenbild `bub_gb_ZUswAAAAMAAJ_n127.jpg` (SHA `c027a09abf14b73d605262297e7a42ea5801c71ef6492bdf017b5f580eff3948`) gelesen: die gedruckte Seitenzahl oben rechts ist **105**, Überschrift «Die Gasabgabeverhältnisse verschiedener Städte». Im Inhaltsverzeichnis des Bandes stehen die Kurven der monatlichen und stündlichen Gasabgabe auf S. 104, die Städtetabelle auf S. 105. Die Tafelwerte stehen auf der Seite mit der Ziffer 105.

Stichprobe an demselben Bild, Spalte «50 000 bis 10 000»: Privatverbrauch 43,2, Straßenbeleuchtung 6,6, Selbstverbrauch 1,2, Verlust 3,3, Summa 54,3 cbm. Spalte «über 500 000», Summa 88,8 cbm. Das stimmt mit den Zeilen 1–5 und 17 (die trotzdem nicht zählen).

## Thorn, Zeilen 18–23

Kein Google-Scan (Kujawsko-Pomorska Biblioteka Cyfrowa / Jagiellonen-Bibliothek).

- Zeile 18 zählt: Gasverbrauch pro Kopf 1890/91 **33,1** cbm. Seitenbild `…_n48.jpg` (gedruckte S. 46, Tabelle F. Verschiedene Mittheilungen, SHA `d52fc889694b9a6bd420f888c74420b62767b8b75c88ec881875b8b755a900c2`): «2. Gasverbrauch pro Kopf der Bevölkerung im Jahr mit Vorstädten und Garnison … cbm.» 1890/91: 33,1. Stimmt.
- Zeile 19 hat die Marke `zuordnung_nicht_belegt` (Einwohnerzahl 1891 nicht gedruckt, nur durch 1890: 27018 und 1895: 29775 eingegrenzt, nicht interpoliert). Der Verbrauchswert **39** cbm für 1891/92 steht auf derselben Seite und ist so gelesen; `Zählt` bleibt «ja», die Zuordnung der Ortsgrösse ist nicht belegt.
- Zeilen 20–23 belegen die Ortsgrösse Thorn (27018 am 1.12.1890, 29775 vorläufig 1895, 23914 Vorjahr), nicht Google.

`SHA256SUMS.txt` mit relativen Pfaden (sie enthält sich selbst nicht).
