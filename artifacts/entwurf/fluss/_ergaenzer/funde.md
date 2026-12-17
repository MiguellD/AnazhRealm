# Fluss — Funde des Ergänzers (Glied 3, 15.12.; Lauf 1 17,7 min, Lauf 2 20:45:31–21:19:54 = 34,4 min nach Get-Date)

Stand: Kern-Block byte-gleich zur Sicherung (sha256/16 917a6cbee12b7009, 88 905 Zeichen) · Welt-Block direkt nach `// KERN-ENDE`
(Quelle `_ergaenzer/welt-block.js` + `_ergaenzer/getragen.cjs`, gelegt mit `_ergaenzer/lege.cjs`: es trägt 13 Rümpfe des Kerns in den
Welt-Block und setzt je überschriebenem Gesetz EINE Zeile, laut gebrochen, wenn die Zeile im Kern fehlt) · `welt-pruef.cjs` GRÜN ·
Nerv: `node artifacts/entwurf/fluss/_ergaenzer/nerv.cjs 5` (aus der Wurzel; die Läufe der Welt: `_ergaenzer/welt-laeufe.cjs`).

## Gemessen

- Ursachen des Kerns gebunden 25 von 25 (fx, fz als Leser); Matrix trägt 9 · gilt nicht 0 · offen 1 (Nähe, nur über build).
- 503 Läufe der Welt (jedes 5. Glied): Lehren der Bindung 4 527, falsch 0 · Lehren des Kerns unter `WELT.KERN` 7 554, **falsch 2**
  (vorher 696 → 272 → 140 → 27 → 7 → 2).
- Sprung der Uhr ↔ kalt: gleich. FEST (120 Sätze, jede Ruf-Folge, mit der überschriebenen Geschichte): ungleich 0, wirft 0.
- Kosten: bindung + derive 17–42 µs je Satz · ein Satz mit Mäander-Geschichte + Lehren 132–189 ms (vorher 119–131) ·
  `build` naehe 0: 87 ms · 0,5: 148 ms · 1: 256 ms (109 740 Ecken) · Mittel über die Größen 275 ms (vorher 213–216).
- Die Läufe nach Gesetz: Froude 70 → 0 · Windung 310 → 0 (frei) / 1 (Talrand) · λ 83 → 0 · r_c 43 → 1 · Shields 91 → 0 · Rouse 91 → 0 · Wanderrate 8 → 0.

## ÜBERSCHRIEBEN (`WELT.KERN`, 5 Zeilen; der Kern-Block bleibt byte-gleich) — jede falsche Lehre hat eine der zwei Antworten

| Lehre (falsch an Läufen) | Antwort | was | Quelle · Zahl |
|---|---|---|---|
| Froude ×70 | **Gesetz überschrieben** (`derive`) | U/u* des Kerns × Ferguson-Faktor VPE(h/D84)/(6,5·(h/D84)^(1/6)) für D ≥ 2 mm (tief → 1, h/D84 = 4 → 0,77, = 1 → 0,36) | Ferguson 2007 (a1 6,5 · a2 2,5); Rickenmann & Recking 2011 |
| Windung ×310 · λ ×83 · r_c ×43 | **Gesetz überschrieben** (`simSchritt`, `simSchluessel`) | Schlute neben dem Hals: Abschnürung, wenn der Weg über 12–33 w die Sehne um P_c = (1 + 7·(sinT − 1)) / (sm(0,7, 0,5, b)·(1 − St)) übertrifft; kohäsive Ufer (b ≥ 0,7) nur am Hals; der Schlüssel trägt sinT | Howard & Knutson 1984; Howard 1996; Lewis & Lewin 1983; Constantine et al. 2010; die 7 geeicht an den 503 Läufen (4: r_c ×45; 6: 2; 7: 2; 8: Windung zu hoch) |
| Windung · λ · r_c (Schnappschuss) | **Lehre überschrieben** (`lehren`) | gemessen wird das Mittel der Fenster-Maße über die zweite Hälfte der Geschichte (alle 100 a) samt Augenblick — die Strecke vieler Wellen, für die Schumm und Leopold & Wolman gelten | Schumm 1963; Stølum 1996 / Howard 1996 (statistisch stetiger Zustand, Ergodizität); das Fenster des Kerns 60 w ≈ 5 λ |
| Windung ×46 am Talrand (Sand, btal 13–18 w) | **Lehre überschrieben** | ≥ 10 % des Fensters am Talrand → teil-eingeengt: Windung 1,05…sinT + 0,45, λ > 8, r_c > 1,5 (Bögen gestreckt) | Brierley & Fryirs 2005 (< 10 % frei · 10–90 % teil-eingeengt); Lewin & Brindle 1977; gemessen: falsche Windungen 0,28 Talrand (Median), wahre 0 |
| r_c ×6 an kolluvialen Rinnen (A 0,16 km², S 0,022–0,025, D 113 mm, τ*/τ*c 0,34) | **Lehre überschrieben** | festes oder steiles Bett (S ≥ 0,02 oder τ*/τ*c < 0,9): dasselbe Band wie am Talrand — ohne bewegtes Bett keine Bank, kein freier Bogen | Montgomery & Buffington 1997; Ikeda, Parker & Sawai 1981 |
| Shields ×16 + 64 · Wanderrate ×8 (steil, Übergang) | **Lehre überschrieben** | St > 0,3 oder S ≥ 0,02: τ*/τ*c(S) < 1,5 mit τ*c = max(Soulsby, 0,15·S^0,25); Wanderrate < 0,01 w/a | Church & Zimmermann 2007; Lamb, Dietrich & Venditti 2008 (0,1 bei S 0,2); Montgomery & Buffington 1997 (Ebenbett 0,01–0,03) |
| Shields ×91 · Rouse ×91 (Sand 0,4 mm) | **Bindung** (kein Kern-Gesetz: der Fehler lag im Ersatz-Korn der Bindung) | trägt Feinkies die Schwelle nicht, wählt die Bindung das gröbste Korn ab 2 mm abwärts (bis 0,02 mm), das bordvoll τ*/τ*c > 3,5 und Rouse < 2,3 trägt; M folgt dem Korn in jedem Schritt | Soulsby & Whitehouse 1997; Rouse 1937; Wilkerson & Parker 2011 — das Buch nennt 0,4 mm, die Bindung 0,02–0,2 mm (Faktor Min 0,0003) |
| build · feld | Vertrag (wie Lauf 1) | Pixel → Nähe 0..1; o[0..3]; beide getragen, damit sie `kontext` der Welt lesen | feld-dsl `entwurfNaehe`; welt-pruef Z. 43 |

## FALSCH und nicht überschrieben — 2 von 7 554, mit Grund

| Lauf | Lehre | ist · soll | warum keine der zwei Antworten greift |
|---|---|---|---|
| 276 (A 0,48 km², S 0,009, D 4,9 mm) | Krümmungsradius r_c/w (Mittel der Geschichte) | 4,17 · 1,5–4 | das Gesetz ist schon überschrieben: P_c trägt EINE geeichte Zahl, und sie tauscht diesen Lauf gegen 467 (6: r_c ×2, 7: je 1, 8: Windung) — eine zweite Form der Schlute hätte keine Quelle mit Zahl; das Band 1,5–4 (Leopold & Wolman 1960) aufzuweiten, hätte keine Quelle außer dem Wunsch, grün zu sein |
| 467 (A 2,72 km², S 0,003, D 3,1 mm, Talrand) | Windung im teil-eingeengten Tal | 2,20 · 1,05–1,98 | derselbe Tausch; die obere Grenze sinT + 0,45 ist Schumms Band — sie zu heben, hieße die Lehre für den Lauf zu biegen |
## Zwilling: was die Bindung liest, und wo Quelle und Buch auseinanderliegen (je mit Zahl)

1. **Das Korn der Welt liegt unbeweglich unter seinem Fluss** — `gelaende-core.js:972 kornBett(A)` gibt 29–113 mm (Quelle 120 mm, α 0,15 /km
   über `hackLaenge`); am bordvollen Abfluss derselben Läufe (Q aus der Spende, unten) liegt τ*/τ*c bei 0,02–0,4 (Parker 1978/2007: 1,2–2).
   In 392 von 503 Gliedern (alle mit S < 2 %) stellt die Bindung das Korn LAUT auf die Schwelle 1,4 (oder, trägt Feinkies sie nicht, auf den lebenden Sand): Faktor 0,0003 / 0,059 / 0,27 (Min/Median/Max) —
   das Buch ist im Median ≈ 18 × zu grob. In der Stufen-Becken-Strecke (S ≥ 2 %) gilt kornBett unverändert.
2. **Die Breite steht zweimal** — `gelaende-core.js:919 flussBreite(A)` (2 + 4,7·A^0,37 m) gegen die Breite des Kerns aus Q (Parker 2007):
   Kern/Welt 0,26 / 0,61 / 0,94. Der Kern ist an jedem Lauf schmaler; Dunne & Leopold 1978 (1 km² ≈ 2,5–3 m) liegt zwischen beiden.
3. **Bordvoll klafft** — der Pegel der Welt trägt bordvoll das (1 + Krone/tf)^(5/3) = 1,62-Fache des Grunds = 1,2 × Mittel (`gelaende-core.js:3351 laufQ`,
   `bfi` 0,75); die Regional-Kurven tragen 30·A^−0,15 × Mittel (1 km²: 30 ×; Dunne & Leopold 1978, Chaplin 2005). Die Bindung rechnet nach der Literatur.
4. **Gefälle über dem Band des Kerns** — 15 von 503 Gliedern (3 %) tragen S > 0,15 (bis 0,445), geklemmt auf 0,15.

## DIE LISTE — was die WELT tragen muss, damit der Ersatz der Bindung fällt

| # | Größe | Einheit | Buch · Funktion der Welt | Quelle | was heute doppelt steht und fällt |
|---|---|---|---|---|---|
| 0 | **Der Leser des Welt-Blocks** für Linien: je Glied von `flussLaeufe` ein `w` → `WELT.bindung` → `WELT.KERN.build` | — | `stamm/feld-dsl.js` `_entwurfBauP` / der Rufer der Art `linie` | `artifacts/meister-1512/ergaenzer.md` | der Fluss der Hydrosphäre (`gelaende-core.js:15970 flussAm`, Kanal, Spiegel) neben dem Fluss des Kerns — der Rufer nennt EINEN |
| 1 | **Bordvoller Abfluss je Glied** | m³/s | `gelaende-core.js` neben `laufQ` (Z. 3351): Q_bf(A, Spende) | Dunne & Leopold 1978; Chaplin 2005 (30·A^−0,15 × Mittel) | `BORDVOLL(A)` im Welt-Block; die Krone 1,62 × Grund (`pegelBett`, `bfi`) — eine der beiden fällt |
| 2 | **Korn, das der Lauf trägt** | m | `gelaende-core.js:972 kornBett(A)` → kornBett(A, S, Q): Sternberg ab einer Quelle, gedeckelt an der Schwelle τ*/τ*c | Parker et al. 2007; Sternberg 1875 | das Stellen auf die Schwelle in `rechne` (Welt-Block) — fällt; im Median ×0,054 |
| 3 | **Das Auge im Raum des Werks** (Abstand, Blickpunkt) statt einer Pixel-Zahl | m | `stamm/feld-dsl.js` `_entwurfBauen` / `_entwurfNaeheTakt` (Z. 2497, 2730): `{cx, cz}` → `p.fx`, `p.fz`; Abstand → naehe | Kern Z. 761–766 (`augenAbstand`, fx/fz) | `naeheAusPx` (fov 62°, 1 080 px angenommen) in `WELT.KERN.build` — fällt; die Achse Nähe trägt erst mit dieser Zeile |
| 4 | **Alter des Laufs je Glied** | a | `gelaende-core.js` Netz: Zeit seit der letzten Neuanlage (Eiszeit-Ende, Laufverlegung) | Constantine et al. 2014 | `alterA` aus der Saat 600–4 000 a (der EINE `fund` des Blocks) — fällt |
| 5 | **Breite EINMAL** | m | `gelaende-core.js:919 flussBreite(A)` gegen die Breite des Kerns aus Q | Parker 2007; Dunne & Leopold 1978 | Kern/Welt 0,26–0,94: der Kanal der Welt (`seg[o+4]`) und die Form des Kerns zeigen zwei Breiten |
| 6 | **Schluff-Ton der Ufer** | % | `gelaende-core.js:1013 korn(L, x, z)` der Aue (auelehmMm, lehmMm) als Anteil | Schumm 1960 | M aus D50 und Klima im Welt-Block — fällt |
| 7 | **Schwebstoff je Lauf** | mg/L | `gelaende-core.js` Pegel: Konzentration aus Klima, Löss, Gletscher, Acker | Langbein & Schumm 1958; Milliman & Syvitski 1992; Walling 1999 | `cs` im Welt-Block — fällt |
| 8 | **Landnutzung am Lauf** (nicht „Bauen möglich“) | 0–1 | `gelaende-core.js ortSiedlung` → Anteil gerodeter Aue zur Epoche | Wohl 2015 | `siedlung.bau` × Epochen-Rampe −5000…1900 im Welt-Block — fällt |
| 9 | **Aerosol-Tiefe am Ort** | τ | `planet-core.js planetKlima` (nebel trägt kein τ) | AERONET | `dunst` aus Niederschlag im Welt-Block — fällt |
| 10 | **Stoffe mit Namen der Welt**: Kies, Sand, Schlamm, Auelehm, Fels, Wasser | — | Stoff-Tafel `gelaende-core.js:7329` | — | die Stoffe der Seite Z. 1171 (`MeshStandardNodeMaterial` mit Farbwerten) |
| 11 | **Q bordvoll als GRÖSSE der Linie** (17.12., Kopf b490f1eb94): das Buch trägt das Gesetz jetzt (`flussAbflussVoll`, gelaende-core 1644–1648, k 30 · A^−0,15), aber `flussLaeufe.welt` (gelaende-core 1713) reicht dem Glied kein `Q` — die Bindung sieht kein Buch | m³/s | `gelaende-core.js:1713 flussLaeufe` → `w.qBord = flussAbflussVoll(spende, A)` | Dunne & Leopold 1978 | `BORDVOLL(A)` im Welt-Block (Welt/Gesetz 1,00 an 2 080 Gliedern) — fällt mit dieser Zeile; Zeile 1 ist damit halb: Gesetz im Buch, Faden fehlt |
| 12 | **Korn unter der Schwelle des Kerns**: der Kern (derive) stellt das Bett auf τ*/τ*c ≈ 0,55; das Buch `kornSohle` liegt an 491 von 579 Gliedern mit τ-Messung unter 0,9 der Schwelle | — | Aufbereiter: Kern `derive` (τ*c-Stellen) gegen `gelaende-core.js kornSohle` — EIN Satz | Parker et al. 2007 (τ*bf ≈ 1,86·τ*c für Kies) | Korn-Zeile Welt/Gesetz Median 0,82, im Band 1 051/2 080 — die Abweichung ist die Schwelle, nicht das Buch |
| 13 | **Totholz-Tor `p.veg > 0.25 && d.w > 3`** (KERN Z. 2252, Push Z. 2296): an 1 318 von 1 565 kleinen Gliedern (Q < 0,5 m³/s, veg 1,00, w Median 1,78 m) fällt das Holz durch die Breite, nicht durch den Wald | — | Aufbereiter: KERN Z. 2252 — kleine Waldbäche tragen die HÖCHSTE Holzlast je Fläche | Wohl 2017; Gurnell et al. 2002 (Holz ∝ Uferwald, Last je m² fällt mit der Breite) | nichts — der Kern-Block bleibt byte-gleich, das Tor ist ein Fehler der Seite für den Aufbereiter |
| 14 | **Kiesel am Ort 60,120** (Q 0,34 / 0,066): das D-Tor `d.D > 0.004` (KERN Z. 2193) steht an 1 261 von 1 565 kleinen Gliedern offen (D Median 14,5 mm, P10 0,4 mm) — die Ursache AM Ort ist ungemessen: liegt D dort unter 4 mm, ist es Sand und das Fehlen Gesetz; sonst schließt `rmax = D·pxK/4 ≥ 0,5` (Z. 2201–2202) bei kleinem pxK | m | Aufbereiter: Kern Z. 2193/2201 — den Ort als Weltmeter nennen (kein Glied der Saat 1 liegt binnen 40 m um 60,120) | Church 2006 (Sand/Kies 2 mm) | — |
| 15 | **maske.png fehlt**: der Griff `entwurf bild fluss --port 4477` (werkbank-werk-baum.cjs Z. 793ff, Reiter Z. 831–832 → Halter `entwurfZeichnen`) brach dreimal: kein Halter · Auftrag 3 508 ms > 1 000 ms · „die Seite zeichnete keine Kachel (16×16, ins Ziel 6 von 1 184)“ | — | Halter des Werk-Baums: werkbank-werk-baum.cjs:831 — der Masken-Gang der Seite ist am Gerät zu schwer | — | Studio misst den Umriss aus GrabCut (werkbank-studio-halter.cjs:1293), UMRISS 57 % |
| 16 | **'fall' rot ohne Gesetz**: skelett.js:1492 färbt einen ZEICHNET-Namen ohne Teil rot, auch wo das Gesetz ihn ausschließt (Paar-Bühne S 0,0025; fall erst ab S ≥ 0,2 oder Wasserfall, samen-core 1582–1607) | — | platz45: skelett.js:1492 — „hier nicht nach Gesetz“ von „verloren“ trennen | — | der Grund steht an ZEICHNET Z. 2476 der Seite |
