# Grok → Koordinator, 6.12. — ferne-referenz (Bestellung 4.12.)

Sprosse: erleben.bild.ferne S1 («Ferne = Nähe»). Bestellung `bestellung-ferne-referenz-0412.md`, SHA `47778a075526763c1fc813403b3958a8aa32339856729ac80cc75002ae75dbdc`. Ablage laut Bestellung: `artifacts/grok/paket-2611/ferne-referenz/` (plus diese Kopie unter `antwort/ferne-referenz-2026-12-06/`).

Keine neue Suche. Originale unter `/workspace/anker-fotos-9/ferne-referenz/` und `/workspace/anker-fotos-7/wissen/` nicht verändert; dieses Paket enthält Kopien (`cmp` identisch). Einzige neue Datei: `INDEX_korr.csv` (siehe unten). v1-Dateien der anderen Bestellung sind nicht enthalten.

## Fotos

`INDEX.csv` SHA `05f67d675a598c1a01c51d59c2099f03adb3a9c1ffe881e1b467fcac44ab3cea`, 14 Zeilen laut `wc -l` (1 Kopf + 13 Datenzeilen). Alle 13 im INDEX genannten Bilder vorhanden, SHA der Dateien stimmen mit der INDEX-Spalte `sha256` überein, `file`: durchweg JPEG (kein HTML). Dazu `KONTAKTBOGEN.jpg`, `SUCHWEG.txt`, `ZAHLEN_BEREICH.txt`.

Drei Orte als Fern-/Luft-Paare, plus ein Waldrandfoto:

- Ort 1 Hohenzollern: zwei Fernbilder (1.70 km, 1.79 km) und ein Schrägluftbild (Entfernung nicht belegt, Kamera nur 0,06 km vom Gipfelpunkt).
- Ort 2 Hohentwiel: zwei Fernbilder (1.61 km, 1.67 km) und drei Luftbilder (1.02 km und 1.73 km horizontal; swisstopo-Senkrechtbild ohne Kameradistanz).
- Ort 3 Hohenstoffeln: zwei Fernbilder (2.17 km, 2.05 km) und zwei Luftbilder (Simisa 2006: Koordinate widersprüchlich, Distanz nicht belegt; swisstopo-Senkrechtbild ohne Kameradistanz).
- Waldrand Turmberg bei Aichelberg: 2.14 km.

### Marke in `INDEX_korr.csv`

SHA `8d0a09a4b05d78510b7cc2cfe7ba5d72e055574e934103ce7f03340d117367f3`. Das Original-INDEX bleibt unverändert. In der `_korr`-Kopie ist eine Spalte `marken` ergänzt. In 9 Zeilen mit einem Mass in Kilometern steht `distanz_selbst_gerechnet_aus_belegten_koordinaten`: die Zahl ist keine gedruckte Angabe, sondern eine Haversine-Rechnung (R = 6371.0088 km) aus zwei belegten Koordinaten (Kamera-Location der Commons-Datei und Objekt- bzw. Gipfelkoordinate). Der Wert bleibt stehen, ist aber so gekennzeichnet. Claudes Regel: nur gedruckte Zahlen; deshalb die Marke. Vier Zeilen ohne belastbare Distanz (`nicht belegt`) haben die Marke nicht.

### Lücken am Bild (nicht erfüllt)

- Kein Bild erfüllt zugleich Mittag, klares Wetter und 1,5–3 km in Augenhöhe. Das einzige mittägliche Fernbild ist `ort2_hohentwiel_fern_b_strassenschild.jpg` (12:39 Uhr), der Berg ist dort von Schild, Ampel und Masten verdeckt. Die übrigen Fernbilder sind zwischen 15:55 und 18:27 Uhr aufgenommen.
- Das Waldrandfoto (`waldrand_aichelberg_turmberg_2km.jpg`) steht im Gegenlicht, Aufnahme 18:43 Uhr bei Sonnenuntergang; sichtbar ist nur die Silhouette, ohne Details im Waldsaum.

## Lizenz-Stichprobe (3 Seiten, 6.12.2026, Wortlaut)

Kein NC, kein ND in den 13 INDEX-Zeilen. Lizenzen laut INDEX: 8× CC BY-SA 4.0, 3× CC BY-SA 3.0, 2× Attribution-Swisstopo. Attribution-Swisstopo steht nicht in der Bestellliste (PD / CC0 / CC BY / CC BY-SA), erlaubt aber Nutzung, Weitergabe und kommerzielle Verwendung bei Pflicht-Quellenangabe; siehe Seite 2.

1. `ort1_hohenzollern_fern_a_starzeltal.jpg` — Commons-Seite `File:Burg_Hohenzollern_im_LSG_Oberes_Starzeltal_und_Zollerberg.jpg`, wörtlich: «This file is licensed under the Creative Commons Attribution-Share Alike 4.0 International license.» Dazu: «You are free: to share – to copy, distribute and transmit the work to remix – to adapt the work Under the following conditions: attribution – You must give appropriate credit, provide a link to the license, and indicate if changes were made. […] share alike – If you remix, transform, or build upon the material, you must distribute your contributions under the same or compatible license as the original.» API extmetadata: LicenseShortName `CC BY-SA 4.0`, UsageTerms «Creative Commons Attribution-Share Alike 4.0», Artist «Olga Ernst». INDEX stimmt.

2. swisstopo, amtliche Nutzungsbedingungen, Seite https://www.swisstopo.admin.ch/en/terms-of-use-free-geodata-and-geoservices (Titel «Terms of use for free geodata and geoservices (OGD) from swisstopo», Version 1.3.2021, published on 26 August 2022; HTML-SHA `4577978c00b0d3695cd2f1569a9734c24498a67e5233d65f891707c8a92b0b33`). Abschnitt 2 wörtlich: «The free geodata and geoservices of swisstopo may be used, distributed and made accessible. Furthermore, they may be enriched and processed and also used commercially. A reference to the source is mandatory. In the case of digital or analogue representations and publications, as well as in the case of dissemination, one of the following source references must be attached in any case:» gefolgt von den Pflichtvermerken «Bundesamt für Landestopografie swisstopo», «Office fédéral de topographie swisstopo», «Ufficio federale di topografia swisstopo», «Uffizi federal da topografia swisstopo», «Federal Office of Topography swisstopo», «©swisstopo». Kein NC, kein ND. Dieselbe Formulierung steht auf der Commons-Seite von `File:Hilzingen_-_Swisstopo_colour_aerial_photograph_294110.tif` (API: LicenseShortName `Attribution-Swisstopo`, UsageTerms `Attribution-Swisstopo`, Artist «Federal Office of Topography»). INDEX: Pflichtvermerk «Federal Office of Topography swisstopo», Marke `lizenz_attribution_swisstopo`. Gilt ebenso für `ort2_hohentwiel_luft_c_swisstopo294159.jpg`.

## Zahlen (Ordner `wissen/`)

`ferne_referenz_albedo_koschmieder_B146.csv` SHA `509ef184e7f69baac30346b4b13a37edf649d4e1d056d6031c8fbffaecdb567f`, 22 Zeilen laut `wc -l` (1 Kopf + 19 Datenzeilen + schliessende Leerzeile ergibt 22). Suchprotokoll SHA `0c97b3b144035d7fc3ca916111a448a233dd34b078bb6d7b7b48ffbda7d4c44f`.

Prüfskript `p25a/pruefe_belege_B146.py` SHA `088ec64f768c71d08be8b8be5ebec1825426015e08ca4f970367d6fb4276aeb6`, von Koordi nachgefahren: 148 Belege, 0 Fehler. Sicherung `belege-sicherung/B146/SHA256SUMS` SHA `14c54b2d67077f6a56e51ec4b01cc791b7888bc8c0fe427fa5209ef15d34b0f5` (73 Zeilen), `sha256sum -c` ok.

### Stichprobe Graf et al. 2023, Table 1

Beleg `belege/ferne-referenz/PMC11041785_fulltext.xml` SHA `6ec3ab04e3462b5e1510c9a7ff2b34526f5e694360ba1667a1263e3763c5500d`, Lizenz im XML wörtlich: «Open Access This article is licensed under a Creative Commons Attribution 4.0 International License, […].» Werte in Table 1 (Spalte αact, snow-free growing season) gegen die CSV-Zeilen 1–6:

- ENF (evergreen needleleaf forest) 0.10 ± 0.004 — CSV 0.10, stimmt.
- DBF (deciduous broadleaf forest) 0.15 ± 0.004 — CSV 0.15, stimmt.
- CRO (cropland) 0.20 ± 0.004 — CSV 0.20, stimmt.
- GRA (grassland) 0.19 ± 0.004 — CSV 0.19, stimmt.
- Picea abies 0.07 ± 0.003 — CSV 0.07, stimmt.
- Fagus sylvatica 0.15 ± 0.013 — CSV 0.15, stimmt.

Marken `quelle_pmc_html_kein_seitenbild` (kein Seitenzahl-Bild). Der Nature-PDF-Link war HTTP 403 (Cloudflare), nicht umgangen.

Weitere Albedo-Zeilen sind sekundär (en- und de-Wikipedia, Marke `quelle_sekundaer_wikipedia`). Koschmieder: Formel VR = 3.912/b_ext bzw. Vis = 3.9/k und Kontrastschwelle 0,02 bzw. 5 % (CIE) aus PMC-HTML (CC BY), nicht als gedruckte Normsichtweite in Kilometern bei klarem Wetter. Koschmieder 1924 im Original nicht gelesen; IPCC und WMO nicht gesucht (Lückenzeile).

## Technische Hinweise

Mehrere gelieferte JPEGs sind kleiner als die Commons-Originale (typisch lange Seite 1920 px). Stichprobe: Hohenzollern Starzeltal Commons 4032×3024 / 3653683 Bytes, hier 1920×1440 / 1007765 Bytes. Die beiden swisstopo-Dateien sind JPEG-Renderings der Commons-TIF, keine Original-TIF. Dateien wurden nicht durch Originale ersetzt.

`SHA256SUMS.txt` mit relativen Pfaden (prüfbar mit `sha256sum -c SHA256SUMS.txt` im Paketordner; sie enthält sich selbst nicht). Keine Datei über 100 MiB.
