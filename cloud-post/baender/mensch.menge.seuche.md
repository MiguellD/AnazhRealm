# Bänder · mensch.menge.seuche — Seuchen-Leiter, Sprossen #1–#4 (Grok, 29.11.2026, Zürich)

Form je Zeile: Größe · Wert/Spanne · Einheit · wofür · Quelle. Alle Quellen am 29.11.2026 geöffnet.
„gerechnet“ = von mir aus offenen Zahlen/Daten der genannten Quelle gerechnet (Rechenweg steht dabei), kein Modelllauf.
Marken: **[modern]** = Schätzung aus Daten nach 1900 · **[hist]** = Daten vor 1900 · **edition_rueckblick** = Edition/Aufbereitung deutlich nach dem Ereignis.
Nur veröffentlichte epidemiologische Kennzahlen und historische Ausbruchszahlen; nichts zu Herstellung, Verbreitung oder Verstärkung.

Kürzel:
- **[BIG]** Biggerstaff, M. et al. 2014: Estimates of the reproduction number for seasonal, pandemic, and zoonotic influenza: a systematic review. BMC Infect. Dis. 14:480, doi:10.1186/1471-2334-14-480 (CC BY), Abstract/Results.
- **[LES]** Lessler, J. et al. 2009: Incubation periods of acute respiratory viral infections: a systematic review. Lancet Infect. Dis. 9:291–300, doi:10.1016/S1473-3099(09)70069-6; gelesen PMC4327893 (Summary).
- **[VINK]** Vink, M. A., Bootsma, M. C. J., Wallinga, J. 2014: Serial intervals of respiratory infectious diseases: a systematic review and analysis. Am. J. Epidemiol. 180(9):865–875, doi:10.1093/aje/kwu209 (Abstract; Abschnitte Influenza/Smallpox).
- **[CAR]** Carrat, F. et al. 2008: Time lines of infection and disease in human influenza: a review of volunteer challenge studies. Am. J. Epidemiol. 167:775–785, doi:10.1093/aje/kwm375; nur PubMed-Abstract (PMID 18230677).
- **[LEU]** Leung, N. H. L. et al. 2015: The fraction of influenza virus infections that are asymptomatic: a systematic review and meta-analysis. Epidemiology 26(6):862–872, doi:10.1097/EDE.0000000000000340; PMC4586318 (Abstract).
- **[TM06]** Taubenberger, J. K., Morens, D. M. 2006: 1918 Influenza: the mother of all pandemics. Emerg. Infect. Dis. 12(1):15–22, doi:10.3201/eid1201.050979 (Einleitung).
- **[DEL19]** Delamater, P. L. et al. 2019: Complexity of the Basic Reproduction Number (R0). Emerg. Infect. Dis. 25(1):1–4, doi:10.3201/eid2501.171901 (Abschnitt „Obsolete R0 Values“). Sekundär; Primär dort: Anderson & May 1991 (nicht geöffnet).
- **[GUE17]** Guerra, F. M. et al. 2017: The basic reproduction number (R0) of measles: a systematic review. Lancet Infect. Dis. 17:e420–e428, doi:10.1016/S1473-3099(17)30307-9; nur PubMed-Abstract (PMID 28757186), dort keine Zahlen außer „12–18 oft zitiert“.
- **[PF63]** Pfeilsticker, A. 1863: Beiträge zur Pathologie der Masern … (Beobachtung einer Masernepidemie in Hagelloch 1861). Diss. Tübingen. https://archive.org/details/beitrgezurpatho00pfeigoog (archive.org: NOT_IN_COPYRIGHT; Google-Scan **mit Vorspann-Bitte „non-commercial use“**), Einleitung (OCR-Text gelesen).
- **[HAG]** Datensatz hagelloch.df (188 Fälle; Pfeilsticker 1863, ergänzt von Oesterle 1992, Diss. Tübingen) im R-Paket surveillance 1.22.1, CRAN, Lizenz GPL-2, Datei data/hagelloch.RData; Spaltenbeschreibung https://surveillance.r-forge.r-project.org/pkgdown/reference/hagelloch.html. Quellenkette IFTO/SI (Ansteckungsquelle) = Oesterle 1992 → **edition_rueckblick**.
- **[NR04]** Neal, P. J., Roberts, G. O. 2004: Statistical inference and model selection for the 1861 Hagelloch measles epidemic. Biostatistics 5(2):249–261, doi:10.1093/biostatistics/5.2.249 — nur über [HAG]-Doku (Modellannahmen d₀ = 3, d₁ = 1), Artikel selbst nicht geöffnet (PDF hinter Verlag).
- **[ED03]** Eichner, M., Dietz, K. 2003: Transmission potential of smallpox: estimates based on detailed data from an outbreak. Am. J. Epidemiol. 158(2):110–117, doi:10.1093/aje/kwg103; nur PubMed-Abstract (PMID 12851223).
- **[FEN]** Fenner, F. et al. 1988: Smallpox and its Eradication. WHO Genf, Kap. 1 „The clinical features of smallpox“, Tab. 1.2, Tab. 1.5, Abschnitt Incubation Period; PDF https://www.zero-pox.info/bigredbook/BigRed_Ch01.pdf (Spiegel des WHO-Buchs).
- **[TF68]** Thompson, D., Foege, W. 1968: Faith Tabernacle smallpox epidemic, Abakaliki, Nigeria. WHO/SE/68.3, 9 S., https://iris.who.int/handle/10665/67462 (Scan, von mir OCR-gelesen), Tab. 2, 4, 5, S. 1–5. **Vermerk auf dem Dokument: „should not be reviewed, abstracted or quoted without the agreement of the World Health Organization“** (siehe C).
- **[ABK]** Datensatz smallpox_abakaliki_1967 (32 Fälle, Erkrankungsdatum, Gehöft) aus [TF68], R-Paket outbreaks 1.9.0, CRAN, Lizenz GPL (≥ 2).
- **[GL04]** Gani, R., Leach, S. 2004: Epidemiologic determinants for modeling pneumonic plague outbreaks. Emerg. Infect. Dis. 10(4):608–614, doi:10.3201/eid1004.030509 (Abstract, Text zu Abb. 1, 2, 4).
- **[WD16]** Whittles, L. K., Didelot, X. 2016: Epidemiological analysis of the Eyam plague outbreak of 1665–1666. Proc. R. Soc. B 283:20160618, doi:10.1098/rspb.2016.0618 (CC BY 4.0); Tab. 1, Tab. 2, Abschnitt 2(a)–(d); Beilage Tab. S1 (rspb20160618supp1.xls, 689 Personen, über Europe PMC geladen).
- **[WE15]** Watson, C. H., Edmunds, W. J. 2015: A review of typhoid fever transmission dynamic models and economic evaluations of vaccination. Vaccine 33 Suppl 3:C42–C54, doi:10.1016/j.vaccine.2015.04.013; PMC4504000, Tab. 1 Zeile 7 (Pitzer 2014).
- **[WHO11]** WHO 2011: The Immunological Basis for Immunization Series, Module 20: Salmonella enterica serovar Typhi (typhoid) vaccines. ISBN 978 92 4 150261 0, Abschn. 1.1, 1.3.2, 2.1.
- **[AO18]** Awofisayo-Okuyelu, A. et al. 2018: Incubation period of typhoidal salmonellosis: a systematic review and meta-analysis of outbreaks and experimental studies occurring over the last century. BMC Infect. Dis. 18:483, doi:10.1186/s12879-018-3391-3 (CC BY), Abstract.
- **[KM27]** Kermack, W. O., McKendrick, A. G. 1927: A contribution to the mathematical theory of epidemics. Proc. R. Soc. A 115:700–721, doi:10.1098/rspa.1927.0118, S. 716, Gl. (20) (Scan gelesen).
- **[SCH78]** Anonymous 1978: Influenza in a boarding school. BMJ 1:587 (PMC1603269, nur Bild-Scan); Tageszahlen „in bed“/„convalescent“ aus der Abbildung nach De Vries et al. 2006, im R-Paket outbreaks 1.9.0 (influenza_england_1978_school; Doku: 512 von 763 Jungen erkrankt, Indexfall fiebrig 15.–18.01.1978). Zahlen sind **aus einer Abbildung abgelesen** (Zweitquelle).
- **[POL]** Mossong, J. et al. 2008: Social contacts and mixing patterns relevant to the spread of infectious diseases. PLoS Med. 5(3):e74, doi:10.1371/journal.pmed.0050074 (CC BY); Rohdaten POLYMOD, Zenodo doi:10.5281/zenodo.1215899, v1.1, **Lizenz CC BY-NC 4.0** (contact_common, participant_common, dictionary).
- **[LAU12]** Lau, L. L. H. et al. 2012: Household transmission of 2009 pandemic influenza A(H1N1): a systematic review and meta-analysis. Epidemiology 23(4):531–542, doi:10.1097/EDE.0b013e31825588b8; PMC3367058 (Abstract).
- **[LEE13]** Lee, K. K. et al. 2013: A longitudinal assessment of acute cough. Am. J. Respir. Crit. Care Med. 187(9):991–997, doi:10.1164/rccm.201209-1686OC (Abstract).
- **[LEE11]** Lee, K. K. et al. 2011: S144 Acute cough: a longitudinal observational study. Thorax 66 Suppl 4:A65, doi:10.1136/thoraxjnl-2011-201054b.144 (Abstract, frei).

---

## A. Belegte Bänder

### Sprosse 1 — Kennzahlen je Erreger

#### Influenza
| Größe | Wert/Spanne | Einheit | wofür | Quelle |
|---|---|---|---|---|
| R 1918 | Median 1,80 (IQR 1,47–2,27); 51 Werte aus 24 Studien | – | Pandemie 1918, verschiedene Städte/Länder [modern] | BIG Abstract |
| R 1957 · 1968 | 1,65 (IQR 1,53–1,70) · 1,80 (IQR 1,56–1,85) | – | Pandemien [modern] | BIG |
| R saisonal | 1,28 (IQR 1,19–1,37) | – | saisonale Epidemien [modern] | BIG |
| Inkubation Influenza A | Median 1,4 (95 % KI 1,3–1,5) | d | gepoolte Daten, Log-Normal-Anpassung [modern] | LES Summary |
| Virusausscheidung (≈ infektiöse Dauer) | Mittel 4,80 (95 % KI 4,31–5,29); Gipfel an Tag 2 | d | gesunde erwachsene Freiwillige, Provokationsstudien, n = 375 [modern] | CAR |
| Serienintervall A(H3N2) · A(H1N1)pdm09 | 2,2 · 2,8 (Datensätze 1,7–3,7) | d | Haushalte [modern] | VINK |
| Letalität 1918 | > 2,5 % (andere Pandemien < 0,1 %) | % der Erkrankten | 1918–19 weltweit | TM06 |
| Erkrankte 1918 | ≈ 1/3 der Weltbevölkerung (≈ 500 Mio.) | – | 1918–19 | TM06 |
| Anteil ohne Symptome | gepoolt 16 (95 % KI 13–19), Einzelwerte 4–28 | % | Ausbruchsuntersuchungen mit Virusnachweis [modern] | LEU |
| dto. | 65–85 | % | Studien über ganze Epidemien, serologisch, für Hintergrund bereinigt [modern] | LEU |
| dto. | 33,1 (= 100 − 66,9 % symptomatisch; KI symptomatisch 58,3–74,5) | % | Freiwillige, gerechnet aus CAR | CAR, gerechnet |

#### Masern
| Größe | Wert/Spanne | Einheit | wofür | Quelle |
|---|---|---|---|---|
| R0 „oft zitiert“ | 12–18 | – | aus USA 1912–1928 (12,5) und England/Wales 1944–1979 (13,7–18,0) | DEL19 (nach Anderson & May) |
| R0, Streuung | „variiert mehr als 12–18“ (18 Studien, 58 Werte) | – | systematische Übersicht | GUE17 Abstract (Zahlen nicht geöffnet) |
| Inkubation | Median 12,5 (95 % KI 11,8–13,3) | d | gepoolt [modern + hist] | LES Summary |
| Prodromi bis Ausschlag | Mittel 3,9 (SD 1,7; 0–13) | d | Hagelloch 1861, n = 188 [hist] | HAG Spalte PR, gerechnet |
| infektiöse Dauer | ≈ 8 (1 d vor Prodromi bis 3 d nach Ausschlag; 1 + 3,9 + 3) | d | **Modellannahme** von NR04, keine Messung | HAG-Doku (d₀ = 3, d₁ = 1), gerechnet |
| Serienintervall | 11,7 (gepoolt) | d | Haushalte | VINK |
| Serienintervall | Mittel 10,4 (SD 1,7; 7–16), n = 184 Paare mit benannter Quelle | d | Hagelloch 1861 [hist; Quelle zugeordnet von Oesterle 1992 → edition_rueckblick] | HAG Spalten SI/IFTO, gerechnet |
| Letalität | 12 von 188 = 6,4 | % | Hagelloch 1861, Kinder ≤ 15 J. [hist] | HAG Spalte DEAD, gerechnet |
| Tod nach Prodromi | Median 11 (3–16), n = 12 | d | Hagelloch 1861 | HAG, gerechnet |
| Bronchopneumonie | 32 von 188 = 17 | % | Hagelloch 1861 | HAG Spalte C, gerechnet |

#### Pocken (Variola major)
| Größe | Wert/Spanne | Einheit | wofür | Quelle |
|---|---|---|---|---|
| R0 (enge Kontakte über die ganze Infektiosität) | 6,87 (95 % KI 4,52–10,1) | – | Abakaliki 1967, Glaubensgruppe ohne Impfung [modern, aber ohne Eingriff im Gehöft 1] | ED03 |
| davon vor dem Ausschlag (Fieberphase) | 0,164 (95 % KI 0–1,31) | Kontakte | dto. → Infektiosität vor Ausschlag vernachlässigbar | ED03 |
| Inkubation | 10–14, meist 12 | d | klinische Erfahrung, Variola major | FEN Kap. 1 (Incubation Period) |
| Serienintervall | 17,7 (gepoolt); 16,7 · 17,3 · 18,9 in drei Stadt-Ausbrüchen | d | | VINK |
| Letalität ungeimpft, gewöhnlicher Typ | 30,2 (n = 3 147) | % | Madras, Spitalfälle (Rao 1972) [modern] | FEN Tab. 1.2 |
| Letalität ungeimpft, alle Typen | 35,5 (n = 3 544); flach 96,5; hämorrhagisch 96,4; diskret 9,3 | % | dto. | FEN Tab. 1.2 |
| Letalität geimpft, alle Typen | 6,3 (n = 3 398) | % | dto. | FEN Tab. 1.2 |
| Letalität Ausbruch Effium · Abakaliki | 23,9 · 0 gemeldet („deaths … well concealed“ möglich) | % | Nigeria 1966–67 | TF68 S. 4 |
| subklinisch (Serologie) | 54,5 % der Seren CF ≥ 1/40 bei 143 **geimpften** engen Kontakten (Kontrollen 6,5–10 %) | % | W-Pakistan 1968–69 (Heiner 1971) | FEN Tab. 1.5 |

#### Pest
| Größe | Wert/Spanne | Einheit | wofür | Quelle |
|---|---|---|---|---|
| R0 Lungenpest (primär) | 1,3 (Varianz 3,1; 95 %-Grenzen 0,96–2,3); je Ausbruch 0,8–3,0 | – | 8 dokumentierte Ausbrüche 20. Jh. vor Eingriff, geometrische Verteilung [modern] | GL04 |
| Latenz Lungenpest | Mittel 4,3 (SD 1,8), n = 224 | d | unbehandelt, Log-Normal | GL04 Abb. 1 |
| infektiöse Dauer Lungenpest | Mittel 2,5 (SD 1,2), n = 225 | d | unbehandelt, Log-Normal | GL04 Abb. 1 |
| Letalität Lungenpest unbehandelt | „close to 100 %“ | % | | GL04 Einleitung |
| ohne Übertragung (1 Indexfall) | 43 % der simulierten Ausbrüche | % | Modell aus obigen Werten | GL04 |
| Latenz (E) | 5,6 (95 % KrI 4,8–6,3) | d | Eyam 1665–66, Modell Mensch+Nager [hist] | WD16 Tab. 2 / 2(d) |
| infektiöse Dauer (I) bis Tod | 2,4 (95 % KrI 2,1–2,9) | d | dto. | WD16 |
| Anteil Mensch-zu-Mensch | 73,0 (67,3–78,2); Nager 27,0 | % | dto. | WD16 2(d) |
| Tote/Bevölkerung | 257 von 689 = 37 | % | Eyam, ohne Neugeborene/andere Todesursachen | WD16 2(b) |
| Genesene | keine im Register; 3 nur mündlich überliefert | – | Eyam → Letalität nicht bestimmbar | WD16 2(c) |

#### Typhus abdominalis (Wasser-/Nahrungs-Weg)
| Größe | Wert/Spanne | Einheit | wofür | Quelle |
|---|---|---|---|---|
| R0 | ≈ 3 (Vellore, Indien) · ≈ 7 (Dhaka) | – | Modellanpassung an Fallserien (Pitzer 2014) [modern, endemisch] | WE15 Tab. 1 Z. 7 |
| Inkubation | meist 8–14 | d | | WHO11 Abschn. 2.1 |
| Inkubation, Mittel je Studiengruppe | 9,7–21,2 | d | 13 Ausbruchs-/Versuchsstudien [modern] | AO18 |
| Letalität ohne Antibiotika | ≈ 10–20 | % | Verlauf über mehrere Wochen | WHO11 Abschn. 1.1 |
| Rückfälle ohne Antibiotika | ≈ 8 | % der Fälle | | WHO11 Abschn. 2.1 |
| Dauerausscheider ohne Symptome | 694 je 100 000 Einwohner | – | Santiago de Chile, hochendemisch [modern] | WHO11 Abschn. 1.3.2 |
| Wirkung Wasserbehandlung | Inzidenz „plummet drastically“ trotz Dauerausscheidern | – | Europa/Amerika spätes 19./frühes 20. Jh. | WHO11 Abschn. 1.1 |

### Sprosse 2 — Endgröße und Kurve

#### Endgröße gegen R0 (gerechnet aus KM27 Gl. 20: −ln(1 − z) = R0·z; homogene Mischung, alle anfällig, wenige Indexfälle)
| R0 | 1,1 | 1,3 | 1,5 | 1,8 | 2,0 | 2,3 | 2,5 | 3 | 4 | 5 | ≥ 7 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Anteil am Ende erkrankt z | 0,176 | 0,423 | 0,583 | 0,732 | 0,797 | 0,862 | 0,893 | 0,940 | 0,980 | 0,993 | ≥ 0,999 |
Unter R0 = 1: kein großer Ausbruch (KM27 S. 716: Epidemie nur, wenn N > 1/A).

#### Rückrechnung: welches R0 die beobachtete Endgröße ergäbe (gerechnet, R0 = −ln(1 − z)/z; nur Probe, Annahmen siehe oben)
| Ausbruch | z beobachtet | R0 implizit | Vorbehalt |
|---|---|---|---|
| Hagelloch 1861, Kinder ≤ 14 J. | 185/197 = 0,939 | 2,98 | Masern-R0 sonst 12–18: Endgröße sättigt, R0 > 3 nicht unterscheidbar; die 12 Verschonten waren evtl. immun |
| Abakaliki 1967, Gehöft 1, Anfällige | 12/14 = 0,857 | 2,27 | n = 14 |
| Abakaliki 1967, ganze Glaubensgruppe | 30/120 = 0,25 | 1,15 | Teil geimpft, Teil isoliert |
| Eyam 1665–66 | 257/689 = 0,373 | 1,25 | Nager-Anteil 27 %, keine Genesenen bekannt → Probe nicht sinnvoll |
| Internat 1978 (Influenza) | 512/763 = 0,671 | 1,66 | [modern] |

#### Dorf-Ausbruch 1 — Eyam 1665–66 (Beulenpest; Bestattungen je Woche)
Population 689 in 210 Haushalten (WD16 2(b)); Bestattungsdaten aus dem Pfarrregister (Rektor Mompesson, zeitnah); Pest-Kennzeichnung durch späteren Rektor Joseph Hunt (2. Hälfte 17. Jh.), Haushalts-Rekonstruktion aus Herdsteuer 1664 + Register, digital 2016 → **edition_rueckblick** für Haushalts- und Pestzuordnung.
Datumsprüfung: Die xls-Beilage speichert Daten im 1904-Datumssystem (Versatz 1 462 Tage); korrigiert ergibt sich 06.09.1665 bis 01.11.1666, 257 Tote = genau WD16 2(a).
| Monat | 9/65 | 10/65 | 11/65 | 12/65 | 1/66 | 2/66 | 3/66 | 4/66 | 5/66 | 6/66 | 7/66 | 8/66 | 9/66 | 10/66 | 11/66 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Pest-Bestattungen | 6 | 23 | 5 | 8 | 4 | 5 | 2 | 7 | 2 | 22 | 55 | 76 | 23 | 18 | 1 |
Je Woche (Woche 1 ab 06.09.1665; gerechnet aus WD16 Tab. S1): 1 · 0 · 3 · 6 · 2 · 7 · 7 · 3 · 2 · 0 · 2 · 0 · 2 · 1 · 3 · 3 · 2 · 0 · 1 · 0 · 1 · 0 · 0 · 4 · 1 · 1 · 0 · 0 · 1 · 0 · 2 · 2 · 1 · 2 · 2 · 0 · 0 · 0 · 1 · 3 · 10 · 5 · 7 · 12 · 8 · 11 · 20 · **24** · 18 · 21 · 9 · 10 · 7 · 3 · 6 · 3 · 6 · 6 · 3 · 1 · 1 (Wochen 1–61).
| Größe | Wert | Einheit | Quelle |
|---|---|---|---|
| erste Spitze | Wochen 6–7 (je 7), Okt. 1665 = Tag 35–49 nach 1. Bestattung | d | WD16 S1, gerechnet; WD16 2(b) nennt Okt. 1665 |
| Hauptspitze | Woche 48 (01.–07.08.1666), 24 Bestattungen = Tag ≈ 330 | d | dto. |
| Winterpause | Nov. 1665–Mai 1666: 2–8 je Monat | Tote/Monat | dto.; WD16 deutet Saisoneffekt |
Achtung: Bestattung ≠ Erkrankung; Tod ≈ Bestattung − 1 d (WD16), Erkrankung (Beginn I) im Modell ≈ 2,4 d davor.

#### Dorf-Ausbruch 2 — Hagelloch 1861 (Masern; neue Fälle nach Prodromi-Beginn je Woche)
Dorf mit 577 ortsanwesenden Einwohnern, 197 Kinder ≤ 14 J., davon 185 erkrankt, dazu 3 Kinder im 15. Lebensjahr (PF63 Einleitung). Letzte Epidemie 14 Jahre zuvor (PF63). Pfeilsticker zählte von Haus zu Haus selbst (zeitnahe Primärzählung); Ansteckungsquelle je Kind von Oesterle 1992 zugeordnet (edition_rueckblick).
| Woche (ab 30.10.1861) | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8–12 | 13 |
|---|---|---|---|---|---|---|---|---|---|
| neue Fälle | 2 | 6 | 6 | 50 | **74** | 38 | 11 | 0 | 1 |
| Größe | Wert | Einheit | Quelle |
|---|---|---|---|
| Spitzentag | 01.12.1861 = Tag 32, 20 neue Fälle an einem Tag | d | HAG, gerechnet |
| Median Erkrankungstag | Tag 32 (IQR 24–35) | d | HAG, gerechnet |
| Dauer bis letzter Fall 1861 | 46 (30.10.–15.12.); ein Nachzügler 24.01.1862 | d | HAG, gerechnet |
| Spitze in Serienintervallen | 32 / 10,4 ≈ 3,1 | Generationen | gerechnet |
| Häuser · Familien mit Fällen | 56 · 69 | – | HAG, gerechnet |

#### Dorf-Ausbruch 3 — Abakaliki 1967 (Pocken; neue Fälle nach Erkrankungsdatum je Woche) [modern, edition zeitnah 1968]
Glaubensgruppe ≈ 120 Mitglieder (Frauen und Kinder eingeschlossen) in einer Stadt von 31 177; 30 von 32 Fällen in der Gruppe; Gehöft 1 mit 33 Bewohnern (6 Familien) ohne Isolation und ohne Impfung (TF68 S. 1, 5).
| Woche (ab 02.04.1967) | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| neue Fälle | 1 | 0 | 1 | 2 | 5 | 2 | 4 | 3 | **6** | **6** | 1 | 0 | 1 |
| Größe | Wert | Einheit | Quelle |
|---|---|---|---|
| Spitze | Wochen 9–10 = Tag ≈ 56–70 nach erstem Fall (05.04.) | d | ABK, gerechnet |
| Spitze in Serienintervallen | ≈ 63 / 17,7 ≈ 3,6 | Generationen | gerechnet |
| Gehöft 1: Fälle | 13 in 9 Wochen; Erkrankungsdaten 05.04. · 18.04. · 25.04. · 27.04. · 30.04. (3) · 10.05. · 15.05. · 17.05. (2) · 22.05. · 30.05. | – | ABK; TF68 S. 2 |
| Befall Glaubensgruppe | 30/120 = 25,1 (Dok.) | % | TF68 Tab. 2 |
| Befall Anfällige im Gehöft 1 | 12 von 14 = 85,7 | % | TF68 Tab. 5 |
| Befall ungeimpfte Kinder 0–5 J. (Gruppe) | 14 von 18 = 79 | % | TF68 Tab. 4 |

#### Vergleich (geschlossene Gemeinschaft, [modern]) — Internat England 1978 (Influenza)
| Größe | Wert | Einheit | Quelle |
|---|---|---|---|
| Größe · Erkrankte | 763 Jungen · 512 = 67,1 % | – · % | SCH78 (Doku), gerechnet |
| im Bett je Tag (22.01.–04.02.) | 3 · 8 · 26 · 76 · 225 · **298** · 258 · 233 · 189 · 128 · 68 · 29 · 14 · 4 | Personen | SCH78 (aus Abbildung) |
| Spitze | 27.01. = Tag 12 nach Fieberbeginn des Indexfalls (15.01.) bzw. Tag 5 nach erstem Zähltag | d | gerechnet |
| Spitze in Serienintervallen (H3N2 2,2 d) | 12 / 2,2 ≈ 5,5 | Generationen | gerechnet |

**Zusammenfassung Tage bis Spitze (gerechnet, n = 3 Ausbrüche + 1 Vergleich):** Masern-Dorf 32 d, Pocken-Gruppe ≈ 63 d, Internat-Influenza 12 d; jeweils ≈ 3–6 Serienintervalle nach dem ersten Fall. Eyam passt nicht in dieses Muster (Nager + Saison: erste Spitze Tag 35–49, Hauptspitze Tag ≈ 330).

### Sprosse 3 — Kontakte

#### Kontakt-Stunden je Tag nach Ort [modern: 8 EU-Länder 2005–06; BE, DE, FI, GB, IT, LU, NL, PL]
POL: 7 290 Teilnehmende, 97 904 Kontakte an einem Tag (POL Abstract). Gerechnet aus den POLYMOD-Rohdaten: je Kontakt die Dauer-Klasse (< 5 min · 5–15 min · 15 min–1 h · 1–4 h · ≥ 4 h, „Gesamtdauer mit dieser Person am Tag“) in Stunden umgesetzt — Mitte der Klasse, ≥ 4 h = 6 h; Spanne unten = Klassen-Untergrenze, oben = Obergrenze mit ≥ 4 h = 8 h. Ort ausschließlich nach Vorrang Haushalt > Arbeit > Schule > Freizeit > Verkehr > Sonstiges (meine Regel). **Einheit = Personen-Stunden** (Summe über alle Kontaktpersonen; kann 24 h übersteigen).
| Ort | Kontakte/Tag (alle) | Personen-h/Tag (alle), Mitte [unten–oben] | Kontakte/Tag (18–64 J., n = 4 195) | Personen-h/Tag (18–64), Mitte [unten–oben] | Anteil Kontakte ≥ 4 h (alle) |
|---|---|---|---|---|---|
| Haushalt | 3,52 | 12,5 [7,7–17,3] | 3,23 | 10,8 [6,5–15,0] | 47 % |
| Arbeit | 2,41 | 4,4 [2,5–6,2] | 4,04 | 7,3 [4,2–10,4] | 20 % |
| Schule | 2,68 | 8,9 [5,4–12,4] | 1,00 | 2,5 [1,4–3,6] | 42 % |
| Freizeit | 2,23 | 3,7 [1,8–5,5] | 2,27 | 3,5 [1,7–5,3] | 9 % |
| Verkehr | 0,38 | 0,4 [0,2–0,5] | 0,36 | 0,3 [0,2–0,5] | 7 % |
| Sonstiges | 1,92 | 1,8 [0,9–2,7] | 2,13 | 1,7 [0,8–2,7] | 5 % |
| Summe | 13,24 | 31,7 | 13,11 | 26,3 | |
Hinweise: POL nennt im Text 13,4 Kontakte/Tag; meine 13,24 aus den „common“-Dateien (13 Kontakte ohne Dauer weggelassen). Markt/Kirche/Schenke gibt es in POL nicht als Ort; am nächsten liegen „Freizeit“ + „Sonstiges“ (meine Zuordnung). POL Abstract: Kontakte ≥ 1 h oder täglich meist mit Berührung; Haushalt/Schule/Freizeit öfter mit Berührung als Arbeit/Verkehr.

#### Historische Kontakt-Struktur (Kirche)
| Größe | Wert | Einheit | wofür | Quelle |
|---|---|---|---|---|
| Gottesdienste je Woche | 4 (2 mit Kindern: So-Nachmittag, Mi-Abend; 2 nur Erwachsene) | /Woche | Glaubensgruppe Abakaliki 1967 | TF68 S. 2 |
| Bewertung Kirche als Weg | „of secondary importance to that of family and compound contacts“ | – | dto. | TF68 S. 5 |

#### Befall im Haushalt gegen außerhalb
| Größe | Wert | Einheit | wofür | Quelle |
|---|---|---|---|---|
| Pest, Übertragungsrate je Paar Haushalt ÷ Dorf | (β_H + β_V)/β_V = 56 (Diskussion: „almost 100“) | – | Eyam 1665–66 | WD16 2(d), 3 |
| Pest, Anteil Mensch-Mensch-Ansteckungen im Haushalt · im Dorf | 17,5 (11,8–23,6) · 82,5 (76,4–88,2) | % | dto. | WD16 2(d) |
| Pest, starb mit vorherigem Fall im Haushalt · ohne | 154/256 = 60,2 · 103/433 = 23,8 | % | Eyam, gerechnet aus WD16 Tab. 1 | WD16 Tab. 1, gerechnet |
| Pocken, Anteil infektiöser Kontakte im Gehöft · Gehöft + enge Kontakte | 79,9 (63,6–87,9) · 93,3 (80,6–98,8) | % | Abakaliki 1967 | ED03 |
| Pocken, Befall Anfällige je Gehöft | 0–85,7; gesamt 19/49 = 36,7 | % | Abakaliki, 9 Gehöfte | TF68 Tab. 5 |
| Pocken, Befall Nicht-Mitglieder in befallenen Gehöften | 2/177 = 1,1 | % | Abakaliki (161 von 177 geimpft) | TF68 Tab. 2/3 |
| Pocken, offene Erkrankung ungeimpfter · geimpfter Haushalts-/Gehöftkontakte | 68,8 · 3,2 | % | W-Pakistan 1968–69 (Heiner 1971) | FEN Kap. 1 (Subclinical infection) |
| Masern, Ansteckungsquelle im selben Haus | 90 von 184 = 49 | % der Fälle mit Quelle | Hagelloch 1861 (Quelle nach Oesterle 1992, edition_rueckblick) | HAG, gerechnet |
| Influenza 2009, sekundäre Infektion im Haushalt (Labor) · symptomatisch | 3–38 · 4–37 | % | 13 bzw. 20 Studien [modern] | LAU12 |
| Lungenpest, Angesteckte | meist Pflegende zu Hause oder im Spital | – | Ausbrüche 20. Jh. | GL04 (Zahlen nur in Abb. 4, nicht abgelesen) |

### Sprosse 4 — Der Kranke im Bild
| Größe | Wert | Einheit | wofür | Quelle |
|---|---|---|---|---|
| Hustenstöße, 24-h-Mittel | geom. Mittel 14,9 (log-SD 0,4) | Stöße/h | 33 gesunde Erwachsene mit akutem Atemwegsinfekt, Husten seit 4,1 ± 2,5 d, Leicester Cough Monitor [modern] | LEE13 |
| Hustenserien (Bouts) | Median 85 (IQR 39–195) | /24 h | dto. | LEE13 |
| Verlauf Hustenstöße | 15,0 (Tag 1) → 8,7 (Tag 5) → 3,4 (Tag 9) | Stöße/h | 32 Erwachsene, akuter Husten [modern] | LEE11 |
| erste Stunde als Vorhersage | CF₁ < 20,5 Stöße/h sagt niedrige 24-h-Rate voraus | Stöße/h | dto. | LEE13 |
| Bett-Tage je Fall | 1 559 Bett-Personentage / 512 Fälle = 3,0 | d | Internat 1978, Influenza, Jungen [modern] | SCH78, gerechnet |
| Genesungs-Tage je Fall (Zählung endet 04.02.) | ≥ 937 / 512 = 1,8 | d | dto. (Untergrenze) | SCH78, gerechnet |
| Anteil Bett an gezählten Krankheitstagen | 1 559 / (1 559 + 937) = 62 % (Rest „convalescent“) | % | dto. | SCH78, gerechnet |
| Symptomverlauf | Gesamt-Score steigt ab Tag 1, Gipfel Tag 3; Allgemeinsymptome Gipfel Tag 2 | d | Influenza-Freiwillige [modern] | CAR |
| Fieber | 37,0 (H1N1) · 40,6 (H3N2) · 7,5 (B) | % der Infizierten | dto. | CAR |

---

## B. Unbelegt (mit Grund)
- **Ruhr (Shigellen) / Bakterienruhr:** keine Quelle geöffnet; R0, Inkubation, Letalität ohne Zahl. Als Wasser-Weg steht nur Typhus abdominalis.
- **Typhus: infektiöse Dauer, Serienintervall, Anteil ohne Symptome bei Erstinfektion:** keine geöffnete Quelle mit Zahl (nur Dauerausscheider-Prävalenz, WHO11).
- **Pocken: infektiöse Dauer in Tagen; Anteil ohne Symptome bei Ungeimpften:** FEN/ED03 sagen nur „vor dem Ausschlag vernachlässigbar“; subklinisch nur bei Geimpften serologisch gezeigt.
- **Lungenpest: Serienintervall, Anteil ohne Symptome:** GL04 nimmt keine asymptomatischen Fälle an; Serienintervall nicht genannt.
- **Masern: gemessene infektiöse Dauer; Anteil ohne Symptome:** nur Modellannahme NR04; Hagelloch zeigt 185/197 erkrankte Kinder, aber kein Test der Verschonten.
- **Masern-R0 aus GUE17 (Spanne und Mediane):** nur das Abstract war offen; die Zahlen stehen im Volltext hinter dem Verlag. Nicht verwendet.
- **Influenza vor 1918 (z. B. 1889):** keine Zahl geöffnet; alle Influenza-Werte sind [modern].
- **Endgröße in heterogenen Dörfern (Haushalt + Dorf):** die Tabelle gilt nur für homogene Mischung; eine Formel mit zwei Ebenen habe ich nicht geöffnet.
- **Tage bis Spitze als Funktion von N und R0 (100–500):** keine geöffnete Quelle mit Tabelle; nur die drei Ausbrüche oben. Eine eigene Simulation habe ich nicht gemacht (kein Code).
- **Weitere Dorf-Ausbrüche mit Wochenzahlen vor 1800 außer Eyam:** nicht gesucht (z. B. Penrith 1597–98); Abakaliki ist 1967.
- **Kontakt-Stunden vorindustriell (Haushalt, Feld, Markt, Kirche, Schenke):** keine Zeitbudget-Quelle geöffnet. POLYMOD ist 2005–06; Schule/Arbeit sind nicht übertragbar, Haushalt am ehesten.
- **Sekundäre Befallsrate außerhalb des Haushalts als einzelne Zahl (Influenza):** LAU12 gibt nur Haushalt.
- **Hustenstöße bei Influenza, Masern, Pocken oder Lungenpest getrennt:** nur akuter Atemwegsinfekt allgemein (LEE13/LEE11), Erwachsene, ohne Erregernachweis.
- **Haltung des Kranken in Winkeln (Rumpf-, Kopf-, Knie-Winkel im Bett):** keine Messung gefunden; nicht gesucht über die genannten Quellen hinaus.
- **Bett-Tage vorindustriell:** PF63 hat Einzelverläufe (z. B. ein Kind 2 Tage im Bett, dann „auf der Gasse“), aber keine Tabelle; nicht ausgezählt.
- **Pest im Bild (Beulen, Haltung):** keine Messung.

## C. Vorbehalte
- **[modern]-Werte** stammen aus Populationen mit Medizin, Ernährung, Hygiene von heute bzw. dem 20. Jh.; R0 hängt von Kontakten ab (DEL19) und ist keine Naturkonstante.
- **Abakaliki** ist 1967, eine ungeimpfte Gruppe in einer zu 88,5 % geimpften Stadt (TF68 S. 1). Der WHO-Bericht trägt den Vermerk, er solle ohne WHO-Zustimmung nicht zitiert werden (Arbeitspapier 1968, heute frei in IRIS). Die Zahlen sind auch in ED03 (Abstract) und im GPL-Datensatz ABK; ob Claude TF68 wörtlich zitieren will, ist Claudes Entscheidung.
- **PF63** ist ein Google-Scan mit der Bitte um nicht-kommerzielle Nutzung im Vorspann (gemeinfrei laut archive.org). Ich habe nur Zahlen entnommen.
- **POLYMOD-Rohdaten** stehen unter **CC BY-NC 4.0**; die Tabelle oben enthält nur von mir gerechnete Summen.
- **SCH78**-Tageszahlen sind aus einer Abbildung abgelesen (De Vries 2006), nicht aus einer Tabelle des BMJ.
- **Eyam**: Bestattungsdaten, nicht Erkrankungsdaten; Pest-Kennzeichnung und Haushalte sind späte Zuordnung (edition_rueckblick). Die Daten-Beilage hat ein verschobenes Datumssystem, das ich korrigiert und gegen WD16 geprüft habe.
- **Rückrechnung R0 aus Endgröße** ist nur eine Probe unter homogener Mischung; für Hagelloch widerspricht sie dem Masern-R0 deutlich.
- **Kontakt-Stunden** hängen stark an der Annahme für „≥ 4 h“ (daher die Spanne).
