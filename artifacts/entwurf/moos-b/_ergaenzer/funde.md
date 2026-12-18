# Moos B — Ergänzer (16.12., 00:22–00:44, zweiter Gang 00:46–01:02)

Der Welt-Block `// WELT-ANFANG … // WELT-ENDE` in `index.html` wird von `lege.cjs` aus `welt-block.js` gelegt.
- Die Kern-Rümpfe `_gruenderBei`, `feld`, `build` und `lehren` sind wortgleich getragen; jede Ersetzung ist gezählt.
- Darin ist `derive` → `deriveWelt` ersetzt, 11-mal.
- Kern-Block sha 2138203a7eb5564c: BYTE-GLEICH.

**`index.html` ruht jetzt.** Der Rufer der Art `flaeche` (A161, platz6) liest `WELT.KERN`, `WELT.ZEICHNET` und `WELT.VORKOMMEN`.

## Gemessen

- **`welt-pruef.cjs`: GRÜN.**
  - Matrix: trägt 7, gilt nicht 2 (Kultur, Epoche), offen 1 (Nähe; nur für welt-pruef, der Nerv zeigt Nähe über build).
  - FEST: 120 Sätze, 0 ungleich, 0 wirft.
  - bindung + derive: 42 µs je Satz.
  - Überschrieben: 4.
- **Ursachen gebunden:** 18 von 18, aus 15 Größen; 4 davon sind Fund (grund, rhPct, bodenDruckKPa, alterA).
- **Nerv** (`node nerv.cjs 500`): 500 Orte der Welt auf dem Land, 1 456 Sätze, 11 ms je Satz.
  - Lehren der Bindung: 10 208, falsch 0.
  - Lehren des Kerns unter `WELT.KERN`: 33 488, falsch 84.
  - An der Vorgabe: Bindung 7 von 7, Kern 23 von 23 wahr.
  - Sprung der Uhr ↔ kalt: gleich.
- **Bulte auf Torf:** 16 an den 500 Orten.
  - 8 erwachsen (Alter ≥ 3τ): 0,22–0,39 m, alle im Band 0,2–0,5 m.
  - 8 jung (Alter < 3τ): 0,05–0,20 m.
  - Grund je Fall bei den jungen: 83 a < 1 068 a, 184 < 3 112, 24 < 80, 48 < 1 470, 33 < 51, 112 < 374, 251 < 1 059, 42 < 252.
  - Kein Bult steht über 0,5 m (vorher bis 3,16 m).
- **Form (`profil-probe`), Fläche steiler als 60°:**

  | Typ | vorher | jetzt |
  |---|---|---|
  | Haarmützenmoos | 40,7 % (Kern) / 46 % (erster Gang) | 0 % (steilste Stelle 44°) |
  | Torfmoos | 13 % | 0 % |
  | Moosbank | 41,6 % | 0 % |
  | alle anderen | — | 0 % |

  Die Böschung des Torfs liegt bei jedem Typ ≤ 36°.
- **Nähe ohne Auge:** höchstens 1,75 M Dreiecke (vorher roh bis 6,3 M); build 113 ms je Satz in node.
- **Bilder der Seite**, gleiche Pose; der Bau läuft in der Seite einmal mit `build` des Kerns, einmal mit `WELT.KERN.build`. Alle in `_ergaenzer/`:
  - `koepfchen-vorher.jpg` / `koepfchen-nachher.jpg`: Torfmoos, 12 a, Lupe.
  - `bult-vorher.jpg` / `bult-nachher.jpg`: Torfmoos, 1 000 a, Das Ganze. Der Kern-Bult misst 1,42 m, der Welt-Bult 0,375 m.
  - `haarmuetze-vorher.jpg` / `haarmuetze-nachher.jpg`: Haarmützenmoos, Vorgabe, Das Ganze.

## Überschrieben (4, mit Quelle und Lehre in `WELT.UEBERSCHRIEBEN`)

1. **derive.**
   - **Bult mit Ende.** Belyea & Clymo 2001 (Proc. R. Soc. B 268:1315): Die Torfbildung hängt höckerförmig an der Dicke des Akrotelms; ein Bult strebt gegen den Abstand z* zum Wasserspiegel, an dem Zuwachs = Verlust.
     - Geschlossene Form: H_Torf(A) = z*·(1 − e^(−k·v_Kato·A/z*)), mit v_Kato aus dem Kern.
     - z* = 0,5 − 0,28·klemm((P/PET − 1)/1,5) ∈ [0,22; 0,5] m. Der Wasserspiegel ist ein Fund aus P/PET; Bulte 20–50 cm nach Rydin & Jeglum 2013.
     - Unter der Moosbank (T < 0 und P < 800, Permafrost-Hang) steht kein Spiegel; dort gilt Clymo des Kerns weiter.
     - Kein Deckel, kein clamp. Die Lehre läuft wieder; `if (false)` ist weg.
   - **Rhizome.** v_seit ≥ 1,5·v_Säule für die Polytrichaceae (Blätter 4–12 mm). Corradini & Clément 1999 (Plant Ecol. 143:67): der Durchmesser einer P. commune-Kolonie wächst in einem Jahr auf das 4,0-Fache.
     - Der Kern gab v_seit = v_Säule/2, also einen Rand von 63°: das war der Turm.
     - Jetzt liegt der Rand bei ≤ 34°.
2. **feld.**
   - Die Form ist das Integral des Wuchses über das örtliche Alter, als Paraboloid.
   - Der lebende Rand folgt v_Säule/v_Seite; der Torf rutscht mit 35,5°; die Gründer werden per Maximum vereint.
   - Auf dem Torf liegt die lebende Haut ganz auf; ihr Fuß ist der lebende Rand. Das Minimum ersetzt die Summe, die 54° an der Flanke gab.
   - o[0..3] tragen das Gelände.
3. **build.**
   - Ohne Auge gilt das Budget am Schirm (`budgetBei`); Seten und Kapseln stehen jetzt im Budget.
   - Das Torfmoos-Köpfchen im Hüllen-Takt besteht aus 9 einzeln abstehenden Ästen (Sphagnum: Faszikel unter dem Scheitel, 25–75° gespreizt) statt einer Hülle von 0,55·astMax Radius.
   - Diese Hülle war die „gebogene Platte“: eine sechseckige Prisma-Kappe von ≈ 5 mm, sichtbar in `koepfchen-vorher.jpg`.
4. **lehren.** Seta-Eigenfrequenz, Seta-Bö und Tiefe mit 1 % Licht gelten an ihrem Gültigkeitsband (Niklas 1992; Glime Kap. 4 und 9).

## Zwilling 7: moosKlima (gelaende-core) gegen Φ des Kerns — wer recht hat

An 248 von 360 Fels-Orten sind sich beide uneins. Median dieser Orte: T −16,9 °C, P 118 mm. Dort gilt fT = 0 an 240 von 248 Orten, nass = 0.

`moosKlima` (gelaende-core Z. 9512) rechnet de Martonne I = P/(T + 10) und setzt den Nenner bei T ≤ −9 °C auf 1. Dadurch wird I = P: eine Polarwüste mit 118 mm zählt als feucht (I > 55) und die Welt deckt sie voll mit Moos. De Martonne (1926) ist für T + 10 ≤ 0 nicht definiert.

Der Kern hat hier recht: Unter −15 °C Jahresmittel ist das Polster gefroren, und unter −6 °C gibt es kein Wachstum. Moos steht dort nur in Schmelzwasser-Nischen, etwa in den Trockentälern Antarktikas mit weit unter 1 % Deckung. Der Schnitt in der Welt: `moosKlima` braucht einen Kälte-Faktor, etwa glatt(−15, −6, T) wie fT des Kerns, oder es liest Φ. Den Schnitt macht platz6.

Die übrigen 8 Orte haben fT > 0, und nass/Φ des Kerns ist dort knapp. Dafür gibt es keine Quelle gegen den Kern.

## Dritter Gang (Koordinator: nackter Teig · spitze Zelte · Wuchszeit)

- **stoffFern(p, d)** in WELT.KERN: Mittel der Decke über die Tiefe (Blattfarbe des Alters z/v_Säule × Trefferwahrscheinlichkeit ½·LAI·e^(−½·LAI·z) × kronenLicht, Durchblick e^(−½·LAI·H) auf den Grund, Nässe W aus wetter), Streuung je Kanal, Rauigkeit mix(0,92; 0,6; W). zeichneWelt (getragen) mischt sie in den Körper jenseits der Triebe. Gerendert, Fläche mit Trieben gegen dieselbe Fläche als Körper, gleiche Sonne, Abweichung des Körpers je Kanal R/G/B: Haarmützenmoos Kern +160/+157/+239 % → Welt +83/+79/+123 % · Hornzahnmoos −8/−15/+35 → −19/−27/+25 · Kissenmoos +65/+86/+38 → +21/+34/+9 · Wüstenmoos +4/+8/−3 → +2/+3/−1 · Mars-Gewächshaus +41/+107/+54 → +27/+65/+26. Torf-, Etagenmoos, Moosbank: die Probe-Fläche trug keine Triebe (gleich bis 0,1), ungemessen. **OFFEN, Soll ≤ 5 % verfehlt**: der Farbton stimmt jetzt (grün statt hellgelbgrün), die Helligkeit nicht — die gerenderte Decke ist um den Faktor 0,55 (Haarmütze) dunkler als ihr Albedo-Mittel; Grund: kronenLicht wirkt im Kern-Stoff nur als aoNode (Umgebungslicht), das direkte Sonnenlicht trifft stehende Blätter unter flachem Winkel und wirft Schatten in die Lücken — beides fehlt dem Modell (G-Funktion der Blattstellung, Sonnenfleck-Anteil e^(−½·LAI·z/cos θ_s)). Die Grenze ist im Bild haarmuetze-nachher2.jpg noch zu sehen.
- **Form**: Vereinigung = weiches Maximum der zwei höchsten Säulen, Stütze wächst glatt bis κ; Torf-Ablage rutscht zum Rand; Torf-Kegel als hartes Maximum (die lebende Haut glättet). Knick max / Punkte > 15° vorher → nachher: Hornzahnmoos 66,5° 10,0 % → 67,1° 6,2 % · Haarmützenmoos 43,8° 7,7 % → 26,1° 1,1 % · Torfmoos 40,0° 7,3 % → 19,4° 0,06 % · Torfmoos 1000 a 47,6° 8,4 % → 41,2° 5,1 % · Moosbank 37,6° 0,34 % → 36,8° 0,32 % · Mars-Gewächshaus 76,5° 4,4 % → 77,3° 6,4 % · Kissen/Etagen/Wüsten ≤ 17,4°. Krümmung am Scheitel Haarmütze 89,8 → 13,0 1/m. **OFFEN, Soll kein Knick > 15° verfehlt** an Hornzahn, Mars, Torf 1000 a und Moosbank: viele kleine Gründer und der Wechsel der zwei höchsten (die Spitzen des Bults sind im Bild bult-nachher2.jpg noch Kegel).
- **Wuchszeit-Temperatur**: T_w = T_m + A·sin φ₀/φ₀ (cos φ₀ = −T_m/A; nie frostfrei → T_Sommer). Tundra-Fels mit Moos der Welt, Sommer > 0 °C, Jahresmittel < 0: Kern ohne Wuchs 112 → 0 von 136. Die übrigen 93 Zwilling-Orte im nerv (der nerv trägt die alte moosKlima-Kopie ohne den Kälte-Faktor von platz6) sind Polarwüste: Sommer −7 °C, P 116 mm — dort hat der Kern recht (Φ = 0), die Welt fällt mit dem Kälte-Faktor.
- Die Köpfchen bleiben offene Zeile (Lupe, Koordinator).

## Vierter Gang (Koordinator: Licht der Decke · Kante · Form des Bults · 18 falsche Lehren)

- **Form**: hoeheAus ist der Ausgleich des Rasens (Hayward & Clymo 1983, J. Ecol. 71:845–863: Wuchs folgt Licht und Tiefe des Wasserspiegels) als Diffusion mit geschlossener Lösung — Glocke H_i·½·erfc((r² − R²)/(2√2·R'·σ)) je Gründer, σ² = σ_Rand² + λ²(1 + A/t_leb), σ_Diff ≤ 0,4·R_Front (jenseits der Front wächst kein Moos), σ_Rand so weit, dass die gemessene größte Neigung der Glocke tan β·0,65 trifft; Höhen gemittelt mit g·H, Deckung 1 − Π(1 − g). Kein Wechsel der zwei höchsten mehr. Punkte > 15° vorher (dritter Gang) → nachher: Hornzahn 6,2 → 0,00 % · Haarmütze 1,1 → 0 · Torfmoos 0,06 → 0 · Torf 1000 a 5,1 → 0 · Moosbank 0,32 → 0 · Mars 6,4 → 0 · Kissen 0,12 → 0 · Etagen/Wüsten 0 → 0; Knick max über alle neun 13,3°. Fußabdruck nachher: Haarmütze 0,54 → 0,82 m, Torf 1000 a 0,82 → 1,89 m, Moosbank 2,88 → 5,79 m (die Böschung von 35,5° braucht die Breite).
- **Lehren der Bindung**: 18 → 0 falsch über 500 Orte (Kante am Alter ×17 und Böschung ×1 fielen mit der Form; die letzten drei Böschungs-Fälle an Hornzahn/Fels: die Glocke in r² war bis 1,9× steiler als H/(√(2π)·σ), jetzt wird ihre Neigung gemessen).
- **Licht der Decke**: stoffFern(p, d, licht) mit dem Gesetz: besonnter Anteil (1 − e^(−K_s·L))/(K_s·L), K = G/cos θ, Lücke in Blickrichtung K_v·e^(−K_v·ℓ), Hotspot nach Kuusk e^(√(K_s·K_v)·ℓ·e^(−α/q)), direkte Einstrahlung je besonntes Blatt K_s, Himmelslicht kronenLicht. Gelesen: die nahen Triebe tragen ihren Schatten NICHT mit demselben L — er kommt aus der Schattenkarte der Sonne (2048², gröber als ein Blatt); ohne castShadow stehen die Triebe beim Körper (Haarmütze 16,2/25,2/5,2 gegen Körper 17,3/26,6/8,0), mit ihr bei 6,5/10,7/2,2; Himmelslicht trägt fast nichts (nur Sonne 6,0/10,0/2,0). Der besonnte Anteil der gesehenen Blätter im Gesetz (K_v/(K_v + K_s) ≈ 0,45) trifft den der Schattenkarte (≈ 0,38), die absolute Helligkeit der gerenderten Blätter liegt aber ≈ 2,4× unter der Albedo, die das Gesetz aus blattFarbe rechnet. Probe (Fläche mit Trieben, Körper derselben Fläche mit Auge fern, gleiche Sonne), Abweichung R/G/B Kern → Welt: Haarmütze +143/+241/+336 → +42/+101/+146 % · Kissen +96/+143/+203 → +64/+118/+18 · Torfmoos +44/+55/+130 → +23/+34/+21 · Moosbank +91/+197/+485 → +76/+68/+52. **OFFEN, Soll ≤ 10 % verfehlt.**
- **Kante**: die Triebe dünnen ab 60 % des Budgets über den Abstand aus (Bleibe-Anteil glatt(2,5·d₀, d₀, Abstand)), der Körper nimmt genau den fehlenden Anteil mit stoffFern. Deckung über die Kante (Helligkeit in Bändern, Haarmütze Das Ganze): 21 → 20 → 17,5 → 11,3 → 10 → 9. **OFFEN, Soll ± 5 % verfehlt** — der Sprung ist der Helligkeits-Unterschied des Körpers, nicht mehr eine Linie.
- Bilder: haarmuetze-nachher3.jpg, bult-nachher3.jpg, drei-meter-vorher.jpg / drei-meter-nachher.jpg.

## DIE LISTE (offen, mit Größe und Einheit)

1. Rufer der Art `flaeche`: in ENTWURF_RUFT steht 0 Rufer. Der Bau läuft bei platz6 (A161).
2. Grund/Substrat: kein Buch der Welt rechnet ihn. Im Block ist er Fund 1 von 4 Größen, aus der Saat. Gehört nach gelaende-core.
3. Relative Luftfeuchte: kein Buch der Welt rechnet sie. Fund rhPct, aus P/PET und Nebel.
4. Alter der Fläche: kein Buch der Welt. Fund alterA mit Bändern je Grund von 1 bis 5 000 a; für Torf jetzt 20–2 000 a.
5. Wasserspiegel des Moors: kein Buch der Welt. Fund aus P/PET (z* 0,22–0,5 m).
6. Bodendruck fehlt in `plan.koerper`: 1 Größe.
7. Auge im Raum des Werks: die Welt reicht keins. Nähe zählt in welt-pruef 1 von 10 Achsen offen.
8. Zwilling moosKlima ↔ Φ: 248 von 360 Fels-Orten (69 %). Die Welt hat unrecht (siehe oben); Schnitt bei platz6.
9. Zwilling MOOS_KUPPE/MOOS_TRIEB/MOOS_ENTWURF in gelaende-core: 3 Blöcke.
10. petMm ist nicht exportiert: 1 Doppel (PET) im Block.
11. Kern-Lehre „Tiefe mit 1 % Licht“: 53 von 33 488 falsch. Hornzahnmoos liegt bei 20,0–21,5 mm gegen < 20 mm.
12. Kern-Lehre „Trocknungszeit“: 31 von 33 488 falsch. Haarmützenmoos liegt bei 0,3–0,4 h gegen ≥ 0,5 h, locker und warm.
13. Budget im Bild „Das Ganze“: das Haarmützenmoos ist durch die Rhizome jetzt breiter. In `haarmuetze-nachher.jpg` fallen etwa 40 % der Fläche auf den nackten Polster-Körper, weil Blätter und Hüllen bei 1,07–1,75 M Dreiecken enden. Dem Körper fehlt das Sprossbild in der Ferne: 1 Schicht (polster).
14. Köpfchen in der Blatt-Nähe: die Äste tragen Blätter erst, wenn das Blatt-Budget reicht. In der Lupe reicht es bis etwa 1 cm.
15. Epoche (SO2, Industrie) als Vorkommen: 0 Bindung.
16. welt-pruef liest `VORKOMMEN.art` direkt, samen-core liest ein Array: 1 Riss im Apparat, im Block überbrückt.
17. `einstellung` (Kern Z. 1085) ist nicht getragen und liest die alte Form: 1 Funktion.

**HEBEN (Spiegel 16.12., das Buch bleibt unberührt; je Zeile: Größe · Einheit · Quelle · altes Gesetz, das fällt)**

18. (S5) Hub der Moosdecke · m (H_Werk = Höhe des Polsters je Typ, Alter, Klima; 3 mm … 3,4 m) · Clymo 1984, Belyea & Clymo 2001 → Welt-Block `deriveWelt`/`feld o[0]` · fällt: `gelaende-core.js:9758` `MOOS_KUPPE` (Hub fest 6,5 cm) und `:9794` `MOOS_KUPPE_KLEIN`.
19. (S9) Zuwachs des Triebs v · mm/a (aus T, Feuchte, Licht, Druck, Jahresgang) · Clymo 1984, Longton 1988 → Kern `derive` Z. 105–195 · fällt: `gelaende-core.js:9927` `MOOS_TRIEB.laenge` (3,6 cm fest).
20. (S10) Höhe des Polsters, Torf, Akrotelm, Bult · m · Clymo 1984, Belyea & Clymo 2001 → `derive` + `feld` (Welt-Block: Diffusion, Bult am Wasserspiegel) · fällt: `gelaende-core.js:10763` `moosPolsterHuelle` (t = H√(1−r²/R²)) und `:11073` `moosPolster`.
21. (S11) Licht in der Krone I(z)/I₀ · 1 (G-Funktion der Blattstellung, Sonnenhöhe, Hotspot) · Ross 1981, Kuusk 1985 → `kronenLicht` (Kern) + `deckeSchichten` (Welt-Block) · fällt: `gelaende-core.js:10752` `moosLicht` (occK 1,35/cm fest, ohne Sonne).
22. (S12) Durchlicht des einschichtigen Blatts τ · 1 (bi-Lambert Γ, τ = ρ) · Shultis & Myneni 1988 (Monte-Carlo 3 Stellen) → Welt-Block `deckeSchichten` · fällt: `gelaende-core.js:10824` `moosDurchlass` (Keule tau 1,1 · vor 2,6 · n 7, ohne Quelle).
23. (S13) Farbe nach Alter (jung · reif · alt · tot, je Typ mit Gold, Pigment, Nässe) · linear RGB · Kern Farbgesetz + `blattFarbeJS` → `stoffFern` · fällt: `gelaende-core.js:9860` `moosAlterO`, `:9898` `moosTonO`, `MOOS_TRIEB.farbe` (eine Palette).
24. (S14) Gestalt des Triebs (Stämmchen, Blätter, Hülle, Köpfchen; sieben Typen) · m, Anzahl · Kern `build` (blattVorlage, verzweigung) · fällt: `gelaende-core.js:10944` `moosTriebGeometrie` (31–37 Blätter, eine Gestalt).
25. (S15) Sporophyt (Seta 6–80 mm je Typ, Kapsel, Jahrgang an der Uhr) · mm, a · Kern `sporophyt` Z. 305 · fällt: `gelaende-core.js:10871` `moosSporophytGeometrie` (Seta 3–9 cm fest).

**SIEBTER GANG (16.12., Auge der Welt ohne three: `belag-auge.cjs`, `_belagNaehe`/`_belagBudget` aus studio-bruecke.js:6479/6486, px 1080, fov 60)**

26. Triebe im Belag bei 1 m / 3 m (Vorgabe Kissenmoos, H 3 cm): 0 / 0 Triebe, 52 / 0 Blätter, 10,6 k / 8,4 k Dreiecke. Auch mit dem freien `budgetBei` 0 Triebe (2 716 Blätter): der Trieb ist bei 1 m ≈ 1 px breit, den Eindruck trägt das Korn im Stoff (`kornFern`), nicht das Gitter — das ist Kosten am Schirm, kein Mangel.
27. Haarmützenmoos (Waldboden, H 36 cm) bei 1 m / 3 m: 1 170 / 676 Triebe, 98 k / 55 k Dreiecke. Frei (`budgetBei`): 10 508 / 9 517 Triebe, 759 k / 634 k Dreiecke. Es liegt am BUDGET DER WELT: `studio-bruecke.js:6486` `_belagBudget` deckelt bei min(0,5; Schirmanteil)·170 k = 85 k Dreiecke je Werk; für Triebe bis an den Rand der Kolonie bei 1 m braucht es ≈ 760 k (Faktor 9), sonst steht der Kreis der Triebe nur bis kMax 0,5 m ums Auge des Baus.
28. Fehler der Welt (Datei:Zeile, dort nichts geändert): `studio-bruecke.js:6576` `_entwurfBelagBestelle` baut mit dem Auge über der Mitte (D_k), der Stoff zeigt am Auge des Bilds. Die Seite liest jetzt das Auge des Baus als Uniform (`augeBX/Y/Z`) und den Ort im Werk aus uv (`gitterRg`) — der dunkle Fleck in der Mitte ist im eigenen Bild weg; für viele Zellen eines Gusses mit verschiedenem Auge bleibt es ein Fund der Welt.

Hilfs-Skripte: `lade.cjs`, `lege.cjs`, `welt-block.js`, `lehren-ersetze.cjs`, `nerv.cjs [N]`, `profil-probe.cjs`.


## Fünfter Gang — das Moos aus 3 m (Helligkeit und Korn in `stoffFern`)

**Geschnitten (nur im Welt-Block; Kern sha 2138203a7eb5564c byte-gleich)**
- **Γ statt ALB.** `deckeSchichten` setzt das besonnte Blatt als zweiseitiges, bi-Lambert'sches Blatt mit Kugel-Neigung an (Ross 1981, Shultis & Myneni 1988). Formeln: γ_r = (sin α + (π−α) cos α)/(3π), γ_t = (sin α − α cos α)/(3π), mit τ = ρ (eine Zelllage, PROSPECT N ≈ 1). Die Formel stimmt mit einer Monte-Carlo-Probe über 2·10⁶ Normalen auf 3 Stellen überein. Damit entfällt der Hand-Faktor `ALB`.
- **Die zweite Seite im Stoff.**
  - Blatt und Hülle bekommen `durchlass`: das Licht, das von der Sonne durch das Blatt geht (τ·max(−n·l, 0)·E/π, im Schatten).
  - Das Blatt bekommt zusätzlich den Himmel durch die Rückseite (`himmelZwei`).
  - Die Hülle ist ein Volumen. Ihr Himmel ist schon `kronenLicht(tiefe)`, also bekommt sie keine zweite Blattseite. Gemessen: mit der zweiten Seite +39 % Himmel gegenüber dem Körper, ohne sie −19 %.
- **Das Korn.**
  - `kornFern(p, d, licht)` nimmt dieselbe Saat wie `build`: Raster s = 1 cm/√Dichte, Plätze h01(·, 3·saat + 1/2), Spitzen h01(·, saat + 101).
  - Daraus entstehen eine Rangverteilung F(v) und vier gleich gewichtete Tiefen-Viertel aus `deckeSchichten`. Ihr Mittel ist `stoffFern.farbe`.
  - Schräg gesehen ist die Krone längs des Blicks um 1 + tan θ_v gestreckt (höchstens 2,5). Es gibt drei Tabellen F(v).
  - Im Stoff (`korn-tsl.txt`) führt derselbe u32-Hash zum Trieb. Farbe und Normale gehen auf die Kuppel des führenden Triebs.
  - Das Korn verschwindet über smoothstep(0,5; 1,5; s/Pixel), gemessen an der kleinen Pixel-Achse. Das alte n1-Rauschen ist gestrichen.
- **Die Sporophyten unter einem Pixel.**
  - Seta und Kapsel decken nur ihren Anteil am Pixel (`pixelDeckung`: Breite/Pixel × Länge/Pixel als feste Maske je Bildpunkt).
  - Vorher zeichnete der Rasterer eine Seta, die 0,1 Pixel dünn ist, als volles schwarzes Pixel. Das war der dunkle Fleck in der Mitte.

**Gemessen** (Haarmütze, 3 m, Blick 1,12 rad, 1280×720, Nähe 0,7, ≈ 1,2 M Dreiecke; linear; Feld mit Trieben gegen dasselbe Feld als Körper)

| Messung | vorher | nachher | Soll |
|---|---|---|---|
| Abweichung R / G / B | +68 / +117 / +76 % (Körper heller) | −10 / −7 / +27 % | ≤ 10 % |
| Korn | Körper ≈ 0, glatter Filz | Triebe 0,259, Körper 0,185 → −28 % | ± 20 % |
| Helligkeit quer über die Kante | — | 0 / +2 / +10 / +9 % (vier Bänder, von außen nach innen) | ± 5 % |

- Kissenmoos: −1 / −1 / 0 %, Korn −3 %. Die Triebe sind dort 0,35 Pixel groß.
- Torfmoos und Moosbank: 0 %, weil in diesem Feld keine Triebe stehen. Für diese beiden gilt die Probe dort nicht; es zählt das Bild.
- Das Gesetz je Typ (G): Haarmütze 0,131 · Kissen 0,086 · Torf 0,062 · Moosbank 0,052.
- `kornFern` braucht 9–23 ms.
- welt-pruef: GRÜN. Matrix trägt 7, gilt nicht 2, offen 1. Lehren Bindung 7/7, Kern 23/23. FEST 0 ungleich.
- nerv 500: Bindung 10 208 Lehren, 0 falsch. Die Kern-Lehren unter WELT.KERN haben 84 falsch, wie im ersten Gang.

**Bilder** (`_ergaenzer/`)
- Haarmütze 3 m: g5-drei-meter-vorher.jpg / g5-3m-haarmuetze-nachher.jpg
- Kissenmoos, Torfmoos und Moosbank 3 m: g5-3m-{kissen,torf,moosbank}-{vorher,nachher}.jpg
- Haarmütze nah (Vorgabe, Das Ganze): g5-haarmuetze-{vorher,nachher}.jpg
- Bult (Torfmoos 1 000 a, Das Ganze): g5-bult-{vorher,nachher}.jpg
- Lupen 4×: g5-lupe4.jpg (mit Seten, schwarze Pixel), g5-lupe6.jpg (ohne Seten)

**Urteil am Bild:** Aus 3 m ist der dunkle Torf-Fleck weg. Das Feld der Triebe hat die Helligkeit des Rasens, und der Körper trägt jetzt ein Korn. Ein nahtloser Rasen ist es noch nicht: Die Triebe lesen sich als feineres, etwas helleres Band, und die obere Kante ist bei +10 % noch sichtbar.

**Ehrlich offen**
1. **Blau +27 % an der Haarmütze.** Das Gesetz gibt B 0,017, das Arbeitsband aus der Literatur 0,02–0,04 (Bubier et al. 1997; Vogelmann & Moss 1993, aus Abbildungen gelesen und nicht als Zahl geprüft). Der Körper ist also im Blau eher zu dunkel als die Triebe zu hell. Die Blattfarbe selbst habe ich nicht berührt.
2. **Korn −28 %.** Die Triebe sind bei 1,55 Pixel noch aliasiert (Hüllen ohne MSAA). Das Korn des Körpers ist gefiltert und deshalb ruhiger.
3. **Kante +10 %.** Die Hüllen der vordersten Reihe stehen über dem Körper und fangen Sonne an der Flanke. Der Körper hat keine Flanke.
4. **Die Hülle ist undurchsichtig.** Ihre Sonne kommt zu 97 % über `durchlass` (0,067 von 0,069), weil sich die Hüllen gegenseitig fast ganz beschatten. Eine poröse Krone mit eigenem L_krone fehlt.
5. **Probe-Feld.** Bei Torfmoos und Moosbank liegt das feste Probe-Feld nicht auf Trieben. Für diese Typen fehlt die Zahl Triebe gegen Körper.
6. **Bult-Bild.** Bei 1 000 a fällt es in die Dämmerung (Uhr-Zeit aus `t`). Vorher und nachher sind gleich, das Korn ist dort nicht zu beurteilen.

Hilfs-Skripte dazu: `g5-sonde.js` (P5: `probe`, `lies2`, `korn`, `pose`, `bild`) und `korn-tsl.txt` (wird von `lege.cjs` eingelegt).


## Sechster Gang: der Übergang Trieb → Decke

**Geschnitten** (nur Welt-Block; Kern sha 2138203a7eb5564c byte-gleich)
- **Wahl der Triebe nach dem Korn-Pixel.** Jeder Trieb trägt seine Saat u = h01(13·i + 5, 7·k + 3, saat + 77). Er bleibt, solange glatt(0,5; 1,5; s/Pixel) > u gilt, also Abstand·(½ + glatt⁻¹(u)) ≤ s·pxProRad. Das ist dieselbe Schwelle, bei der das Korn des Körpers verschwindet. Damit fällt die Ausdünnung des vierten Gangs (glatt(2,5·d₀, d₀) ab 60 % Budget) mit ihrer Hand-Konstante 2,5.
- **Kandidaten nach Schlüssel geordnet.** Die Kandidaten stehen nach dem Schlüssel Abstand·(½ + glatt⁻¹(u)), nicht mehr nach dem Abstand. Das Budget endet so bei einem Schlüssel kMax statt bei einem Abstand.
- **Kacheln.** Die Kacheln tragen 3² mehr Kandidaten, weil die Streuung im Abstand den Faktor 3 umfasst. Jenseits ihrer Reichweite dKand endet der Schlüssel bei ½·dKand, dort ist der Anteil 0.
- **Körper aus demselben Schlüssel.**
  - Bauseitig: Der Anteil der Triebe (gattr.y, Senkung) ist glatt(0,5; 1,5; kMax/Abstand), und zwar nur, wo die Kolonie Triebe trägt. Die Prüfung `traegtTriebe` folgt derselben Regel wie die Wahl eines Sprossorts.
  - Im Stoff (`korn-tsl`): Je Punkt wird geprüft, ob der führende Trieb steht (dieselbe Saat, Uniform kornKMax). Wo er fehlt, ist der Körper die Decke mit Korn.

**Gemessen** (3 m, gleiche Pose)
- Seit dem fünften Gang (`g5-3m-haarmuetze-nachher.jpg`):
  - Die Budget-Kante ist weg. Die Triebe füllen die ganze Kolonie (Dreiecke 1,213 M → 1,217 M).
  - Bau 302–346 ms → 302–335 ms.
- Der Fund: Vor der Kolonie-Front stand der Körper bisher als versenkter Grund ohne Triebe, mit y = 0 bei r = 0,4–0,8 m. Das war die olivbraune Fläche neben dem Band. Diese Fläche ist jetzt Decke.
- Kante, acht Bänder von hinten nach vorn: −18 / −15 / −10 / −9 / −12 / +8 / −4 / −7 % (Soll ± 5 %).
- Feld: −5 / −3 / +34 %. Korn −42 %.
- welt-pruef: GRÜN.

**Ehrlich offen**
1. **Die Kante ist die Front der Kolonie, keine Pixel-Grenze.**
   - Die Triebe enden, wo die Kolonie endet (aS ≤ 0,002). Die geglättete Form (`formRand`) reicht aber darüber hinaus, und dort trägt der Körper die Decke.
   - Bei 3 m sind die Triebe 1,55 Pixel groß, die Pixel-Schwelle greift erst darunter.
   - Die Streuung der Kante verlangt Kolonie und Form aus einer Quelle. Das ist Form bzw. Bindung und liegt außerhalb dieses Gangs.
2. **Helligkeit.** Die Triebe sind hinten 10–18 % dunkler als die Decke. `stoffFern` rechnet mit EINEM Blickwinkel für das ganze Polster.
3. **Nah-Bild.** Um die Kolonie liegt jetzt ein grüner Ring der Decke (die Form außerhalb der Kolonie), wo vorher versenkter Grund lag: `g6-haarmuetze-nachher.jpg` gegen `g5-haarmuetze-nachher.jpg`.

**ACHTER GANG (16.12. 16:40, Baum AnazhRealm-licht, Studio mit dem Belag der Welt A189; `paar-weg.cjs`)**

29. Das Paar, Pose: links `bild.jpg` = `ANSICHTEN.Einstellung` (Hornzahnmoos, Auge [0,089; 0,034; −0,022], Ziel [0,067; 0,024; −0,226], 0,21 m, fov 15°, Blende 5,6); rechts das Studio bei Nähe 0 = 1 m, 30° über dem Boden, fov 36° (`worlds/huelle/skelett.js:657` d = 30^u, u ≥ 0 → nie unter 1 m; fov `:289`). Zwischen beiden liegt der Faktor 20 im Bildmaßstab (20 px/mm gegen 1,0 px/mm).
30. Weg der Merkmale bei 1 m, fov 36, Budget der Welt 85 k (Hornzahnmoos): Trieb Ø 0,35 px, Blatt 3,1 × 0,5 px, Seta 45 × 0,27 px, Kapsel 3,5 × 1,3 px. Im Bild: Trieb Ø 4,1 px, Blatt 36 × 6 px, Seta 522 × 3,2 px, Kapsel 41 × 16 px.
    - Triebe/Blättchen: `build` baute sie NICHT (0 Hüllen, 1 952 ferne Blätter, 21 k von 85 k Dreiecken). Täter an der Seite: die Liste der Kandidaten (kandMax) endete bei dKand ≈ 1 m, der Schlüssel bei ½·dKand ließ nur Triebe mit u < 0,5 stehen. Geheilt: passen alle Orte der Kolonie in das Doppelte der Liste, sind alle Kandidat → 1 144 Triebe, 10 651 Blätter, 75,7 k Dreiecke, kMax 0,56 m.
    - Heller Rand des Blatts (Durchlicht, Glashaar): bei 0,5 px Blattbreite kleiner als ein Bildpunkt; trägt nur das Korn/stoffFern.
    - Stiele: 3 072 Seta-Dreiecke, aber 0,27 px breit (Deckung `pixelDeckung` 27 %) — als Haarlinie da, nicht als roter Stiel.
    - Kapseln: 32 gebaut (21 nah, 11 fern), 3,5 px groß — sie hängen nur an gebauten Trieben (kMax 0,56 m); die übrigen fertilen Triebe der Kolonie (frucht 0,32) trägt nur die Farbe der Decke. Offen.
31. Die Zählung des Budgets: der Körper (8,5–30 k Dreiecke) und die Stämmchen liefen ungezählt neben Blatt/Hülle/Sporophyt/Tropfen. Geheilt an der Zählung: das Raster des Körpers steht vor den Trieben, seine Dreiecke gehen vom Blatt-Budget ab, Stämmchen zählen in die Hüllen. Haarmützenmoos 1 m 98,1 k → 81,4 k, Torf 1 m 114,2 k → 78,3 k, 2 m 83,3 k (Ziel 85 k).
32. Regen: `bindung` liest `niederschlagMm` (Standort trägt): 200/800/2000 mm → Typ Wüstenmoos/Kissenmoos/Kissenmoos, Nässe 0,06/0,23/0,44. Bodenfeuchte: `_entwurfFlaecheW` (stamm/studio-bruecke.js:6448–6471) reicht keine; das Moos ist ektohydrisch und nimmt Wasser von oben (Proctor 2000), die Bodenfeuchte gilt nicht. Was gilt, ist der Wasserspiegel des Moors (Fund z*, LISTE 5); den reicht die Welt nicht (`_feuchteAt` stamm/gelaende-boden.js:3065 ist keine Spiegeltiefe).

## 33–36 · DAS PAAR (18:20, Einstellung aus WELT.EINSTELLUNG, Abstand 0,205 m, fov 15°)
33. FORM — die Glocke der Gründer reichte ≈ 2,8 σ über die Front r_i hinaus: Kolonie 0,279 m² statt 0,085 m² (Kern), Rasen 2–22 mm in jeder Lücke.
    Jetzt fällt die Säule auf der letzten Flanken-Breite H/tan β_i vor r_i glatt auf null: 0,078 m², Welt ohne Kern 0,000 m²; am Polster 41–44 mm wie der Kern.
34. KAPSEL-STUFE nach der Kapsel im Bild (41 px), nicht nach der Seta (522 px): 7 → 30–60 Kapseln im selben Budget.
35. BAUZEIT FERN: ein Kandidat jenseits der Kante fällt vor hoeheAus (3,2 s von 5,6 s). Warm: Haarmütze 10/30 m 90/74 ms, Torf 181/83 ms (vorher 1,9/1,8 s und 2,7/2,65 s).
    Kissenmoos 1 m: Triebe 0 → 1 144 (Kandidaten bis 2 Mio, sie kosten nur den Schlüssel).
36. BUDGET am Paar: 85 k tragen 1 370 beblätterte Triebe, 60 Kapseln, Seten 5,8 k. Das Bild braucht ≈ 680 k (12 700 Triebe mit Blatt, 476 Kapseln, Seten 46 k → 556 k gebaut).
    Diese Zahl gehört in die Nah-Stufe der Belag-Formel (stamm: min(0,5, πR²(px/D)²/schirmPx)·170e3 → bei Abstand < 0,5 m Ziel × 8).

## 37–42 · EIN KERN JE SEITE (18:35–18:47)
37. Gefallen: KERN_WELT mit zeichneWelt, deriveWelt, feldWelt, buildWelt, buildGetragen, feldGetragen, lehrenGetragen, stoffFern, kornFern, budgetBei, UEBERSCHRIEBEN
    (Welt-Block 1 333 → 474 Zeilen weniger der Zwilling; WELT gibt GROESSEN, ACHSEN, bindung, VORKOMMEN, ZEICHNET, lehren, SPIEGEL, EINSTELLUNG, satz, tAus, formMass).
38. Im Kern geheilt, mit Quelle:
    - derive: der Bult endet am Wasserspiegel (Belyea & Clymo 2001; Rydin & Jeglum 2013) und die Rhizome der Polytrichaceae (Corradini & Clément 1999).
    - zustandGruender: H_Torf = z*(1 − e^(−A/τ)).
    - lehren: Seta-Eigenfrequenz ∝ L⁻², Seta-Bö ∝ L³ und Windstille, Tiefe mit 1 % Licht für Decken und lockere Rasen — je mit ihrem Gültigkeits-Band.
39. KOSTEN im einen build (das Paar, gleiche Kamera):
    | Schritt | Dreiecke |
    |---|---|
    | vorher | 5 279 694 |
    | Kapsel-Stufe nach Kapsel-px | 4 168 572 |
    | der Blick zuerst (Schlüssel jenseits des Kegels ×16) | 4 327 068 |
    | Budget am Schirm statt Nähe (0,3 / 0,05 je Bildpunkt) + Tropfen-Kugel nach Radius im Bild | 1 313 902 |
    Im Studio 1 316 180, Bau 317 ms.
40. Was die 5,3 M trug: das freie Auge (skelett.js:932 frei: true) baute das Budget 4e5 + 2,6e6·Nähe = 1,92 M Blatt-Dreiecke zur Hälfte hinter den Rand des Blicks
    (nahe Triebe seitlich und hinten, Blätter in Stufe 0); dazu 4 891 Kapseln zu je 336 Dreiecken bei 41 px.
41. Bauzeit warm (Kern, ohne Budget der Welt):
    | Fall | 1 m | 10 m | 30 m |
    |---|---|---|---|
    | Kissenmoos | 440 ms | 22 ms | 23 ms |
    | Haarmütze | 193 ms | 448 ms | 422 ms |
    | Torf-Satz | 232 ms | 768 ms | 742 ms |
42. Offen: die Lehre „Rasenhöhe Ceratodon nach 10 a“ (Kern, 10–30 mm) ist auch im unberührten Kern falsch: 49,2 mm (Hleb 21,6 + Akrotelm 34,3 mm).
    Das eigene bild.jpg des Entwerfers zeigt bei 6,2 a 44 mm; die Heilung senkte das Polster des Paars — sie wartet auf das Wort des Koordinators.
43. 18.12. (Sitz Platte + Uhr): die Lehre 42 hält `welt-pruef` weiter ROT (Kern 22 von 23 an der Vorgabe) — nicht in diesem Sitz geheilt
    (Auftrag: nur Platte und Uhr). Gesetz oder Lehre: das Akrotelm (akroHoehe, Lang et al. 2009) legt unter einen Ceratodon-Rasen auf
    Rohboden 34 mm braune Säule; ein Pionier auf Mineralboden trägt kaum Streu (Glime Kap. 4) — Zahl und Quelle fehlen noch, Wort des Koordinators.
44. 18.12.: Mit dem Schnitt „ohne Platte bei nurWerk“ trägt das Polster in der Welt nur Dreiecke mit einer Ecke h > 0; das Studio der
    Seite (nurWerk falsch) behält das volle Gitter. Ist die Kolonie leer (h ≤ 0 überall, junge Kolonie, Mars), ist der Index des Polsters leer
    (0 Dreiecke) — zeichne legt dann ein leeres Netz; bisher lag dort die ganze Platte.
45. 18.12. (Sitz 2): Der Rasen Ceratodon sättigt jetzt bei 26 mm (5–25 a, Standzeit des Toten 25 a · nass²); nach 25 a hebt ihn der Bult (Belyea & Clymo 2001, derive bultZ) dennoch weiter: 40 mm bei 50 a, 67 mm bei 100 a — auf trockenem Grund (nass 0,24) bildet sich kein Katotelm (Clymo 1984: Torf nur unter dem Wasserspiegel), der Bult gilt dort nicht. Nicht geheilt (nicht Mangel dieses Sitzes); Messung: _ergaenzer/rasenhoehe.cjs.
