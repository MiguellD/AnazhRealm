# Stand-Blatt himmel-buch-1 — ZWISCHENSTAND

Basis: main abb95ad5953307d60c442740d59257d74d3b62dc (1.12., geprüft mit `git ls-remote`). Karte 2 gebucht 177 von 1 718 (heute 181).

## Übergabe (Kontowechsel 2.12. nach 12:21, für das nächste Konto)

- Letzter Kopf: da0c76a3db1c1fc30b659e3abc215897e47ba53e (Kopf 3, gestempelt 08:52, gelandet in main e524140b V18.546.489); WIP `himmel-buch-1-wip`.
- Offen: himmel#1 S1 „Leser fehlt“ (Koordinator 12:21: die nächste Sprosse — Leser der Himmels-Leuchtdichte in cd/m² an Zenit UND Sonnen-Abstand, der `zenit`-Sampler in `scripts/lib/licht-linsen.cjs` tag-achse erweitern; Klarhimmel-Band CIE S 011 + NIST IR 85-3251 Lz/Dv nach `spec/farbe`; Soll ±0,3 EV unberührt; Station-Kandidat k2-erleben.js S1 im Zweig `punkte-maschine` nach cloud-post/himmel-buch-1-station/); kueste wasserSatz ≥ 5 % an keinem Watt erreichbar (Schilf am Meer, Schritt 37 · beim Koordinator); wolken#3 gattungProzent und sternhimmel#2 am Halter von welt-licht.js (saaten-sitzung-1); Laub und Rinde dithern im Saum (kamera-laub K1).
- Nächster Schnitt: himmel#1 S1 im WIP (oben); Kopf 4 (Schilf im Beleg + Ort kueste neu, WIP auf main ea518a25 gemergt 028d5c4) erst nach dem Post „Mehrspieler heil“ — davor rebase auf den dann gültigen main, die 7 ungelaufenen + langen R6-Befehle, dann der volle Vor-Schub. KEIN Vorprüf-Kopf bis dahin.

## Täter-Zahlen (gemessen in node, `scripts/lib/welt-boot.cjs` fadenScope, VOR dem Schnitt)

- **sternhimmel#2** — `welt-licht.js:2309` `kosmosHimmel(kosmos("anazh-realm-seed"))`: n = 9 466 Sterne, `hell6` = 5 530 (mag ≤ 6,0),
  9 466 bis 6,5 (das Feld endet bei 6,5). Die Station liest `geometry.attributes.aMag` (meisterkarte-quelle/punkte/stationen/k2-kosmos.js:275, Zweig `punkte-maschine`),
  `aMag` steht 0-mal in `stamm/bild-himmel.js` → sie zählt 0. Die Größenklassen liegen in `starField.userData.mags` (`stamm/bild-himmel.js:357`).
- **Band Zählkurve** — Yale Bright Star Catalogue 5. Ausgabe (Hoffleit & Warren 1991, Datei `bsc5.dat`, Harvard TDC), selbst gezählt:
  9 110 Einträge, 9 096 mit V; N(V ≤ 1) 15 · ≤ 2 50 · ≤ 3 174 · ≤ 4 518 · ≤ 5 1 630 · ≤ 6,0 5 080 · ≤ 6,5 8 404.
  **Die „~9 000“ der Sprosse ist die Zahl der Einträge bis zur Katalog-Grenze 6,5, nicht bis 6,0** (bis 6,0 sind es 5 080).
- Zählkurve des Felds gegen BSC5 an der Standard-Saat: ≤ 3 −12 % · ≤ 4 +15 % · ≤ 5 +10 % · ≤ 6 +9 % · ≤ 6,5 +13 % → größte Abweichung 15 %
  gegen Soll ≤ 10 %. Andere Saaten (andere Heim-Galaxie, gewollt): „erde“ +67 %, „abc“ ±10 %, „welt-1“ +102 %.
- **rückläufig** — `kosmosZeit(K, t)` 0…1 095 d, Länge der Planeten um die Bahn-Achse: alle 4 Gasriesen laufen rückläufig
  (Planet 4: mag −3,3, 294 von 1 095 Tagen rückläufig, 5 Wenden). Das Gesetz trägt es; ob das Feld es zeigt, misst der Kandidat.
- **gezeiten#2** — der Mond der Zeit läuft: `kosmosZeit(K, d).mond.dLaenge` 332° → 335° über 30 d (ein voller Umlauf, synodisch ≈ 29,8 d).
  Die Station ruft `mondRichtung(wi)` mit der Bühnen-Bahn (meisterkarte-quelle/punkte/stationen/k2-planet.js:4058, Zweig `punkte-maschine`) und dreht nur `seasonPhase` →
  Spanne 0°. `GEZEIT` (`gelaende-core.js:10012`) rechnet aus den Stunden der Welt-Uhr: Springtide bei t = 0, 14,77 d, 29,53 d; der Neumond
  der Standard-Saat steht bei ≈ 2,6 d → die Springtide läuft dem Mond ≈ 2,6 d VORAUS statt 1–2 d nach (Alter der Gezeit). Zwei Uhren.
- **wolken#3** — `phyto-core.js:5385` `wetterAt` gibt ein Wort, 0 Gattungen; `stamm/bild-himmel.js:2113` `cloudCover` EINE Deckung.

## Ansage an gelaende-kern-1 (vor dem Schnitt)
Ich fasse in `gelaende-core.js` NUR die `GEZEIT`-Zeilen an (≈ 10001–10070: `GEZEIT`, `gezeitStufe`, `gezeitStand`, `GEZEIT_HOCH`/`GEZEIT_TIEF`/
`GEZEIT_RUHE`, `lageZurStunde`, der Export `GEZEIT_TIEF`). Keine fremde Zeile umformatiert.

## Schritte
1. sternhimmel#2: Kandidat liegt (`k2-kosmos.diff`), Station headless am Spiel: 9 303 Sterne bis 6,5, Zählkurve 13,8 % gegen ≤ 10 % → **ROT**.
   Die Kurve kommt aus dem Galaxie-Modell in `welt-licht.js` (Halter saaten-sitzung-1) — offen, nicht meine Zeilen.
2. gezeiten#2 — geschnitten (WIP): `GEZEIT` = M2 (Mond) + S2 (Sonne) mit Phasen g_M2 0°, g_S2 36,6° (Alter der Gezeit 36 h, NOAA/AHO
   „1 to 2 days“); `gezeitStufe(stunde, mond)` wirft ohne Mond beim Namen; der Stamm (`stamm/wasser-hydro.js` `_gezeitStunde`/`_gezeitMond`)
   liest Stunde UND Mond aus `_weltTag()` — EINE Uhr. Gemessen (headless, genesis): Alter der Gezeit **−62 h → +35,6 h** (Springflut lag
   2,6 d VOR dem Neumond, jetzt 1,5 d danach); Hub 3,50/2,50 m, Schwebung 14,74 d, Stamm = Faden 3 300/3 300.
   Linse `gate:worker-dichte --gezeit`: neue Prüfung MOND, Mutante „Gezeit ohne Mond“ (der alte Zwilling) → MOND beim Namen ROT; GRÜN 82 s.
   Station-Kandidat `k2-planet.diff`: S2 misst den Pegel des Spiels (`_koerperWasser`) 745 Stunden über 31 d → springNippTage 14,708
   (Soll 14,77 ±2 %), tage 31, phasenSpanne 174° — GRÜN am Kandidaten; S1 reicht fremden Saaten den Mond (`lageZurStunde(L, h, mond)`).
3. wolken#3 — geschnitten (WIP): `wolken-core.js` (`__wolkenCore`, Gesetz-Kern §9, im Manifest, `Gesetz("wolken:wolkeAm")`) — Basis Espy
   125 m/K über dem Magnus-Taupunkt (Alduchov & Eskridge 1996), Grenzschicht nach Tennekes 1973 aus dem Fluss der Sonne (geschlossenes
   Integral über Breite und Deklination), Haufenwolke bis 0,4 (Berg & Kassianov 2008), Schatten der Decke (Kasten & Czeplak 1980), zehn
   WMO-Gattungen; `selbsttest()` leer, zwei Mutanten beim Namen (espy, gipfelStunde) in `gate:studio-vertrag`. Prüfstand 50° N:
   Feuchte 0,5 → erster Cu 14,25 h, Gipfel 16,25 h (Band 14–17, Warren 1986); 0,8 → Gipfel 14,75 h, Cu 0,31; 0,2 → kein Cu.
   Der EINE Anschluss: `cloudCover` liest `_wolkenAmOrt` (stamm/bild-himmel.js) am Ort des Blicks — headless genesis 0,076 ms je Ruf,
   Tagesgang am Spieler: 0–12 h Front (Ns/Cb, Deckung 0,9), 12,5–17 h Cu (Deckung 0,65–0,67, cu 0,33–0,38), 17,5–19 h St, 19,5–24 h Ci 0,12.
   Vorher: 0,12 zu jeder Stunde unter „sunny“, 0 Gattungen.
   Linse (WO) in `gate:wetter-wache` (scripts/diag-wetter-wache.cjs): Tagesscan am Spieler, Kuppel = Gesetz am Gipfel, der gepflanzte alte
   Zwilling (`_wolkenAmOrt` → nur die Achse) fällt ROT an ANSCHLUSS; Absenz-Grep `--quelle`: jeder Schreiber von `cloudCover.value` in stamm/
   ruft `_wolkenAmOrt` (1 Schreiber, bild-himmel.js:2121). GRÜN: „Haufen 12,5–19 h, Gipfel 16 h (cu 0,4), Kuppel um 16 h 0,472 = Gesetz 0,472“.
   Station S3 (Kandidat `cloud-post/himmel-buch-1-station/k2-planet.diff`, liest `_wolkenAmOrt`): Gipfel der Haufen in 17 von 20 Saaten 14–17 h = **10 % → 85 %**
   (Soll ≥ 80 %), 4 000 Momente, 10 von 10 Gattungen. gattungProzent bleibt ROT: die Kuppel ist EINE FBM-Schicht (welt-licht.js,
   Halter saaten-sitzung-1), die Gattung steht im Gesetz, nicht als Form im Bild. Offen: `worlds/wolken/`, Bild-Dreier (gipfel-blick@0,62).
4. Gezeit — die Hafenzeit (Profiband H1 Küste war ROT: die Geburt stand +1,05 m): κ = arg Σ A·e^{i(2H−g)} − π/2 zur Welt-Uhr 0
   (`gezeitHafen`, `stamm/wasser-hydro.js` `_gezeitHafen`) — jede Welt wird im Mittel geboren, die Ebbe läuft (Stufe 0 wie main), das
   Alter der Gezeit bleibt **+35,0 h**; die Linse prüft DIE GEBURT wieder (k ≠ 0 → ROT beim Namen). Station-Kandidat S2 jetzt mit der Hülle
   der Halbtags-Welle (kleinste Quadrate je 25-h-Fenster): springNippTage 14,915 (Soll 14,77 ±2 %), tage 31, phasenSpanne 174,3°, Hub 3,49/2,52.
   Kopf 1 (gezeiten#2) im Vor-Schub.
5. NEU (Briefkasten 20:11): Sonnen-Schleier am Dorf 0,34 — Täter gelesen: `stamm/bild-kosten.js` addiert den Godray-Schacht an JEDES Pixel
   gleich (`bloomed = base + bloom + godray`), auch an den Turm in ≈ 60 m: das Streulicht endet nicht am Verdecker. Schnitt: der Schacht
   trägt nur die In-Streuung VOR der Fläche, 1 − e^{−τ} der EINEN Luft (`luft.faktor`, Koschmieder β, klar 1,96·10⁻⁴/m) — Turm ≈ 1 %,
   Himmel 1. Probe `bild:dorf@0.34` (WIP 35f73044). Linse `gate:post-kette` (d) GODRAY-WAND: eine dunkle Wand in 20 m links der Scheibe —
   ihr Zuwachs mit ↔ ohne Godrays höchstens 0,1 × der des Himmels daneben; Selbsttest „Godray über der Wand (Schleier)“ ROT beim Namen.
   Referenz (Bogen `tageszeit-licht` #10, 07:32, tiefe Sonne hinter einem Baum, Augenhöhe): Stamm/Himmel neben der Sonne Luma 56/186 = 0,30.
   Vorher (421fd930): Turm neben der Sonne/Himmel 143/201 = 0,71, unterer Turm 185, der Hang 202.
   Nachher (35f73044, Radeon, gleiche Kamera): Turm/Himmel **0,71 → 0,10** (Foto 0,30), unterer Turm 185 → 30, Himmel 200 = 200, Haus,
   Boden zahlengleich (26,6 · 98,4); `bild:dorf@0.34` GRÜN (bauSatz 17,1 %). Dreier: `cloud-post/himmel-buch-1-bild/dorf-0.34-dreier.png`.
   Der Hang (Ausschnitt 0–720 × 140–700): Mittel 182 → 147, Zeichnung σ 60,6 → 75,3, ABER weiß (≥ 250) 24,6 % → 23,0 % — **die
   Belichtung ist der zweite Teil des Auftrags und steht OFFEN**: der Messer ist die waagrechte Karte (`_waagrechtIrradianz`, sin h☉),
   der der Sonne zugewandte Hang trägt in der tiefen Sonne das ≈ 2,5-Fache und liegt ≈ 1,8 × über Bild-Weiß; das Foto belichtet auf den
   Himmel (Boden Luma 30, Spiel 98). Der Schnitt sitzt am Empfänger des Messers (der Block der Sicht im Rückstrahl-Pass, `stamm/bild-schatten.js`)
   — das Gesetz der Kamera (`welt-licht.js` `belichtung`) bleibt beim Halter saaten-sitzung-1.
6. Die Prüfbühne `worlds/wolken/studio.js` (`index.html?studio=wolken`, wie das Gelände-Studio ein Panel über der Welt-Engine): neun Regler
   aus dem Kern (`WOLKEN_REGLER`: Feuchte, Morgen-Temperatur, Erwärmung, Gradient γθ, Absinken, Hebung, Schicht-Decke, Breite, Stunde) über
   der EINEN Hülle (`AnazhHuelle.regler`/`sitzung`), der Tag aus `buehnenTag` (Haufen, Deckung, Basis, Gipfel, Gattung je zwei Stunden), die
   Stunde stellt die Uhr der Welt, die Zeile „Himmel der Welt“ liest `_wolkenAmOrt`. Headless: Standard Cu 1 787 m, Gipfel 16,25 h;
   Feuchte 0,9 → Basis 1 347 m, Gipfel 14,75 h; γθ 8 K/km → kein Haufen (Ci); Front 0,3 um 6 h → As. gate:studio-huelle/-uebergabe/-vertrag GRÜN.

7. Kopf 1 (gezeiten#2) geschoben: `himmel-buch-1` 5cbf2a51d88318bb7b304af37025702ca49d04ec auf main 1b51aec46bbb55b889e6e186ae67c931dfc59ed5 —
   check:statik 0, format:check 0, lint 0 (4 Warnungen, 0 Fehler), stamm-umzug --nach-karte ohne Abweichung, merge-tree 0, vor-schub 16 von 17
   grün (gate:chunk-satz ROT am Container wie main 1b51aec4).
8. Post 21:29 gelesen: der Rauch-Strich über dem Turm steht vorher (421fd930) wie nachher; die RAUCH-Zeile in `gate:post-kette` zeigt auf
   `stamm/siedlung-bewohner.js` `_rauchStoff` (Unterseite 1,86 gegen 4,8–7,2) — nicht meine Zeilen. Meine Prüfungen (GODRAY-WAND, LICHTER)
   stehen ab WIP 58400f44 zuerst im Urteil, damit die Probe sie liest. Der ausbrennende Hang ist die Lichter-Blende (Schritt 5, Probe 58400f44).
9. Front-Sprosse himmel#1 (Zenit 1 346 gegen 3 021 cd/m² um Uhr 0,75, −1,17 EV) — GEMESSEN, das Spiel ist nicht der Täter:
   Monte-Carlo-Strahlungstransport (alle Ordnungen) mit dem Medium des Spiels (ATMO_GESETZ, T 2,84) gibt bei Sonne 12° 1 101 cd/m²
   (Spiel 1 346, +0,29 EV), Preetham 2 968 (−1,43 EV); 20° −1,30 · 30° −1,24 · 45° −1,07 · 60° −0,65 EV. Gegen die MESSUNG (NIST/NBS
   IR 85-3251, Tab. 2, Klarhimmel: Zenit ÷ diffuse Waagrechte 0,118 bei 20–30°, 0,190 bei 30–50°) liegt das Medium des Spiels mit
   0,116 · 0,125 · 0,168 im Band, Preetham mit 0,285 · 0,294 · 0,352 etwa 1 EV darüber (Zotti u. a. 2007: Preetham bei tiefer Sonne
   2–5× zu hell gegenüber der Sonne). Den Zenit auf Preetham zu heben wäre ein Bild-Fehler. Befund und Vorschlag (die Messung selbst als
   Referenz, Soll ±0,3 EV unberührt) in `cloud-post/himmel-buch-1-station/BEGRUENDUNG-himmel1.txt`, die Rechnung `himmel1-zenit-mc.py` —
   der Koordinator entscheidet. Die lokale GPU verliert an main 1b51aec4 ihr WebGPU-Gerät (Device Lost, zweimal): die Zenit-Zeile der
   echten GPU liefert `gate:tag-achse:echt` im Ruf von Kopf 1 (HIMMEL, die größte Abweichung). Dreier `bild:wiese@0.75`: offen — die vier
   WIP-Proben sind verbraucht, der Bogen `tageszeit-licht` trägt kein Klarhimmel-Foto am späten Nachmittag (Sonne 10–15°).

10. Post 21:41 (Kopf 1 am Auge): EIN Ruf am Kopf-Baum geschoben — WIP 4204854075dc86aa0702acbbf018d87abd546a46 trägt den Baum von Kopf 1
   (5cbf2a51) mit `[gpu-probe: bild:kueste@0.5]`. Das Vorher ist NICHT 35f73044: dessen Baum trägt den Gezeit-Schnitt schon (gelaende-core.js,
   stamm/wasser-hydro.js byte-gleich mit Kopf 1) — sein Küsten-Bild ist ein Nachher. Headless gemessen (je Baum `_gezeitStand` +
   `gezeitHubStufe`, Ort kueste, Uhr 0,5, Herbst wie der Messort): zum Bild-Moment main **0,000 m** ↔ Kopf **0,000 m** (Stufe 0, `tagNull` 0) —
   die Hafenzeit legt jede Geburt ins Mittel, wie main; die Wasserlinie im Bildpaar steht am SELBEN Ort, das Bild kann den Schnitt dort nicht
   zeigen, nur „kein Riss, kein trockener Meeresboden“. Der Pegel trennt sich mit der Welt-Uhr: Tag 1 +0,60 ↔ +0,55 · Tag 5 +1,30 ↔ +1,70 ·
   Tag 7 +0,25 ↔ +1,05 · Tag 9,04 −0,40 ↔ +0,55 m (größter Abstand 0,95 m) · Tag 10 −1,35 ↔ −0,75 m; Hochwasser je Tag main 1,25–1,75 m mit
   dem Tief am Tag 7, Kopf mit dem Tief am Tag 11 (die Springflut folgt dem Mond der Saat). Der Bild-Ruf (`bild:<ort>@<uhr>`) stellt nur die Uhr
   des Spielers, nie den Welt-Tag — ein sichtbares Paar braucht Welt-Tag 7–9.
   Buchung: `karte2.planet.wasser.gezeiten#1` ist NICHT gebucht (`meisterkarte-quelle/punkte/stand.json` im Zweig `punkte-maschine`: Punkte 0;
   GTX gehalten, S1 periodeH 12,353 gegen 12,42 ± 2 % ✓; Radeon „Station seit der Messung geändert“) — der Anspruch dieses Kopfs ist #1 zuerst
   (an der Radeon zu messen), #2 erst danach.

11. Probe Kopf 1 (5cbf2a51, Radeon, 2 051 s): gate:tag-achse:echt GRÜN 192 s · gate:wetter-wache GRÜN 109 s · gate:pruefbuehne-licht GRÜN 61 s ·
   bild:gipfel-blick@0.62 ROT 220 s — „Blickziel verdeckt von kamm-krone in 154,31 m · fern-ring 0,4 % < 2,0 %“: eine Krone am Kamm vor dem
   Ziel, nicht die Gezeit (der Pegel zur Geburt ist an beiden Bäumen 0,000 m; der Kopf ändert nur die GEZEIT-Zeilen) — und das Bild zeigt
   die Gezeit nicht (Post 21:41: getauscht gegen bild:kueste@0.5, Ruf 42048540). Die Tag-Achse trägt himmel#1 an der echten GPU: genesis
   Uhr 0,76 Zenit 1 000 cd/m², wiese Uhr 0,24 1 125 cd/m² — der volle Strahlungstransport desselben Mediums bei Sonne 10°: 975 cd/m²
   (+0,04 / +0,21 EV); Preetham 2 801 (−1,49 / −1,32 EV). Befund: `cloud-post/himmel-buch-1-station/BEGRUENDUNG-himmel1.txt`.

12. Warteschlange (21:45 UTC): Probe 58400f44 (Lichter-Blende) läuft an der Radeon, 42048540 (`bild:kueste@0.5`, Kopf-1-Baum) wartet.
   Kopf 2 (Schleier + Lichter-Blende) steht vorgeprüft auf main 1b51aec46bbb55b889e6e186ae67c931dfc59ed5: 6 Dateien (bild-kosten,
   dirigent-takt, bild-schatten, die Lichter-Hunks von bild-himmel, geraetezeit, diag-post-kette) + modul-karte — format:check 0, lint 0
   (4 Warnungen), check:statik 0, stamm-umzug --nach-karte 0 Abweichungen. Er wird erst geschoben, wenn 58400f44 grün ist und der Hang
   unter 23,0 % weiß fällt. Vorab zum Küsten-Bild: 898e3ad2 (derselbe Gezeit-Schnitt) zeigt an kueste@0.5 einen Schilfgürtel vor dem
   Wasser — wasserSatz 1,5 % (< 5 %), bodenSatz 1,4 %, die Wasserlinie hinter dem Schilf. Das Paar zeigt an diesem Messort die Lage der
   Wasserlinie nicht (Pegel zum Bild-Moment ohnehin 0,000 ↔ 0,000 m); der Beweis des Schnitts bleibt die Reihe über die Welt-Tage (Schritt 10).

13. Probe 58400f44 (Radeon, 22:55): gate:tag-achse:echt GRÜN (genesis Zenit 1 000, wiese 1 100 cd/m²) · gate:pruefbuehne-licht GRÜN ·
   bild:dorf@0.34 GRÜN · gate:webgl-probe GRÜN · gate:post-kette ROT, die erste Zeile MEINE: „GODRAY-WAND: die Wand in 20 m gewinnt 1,84
   gegen 3,29 am Himmel (Soll ≤ 0,1 ×)“. Gelesen: der Fehler liegt in MEINER Linse, nicht im Schnitt — der Wand-Streifen (x 0,40–0,45 an
   64 × 48) reichte bis 0,3 Pixel an die Wandkante (0,45); die zeitliche Auflösung zittert jedes Pixel um ½ und ihr Resolve liest die
   Nachbarn, die Kanten-Spalte trägt den Himmel daneben (gerechnet ≈ 1 von 1,84). Das Spiel zeigt den Schnitt am Bild: Turm/Himmel 0,71 → 0,10
   (35f73044 = 58400f44). Linse jetzt: 128 × 96, Kante 0,47, Wand x 0,40–0,44, Himmel x 0,56–0,60 (gleich weit von der Scheibe), ≥ 3,7 Pixel
   Abstand; Selbsttest GRÜN. Lokal nicht messbar (swiftshader: Device Lost in der Bühne).
   KORREKTUR meines Hang-Maßes (Schritt 5): der Ausschnitt 0–720 × 140–700 trug oben links den HIMMEL (86 % weiß) — die „24,6 → 23,0 %“
   waren zum größten Teil Himmel. Mit einer Maske nur des Hangs (unter dem Grat, 14,5 % des Bilds): weiß (größter Kanal ≥ 250)
   **8,5 % → 7,2 %**, Mittel 168 → 126, Zeichnung σ 56 → 67 (421fd930 → 35f73044). Das sind **1,04 % des ganzen Bilds** — unter
   `LICHTER.anteil` 1,7 % (Unreal HighPercent 98,3): die Lichter-Blende schließt nach ihrem eigenen Gesetz nicht, das Bild von 58400f44 ist
   mit dem von 35f73044 gleich (99,5 % der Pixel). Die hellen Flecken sind der helle Stoff auf den der Sonne zugewandten Buckeln
   (Albedo hoch × ≈ 1,8-fache Waagrechte = Zone VIII); das Foto (Bogen tageszeit-licht #10) belichtet auf den Himmel (Boden Luma 30, Spiel 98) —
   eine Kamera, die den Himmel mitzählt, schlösse hier über 1 EV, das ist das Gesetz der Kamera (welt-licht `belichtung`, Halter
   saaten-sitzung-1), nicht meine Zeile. Die Lichter-Blende fällt darum aus Kopf 2 (sie bleibt im WIP, sie ändert dieses Bild nicht).
   Kopf 2 = der Schleier allein: stamm/bild-kosten.js, stamm/dirigent-takt.js, scripts/diag-post-kette.cjs (GODRAY-WAND), auf main 1b51aec4.
   BITTE (Koordinator): EIN Probe-Ruf über dem Budget für den Kopf-2-Baum im WIP, `[gpu-probe: gate:post-kette, bild:dorf@0.34]` — die
   GODRAY-WAND-Zeile mit Abstand zur Kante ist ungemessen; ohne den Ruf steht Kopf 2.

14. Probe 42048540 (Kopf-1-Baum, GTX 1060, 23:50): bild:kueste@0.5 ROT — „kein bodenSatz 1,4 % < 5 % · kein wasserSatz 1,5 % < 5 %“, Luma 103,6,
   Ziel frei 290 m; gate:webgl-probe GRÜN. Das Bild: vor dem Auge der Schilfgürtel (foundry-core `schilf`, 0,9 m über bis 0,6 m unter dem
   Spiegel, 82 m längs des Blicks — die Spec des Messorts nennt ihn selbst: „das Auge sieht das Meer als Band über ihm“), das Meer ein
   heller Streifen am Horizont. Dieselben Zahlen an der Radeon (898e3ad2: 1,4 % · 1,5 %, Luma 103,5) — Paar
   `cloud-post/himmel-buch-1-bild/kueste-0.5-paar.png` (links Radeon/WIP, rechts GTX/Kopf 1; das Band der Wasserlinie Zeilen 520–620
   Luma 90,4 ↔ 90,5). Pegel zur selben Welt-Uhr (Geburt, Uhr 0,5): **vorher main 0,000 m ↔ nachher Kopf 1 0,000 m** (headless je Baum,
   `_gezeitStand` + `gezeitHubStufe`, Schritt 10) — die Wasserlinie steht am selben Ort, kein Riss, kein trockener Meeresboden mit
   Wasser-Kante in der Luft. Ein GPU-Vorher am main fehlt (mein Budget ist verbraucht); das Rot des Orts (Schilf vor dem Wasser) hängt
   nicht am Gezeit-Schnitt: der Pegel ist zum Bild-Moment byte-gleich, der Kopf ändert nur die GEZEIT-Zeilen. Der Schnitt trennt sich erst
   mit dem Welt-Tag (Tag 9,04: −0,40 ↔ +0,55 m) — den Welt-Tag stellt der Bild-Ruf nicht.
   Buchung: gezeiten#1 ist NICHT gebucht (Schritt 10) → Anspruch #1 zuerst, #2 danach.

15. Sammel-Baum (00:20, nach „Vollgas bis 98 %“ und „Kein Vorprüf-Kopf bis W10 heil“): main cc9b0ed349cb6876f7d92ceed83b88d68a0ea7d1
   in den WIP gemischt (ein Konflikt: die Kern-Reihe in index.html, die Wolken-Zeilen auf die Version 18.546.486 gehoben). Der WIP trägt
   jetzt GENAU den kommenden Sammel-Kopf: Gezeit (Kopf 1) · das Wolken-Buch mit dem Anschluss `_wolkenAmOrt` → `cloudCover` und der
   Bühne `worlds/wolken/` · der Schleier (Kopf 2: `luftVorFlaeche` im Godray). Die Lichter-Blende ist aus dem Baum genommen
   (bild-schatten.js und spec/uhr/geraetezeit.json byte-gleich main, 0 Treffer „lichter“ in stamm/ und der Modul-Karte) — sie schloss
   nach ihrem eigenen Gesetz nie (Hang 1,04 % < 1,7 %, Schritt 13). Stamm-Umzug 0 Abweichungen, format 0, lint 0 Fehler.
   Ruf dieses WIP: gate:post-kette (die GODRAY-WAND-Linse nach dem Kanten-Schnitt, 128 × 96) und EIN Bild `bild:dorf@0.62` — der Nachmittag
   der Haufen (Gipfel 14–17 h) über dem Dorf, an dem der Schleier lag. Kopf 2 wird nicht geschoben; der nächste Kopf sammelt
   Gezeit + Wolke + Schleier (drei Merkmale), sobald „W10 heil“ steht. `npm run check:statik` auf dem Sammel-Baum: Exit 0.

16. Der Stations-Kandidat S3 der Wolke lag nur in meinem Arbeitsordner: `cloud-post/himmel-buch-1-station/k2-planet.diff` trug bis hier NUR die
   Hunks der Gezeit (GZ S2). Jetzt neu gezogen gegen die frische Station
   (meisterkarte-quelle/punkte/stationen/k2-planet.js, Zweig `punkte-maschine`, oben um Zeile 7302 seit meinem Stand geändert): 6 Hunks — GZ S2 und WO S3, `node --check` grün. Die Begründungen
   stehen je Sprosse (BEGRUENDUNG-gezeiten2/-wolken3/-sternhimmel2/-himmel1.txt), BEGRUENDUNG.txt ist ihr Verzeichnis, jede trägt die
   Zeile, die der Richter nach dem Setzen zeigen soll. ANSPRUCH.txt: gezeiten#1 (Radeon-Messung offen), gezeiten#2.
   Die nächste Sprosse der Gezeit-Leiter, gezeiten#3 („Hub gegen Resonanz-Vorhersage ±30 %“, „≥ 1 Bucht > 8 m je 10⁴ km² Küste“,
   20 Küsten, 5 Saaten), gemessen gegen ihr eigenes Band (Viertelwellen-Resonanz, Garrett 1972: A/A₀ = 1/cos(kL), k = ω/√(g h),
   M2 12,42 h): die Bucht der Welt (10,6 km, ≤ 20 m) verstärkt 1,006-fach, eine Bucht von 20 km 1,02-fach. 8 m Hub aus 3,01 m
   verlangen kL = 1,19 — eine Bucht von 118 km Länge bei 20 m Tiefe (187 km bei 50 m). Die Welt trägt keine solche Bucht; der Hub-Teil
   der Sprosse steht am Gelände der Küsten (Halter gelaende-kern-1), nicht am Gesetz der Gezeit — sie ist mit dem heutigen Gelände
   nicht erzeugbar. Offen, mit Grund und Zahl.
17. Post 00:55 (Bild 42048540, Küste 0,5: „die Wiese leuchtet orange unter geschlossenem Grau“). Täter am Namen: nicht das Licht
   (Direkt-Anteil unter bewölkt (1 − 0,74)³ = 1,8 %, der Himmel neutral), sondern die Tönung des Jahrs. Das Welt-Gras ist Sommer
   gebacken und trug im Herbst JEDE Ecke × uSeasonMul (2,23 · 0,92 · 0,875 = SAISON_GESETZ Herbst `ti` ÷ `bau`, gerechnet für das
   grüne Laub) — auch die Ähre (0xc8b27a) und das Stroh: Albedo der Ähre R 1,48 (> 1, sRGB 255·182·122, R/B 7,6), das Stroh
   0,80 · 0,25 · 0,11 (R/B 7,6). Das Studio tönt die Ähre nie (es backt die Wiese im Jahr neu, `seedTan` bleibt).
   Schnitt an der Wurzel: SAISON_GESETZ trägt das tote Glied `stroh` (0xc8b27a, `seedCol` und `seedTan` lesen es); die Welt tönt
   nur den GRÜNEN Anteil einer Ecke — `AnazhRealm._saisonTon` entmischt die lineare Farbe in grün (`bau`) und tot (`stroh`) nach
   kleinsten Quadraten (die GV/NPV-Entmischung der Fernerkundung, Roberts u. a. 1993; Asner & Heidebrecht 2002) und tönt
   c + α · bau ⊙ (mul − 1). Das Sommer-Laub (c = s · bau) bleibt GENAU c ⊙ mul (Fehler 4·10⁻¹⁷), die Ähre steht im Herbst bei
   0,664 · 0,512 · 0,224 (R/B 3,0), das halb trockene Blatt 0,26 · 0,21 · 0,08 statt 0,52 · 0,20 · 0,07. EIN Anschluss: der Gras-Stoff
   (`_foundryTreeMaterial`, kind grass). Linse: gate:season-meadow F8 „die Wiese tönt nur ihr Grün“, Selbst-Tests 14–16 (jede Ecke
   × mul · Stoff ohne Gesetz · Ähre als Literal) feuern ROT, die Wand grün in 11 s. Ruf am WIP: `bild:kueste@0.5`.
   Das schraffierte Viereck (x 1390 / y 440): ein Schilfblatt (Art „boden“ der Nah-Streu), in einem Dither-Saum stehen geblieben —
   dasselbe Interleaved-Gradient-Rauschen (`_ditherIGN`) trägt die Kamera-Durchsicht (`_durchsichtGewicht`) und die Stufen-Blende;
   welche von beiden am Ort greift, misst der nächste Schritt.
18. Das Viereck gemessen und gefällt. Pixel bimodal 90 · 75 · 67 oder 106 · 95 · 89 (Luma 69–107 gegen Himmel 137–143), durch das
   Nachbarblatt der Himmel: zwei Schilfblätter zu je halber Deckung, 2,0–2,6 m vor dem Auge — im Saum der Nah-Kugel der Art „boden“
   (`bodenM` 2,0 m + `saumM` 0,6 m), die Kamera-Durchsicht sticht dort gegen das Rauschen aus, und am Blatt im Wind mittelt die
   zeitliche Auflösung das Muster nie (die Stufen-Blende trägt die wiegende Streu nicht: `xfade` aus für `wiegen`).
   Schnitt: die Nah-Streu maskiert nicht mehr, sie WEICHT in der Gestalt — `_streuWeicht` legt jede Ecke um den Fuß der Instanz auf
   p · w (w die EINE Formel `_durchsichtGewicht` an der Ecke in der Welt, `uKamNah.z`); der Stoff trägt `userData.durchsicht`
   „boden“, das Fadenkreuz (`_durchsichtSteht`) und die Linse (`scripts/lib/kamera-nah.cjs`: dieselbe Weiche je Ecke) lesen sie; die
   wiegende Streu wirft nie (`wurf: !wiegt`). Laub und Rinde der Bäume dithern weiter (ein Baum fällt nicht auf seinen Fuß) —
   OFFEN mit Grund: ob ihr Saum am Blatt im Wind ebenso schraffiert, nennt erst ein Bild mit Krone im Saum (Messname
   `kamera-laub K1 Streu-Raster`, Klasse Laub noch ohne Zeile).
   Linse (Familie gate:kamera-laub K1, „Streu-Raster“): jeder Stoff mit `|wiegt` im Schlüssel trägt keinen `maskNode` und weicht;
   der Schmuggel legt die Laub-Maske auf einen und muss ihn nennen; Selbst-Tests 3 neue Fälle grün (32 s). Vorher (Stamm ohne
   Schnitt, dieselbe Linse): ROT „2 von 2 wiegenden Stoffen stechen im Saum aus (foliage…|wiegt|jahr, bark…|wiegt)“; nachher GRÜN
   0 von 2, Schmuggel genannt, Nah-Deckung an Ankunft · Ufer · Lichtung · Hang 0,00 % (1 920 Stellungen), Lauf 77 s.
   `diag-ankunft` zählt den weichenden Stoff als Stoff MIT Durchsicht (positionNode, keine Maske).
19. Probe 63b1c8fd (Radeon 890M, 01:14, `bild:kueste@0.5`, Gras-Schnitt ohne Schilf-Schnitt): die Wiese steht grün und strohfarben
   unter dem Grau, das Orange ist fort; das Schilf-Viereck (x 1390 / y 440) steht noch — sein Schnitt liegt erst in aea21f39 (Ruf
   `bild:kueste@0.5` in der Schlange). ROT bleibt die Abnahme „bodenSatz 1,4 % · wasserSatz 1,5 % < 5 %“ — wie an 42048540 vor dem
   Schnitt: die Kamera steht in hohem Gras, Boden und Wasser deckt die Wiese (Bühne, kein Licht-Täter).
20. Der Turm-Schleier (Post 01:07, OMEN am main 6fe56b14, Dorf 0,34) — derselbe Ort an meinem Schleier-Schnitt (`luftVorFlaeche`,
   35f73044, Radeon): Turm Luma 91,0 (σ 49,5) → 19,7 (σ 7,1); Turm links ÷ rechts 2,02 → 1,14 (Sonnen- gegen Schattenseite, kein
   Schleier); Haus links 155,7 → 29,2; Himmel links ÷ rechts in beiden 243 ÷ 196 (der Verlauf zur Sonne, unverändert). Keine
   senkrechte Kante im Himmel: am Turm trägt der Schacht 1 − e^{−τ} der Luft vor ihm (60 m: 1,2 %). Der Schnitt sitzt im Sammel-
   Baum (`stamm/bild-kosten.js` `luftVorFlaeche`); das Bild am Sammel-Baum nach dem Merge 6fe56b14 ruft der nächste WIP
   (`bild:dorf@0.34`), sobald die Schlange aea21f39 trägt (Post 00:48: zwei Bild-Rufe einer Bahn — der ältere fällt).
21. Probe 3096dc39 (gate:post-kette, Dorf 0,62) ausgewertet: drei Verletzungen — RAUCH Unterseite 1,86 (4,8–7,2), RAUCH Höhe ÷
   Breite 1,625 (1,7–2,3), GODRAY-LAGE Marsch 0,5/0,368 ↔ Scheibe 0,486/0,239. GODRAY-WAND (128 × 96) steht nicht unter ihnen: an
   der GPU GRÜN. RAUCH ist das Gesetz von siedlung-bewohner (Post 21:29: am main vorher wie nachher); GODRAY-LAGE ist der Finder
   wie am main (`cloud-post/sonnenbahn.md` §3: main misst 0,501/0,419, Fund beim Koordinator) — keins davon trägt mein Diff.
22. Probe aea21f39 (GTX 1050, 01:29, `bild:kueste@0.5`): das Viereck x 1390 / y 440 ist fort. Neuer Täter meines Schnitts: ein
   brauner Keil über x 1200–1450 / y 630–1080 — das Gewicht je ECKE zog die nahe Schilf-Pflanze zum Fuß, die ferne Ecke stand, das
   Dreieck dazwischen spannte sich. Schnitt: das Gewicht ist EINES je Pflanze (`AnazhRealm._streuWeichGewicht`: die Formel am
   Punkt ihrer Achse nächst dem Auge, q = Fuß + â · max(0, (E − Fuß) · â)) — die Pflanze schrumpft gleichförmig um ihren Fuß. Der
   Stoff (`_streuWeicht`), das Fadenkreuz (`_durchsichtSteht`, Fuß und Achse aus Objekt × Instanz) und die Linse
   (`scripts/lib/kamera-nah.cjs`) rechnen über dieselbe Funktion.
   Linse gate:kamera-laub K1 „Streu-Gestalt“: der echte TSL-Graph von `_streuWeicht` skaliert die Ecke mit einem Gewicht, das die
   Ecke nie liest (r184 hüllt Operatoren in VarNode: die Linse liest durch). Vorher (Stamm aea21f39, dieselbe Linse): ROT „das
   Weichen liest die Ecke im Gewicht (die Pflanze spannt sich zum Keil)“; nachher GRÜN, Schmuggel (Gewicht je Ecke) genannt,
   Nah-Deckung 0,00 % an vier Orten, 77 s; Selbst-Tests 2 neue Fälle grün. Ruf am WIP: `bild:kueste@0.5`; `bild:dorf@0.34` folgt.
23. Probe 2b5df04d (Radeon 890M, 02:14, `bild:kueste@0.5`): der Keil ist fort, die nahe Schilf-Pflanze (x 1100–1550) steht ganz —
   geschlossene Blätter, keine Schraffur, keine Streckung; das Viereck x 1390 / y 440 bleibt fort. ROT nur die Abnahme „bodenSatz
   1,4 % · wasserSatz 1,5 % < 5 %“ wie in allen vier Proben des Orts (die Kamera steht im hohen Gras). Die Reihe am selben Ort:
   42048540 Wiese orange + Viereck → 63b1c8fd Wiese grün + Viereck → aea21f39 Viereck fort + Keil → 2b5df04d beides fort. Ruf an
   diesem WIP: `bild:dorf@0.34` (der Turm am Sammel-Baum nach dem Merge 6fe56b14).
24. Probe e6b0b026 (GTX 1050, 02:47, `bild:dorf@0.34`, Sammel-Baum auf main 6fe56b14): GRÜN — „ABNAHME GRÜN · bauSatz 17,1 %“.
   Turm Luma 19,9 (σ 7,1), links ÷ rechts 1,14, Himmel 241 ÷ 196 — auf ±0,2 wie 35f73044 vor dem Merge; am main 6fe56b14 (OMEN)
   91,0 (σ 49,5) und 2,02. Der Turm steht rechts wie links gleich klar, keine senkrechte Kante im Himmel (Merkmal Post 01:07).
   Drei sichtbare Merkmale für den Sammel-Kopf stehen im Bild: Gras unter der Decke ohne Orange (Küste-Reihe), die Nah-Streu weicht
   als ganze Pflanze (2b5df04d), der Turm ohne Schleier (e6b0b026). Der Kopf wartet auf „W10 heil“.

25. Vor-Schub am Sammel-Baum (Kopf-Baum auf main 6fe56b14): format:check · prettier · lint (0 Fehler) · stamm-umzug
   (0 Abweichungen) grün; check:statik ROT an `gate:source-probes` „QUELLTEXT-WAND: scripts/diag-season-meadow.cjs:133 liest
   Quelltext (datei 1 > 0)“ — F8 las foundry-core.js mit readFileSync. Geschnitten: F8 reicht die Wandlung `o.kern` an
   `stammLib.fehlt` (der Helfer liest die Datei selbst); gate:source-probes GRÜN (136 Absenzen über den Helfer), die Jahres-Linse
   GRÜN, Selbsttest 16 „Ähre als Literal → F8 rot“ feuert weiter. check:statik läuft am Kopf-Baum neu; der Kopf wartet auf „W10 heil“.

26. Vor-Schub am Kopf-Baum (main 6fe56b14) GRÜN: check:statik Exit 1 → 0 (zweiter Täter: der Stoff-Wand-Selbsttest
   „Null-Knoten (Bauer)“ suchte seinen Anker im alten Leib von `_kameraDurchsichtNode`, fehltAnker 1 → 0 nach dem Umzug auf den
   neuen Leib; 15 Schmuggel je Art feuern). format:check · prettier · lint (0 Fehler) · stamm-umzug (0) grün. Briefkasten 03:25: kein
   „W10 heil“ — der Kopf wartet. Schub-Entscheid: der Sammel-Kopf ersetzt Kopf 1 5cbf2a51 (nicht in main) mit
   `--force-with-lease=himmel-buch-1:5cbf2a51…` nach der Wellen-Regel „main per Rebase UNTER den einen Commit“; bewegt sich der
   Zweig ohne mich, verweigert die Lease und es gilt `himmel-buch-1-alt`.

27. Briefkasten 03:56: kein „W10 heil“, kein neuer Abschnitt; main 6fe56b14 und Kopf 1 5cbf2a51 unbewegt. Der Kopf-Baum (Vor-Schub grün,
   Schritt 26) wartet.

28. Post 05:18 „main 9cc72f3e — sammelt auf diesem main“: der Kopf-Baum zieht von 6fe56b14 auf 9cc72f3e (Rebase; EIN Konflikt in
   `index.html`, die Versions-Marke 487 → 488 an `wolken-core.js` und `worlds/wolken/studio.js`), der WIP mischt 9cc72f3e ein.
   Kopf-Baum 41 Dateien +1 888/−110 (dazu die zwei Bild-Tafeln unter `cloud-post/himmel-buch-1-bild/`), byte-gleich mit dem WIP.
   Vor-Schub am neuen Baum GRÜN: lint (0 Fehler) · format:check · stamm-umzug · check:statik (Exit 0). W10 ist laut Post weiter
   geerbt rot (Wurzel haus-gang-1 2990d6ed in der Kette); der Kopf wartet auf „W10 heil“.

29. Post 06:04 „Schiebt jetzt“: Kopf 2 geschoben — `himmel-buch-1` 1e433554cb7a71c0437fc73ca24da3f0068b44d0 auf main
   9cc72f3e55806bb06b32d0ad8a4d1929460f91f5, EIN Commit (41 Dateien +1 888/−110), ersetzt Kopf 1 5cbf2a51 mit
   `--force-with-lease=himmel-buch-1:5cbf2a51…` (die Lease hielt: der Zweig stand auf meinem Kopf 1). Ruf
   `[gpu-probe: gate:tag-achse:echt, gate:wetter-wache, gate:pruefbuehne-licht, bild:kueste@0.5] [ci voll]`. vor-schub 28 Befehle grün:
   lint (0 Fehler) · format:check · prettier · check:statik · stamm-umzug --nach-karte · merge-tree (Exit 0) · 22 Selbst-Tests nach R6
   an den berührten Dateien (R6 weckt 117: `cores.manifest.json` ist Laufzeit-Byte — die übrigen 95 fährt die Batterie). Anspruch
   gezeiten#1 und gezeiten#2; wolken#3, sternhimmel#2, himmel#1 stehen ROT im Rumpf mit Grund.

30. Automat 06:15: Kopf 2 angenommen, Wände grün, Lauf 46815168533. Stand 05:25 UTC: 4 Jobs grün, 1 rot — `voll 16/18`
   „Mehrspieler-Wand“ (gate:mp-sync (e) Reload: „boden VERSCHIEDEN — 12 von 100 Edit-Stellen anders“). Das ist die Wand, die die Post
   06:04 beim Namen als geerbt nennt („Mehrspieler-Wand (voll 16/18) würfelt bis zur Landung von haus-gang-1“) — der Kopf fasst weder
   Netz noch Speicher noch Edit-Boden an; kein heilender Kopf 3 von mir. Der Rest der Batterie läuft.

31. GEERBT — Probe 1e433554 (GTX 1050, 06:31): tag-achse:echt · wetter-wache · pruefbuehne-licht · webgl-probe GRÜN; ROT allein
   `bild:kueste@0.5` „ABNAHME ROT · bodenSatz 1,4 % < 5 % · wasserSatz 1,5 % < 5 %“, Ziel frei 290 m, Luma 101,7. Gegen-Lauf: der
   Baum main + Gezeit allein (Kopf 1 5cbf2a51, Probe 42048540 GTX 1060, 23:50): **1,4 % · 1,5 %**, Ziel frei 290 m, Luma 103,6 — und
   der Pegel zum Bild-Moment ist an main und an Kopf 1 0,000 m (Schritt 10), also zeigt 42048540 das Bild von main an diesem Ort; ebenso
   898e3ad2 (Radeon) 1,4 % · 1,5 %. Die Zahl steht in JEDER der sechs Proben des Orts gleich (42048540 → 63b1c8fd → aea21f39 → 2b5df04d →
   1e433554): die Kamera steht im hohen Gras (der Schilfgürtel, den die Spec des Messorts selbst nennt) — die Bühne, nicht dieser Kopf.
   Das Bild selbst zeigt die Merkmale des Kopfs (Wiese ohne Orange, Schilf ohne Viereck und Keil). Kein Kopf 3: es gibt keine eigene
   rote Zeile zu heilen; Batterie Stand 05:32: 15 grün, 1 rot geerbt (voll 16/18 Mehrspieler-Wand), 6 laufen.

32. Post 06:40: Kopf 3 da0c76a3db1c1fc30b659e3abc215897e47ba53e vom Koordinator auf `himmel-buch-1` geschoben (derselbe Baum wie
   Kopf 2, Ruf ohne `bild:kueste@0.5`; Elter 1e433554) — angesagt, also keine fremde Sitzung: der Kopf-Baum steht auf da0c76a3, an
   diesem Kopf ändere ich nichts bis „gestempelt“ oder ein eigenes Rot. Batterie 46815168533 (Kopf 2): 21 grün, 1 rot geerbt (voll 16/18).
   BEFUND Küste (Post 06:40 „die Inhalts-Zeile der Szene kueste passt nicht zu ihrer Kamera“) — die Wurzel gelesen: das Gesetz des
   Schilfs (foundry-core.js:783 `schilf.ufer` [−0,6, −0,3, 0,3, 0,9] m über dem Spiegel, Hang ≤ 0,5) legt es auf jeden Ufer-Streifen
   bis 0,9 m über dem Wasser; der Messort sucht den Spieler „0,2–0,8 m über dem Meer“ (Haushalt `kueste`, Spieler 0,61 m darüber) —
   die Kamera steht nach dem Gesetz IM Schilf-Band, am flachen Watt (0–2°) reicht es Dutzende Meter längs des Blicks (die Spec: 82 m).
   Der Finder (`scripts/lib/welt-orte.cjs` `belegMessen`/`belegSicht`) zählt in `imBlick` nur Kronen, die Boden-Schicht nicht (sein
   eigener Kommentar nennt den Schilf-Gürtel). Der Schnitt säße am Finder: die Sicht zählt das Ufer-Band des Schilfs aus dem EINEN
   Gesetz (foundry-core `schilf.ufer`) längs des Blicks, der Ort wird neu gefunden (Spieler über 0,9 m oder Blick über ein Ufer ohne
   Band) — das `imBild`-Soll (≥ 5 % Boden, ≥ 5 % Wasser) bleibt unberührt. Halter des Messorts: messort-zeit (spec/profiband); der
   Koordinator nennt es „für später“, kein Schnitt in Kopf 3.

33. Probe Kopf 3 da0c76a3 (Radeon 890M, 06:59): GRÜN in 1 202 s — gate:tag-achse:echt GRÜN 261 s · gate:wetter-wache GRÜN 166 s ·
   gate:pruefbuehne-licht GRÜN · gate:webgl-probe GRÜN. Automat 06:41: Wände grün, die Stempel-Kette läuft; kein eigenes Rot. Wartezimmer.

34. Wartezimmer 06:34 UTC: Code-Check Kopf 3 (Lauf 46818709985) 7 grün · 0 rot · 3 laufen · 11 in der Schlange; GPU-Probe GRÜN
   (46818709987). Kein neuer Abschnitt im Briefkasten; main 9cc72f3e, Kopf da0c76a3 unbewegt.

35. Post 07:59 gelesen (W10 zuerst; WIP-Schübe ohne Code-Check; die Mehrspieler-Wand ist echt, Heil-Kopf mp-folge-3). Gezählt: von
   meinen WIP-Schüben seit 04:29 fuhr EINER einen Code-Check — der Merge 98c6ccfa (main 9cc72f3e in den WIP, die Standard-Merge-Zeile ohne
   `[skip ci]`, Lauf grün); die sechs danach (f2548fd8 … 4bc926da) fuhren keinen. Ab jetzt trägt auch jeder Merge in den WIP `[skip ci]`.
   Kopf 3 da0c76a3 (Code-Check 46818709985, 07:04): 10 grün · 0 rot · 11 offen; Probe GRÜN. Kein eigenes Rot offen.

36. Wartezimmer 07:38 UTC: Code-Check Kopf 3 (46818709985) 17 grün · 0 rot · 4 laufen (die Mehrspieler-Wand voll 16/18 darunter);
   Probe GRÜN. Kein neuer Abschnitt; main 9cc72f3e, Kopf da0c76a3 unbewegt.

37. 08:52 (Post) Kopf 3 da0c76a3 GESTEMPELT, fährt im Zug; main noch 9cc72f3e. Kopf 4 begonnen — der Messort kueste (Post 08:52:
   „Schnitt am Messort, nicht am Soll“). Wurzel gelesen: das Ufer-Band des Schilfs (foundry-core `placement.boden.schilf`, ufer
   −0,6…0,9 m) gilt am Meer wie am See (stamm `_nahStreuBodenGewicht`), der Halm ist 1,5–2,9 m hoch (foundry-core
   `deriveParamsWaldboden` reed × skala), das Auge 1,7 m. Am Ort −215,7/10 555,3 (0,61 m über dem Meer) stand die Kamera IM Band:
   Gewicht 0,47 am Spieler, 20,1 Halme im Gang zum Meer (55 m Gürtel); `imBlick` zählte nur Kronen.
   Geschnitten: der Beleg misst das Schilf mit DEM Leser der Nah-Streu (`belegMessen` → `schilfAuge`, `schilf`; die Kerne aus dem
   Reich des Wirts, Seite wie vm), `belegUrteil` nennt „die Kamera steht im Schilf-Band“ ROT; Selbsttest S20c „die Küste im
   Schilf-Band → rot“ — ohne die Linse ROT („die Wand ist vakuös“, Exit 1), mit ihr 62/62 grün; gate:profiband H1 am alten Ort ROT
   beim Namen, am neuen grün. Der Ort neu: −1 090,7/11 605,3, Blick 290 m nach Osten, 5,37 m über dem Meer, Wasser in 159 m, Hang
   1,935°, 0 Kronen, Kamera außerhalb des Bands (Gewicht 0), 13 Halme im Gang; imBild (5 % / 5 %) unberührt.
   BEFUND an den Koordinator (gemessen, Suche ±1,5 km Raster 25 m, 16 Richtungen, 1 975 Watt-Blicke): an JEDEM Watt (Hang ≤ 2°)
   liegt der Gürtel zwischen Auge und Meer (min. 8,8 Halme im Gang), das Meer zeigt sich erst über den Halmen (2,16 m im Mittel)
   — höchstens 1,85° unter dem Horizont (der neue Ort 1,77°), bei 75° Sichtfeld ≈ 2,4 % des Bilds. Die Inhalts-Zeile wasserSatz
   ≥ 5 % ist an einem Watt mit Schilf am Meer geometrisch nicht erreichbar; der Ort macht die Kamera frei, nicht das Meer. Die
   Wurzel liegt im Gesetz des Schilfs am Meer (Phragmites steht im Süß- und Brackwasser; die offene Wattfläche der Nordsee trägt
   keinen Röhricht-Gürtel) — Halter phyto-core `bodenGewicht` ist landmarken-9, die Zeile in foundry-core; kein Schnitt dieser
   Bahn ohne Wort des Koordinators. Darum noch kein Kopf 4 mit `bild:kueste@0.5`: er fiele vorhersagbar an wasserSatz.
   Vor-Schub läuft: R6 weckt 117 Selbst-Tests (welt-orte.cjs liest jede Welt-Linse), Lauf mit Deckel 240 s je Befehl.

38. 09:37 (alle.md) ORDNUNG gelesen: WIP gesichert, kein Vorprüf-Kopf bis W10 und mp-folge-3 am main; Übergabe-Zeilen oben. Kopf 3 in
   main e524140b. Vor-Schub Kopf 4 auf e524140b: R6 weckt 117 (welt-orte.cjs), parallel 95 grün; die übrigen 22 (Port-Kollision
   127.0.0.1:4392 im Parallel-Lauf, 240-s-Deckel, swiftshader unter Last) seriell: 5 von 5 grün bisher. Werkzeuge der Sitzung in
   `cloud-post/himmel-buch-1-werkzeug/` (Schilf-Suche samt Lauf ±1,5 km, R6-Liste, Kopf-Vorlage).

39. 09:50 (alle.md) „rotes main zuerst“ gelesen: kein Vorprüf-Kopf bis „beide Wände heil“. Der Bild-Ruf aus dem WIP (`bild:kueste@0.5`
   am neuen Ort, Vorhersage wasserSatz ≈ 2,4 %) bleibt ungeschoben: `[skip ci]` überspringt auch `.github/workflows/gpu-probe.yml`
   (push-Auslöser), und ohne `[skip ci]` fährt `check.yml` den Code-Check (Bedingung Zeile 64 überspringt nur `Abgabe ` auf `w2*`) —
   ein Ruf ohne Code-Check ist mit den Werkflüssen dieses Stands nicht möglich; er wartet auf das Wort des Koordinators.

40. 10:42 Vor-Schub Kopf 4 (auf main e524140b, seriell): 100 + 8 grün. `diag-koerper-stand --selftest` ROT (5: K7 Aufbau 409 Büschel /
   42 Pflanzen, K8 streu wiese p95 3,3 cm, zwei Selbsttests blind) — GEERBT: derselbe Lauf am reinen main e524140b gleich ROT (5, dieselben
   Zahlen, 9 min). `diag-persistence --selftest` und `diag-kreatur-takt --teil=2/5` laufen hier über 900 s (kein Rot im Protokoll), die
   Batterie fährt sie. 10 Befehle laufen noch seriell. Post: nichts Neues, main e524140b.

41. 11:29 main ea518a25 (W10 haus-gang-1 Kopf 2 gelandet); mp-folge-3 noch nicht. Vor-Schub Kopf 4 (Baum auf e524140b, seriell): 110 grün.
   GEERBT: `diag-kreatur-takt --teil=4/5` „1 Probe(n) im Grund verletzt“ — am reinen main ea518a25 gleich ROT (Exit 1, derselbe Satz);
   `diag-haus-welt --teil=1/2` ROT an „W10 Spielgang“ — die Wand, die haus-gang-1 Kopf 2 heilt (der Baum steht vor ihrer Landung).
   Kopf 4 setzt nach „beide Wände heil“ auf den dann neuen main auf und fährt die Reste dort neu. 6 Befehle laufen noch.

42. 12:13 Wartezimmer: kein neuer Abschnitt seit 09:50, main ea518a25 (mp-folge-3 nicht gelandet). Der serielle Vor-Schub-Lauf hielt
   2 h (Deckel der Sitzung): 110 grün, 3 geerbt rot (koerper-stand · kreatur-takt 4/5 · haus-welt 1/2), 7 ungelaufen (haus-welt 2/2,
   klang-zensus, kreatur-takt 1/5, mensch-anatomie, portal-konformanz, pruefbuehne --licht, studio-begehen) — sie fahren auf dem
   main nach „beide Wände heil“, unmittelbar vor Kopf 4.

43. 12:21 Post: W10 heil am main ea518a25; WIP auf main gehoben (Merge 028d5c4, index.html vom main). `gate:haus-welt` im WIP
   gestartet, zum Kontowechsel noch laufend (Ergebnis offen, Log nicht übernommen — das nächste Konto fährt es einmal neu).
   Nächste Sprosse laut Koordinator: himmel#1 S1 „Leser fehlt“. Kontowechsel auf Zuruf des Schöpfers: WIP gesichert.

Status: ZWISCHENSTAND · Karte 2 gebucht 181 von 1 718
