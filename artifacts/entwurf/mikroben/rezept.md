# mikroben — Grand Prismatic Spring, Yellowstone (Foto 2013, Luftblick NO über das Becken)

## 1 · Was Mikroben zu Mikroben macht
Thermophile Matten zeigen eine Temperatur als Farbe: das 87 °C heiße Wasser kühlt auf dem Weg nach außen ab, und jede Isotherme trägt eine eigene Lebensgemeinschaft. Über ~73 °C ist der Grund blau und leer, darunter folgen gelb, orange, rost, braun und oliv.

## 2 · Gesetze, gereiht nach ihrem Anteil am Bild
1. `mattenFarbe(T)` (~35 %): eine Leiter über T. Blank > T_photo_max 73 °C (Brock 1967: Grenze der Photosynthese 73–75 °C) · gelb 64–69 (Synechococcus) · orange 47–58 · rost 36–47 · braun 26–36 · oliv < 26 (Chloroflexus/Phormidium). Mehr Licht hebt den Anteil der Carotinoide. Pro Pixel 1 Mix-Kette, ≈ 0,4 ms.
2. `abkuehlung(T0,Ta,s,q0,h,Ls)` (~20 %): T = Ta + (T0−Ta)·exp(−(Ls/L0)(e^{s/Ls}−1)), L0 = ρc·q0/h. Die Wasserschicht verliert Wärme an der Oberfläche und Wasser durch Versickerung (Ls = 140 m). Gilt mit Kontinuität Σq·dl = Q (Q 2 120 l/min, Fournier/NPS 4 000–2 000 l/min). In der CPU, 1 Aufruf je Gitterpunkt.
3. `waermeUebergang(p,Tw)` (~10 %, steuert 2): h = McAdams-Konvektion 5,7+3,8·u + Bowen-Verdunstung über `dampfdruck` (Tetens 0,6108·e^{17,27T/(T+237,3)} kPa) + Strahlung. Wind log-Profil bis 0,1 m. Ergibt h = 99 W/m²K, Literatur 50–300. CPU, 0 ms im Bild.
4. `wasserFarbe(tief,Tb)` (~12 %): Beer-Lambert mit Wasser-Absorption a = (0,34 · 0,0565 · 0,0092)/m (Pope & Fry 1997: Rot erlischt in 1,47 m) + Rückstreuung durch kolloidale Kieselsäure ∝ λ⁻⁴ (kolloid 0,022/m). Darunter liegt `mattenFarbe` des Grundes. ≈ 0,3 ms.
5. `finger` + `lappenGewicht` (~10 %): am Rand fließt das Wasser als Film, weiter außen konzentriert es sich in Rinnen (fing⁴/Mittel, ab 2 m Abstand bis 30 m). Der Spiegel liegt auf dem tiefsten Randpunkt (Überlauf). Die Faser der Matte läuft in Fließkoordinaten (Bogen u, Abstand s).
6. `kiefernHoehe` (~8 %): Chapman-Richards H = 1,3+(H_max−1,3)(1−e^{−k·a})^c. Ein Astquirl je Jahrestrieb, Nadeln an den letzten 5 Trieben. Nach dem Feuer von 1988 sind die Bäume 25 Jahre alt: 9,3 m (Turner et al. 2004: 3–10 m).
7. `himmel` + `sonnenstand` (~5 %): Rayleigh+Mie, equirect, dient als Hintergrund und Umgebungslicht. Sonnenstand nach Cooper: 21.6., 13:12 → 64° (Mittag 68,9°). 1 Textur, 0 ms je Bild.
8. Sichtbarkeit des Dampfs aus dem Sättigungsdefizit (~3 %): Winter 0,99 gegen Sommer 0,22. 487 Sprites.

## 3 · Formen und Parameter (Erde · andere Welten)
- Erde: alkalisch-chloridische Quelle auf Sinterterrasse. Vorkommen Yellowstone ~10 000 thermale Merkmale, Taupo (NZ), Island, El Tatio (Chile). Auf dem Mars: Sinter von Columbia Hills (Spirit 2007), dort ohne Matten.
- `T_quelle` 70–95 °C (NPS Messung 63–87) · Wert 87 · hängt an der Tiefe und am Siedepunkt in 2 200 m (92,8 °C) · ändert die Breite der blauen Zone.
- `T_photo_max` 70–75 °C (Brock 1967) · 73 · Gesetz 1 · ändert das Blau→Gelb.
- `Q` 500–4 000 l/min (NPS) · 2 120 · Gesetz 2 über L0 · ändert die Rinnenlänge.
- `R` 35–60 m (Becken 110×90 m) · 55 · elliptik 0,84 · tiefe 49 m (NPS 37–49).
- `T_luft` −30…30 °C · 21 · `feuchte` 0,2–0,9 · 0,38 · `wind` 0–10 m/s · 3,2 aus 240° · Gesetz 3 und Dampf.
- `versickerung` 50–400 m · 140 · Gesetz 2 · `q_film` 1e-5–5e-5 m²/s · 2,2e-5 · Filmgrenze für Nässe.
- `kolloid` 0–0,05/m · 0,022 · Gesetz 4 · ändert Türkis gegen Tiefblau.
- `jahreSeitFeuer` 0–120 · 25 · `H_max` 15–30 m · 23 · `k_wuchs` 0,024 · `c_wuchs` 1,25 · Gesetz 6.
- `breite` 44,525° · `tag` 172 · `stunde` 13,2 · Gesetz 7 · `besucher` 0–300 · 85.
- Zeitskalen: Farbe der Matte Tage bis Wochen (folgt der Temperatur) · Rinnen wandern über Jahre (`wanderung` 0,03) · Sinter wächst ~1 mm/a · Wald nach Feuer über Jahrzehnte.

## 4 · Kosten der Szene (1 500×1 000, AMD Radeon, Gerät geteilt, WebGPU)
- Ganz: 8,56 M Dreiecke · 49 Aufrufe · 84–97 ms je Bild · Bau 16–19 s.
- Gelände: 2,65 M Dreiecke im Polar-Gitter um die Kamera (1 672×794, Dreieck ≈ 3,2 px). Wasser 0,15 M. Bäume 81 577: 50 voll (0,55 M), 15 320 Nadelwolke (1,74 M), 66 207 Pyramide (1,17 M). Steg 2 220. Dampf 487.
- Ohne Bäume 88,7 ms · ohne Bäume, Schatten und Dampf 65 ms · dazu px 8 (0,46 M) 44 → 35 ms nach Kürzen des Korns um eine Oktave. Der Rest liegt in der Füllrate des Geländeshaders (Faser + Korn + Matte), nicht in den Dreiecken.

## 5 · Was im Bild noch falsch ist
- Die Rinnen marmorieren zu grob und in Schlieren; im Foto sind es feine parallele Fäden, die mit dem Wasser laufen.
- Die Energiebilanz bringt die Rinne nur 20 m bis 50 °C; das Luftbild zeigt ein Orange-Band von 30–60 m. Der Wärmeübergang oder die Konzentration in Fingern ist zu hoch.
- Der gelbe Ring am Becken ist zu breit und zu grün, das Orange am Rand zu schmal gegen das Foto.
- Der Sinter ist zu weiß-bläulich und zu gleichförmig; es fehlen Terrassen-Stufen und die rötlich-grauen alten Matten.
- Excelsior rechts hinten zeigt waagrechte orange Streifen (Gitter-Artefakt am Kraterrand).
- Die Fernberge sind zu grün und zu weich, der Dampf ist zu dicht und zu gleichmäßig.
- 84–97 ms je Bild: das Ziel 33 ms ist nicht erreicht.

## 6 · Der Kern in einer Zeile
`node -e "const s=require('fs').readFileSync('index.html','utf8').split('// KERN-ANFANG')[1].split('// KERN-ENDE')[0]; const m={exports:{}}; new Function('module',s)(m); const K=m.exports; const L=K.lehren(K.werte()); console.log(L.wahr+'/'+L.von)"` → lehren 10 von 10 (Photosynthese-Grenze 73 · Kontinuität 0,0355 m³/s · h 99 · Rinne 20 m · Rot 1,47 m · Sonne 68,9° · Kiefer 9,3 / 21,5 m · Dampf Winter > Sommer · Spiegel = tiefster Randpunkt).
