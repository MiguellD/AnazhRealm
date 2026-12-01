# Stand-Blatt saaten-sitzung-1 — ZWISCHENSTAND

Basis main c14ec95b995856778d3237dc3ad7c2e94dfad066 (kein Commit dazwischen an koerper-core.js, voxel-worker.js, planet-core.js, tetrapoda-core.js, stamm/siedlung-bewohner.js).

## Täter-Zahlen (vor dem Schnitt, node am Kopf c14ec95b)
- L4 `mensch.kopplung.leib#2`: das Genom ohne Epoche (die Station ruft `_rollHumanoidGenome(saat + ":" + p)`) → `_bewohnerJahre` (stamm/koerper-leib.js:89, E = {}) → `alterPyramide` (koerper-core.js:1757) wirft „ALTER: die Epoche ohne Jahr (fail-closed)“ an **200 von 200** Saaten (GTX: 197 von 200). Dazu: der Hautton ist `g.pick("skin", …)` (stamm/koerper-leib.js:47) — er liest keine Breite, r erwartet ≈ 0.
- L1 `leben.evolution.fremde-physik#1`: planet-core `planetPlan` würfelt g je Saat (planet-core.js:331) — 50 Saaten: **0,40–2,14 g_E** (3,93–21,02 m/s²); der Faden baut jeden Plan mit `PLANET_ERDE` (voxel-worker.js:1498/1502 `planetPlanVon(samen, undefined)`), die Welt setzt `state.gravity = WELT_GESETZ_ERDE.schwere` (stamm/feld-leben.js:1815). Die Station selbst (Zweig `punkte-maschine`, meisterkarte-quelle/punkte/stationen/k2-leben.js:8436 FP_AN) misst nur die geladene Saat.
- L2 `planet.kosmos.systeme#2`: das System je Stern steht schon im Gesetz (welt-licht.js:2175 `kosmosSystem`: Schneegrenze, Fels/Gas-/Eisriese, 8 Planeten der Heim-Saat) — im Bild sind sie Punkte des Sternfelds ohne `userData.skyOffset`, die Station zählt **0 Planeten** mit eigener Bahn.
- L3 `leben.oeko.netz#2`: `LEBENSRAUM_GESETZ.gattung` (tetrapoda-core.js:2072) trägt **4 Gattungen** (deer, fox, wolf, bear).

## Geschnitten (Kopf folgt)
- L4: `_herkunftJahr` (stamm/koerper-leib.js) — nennt die Herkunft kein Feld `jahr`, legt der Strom „epoche“ des Genoms das Jahr auf die Zeitachse des Alters-Gesetzes (koerper ALTER_GESETZ.pyramide, 1300 → 2000); `_bewohnerJahre` und der Wuchs lesen es; `jahr: undefined` bricht weiter laut (koerper-core.js bleibt wie main).
- L4 S5: `_wuchsDerZeit` (stamm/koerper-leib.js) — die Mitte der Körperhöhe folgt dem Jahr der Herkunft (Koepke & Baten 2005: Mittelalter ≈ 171 cm, Tief des 17./18. Jh. ≈ 167 cm; Hatton & Bray 2010: + 11 cm von 1860 bis 1980); bis hier trug jeder Same 172 cm in jeder Epoche.
- L4: der Hautton folgt der UV-Last der Herkunfts-Breite (`_hautTon`, `_herkunftBreite` in stamm/koerper-leib.js; Jablonski & Chaplin 2000, Relethford 1997) statt `g.pick("skin")`; ein Mensch ohne genannte Herkunft steht unter der Sonne der Welt (Anker, bis er antwortet die Bühne — derselbe Leser wie `_sonnenBahn`).
- L2: welt-licht `kosmosSystem` — DIE STABILITÄT DER BAHNEN: vom Anker aus rückt jeder Nachbar auf Δ ≥ `KOSMOS.system.hillMin` = 10 gegenseitige Hill-Radien (Chambers, Wetherill & Boss 1996; Pu & Wu 2015), innen nach innen (unter aMin: in den Stern gestürzt), außen nach außen (Δ·μ ≥ 2: ausgeworfen); kein Wurf ändert sich, der Anker (das Jahr der Heimat) und der Mond bleiben. Heimat anazh-realm-seed: Riesen 2,70 · 3,92 · 6,22 · 11,57 AE → 3,38 · 7,13 · 17,77 · 44,37 AE.
- Linse gate:mensch-zuege: die Probe der Haut (200 Herkunfts-Breiten 0–70°) und des Jahrs der Saat; Selbsttest „Haut aus der Palette gewürfelt“ → ROT an „Haut ↔ Breite“, „Genom ohne Jahr der Saat“ → ROT an „ohne Epoche warfen“. 11 s.

## Gemessen (vorher → nachher, gleiche Bedingung)
- L4 S2, node-Emulation der Station (cloud-post/saaten-sitzung-1-station/leib-s2-probe.cjs): 40 von 40 Würfe → 0 von 200; r 0,146 an der Station von heute → 0,851 mit dem Kandidaten (Soll ≥ 0,7).
- gate:mensch-zuege: Haut ↔ Breite r 0,948 · 0 Würfe ohne Epoche.
- L4 S5, gate:mensch-zuege (200 Samen als Erwachsene): Höhe 1320/1700/1860/1980 172,5/172,5/172,5/172,5 → 171,4/167,9/167,4/178,5 cm; gegen die Kurve der Station (171/167/167 in 1320/1700/1860) größte Abweichung 5,5 → 0,9 cm, Spanne über die Epochen 0 → 4,0 cm. Die Station misst mit `hoch()` ohne Epoche — Kandidat k2-zusammenspiel.diff reicht `{ jahr, rang: 0 }`.
- L2 S2, node (cloud-post/saaten-sitzung-1-station/systeme-s2-probe.cjs), 1 000 Saaten: Hill-stabil 29,7 % → 100,0 % (Soll ≥ 95 %), kleinstes Δ 1,64 → 10,00; 3–11 Planeten je System (Umfang 3–12), Schneegrenze trennt 1 000 von 1 000.

## Offen (Grund, Messname)
- L4 S2 braucht den Stations-Kandidaten (cloud-post/saaten-sitzung-1-station/, Basis Zweig `punkte-maschine` a8fa6792): die Station reicht dem Genom die Breite des Ankers nicht.
- L4 S5 (`groesseAbwCm`): die Station ruft das Genom ohne Epoche (`hoch()`), die Höhe folgt keinem Jahr. S6 (`kohaerent`): ein Panel-Maß (R11), keine Zahl des Spiels. S3/S4: kein Leser von Flachs/Wolle/Seide, kein Hafen.
- L2 S2 braucht den Stations-Kandidaten k2-kosmos.diff: die Station zählt Meshes der Szene (0) statt der Planeten auf eigener Bahn, und `gleich_pct` hat keinen Leser. L2 S3–S7 (Monde/Ringe an der Roche-Grenze, KS gegen das Exoplaneten-Archiv, 10⁶ anfliegbare Systeme, Gezeiten der Mondbahn, Chao1 ≥ 10⁴): nicht geschnitten.
- L1 `fremde-physik#1`: der Guss liest die Schwere schon (tetrapoda-core.js:862 `beinQuer` = (g/g_E)^0,4, A ∝ g^0,8 — die Steigung des Wolfs 0,77 im Band 0,75–1). Der Riegel ist „keine Saat trägt ihr g“: der Faden baut JEDEN Plan mit PLANET_ERDE (voxel-worker.js:1498/1502), das Gesetz der Welt setzt die Erde (stamm/speicher-welten.js:127). Trüge jede Saat ihr g, trüge auch die Heimat anazh-realm-seed ihr eigenes (0,864 g_E, R 4 780 km) — jede Linse der Bewegung, des Falls und der Fahrt kippt mit. Offen: das Gesetz „die Heimat ist die Erde, jede andere Saat ihr Körper“ am Welt-Gesetz (`_weltGesetz` schwere aus dem Planeten der Saat) und eine Station, die je Saat deren g fährt (heute weist FP_AN jede fremde Saat ab, Station k2-leben Zeile 8436 im Zweig `punkte-maschine`). S2–S7 (Luftdichte, Sterne M–F, Lösungsmittel, 10³ Planeten-Saaten, Bewohnbarkeits-Rand, Gasriesen-Schweber): `_weltGesetz` trägt weder Luftdichte noch Stern noch Lösungsmittel.
- L3 `leben.oeko.netz#2`: nicht geschnitten — `LEBENSRAUM_GESETZ.gattung` trägt 4 Gattungen in 1–2 Ebenen (tetrapoda-core.js:2072); 10¹ Arten in 4 Ebenen verlangt neue Arten mit Fraß-Gesetz (Pflanzenfresser, Mesoräuber, Spitzenräuber, Zersetzer), ein eigenes Modul — in dieser Sitzung nicht begonnen.

## Köpfe
- Vorprüfung 1: 6a0c8220b18d7a8a00b6a0a003d65c690a55a115 auf main c14ec95b995856778d3237dc3ad7c2e94dfad066 (L4 S2, L2 S2 — Station nicht gefahren, Kandidaten k2-zusammenspiel.diff, k2-kosmos.diff).
- WIP nach der Abgabe: 9dbd380c27719894830df383a6dbd479aa44feef (Baum 68e602c: dazu L4 S5, der Wuchs der Zeit) — merge-tree gegen heil-19 13b049ea8a80230b5784e72f2772ad5b148597fd Exit 0; die Kandidaten gelten auf der Spitze 2e1aa56b (Zweig `punkte-maschine`, die Stationsdateien dort byte-gleich mit a8fa6792). Er wird Kopf 2, sobald der Koordinator ihn ruft oder heil-19 landet.
- L4 S5 buchbar mit dem Kandidaten: Tracht der Epochen 1320/1560/1700/1860 (fachwerk-core EPOCHEN mittelalter/hanse/barock/gruenderzeit) je eindeutig (Farben), die Höhe folgt dem Jahr (Abweichung ≤ 0,9 cm).
- L2 S3 (Monde und Ringe an der Roche-Grenze): kein Leser im Spiel — der Himmel zeigt die Riesen als Punkte, eine Sicht vom Orbit gibt es nicht; ein Gesetz der Monde ohne Leser bliebe tot. Offen bis zur Systemansicht (Preis „P vom Orbit“).

## Kopf 2 — das Buch der Welt-Physik (GESETZBUCH-MODUS, Post des Koordinators 1.12. 11:02)
- Gewählt wie vorgeschlagen: `welt-physik-core.js` (`__weltPhysikCore`, §9 Gesetz-Kern) — Schwere → Körper (Zeng 2016), Stern (RECONS-Anteile, Pecaut & Mamajek 2013), Bahn und Gezeiten-Bindung (Kasting 1993), Luft an der kosmischen Küste (Zahnle & Catling 2017), Temperatur, Lösungsmittel (Wasser · Ammoniak · Methan · Eis-Ozean), Tempo des Lebens (Arrhenius, Gillooly 2001), Flug-Gunst (Pennycuick), Statur. Fixpunkt: die Schwere der Erde IST die Erde (288,15 K, ρ 1,2252, Q10 2,41, dieselben Formeln).
- 1 000 Saaten × 0,3/1/3 g: Lösungsmittel Eis-Ozean 1 805 · Wasser 542 · Ammoniak 392 · keins 258 · Methan 3; Sterne M 2 265 · K 417 · G 234 · F 84; gebunden 1 524 von 3 000; Luftdichte 1,5·10⁻⁷ bis 87 kg/m³.
- Anschluss (folgt): `_weltGesetz` trägt den Teil `physik` (aus Schwere und Saat); Leser: der Planet-Faden (der Körper der Welt statt PLANET_ERDE), das Genom (Statur unter g).

## Status
ZWISCHENSTAND · Karte 2 gebucht 174 von 1 718 · beanspruchte Sprossen: noch keine.
