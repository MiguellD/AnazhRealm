# BESTAND felswand — „Gebirge und ihre Wände“ (platz6, 14.12., Baum f5e3961ddd + ungelandeter Entwurf)

**FELD** — die Wand ist eine Funktion aus Ort (Gestein, Lagerung, Falte, Gelände), Zeit (Abtrag, Epoche, Alter der Haut, Tide, Welle) und Nähe, kein gesetztes Exemplar; die Welt führt sie heute schon als Feld des Bodens (`felsGeologie(L)` gelaende-core.js:6642, Körper `felsWandZO` gelaende-core.js:7256).
**116 Stücke, davon TRÄGT 52 · SCHWÄCHER 41 · FEHLT 12** (Stand 593087d056 + 48c4a9fefc) (dazu UNGELESEN 11: im Baum nicht gegriffen, ohne Urteil).
**ACHSEN:** Ort stamm/feld-dsl.js:1203 · Saat stamm/feld-dsl.js:2304 · Uhr worlds/huelle/huelle.js:3593 · Epoche planet-core.js:2670 (`planetKlimaGlobal(plan, zeitMa)`) + stamm/studio-wort.js:338 · Alter stamm/feld-dsl.js:2545 (`_entwurfAlterP`) · Jahreszeit planet-core.js:2504 (`sonnenLauf`) + stamm/bild-himmel.js:1973 · Klima planet-core.js:2900 (`planetKlimaR`) · Nässe planet-core.js:2900 + gelaende-core.js:7497 (`felsFarbe` `feucht`) · Höhe planet-core.js:3077 (`KLIMA.lapse` 6,5 K/km) · Geologie gelaende-core.js:6642 · Nachbarn/Gelände gelaende-core.js:11845 (`hoehe(L,x,z)`) · Gezeit gelaende-core.js:14948 · Seegang gelaende-core.js:15536 · Nähe worlds/huelle/huelle.js:3239 · ABTRAG über 10⁶–10⁸ a FEHLT.

**HALT DER GRIFFE (wörtlich, in zwei Rufen nicht heilbar ohne das Gesetz zu berühren):**
- Griff 2 `entwurf saug felswand`: „ROT BAU Naehe 0.05 riss die Zeitgrenze 1500 ms — 2 groessere Naehen nicht gebaut“ (der Bau braucht 1 556 ms schon in der kleinsten Nähe; rezept.md §4: Kern-Bau in node 9–10 s) · „ROT lehren(p) wirft · Z. 343 in bankGitter — Invalid typed array length: Infinity“ (Grund: 22 von 31 PARAMETER tragen `wert: null` = Heimat aus GESTEIN, `parameterP` scripts/lib/entwurf-saug.cjs:143 reicht null durch → `bankMedian` null → `tDom` 0). „rezept.md: Gesetze 0 — LÜCKE: weder Gesetz-Tafel noch gereihte Liste“.
- Griff 3 `entwurf-abgleich.cjs felswand`: „Entwurf wirft Cannot read properties of undefined (reading 'gitter')“ · „0 von 3 Gesetzen zahlengleich“ — der Zwilling ist der ALTE Shader-Entwurf `FELSWAND` gelaende-core.js:15562 (limb/hinge/axial/sharp, ohne `gestein`); `bindung.json` gehört ebenfalls zum alten.
- Bühne: `zeichne` 0 Treffer, `userData.werk` 0 Treffer, Zufall unbesät 0, Teile als Körper (kein Shader-Feld). Nicht übersetzt: beide Halte liegen im KERN (PARAMETER/Bau-Zeit), nicht in der Bühne; die lehren-Zahl (rezept.md: Szene 0 20 von 20) bleibt unberührt.

Spalten: Name im Entwurf (index.html:Zeile) | was Anazh heute trägt | Urteil | was fehlt (Zahl) | ZIELBUCH

## Kern-Funktionen (51)

- szene (Z.70) | gelaende-core.js:6642 `felsGeologie(L)` (Heimat-Fels, Faltung, Lager 1–7) + `felsGeoGestein`/`ortGestein` (Tafel GESTEIN, 7 Zeilen; Bank, Sand, Faltung je Gestein) | TRÄGT (Kopf 48c4a9fefc) | — (Kluft-Gitter als Körper: Zeilen klotz, bankGitter) | gelaende (Gesetz des Bodens, liest planet)
- hsh (Z.81) | gelaende-core.js:11809 `zufall(SAAT, i, k, 0)` | TRÄGT | — | gelaende
- gss (Z.85) | leben-core.js:172 Box-Muller `normal` | TRÄGT | — | leben (gelaende liest)
- stufe (Z.86) | gelaende-core.js:11818 `glatt` | TRÄGT | — | gelaende
- rausch1 (Z.87) | gelaende-core.js:7233 `o.rausch` (Rausch-Atlas) | TRÄGT | — | gelaende
- rausch2 (Z.88) | gelaende-core.js:7233 | TRÄGT | — | gelaende
- fbm2 (Z.93) | — | UNGELESEN | — | gelaende
- rausch3 (Z.94) | gelaende-core.js:7233 (3-D) | TRÄGT | — | gelaende
- fbm3 (Z.101) | — | UNGELESEN | — | gelaende
- smin (Z.102) | — | FEHLT | glatte Minimum-Naht Kamm/Wand | gelaende
- sonnenstand (Z.105) | planet-core.js:2504 `sonnenLauf`, worlds/huelle/huelle.js:3676 `bahnImJahr` | TRÄGT | — | planet
- meeresspiegel (Z.111) | planet-core.js:2578 `eisMeerM` (Imbrie 1980, −130 m, stärker als die Stückfunktion) | TRÄGT | — | planet
- wellenzahl (Z.114) | gelaende-core.js:15549 Newton auf g·k·tanh(k·h) | TRÄGT | — | gelaende
- korngroesse (Z.119) | gelaende-core.js:6560 `FELS.korn` 0,12 fest | SCHWÄCHER | keine Gradierung je Bank (Bouma: 0,5 → 0,055 mm) | gelaende
- faltenTyp (Z.120) | gelaende-core.js:15591 (nur im alten Zwilling FELSWAND) | SCHWÄCHER | kein Leser der Welt nennt den Fleuty-Typ | gelaende
- derive (Z.126) | planet-core.js:3077 (Temperatur nach Höhe) + gelaende-core.js:6659 `felsGeoFalte` | SCHWÄCHER | Abtrag → Höhe/Neigung, Biot-λ, Rahmen A/B/W mit Achsneigung, Frostfenster, vor/zurück-Anwitterung: 0 von 6 Gliedern | gelaende
- gelaende (Z.178) | gelaende-core.js:11845 `hoehe(L,x,z)` | SCHWÄCHER | Wand der Welt selten > 45°, 2,4–9,9 m hoch (gelaende-core.js:11832/11838) gegen 72°, 27 m (bis 87°, 600 m) | gelaende
- rinne (Z.182) | gelaende-core.js:7241 `WAND.rinne` an der Schollengrenze | SCHWÄCHER | fest 3,6–10,5 m alle 17 m, kein Dichte-Regler, kein Schuttkegel je Rinne | gelaende
- kueste (Z.187) | gelaende-core.js:15135 `gezeitKuesten` | TRÄGT | — | gelaende
- kamm (Z.188) | planet-core.js:211 `gratKm` | SCHWÄCHER | Grat im km-Maß, keine Kante/Türme am Wandkopf (grat 0…1) | gelaende
- G.spalte (Z.195: fels + decke kies/boden/schutt) | gelaende-core.js:11820 `hangSchutt`, 11844 `schuttFaecher` | TRÄGT (593087d056: `wandKoerper` legt die Halde im Schüttwinkel `schuttWinkel` als Höhe an den Fuß jeder Stufe, Statham 1976) | — | gelaende
- raster (Z.236) | — | UNGELESEN | — | gelaende
- blick (Z.243) | worlds/huelle/huelle.js:3521 Kamera | TRÄGT | — | kein Umzug (Bühne, die Welt führt die Kamera)
- fertig (Z.254, pxBrenn) | worlds/huelle/huelle.js:3521 | TRÄGT | — | kein Umzug
- netzFertig (Z.260) | — | UNGELESEN | — | gelaende
- klotz (Z.273) | gelaende-core.js:6585 `FELS.geroell` (Stein nur als Shader-Detail) | SCHWÄCHER | 0 Körper in der Welt gegen ≈ 303 000 Instanzen | gelaende
- sechseck (Z.301) | foundry-core.js:6239 Säulen-Zellen im Fels-Regler (Goehring 2009) | SCHWÄCHER | Säule als Feld im Shader, kein Körper | gelaende
- bueschel (Z.315) | foundry-core.js:3398 `emitGrass` | TRÄGT | — | phyto
- STUFEN (Z.325) | worlds/huelle/huelle.js:3239 Nähe | TRÄGT | — | kein Umzug
- stufeVon (Z.326) | worlds/huelle/huelle.js:3239 | TRÄGT | — | kein Umzug
- paket (Z.328) | gelaende-core.js:6525 `FELS.paket` 5,5 m, `paketStreu` | TRÄGT | — | gelaende
- bankDicke (Z.329) | gelaende-core.js:6529 `paketDicke` log-gleich [0,35; 2,2] × 0,9 m | SCHWÄCHER | log-gleich statt lognormal (Talling σ 0,4–1,0); Median fest 0,9 m statt je Gestein (Turbidit 0,14 m) | gelaende
- bankGitter (Z.334) | gelaende-core.js:7256 `felsWandZO` (Versatz EINER Haut) | SCHWÄCHER | 0 Zellen-Körper gegen ≈ 185 000 Zellen, 6–9 Mio Dreiecke | gelaende
- rI (Z.357) | gelaende-core.js:6671 `bankYO` (Knick-Zug als y-Verschiebung) | SCHWÄCHER | kein Bogen-Radius je Bank am Scharnier | gelaende
- ai (Z.358) | gelaende-core.js:6671 | SCHWÄCHER | Dicke im Scharnier nicht nach Klasse 1B (1,00 ± 0,03) / Klasse 3 (≥ 1) | gelaende
- schenkel (Z.366) | gelaende-core.js:6671 | SCHWÄCHER | gerader Anteil > 0,7 (Ramsay 1974) ungemessen | gelaende
- delta (Z.377) | gelaende-core.js:7241 `WAND` rippe 1,35 / kehle 0,66 m fest | SCHWÄCHER | fest statt ∝ 1/UCS je Gestein (Sunamura 1992) und Alter | gelaende
- Z.ort (Z.382) | gelaende-core.js:6565 `FELS.kluft` 3,2 m | TRÄGT (593087d056: `wandKoerper` J = Paket / kluftIndex, Narr & Suppe 1991) | — | gelaende
- Z.scharnier (Z.412) | — | FEHLT | Scharnier-Netz (Bogen) | gelaende
- Z.welt (Z.425) | gelaende-core.js:8102 `felsLage(x,y,z,…,G)` | TRÄGT | — | gelaende
- Z.bankBei (Z.426) | gelaende-core.js:8102 | TRÄGT | — | gelaende
- Z.tabelle (Z.433) | — | FEHLT | die Tafel der Bänke für die Prüfung | gelaende
- saeulenGitter (Z.437) | foundry-core.js:6239 | SCHWÄCHER | Kolonnade/Entablatur/Schlackendach fehlen | gelaende
- achse (Z.463) | — | UNGELESEN | — | gelaende
- becken (Z.467) | — | UNGELESEN | — | gelaende
- setze (Z.468) | — | UNGELESEN | — | gelaende
- ruhe (Z.474) | — | UNGELESEN | — | gelaende
- build (Z.481) | gelaende-core.js:10673 `felsStoff` (Netz der Wand) | SCHWÄCHER | Körper, Scharniere, Halde, Kies, Meer als Schichten einer Wand fehlen (Entwurf 10,8 Mio Dreiecke, 99 Aufrufe) | gelaende
- viereck (Z.540) | — | FEHLT | Viereck des Scharnier-Netzes | gelaende
- zellMass (Z.591) | — | FEHLT | Schutt erbt das Maß der Zelle | gelaende
- lehren (Z.722) | gelaende-core.js:15613 (alter Zwilling, 2 Prüfungen) + gelaende-core.js:7287 `felsWandHaeltSelbsttest` | SCHWÄCHER | 3 gegen 20 Prüfungen | gelaende

## PARAMETER (31)

- saat (Z.38) | stamm/feld-dsl.js:2304 | TRÄGT | — | kein Umzug
- naehe (Z.39) | worlds/huelle/huelle.js:3239 | TRÄGT | — | kein Umzug
- planet (Z.40) | planet-core.js:2670 | TRÄGT | — | planet
- breite (Z.41) | planet-core.js:3116 `planetKlima(S, breite, …)` | TRÄGT | — | planet
- hoeheUeberMeer (Z.42) | planet-core.js:3077 | TRÄGT | — | planet
- wandRichtung (Z.43) | gelaende-core.js:11845 (Gefälle aus `hoehe`) | TRÄGT | — | gelaende
- wandNeigung (Z.44) | gelaende-core.js:11832 | SCHWÄCHER | Welt selten > 45°, Entwurf 72° (35–87°, Selby 1980) | gelaende
- wandHoehe (Z.45) | gelaende-core.js:11838 | SCHWÄCHER | 2,4–9,9 m gegen 27 m (5–600 m) | gelaende
- feuchte (Z.46) | planet-core.js:2900 | TRÄGT | — | planet
- epoche (Z.47) | planet-core.js:2670 + stamm/studio-wort.js:338 | TRÄGT | — | planet
- tagImJahr (Z.48) | planet-core.js:2504 | TRÄGT | — | planet
- stunde (Z.49) | worlds/huelle/huelle.js:3593 | TRÄGT | — | kein Umzug
- wetter (Z.50) | wolken-core.js:90 `taupunkt` / :98 `lcl` | TRÄGT | — | wolken
- tide (Z.51) | gelaende-core.js:14948 `gezeitStand` | TRÄGT | — | gelaende
- seegang (Z.52) | gelaende-core.js:15536 Hs aus Streichlänge | TRÄGT | — | gelaende
- sekunde (Z.53) | worlds/huelle/huelle.js:3593 | TRÄGT | — | kein Umzug
- alter (Z.54) | stamm/feld-dsl.js:2545 `_entwurfAlterP` | SCHWÄCHER | Haut nach Jahren (Rinde, Flechte 0,4 mm/a) fehlt, `FELS.flechteDeckung` fest 0,6 | gelaende
- abtrag (Z.55) | — | FEHLT | Relief/Neigung/Halde/Rundung aus 10⁶–10⁸ a | gelaende
- gestein (Z.56) | gelaende-core.js:6642 `lager` 1–7 + FELS-Heimat | TRÄGT (48c4a9fefc: `felsGeoGestein` liest die Tafel der sieben Gesteine, `ortGestein` wählt je Ort) | — | gelaende
- bankMedian (Z.57) | gelaende-core.js:6528 `FELS.bank` 0,9 m | SCHWÄCHER | fest, Entwurf 0,03–12 m je Gestein | gelaende
- bankStreuung (Z.58) | gelaende-core.js:6530 `bankStreu` 0,85 gleich verteilt | SCHWÄCHER | kein σ von ln t (Entwurf 0,62) | gelaende
- hartAnteil (Z.59) | gelaende-core.js:7250 `felsSandO` 0,25 / 0,5 | SCHWÄCHER | zwei Werte statt 0,25–0,998 je Gestein (Turbidit 0,62) | gelaende
- kluftIndex (Z.60) | gelaende-core.js:6565 | TRÄGT (593087d056: Kluft-Abstand = Paket / `G.kluft` je Gestein) | — | gelaende
- verkuerzung (Z.61) | gelaende-core.js:6659 `felsGeoFalte(faltung)` → Schenkel ≤ 60° | TRÄGT | — | gelaende
- viskositaet (Z.62) | gelaende-core.js:6599 `FALTUNG.lambdaJeDicke` 27 | SCHWÄCHER | λ/t fest 27 statt 2π(μ/6)^⅓ (20–3000) | gelaende
- einfallen (Z.63) | gelaende-core.js:6520 `FELS.einfall` 0,07 rad (4°) | SCHWÄCHER | fest; 78° und −1 (Schalen folgen der Wand) fehlen | gelaende
- fallrichtung (Z.64) | gelaende-core.js:6653 | TRÄGT | — | gelaende
- achsLage (Z.65) | — | FEHLT | Lage der Faltenachse in der Lagerfläche (−90…90°) | gelaende
- grat (Z.66) | planet-core.js:211 | SCHWÄCHER | kein 0…1 Hochfläche↔Grat am Wandkopf | gelaende
- rinnen (Z.67) | gelaende-core.js:7241 | SCHWÄCHER | Dichte fest | gelaende
- eisen (Z.68) | gelaende-core.js:6536 `sandTon` fest | SCHWÄCHER | kein Fe-Anteil (Goethit/Hämatit) | gelaende

## GESTEIN-Tafel (Z.13–35, 7)

- 0 Turbidit Millook | gelaende-core.js:6534 + :7252 (Millook Haven, Crackington Fm.) | TRÄGT | — | gelaende
- 1 Kalk/Dolomit | gelaende-core.js `GESTEIN_HEIMAT` (die Kalk-Plattform) | TRÄGT (48c4a9fefc) | — | gelaende
- 2 Granit | gelaende-core.js:8302 Granitblock (Moos-Substrat) | SCHWÄCHER | Block statt Schalen-Dom (Exfoliation) | gelaende
- 3 Säulenbasalt | foundry-core.js:6239 | SCHWÄCHER | Feld im Studio-Shader, keine Wand der Welt | gelaende
- 4 Gneis | gelaende-core.js:7596 `LAGER_FELS` (Lagerstätten-Fels) | SCHWÄCHER | nur als Lager, nicht als Wand | gelaende
- 5 Tafel-Sandstein | gelaende-core.js:6520 (Heimat flach lagernd wie Tafelberge) | SCHWÄCHER | Wandhöhe ≤ 9,9 m gegen 600 m Tafel | gelaende
- 6 Tonschiefer | — | FEHLT | Wand-Gestein | gelaende

## Teile (12)

- kantA (Z.487, harte Bank-Zelle) | gelaende-core.js:7241 `WAND.rippe` der Haut | SCHWÄCHER | 0 Körper | gelaende
- kantB (Z.487, weiche Zelle) | gelaende-core.js:7241 `WAND.kehle` der Haut | SCHWÄCHER | 0 Körper | gelaende
- rund (Z.487, gerundeter Block) | — | FEHLT | Körper | gelaende
- kiesel (Z.487) | gelaende-core.js:6585 `FELS.geroell` | SCHWÄCHER | Shader-Detail statt Körper | gelaende
- saeule (Z.487) | foundry-core.js:6239 | SCHWÄCHER | kein Körper | gelaende
- scharniere (Z.589) | — | FEHLT | Bogen-Netz der Falte | gelaende
- Schutt (Z.597) | gelaende-core.js:11869 `felsSchutt` | SCHWÄCHER | Stoff statt bis 260 000 Körper | gelaende
- Geröll (Z.597) | gelaende-core.js:11844 `schuttFaecher` | SCHWÄCHER | Fächer als Stoff, 0 Körper | gelaende
- Kies (Z.621) | — | UNGELESEN | — | gelaende
- Gras (Z.634) | foundry-core.js:3398 `emitGrass` | TRÄGT | — | phyto
- Fläche (Z.657) | gelaende-core.js:11845 | TRÄGT | — | gelaende
- Meer (Z.685) | stamm/bild-sicht.js:1451 (Welle, Schaum) + :1851 Brecher 0,78 | TRÄGT | — | kein Umzug

## Stoffe und Licht der Bühne (15)

- felsStoff (Z.873) | gelaende-core.js:10673 `felsStoff` | TRÄGT | Stoffnamen: 0 von 4 mit Namen der STOFF-Tafel (vehicle-core.js:250) | vehicle (Tafel) / gelaende
- fnHimmel (Z.798) | stamm/bild-himmel.js:1772 | TRÄGT | — | kein Umzug
- fnWolken (Z.811) | wolken-core.js:98 | TRÄGT | — | wolken
- fnUmlicht (Z.821) | — | UNGELESEN | — | kein Umzug
- fnGesteinsfarbe (Z.830) | gelaende-core.js:7497 `felsFarbe`, :6548 `kanteHell` | SCHWÄCHER | Rinde nach Alter und Fe fehlt | gelaende
- fnStreifen (Z.842) | — (0 Treffer „Wüstenlack|Tintenstrich“) | FEHLT | Tintenstriche unter Rinnen | gelaende
- fnFlechten (Z.846) | gelaende-core.js:6553 `FELS.flechte` | SCHWÄCHER | eine Flechte statt grau/gelb/schwarz nach Spritzzone | phyto
- fnGezeitenzone (Z.854) | — (0 Treffer „Stephenson“) | FEHLT | Seepocken/Grünalge/Tang nach Höhe über Tide | gelaende
- fnNaesse (Z.861) | gelaende-core.js:7497 `feucht` | TRÄGT | — | gelaende
- fnSchnee (Z.866) | gelaende-core.js:2438 `schnee`, :2739 `schneeLinie` | TRÄGT | — | gelaende
- fnStaub (Z.867) | — | UNGELESEN | — | planet
- fnKornNormale (Z.868) | gelaende-core.js:6561 `kornLambda`, :7522 | TRÄGT | — | gelaende
- fnMeerfarbe (Z.927) | stamm/bild-sicht.js:1524 Beer-Lambert | TRÄGT | — | kein Umzug
- Belichtung (Z.954) | stamm/bild-himmel.js:3735 | TRÄGT | — | kein Umzug
- Sonne (Z.949) | worlds/huelle/huelle.js:3521 | TRÄGT | — | kein Umzug

Bühne ohne Gesetz, nicht gezählt: netz (Z.905), teilbild (Z.960) — die Welt zeichnet selbst.
