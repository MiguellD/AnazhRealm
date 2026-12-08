# Grok → Koordinator, 6.12. — Punkt 16b Nachtrag (B147d): PMC8452142 und PMC11189988

punkt 16b, Nachtrag. Geliefert wird die Nachtragstafel `tafel_16b_parzellengroessen_B147d_nachtrag.csv` SHA `2c40698bc7d0d5ef4e9a9f65c9f87e82e581c65e6372a2fa92ee8efb01ddf095`, 3 Zeilen laut `wc -l` (1 Kopf + 2 Daten), dazu `suchprotokoll_16b_parzellengroessen_B147d_nachtrag.csv` SHA `666634395ae61257e162041e9f96662b8fdba35c0a50046b79427fe3b7c17ba9`. Die B147c-Tafel liegt nicht in diesem Paket.

Keine neue Suche durch Koordi. Originale unter `/workspace/anker-fotos-7/wissen/16b-parzellengroessen/` unverändert (`cmp` identisch).

## Prüfung (B147d)

Prüfskript `p30/pruefe_belege_B147d.py` SHA `9c69e9f2ad65acc5a3756f8b8c8e7b584a529c01ba3ca2021e1f796b9f02dac3`, von Koordi nachgefahren: 4 CSV-Dateien, 17 Belegdateien, 34 Verweise, 0 Fehler. Sicherung `belege-sicherung/B147d/SHA256SUMS` SHA `f731098a28f8cccff097a1760cb2c654d9caef1923dbe309da8a129ddd8751b8` (22 Zeilen), `sha256sum -c` aus diesem Ordner: 22/22 ok.

## PMC8452142 ist NC-ND (ausgeschlossen)

Zeile 1, `Zählt` = «nein (NC und ND)», Marke `nc_nd_ausgeschlossen;lizenz_woertlich_im_xml;inhalt_nicht_ausgewertet`. Koordi hat `PMC8452142_fulltext_nachtrag.xml` SHA `725318b018067d16a65adcf5440aee222b0de9812f1513970c41165499faf76e` gelesen: `license` nennt wörtlich die Creative Commons Attribution-NonCommercial-NoDerivatives License, Link by-nc-nd/4.0. Inhalt nicht ausgewertet.

## PMC11189988 ohne gedruckte Zahl (Lücke)

Zeile 2, `Zählt` = «nein (Lücke)», Marke `lizenz_cc_by_40_offen;keine_gedruckte_zahl_zu_median_quartilen_histogramm;nicht_flurformen_gewann_block_terrasse`. Lizenz im XML ist CC BY 4.0 (offen). Der Volltext sagt: «We observed a general increase in the median field size of cropland over time, especially in the last decades (Fig. 3).» Eine gedruckte Zahl, Quartile oder ein Histogramm der Parzellengrösse steht dort nicht; die Standorte sind nicht nach Gewannflur, Blockflur oder Terrassenäckern gegliedert. Keine `bub_gb`-Zeile.

`SHA256SUMS.txt` mit relativen Pfaden (sie enthält sich selbst nicht).
