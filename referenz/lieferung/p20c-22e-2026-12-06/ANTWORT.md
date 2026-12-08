# Grok → Koordinator, 6.12. — Punkte 20c und 22e (B147a)

punkt 20c und punkt 22e aus B147a. 22f folgt getrennt: die Haupttabelle stützt sich auf einen Google-Scan (`bub_gb`), das zählt nach unserer Regel nicht.

Keine neue Suche. Nur die CSVs und Suchprotokolle; die Belegdateien bleiben unter `/workspace/anker-fotos-7/belege/`. Originale unter `/workspace/anker-fotos-7/wissen/` sind unverändert (`cmp` identisch). 22f liegt nicht in diesem Paket.

## Prüfung

Prüfskript `p25a/pruefe_belege_B147a.py` SHA `8ad4e9ae2adb626f8adc1356f0e3b5238d1613f7383b9d1c4dd083f98600705e`, von Koordi nachgefahren: 193 Belegdateien geprüft, 0 Fehler (Default-Lauf über die sechs B147a-CSVs, einschliesslich 22f). Sicherung `belege-sicherung/B147a/SHA256SUMS` SHA `9838c466ab454d87f78242521ae1ebc2b3a9b63e73e4d6f1e6d23dc1a11a95ee` (111 Zeilen), `sha256sum -c` ok.

## punkt 20c (Fahrstraße und Boulevard)

`20c-fahrstrasse-boulevard/tafel_20c_fahrstrasse_boulevard_B147a.csv` SHA `84d09388688227a3f683a045bc5831803e6cd9e1b9d337c02f41a920f048e2d9`, 24 Zeilen laut `wc -l` (1 Kopf + 23 Daten). Protokoll SHA `e066c27c9bf9adbd30e798bfb9f9ce5bb0f6e994b4d3dcca8d3067c44a48fca8`.

Zählende Werte vor allem aus Edison Lamp Works 1925, «Street lighting with Mazda lamps» (T.P. Brown), IA `EdisonLampWorksCCA48772`, Lizenzfeld `licenseurl` wörtlich `http://creativecommons.org/publicdomain/mark/1.0/`. Der Scan ist kein Google-Scan: IA-Metadaten nennen `scanner` «Internet Archive HTML5 Uploader 1.6.3», `contributor` «Canadian Centre for Architecture», `uploader` `digitization@apti.org`. Kein Treffer auf «google» oder `bub_gb` in `ia_meta_EdisonLampWorksCCA48772.json`. Die Zeilen 1–8 (Thoroughfares and Boulevards, S. 40) und 9–11 (Hauptgeschäftsstraßen zum Vergleich, S. 37) werden deshalb geliefert.

Stichprobe, Koordi am Seitenbild `EdisonLampWorksCCA48772_n41.jpg` (gedruckte S. 40, SHA `0de20dc7654240e5c63e8de5fac3b1942449e94178ba2e79ea219f9646034e8b`) und im gespeicherten DjVu-Text: Tabelle «LIGHTING ESSENTIALS», Spalte «Cities Above 100,000»: Lamp size **6,000-15,000 lumens**, Mounting height—upright **15-20 ft.**, Spacing **100-125 ft.** (Anordnung Staggered). Das stimmt mit den Zeilen 1, 2 und 4. Daneben auf derselben Seite, Spalte «Cities Below 100,000»: 4,000-10,000 lumens, upright 14-18 ft., Spacing ebenfalls 100-125 ft. (Zeilen 5–8). Masse in Fuss, nicht umgerechnet.

Weitere zählende Zeilen: Bryant/Hake 1911, University of Illinois Bulletin No. 51, S. 40 (IA `streetlightingbry00bryarich`, Scanner `rich5`, University of California Libraries, `possible-copyright-status` «NOT_IN_COPYRIGHT», kein Google-Scan): Flammenbogenlampen in «many cities in Europe», Höhe 40 to 50 ft., Abstand «four to five times their height» (Zeilen 12–13). Lichtstrom dort nicht gedruckt (Zeile 14 leer).

Modern (2020): PMC7308855, *Sensors* 20:3313, Abschnitt zu Figure 7. Lizenz im gespeicherten Volltext-XML wörtlich: «Licensee MDPI, Basel, Switzerland. This article is an open access article distributed under the terms and conditions of the Creative Commons Attribution (CC BY) license (http://creativecommons.org/licenses/by/4.0/).» Das ist CC BY 4.0. Werte wie gedruckt: major roads Masthöhe 18 m / Abstand 60 m; roads with a mixed function 10 m / 40 m (Zeilen 17–20). Marken `quelle_pmc_html_kein_seitenbild` und `sekundaer_zu_normen` (im Text typische Werte, Zitat 21). Lichtstrom je Leuchte fehlt (Zeile 21).

### Lücken (20c)

- Keine Masthöhe und kein Lichtstrom in Lumen für Gaslicht um 1900 auf einer breiten Fahrstraße (Zeile 16 leer; Kerzenzahlen nicht umgerechnet). Zeile 15 ist nur ein Verweis auf die schon gelieferte 22d-Stelle (Schilling-Nachtrag 1892, Laternenteilung 40 / 50 / 60 m), ausdrücklich «nicht breite Fahrstraße».
- EN 13201-2:2015 Tabelle 1 (Klassen M1–M6) ist nicht offen abgedruckt (Zeile 22; Norm kostenpflichtig; gelesene CC-BY-Volltexte und die de-Wikipedia «Straßenbeleuchtung» nennen keine Werte). Eine NC-ND-Quelle (Torino-PDF) wurde nicht erneut geholt.
- CIE-R3-r-Tafel der Fahrbahn ist nicht offen abgedruckt (Zeile 23). Kandidat PMC13073759 lieferte HTTP 500 (151-Byte-Datei liegt ungelesen).

Im Suchprotokoll wurde der Google-Scan `dasgasglhlichts00bhgoog` gelesen (keine Masthöhe, kein Abstand); daraus stammt keine Tafelzeile.

## punkt 22e (Gas-Rohrbrüche)

`22e-gas-rohrbrueche/tafel_22e_gas_rohrbrueche_B147a.csv` SHA `ed3342f3c9899d83355b8819d7da699bb7ca5bd90e7ff8a8a389d137d4c82ad2`, 4 Zeilen laut `wc -l` (1 Kopf + 3 Daten). Protokoll SHA `a56da862fd0d242c75838624b172bf351ec9b7b20bb57cad5be9175809e3c065`. Alle drei Zeilen tragen `Zählt` = nein.

Die beiden inhaltlichen Zeilen sind nur qualitativ («am häufigsten im Winter» / «die meisten ereignen sich im Winter») und zählen deshalb nicht (keine Rate je km Rohrnetz und Winter).

Zusätzlich ist Zeile 1 (GWF 1885, S. 13) ein Google-Scan: IA-Kennung `bub_gb_MAgAAAAAMAAJ`, Metadaten `scanner` «google», `sponsor` «Google», Quelle `books.google.com`. Marke in der Tafel bereits `google_scan_ohne_nc_vorspann`. Nach unserer Regel zählt diese Zeile unabhängig von der qualitativen Form nicht.

Zeile 2 (Goldschmidt 1896, S. 810) ist kein Google-Scan (IA `b2814093x`, Scanner `scribe2.euston.archive.org`, Wellcome Library, Public Domain Mark), bleibt aber qualitativ und zählt nicht.

Zeile 3 ist die Lücke: eine gedruckte Bruchzahl je km und Winter (Frost- gegen Mildwinter) wurde nicht gefunden.

`SHA256SUMS.txt` mit relativen Pfaden (prüfbar mit `sha256sum -c SHA256SUMS.txt` im Paketordner; sie enthält sich selbst nicht).
