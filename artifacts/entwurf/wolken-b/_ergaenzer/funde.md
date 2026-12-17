# wolken-b — Funde des Ergänzers (17.12.)

## Gesehen im Skelett-Studio (:4399, Einbau der Welt, samen-core entwurfHimmelRufer)
- Tag (Tageszeit-Regler 0,39): Haufenwolken mit Körper, beschienene Blumenkohl-Köpfe, Basis unscharf statt flach, Bild körnig (Zitter ohne Ausmittelung).
- Cb (Gattung Cb, labil 0,9): flacher, breiter Schirm am Dach aus EINEM Ausstrom-Feld (Alter s des Eises, Kreis um B.zw·s mit Radius Rt + ΔR·s); von oben NICHT gesehen (der Himmel-Einbau hat nur das Auge am Boden).
- Dämmerung (0,72): Restwolke warm angestrahlt. Nacht (0,22): von der Seite nichts mehr (keine Konvektion), nur die Streifen der Welt.
- Kosten im Studio: 17 (Ci) bis 127 ms GPU je Bild bei 1920×1080, weil skelett.js die Kuppel JE BILDPUNKT rechnet; in der Welt nur 512² und je Bild 1/8 der Zeilen (≈ 1/63 der Strahlen) — dort ungemessen.

## DIE LISTE (Größe · Einheit · Buch · Quelle · Zwilling, der fällt)
1. Tag des Jahres `weltTag` · d · bild-himmel `himmelW` (aus `_kalenderZeit`) · Kalender · Ersatz jetzt: floor(tWelt/86400)+196.
2. Breite `breite` · ° · bild-himmel `himmelW` (aus `_sonnenBahn().breite`) · Holton 2004 · Ersatz 48°.
3. Saat `saat` · – · bild-himmel `himmelW` (`_saatVon(worldMeta)`) · Ersatz 44.
4. CAPE · J/kg · wolken-core `wolkeAm` (heute nur `labil` und der angenommene Gipfel 1000·(1+8·labil)) · Weisman & Klemp 1982 · Ersatz 3000·labil.
5. Schicht-Deckung als Ursache des KERNS · 0–1 · der Kern liest sie nur über RH (`derive` stratBed, index.html Z. 186) — die Decke der Welt (St/Sc/As/Ns) erscheint darum nicht · Kasten & Czeplak 1980.
6. Farbe der Sonne vor der Wolke · rgb · `T.umwelt.sonneFarbe` fehlt (bild-himmel `_entwurfHimmelNeu` Z. 732) — Zwilling `wk_sonneT` im Kern fällt dann.
7. Luftlicht Auge → Wolke: der Marsch gibt den Abstand des Treffers nicht heraus; die Kuppel nimmt nur das Himmelslicht der Welt als Umgebung (0,6 Zenit + 0,4 Horizont), die Luftperspektive des Kerns rechnet mit einer leeren Himmels-Textur.
8. Aerosol der Kultur · 0–1 · Siedlungs-Buch · Twomey 1977, Rosenfeld 2000 · Ersatz 0,2.

## An Studio und Welt (nicht geändert, nur genannt)
- worlds/huelle/skelett.js:698 `himmelKuppel`: zeichnet `kuppel(dir)` je Bildpunkt (91 ms) statt in die Oktaeder-Karte wie die Welt (bild-himmel `_himmelKuppelPass`) — das Studio misst einen anderen Preis als die Welt.
- worlds/huelle/skelett.js (Bühne): die Wolken der Welt (welt-licht `wolkenMenge`) bleiben UNTER der Kuppel der Seite stehen — zwei Himmel übereinander; in der Welt ersetzt die Kuppel `_wolkenMenge` (bild-himmel.js:115).
- worlds/huelle/skelett.js:737: der Himmel hat nur das Auge am Boden (1,7 m, 10° hoch) — Nähe-Achse, „über den Wolken“, „von oben“ fehlen; Amboss von oben ungesehen.
- Paar: die Seite trägt kein `bild.jpg` (plan.md: Schreibweg zweimal verweigert) — das Paar kann links nichts zeigen; `paar/<sha>.jpg` fehlt, welt-pruef bleibt darum ROT.

## Zweiter Lauf (17.12., 01:48–02:15): kein Korn · flache Basis · Schicht als Ursache
- KEIN KORN: der PCG-Zitter je Strahl, der Goldene-Schnitt-Zitter je Schritt und der Flecken-Zitter des Wurfs sind weg (feste Folge, Mittelpunkt 0,5);
  `wk_okt` filtert jede Rausch-Oktave (85 … 18 000 m) bis Nyquist des Strahlenkegels in ihr Mittel (Kegel 0,005 rad = ein Texel der Kuppel 512²;
  Norton, Rockwood & Skolmoski 1982). Nachbar-Streuung in der Wolkenmitte am #bild (½(|ΔL_x|+|ΔL_y|)/L): Cu Tag Median 0,17 %, p90 0,57 %, p99 0,97 %;
  Cu-Feld (Art 0,11, flach) Median 0,30 %, p90 1,35 %.
- FLACHE BASIS: die Zelle beginnt am LCL in 24 m statt 50 m, Verdunstungs- und Fein-Erosion erst ab hf 0,04 … 0,3 — Blumenkohl nur oben.
- SCHICHT: PARAMETER `schicht`, `schichtBasis`, `schichtTop` (derive: stratBed = max(Feuchte, schicht)); der Welt-Block bindet schicht = max(wolkeAm.schicht,
  deckung) für St/Sc/As/Ns/Cs auf basisM/topM des Buchs, neben Cu/Cb als Sc in 500 m am LCL. Die Zellen der Schicht folgen aus ihrer Lage allein
  (Basis 300–700 m, Dicke < 1,2–2,5 km → Zellen λ ≈ 3,5·Dicke; tief → St glatt; dick → As/Ns grau). Die Decke hat weiche Dichte (keine Höhenlinien).
- Kosten, wie die Welt sie zahlt (Form-Anteil der Studio-GPU je Bildpunkt × (512²/8)/(1920·1080) = × 0,0158): Cu Tag 0,27 ms · Cb-Feld 2,4 · Sc 1,5 ·
  St 1,8 · Ns 2,6 · As 4,1 · Dämmerung 0,27 · Nacht 0,2 ms je Bild (Soll ≤ 5). Hochrechnung: die Karte sieht die ganze Halbkugel, das Studio 50°.

## Offen nach Lauf 2 (mit Ort)
- SPROSSEN: bei Art Cb/Ci (topM 9,5–11 km) stehen helle senkrechte Fasern mit waagrechten Sprossen über dem Kopf; drei Schritt-Gesetze (Eisband /16,
  Ambossband /12, Medium 0,2 %·t) änderten das Bild nicht — der Täter sitzt im Feld, nicht im Marsch (Verdacht wk_zellen Z. 517 ff: Neigung
  `off = tilt·dz` über 10 km bei nur 2×2 Nachbarzellen). Die drei Versuche sind zurückgenommen (Kosten ohne Bild).
- Ns ist nicht dunkler als St: der Lichtweg zur Sonne (5 Schritte bis 1,2 km) erreicht die Oberkante einer 4-km-Decke nicht.
- As zeigt einen Bogen am Ende des Schritt-Budgets (5·n leere / 2·n dichte Proben).
- Studio: die Achse Art legt labil, deckung, schicht linear über die zehn Gattungen (Cb mit labil 0,11); `basisM`/`topM` tragen darum Werte je Gattung
  (wolken-core GATTUNGEN). skelett.js `pAus` Z. 122–127 reicht kein `wolke` aus wolkeAm.
- Paar bleibt ROT (Sperre, nicht umgangen).

## Dritter Lauf (17.12., 02:17–02:45): die Fasern über dem Cb · Ns dunkler als St
- VERDACHT wk_zellen WIDERLEGT (node, JS-Abbild von wk_zellen auf dem Zustand des Baus, Cb wie im Studio: labil/schicht/deckung 0,11,
  topM 11 km; 7 Höhen 1,5–4,5 km × 24 Linien × 60 km, Schritt 5 m): größter Sprung der Deckung an Zellgrenzen 0,034 mit 2×2 wie mit 3×3
  um den geneigten Punkt (sonst 0,110 an den echten Rändern) — die Zellen reißen nicht. Die Stürme stehen 50–100 km vom Auge.
- TÄTER: die Sc-Schicht am LCL (schicht 0,11 → S1 1375–1875 m). Probe: schicht = 0 in der Bindung → Fasern weg. Die Zellen der Schicht
  lasen den Kanal g/b des Rauschens mit Periode λ = 3,5·Dicke: 8/16 Worley-Zellen je Periode → Elemente 110–220 m statt λ. Bei dünner
  Deckung bleiben Säulen 100–200 m breit, 500 m hoch (h/9000 fast konstant); der Marsch tastet das Band in 6 Schritten (130/sin e m) —
  benachbarte Bildzeilen treffen dieselben Säulen → senkrechte Fasern, die Schritt-Schalen → Querstriche.
- GEHEILT (Kern, wk_dichte, Zellen der Schicht): offene Decke (Deckung < 0,4) in Elementen der Zellgröße λ (Periode 8·λ), geschlossene
  (≥ 0,85) mit der feinen Textur wie bisher, dazwischen gemischt (Wood & Hartmann 2006, Wood 2012); fern das MITTEL der Zellen
  (Anteil über der Schwelle 0,04 + 0,93·glatt(S), gemessen an den Saaten 1–7 ±0,02) statt der Schwelle des Mittels.
  Gemessen am #bild, Cb Tag (Tageszeit 0,39), obere 42 %, Nachbar-Sprung |ΔL|/L: waagrecht p90 3,71 % → 0,87 %, p99 14,1 % → 4,3 %;
  waagrecht/senkrecht 1,54 → 0,61 (die Fasern waren die waagrechten Sprünge). Bei Ruhe 0,5: p90 3,55 → 0,92 %, 1,23 → 0,52.
  Gesehen: Cb Tag (Türme mit Köpfen, Sc-Elemente, keine Fasern), Dämmerung (warm angestrahlte Elemente), Nacht (dunkle Elemente, keine Fasern).
  Cu (Schicht 0, Pfad unberührt), St (zellig 0), Sc (0,89 → wf = 1, dieselbe Rechnung) — Sc nach der Änderung gesehen: dasselbe Bild.
  Die erste Fassung (alle Decken auf λ) machte Sc zur glatten Decke mit einem Loch — zurückgenommen.
- Ns ↔ St: der Lichtweg zur Sonne erreichte die Decke schon (die weite Probe 5 km ·3500); die Helle kam vom FLACHEN Himmelslicht der
  Kuppel (+½·Lhim·a, unabhängig von der Dicke) und vom unbeschatteten Boden (Lgrund). Geheilt für DICKE Decken (glatt 1,2–2,5 km, dieselbe
  Grenze wie im Stoff): ½·Lhim und Lgrund × Zwei-Strom-Durchlass 1/(1 + 0,1125·0,6·N·σ·Dicke), tauOben = Säule bis zur Oberkante.
  Dünne Decken und Haufen: Faktor genau 1. #bild obere Fläche (gleiche Belichtung, Boden 105,5 in beiden): Ns 141 → 117, St 148 (unverändert).
- OFFEN: der Bogen im As. Gebaut und wieder zurückgenommen: am Budget-Ende im Band den Rest mit σ̄ = Σσ·dt/Σdt des bisherigen Wegs
  (Beer-Lambert) — Sc damit gesehen gleich, As und St NICHT mehr gesehen: die GPU der Browser-Fläche hing (DXGI_ERROR_DEVICE_HUNG beim
  Neuladen der alten Fassung; Studio-Bilder 120–270 ms je Bild, skelett.js rechnet die Kuppel je Bildpunkt), danach verweigert die Fläche
  WebGPU (createRenderPipelineAsync auf undefined). Nicht umgangen.
- OFFEN: der Gewitterturm über dem Kopf. Die Stürme liegen im mitziehenden Raster 32 km (sturmAbstand) und stehen am Auge 50–100 km fern;
  das Studio zeigt Cb darum als ferne Ambosse am Horizont. Ein Turm im Bild braucht eine Stelle des Auges nahe einem Sturm (Fund an das
  Studio: Auge an einen Sturm, `__skelett.teil` kennt den Himmel nicht) — kein Gesetz des Kerns.
- Budget: Zellen der Schicht 1 Textur-Probe bei Deckung < 0,4 und ≥ 0,85 wie vorher, 2 dazwischen; Dicke Decke: 2 Multiplikationen je Strahl.
  welt-pruef: alles grün bis auf das Bildpaar (Sperre); erster Bau 0,03 s.

## Vierter Lauf (17.12., 02:59–03:36): die Splitter am Horizont · der Körper der Haufen
- WERKZEUG (Auge ohne Browser): `sprung.cjs <png> [rechtecke]` zählt den Anteil der Bildpunkte über dem Horizont mit einem Nachbar-Sprung > 10 %
  der linearen Leuchtdichte; `ausschnitt.cjs` schneidet und vergrößert; `zellen.cjs [Gattung]` liest die Zellen des Baus in node.
- TÄTER 1 (belegt): das BUDGET des Marschs. Probe `lauf4-probe1.png` (Ruhe, jeder Strahl, der an 5·n Proben endet, rot; an 2·n im Medium,
  grün): 22 % aller Strahlen über dem Horizont, 41 % im Band der fernen Wolken (y 340–780) endeten am Budget mitten im Feld — Nachbar-Strahlen,
  die vorn mehr trafen, endeten früher: die Scherben und Sprenkel. Ursache im Medium: die feine Kantensuche (fein = 0,15·dt) blieb im ganzen
  Körper stehen und verbrauchte die 2·n Proben. GEHEILT im Kern (wk_wolke): fein endet hinter dem ersten Treffer; die 2·n begrenzen nur noch
  die LICHTWEGE (danach trägt die Probe die optische Tiefe des letzten); ab drei Fünfteln des Budgets ist (tEnde − t)/übrige Proben die
  kleinste Schrittweite. Nachher: 0,0 % der Strahlen enden am Budget (`lauf4-nach1.png`, Probe noch an).
- DIE ZAHL an derselben Pose (Kamera 0,1.7,0 → 93,18.7,31, fov 36): vorher 1,299 % (`lauf4-vorher.png`) → nachher 1,574 % (`lauf4-nachher.png`);
  im genannten Feld links (50–470 × 400–620) 11,3 → 6,8 %, rechts (1330–1740 × 580–680) 6,0 → 6,5 %. Die Gesamtzahl STIEG: was das Budget
  abschnitt, steht jetzt — ein ferner Amboss (Cb 60–100 km) als ganze Fläche statt Sprenkeln — und trägt TÄTER 2.
- TÄTER 2 (gesehen, offen): das feste Schrittgitter ohne Zitter (Lauf 2, „kein Korn“). Fern (Schritt ~1 km) schneiden die Kugelschalen der
  Proben jede scharfe Dichte-Grenze: Jahresringe in den fernen Türmen, treppige Oberkante des Ambosses. Schnitt dafür: in Medien mit scharfer
  Grenze (Amboss-Dach, Turm-Hülle) den Schritt an der Grenze an die Grenze legen (Abstand zur Ebene oben/unten analytisch wie tStart an der
  Basis) statt aufs Distanz-Gitter — nicht mehr gebaut (Lauf-Ende).
- HAUFEN: das ist die SEITE, nicht nur die Belichtung. (a) Profil der Blase r(h) = √(1 − h⁴): ein Puck mit senkrechter Wand und flachem Deckel —
  die Zellen der Ruhe sind 60 m (p25) bis 1 050 m (p75) dick bei R 490 m (p50): von unten flache Scheiben ohne beschienene Flanke; 41 % der Zellen
  stehen auf der Mindestdicke 60 m. (b) wk_okt filtert jenseits ~4 km alle Beulen unter 1,3 km weg (Kegel 0,005 rad = Texel der Welt-Karte):
  im Studio (0,0006 rad je Bildpunkt) bleibt nur der glatte Umriss. Gebaut, NICHT gesehen: Kuppe r(h) = √(1 − h²) (Scorer & Ludlam 1953, Z. 558) liegt als `_ergaenzer/kuppe-lauf4.html`, nicht in der Seite — ab 03:33 stand an :4496 keine Hauptwerkbank mehr, das Studio öffnet nicht (nicht umgangen).
- BELICHTUNG: dieselbe Seite an derselben Pose stand in drei Läufen mit drei Belichtungen (vorher dunkel-schiefer, nachher hell, wk1 überstrahlt):
  die Bühne passt sie je Bild an (huelle.js 4252 ff., welt-licht augeSetzen). Der Deckel 6e4 in skelett.js:708 greift NICHT (e0 = 8,17).

