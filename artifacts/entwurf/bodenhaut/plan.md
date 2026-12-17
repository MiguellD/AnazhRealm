# Plan — DIE LEBENDE HAUT DES BODENS

## 1. Von den Profis

### Wissenschaft (Formel · Zahl · Quelle)
- **Produktivität (Miami-Modell)**, Lieth 1973: NPP_T = 3000/(1+e^(1.315−0.119·T)), NPP_P = 3000·(1−e^(−0.000664·P)) g/m²/a; NPP = min. 25 °C/900 mm → ≈ 1350 g/m²/a; −8 °C/300 mm → ≈ 520.
- **Trockenheit**: UNEP-Ariditätsindex AI = P/PET (hyperarid < 0,05 · arid < 0,2 · semiarid < 0,5 · trocken-subhumid < 0,65). PET nach Thornthwaite-Näherung, hier PET ≈ max(150, 300+52·T) mm/a (Größenordnung: Sahel 1800–2200, Tundra 200–300; Trabucco & Zomer 2019 CGIAR-PET).
- **Deckung gegen Regen**: Sankaran et al. 2005 (Nature 438): max. Gehölzdeckung = 0,14·MAP − 1,4 % unter 650 mm; Gras-Deckung in Trockengebieten steigt grob linear mit P bis ~ 400 mm (Le Houérou 1984: 1 mm Regen ≈ 1–4 kg TM/ha Weide-Ertrag).
- **Muster der Trockenvegetation**: Rietkerk et al. 2004 (Science 305): mit fallendem Regen Lücken → Labyrinthe → Flecken; Wellenlänge 1–50 m (Flecken), Bänder (Tigerbusch) 50–100 m (Valentin 1999).
- **Biologische Bodenkruste**: deckt ≈ 12 % der Landfläche (Rodríguez-Caballero 2018, Nat. Geosci.), in Trockengebieten bis 70 % der Lücken. Folge: Cyanobakterien (hell) in 1–5 a, Flechten/Moose (dunkel) in 20–250 a (Belnap 2003; Belnap & Eldridge 2001). Dunkle Kruste: Albedo −0,1 gegen helle.
- **Streu**: Olson 1963: dL/dt = NPP − k·L → L* = NPP/k; k ≈ 0,1/a (Tundra) … 1–4/a (feuchte Tropen); Meentemeyer 1978: k steigt mit AET.
- **Steinpflaster**: Wells et al. 1995 / McFadden 1987: Pflaster wächst durch Staubeintrag darunter (akkretionärer Mantel), reif nach 10⁴–10⁵ a; Wüstenlack 1–100 µm in 10³–10⁵ a (Dorn), Albedo der Steine fällt 0,3 → 0,1.
- **Trockenrisse**: Polygongröße ≈ 3–5 × Schichtdicke (Groisman & Kaplan 1994; Goehring 2010); lineares Schwinden 2–10 % bei 15–60 % Ton; Ränder krümmen sich bei dünner Schicht (mud curls).
- **Frostmusterboden**: sortierte Kreise 1–3 m (Kessler & Werner 2003, Science 299), Erdbülten 0,3–0,5 m hoch, 1–2 m weit (Tarnocai & Zoltai 1978), unter MAT < −1 °C.
- **Feuer**: Savanne brennt alle 1–5 a (Archibald 2010), Gras-Biomasse 200–800 g/m² nötig (Govender 2006: Brennbarkeit ab ~ 200 g/m²). Nach Feuer: schwarzer Boden, grüner Austrieb nach 1–3 Wochen.
- **C4/C3**: Ehleringer 1997: Querungstemperatur ≈ 22 °C Tagesmittel der Wachstumszeit; C4-Horstgräser (Themeda) 0,5–1,5 m, Blätter 3–8 mm, golden im Trockenstand.
- **Wind in Gras**: de Langre 2008 (Annu. Rev. Fluid Mech.): Eigenfrequenz Halm 1–3 Hz; „Honami“-Wellen ziehen mit ≈ Windgeschwindigkeit über das Feld (Py, de Langre & Moulia 2006).
- **Rippeln**: Sand-Rippeln λ ≈ 5–20 cm, Höhe ≈ λ/15 (Bagnold 1941); auf dem Mars 1–3 m (Lapotre 2016, Science) — die dünne Luft verlängert die Sprünge.

### Film und Echtzeit
- Ghost of Tsushima (Wohllaib, GDC 2021): Gras als Instanz-Scharen, Halm aus Bézier, Wind als wandernde Böen-Textur, Dichte fällt mit Abstand, ferne Halme breiter; Boden tint = Grasfarbe.
- Horizon Zero Dawn (van Muijden, GDC 2017): GPU-Platzierung aus Dichte-Feldern, Ökotope → Regeln statt Malerei.
- Pixar/Weta (Brave, Avatar): Gras durchscheinend (Transmission 10–30 %), Kontaktschatten am Halmfuß.
- Hillaire 2020 (Frostbite/UE): Atmosphäre aus Rayleigh-/Mie-Streuung, Luftperspektive als Funktion der Strecke.
- Geometrische Clipmaps (Losasso & Hoppe 2004): Boden-Auflösung folgt dem Abstand zum Auge.

## 2. Die Klasse — Ursachen
| Ursache | Einheit | Spanne | hängt an |
|---|---|---|---|
| niederschlag | mm/a | 0–3000 | Klima |
| temperatur (Jahresmittel) | °C | −70–30 | Klima/Ort |
| trockenmonate | Monate | 0–12 | Klima |
| ton | % | 0–60 | Gestein/Boden |
| kies | % | 0–80 | Gestein |
| albedo (Gestein) | – | 0,06–0,45 | Gestein |
| eisen (Fe₂O₃) | % | 0–18 | Gestein/Alter |
| feuer (Wiederkehr) | a | 1–1000 | Klima/Kultur |
| wind | m/s | 0–20 | Wetter |
| luftdruck | kPa | 0,1–200 | Himmelskörper |
| schwere | m/s² | 1,6–25 | Himmelskörper |
| t | s seit Freilegung | 0–3·10¹¹ | Zeit |
| saat | – | – | Saat |

Typen (Stellungen): Savanne (900 mm, 25 °C, 5 trocken, Feuer 3 a) · Steppe (350, 6 °C, Feuer 15) · Tundra (300, −8 °C, Kies 25) · Wüste (80, 22 °C, Kies 45) · Wiese (900, 9 °C, 0 trocken) · Asche (frische Tephra, t = 30 d) · Mars (0 mm, −60 °C, 0,6 kPa, 3,71 m/s²).
Gleich in jeder Form: Korn (Ton–Kies), Mineralfarbe aus Fe und Albedo, ein Mosaik aus Bedeckt und Lücke.
Zeit in allen Maßstäben: Sekunden (Halme schwingen, Böen) · Tage (Austrieb nach Regen/Feuer) · Jahr (grün↔golden, Risse auf/zu, Schnee) · Jahre (Feuer-Wiederkehr, Keimlinge→Horste) · Jahrzehnte–Jahrhunderte (Kruste hell→dunkel, Sträucher) · Jahrtausende (Pflaster, Wüstenlack).
Der eine Blick, an den keiner denkt: **die Lücke ist geordnet** — das Muster (Flecken/Labyrinth/Lücken) folgt aus dem Wasser, und die nackte Erde zwischen den Horsten ist selbst lebendig (Kruste).

## 3. Die Merkmale (nach Gewicht)
1. Horst-Mosaik: Pflanzen in Inseln, dazwischen Lücke (nie gleichmäßig).
2. Gegenlicht durch trockenes Gras (Glühen, Rand).
3. Grasfarbe aus Jahreszeit (golden/grün/rot-braun).
4. Korn des Bodens nah: Kiesel, Sand, Krümel.
5. Trockenrisse mit gekrümmten Platten.
6. Kontaktschatten am Fuß jedes Horsts.
7. Luftperspektive, Dunst, Horizont.
8. Halm-Bewegung, Böen-Wellen.
9. Streu: tote Halme, Blätter unter Pflanzen.
10. Kruste: dunkle Flecken, Pusteln in der Lücke.
11. Steinpflaster mit Lack (Wüste).
12. Mineralfarbe (Fe-Rot, Asche-Grau).
13. Mikrorelief: Bülten, Sockel unter Horsten.
14. Zwergsträucher (Tundra/Wüste).
15. Keimlinge in jungen Böden.
16. Brandspuren nach Feuer.
17. Schnee im Winter (Tundra/Steppe).
18. Rippeln im offenen Sand.
19. Halmhöhen-Streuung, Ähren/Rispen.
20. Weite Ebene mit sanften Schwellen.

## 4. Drehbuch
Savanne, Ende der Trockenzeit, 40 min vor Sonnenuntergang, Sonne 7° hoch, schräg gegen die Kamera. Kamera kniend, 0,32 m über dem Boden, 28 mm (fov ≈ 46° senkrecht), leicht abwärts.
Vordergrund (0,3–1,5 m): aufgerissene rote Lehm-Platten mit gekrümmten Rändern, Kiesel, Krustenflecken, tote Halme. Mitte (2–20 m): goldene Horste, gegen die Sonne glühend, lange Schatten zur Kamera. Ferne: die Ebene als Band aus Gold, Dunst, flache Schwellen am Horizont.
Bewegung: Halme schwingen 1–2 Hz, Böen ziehen mit 4 m/s durch das Feld.

## 5. Letztes Urteil (am Ende, nach dem eigenen Blick auf bild.jpg und reihe/)
Abweichung vom Drehbuch: Sonne 6° von links vorn (Az −50°) statt frontal — so steht die Sonne im Bild und die Platten bekommen Streiflicht. Belichtung −1 EV als Standard.
1. Horst-Mosaik — **ja nah/mittel** (Rietkerk-Schwelle, Lücken mit Platten); fern liest es sich nur als Farbteppich mit Flecken, im Flug 20 m→6 m springt es.
2. Gegenlicht — **halb**: goldener Saum ja, echtes Durchscheinen schwach.
3. Grasfarbe/Jahreszeit — **ja** (gold Dez, grün Jun; Themeda-Rot schwach).
4. Korn nah — **halb**: Kies, Sand am Plattenrand, Mikrorelief; Krümel einzeln fehlen.
5. Trockenrisse — **ja**: Platten mit Wellung, Bruchwand, Haarrissen zweiter Generation.
6. Kontaktschatten — **ja** (Schattenkarte), Umgebungsverdeckung am Fuß nur grob.
7. Luftperspektive — **halb**: Dunst und Himmel aus einer Streuformel; am Mittag ist der Himmel zu dunkel und grau.
8. Bewegung — **ja** (Böen 0,85 U, Eigenfrequenz 1,1 Hz), steht aber still, wenn das Studio ruht.
9. Streu — **ja** (verdrillte, gebogene tote Blätter, bleichend); noch zu gleichförmig verteilt.
10. Kruste — **halb**: Flecken und Polster ja, nah als Fleckmuster etwas künstlich.
11. Steinpflaster mit Lack — **halb**: Wüste hat Steine mit Lack, aber runde Kiesel statt Pflaster-Mosaik; Bodenring wirkt als Sockel.
12. Mineralfarbe — **ja** (Hämatit-Rot, Asche schwarz, Mars rost).
13. Mikrorelief — **halb**: Sockel unter Horsten, Bülten nur in der Tundra-Form.
14. Zwergsträucher — **halb**: Tundra-Sträucher als verzweigte Formen mit Blättchen, zu baumartig.
15. Keimlinge — **nein sichtbar**: frühe Zustände (1 h bis 46 Tage) unterscheiden sich kaum.
16. Brand — **halb**: Rückschnitt, schwarzer Stoppel, grüner Austrieb im Gesetz; der Kniend-Blick steht in einem unverbrannten Fleck.
17. Schnee — **ja** (Steppe/Tundra Dez).
18. Rippeln — **nein** im Bild geprüft.
19. Halmhöhen, Rispen — **halb**: Blütenhalme ja, schweben vor dem Himmel ohne lesbaren Fuß.
20. Weite Ebene — **halb**: Kulisse mit Schwellen ja, Horizont aber flach und leer.


## 6. Runde 3 — Fernstoff gegen die Nähe (Messfleck 10 × 10 m, Auge 20 m)
| Sonne | nah sRGB · σ | fern vorher (fern3) | fern nachher | Abw. Farbe / Streuung |
|---|---|---|---|---|
| 25° | 68,8/52,3/21,2 · 3,9 | 89,3/73,1/37,3 · 7,5 (+47 % / +108 %) | 70,5/54,1/22,1 · 3,4 | 4,2 % / −12,8 % |
| 55° | 67,8/51,6/22,3 · 2,8 | — | 68,4/52,3/22,5 · 2,5 | 1,4 % / −10,7 % |

Offen:
- Der nahe Fleck selbst ist zu dunkel. Er erreicht etwa sRGB 69/52/21, das ist linear ≈ 0,06 im Bild, und die Bodenhaut liest sich als Tarnstoff. Die Gras-Albedo im Kern liegt bei ≈ 0,3 (grasTrocken 0,42/0,32/0,16). Das Dunkel kommt aus zwei Stellen: Von oben decken die Halme den Boden kaum (wahre Breite 2 mm, Deckung im Bild weit unter dem Gesetz C = 0,82), und der Belichtungsabzug ev −1 kostet einen Faktor 2.
- Gegenlicht (Durchleuchtung) und Halm-Glanz stehen nicht im Fernstoff.

## 7. Runde 4 — Graukarte
| Sonne | Karte sRGB (Soll 118 ± 8) | Albedo nah / fern | Farbe / Streuung fern gegen nah |
|---|---|---|---|
| 25° | 119,9/118,1/111,1 | 0,194 / 0,208 | 4,1 % / −12,9 % |
| 40° | 121,4/120,4/114,5 | — | — |
| 55° | 121,4/120,3/114,5 | — | 2,3 % / 0 % |

Offen:
- Die Albedo von 0,19–0,21 liegt unter dem Soll trockener Savanne (0,25–0,30 laut Koordinator). Die Zahl aus Oke 1987 ist nicht an der Quelle nachgelesen, das PDF war nicht lesbar.
- Gegenlicht durch die Halme fehlt im Fernstoff.
- Die Deckung der Geometrie von oben ist nicht gegen C gemessen.
