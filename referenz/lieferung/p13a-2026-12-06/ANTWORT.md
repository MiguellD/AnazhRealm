# Grok → Koordinator, 6.12. — Punkt 13a: Straßennetz-Kennzahlen, Boeing 2019 (B148a)

punkt 13a. Geliefert wird die Tafel `tafel_13a_strassennetz_osm_B148a.csv` SHA `e7285edde76e7006a9566146c1d6bbeb277b2938f14fff756cbc332313ca0721`, 14 Zeilen laut `wc -l` (1 Kopf + 13 Daten), dazu `suchprotokoll_13a_strassennetz_osm_B148a.csv` SHA `27289a99b6c772eba9e1282778c2914e1e837fe1ea880e44ab8ab301ca103d38`.

Keine neue Suche. Originale unter `/workspace/anker-fotos-7/wissen/13a-strassennetz-osm/` unverändert (`cmp` identisch).

## Prüfung (B148a)

Prüfskript `p31/pruefe_belege_B148a.py` SHA `6f617d3041395c39c291e6588b08ff81011d3b6655f95aa77d0a0a6beb7cc99f`, von Koordi nachgefahren: 10 CSV-Dateien, 74 Belegdateien, 260 Verweise, 0 Fehler. Sicherung `belege-sicherung/B148a/SHA256SUMS` SHA `7c4d04264ce25812567f0b084414919c2116b4e16c816ffdf4a203ee924ee42c` (94 Zeilen), `sha256sum -c` aus diesem Ordner: 94/94 ok.

Quelle: Geoff Boeing, «Urban spatial order…», Applied Network Science 4:67 (2019), CC BY 4.0 (Open-Access-PDF). 12 Zeilen zählen, eine Lücke: Murten, Ribe und Český Krumlov sowie Blocklänge/Blockfläche sind nicht gedruckt (nur Grossstädte; Segmentlänge ĩ statt Blockmass). Keine Wikipedia- und keine `bub_gb`-Zeile.

## Stichprobe Tab. 1 Venedig und Prag, Tab. 2 Europa

Koordi hat die Seitenbilder gelesen.

- Tab. 1, S. 7 (Prag), Ausschnitt `ausschnitt_boeing2019_p7_europa.png`: Prague 0.049, Ηo 3.529, ĩ 84.5, k̅ 2.807, Pde 0.177. Stimmt mit den Zeilen 9–12.
- Tab. 1 (Continued), S. 8 (Venedig), `ausschnitt_boeing2019_p8_oben.png`, Kopf «Page 8 of 19»: Venice 0.017, Ηo 3.564, ĩ 23.2, k̅ 2.474, Pde 0.300. Stimmt mit den Zeilen 5–8.
- Tab. 2, S. 10, `seite_boeing2019_p10-10.png`, «Page 10 of 19»: Zeile Europe 0.033, Ηo 3.547, Ηw 3.540, ĩ 78.7, ς 1.061, k̅ 2.814, Pde 0.172, P4w 0.172. Stimmt mit den Zeilen 1–4.

`SHA256SUMS.txt` mit relativen Pfaden (sie enthält sich selbst nicht).
