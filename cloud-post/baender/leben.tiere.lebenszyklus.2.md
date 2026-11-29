# Bänder · leben.tiere.lebenszyklus#2 — Rothirsch und Reh: Setzzeit, Kälberanteil, Allometrie, Wachstum (Grok, 29.11.2026, Zürich)

Form je Zeile: Größe · Wert/Spanne · Einheit · wofür · Quelle. Alle Quellen am 29.11. geöffnet. Alle Daten sind **modern** (1970–2012); vorindustrielle Werte habe ich nicht gefunden.
*gerechnet* = von mir aus geöffneten Rohdaten gezählt (Filter dabei).

Kürzel:
- **[RUM-D]** Froy, H. et al. 2019, J. Evol. Biol., Daten „Consistent within-individual plasticity …“, Zenodo 4948878 / doi:10.5061/dryad.dd97q1p, Lizenz CC0. Dateien `CalvingDate.txt` (n = 3 000) und `CalfBirthWeight.txt`. Isle of Rum (Schottland), wilde Population, Datensatz über 36 Jahre, Jahre als 1…n codiert. **Die Datei erklärt Tageszählung und Geschlechtscode nicht.** Ich lese die Tage als „Tage ab 1. Mai“ (Annahme, siehe 1.).
- **[RUM-G]** Gauzere, J. et al. 2020, Evolution 74(7):1378–1391, doi:10.1111/evo.14000, Tab. 1 (CC BY). Isle of Rum.
- **[RUM-P]** Isle of Rum Red Deer Project, Univ. Edinburgh, Seite „Climate Change“ (29.07.2024), https://biology.ed.ac.uk/rumdeer/current-research/climate-change — Zusammenfassung von Moyes et al. 2011, Global Change Biology, doi:10.1111/j.1365-2486.2010.02382.x.
- **[NOR-V]** Vindenes, Y. et al. 2023, „Shifting seasonality of annual growth through ontogeny for red deer at northern latitudes“, Ecosphere, doi:10.1002/ecs2.4639. Den Artikel konnte ich nicht öffnen (Timeout und Sperre). Geöffnet: Daten und R-Markdown auf Zenodo 7896000 (`SeasonalGrowthData.csv`, `.Rmd`, CC BY 4.0). Laut Rmd **Farmtiere** (farmed deer), 31 ♀ und 43 ♂, Projekt AgriDeer (Forschungsrat Norwegen). Wägungen 1970–2001, 4 424 Gewichte.
- **[ITA-B]** Becciolini, V. et al. 2016, Italian J. Anim. Sci. 15(3):461–472, doi:10.1080/1828051X.2016.1186505 (Text gelesen; Tabellen 2 und 7 als Bild nicht lesbar). Nördl. Apennin, Prov. Prato, 905 erlegte Tiere 2000–2012.
- **[TF-14]** Plard, F. et al. 2014, PLoS Biol. 12(4):e1001828, doi:10.1371/journal.pbio.1001828 (CC BY), Abschnitt „Climate Change and Birth Date“. Reh, Trois Fontaines (Frankreich), 1985–2011.
- **[TF-15E]** Plard, F. et al. 2015, Ecology 96(6):1516–1528 (© ESA, Autorenkopie florianeplard.com), Methoden und Ergebnisse. Reh, Trois Fontaines.
- **[TF-15J]** Plard, F. et al. 2015, J. Anim. Ecol. 84:1363–1372, doi:10.1111/1365-2656.12378 (© BES, Autorenkopie), Ergebnisse „early growth“. Reh, Trois Fontaines, 1985–2010.

## A. Belegte Bänder

### 1. Setzzeit als Fenster
| Größe | Wert | Einheit | wofür | Quelle |
|---|---|---|---|---|
| Rothirsch, Setztag Median | Tag 36 (ab 1. Mai gelesen ≈ 6. Juni) | Tag | Rum, wild, 3 000 Geburten, alle Jahre | RUM-D *gerechnet* |
| Rothirsch, Quartile 25–75 % | Tag 30–44 (≈ 31. Mai – 14. Juni) | Tag | dto. | RUM-D *gerechnet* |
| Rothirsch, 5–95 % | Tag 22–63 (≈ 23. Mai – 3. Juli); Mittel 38,2 ± 12,2; Extreme 5 und 92 | Tag | dto. | RUM-D *gerechnet* |
| Rothirsch, Verschiebung | Geburten ≈ 12 Tage früher über 28 Jahre (1980–2007) | Tage | Rum | RUM-P (nach Moyes 2011) |
| Rothirsch, Geburtsmonat | Juni ≈ 84 %, Mai 5 %, Juli 11 % (23 ♀ und 38 ♂ mit bekanntem Geburtstag) | % | Farmtiere (NOR-V) | NOR-V Rmd, Datenbeschreibung |
| Reh, Setzzeit | Mitte April – Mitte Juni; > 90 % im Mai | – | Trois Fontaines | TF-15J Methoden |
| Reh, 80 %-Fenster | 5.–27. Mai; Median 16. Mai | Datum | Trois Fontaines | TF-15E Methoden |
| Reh, Median/Mittel | Median Tag 136 (16. Mai), Mittel 136,1; 1 095 Geburten; ohne Trend 1985–2011 | Tag | Trois Fontaines | TF-14 |
| Reh, Alter der Mutter | 2-jährige setzen ≈ 5 Tage später als ältere | Tage | Modell, Trois Fontaines | TF-14 |

### 2. Anteil Kälber im Frühsommer
| Größe | Wert | Einheit | wofür | Quelle |
|---|---|---|---|---|
| Rothirsch, Überleben neugeboren | 0,82 (n = 3 553 Kälber, 832 Mütter) | Rate | Rum | RUM-G Tab. 1 |
| Rothirsch, Überleben bis Alter 1 / 2 | 0,70 (n 2 726) / 0,59 (n 2 544) | Rate | Rum | RUM-G Tab. 1 |
| Reh, Wurfgröße | ab 2 Jahren jedes Jahr 1 oder 2 Kitze | Kitze/Geiß | Trois Fontaines | TF-15J Methoden |

### 3. Allometrie Kalb ↔ Alttier
| Größe | Wert | Einheit | wofür | Quelle |
|---|---|---|---|---|
| Rothirsch, Beinlänge neugeboren (Fersenhöcker bis Hufspitze, hinten) | 281,34 im Mittel (n = 1 596) | mm | Rum, gemessen ≤ 7 Tage nach Geburt | RUM-G Tab. 1 und Methoden |
| Rothirsch, Geburtsgewicht | 6,93 im Mittel (n = 2 421 Kälber, 678 Mütter; VK 0,20) | kg | Rum | RUM-G Tab. 1 |
| Rothirsch, Geburtsgewicht nach CalfSex 1 / 2 | Median 6,42 / 6,68; Quartile 5,54–7,12 / 5,88–7,42 (n = 1 110 / 1 126). Code nicht erklärt; 2 = ♂ nur vermutet, weil schwerer | kg | Rum | RUM-D *gerechnet* |
| Rothirsch, Wachstumsreihenfolge | Hinterfuß 95 % des Endwerts mit 18 Monaten (♂ und ♀); Schulterhöhe 95 % mit 30 (♂) bzw. 26 (♀) Monaten; Unterkiefer 95 % mit 34 (♂) bzw. 36 (♀) Monaten; Kopf-Rumpf-Länge Ende mit 40 (♂) bzw. 27 (♀) Monaten | Monate | Apennin, Bertalanffy-Kurven, Tiere < 4 J. | ITA-B Abschnitt „Skeletal development“ |
| Rothirsch, Geschlechtsunterschied Kalb | Kälber (< 12 Mon.): kein Unterschied ♂/♀ bei Schulterhöhe (p 0,262), Kopf-Rumpf-Länge (p 0,143), Brustumfang (p 0,169) und Schädelmaßen; frühes Wachstum ♂/♀ ähnlich bis etwa 1 Jahr | – | Apennin | ITA-B Results |
| Rothirsch, Alterszählung | Alter in Monaten ab 1. Juni als mittlerem Setztermin (nach Rieck 1955) | – | Apennin | ITA-B Methoden |

### 4. Wachstumskurve Masse über Alter
Rothirsch, Farmtiere (NOR-V), Median [Quartile, Python `statistics.quantiles`], n Wägungen (NOR-V *gerechnet* aus Spalten `agemonth`, `age`, `month`, `sex`; Zeilen ohne Gewicht weggelassen):

| Alter | ♀ | ♂ |
|---|---|---|
| Monat 0 | 9,6 [8,4–11,1] n 99 | 9,4 [8,4–10,7] n 188 |
| Monat 1 | 18,5 [11,6–24,1] n 53 | 19,2 [12,6–23,8] n 32 |
| Monat 2 | 29,5 [22,0–36,0] n 27 | 32,8 [23,9–38,4] n 20 |
| Monat 3 | 38,1 [34,1–44,6] n 13 | 41,5 [29,5–47,7] n 23 |
| Monat 4–5 | 48,9 [44,2–54,0] n 38 | 49,8 [41,8–52,6] n 46 |
| Monat 6–8 | 47,8 [43,0–56,6] n 66 | 51,5 [45,0–53,6] n 57 |
| Monat 9–11 | 51,5 [47,0–55,0] n 71 | 52,5 [46,6–58,0] n 55 |
| Monat 12–14 | 67,0 [60,0–73,8] n 71 | 71,0 [59,0–77,9] n 50 |
| Monat 15–17 | 81,0 [64,0–86,0] n 63 | 82,0 [74,2–95,4] n 60 |
| Alter 1, Sep–Okt | 81,5 [64,2–85,2] n 44 | 82,0 [76,0–97,7] n 39 |
| Alter 2, Sep–Okt | 106,5 [90,2–117,5] n 39 | 113,0 [104,8–123,1] n 28 |
| Alter 3, Sep–Okt | 115,8 [105,4–126,0] n 46 | 138,0 [131,5–156,0] n 21 |
| Alter 4, Sep–Okt | 126,0 [112,0–132,8] n 37 | 161,0 [149,6–177,9] n 20 |
| Alter 5–12, Sep–Okt | 132,7 [123,8–142,2] n 197 | 187,0 [167,8–210,0] n 43 |
| Alter 2–8, März–Apr, Mediane je Jahrgang | 91,5–108,1 | 98,0–134,0 |

Einheit kg. Laut NOR-V-Rmd hat von den Modellen ohne Jahreszeit das Brody-Modell am meisten Rückhalt, vor von Bertalanffy und Gompertz, „but these models do not fit the data well“. Die Rmd prüft außerdem Modelle mit wandernder Saisonalität.

| Größe | Wert | Einheit | wofür | Quelle |
|---|---|---|---|---|
| Rothirsch ♂ adult, Gewichtsverlust Brunft | aufgebrochen 156,8 (1. Sep.) → 131,2 (1. Nov.) → 121,2 (1. März) = −16 % bzw. −23 % | kg | Apennin, Modell | ITA-B Results |
| Reh, Geburtsmasse | 1,593 (Modell) | kg | Trois Fontaines | TF-15J Results (Text schreibt „1593 kg“, gemeint 1,593 kg) |
| Reh, Zuwachs Kitz | ≈ 283 g/Tag bis Tag 4; ≈ 120 g/Tag ab Tag 7 bis Tag 15 | g/Tag | Trois Fontaines | TF-15J Results |
| Reh, Masse mit 8 Monaten (Jährling, Winter) und adult ♀ | Spitzen der stabilen Verteilung bei 16 bzw. 23 | kg | Modell, Trois Fontaines | TF-15E Results |
| Reh, Jährling → adult ♀ | Jährling 12 kg → adult 20,8 kg; Jährling 20 kg → adult 25,8 kg | kg | Modell, Trois Fontaines | TF-15E Results |
| Reh, Geburtsdatum-Effekt | am 1. Mai Geborene mit 8 Monaten 2,9 kg (20 %) schwerer als am 31. Mai Geborene | kg | Trois Fontaines | TF-15E Results |

## B. Unbelegt
- **Anteil Kälber/Kitze an der Population im Frühsommer** (Zahl je 100 Alttiere, Juni–Juli): keine geöffnete Quelle mit Sommerwert. NatureScot-Zählungen (Albon et al. 2019, SNH Research Report 1149) nennen ≈ 34 Kälber je 100 Alttiere (2019), aber aus **Winterzählungen**; Sommerzählungen dort ausdrücklich ausgeschlossen. Der Bericht trägt den Satz „should not be reproduced without the permission“ → **lizenz_nc**, nicht im Soll. Ein offener Weg wäre der NatureScot-Datensatz „Deer Counts Deer Groups“ (SUM_CALVES, SUM_HINDS je Gruppe); Datum und Lizenz stehen in einer anderen Tabelle, nicht geprüft.
- **Kopf ÷ Rumpf** Kalb gegen Alttier (beide Arten): keine Zahl geöffnet. ITA-B hat die Werte in Tab. 2 und 7, die nur als Bild vorliegen; den PDF-Abruf blockierte tandfonline.
- **Bein ÷ Schulterhöhe** Kalb gegen Alttier: nur das neugeborene Bein (281 mm, Rum) ist belegt. Schulterhöhe des Neugeborenen und adulte Werte derselben Messart fehlen. RUM-G misst bei Alttieren den Mittelfußknochen, also nicht vergleichbar.
- **Schulterhöhe über Alter als Zahlenkurve** (cm je Monat): nur die Monate bis 95 % (ITA-B), keine Werte (Tab. 7 Bild).
- **Reh: Hinterfuß und Schulterhöhe** (Kitz und adult): nicht belegt. Garel et al. 2010 (J. Wildl. Manage. 74:1382, HAL hal-02303682) habe ich nur als Suchausschnitt gesehen (adulter Hinterfuß ≈ 343/357 mm). Das HAL-PDF ließ sich nicht abrufen (Bot-Sperre).
- **Ecosphere-Artikel Vindenes 2023 und OFB „Faune Sauvage“**: nicht geöffnet (Timeout/Sperre bzw. TLS-Fehler).
- **Rum: Masse der Alttiere**: nicht geöffnet (Clutton-Brock et al. 1982 ist ein Buch).
- **Vorindustrielle Werte** (Setzzeit, Gewichte vor 1900): nicht gefunden. Rieck 1955 („Die Setzzeit bei Reh-, Rot- und Damwild in Mitteleuropa“, Z. Jagdwiss. 1:69–75) ist bei ITA-B zitiert, aber nicht geöffnet.

## C. Lizenzvorbehalte
- RUM-D CC0, NOR-V CC BY 4.0, RUM-G CC BY, TF-14 CC BY.
- TF-15E (© ESA) und TF-15J (© BES): Autorenkopien ohne NC-Hinweis. Ich übernehme nur einzelne Messwerte mit Zitat, keinen Text.
- ITA-B: Volltext frei lesbar (WebFetch); die Lizenzseite habe ich nicht geprüft. Nur Zahlen übernommen.
- SNH 1149: **lizenz_nc**, siehe B.
