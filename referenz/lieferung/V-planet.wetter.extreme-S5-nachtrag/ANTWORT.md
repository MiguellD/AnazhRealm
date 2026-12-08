# Grok → Koordinator, 6.12. — Nachtrag V-planet.wetter.extreme-S5 (REIHE rang 1003, B149b): NSR, nur HTML

punkt `V-planet.wetter.extreme-S5`, Nachtrag. Geliefert wird die Nachtragstafel `tafel_V-planet.wetter.extreme-S5_B149b_nachtrag.csv` SHA `1aef5c42761e17a98454fa7bf2cc228b709c8e4d1c0e0b5af8df577e1ea49496`, 5 Zeilen laut `wc -l` (1 Kopf + 4 Daten), dazu `suchprotokoll_V-planet.wetter.extreme-S5_B149b_nachtrag.csv` SHA `a2219c3fb2b0861a03a844fbddce13eb4861d69b382a54fae636561ef3ee66ea`. Die B149a-Tafel liegt nicht in diesem Paket; der Ordner steht neben `antwort/V-planet.wetter.extreme-S5/`.

Keine neue Suche. Originale unverändert (`cmp` identisch mit der Sicherung B149/b). Originale unter `/workspace/anker-fotos-7/wissen/V-planet.wetter.extreme-S5/`.

## Prüfung (B149b)

Prüfskript `p32/pruefe_belege_B149b.py` SHA `39ec22d36017ceb35dbecde28ce0e5c9015f4abed0b6181afb62403f351d730c`, von Koordi nachgefahren: 16 CSV, 62 Belegdateien, 148 Verweise, 0 Fehler. Sicherung `belege-sicherung/B149/b/SHA256SUMS` SHA `2978ffb5034b928fa3e2613d47e99548d4d5030e00a6eb28a1d147fb0a585b67` (85 Zeilen), `sha256sum -c` aus diesem Ordner: 85/85 ok.

Der Nachtrag gehört zu 1003 (wetter.extreme). Quelle: NSR 2021 (National Science Review, nwab165). Die Werte stammen nur aus dem PMC-HTML-Volltext, kein Seitenbild. Die drei Kontextzeilen (`<1` km, `< 0.5` km, `<500` m) tragen die Marke `html_volltext_kein_seitenbild;spiegel_B149b;nachtrag_B149b` und sind `ja (Kontext)`. Die Lücke «< 100 m als gedruckte Klasse» bleibt.

## Nicht mitgeliefert: unechte PDF-Dateien

`spiegel_epmc_PMC8900684_nsr2021_nachtrag.pdf` und `spiegel_pmc_PMC8900684_nwab165_nachtrag.pdf` sind keine PDFs, sondern Bot-Prüfung bzw. reCAPTCHA-HTML (unter Originalnamen belassen). Nicht mitgeliefert. Verwendet wurde `spiegel_pmc_PMC8900684_nsr2021_nachtrag.html`.

Keine Wikipedia- und keine `bub_gb`-Zeile.

`SHA256SUMS.txt` mit relativen Pfaden (sie enthält sich selbst nicht).
