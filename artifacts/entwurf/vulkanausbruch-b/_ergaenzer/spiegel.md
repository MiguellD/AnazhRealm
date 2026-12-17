# Der Spiegel von Vulkan B (17.12., Ergänzer, neu)

Gemessen an der Seite 26402dc2d879 (vor dem Lauf) und an der Linie ea49001c9f. Neu ist nur `WELT.EINSTELLUNG`, das Gesetz der Seite ist unverändert. Jede Zahl hier gilt nur an diesem sha und an diesem Kopf.

Abkürzungen:
- gc: gelaende-core.js
- sw: stamm/siedlung-wege.js
- K: der Kern-Block der Seite (Zeile in index.html)
- W: der Welt-Block der Seite (Zeile in index.html)

Die Zahlen kommen aus node: `VULKAN.glut` und `lava` des Buchs, `stromF` der Seite nachgerechnet (Skript im Scratchpad: glut.cjs).

## A · Die Lava (der Mangel, den der Schöpfer benennt: „kein richtiges Magma, filmreif, photorealistisch, die Lava schien noch medium“)

| Gesetz | Seite | Buch der Welt | Urteil | Zahl und Quelle |
|---|---|---|---|---|
| Temperatur des Kerns T0 (je Magma) | W 1383 `tempAus(SiO2)`, Spera 2000: Basalt 1100–1250, Andesit 950–1050, Rhyolith 700–900 °C. Bei Bogen-SiO2 53–66 % ergibt das 1131–941 °C. | gc 4924 `LAVA.ausbruch` ist fest 1145 °C (Kīlauea-Tholeiit, Helz & Thornber 1987); sw 565 `_lavaSpanne` nutzt diese EINE Spanne für jeden Strom der Welt. | **HEBEN** | Die Glut im Buch bei 1145 °C: 2 905 cd/m². Bei 1050 °C (Fuego): 856 cd/m², das ist 3,4-mal weniger. Ein Andesit der Welt glüht heute wie Hawaii-Basalt. |
| Temperatur → Farbe und Leuchtdichte | K 664 `vkPlanck`: drei feste Wellenlängen (610/550/465 nm), normiert auf 1400 K, kein CIE. Erst W (glutFaktor, Überschrieben Nr. 14) gibt cd/m². | gc 5008 `glutAus`, gc 5024 `glutBild`, gc 5041 `glutKanal`: Planck × CIE 1931 (Wyman, Sloan & Shirley 2013), ε 0,95, in cd/m². Wirksame Wellenlänge je Kanal; Boden am Draper-Punkt 798 K. | **LESEN** | Das Buch ergibt 1100 °C → 1 662 cd/m² und 1200 °C → 5 500 cd/m². Die Lehre der Seite („Glut: Leuchtdichte der Lava“) nennt dieselben Werte, 1,66e3 und 5,5e3. Die Seite trägt also nichts, was das Buch nicht schon hat. |
| Kruste: Dicke und Haut | K 794–797: Tc/√(1 + t/1800), Haut Ts = 300 + 0,35·(Tc − 300) als festes Verhältnis, ohne Quelle. | gc 5069 `lava`: Kruste C = 0,0779·√(t/h) (Hon et al. 1994). Die Haut folgt aus einer Bilanz: Leitung = ε·σ·T⁴ + h·ΔT (Keszthelyi & Denlinger 1996), mit Blasenhaut nach Maxwell-Eucken. | **LESEN** | Haut im Buch: nach 1 s 861 °C, nach 30 s 613 °C, nach 60 s 555 °C, nach 1 h 272 °C. Die Seite gibt für frische Lava 385 °C, nach 1 h 234 °C: ihre Haut glüht nie. Keszthelyi & Denlinger 1996: die Haut fällt in der ersten Minute von 1140 auf etwa 600 °C — das trifft das Buch. |
| Risse | K 791 und 795: Nulllinien eines Rauschens; `open` klingt mit 1/√(1 + t/600) ab. | gc 5214 `lavaKrusteForm` und gc 5173 `lavaHaut`: Platten κ·C (Bai & Pollard 2000). gc 5258 `lavaRissGlut` (tR ≈ 32 s). Inflationsriss in gc 5101–5107. FLOWGO-Anteil der offenen Rinne in gc 5524: 1 − 0,9·e^(−0,00756·u) (Harris & Rowland 2001). | **LESEN** | Die offene Rinne zeigt mindestens 10 % Kern, solange gefördert wird (Nerv gc 5528). Die Seite hat dafür keine Zahl. |
| Fließform: Weg | K 308 `bett`: steilster Abstieg mit Trägheit, Lee ± 25° | gc 5343 `lavaZungeBahn`, gc 5365 `lavaZunge` (fraktaler Saum D 1,18) | **LESEN** | Die Seite reicht nur den Ort (Bett[0] in `guesse`, W 1572). |
| Fließform: Gestalt b, d, L | K 201–204: Breite 8·Q^0,4, Jeffreys mit η(SiO2), Graetz-Zahl 300. Dazu W „Breite ≥ 4 × Dicke“. | gc 5291–5298 liest b/d/L aus dem Guss (A168) | **gehoben (A168)**; die Seite bleibt die Quelle des Gusses | Am Fuego: wStrom 6,8 m, Lstrom 668 m. L ≈ c·Q^0,6 km (Walker 1973; Malin 1980; Calvari & Pinkerton 1998). |
| Zähigkeit μ und Fließgrenze τy | W 1595: `guesse` reicht `mu` = etaS und `tauY` = fliessgrenze(SiO2) (W 1604) | gc 5297 nutzt `LAVA_STROM.mu` = 700. gc 5289/5290 nutzen `P.tau_y` (1 700 Pa). Beide lesen `e.mu` und `e.tauY` NICHT. | **HEBEN** (wirkt nur, wenn der Guss keine Gestalt trägt) | Hulme 1974, Moore 1987: τy 1,7·10³ Pa (Basalt) bis 10⁵ Pa (70 % SiO2) |
| Feld aus Armen (zusammengesetzter Strom) | W 1578–1597: ein Arm fasst L·b·d und stockt nach V/Q, dann bricht der nächste im Lee aus (Walker 1971; Kilburn & Lopes 1991) | sw `_lavaJuengste` zeichnet je Zelle den jüngsten Arm, rechnet aber keine Arme | **ERGÄNZEN** (steht in der Seite als Eingabe des Ereignisses) | kritik M3: Volumen im Strom zu Förderung ×27 nach 1 d. Die Arme erhalten die Masse, das Bild ist ungesehen. |
| Kühlung längs der Rinne (der Kern kühlt zur Front) | K 793: −250 K bis zur Front, ohne Quelle | keines: in gc 5084 bleibt `innen` gleich t0, bis die Decke erstarrt ist | **FÄLLT** (Seite) · der WELT fehlt es | FLOWGO (Harris & Rowland 2001): Kern-Kühlung von wenigen bis etwa 20 K/km. Der heiße Teil strahlt mit T_Kern − 140 K (Flynn & Mouginis-Mark 1994). Das trifft jeden Strom: Satz an den Koordinator. |
| ʻaʻā-Klinker und glühende Front aus Schutt | keines (K 787 nennt „Aa-Kruste“, zeichnet aber Pāhoehoe-Platten) | keines: gc 5121–5198 kennt Zeh, Platte und Fuge, also nur Pāhoehoe | **ERGÄNZEN** (offen) | kritik M7: bei η ≥ 10⁴ Pa·s wird die Lava ʻaʻā (Rowland & Walker 1990). Die Front ist eine Böschung aus Blöcken von 0,1–1 m mit Glut in den Lücken (USGS Volcano Watch). |
| Glutlawinen von der Front | keines | keines | **ERGÄNZEN** (offen) | kritik M5. GVP Fuego meldet laufend glühende Lawinen in den Barrancas; bei Dämmerung ist das bei Fuego das hellste Bild der Lava. |
| Licht der Glut auf die Umgebung | K Lichter[1] × glutFaktor | nur die Emission im Bodenstoff (sw 635 `_lavaGlutNode`) | **ERGÄNZEN** in der Welt (wie am 16.12.) | — |

**Was von beiden näher an der Wirklichkeit ist.** Bei Farbe, Leuchtdichte, Kruste und Rissen ist das BUCH näher: es ist Physik mit gemessenen Konstanten. Die Seite rechnet dort Formen ohne Quelle (Haut 0,35·Tc, −250 K zur Front). Näher ist die SEITE an drei Stellen: bei der Temperatur je Magma, bei der Gestalt (schon gehoben) und beim Feld aus Armen.

**Was dem besseren (dem Buch) zur Wirklichkeit noch fehlt — das ist das „medium“:**
1. T0 je Guss statt fest 1145 °C. Das ist die HEBEN-Zeile unten. Ehrlich gesagt macht sie den Fuego DUNKLER (856 statt 2 905 cd/m²), aber orange statt gelb.
2. Das Buch kennt nur Pāhoehoe. Es fehlen ʻaʻā-Klinker, die Front aus Schutt und die Glutlawinen. Gerade die zerrissene Oberfläche zeigt am andesitischen Strom den glühenden Kern, und Fuego ist in der Dämmerung an den Lawinen in den Barrancas erkennbar, nicht an einer Rinne.
3. In der offenen Rinne strahlt der heiße Teil mit T_Kern − 140 K, nicht mit der Kruste bei 1070 °C (FLOWGO). Die Kern-Kühlung längs der Rinne fehlt.
4. Aus 2,6 km ist der Strom 4,5 Bildpunkte breit. Der Faden in bild.jpg lebt vom Leuchten des Gesamtpixels. Das ist eine Frage an die Blende der Welt (Motiv: `motivL`, Überschrieben Nr. 25), nicht an das Gesetz.

## B · Die zweite Fassung des Kerns (KERN_WELT, 28 Überschriebene) — wohin jede geht

Die Regel ist EIN Kern je Seite (ergaenzer.md, 16.12. 18:34). Die 28 Zeilen in W 2149–2420 stehen heute als `KERN_WELT`. welt-pruef ist deshalb ROT, und das bleibt so, bis sie fallen.

- **Zusammenfallen in den Kern-Block an ihrer Stelle (22): Nr. 1, 3, 5–16, 18–20, 22–24, 27.**
  - derive: Phase der Säule, Übergang Kegel → Strato, Caldera aus dem prägenden Ausbruch, Schild-Caldera, Versinken, b ≥ 4d, Ruhe.
  - lehren: Stromlänge.
  - zeichne/bewege: Teiler, Medium, Optik der Asche (Ball 2015), glutFaktor, Strichbreite, Versatz, halbe Auflösung, Rauschen nur in der Hülle, Masse der Explosion, feiner Schritt, Pyroklasten auf der GPU, Weg zur Sonne.
  - Achtung Nr. 5: sie macht Parícutin zum Strato (kritik M12, Hco/Wco 0,216 statt 0,18). Sie fällt nicht ungeprüft hinein, sondern wird an der Lehre geheilt.
- **Bleiben im Welt-Block als Vertrag (3): Nr. 4, 17 (UMWELT), Nr. 25 (`motivL`, Teil von `bewege`, nach dem Zusammenfallen im Kern).**
- **Fallen in der Seite, denn die Welt hat es (3): Nr. 2, 26, 28** (Himmel und Dämmerungsbogen, vkSky und Luftmasse, Deckel der Dämmerung). Der Himmel gehört der Welt: das Medium liest `w.himmel` und `T.umwelt`, nie das eigene vkSky. Die Lehren dazu (Brown 1952, Kasten & Young 1989) prüft das Buch des Himmels.
- **HEBEN ins Buch:** die Optik der Asche (ω je Kanal nach SiO2, R∞; Ball et al. 2015, Nr. 12/13) als Stoff „asche“ der Stoff-Tafel. Heute kennt die Welt keine Asche (Spiegel der Wolke, 16.12.).

Dieser Lauf hat das Zusammenfallen NICHT gemacht. Das sind etwa 900 Zeilen WGSL-Ersetzungen (W 1980–2040) und Funktionen; dazu sagt das Blatt: „erst das Paar mit dem unberührten Kern“. Dieses Paar steht seit 20:42. Es zeigt aber im Licht des Mittags (Punkt 3 unten) weder Glut noch Funken, darum könnte es einen Verlust beim Zusammenfallen nicht sichtbar machen. Erst muss der Spiegel eine Dämmerung tragen, dann kommt die Chirurgie.

## C · Die Eruptionswolke (vom 16.12., an diesem sha nicht neu gemessen)

Die Tafel vom 16.12. (Lauf 7) gilt unverändert: Gattung lesen geht nicht, Ballen ergänzen, Sonne lesen, Unterseite heben, Asche in der Seite, Blende in der Welt ergänzen. Neu gemessen wurde sie nicht, also UNGESEHEN.

## E · Die neun Punkte (kette.md „Wann eine Seite den Spiegel verlässt“), Stand 17.12. am sha dieses Laufs

1. **Ursachen, Achsen, Lehren: TEILWEISE.**
   - Es tragen 7 Achsen, 2 gelten nicht, 1 ist offen (Nähe: die Welt reicht die Nähe als Zahl, build stuft nicht danach; W 1430–1433).
   - nerv.cjs an 679 Vulkanen der Welt: Bindung 9 882, davon 0 falsch. Kern mit WELT.KERN 21 898, davon 0 falsch. Ausbruch 126 036 und 257 238, jeweils 0 falsch.
   - ABER: Bogen-Gipfel über dem Meer liegen im Median bei 10,76 km (Max 13,62 km). Wirklich sind es 2–3,5 km (Davidson & De Silva 2000, kritik M8). Keine Lehre fängt das ab: die Lehre der Höhe fehlt, offen.
2. **Jedes Vorkommen im Bild, jedes Teil aus 8/30/100/300 m: OFFEN.** Im Paar stehen 2 von 4 Teilen. Die einzelnen Teile sind nicht angesehen (der Browser war zweimal stumm, einmal hat er gezeichnet). build mit nurWerk ergibt am Fuego 8 848 Dreiecke (Strom, Steine fern, Kiste der Säule). „build bogen: 0 Dreiecke“ (nerv.cjs) heißt: an den Sätzen der Welt läuft kein Strom.
3. **Neun Felder bei Tag, Dämmerung, Nacht: OFFEN.**
   - Die Bühne trägt keine Sonne unter dem Horizont. huelle.js:3270 `tagStunden` nimmt nur Stunden mit `nacht 0 · daemmerung 1`, darum wählt skelett.js:1569–1580 die erste volle Tagesstunde: Uhr 0,2525.
   - Im Paar steht die Sonne der Bühne 26,4° neben der der Einstellung, im Bild 12,97° daneben. Der Himmel ist grauer Tag statt Dämmerung.
   - kritik nennt 6 von 9 Feldern „fehlt“.
4. **Nach Tausch und Sprung wie kalt: in node JA** (nerv.cjs: Sprung ↔ kalt ungleich 0). Im Bild ist es ungesehen.
5. **Budget:**
   - welt-pruef: erste Stufe 0,20 s, fein 0,22 s, 1 360 Dreiecke (Nähe 400/25 m).
   - build am Auge der Einstellung: 162 ms und 8 848 Dreiecke.
   - Den Hauptfaden misst nur das Studio: ungemessen.
6. **Licht, Ränder, Masse: TEILWEISE.** Licht und Masse der Säule tragen Lehren (Seite W 2469–2602, wahr). Die Glut der Welt hat eine feste T0 (HEBEN 1). Die Ränder der Fahne sind ungesehen (kritik M10).
7. **welt-pruef: ROT.** Grund: KERN_WELT mit 28 Überschriebenen (Abschnitt B) und ein fehlendes Bildpaar.
8. **Das Paar: STEHT** (`paar/e49d4149aaa4+012174b0c89a.jpg`, 20:42). Rechts stehen 1 von 6 Merkmalen:
   - Säule: ja, cremefarben. Der Schirm ist nur angedeutet, die Fahne schwach.
   - Glut am Krater: nein (Tageslicht der Bühne).
   - Funken: nein.
   - Lavafaden: nein. „strom: WELT.ZEICHNET der Seite nennt es nicht, die Welt zeichnet es auch nicht.“
   - Dämmerung: nein (Punkt 3).
   - Vordergrund: nein. Die Kulisse gibt es nur im Studio; das Auge schwebt 1 617 m über dem Feld.
   - Der Kegel steht als Feld des Geländes (23 184 Orte), aber in Fremdfarbe Orange (der Boden-Zwilling des Spiegels, kette.md: skelett.js 493/514/1190, A243).
   - Gebaut: 45 772 Dreiecke, 921 ms, „2 von 4 Teilen im Bild“.
9. **Drei echte Orte: OFFEN.** Die Lage des Spiegels kennt den Ort einer Geländeform nicht: kein `reise` für Vulkane im Paar, siehe Fluss.

## D · HEBEN-Zeilen (fertig, je eine Zeile; das Buch ist NICHT geändert)

1. `gelaende-core.js:4924` (LAVA.ausbruch) + `stamm/siedlung-wege.js:565` (_lavaSpanne): T0 kommt aus dem Guss. `lava()`, `glutBild()` und der Stoff der Lava lesen `e.T0` (°C; Seite W 1383 `tempAus`, Spera 2000) statt der festen 1145 °C. Die Spanne gilt je Guss (Uniform). Zahl am Fuego: 2 905 → 856 cd/m² bei 1050 °C. Quelle: Spera 2000, Encycl. Volcanoes; Helz & Thornber 1987 gilt nur für Tholeiit.
2. `gelaende-core.js:5297`: `mu` = `e.mu` (Pa·s, W 1595 etaS, Giordano et al. 2008) statt LAVA_STROM.mu 700, wenn der Guss es trägt.
3. `gelaende-core.js:5289–5290`: `tau_y` = `e.tauY` (Pa, W 1604, Hulme 1974; Moore 1987) statt P.tau_y 1 700, wenn der Guss es trägt.
4. Stoff-Tafel: der Stoff „asche“ mit ω(R, G, B) aus SiO2 und R∞ (W Überschrieben Nr. 12/13, Ball et al. 2015; King & Harshvardhan 1986).
