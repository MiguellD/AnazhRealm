# Größe — die Menge an der Kreuzung (Scramble, Spätnachmittag, Gegenlicht)

1. **Was macht Größe zu Größe?** Körpergröße ist EINE Zahl H je Mensch, gezogen aus der Normalverteilung seiner Population und seines Geschlechts. Aus ihr folgt jedes Segment als fester Bruchteil, der Kopf nach dem Alter und der Gang nach der Schwere. So liest das Auge die Größe in einer Menge: an der Streuung der Köpfe, nicht an einem einzelnen Menschen.

## 2. Die Gesetze, nach Anteil am Bild
| # | Gesetz · was es tut | Funktion in `index.html` · Formel | Quelle (Zahl) | Kosten |
|---|---|---|---|---|
| 1 | Statur-Verteilung: jeder Mensch zieht sein H | `makePerson` · H = μ_sex + σ_sex·N(0,1); Alte −0,12 cm/Jahr ab 40 | MHLW Japan, 20–29 J.: ♂ 171,5 / ♀ 158,3 cm, σ ≈ 5,5 cm; NCD-RisC 2016 | CPU einmalig, 0 ms/Bild |
| 2 | Proportionen: jedes Segment = k·H | `VS_PERSON` · Hüfte 0,530H, Knöchel 0,039H, Schulterbreite 0,259H (♀ −0,03), Oberarm 0,186H, Kopf 1/7,6 H | Drillis & Contini 1966 | 1 752 Dreiecke je Mensch |
| 3 | Gang: Hüfte/Knie-Phase, das Becken liegt auf dem Standbein (daraus der Auf-Ab-Gang) | `VS_PERSON` · y_hüfte = max_Bein(l₁cos θ_h + l₂cos(θ_h−θ_k)) + 0,039H | Winter, Biomechanics of Human Movement (Knie ≈ 60° in der Schwungphase) | im Vertex-Shader, ≈ 0 |
| 4 | Gehtempo aus der Froude-Zahl | `makePerson` · v = √(Fr·g·L_Bein), Fr = 0,21 ± 0,03; Schritt 0,415H; f = v/(2·Schritt) | Alexander 1989 (Fr ≈ 0,25); Drillis 1961 (0,415H) | 0 |
| 5 | Kopf-Allometrie bei Kindern | `makePerson` · Kopfhöhen n = 7,6 − 3,6·e^(−Alter/5); Hüfte/H = 0,53 − 0,17·e^(−Alter/3,5) | Wachstumskurven (MEXT: 6 J. 116,5 cm, +5,9 cm/J.) | 0 |
| 6 | Sonnenlicht + Schatten (tief stehende Sonne, 31°, Gegenlicht) | `shadowAt`, `shade` · GGX-Glanz + Lambert, 4096² PCF; Schattenlänge = h/tan 31° = 1,66h | Physik | Schattenpass 2,0 M Dreiecke |
| 7 | Persönlicher Abstand: Menschen weichen seitlich aus | `stepCrowd` · Abstoßung, wenn d < 0,26(H₁+H₂)·1,25 ≈ 0,55 m | Hall-Proxemik (0,45–1,2 m) | ≈ 1 ms CPU bei 1 000 |
| 8 | Zebra: Balken 45/45 cm parallel zur Fahrbahn, abgetreten | `FS_GROUND` `bars` · Balken = |fract(x/0,9)−½| < ¼; Abrieb über fbm | Japan. StVO (Balken 45 cm) | 2 Dreiecke, Pixel-Shader |
| 9 | Asphalt: Gestein in Bitumen, Flicken, Risse; Klinker, Bordstein, gelbe Leitplatten | `FS_GROUND` · Albedo 0,08 ± Körner, Normale aus Mikrohöhe | Asphalt-Albedo 0,05–0,12 | im Ground-Pass |
| 10 | Glas: Fresnel-Spiegelung von Himmel und Stadt | `glassC` · F = 0,04 + 0,96(1−n·v)⁵ | Schlick 1994 | Gebäude 1 Aufruf |
| 11 | Kleidung: Häufigkeiten Tokio (schwarz/weiß dominiert, 30 % ♂ im Hemd, 32 % ♀ im Rock) | `TOPS` `BOTS` `makePerson` | am Referenzfoto (Shibuya 2014) geschätzt, nicht gezählt | 0 |

## 3. Die Formen von Größe — die Parameter (ein Wert, kein neuer Bau: `?pop=` `?g=`)
- **Population** (μ♂ 155–183 cm, μ♀ 145–169 cm; NCD-RisC 2016, Migliano 2007): verschiebt die ganze Verteilung und die Proportion der Menge zu Zebra und Auto. Szene: `jp` (171,5/158,3). Weitere Werte: `nl` 182,5/168,7 · `us` 175,4/161,7 · `in` 164,9/152,6 · `pyg` 155/145.
- **Geschlecht** (Dimorphismus ≈ 7–8 %, σ 5–7 cm): zwei Gipfel; Schulter- und Hüftbreite tauschen den Rang. Szene: 50/50.
- **Alter** (Kind 4–12 J. → Kopf 1/5,9 bis 1/7,2 von H; Alter −3 bis −5 cm, Rumpfneigung 0,08–0,16 rad): Szene 3,5 % Kinder, 12 % Alte.
- **Zeit / säkularer Trend** (Japan ♂ +≈ 12 cm von 1900 bis 2000, NCD-RisC): μ ist eine Funktion des Geburtsjahrgangs. Szene: Jahrgang ≈ 1990.
- **Schwere g** (Erde 9,81 · Mars 3,72 · Mond 1,62 m/s²): Rumpf streckt sich in geringer Last (Astronauten bis +3 %, NASA), das Tempo fällt mit √g (Froude), die Schritte werden länger. Szene: 9,81. `?pop=mars` zeigt dieselben Gene bei 3,72.
- **Körperbau / BMI** (Umfang ×0,85–1,25): ändert die Radien, nie die Länge. Szene: 1 ± 0,07.
- **Tageszeit** (Sonnenhöhe, die Schattenlänge = H/tan α macht Größe am Boden lesbar): Szene 31°, Gegenlicht.
- Was gleich bleibt: die Segment-Bruchteile der Erwachsenen (±3 %), der Gang als Pendel (Fr ≈ 0,2–0,3), die Normalform der Verteilung.

## 4. Kosten (Radeon 890M, iGPU, ANGLE/D3D11, Chrome 156, 1 000 Menschen)
- Dreiecke: 2,0 M im Hauptbild + 2,0 M im Schattenpass (Menschen 1,75 M = 1 752 × 1 000, instanziert).
- Zeichen-Aufrufe: 13 je Bild (3 Schatten, 5 Szene, 1 Himmel, 4 Bloom/Komposit) plus ein MSAA-Blit.
- Zeit: 1920×1080 MSAA 4× → rAF-Abstand 12–14 ms; GPU-Timer 20–40 ms (die Timer-Abfrage unter ANGLE streut stark). 2560×1440 → ≈ 28 ms.

## 5. Was im Bild noch nicht stimmt
- Die Menschen sind Kapsel-Puppen: keine Gesichter, keine Falten, keine Hände; ab ≈ 15 m trägt das, im Nahblick nicht (Zoom `?zoom=0.3` zeigt Mannequins).
- Die Gebäude sind Quader mit Fassaden-Shader: keine Gesimse, Vorsprünge, Werbetafeln mit Schrift, Dachtechnik nur angedeutet — sie wirken spielhaft, nicht fotografisch.
- Die Bäume sind Blob-Kronen aus Kugeln, das Laub liest sich als Blumenkohl, nicht als Blätter.
- Kein Umgebungs-Schatten (SSAO) zwischen Menschen und Boden außer einer Fußfleck-Dämpfung; die Menge wirkt im Schatten etwas flach.
- Die Autos sind gestapelte Quader; es fehlen Ampel-Masten-Details, Kabel, Schilder, Werbetafeln mit Schrift.
- Die Laufwege sind Bänder zwischen vier Ecken; echte Gruppen (Paare, Familien), Schirme und Stehenbleiben fehlen.
- Der Dunst ist eine einfache Exponential-Funktion; der Himmel ist ein Verlauf ohne echte Wolken-Lichtwirkung.
