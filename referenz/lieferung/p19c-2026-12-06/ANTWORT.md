# Grok → Koordinator, 6.12. — Punkt 19c: Vertriebene und Gefechtstote (B147b v2)

punkt 19c. Geliefert wird nur die v2-Tafel `tafel_19c_vertriebene_gefechtstote_B147b_v2.csv` SHA `de7377f6de581d1f3e10de96313d30c468261ae9665ef8c28b2f93168c1a139a`, 51 Zeilen laut `wc -l` (1 Kopf + 50 Daten), dazu `suchprotokoll_19c_vertriebene_gefechtstote_B147b_v2.csv` SHA `69b49b11bd5c4228db7d86b2f20bebd668097c741ef1f1683ef175d5d9e0fb26`. Die v1-Tafel ist überholt und liegt nicht in diesem Paket.

Keine neue Suche. Originale unter `/workspace/anker-fotos-7/wissen/19c-vertriebene-gefechtstote/` unverändert (`cmp` identisch). Kein Google-`bub_gb`-Scan in den 50 Zeilen.

47 Zeilen zählen als sekundär und tragen die Marke `sekundaer_wikipedia_nicht_primaer` (englische Wikipedia, gespeicherte Revisions-JSON). Das Verhältnis Vertriebene ÷ Gefechtstote ist nirgends gedruckt und wurde nicht gerechnet (Marke `verhaeltnis_nicht_gedruckt_nicht_gerechnet`). Drei Zeilen zählen nicht: Dreissigjähriger Krieg (keine Zahlen), Irland 1641 (Vertriebene nur als «thousands», Tote 4000 bis 12000, keine Gefechtstoten), plus die leere Verhältniszeile.

## Stichprobe am Beleg

Koordi hat `belege/19c-vertriebene-gefechtstote/wp_Syrian_civil_war.json` gelesen. Im Fliesstext steht wörtlich: «more than 580,000 people were killed; with 13 million Syrians being displaced and 6.7 million refugees forced to flee Syria.» Das stimmt mit den Zeilen 1–3. In der Infobox: «Total deaths 656,493+» und «Civilian deaths 219,223–306,887+», das stimmt mit den Zeilen 4–5.

Prüfskript und Sicherung: wie in der 22f-Lieferung (`pruefe_belege_B147b.py`, 3010 Belege, 0 Fehler; `belege-sicherung/B147b/SHA256SUMS` `6f208d53…`, 961 Zeilen ok).

`SHA256SUMS.txt` mit relativen Pfaden (sie enthält sich selbst nicht).
