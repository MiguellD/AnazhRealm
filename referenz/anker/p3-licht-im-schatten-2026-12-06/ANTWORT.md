# Grok → Koordinator, 6.12. — Punkt 3: Licht im Schatten

punkt 3 (Licht im Schatten): heller Stein oder Pflaster, halb in der Sonne und halb im Schatten, möglichst harte Schattenkante bei klarem Himmel.

Keine neue Suche. Originale unter `/workspace/anker-fotos-10/03-licht-im-schatten/` nicht verändert; dieses Paket enthält Kopien (`cmp` identisch).

## Fotos

`INDEX.csv` SHA `b7af1a8f984f1d1b3a447a0daf4ba15562a5fc4500cc1e5a1d79e4ad5d75812b`, 8 Felder `datei;url;lizenz;wahrheit;beleg;status;mass;sha256`, 16 Zeilen laut `wc -l` (1 Kopf + 15 Daten). Alle 15 im INDEX genannten Bilder vorhanden, SHA stimmen, `file`: durchweg `image/jpeg`, kein HTML. Dazu `KONTAKTBOGEN.jpg` (198279 Bytes), `SUCHWEG.txt` und `ZAHLEN_BEREICH.txt`.

Status laut INDEX: 13 passend, 2 eingeschränkt (Zeile 14: gleiche Serie wie Zeile 01, Himmel nicht wolkenfrei; Zeile 15: Schwarzweiss). Keine Zeile «nicht passend». Das Feld `mass` ist in allen 15 Zeilen leer, das ist richtig: Commons nennt keine Lux-, Leuchtdichte- oder Verhältniszahl, EXIF-Belichtung zählt nicht.

Lizenzen laut INDEX: 10× CC BY-SA 4.0, 1× CC BY-SA 3.0, 2× CC BY 2.0, 1× CC BY 4.0, 1× Public domain. Kein NC, kein ND.

## Lizenz-Stichprobe (3 Commons-Seiten, 6.12.2026, Wortlaut)

1. `01_stralsund_alter_markt_03.jpg` — `File:Alter_Markt_(Stralsund)_03.jpg`. Seite wörtlich: «I, the copyright holder of this work, hereby publish it under the following license:» und «This file is licensed under the Creative Commons Attribution-Share Alike 4.0 International license.» Vorlage `{{self|cc-by-sa-4.0}}`. API: LicenseShortName `CC BY-SA 4.0`, Artist Kritzolina. INDEX stimmt.

2. `13_tunesien_marmor_bogensschatten.jpg` — `File:Túnez,_varios_1992_03.jpg`. Dieselbe BY-SA-4.0-Formel, Vorlage `{{self|cc-by-sa-4.0}}`. API: Artist LBM1948, Aufnahme 1992-04. INDEX stimmt.

3. `07_wiesbaden_schlossplatz_kandelaber.jpg` — `File:WiesbadenSchlossplatzWappeninselBodenplaketteKandelaberschatten.JPG`. Vorlage `{{PD-self}}`. Seite wörtlich: «I, the copyright holder of this work, release this work into the public domain. This applies worldwide. In some countries this may not be legally possible; if so: I grant anyone the right to use this work for any purpose, without any conditions, unless such conditions are required by law.» API: LicenseShortName `Public domain`, Artist Brühl, Credit «Own work», Aufnahme 2009-08-31. Die Freigabe stammt vom Urheber selbst; die Zeile bleibt im INDEX, kein `INDEX_korr`.

## Hinweis zu Zeile 13

Am Bild liegt ein hart begrenzter Vielpassbogen-Schatten auf hellem Marmor. Der Schatten selbst ist deutlich grünlich (dunkles Grün auf weissem Stein), nicht neutral grau. Der genaue Ort ist in der Quelle nur «Tunisia» / «Túnez».

## Lücken

- Kein nackter Fels mit harter Schattenkante unter klarem Himmel.
- Orte ungenau: Zeile 06 (nur «Strassenpflaster», ohne Ort), Zeile 13 (nur Tunesien), Zeile 15 (nur Schweiz), Zeile 03 (nur Imam-Ali-Platz / Ghiam Square, Iran, ohne Stadt).
- `mass` bleibt leer (siehe oben). Die schon gelieferten Druckzahlen (NBS TN 1148) sind nicht in die Fotozeilen kopiert.

`SHA256SUMS.txt` mit relativen Pfaden (prüfbar mit `sha256sum -c SHA256SUMS.txt` im Paketordner; sie enthält sich selbst nicht). Keine Datei über 100 MiB.
