# Bestand vulkan (Glied 2, platz5, Zeile C8, Kopf b779473539)

**(a) FELD:** Die Seite ist Boden, kein tragbarer Körper: 14 Zehen über 520 Altloben, Bruchstücke und einem Grund. Jeder Punkt ist eine Funktion aus Saat, dem Abstand zur Front und dem Alter seit dem Guss. Die Welt trägt dasselbe heute als Decke des Grunds (worlds/gelaende/boden.js:469–518, `kronen.lava`/`kronen.glut` plus EIN Zeh-Körper).
**(b) 89 Stücke, davon TRÄGT 24 · SCHWÄCHER 24 · FEHLT 41.** Gezählt sind 35 Funktionen, 6 Konstanten, 27 PARAMETER, 6 Formen des Lobus, 4 Teile und 11 Stoffe/Lichter. **Nach C8 platz5: TRÄGT 33 · SCHWÄCHER 18 · FEHLT 38**; der Block steht EINMAL in gelaende-core (planet-core-Zwilling fiel), Abgleich 4 von 4 Hand-Gesetzen zahlengleich, FEHLT des Abgleichs 4 -> 2 (Turcotte, Bai & Pollard).
**(c) ACHSEN:**
- Saat (Z.56): kommt aus stamm/feld-dsl.js:1203. Die Seite liest sie nicht (Saug-Lücke).
- Ort/Magma (Z.30/31/34/38): planet-core.js:288 VULKAN_ART, :1417/:1600–1899 vulkanArt/Aktiv/AlterMa und :2110 planetVulkane tragen Art und Lage. Es gibt KEINE Magma-Temperatur je Art; gelaende-core.js:3671 rechnet `t0` fest als `tSchmelz+150`.
- Ort/Planet g (Z.40): FEHLT, LOBUS.g ist fest 9.81 (gelaende-core.js:3694).
- Ort/Hang (Z.53): FEHLT, der Zeh liegt eben (boden.js:500).
- Welt-Uhr (alter_zehe/eltern Z.44/45): kommt aus worlds/huelle/huelle.js:3593. Die Seite nimmt `performance.now()` (Z.739). boden.js:469 bekommt `s` vom Aufrufer.
- Epoche (alter_feld Z.46, bis 3e11 s): planet-core.js:1600–1899 vulkanAlterMa. Es gibt keinen Leser, der daraus das Alter des Feldes bildet.
- Klima (T_luft Z.32, h_konv/Wind Z.36): FEHLT als Leser. boden.js:466 hält LAVA_HEIM.luftC fest auf 20, gelaende-core.js:3562 LAVA.luft fest auf 20 W/m²K.
- Tageslicht (himmel_lux Z.54): kommt aus huelle.js:3521 und stamm/bild-himmel.js:3735. Die Seite rechnet mit festen 12 lx.
- Nässe: die Welt hat sie (gelaende-core.js:3662 `amWasser` → h 1000, `dampf`). Die Seite FEHLT sie.
- Nachbarn (Altloben, Fernloben): FEHLT in der Welt. Die Seite legt sie nur aus der Saat (Z.248).

**ROT aus Griff 2 (ungeheilt, Werkzeug-Grenze):** `entwurf saug vulkan` meldet: build(p, standardNaehe(1080)) riss die Zeitgrenze 1500 ms nach 1542 ms. Am meisten rechnete voronoi3 Z.111 ← lobusBau Z.336 ← build Z.609. build(324) baut 406 894 Dreiecke in 860 ms, build(54) 154 388 in 332 ms. lehren steht auf 14/14.
**Bühne:** Griff 2 nennt die Seite NICHT nicht-standard: Zufall unbesät 0, `userData.werk` Z.846, three WebGPU Z.729, 5 unreine Bühnen-Funktionen (stoff 811, geo 827, lichtSetzen 882, tafelSchreiben 903, Schleife 910). Deshalb blieb die Seite unberührt. Für Glied 3: der Kern-Block hat KEIN `zeichne(bau, T)` (anders als felswand:821, zerfall:808). Darum liest der ANSCHLUSS (scripts/lib/entwurf-saug.cjs:3924–3941) die Seite nicht direkt.
**Zwilling (G4):** Der ganze Kern-Block steht WORTGLEICH in planet-core.js:5476–6168 (`const VULKAN`, VULKAN-ENDE :6170, ENTWURF.vulkan :6179). Das ist geprüft: 674 ↔ 673 nicht-leere Zeilen, die nur in der Export-Zeile abweichen. Gelesen wird er nur vom Studio (worlds/huelle/huelle.js:1803 entwurfDerSeite → worlds/tetrapoda/entwurf-vulkan.js). In stamm/ und worlds/ gibt es 0 Treffer für `VULKAN.`. Damit steht neben gelaende-core LAVA (:3553–3788) eine zweite Lava-Quelle. Glied 3 faltet sie in gelaende-core, die planet-core-Kopie fällt.
**Abgleich (Griff 3, scripts/lib/entwurf-abgleich.cjs vulkan):** 1 von 8 Gesetzen zahlengleich. Gleich ist krusteDicke. ABWEICHT: oberflaechenTemp, glut, Glut-Ende. FEHLT: Lobus-Hulme (nur als Paar, siehe Z.210), Turcotte, Bai & Pollard, Planck×CIE.

Spalten: Name (index.html:Zeile) | was Anazh heute trägt (Datei:Zeile) | Urteil | bei SCHWÄCHER: was fehlt (Zahl) | ZIELBUCH (Grund)

## Funktionen des Kern-Blocks (35)
- werte (59) | gelaende-core.js:3553 LAVA, :3694 LOBUS, :3723 LAVA_ZEH | TRÄGT (C8 platz5: LAVA liest VULKAN.werte (lavaP), LOBUS fiel) | 10 von 27 Werten als Konstanten, kein Wert aus einer Achse | gelaende-core (dort stehen LAVA/LOBUS/LAVA_ZEH)
- hash3 (66) | gelaende-core.js:15876 hsh (in einem Entwurfs-Block, nicht exportiert) | TRÄGT | — | gelaende-core (Rauschen des Grunds)
- glatt (73) | gelaende-core.js:15876 `u = f*f*(3-2f)` inline | TRÄGT | — | gelaende-core
- rausch3 (74) | gelaende-core.js:15883 rausch3 | TRÄGT | — | gelaende-core
- fbm3 (83) | gelaende-core.js:15890 fbm3 | TRÄGT | — | gelaende-core
- fbm2 (88) | gelaende-core.js:15882 fbm2, :8420 fbm2 | TRÄGT | — | gelaende-core
- smooth (89) | gelaende-core.js:15876 (Hermite inline) | TRÄGT | — | gelaende-core
- voronoi3 (94) | — (kein `function voronoi` in gelaende-core, Grep) | FEHLT | — | gelaende-core (Zellen der Kruste; die heißeste Stelle von build, 1542 ms)
- voronoi2 (118) | — | FEHLT | — | gelaende-core (Platten nach Bai & Pollard)
- krusteDicke (141) | gelaende-core.js:3674 (LAVA.kruste :3556) | TRÄGT | Abgleich 100/100, max 5.55e-17 | gelaende-core
- oberflaechenTemp (146) | gelaende-core.js:3570 lavaHaut, :3677 | TRÄGT (C8 platz5: lava() liest VULKAN.oberflaechenTemp, Abgleich 100/100) | Abgleich 0/100, max 42.6 °C (t 1500 s: 299.6 ↔ 338.8). Ursachen: h 20 (:3562) ↔ 30, k 1.0 mit 1-cm-Haut bei 20 % Poren (:3587) ↔ 0.9 durchgehend, Schmelze tSchmelz+150 (:3671) ↔ 1145 °C | gelaende-core
- bilanzRest (159) | gelaende-core.js:3577 (Bilanz inline im Newton) | SCHWÄCHER | der Rest wird gerechnet, aber nie geprüft. Der Nerv :3592 hält nur Luft ≤ Haut ≤ Schmelze | gelaende-core (Nerv der Bilanz)
- planck (165) | — | TRÄGT (C8 platz5: glutAus liest VULKAN.glut) | — | gelaende-core neben glutAus :3655 (feld-leben.js:3158/3223 liest glutAus fürs Feuer: eine Glut-Quelle für Lava und Feuer)
- g1 (169) | — | TRÄGT (C8 platz5: in VULKAN.glut) | — | gelaende-core (CIE-Anpassung Wyman 2013, zu planck)
- cie (170) | — | TRÄGT (C8 platz5: in VULKAN.glut) | — | gelaende-core
- glut (177) | gelaende-core.js:3655 glutAus (T⁴ über Draper 798 K) | TRÄGT (C8 platz5: glutAus = Y(T)/Y(t0) aus VULKAN.glut, Abgleich 100/100, Glut-Ende 108.4 s gleich) | Abgleich 60/100 (glut·Y/Y0), max 0.183. Der Kern liefert einen Skalar 0…1 OHNE Farbe, die Seite cd/m² in linearem sRGB. Glut-Ende 106.5 s ↔ 108.6 s (lavaGlutEnde :3778) | gelaende-core
- glutTabelle (192) | — | FEHLT | — | gelaende-core (Gedächtnis der Glut, 512 Texel über lg-Alter −2…10)
- lutLies (202) | — | FEHLT | — | gelaende-core
- hulmeHoehe (210) | gelaende-core.js:3695 hulmeHoehe | TRÄGT | gleiche Formel, τ 1700, ρ 2000, g 9.81 wie Z.37/38/40. Der Abgleich paart sie nicht (FEHLT dort nur als Paar) | gelaende-core
- lobusProfil (211) | gelaende-core.js:3700 lavaLobus (weiches Minimum p 6, Ellipse, Normale), Nerv :3714 | TRÄGT | — | gelaende-core
- bruchGroesse (214) | — | FEHLT | — | gelaende-core (Turcotte 1986, D 2.5)
- szene (217) | boden.js:497–517: EIN Zeh 1.2 × 0.74 m fest an LAVA_HEIM :466 | SCHWÄCHER | 1 von 14 Zehen, keine Eltern-Generation, Lage nicht aus der Saat | gelaende-core (Front-Gesetz), Ort aus planet-core :2110
- feld (248) | boden.js:480–481 `_deckeStufeMalen`/`_lavaFlaeche` (flache Decke) | SCHWÄCHER | 0 von 520 Altloben als Körper | gelaende-core
- grundMakro (269) | — | FEHLT | — | gelaende-core (Makrorelief des Altfelds, GM.seil)
- grund (288) | boden.js:481 `_lavaFlaeche` (Decke) | SCHWÄCHER | ohne Kühlriss-Voronoi, Schalenplatten und fbm-Relief | gelaende-core
- derive (305) | gelaende-core.js:3662 lava() (leitet Kruste, Haut, Riss, Glut aus dem Alter ab) | SCHWÄCHER | keine Ableitung der Seitengrößen (Freibord, Dehnung, Platte) | gelaende-core
- kante (327) | worlds/huelle/huelle.js:3239 (Nähe der Welt) | SCHWÄCHER | die Seite rechnet eigene Pixel-Kanten, die der Welt passen nicht (Saug-Lücke) | gelaende-core (Bau), Nähe aus huelle
- standardNaehe (331) | worlds/huelle/huelle.js:3239 | SCHWÄCHER | wie kante. Bei 1080 px 1542 ms > 1500 ms | gelaende-core
- lobusBau (336) | boden.js:505–517 (Höhe und Normale aus lavaLobus auf einem 72er-Fleck), gelaende-core.js:3724 lavaHautAlter | SCHWÄCHER | ohne Haut-Risse, Freibord, Seillava und Naht. 72er-Gitter ↔ Nähe-Kanten | gelaende-core
- feldBau (495) | — | FEHLT | — | gelaende-core
- scherbenBau (523) | — | FEHLT | — | gelaende-core (2600 Instanzen, Turcotte)
- himmelSicht (572) | — (stamm/bild-himmel.js:461 `_himmelSicht` ist die Farbe der Atmosphäre in Blickrichtung, NICHT der offene Himmelsanteil eines Punkts) | FEHLT | — | gelaende-core (Funktion des Reliefs)
- build (609) | boden.js:469 lava(wirt, s, ort) | SCHWÄCHER | 1 Zeh und eine flache Decke ↔ 406 894 Dreiecke bei 324 px | gelaende-core (Gesetz) + boden.js (Faden)
- lichtquellen (632) | — (kein PointLight der Lava in gelaende-core, worlds/gelaende, stamm; Grep) | FEHLT | — | gelaende-core (Lichter aus der Haut-Temperatur, die Bühne setzt sie)
- lehren (668) | gelaende-core.js:3734 lavaSelbsttest, :3768 lavaGegenHon (boden.js:488 honAbwPct) | SCHWÄCHER | die Seite hat 14 Lehren 14/14. Wie viele Prüfungen der Kern-Selbsttest hat: UNGELESEN | gelaende-core

## Konstanten (6)
- SIGMA (26) | gelaende-core.js:3567 STEFAN_BOLTZMANN | TRÄGT | — | gelaende-core
- K0 (27) | gelaende-core.js:3670 (273.15 inline) | TRÄGT | — | gelaende-core
- VO/_vc (92–93) | — | FEHLT | — | gelaende-core (zu voronoi3)
- V2/_v2 (116–117) | — | FEHLT | — | gelaende-core (zu voronoi2)
- LUT_LG0/LG1/N (191) | — | FEHLT | — | gelaende-core (zu glutTabelle)
- GM (268) | — | FEHLT | — | gelaende-core (zu grundMakro)

## PARAMETER (27)
- T_eruption 1145 °C (30) | gelaende-core.js:3671 t0 = stein.tSchmelz + LAVA.ueberhitzung 150 | TRÄGT (C8 platz5: LAVA.ausbruch liest T_eruption 1145 °C) | nicht je Magma-Art (Andesit 950 … Komatiit 1600). planet-core.js:288 kennt die Art, aber keine Temperatur | planet-core (die Art des Vulkans steht dort)
- T_kruste 1070 °C (31) | gelaende-core.js:3557 krusteBasis | TRÄGT | — | gelaende-core
- T_luft 24 °C (32) | gelaende-core.js:3662 luftC, boden.js:466 fest 20 | SCHWÄCHER | Konstante statt Klima am Ort | planet-core (Klima)
- C_k 0.0779 (33) | gelaende-core.js:3556 | TRÄGT | — | gelaende-core
- k_kruste 0.9 (34) | gelaende-core.js:3560 leitung 1, :3587 Haut | TRÄGT (C8 platz5: Quelle entschieden: k 1.0 mit 1-cm-Haut (Maxwell-Eucken) in der Seite) | 1.0 ↔ 0.9, nicht je Blasigkeit. Teil der 42.6 °C | gelaende-core
- emissivitaet 0.95 (35) | gelaende-core.js:3561 | TRÄGT | — | gelaende-core
- h_konv 30 (36) | gelaende-core.js:3562 luft 20 | TRÄGT (C8 platz5: Quelle entschieden: h 20 in der Seite (Hon 1994 13 % statt 34 %)) | 20 ↔ 30 W/m²K, kein Wind | gelaende-core (Wind aus planet-core)
- tau_y 1700 Pa (37) | gelaende-core.js:3694 LOBUS.tau | TRÄGT | — | gelaende-core
- rho 2000 (38) | gelaende-core.js:3694 LOBUS.rho | TRÄGT | — | gelaende-core
- rho_kruste_rel 0.72 (39) | — | FEHLT | — | gelaende-core (Freibord)
- g 9.81 (40) | gelaende-core.js:3694 LOBUS.g | TRÄGT | — | planet-core (g je Planet, sobald die Achse Ort/Planet steht)
- zehe_breite 0.98 (41) | boden.js:506 LB 0.37 (Breite 0.74) | SCHWÄCHER | fest, nicht aus der Saat | gelaende-core
- zehe_laenge 1.4 (42) | boden.js:468 LAVA_ZEH_HALB 0.6 (Länge 1.2) | SCHWÄCHER | fest, nicht aus der Saat | gelaende-core
- v_haut 0.02 (43) | gelaende-core.js:3723 LAVA_ZEH.vHaut 0.02 | TRÄGT | — | gelaende-core
- alter_zehe 32 s (44) | gelaende-core.js:3724 lavaHautAlter (Front s/vHaut), gelesen von stamm/siedlung-wege.js:639 | TRÄGT | — | gelaende-core
- alter_eltern 1500 s (45) | — | FEHLT | — | gelaende-core
- alter_feld 345600 s (46) | — | FEHLT | — | planet-core (vulkanAlterMa :1600–1899 als Epoche)
- dehnrate 0.012 (47) | — | FEHLT | — | gelaende-core
- dehn_tau 40 s (48) | — | FEHLT | — | gelaende-core
- dehn_riss 0.05 (49) | — | FEHLT | — | gelaende-core
- platte_zu_kruste 5 (50) | — | FEHLT | — | gelaende-core
- seil_lambda 0.085 (51) | — | FEHLT | — | gelaende-core
- seil_amp 0.006 (52) | — | FEHLT | — | gelaende-core
- hang 1.5° (53) | — | FEHLT | — | gelaende-core (Hang des Grunds am Ort)
- himmel_lux 12 (54) | worlds/huelle/huelle.js:3521 (Sonne/Himmel der Welt) | TRÄGT | — | die Welt liefert es, die Seite liest es nur
- bruch_D 2.5 (55) | — | FEHLT | — | gelaende-core
- saat 1994 (56) | stamm/feld-dsl.js:1203 | TRÄGT | — | die Welt liefert sie

## Formen des Lobus (in lobusBau, 6)
- Hautalter-Wanderung (336ff) | gelaende-core.js:3724 lavaHautAlter, Nerv :3730 | TRÄGT | — | gelaende-core
- Kühlrisse in 2 Ordnungen (Voronoi, Bai & Pollard) | gelaende-core.js:3680 riss/rissGlut (Temperatur im Spalt) | SCHWÄCHER | Lage und Plattengröße κ·C fehlen (κ 5) | gelaende-core
- Dehnungsrisse (dehnrate/dehn_tau/dehn_riss) | — | FEHLT | — | gelaende-core
- Freibord (471) | — | FEHLT | — | gelaende-core
- Seillava (473, Fink & Fletcher 1978) | — | FEHLT | — | gelaende-core
- Naht zwischen Zehe und Eltern | — | FEHLT | — | gelaende-core

## Teile (4)
- Zehen und Eltern, 7 benannte (szene 217) | boden.js:497–517 EIN Zeh | SCHWÄCHER | 1 von 7 | gelaende-core
- Fernloben, 7 (szene 217) | — | FEHLT | — | gelaende-core
- Altfeld, 520 Loben und Grund (feld 248, feldBau 495, grund 288) | boden.js:480 Decke | SCHWÄCHER | flach, 0 von 520 Körpern | gelaende-core
- Scherben, 2600 Instanzen (scherbenBau 523, InstancedMesh 857) | — | FEHLT | — | gelaende-core

## Stoffe und Licht der Bühne (11)
- stoffLava (MeshPhysicalNodeMaterial 811/824) | boden.js:490 „Chunk-Stoff um den Guss“ | SCHWÄCHER | 0 von 27 Namen der Stoff-Tafel (Saug: vehicle-core.js:250). Kein eigener Lava-Stoff | vehicle-core (STOFF-Tafel; lava() liest dort `stein`, gelaende-core.js:3664)
- glutStrahlung (762) | boden.js:479 kronen.glut (Byte) | SCHWÄCHER | Skalar ohne Planck-Farbe | gelaende-core
- nGrob/nFein/nFarbe (770–772) | — (boden.js:469–518 setzt keinen Lava-eigenen Stoff) | FEHLT | — | gelaende-core
- pore (773) | — | FEHLT | — | vehicle-core (Stoff)
- blasenFenster (776) | — | FEHLT | — | vehicle-core (Stoff)
- glasHaut (779) | — | FEHLT | — | vehicle-core (Stoff Basaltglas)
- glasRauheit (785) | — | FEHLT | — | vehicle-core (Stoff)
- kornNormal (788) | — | FEHLT | — | gelaende-core
- himmelsLicht (801) | stamm/bild-himmel.js:461 `_himmelSicht` (Himmel der Welt auf jedem Stoff) | TRÄGT | — | die Welt
- Punktlichter, 5 (876, lichtSetzen 882) | — | FEHLT | — | gelaende-core (lichtquellen)
- Himmel, Umgebung, Nebel (864–873) | stamm/bild-himmel.js:461, worlds/huelle/huelle.js:3521 | TRÄGT | — | die Welt
