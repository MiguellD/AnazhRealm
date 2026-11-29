# Bänder · mensch.menge.seuche.17-11 — Nachtrag A7b: Rhinovirus, Symptomanteil, Husten (Grok, 29.11.2026, Zürich)

Nachtrag zu `mensch.menge.seuche.md` (14:47-Band, unverändert). Bezug: grok.md-Abschnitte 17:11 / 17:14.
Form je Zeile: Größe · Wert/Spanne · Einheit · wofür · Primärquelle. Alle Quellen am 29.11.2026 geöffnet.
„gerechnet“ = von mir aus offenen Zahlen der genannten Quelle gerechnet (Rechenweg dabei), kein Modelllauf.
Marken: **[modern]** = Schätzung aus Daten nach 1900. **sekundär** = Zahl aus Übersicht, Primärquelle nicht geöffnet.
Nur veröffentlichte epidemiologische Kennzahlen; nichts zu Herstellung, Verbreitung oder Verstärkung.

Kürzel (neu):
- **[BOOM24]** Boom, T. T., de Hoog, M. L. A., Westerhof, I., Jaddoe, V. et al. (18 Autoren) 2024: Age-specific SARS-CoV-2 transmission differed from human rhinovirus in households during the early COVID-19 pandemic. J. Infect. 89(2):106218, doi:10.1016/j.jinf.2024.106218 (CC BY 4.0 laut Crossref). Volltext, Tab. 2. CoKids-Studie, Niederlande, Aug 2020–Jul 2021.
- **[PEL08]** Peltola, V. et al. 2008: Rhinovirus transmission within families with children: incidence of symptomatic and asymptomatic infections. J. Infect. Dis. 197:382–389, doi:10.1086/525542; nur PubMed-Abstract (PMID 18248302). Turku, Finnland.
- **[BYI15]** Byington, C. L. et al. 2015: Community surveillance of respiratory viruses among families in the Utah BIG-LoVE study. Clin. Infect. Dis. 61(8):1217–1224, doi:10.1093/cid/civ486; Volltext PMC4583580, Abschnitte Results/Discussion, Abb. 2A.
- **[ADL18]** Adler, F. R. et al. 2018: (gleiche Utah-Daten, Übertragung im Haushalt). PLoS ONE 13(7):e0199388, PMC6059387 (CC BY).
- **[BEN26]** Benhamou, W., Howerton, E., Park, S. W., Viboud, C., Metcalf, C. J. E., Grenfell, B. T. 2026: Leveraging perturbations to infer the population dynamics of human rhinovirus and interaction of influenza A virus. PLoS Comput. Biol. 22(9):e1014784, doi:10.1371/journal.pcbi.1014784; Abschnitt zu Fig 5. Modellschätzung (SIRS an Meldedaten USA/Kanada).
- **[URK08]** Urkin, J., Ishay, Y., Bilenko, N., Bar-David, Y., Gazala, E., Mijalovsky, A., Lapidus, V. 2008: Night-time cough in children with acute wheezing and with upper respiratory tract infection. Prim. Care Respir. J. 17(4):217–221, doi:10.3132/pcrj.2008.00038 (PDF nature.com/articles/pcrj200838.pdf), Tab. 2 und Text „Cough analysis“. **Vermerk auf dem PDF: „Copyright GPIAG – reproduction prohibited“** — hier nur einzelne Zahlen zitiert, kein Text/keine Tabelle übernommen.
- **[CH21]** Lee, K. K., Davenport, P. W., Smith, J. A. et al. 2021: Global Physiology and Pathophysiology of Cough: Part 1: Cough Phenomenology — CHEST Guideline and Expert Panel Report. Chest 159(1):282–293, doi:10.1016/j.chest.2020.08.2086; PMC8640837, Abschnitte „Physiological Mechanics of Cough“ und Schallabschnitt (Fig 4). Übersicht → **sekundär**; Primär dort Ref. 76–79 (Debreczeni 1987; Kelemen 1987; Korpas 1987, alle Bull. Eur. Physiopathol. Respir. 23 Suppl. 10; Van Hirtum & Berckmans 2002, Med. Eng. Phys. 24:535) — nicht geöffnet.
- Bereits im 14:47-Band: CAR, LEU, LAU12, LEE13, BIG.

## A · belegt

### A1 · Rhinovirus: sekundäre Befallsrate (SAR) im Haushalt und R0

| Größe | Wert/Spanne | Einheit | wofür | Primärquelle |
|---|---|---|---|---|
| RV-SAR im Haushalt, alle Kontakte | 40,9 [95 % KI 34,8–47,4] | % je Haushaltskontakt | 83 RV-Ausbrüche in 307 Haushalten (1209 Pers.), PCR/MLPA [modern]; Autoren: SAR eher unterschätzt (Kontakte nur bei Beginn und bei neuer Atemwegserkrankung beprobt) | BOOM24, Tab. 2 |
| dto. nach Alter Indexfall | < 12 J 38,1 [30,9–45,8] · 12–17 J 20,0 [7,25–44,4] · > 17 J 54,7 [44,0–65,0] | % | dto. | BOOM24, Tab. 2 |
| dto. nach Alter Kontakt | < 12 J 63,5 [54,1–71,9] · 12–17 J 41,4 [15,1–73,7] · > 17 J 27,4 [21,0–35,0] | % | dto. | BOOM24, Tab. 2 |
| Empfänglichkeit Kinder vs. Erwachsene (RV) | aOR 4,42 [2,67–7,31] | – | dto. | BOOM24 |
| Infektionsrate je Familienmitglied, RV-positiver Index | Geschwister 1,00 (n = 17) · Eltern 0,50 (n = 14) | Infektionen/Person | Familien mit Kindern, Turku [modern]; Streuung im Abstract nicht angegeben | PEL08 (Abstract) |
| dto., RV-negativer Index (Hintergrund) | Geschwister 0,54 (n = 24) · Eltern 0,23 (n = 30) | Infektionen/Person | dto. | PEL08 (Abstract) |
| RV R0, Mittel über die Saison (Modell) | USA 1,16–2,04 · Kanada 1,24–1,42 (je Region) | – | SIRS-Fit an RV-Meldedaten [modern, Modell] | BEN26 |
| RV Reff in normalen Saisons | ≈ 0,8–1,5 | – | dto. | BEN26 |
| RV R0, Literaturspanne | 1,2–2,7 | – | **sekundär**, in BEN26 zitiert (Ref. 60–63, nicht geöffnet) | BEN26 |

**Prüfung Gesetzesannahme 0,6–0,8:** Als R0 nicht gedeckt — alle geöffneten R0-Werte liegen > 1 (1,16–2,04; Literatur 1,2–2,7); R0 < 1 hieße, RV könnte sich nicht halten. Als SAR je Haushaltskontakt passt 0,6–0,8 nur für **Kinder als Kontakte** (63,5 %, KI 54–72) bzw. Geschwister bei PEL08 (1,00 Inf./Person, nicht dasselbe Maß); Erwachsene als Kontakte 27 %, alle Kontakte 41 %. Gemeinde-SAR (Schule/Arbeit/Straße) für RV: **nicht gefunden** (siehe B).

### A2 · Anteil Infizierter MIT Symptomen (Rhinovirus und Influenza)

| Größe | Wert/Spanne | Einheit | wofür (Definition) | Primärquelle |
|---|---|---|---|---|
| Rhinovirus, symptomatisch | 56 (= 100 − 44 % asymptomatisch von 416 RV-Episoden) | % der PCR-Nachweis-Episoden | wöchentliche PCR unabhängig von Symptomen, 26 Haushalte, 108 Pers., 4166 Personenwochen, Utah 2009–10 [modern] | BYI15 |
| dto. Kinder < 5 J · ältere Kinder/Erwachsene | 67 · 51 | % | dto. | BYI15 (Discussion) |
| dto. Kleinkinder, Finnland | 86 | % | **sekundär**, in BYI15 zitiert nach Peltola (Ref. 31) | BYI15 → PEL08 |
| Influenza A, symptomatisch | 76 | % der PCR-Nachweis-Episoden | dto. Utah (Fallzahl Influenza klein, KI im Text nicht angegeben) | BYI15, Abb. 2A/Text |
| alle Viren, symptomatisch | 56 (440/783) · Kinder < 5 J 69 vs. älter 50 (OR 2,21 [1,68–2,92]) | % | dto. | BYI15 |
| Übertragung im Haushalt | nur Kinder und Symptomatische übertrugen; bis zur Hälfte der Nachweise asymptomatisch; mittlere RV-Ausscheidung 10–11 d | – | Modell an Utah-Daten [modern] | ADL18 |
| Influenza, symptomatisch (aus 14:47-Band) | Ausbrüche mit Virusnachweis 84 (= 100 − 16 [13–19]) · Freiwillige 66,9 [58,3–74,5] · serologisch bereinigt 15–35 (= 100 − 65…85) | % | gerechnet aus LEU bzw. CAR | LEU, CAR |

**Welche Definition passt zu 0,75:**
- **Passt:** Influenza mit **Virusnachweis** (PCR-Haushaltsüberwachung 76 % BYI15; Ausbruchsuntersuchungen 84 % LEU); knapp noch Freiwillige 66,9 % (KI bis 74,5 %, CAR).
- **Passt nicht:** Influenza **serologisch** über ganze Epidemien (15–35 % symptomatisch, LEU) — Faktor 2–5 daneben.
- **Rhinovirus:** 0,75 ist zu hoch für die Gesamtbevölkerung (56 %, BYI15); passt nur für Kleinkinder (67 % Utah, 86 % Finnland sekundär). Für Erwachsene eher ~0,5.

### A3 · Husten: Dauer eines Hustenstoßes, Stöße je Serie (Bout), Form

| Größe | Wert/Spanne | Einheit | wofür | Primärquelle |
|---|---|---|---|---|
| Stöße je Bout, URTI-Kinder | Mittel 3,64 ± 1,94 · Spanne 2–11 · Median 3 | Stöße/Bout | 22 Kinder (Alter 3,7 ± 1,5 J) mit oberem Atemwegsinfekt, Nachtaufnahme, 1504 Stöße in 423 Bouts [modern]; Bout = Stöße bis zu einer Einatmung, > 4 s Pause = neuer Bout | URK08, Tab. 2 |
| Dauer eines Bouts, URTI-Kinder | Mittel 2,96 ± 2,33 · Spanne 1,01–10,47 · Median 2,31 | s | dto. | URK08, Tab. 2 |
| Stöße je Sekunde im Bout, URTI-Kinder | Mittel 1,36 ± 0,30 · Spanne 0,61–1,83 | /s | dto. | URK08, Tab. 2 |
| Schalldauer je Hustenstoß, URTI-Kinder | ≈ 0,75 (51,22 s Gesamtschalldauer / 68,40 Stöße, je Mittel pro Kind; Medianquotient 36,98/44 ≈ 0,84) | s | **gerechnet** aus URK08 Tab. 2 (Quotient von Mittelwerten, keine Streuung ableitbar) | URK08, gerechnet |
| Stöße/Bout bei Atemweginfekt-Kindern mit Giemen (Vergleich) | 3,79 ± 1,51 (Median 3); Bout 3,74 ± 1,77 s | – | 27 Kinder, n.s. ggü. URTI | URK08, Tab. 2 |
| Schalldauer eines typischen Hustenstoßes | gesund ≈ 410 ms · Asthma/Bronchitis bis 600 ms · **akuter viraler Husten bis 1 s** | ms | **sekundär**, Übersicht (Primär Ref. 76–79 nicht geöffnet), keine Streuung | CH21 |
| Häufigstes Muster | 2 Ausstöße je Einatmung (Reakzeleration) | Stöße/Einatmung | **sekundär** | CH21 (Ref. 12) |
| Bout-Definition in akustischer Zählung | Husten mit Pausen < 2 s | s | **sekundär** | CH21 (Ref. 8, 9) |
| Form | Schall dreiphasig: explosiv – ruhig-intermediär – stimmhaft (abklingend); stimmhafte Phase fehlt bei ≈ 1/3 der Personen. Strömung: Einatmung – Kompression (Glottis zu) – Ausstoß-Spitze – Plateau | – | **sekundär** | CH21, Fig 2A, Fig 4 |
| Stöße je Bout, Erwachsene akuter Infekt | ≈ 4,2 (= 14,9/h × 24 h / 85 Bouts) | Stöße/Bout | **gerechnet, grob**: geometrisches Mittel ÷ Median, verschiedene Statistiken gemischt — nur Größenordnung | LEE13, gerechnet |

## lizenz_nc

- Für A7b **keine** Zahl aus CC-BY-NC-Rohdaten oder Google-Scans mit NC-Bitte verwendet. POLYMOD (POL) und Pfeilsticker (PF63) bleiben wie im 14:47-Band dort im lizenz_nc-Teil.
- Hinweis statt NC: URK08-PDF trägt „Copyright GPIAG – reproduction prohibited“ → nur Einzelzahlen zitiert (oben in A, da Zitat von Zahlen keine Vervielfältigung ist); bei Bedenken nach hier verschieben.
- WHO-Arbeitspapier TF68 (Vermerk „should not be reviewed, abstracted or quoted without the agreement of WHO“) wird in A7b **nicht** verwendet; Vermerk gilt weiter für den 14:47-Band.

## B · unbelegt (mit Grund)

- **Rhinovirus-SAR je Kontaktart außerhalb des Haushalts (Schule, Arbeit, Gemeinde):** keine Primärquelle mit Zahl gefunden; BOOM24/PEL08/BYI15 nur Haushalt.
- **Rhinovirus R0 aus einer Primärstudie mit Streuung:** nur Modellschätzung BEN26 (Medianspannen ohne KI im gelesenen Text; KI nur in Abb. 5) und Literaturspanne sekundär.
- **Rhinovirus-Symptomanteil mit KI:** BYI15 gibt Prozente ohne KI im Text; PEL08 Symptomanteile nur im Volltext (Abstract: „meist symptomatisch“ bei < 7 J, Erwachsene oft asymptomatisch) — Volltext nicht offen (Verlag).
- **Schalldauer eines Hustenstoßes bei akutem Infekt mit Streuung, primär:** nur CH21 (sekundär, „bis 1 s“) und meine Rechnung aus URK08; die Primärarbeiten 1987 (Bull. Eur. Physiopathol. Respir.) sind nicht frei online.
- **Stöße je Bout bei Erwachsenen mit akutem Infekt, direkt gemessen:** LEE13-Abstract gibt keinen Quotienten; nur grobe Rechnung.
- **Extra Influenza-Haushalts-SAR:** nichts Neues gesucht; steht bereits im 14:47-Band (LAU12: 3–38 % Labor, 4–37 % symptomatisch, modern).
- **Extra Anteil Übertragung Haushalt vs. Schule/Arbeit (Influenza):** in den heute geöffneten Quellen keine Zahl mit Primärbeleg → unbelegt. Mills 2004 nicht erneut geöffnet.

## C · Vorbehalte

- Alle Werte **[modern]** (Daten 2003–2021).
- BOOM24 lief während COVID-Maßnahmen (2020–21) — Kontaktmuster untypisch; SAR laut Autoren eher unterschätzt.
- SAR (je Kontakt, Haushalt) ≠ R0 (je Fall, alle Kontakte). Eine Umrechnung braucht Haushaltsgröße und Gemeindeanteil — nicht gemacht.
- „Symptomatisch“ hängt an der Definition: Virusnachweis (PCR) zählt auch kurze/asymptomatische Ausscheidung; Serologie zählt auch unbemerkte Infektionen → niedriger Symptomanteil. 0,75 nur zusammen mit der Definition „Virusnachweis“ verwenden.
- URK08: Kinder, nur Nacht, kleine Gruppe (22), Mittelwerte je Kind; nicht auf Erwachsene/Tag übertragbar ohne Vorbehalt.
- BYI15 Influenza-A-Anteil 76 % aus kleiner Episodenzahl (Saison 2009–10, Pandemie).
