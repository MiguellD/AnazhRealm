# Sukzession — Swan Lake Flats, Yellowstone, Herbst 1988 (Jahr 0 nach dem Brand)

## 1. Was Sukzession zur Sukzession macht
Ein Feuer setzt die Uhr eines Ortes zurück, und ab da ist jedes Bild eine Funktion der Jahre seit dem Brand: welche Feuchte das Feuer stoppte, was es verzehrte, was aus Wurzel, Zapfen und Asche zurückkommt und in welcher Reihenfolge.

## 2. Gesetze nach Bildanteil
1. **Brand-Mosaik** (≈ 45 % des Bildes, Mittel- und Vordergrund) · `brennt(M, Mx)` = 1 − σ((M − Mx)/0,012), `schwere(x,z)` = brennt(Feuchte + Mulde·muldenFeuchte) · Fleckung · Rothermel 1972, Extinktionsfeuchte 12 % für NFFL-Modell 1 (Anderson 1982), unverbrannte Inseln 5–35 % (Turner & Romme 1994) · Kosten: nur Vertex-Attribute (stoffA/B), 0 Dreiecke extra.
2. **Himmel + Luftperspektive** (≈ 30 %) · `himmelsLicht`/`himmelTSL`, `luftperspektive`: L = Σ β_R(λ)·P_R + β_M·P_HG, T = exp(−β·s) · Rayleigh β ∝ λ⁻⁴, 13,5e-6/m bei 550 nm, Skalenhöhe 8 434 m (Strutt 1871), Kasten & Young 1989, Preetham 1999 · Kosten: Himmelskugel 9 k Dreiecke, ≈ 4,8 ms.
3. **Boden-Stoff** (≈ 15 %) · `stoffe` → acht Anteile, `bodenFarbe(nah)`: Mittel der Anteile × Korn in drei Maßstäben, fern ohne mm-Korn · Kosten: Nahnetz 0,72 M Dreiecke ≈ 14,9 ms, Fernnetz 0,97 M ≈ 3,4 ms.
4. **Horstgras, Stoppel, Streu** (≈ 5 %) · `kragbalken`: θ(s) = β + Δ·(1 − (1 − s)³); `grasFlur`: Breite w = max(w₀, 1,1·r·α), N·w = konst. · F. idahoensis 2–6 Horste/m², Blätter 10–30 cm (USDA); Stoppel 2–10 cm (Wright & Bailey 1982) · 0,93 M Dreiecke, ≈ 1,4 ms.
5. **Wald und Brand-Snags** (≈ 3 %) · `waldInstanzen`: grün/rot/schwarz aus schwere, Snags stehend = exp(−(t/14)^2,2), Jungwuchs `chapmanRichards` H = A(1 − e^(−kt))^c · Despain 1990, Turner et al. 1997 (≤ 535 000 Sämlinge/ha), Turner et al. 2016 · 19 539 Bäume × 52 + 7 434 Snags × 34 Dreiecke, instanziert.
6. **Berge** (≈ 2 %) · `berg`: H·Grund·(1 + rauh·1,6·(Grat − 0,4))·(1 − Rinnentiefe) nach Peilung/Abstand (Electric Peak 3 343 m, 13 km, 315°) · im Fernnetz.
7. **Trockenrisse im Tümpel** (≈ 1 %) · `rissPlatten`: Voronoi + T-Teilung, λ = rissFaktor·Schichtdicke, mittlere Eckenzahl 6 · Groisman & Kaplan 1994, Gilbert 1962 · 5 k Dreiecke.
8. **Rinnen** · `maeander`: θ(s) = θ₀ + ω·sin(2πs/M), Sinuosität 1/J₀(ω) · Langbein & Leopold 1966 · Distanzfeld im Kern, 0 Dreiecke.
9. **Sträucher und Steine** · `leonardo`: Σr_Kind² = r² (Eloy 2011), `verzehrt`: Zweige < 6,35 mm verbrennen (Fosberg 1970); `stein`: Kluftflächen · 12 k + 43 k Dreiecke.

## 3. Formen und Parameter
Formen: Erde — Lodgepole-Kiefernwald mit Seggen-/Horstgras-Wiese, Feuer-Wiederkehr 100–300 J.; dieselben Gesetze tragen Steppenbrand, Boreal-Brand (andere loeschFeuchte, serotinie). Andere Planeten: ohne O₂ kein Feuer — `brennt` = 0, nur Risse, Rinnen, Atmosphäre bleiben.
| Parameter | Bereich | Quelle | ändert | hängt an | Wert |
|---|---|---|---|---|---|
| jahre | 0–300 | Romme 1982 | Kohle e^(−t/0,9), Aufwuchs, Snag-Fall, Sämlinge | Zeit | 0 |
| tagImJahr | 1–365 | NPS 1988 | Sonne, Vergilbung | Jahreszeit | 262 |
| stunde | 5–20 | Schattenrichtung im Foto | Sonnenstand | Tageszeit | 13,6 |
| brennstoffFeuchte | 0,02–0,30 | Renkin & Despain 1992 | ob Flur brennt | Dürre | 0,07 |
| loeschFeuchte | 0,12–0,40 | Anderson 1982 | wo Feuer stirbt | Brennstoff | 0,12 |
| muldenFeuchte | 0–0,4 | Zuschlag in Rinnen | Gold-Bänder in Mulden | Relief | 0,22 |
| bueschelDichte | 0,5–8 /m² | USDA | Horstdichte | Niederschlag | 3,2 |
| halmLaenge | 0,15–0,8 m | USDA | Grashöhe | Jahreszeit | 0,40 |
| stoppelHoehe | 0,01–0,15 m | Wright & Bailey 1982 | Kohlestoppel | Feuer-Intensität | 0,09 |
| rissFaktor | 3–10 | Groisman & Kaplan 1994 | Plattengröße | Tongehalt | 8,5 |
| serotinie | 0–0,65 | Tinker et al. 1994 | Sämlingsdichte | Feuer-Geschichte | 0,4 |
| kronenHoehe | 8–30 m | Despain 1990 | Bestandshöhe | Jahrhunderte | 19 |
| dunst | 2e-6–2e-4 /m | Mie, Rauchsommer | Ferne blasser | Klima | 2,0e-5 |
Vorkommen und Wandel: Sekunden — Wind biegt Halme; Jahr 0 schwarz mit Gold-Inseln in Mulden, Nadeln rot; Jahr 1–3 treiben Horste aus der Basis, Weidenröschen (Max. bei 3 J.), Kohle wäscht aus; Jahrzehnte — Snags fallen (Weibull, ~14 J.), Lodgepole-Jungwuchs 1–4 m nach 24 J.; Jahrhundert — geschlossener Bestand, dann der nächste Brand.

## 4. Szenen-Kosten
3,96 M Dreiecke · 314 Zeichenaufrufe (mit Schattenpass) · 39 ms/Bild bei 1280×850 (gemessen, renderAsync + onSubmittedWorkDone, Mittel von 10), 125 ms bei 1920×1275 vor dem Schnitt der Fern-Rauschen · Gerät: dieser Windows-Rechner, WebGPU (Adapter nennt keinen Namen) · Aufbau im Kern 3,6 s (node).

## 5. Was noch falsch ist
- Electric Peak und Südgrat zu weiß und glatt: kein Schnee-/Fels-Gesetz, nur Albedo; das Foto zeigt graue Hänge mit Schneefeldern.
- Der Waldstreifen bei 1–2 km wirkt wie ein Zaun (zu gleichmäßige Reihe, Kronen zu schlank), rote Bäume in Streifen.
- Sepulcher-Hänge zu hell gelb, Waldflecken zu scharf begrenzt; kein Rauch-Dunst wie im September 1988.
- Vorderer Stein zu bläulich, Kohleflächen im Mittelfeld fast schwarz ohne Asche-Grau des Fotos; der Tümpel ist erfunden.
- 39 ms liegt über 33 ms; das Nahnetz (15 ms) ist der Posten.
- Quellenzahlen aus Literatur-Gedächtnis gesetzt, nicht erneut nachgeschlagen.

## 6. Kern in node
`node -e "const s=require('fs').readFileSync('artifacts/entwurf/sukzession/index.html','utf8');const k=s.slice(s.indexOf('// KERN-ANFANG'),s.indexOf('// KERN-ENDE'));const K=new Function(k+';return {PARAMETER,derive,build,lehren}')();const p=Object.fromEntries(K.PARAMETER.map(q=>[q.name,q.wert]));const r=K.lehren(p);console.log(r.wahr+' von '+r.von)"` → **15 von 15** (Sonnenhöhe, Rayleigh, Koschmieder, Rothermel ×2, Insel-Anteil, Mäander, Rissabstand, Eckenzahl 6, Leonardo, Fosberg, Chapman–Richards, Sämlinge, Snags, Halm-Pixel).
