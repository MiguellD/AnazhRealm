# Der Fluss — Plan des Studios

Gegenstand: fließendes Wasser, das sich sein Bett selbst formt — von der Quelle (Kaskade) bis zur Mündung (Delta), in jeder Art.
Die eine Einsicht, an der alles hängt: **ein Fluss ist kein Ding, sondern ein Gleichgewicht** zwischen dem Wasser, das er
bringt (Q), dem Gefälle, das er hat (S), dem Geschiebe, das er tragen muss (D50, Zufuhr), und der Festigkeit seiner Ufer
(Schluff-Ton, Wurzeln). Aus diesen wenigen Zahlen folgen Breite, Tiefe, Geschwindigkeit, Muster, Windung, Farbe — und
aus der Zeit folgt seine Geschichte: Mäander wandern, schnüren sich ab, hinterlassen Altwasser und Rollrinnen (scroll bars),
auf denen Wald im Alter der Fläche wächst.

## 1. Von den Profis

**Wissenschaft (Formeln, Zahl, Quelle)**
- Bordvolle Geometrie, Kiesflüsse: Parker et al. 2007 (JGR 112 F04005): B̃ = 4,63 Q̂^0,0667, H̃ = 0,382 Q̂^-0,0004,
  S = 0,101 Q̂^-0,344 mit Q̂ = Q/(√(gD)·D²), B̃ = B·g^0,2/Q^0,4. Enthält g → gilt auf Mars und Titan (Perron 2006, Burr 2006).
- Fließwiderstand Manning-Strickler: U/u* = 8,1 (h/k_s)^(1/6), k_s ≈ 2·D90 (Parker 1991). u* = √(g h S).
- Bewegungsbeginn: Shields; τ*_c nach Soulsby & Whitehouse 1997: θc = 0,3/(1+1,2 D*) + 0,055 (1−e^(−0,02 D*)).
- Sinkgeschwindigkeit: Ferguson & Church 2004, w_s = R g D²/(C1 ν + √(0,75 C2 R g D³)), C1 = 18, C2 = 1.
- Schwebe vs. Geschiebe: Rouse-Zahl P = w_s/(κ u*), Suspension bei P < 2,5.
- Geschiebe: Meyer-Peter & Müller 1948, q* = 8 (τ* − τ*_c)^1,5.
- Muster: Leopold & Wolman 1957, Schwelle Mäander/Verflochten S = 0,013 Q^-0,44 (SI); van den Berg 1995,
  ω_t = 900 D50^0,42 W/m²; Eaton, Millar & Davidson 2010 (Ufer-Festigkeit verschiebt die Schwelle; Anabranching dazwischen).
- Windung: Schumm 1963, P = 0,94 M^0,25 (M = Schluff-Ton-Anteil der Ufer in %).
- Mäander: Wellenlänge λ ≈ 10–14 w (Leopold & Wolman 1960; Williams 1986: λ ≈ 10,9 w), Krümmungsradius r_c/w ≈ 2–3;
  Wanderung nach Ikeda, Parker & Sawai 1981 / Howard & Knutson 1984 (Krümmung, stromauf gewichtet, Ω = −1, Γ = 2,5);
  Wanderrate 1–5 % der Breite je Jahr, maximal bei r_c/w ≈ 2,5 (Hickin & Nanson 1984; Constantine et al. 2014).
- Gebirgsbach: Montgomery & Buffington 1997 (Kaskade > 0,1 · Stufe-Becken 0,03–0,1 · Plattenbett 0,01–0,03 ·
  Furt-Kolk 0,001–0,01 · Düne-Riffel < 0,001); Stufenabstand Chin 1999 L = 0,31 S^-1,19 m; H/L ≈ 1–2 S (Abrahams 1995).
- Furt-Kolk-Abstand 5–7 w (Leopold et al. 1964). At-a-station: h ∝ Q^0,4 (Leopold & Maddock 1953).
- Hack 1957: Lauflänge L = 1,4 A^0,6 (Lage im Lauf → Q, S, D wachsen/fallen stromab; Sternberg-Abrieb D = D0 e^(−αx)).
- Optik: reines Wasser a(650/550/450 nm) ≈ 0,35/0,06/0,015 m⁻¹ (Pope & Fry 1997); Gelbstoff a_CDOM(440) ≈ 0,2·DOC m⁻¹;
  Schwebstoff: Sichttiefe ≈ 1,7/K_d, K_d ≈ 0,04·C mg/L (Größenordnung Gletscherbach 500 mg/L → ~10 cm; Gelber Fluss).
- Himmel: Rayleigh-Säule ∝ Druck/g (Erde τ_R(550) ≈ 0,1), Aerosol τ_M; Mars 6 mbar + Staub τ ≈ 0,5; Titan 1,5 bar + Dunst.

**Film und Echtzeit**
- Fließ-Karten (flow maps) mit zwei versetzten Phasen: Vlachos, „Water Flow in Portal 2“ (SIGGRAPH 2010) — Wellen
  wandern mit der Strömung, ohne zu verzerren. Uncharted 4 / Naughty Dog (Gonzalez-Ochoa 2016) nutzt dasselbe, dazu Schaum
  aus Strömungs-Divergenz. RDR2 und Unreal-Water: Fluss als Spline mit Geschwindigkeitsfeld, Gischt an Hindernissen.
- Unter-Wasser-Licht als Absorption auf dem BETT (Beer-Lambert je Farbkanal), Kaustik als animiertes Voronoi-Muster — so
  rendern Echtzeit-Engines klare Bäche; Schaum nach Froude-Zahl und relativer Überdeckung h/D84.
- Pixar/Disney (Moana, Elemental): Wasser-Farbe = Absorption + Streuung, nie eine Farbe; Fresnel-Reflexion des Himmels.
- Mäander-Landschaft als Geschichte: geomorphologische Simulationen (Howard; Sylvester et al. 2019 „meanderpy“) zeigen
  Rollrinnen und Altarme als Spur der Zeit — das stärkste Merkmal aus der Luft.

## 2. Die Klasse — Ursachen und Typen

Ursachen (messbar, mit Spanne): Q bordvoller Abfluss 0,05–200 000 m³/s · S Talgefälle 2·10⁻⁵–0,15 · D50 Korn 5·10⁻⁵–0,5 m ·
M Schluff-Ton der Ufer 1–60 % · Bewuchs 0–1 · Zufuhr Geschiebe/Kapazität 0,1–3 · Talbreite 1,2–100 w · Schwebstoff
1–40 000 mg/L · DOC 0–40 mg/L · Eisenoxid 0–1 · Meer (Anteil der Strecke unter dem Meeresspiegel) 0–0,6 ·
g 1,35–9,81 m/s² · ρ_f 450–1000 kg/m³ · ρ_s 900–3000 kg/m³ · Druck 0,006–1,5 bar · Dunst τ 0,02–6 · Sonne 1–9,6 AE ·
Tag 10–400 h · Jahr 100–11 000 d · Breite −70…70° · t · Saat.

Typen (Stellungen): Kaskade · Stufen-Becken-Bach · Furt-Kolk-Kiesfluss (Einstellung) · Verflochtener Gletscherfluss ·
Mäandrierender Tieflandfluss · Anastomosierend · Schwarzwasser · Felsschlucht · Lössstrom · Mündungsdelta ·
Mars-Paläofluss (Jezero, 3,7 Ga) · Titan-Methanfluss (Vid Flumina). Zwischen zwei Typen steht ein Fluss, weil jeder Typ
nur Zahlen stellt.

Gleich in jeder Form: das Wasser fließt bergab und bewegt das Korn, sobald τ* > τ*_c; Breite ∝ Q^0,4..0,5; die Wasserlinie
mit nassem Saum; Wellen bewegen sich mit der Strömung; Außenufer steil, Innenufer flach (Gleithang).

Zeit in jedem Maßstab: Sekunden (Wellen, Schaum, Kaustik) · Stunden (Sonne) · Tage (Hochwasser, Pegel) · Jahre (Bänke
verlagern sich, Mäander wandern 1–5 % w/a) · Jahrhunderte (Abschnürung, Altwasser verlanden, Auwald altert) ·
Jahrtausende (Mäandergürtel, Rollrinnen). Der Ort, an den hier keiner denkt: **das Alter der Fläche** — jede Stelle der Aue
weiß, wann der Fluss zuletzt dort war; daraus wachsen Weide, Pappel, Hartholzaue, und das macht die Aue lesbar.

## 3. Die Merkmale (gereiht nach Gewicht im Bild)
1. Wasser mit Masse: Wellen wandern stromab im Tempo der Strömung, schnell im Stromstrich, ruhig am Rand.
2. Fresnel-Spiegelung des Himmels, Sonnenglitzern, Spiegelung der Ufer.
3. Durchsicht je nach Trübe: klares Wasser zeigt das Bett mit Kaustik, Gletschermilch ist türkis-milchig, Löss braun, Schwarzwasser teefarben.
4. Der nasse Saum: dunkles, glänzendes Korn knapp über der Wasserlinie.
5. Kies als Körper: gerundete, abgeplattete Steine, dachziegelartig stromauf geneigt, gemischte Gesteinsfarben.
6. Asymmetrie der Biegung: Prallhang steil mit Abbruch und Wurzeln, Gleithang als flache Kiesbank.
7. Auwald auf den Ufern, gestaffelt nach Alter der Fläche (Weidengebüsch auf jungen Bänken, hohe Pappeln dahinter).
8. Muster passend zu den Ursachen (Mäander / verflochten / gestreckt / anastomosierend / Stufe-Becken).
9. Weißwasser an Stufen, Blöcken, Schnellen (Fr > 1, h/D84 < 3).
10. Mäander-Geschichte: Altarme (Oxbows), Rollrinnen, natürliche Uferwälle.
11. Talform: V-Tal im Gebirge, Aue mit Terrassenkante im Tiefland, Schlucht mit Schichtbändern.
12. Luftperspektive: Dunst, Tiefe, die Ferne bläulich.
13. Totholz auf Bankköpfen.
14. Pegel nach Hochwasser: Anschwemmlinie, überflutete Aue bei Q > Qbf.
15. Sand-Rippel auf trockenen Sandbänken quer zur Strömung.
16. Schlamm mit Trockenrissen in verlandenden Altwassern.
17. Jahreszeit: Laub, Wasserstand, Schneeschmelze-Spitze.
18. Sonne im Tageslauf, Schatten der Bäume auf Wasser und Bank.
19. Andere Himmelskörper: Farbe des Himmels aus Druck, Staub, Sonnenabstand; Breite und Tiefe aus g.
20. Mündung: Meeresspiegel, Verzweigung, Mündungsbarren.

## 4. Das Drehbuch der Einstellung
Furt-Kolk-Kiesfluss (Isar/Lech-ähnlich), 48° N, Mitte Juni, kurz nach Sonnenaufgang (≈ 06:40), Niedrigwasser nach der
Schneeschmelze. Kamera kniet auf der Kiesbank des Gleithangs, 0,9 m über dem Kies, 28 mm (≈ 65° Bildwinkel),
blickt stromab in die Biegung, Sonne tief vorn links: Gegenlicht macht das Glitzern der Wellen.
Vordergrund (0,5–4 m): gerundete Kiesel, nasser Saum, das klare Wasser über dem Kies mit Kaustik. Mitte (10–80 m):
die Furt mit Weißwasser, der Prallhang gegenüber mit Abbruchkante, Wurzeln, Totholz, Pappeln und Weiden. Ferne:
die nächste Biegung, Auwald, dahinter Hügel im Morgendunst. In jeder Sekunde: die Wellen ziehen stromab, Schaumflecken
treiben, die Kaustik zittert auf dem Kies; Film = 12 s Echtzeit mit langsamer Dolly-Bewegung.

## 5. Das letzte Urteil (nach dem Bau, je Merkmal aus Abschnitt 3; Beleg = bild.jpg, reihe/, film/)
1. Wasser mit Masse — **halb**: Wellen ziehen mit der Fließkarte stromab (film.jpg), Tempo nach u; aber die Wasserlinie springt beim Dolly, Stromstrich und Rand unterscheiden sich kaum sichtbar.
2. Spiegelung — **steht**: Fresnel-Himmel + Spiegel-Durchgang (halbe Auflösung) zeigt den Auwald im Wasser (bild.jpg).
3. Durchsicht nach Trübe — **steht für klar**, halb für die Trüben: Kies unter klarem Wasser sichtbar; Gletschermilch zu grau, Löss im Dunst verloren, Schwarzwasser zu hell im Gegenlicht.
4. Nasser Saum — **halb**: dunkler Saum vorhanden, Glanz schwach.
5. Kies als Körper — **steht**: gerundete Kiesel, Größenmischung, bis 2 m Abstand Körper (flug 12/12, reihe 21); Farbe zu einheitlich grau.
6. Asymmetrie der Biegung — **halb**: Gleithang-Bank liest sich (reihe 17), Prallhang-Abbruch zackig-dreieckig (reihe 22), Wurzeln fehlen.
7. Auwald nach Alter — **halb**: Lichtung auf jungen Flächen und Rollrinnen-Muster aus der Luft (reihe 17, 23); aus Augenhöhe eine gleichförmige Kronenwand ohne Weidensaum.
8. Muster aus den Ursachen — **halb**: gewunden/verflochten/anastomosierend/Stufe erscheinen je Typ; 27 von 171 Lehren falsch (rezept §5), Felsschlucht ohne Windung, Löss falsch verflochten.
9. Weißwasser — **fehlt sichtbar**: Schaum-Regel im Material, an Blöcken der Kaskade nicht zu sehen.
10. Mäander-Geschichte — **steht aus der Luft**: Altarme und Rollrinnen in „Ganz“ und Flug 1–3; 50 a ↔ 1340 a ↔ 15 000 a verschieden.
11. Talform — **halb**: V-Tal und Schlucht mit Schichtbändern (reihe 08); Talwände der Bäche glatte Schwamm-Fläche.
12. Luftperspektive — **steht**, im Tiefland zu stark (überstrahltes Gegenlicht).
13. Totholz — **schwach**: als Schicht gebaut (46–75 Stück), im Bild kaum zu finden.
14. Hochwasser-Pegel — **halb**: Bank überflutet bei Q 125 % (reihe 14); keine Anschwemmlinie, kein Treibgut.
15. Sand-Rippel — **steht** (reihe 05, 09, 10).
16. Schlamm mit Trockenrissen — **nicht geprüft im Bild**.
17. Jahreszeit — **halb**: laublos im Winter (reihe 15), aber kein Schnee, Wiese grün.
18. Sonne im Tageslauf — **steht**: Morgen-Gegenlicht, Abend, Nacht; Schatten der Bäume auf der Bank (reihe 17).
19. Andere Himmelskörper — **halb**: Mars-Himmel aus Staub glaubhaft; Titan zu gesättigt rot; Breite/Tiefe aus g im Kern richtig gerechnet.
20. Mündung — **halb**: Meereshorizont und Sandbänke, Verzweigung nur aus der Luft.
Leistung: alle zwölf Einstellungen 9,6–29,6 ms GPU bei 1920×1080 (≥ 30 fps); Drohne 35–55 ms und Nah 36 ms nicht.
