# Rezept: Eis — Norton Sound bei Unalakleet, 23. Nov., 14:36 AKST (Zufrieren, Pfannkucheneis)

## 1. Was macht Eis zu Eis?
Eis entsteht, wenn Wasser am Gefrierpunkt mehr Wärme an die Luft verliert, als es selbst hat. Seine Form hält fest, wie schnell es Wärme verlor und wie viel Bewegung (Welle, Wind, Last) es dabei erfuhr.

## 2. Die Gesetze, geordnet nach ihrem Anteil am Bild
1. **Pfannkuchen-Gestalt**: Wellen stoßen das Frazil zu Scheiben zusammen. Gepresster Brei bildet die Randwülste, dichte Packung macht die Scheiben eckig. `floe`: D = min(R(1+lob)−r, e_voronoi−gap)·s, Wulst = rimH·exp(−((D/rimW−0.42)/0.34)²). Quelle: Wadhams et al. 1987, Pfannkuchen 0.3–3 m, Wulst einige cm. Kosten: 5 Voronoi-Rufe (je 34 Zellen) pro Meer-Pixel, der größte Posten auf dem Meer.
2. **Eiswachstum (Stefan, mit Schneeisolation)**: `seaIce` (JS): dh/dt = k_i(T_f−T_a)/(ρ_i L (h + k_i/k_s·h_s + 0.1)). Quelle: Maykut 1986, k_i 2.03, k_s 0.31 W/mK, L 334 kJ/kg. Ergibt h = 19.1 cm. Kosten: CPU, 1× je Parameteränderung.
3. **Licht: Sonnenstand + Rayleigh/Mie/Ozon**: `sunVec` (Spencer/NOAA) und `FS_SKY` mit L = I·∫T_v·T_s·(β_R·P_R + β_M·P_M)ds. Quelle: Bruneton 2017, β_R = (5.8, 13.6, 33.1)·10⁻⁶ m⁻¹, Ozon (0.65, 1.88, 0.085)·10⁻⁶. Sonne 4.9°. Kosten: Tafel 256×128, wird nur bei Änderung neu gerechnet.
4. **Albedo nach Dicke**: `iceRad`: α = 0.52 − 0.44·exp(−h/0.10). Quelle: Grenfell & Perovich 2004 (Nilas ~0.1–0.3, Jungeis 0.3–0.5).
5. **Freibord (Archimedes)**: `floe`: fb = (1 − ρ_i/ρ_w)·h = 0.105 h → 2 cm.
6. **Eigenschatten der Wülste bei tiefer Sonne**: `shadeSea`: Schatten, wenn l·tan(alt) < Wulsthöhe (l = Strahl-Kreis-Abstand). Bei 5° wirft ein 6 cm hoher Wulst etwa 70 cm Schatten.
7. **Wellendämpfung im Eis + Cox-Munk-Rauheit**: `waves`: mss = 0.003 + 0.00512·U, Windsee-Amplitude ·damp^(1+0.7i), damp = exp(−4.5c). Kurze Wellen sterben zuerst, die Dünung läuft durch. Quelle: Cox & Munk 1954; Wadhams 1988.
8. **Gefrierpunkt aus Salzgehalt**: `seaIce`: T_f = −0.0575·S → −1.78 °C bei 31 psu (UNESCO 1983).
9. **Langmuir-Streifen**: `concField`: Eisdichte ∝ sin(quer/17 m), längs zum Wind. Quelle: Abstand ≈ 2–3× Deckschichttiefe (Smith 1992).
10. **Fresnel (n = 1.33) und GGX auf dem Wasser**: `waterRad`: F = 0.02 + 0.98(1−n·v)⁵.
11. **Erdkrümmung**: `main`: das Meer ist eine Kugel mit R = 6371 km. Die Kimm liegt 10.7 km entfernt und 0.1° unter dem Horizont.
12. **Windverteilter Schnee**: `FS_TER`: Schnee ∝ Tiefe·(1+1.6·Krümmung)·Windfahne. Er fehlt in der Brandungszone und auf Steilstellen.
13. **Seerauch**: `smoke`: Dichte ∝ (T_w − T_a − 3)/12 über offenem Wasser. Bei ΔT = 7.8 K ist er sehr dünn, im Bild kaum zu sehen.

## 3. Die Formen und ihre Parameter
Erde, Meereis: Frazil → Grease → Shuga/Nilas (ruhige See) oder Pfannkuchen (Seegang) → graues Jungeis → einjähriges Eis/Festeis mit Presseisrücken → mehrjähriges Eis. Dazu Eisfuß, Gletschereis/Eisberge, Seeeis, Grundeis.
Andere Planeten: CO₂-Eis an den Polkappen des Mars; die Eispanzer von Europa und Enceladus (Eis Ih über einem Ozean, Spalten, Plumes); Methan- und Ethan-Eis auf Titan sowie Stickstoffeis auf Pluto (Sputnik Planitia, Konvektionszellen).
| Parameter | Bereich (Quelle) | ändert im Bild | Szene |
|---|---|---|---|
| Tag des Jahres → T_a | Jan −15.8 / Jul +11.4 °C (Klima Unalakleet) | offenes Meer ↔ Pfannkuchen ↔ Festeis, Schnee | 327, −9.6 °C |
| Salzgehalt S | 0–40 psu | T_f, wann es zufriert | 31 psu |
| Dünung | 0–2 | Pfannkuchen (Welle) ↔ Nilas (ruhig), Schollengröße | 0.9 |
| Wind U | 0–20 m/s | Rauheit, Langmuir-Streifen, Wolkenstraßen | 7 m/s aus Ost |
| Dicke h | 0–2 m (Stefan) | Albedo, Freibord, Verkittung ab 0.2–0.5 m | 19 cm |
| Uhrzeit/Ort | Sonnenhöhe −5…+50° | Lichtfarbe, Schattenlänge | 4.9° |
| T_w − T_a | 0–30 K | Dichte des Seerauchs | 7.8 K |
Mit doy=277 (4. Okt., Tag des Fotos) ergibt dieselbe Funktion offenes Wasser auf schneefreiem Strand.

## 4. Kosten der Szene
1 Dreieck, 2 Zeichen-Aufrufe je Bild (plus Himmel- und Strand-Tafel, die nur bei Änderung neu gerechnet werden). Die GPU-Zeit wurde mit EXT_disjoint_timer_query auf diesem Rechner gemessen, während die Welt auf derselben GPU lief: 68–103 ms bei 1600×900 und 126 ms bei 1920×1080. Vor dem Backen des Strands lag sie bei 929 ms (1280×720). Das Standbild sammelt 64 Bilder mit Halton-Jitter.

## 5. Was im Bild noch nicht stimmt
- Die Pfannkuchen wirken flach wie Aufkleber. Es fehlen Kanten-Silhouetten (es gibt kein Höhenfeld-Raymarching auf dem Eis), Neigung im Seegang je Scholle und Frazil, das über die Ränder spült.
- Das Wasser zwischen den Schollen ist oliv-grünlich und gleichförmig. Grease-Eis braucht eigene Textur (Schlieren, Ölglanz).
- Das Fernfeld ist ein heller, gestreifter Schleier. Die Spiegelung der Wolkenstraßen ist zu regelmäßig, und die Streifen werden zum Horizont nicht schmaler.
- Schneeflecken haben weiche „Leoparden“-Ränder ohne Sastrugi-Kanten. Grashalme fehlen als Geometrie (nur Farbe). Das Treibholz ist glatt, ohne Wurzelstöcke.
- Der Seerauch ist kaum sichtbar, der Eisfuß ist ein Band aus Höckern ohne Eisschollen-Bruchkanten.
- 126 ms je Bild bei 1080p liegt weit über 33 ms. Die Voronoi-Normale über 3 Rufe und der Land-Marsch sind die Kosten.
