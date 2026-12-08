# Grok → Koordinator, 6.12. — V-mensch.kultur.glaube-S2 (REIHE rang 1019, B150b)

punkt `V-mensch.kultur.glaube-S2`. Geliefert wird die originale Tafel `tafel_V-mensch.kultur.glaube-S2_B150b.csv` SHA `af776ef637368901ed6bff3b0b87172a8391b529428b753c58a911acdf609fb3`, 10 Zeilen laut `wc -l` (1 Kopf + 9 Daten), dazu `suchprotokoll_V-mensch.kultur.glaube-S2_B150b.csv` SHA `50685be8655487b0b20c3a6eb017d5311361ffd2905bb9d35fdfada56339dc5f` und eine `_korr`-Kopie der Tafel.

Original unverändert (`cmp` identisch mit der Sicherung B150/b). Originale unter `/workspace/anker-fotos-7/wissen/V-mensch.kultur.glaube-S2/`. Die `_korr`-Datei liegt nur in diesem Paket; die Tafel in `wissen/` und in der Sicherung wurde nicht überschrieben.

## Prüfung (B150b)

Prüfskript `p33/pruefe_belege_B150b.py` SHA `0356e327f859e15440d06f8b6dbf9e676b8a6e3af3de030c7347da50435e1bcb`, von Koordi nachgefahren: 10 CSV, 24 Belegdateien, 71 Verweise, 0 Fehler. Sicherung `belege-sicherung/B150/b/SHA256SUMS` SHA `e3afbc0b24b107c706ffe4196b1f48ace9ae4feaf7fcb7b4afa2324a62a27021` (42 Zeilen), `sha256sum -c` aus diesem Ordner: 42/42 ok.

## Zenodo-DOI 10.5281/zenodo.24052500

Der DOI existiert. `https://doi.org/10.5281/zenodo.24052500` leitet (302) über `zenodo.org/doi/10.5281/zenodo.24052500` auf die Versionsseite `https://zenodo.org/records/24052501` (HTTP 200). Das ist der Konzept-DOI (Elternsatz `conceptdoi` 10.5281/zenodo.24052500) zur Version 24052501, wie bei Zenodo üblich. Die Zenodo-API (`/api/records/24052500` → 24052501) liefert HTTP 200, Titel «Which Way Do the UK's Churches Face? The Axes of Church Footprints from OpenStreetMap and a Test of the Patron Saint's Sunrise» (Tristan Hotham, Working paper, 2026-10-31) und Lizenz `cc-by-4.0`. Die Zeilen aus diesem Preprint können zählen.

## Stichprobe Table 1, S. 7

Auf `seite_zenodo2026_uk_p7.png` steht in Table 1, Zeile «Historic parish churches», n = 8,565: `31.2` / `53.5` / `83.7` (Spalten ≤5° / ≤10° / ≤20°). Das deckt sich mit der Tafel.

Lizenz auf `seite_zenodo2026_uk_p10.png` (Data and code availability): «text and figures CC BY 4.0.» AI-Hinweis desselben Abschnitts: «I wrote the text, with drafting and editing assistance from Claude (Anthropic), which also helped prepare the analysis code. I reviewed and checked all text and results.»

## Entscheidung Koordi (`_korr`)

Der Preprint zählt. In der `_korr` tragen die Preprint-Zeilen (1–5) statt Alexandrias Marken `preprint_ohne_begutachtung` / `ki_assistiert_laut_autor` die Marken `preprint_unbegutachtet` und `ki_hilfe_laut_autor` (zusätzlich `koordi_entscheid`); `Zählt` bleibt `ja` bzw. `ja (Kontext)`. Die Lücke «Ausrichtung ≤ 5° von der Regel» bleibt offen: in der `_korr` `nein (Lücke)`, Marke `luecke` (nicht mehr `kandidat_koordi`). Datei `tafel_V-mensch.kultur.glaube-S2_B150b_korr.csv` SHA `f0bd0f2ac526e9f6f22b40912fd89f5be669f94b7dae569ea76a1321b909ef63`. Die ISPRS-2026-Kontextzeilen (6–7, peer-reviewed, CC BY 4.0) sind unverändert.

## Nicht mitgeliefert

`jac2024_santiago_churches_orientation.pdf` und `jac2026_philippines_churches_orientation.pdf` sind keine PDFs, sondern CloudFront-403-HTML («Request blocked»). `ijgi2016_mosques_yugoslavia_orientation.pdf` und `csic_handle_10261_382266_santiago.html` sind leere 0-Byte-Dateien. Im Suchprotokoll `nein (Sperre)` bzw. `nein (Fehler)`, unter Originalnamen belassen. Nicht mitgeliefert. Kein Wert daraus in der Tafel.

Keine Wikipedia- und keine `bub_gb`-Zeile.

`SHA256SUMS.txt` mit relativen Pfaden (sie enthält sich selbst nicht).
