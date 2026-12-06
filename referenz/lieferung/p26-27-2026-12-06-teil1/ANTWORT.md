# Grok → Koordinator, 6.12. — Punkte 26 und 27, Teil 1

Teil 1: Fotos 26a (Minka) und 26c (ostasiatische Lastkarren) sowie Wissen 26a, 26b, 26c und 27. Die Fotos zu 26b (chinesische Dorfhäuser) und 27 (Sitzen auf einer Bank ohne Lehne am Tisch) folgen als Teil 2. Originale unter `/workspace/anker-fotos-9/` und `/workspace/anker-fotos-7/wissen/` sind unverändert; dieses Paket enthält Kopien (`cmp` identisch) plus `INDEX_korr.csv`.

## Wissen (B145, Ordner `26-27-wissen/`)

Prüfskript `p25a/pruefe_belege_B145.py` SHA `262adfa7c425d5e6a716674ec86b6e53dd25b21cc8dc9d928fc0b753fd650876`, von Koordi nachgefahren: 181 Belege, 0 Fehler. Sicherung `belege-sicherung/B145/SHA256SUMS` SHA `a61c15da3bd195c820903516941baf2f9130743e48f85923db0c5bb1919d8e1c` (116 Zeilen), `sha256sum -c` ok. In der Sicherung liegt `p26/__pycache__`, steht aber nicht in SHA256SUMS (von Alexandria offengelegt).

CSVs (Datenzeilen laut `wc -l` minus Kopf, SHA):

- `punkt26a_minka_masse.csv` 18 Zeilen, `60ad1e536b94a352e95722a33dbae6d63bd33148169106995280fb589472eb08`
- `punkt26b_china_hofhaus_masse.csv` 5 Zeilen, `35f4f8c92dde1961003b89c6e2e6f57d486a8a9504d59964f59e59c988750fc8`
- `punkt26c_lastkarren_masse.csv` 7 Zeilen, `fca5873b00ecd48d7ae2fb4b777850619e373996f24108404061308eb796ec2f`
- `punkt27_sitzhoehe_kniehoehe.csv` 11 Zeilen, `2f05c862be6d14b6230cfb9111fc5eded437204f8587c637d72a09fe6ab76684`

Dazu die Suchprotokolle, bei 26c einschliesslich Nachtrag `3790bba5de134a260bb97235b55f05d5b16fd87ce679f148a1b470d346c1759b`.

Stichprobe, drei Werte gegen gespeicherte Belege (in diesem Lauf gelesen):

1. 村上家住宅: wörtlich `桁行22.2m、梁間11.4m` in `belege/26a/kunishitei_102_744.html` (SHA `5e90daf857c2bea8cd6b0e1a350d1a171f56c3e033c00e5b90aac7fb32632494`).
2. PMC9325221, Tujia-Modellhaus, Abschnitt 2.5.1: wörtlich `an opening of 12 m, a depth of 6.5 m, and a height from the ground to the eaves of 6.5 m` in `belege/26b/PMC9325221_epmc.xml` (SHA `3d5c66ea8e8e1a3495819c93ed3bd0bb41beccd918bff2f9c44c21b12d395588`). Die 6.5 m Traufhöhe steht in dem Satz zum Tujia-Zuozi-Haus, nicht in einer anderen Tabelle.
3. PMC9944090, Table 3: Sitzhöhe `h8` = 38 in der Spalte User Height 133–159 (EN 1729-1:2015), daneben 51 bei 174–207, in `belege/27/PMC9944090_fulltext.xml` (SHA `66e53f75007c32946d1118a2462cf6fc009f15321b0cf61f63b931585de660e0`).

Lücken, offen gelassen: Bei den Minka fehlen Traufhöhe, Firsthöhe, Dachneigung am einzelnen Haus und Traufüberstand fast überall (gedruckt sind Breite × Tiefe als 桁行 × 梁間). 26b: Stich der Traufschwingung, Neigung in Grad und Überstand leer. 26c: Raddurchmesser, Spurweite und Zahl der Ziehenden leer, zu China und Korea nichts Offenes. 27: eine Bank ohne Lehne mit Sitz- und Tischhöhe wurde nicht gefunden (die treffenden Zahlen sind Schulmöbel und Kniekehlenhöhe).

Von Alexandria offengelegt, von Koordi so übernommen:

1. Eine MDPI-PDF-URL wurde nach dem DOI-Schema selbst gebaut, Antwort HTTP 403, nicht umgangen. Die Werte stammen nicht aus dieser Datei, sondern aus dem PMC-XML (Suchprotokoll 26b).
2. `p26/build_27.py` wurde einmal per sed geändert (Überschreibung, vor jeder Ausgabe).
3. `__pycache__` liegt in der Sicherung, nicht in SHA256SUMS.
4. Fehlende Negativbelege 26c im Nachtrag.
5. Einige Belegdateien sind nicht referenziert (Hinweis des Prüfskripts, kein Fehler).

## 26a Fotos (Ordner `26a-minka/`)

`INDEX.csv` SHA `87bd0f2f5e778ace5e5408e14dba96d2f2e26df80354250b9dc30dc0c72c7772`, 8 Felder `datei;url;lizenz;wahrheit;beleg;status;mass;sha256`, 18 Zeilen laut `wc -l` (1 Kopf + 17 Daten). Alle 17 SHA im INDEX stimmen mit den Dateien überein, `file` jeweils `image/jpeg`. Dazu `INDEX_korr.csv` SHA `e9d3fa255f83a50c8174a1160879780f95137da0856dc929f8f1dbc4763e3df5`, `SUCHWEG.txt` und `KONTAKTBOGEN.jpg`. Lizenzen laut INDEX: 6× CC BY-SA 4.0, 4× CC0, 4× CC BY-SA 3.0, 2× CC BY 2.5, 1× CC BY 2.0. Kein NC, kein ND.

Zeilen 8, 9, 11 und 12 (Hirose, Ito, Kudo, Sasaki, Fotograf laut Wikitext Dddeco): Commons-API am 6.12.2026, extmetadata LicenseShortName `CC BY-SA 3.0`, UsageTerms «Creative Commons Attribution-Share Alike 3.0», Artist leer. Im Wikitext steht `{{GFDL-ja|migration=relicense}}`. BY-SA ist erlaubt (weder NC noch ND). Die Hauszuordnung steht nicht nur im Dateinamen: Im von ja.wikipedia importierten Wikitext stehen Hausname, Herkunftsort und Museum, dazu Commons-Kategorien (z. B. Hirose: «広瀬家住宅：山梨県塩山市上萩原 17ｃ後（川崎市立日本民家園）»). Marken dazu nur in `INDEX_korr.csv`.

## 26c Fotos (Ordner `26c-lastkarren/`)

`INDEX.csv` SHA `7dab4a1a9b23bce0e562b0228b51e5c191f8af35c8d79b9ece5f80e75beb1add`, ebenfalls 8 Felder einschliesslich `sha256`, 40 Zeilen laut `wc -l` (1 Kopf + 39 Daten). Alle 39 SHA stimmen, `file` jeweils `image/jpeg`. Dazu `INDEX_korr.csv` SHA `91f88ef8c0ef24aec9e16ad3ac30982658ec5ce8324aee67799ebfdfca10fd0f`, `SUCHWEG.txt` und `KONTAKTBOGEN.jpg`. Lizenzen laut INDEX: 18× Public domain, 8× CC BY-SA 4.0, 6× CC0, 3× CC BY-SA 3.0, 2× CC BY-SA 2.0, 1× CC BY 4.0, 1× CC BY 2.0. 29 passend, 10 nicht passend (bleiben im INDEX, nicht gelöscht). Kein NC, kein ND.

Zeile 11, Isabella-Bird-Holzstich: Commons-API LicenseShortName `CC BY-SA 4.0`, Vorlage `{{cc-by-sa-4.0}}`, Artist «Isabella (Bird) Bishop (1831-1904)», Datum auf der Seite 1885, Quelle National Library of Scotland. Unter der angegebenen Lizenz erlaubt. Hinweis in `INDEX_korr.csv`: Original aus den 1880ern, Autorin 1904 gestorben.

Zeilen 18 (`18_cn_mumm_peking_karren.jpg`, SHA `ba35e1fd2ed6d92a07bee98121e00851f0c463e11871b83ec10c68eb86f68df3`, 1251×937) und 21 (`21_cn_yamamoto_mule_cart_1906.jpg`, SHA `b94542e09922bdd8b8c7c14463819c2ef2a47c33b66310a726f011794e34d21c`, 1620×1145) sind nicht byteidentisch (aHash-Hamming 53 von 256). Mit dem Auge dasselbe Motiv, gleicher Augenblick: weisses Maultier, Planenkarren mit zwei Frauen, ein Mann daneben, gleiche Mauerschäden. Anderer Beschnitt (21 zeigt links eine weitere Person in der Türöffnung) und andere Reproduktion. Die Zuschreibung weicht ab: 18 Alfons von Mumm, *Ein Tagebuch in Bildern* 1902 (Commons `PD-old-auto`, deathyear=1924), 21 Sanshichiro Yamamoto, *Peking* 1906 (Commons `PD-Japan-oldphoto`). In `INDEX_korr.csv` als gleiches Motiv markiert, nicht als identische Datei.

## Teil 2

Fotos 26b und 27 kommen nach, sobald Fotosucher die INDEX-Dateien geliefert hat.
