# zerfall: Rezept (Wildschwein am Waldboden, von der ersten Fliege bis zum gebleichten Knochen; Szene: Frischling, 34 h)

**1 · Wesen.** Zerfall ist eine Uhr aus Wärme: die Gradtage (ADD) bestimmen, welche Stufe der Leib erreicht hat, und die Fliegen schreiben sie in Eiern und Maden auf den Leib.

**2 · Gesetze nach Bildanteil** (Kosten in Dreiecken je Bild bei naehe 1050. Die ms lassen sich nicht je Gesetz trennen, die Summe steht in 4)
1. `derive`/`leibPunkt`: anatomischer Leib. Länge L = 0.26·m^(1/3) (Briedermann 1990: 1.21 m bei 100 kg). Querschnitt ist eine Superellipse, n = 2.1, Fläche 4ab·Γ(1+1/n)²/Γ(1+2/n). Volumen geeicht auf 0.88·m/1050 kg/m³ (k = 1.12). Seitenlage: die obere Flanke sinkt auf 0.88. Kosten: 139 k Dreiecke.
2. `baueHaare` + `haarStoff`: Fell. Dichte 130 Haare/cm², Schaft 0.15 mm, liegt 11–24° über der Haut. Glanz entsteht durch GGX-Anisotropie 0.8 längs des Schafts (Kajiya & Kay 1989). Die Wurzel ist zu 22 % verdeckt. Kosten: 136 k Bänder × 8 = 1.09 M.
3. `fellTon` + `fellFarbe`: Frischlingsstreifen. Eumelanin ↔ Phäomelanin, 4 Streifen auf v 0.13/0.27/0.42/0.56. Sie verblassen zwischen Woche 10 und 16 (`streifen = 1 − glatt(10,16,Wochen)`). Kosten: 0.
4. `baueBoden` + `baueKruemel` + `bodenFarbe`: Waldboden. Krümel folgen N(>d) ∝ d^−2.6 (Perfect & Kay 1995, zurückgemessen 2.81). Humus-Albedo 0.05, Mineralkörner 0.24. Die Zersetzungsinsel (CDI, Carter et al. 2007) dunkelt den Boden ab Stufe 2. Kosten: 1.90 M + 18 855 × 80 = 1.51 M.
5. `kronenLuecken`: Sonnenflecken. Lochkamera-Bilder der Sonne mit Halbschatten H·tan 0.533° (H = 7 m, ergibt 6.5 cm). Kosten: 0, ein Licht-Farbknoten.
6. `derive` (Gelege) + `baueEier`: Lucilia-Eiablage, stündlich integriert über Aktivität glatt(10,22 °C) · Tageslicht · Anlockung. RATE 2/h·√(m/2.4) ergibt 31 Gelege mit je 180 Eiern an Maul, Nase, Auge, Ohr und After. Die Gelege reihen sich als Irrweg aneinander. Schlupf bei 270 °C·h über 9 °C (Grassberger & Reiter 2001: 16.9 h bei 25 °C). Kosten: 5 580 × 128 = 0.71 M.
7. `derive` (Henssge): Abkühlung. B = −1.2815·m^−0.625 + 0.0284 (Henssge 1988). Bei 2.4 kg hat der Kern nach 34 h die Umgebung erreicht. Das gibt keine Wärme-Anlockung mehr. Kosten: 0.
8. `derive` (Megyesi): Stufen. ADD = 10^(0.002·TBS² + 1.81) (Megyesi 2005). Payne-Grenzen 35/110/300/650/1300 ADD. Davon hängen Blähung (+42 % Bauchradius bei 110 ADD), Grünfärbung, Marmorierung, Haarschlupf und Schwund ab. Der Regler „stunden“ zeigt sie. Kosten: 0.
9. `baueFliegen` + `fliegenStoff`: Fliegen. Ihre Zahl ist Aktivität · Licht · Anlockung · (3 + 5√m); im Bild sind es 7. Kutikula metallisch grün (Metalness 0.85), Flügel mit Iridisierung. Kosten: < 0.05 M.
10. `duenneLinse` + `filmKorn`: Kamera. Dünne Linse mit 28 Abtastungen, Zerstreuungskreis aus Tiefe und Fokus (Sichtwinkel 27°); dazu Korn und Vignette. Kosten: 0 Dreiecke, eine Vollbild-Passage.

Zweite Fassung (13.12.), die ganze Zeit des Kadavers:

11. `megyesiTeile` + `regionZustand`: die Zeit je Körperregion.
    - Formel: TBS wird auf Kopf (1–13), Rumpf (1–12) und Glied (1–10) verteilt, über EINE Uhr f mit Vorlauf 1.25 / 1 / 0.8. f wird per Bisektion gelöst, sodass Kopf + Rumpf + Glied = TBS.
    - Quelle: Megyesi et al. 2005, Tabelle der Teilwerte. Reihenfolge Kopf > Rumpf > Glied nach Galloway et al. 1989; Probe 2400 h: offen 0.87 / 0.49 / 0.13.
    - Jeder Wortlaut der Tabelle ist eine Glättfunktion: Schlupf, Fleisch, offen, Bauch offen, Fett, Leder.
    - Trockenheit (feuchte < 0.6) dreht feuchte Zersetzung in Mumifikation: offen ×(1 − 0.65·tr), Leder ↑ (Galloway 1989).
    - Kosten: 0.
12. `schneide` (Iso-Schnitt) + `fraszRang`: Fraßlöcher.
    - Die Haut wird an s(u, φ) = Rang − offen geschnitten (marching triangles). Die Kante liegt exakt auf s = 0; der Rand trägt zf.w als Fraßrand.
    - Reihenfolge der Öffnung: Maul, Nase, Auge, After, dann der Bauch (Darm ohne Knochen), zuletzt die Flanke.
    - Kosten: ≤ 1 Dreieck je geschnittenem Dreieck. Der Leib fällt von 68 k (34 h) auf 42 k (2400 h).
13. `GERIPPE` + `quer` + `kollapsY` + `sack`: Weichteile vergehen.
    - Der Querschnitt mischt zwischen Grundquerschnitt und Gerippe-Hülle (Brustkorb 0.8, Bauch 0.15–0.2, Hals 0.3) mit dem Fleischanteil.
    - Megyesi Rumpf 6 „Einsinken der Bauchhöhle“: `sack`. Die Breite über der Bauchhöhle fällt um 30 %, der Brustkorb trägt.
    - Bänder vergangen (Rumpf 9.5–12): der Brustkorb legt sich flach (`kollaps` 0.8).
    - Die Rippen zeichnen sich erst ab, wenn mehr als ⅓ des Fleischs fehlt.
    - Kosten: 0 (Gestalt).
14. `baueMaden`: Madenmassen als Volumen.
    - Formel: N·v_Larve / 0.55 (Zufallspackung) = A·H, mit H ≈ 3 Larvendurchmesser.
    - Gezeichnet werden ~2.6 Lagen; das Innere liegt unter einem Pixel. Der Rest ist Masse, nicht Körper.
    - Die Larven liegen parallel in einem glatten Strömungsfeld (Charabidzé et al. 2011: Aggregation), Kopf voran ins Gewebe. Die Helligkeit fällt mit der Lage um 60 %.
    - Larvenlänge aus Grad-Stunden. Fraßende 1 900, Puppe 2 600, Imago 4 600 °C·h über 9 °C (Grassberger & Reiter 2001; Probe: Ei → Imago 12.0 d bei 25 °C, Soll 11–14).
    - Postfeeding: radial abwandernd, 2 % sichtbar (der Rest unter Streu und im Boden, Näherung); Puparien 1.2 %.
    - Kosten bei 350 h: 2 900 Instanzen × 24 × 8 Segmente ≈ 1.1 M Dreiecke.
15. `baueKaefer`: Käfer-Sukzession.
    - 8 Arten, jede mit einem log-ADD-Fenster (von / Gipfel / bis), multipliziert mit glatt(8, 18, T)·√(m/2.4) (Matuszewski et al. 2008, 2010, 2011).
    - Arten: Saprinus, Creophilus, Necrodes und Larve, Thanatophilus, Dermestes und Larve, Necrobia.
    - Kutikula je Art im `kaeferStoff`.
    - Kosten: < 30 k Dreiecke (Frischling), 139 Käfer am Keiler.
16. `baueGerippe` + `knochenStoff`: Sus scrofa.
    - Elemente: 7 Hals-, 14 Brust-, 6 Lenden-, 4 Kreuzbein- und 5 Schwanzwirbel; 14 Rippenpaare mit Knorpel; Brustbein, Schulterblatt, Becken.
    - Schädel mit Augenhöhle (Jungtier ⅕ der Schädellänge, adult ⅛), Schläfengrube, frei gespanntem Jochbogen, spitzem Gesichtsschädel, Backen- und Schneidezähnen; Unterkiefer; Laufknochen. Gewaff beim Keiler.
    - Stoff: frischer Knochen ist fettgetränkt gelbbraun (Albedo 0.17). UV bleicht ihn über Jahre auf 0.6 (Behrensmeyer 1978), im Waldschatten langsamer. Moos nach > 1.2 Jahren auf feuchtem Boden.
    - Verschleppen durch Aasfresser: glatt(2 500, 9 000 ADD).
    - Kosten: 15–18 k Dreiecke.
17. `profil` (Reife, Keiler): die Gestalt des anderen Tiers.
    - Formel: reife = 1 − e^−(w−4)/55.
    - Kopf streckt sich ×(1 + 0.5·reife): Kopf 0.36 der Kopf-Rumpf-Länge beim Keiler (Briedermann 1990: ≈ ⅓). Dazu Widerrist, Schild (Keiler), schmale Schnauze.
    - Gewaff 0.085·glatt(60, 300 Wochen), Probe 8.5 cm (Soll 6–9 cm).
    - Fell: Streifen → rotbraun (Phäomelanin) → schwarzgrau (Eumelanin). Borstenkamm bis zum ~2.4-fachen.
    - Kosten: 0.
18. `baueHaare` (Teppich, Verklebung): Haar am Boden und nasses Haar.
    - Am Boden liegt nur, was die Haut verlor: Σ Fläche·Schlupf. Die Probe zählt: gezeichnet ≤ verloren.
    - Nasses Haar (Ausfluss, Masse) liegt an (Neigung ×(1 − 0.75·nass)) und dunkelt (Ton ×(1 − 0.6·nass)).
    - Kosten: bis 0.6 × Haar-Budget.
19. Bühne `feld`: die Welt hat keinen Rand.
    - Der Boden reicht so weit, wie die Strahlen durch die Bildecken y = 0 treffen (feld ≤ 12).
    - Der Sonnenkegel deckt das Feld: Radius 3.2·tan α ≥ feld. Das Fleckmuster bleibt in Metern.
    - Die Kronenlücke wächst mit m^⅓ und hat einen weichen Rand.
    - Die Krümel fallen unter 1.5 Pixel weg: dmin = max(1.8 mm, 1.5·L/(1000·q)).
    - Kosten: Boden-Gitter ∝ min(feld, 1.7).

**3 · Formen und Typen**
| Parameter | Bereich (Quelle) | ändert | hängt an | Szene |
|---|---|---|---|---|
| stunden | 0–30 000 h (Payne 1965: frisch → trocken in ~2–8 Wochen; Knochen und Bleiche über Jahre, Behrensmeyer 1978) | Megyesi-Teilwerte je Region, Gelege, Maden, Käfer, Gerippe, Bleiche | temperatur | 34 |
| geschlecht | 0 Bache · 1 Keiler | Gewaff, Schild (nur mit Reife) | alterWochen | 1 |
| temperatur | −5…35 °C (Megyesi 2005: 0 °C-Basis) | ADD, Flug, Eientwicklung | Ort, Jahreszeit | 17 |
| masse | 0.8–200 kg (Frischling ↔ Keiler) | L, Volumen, Abkühlung, Rate | alterWochen | 2.4 |
| alterWochen | 0–200 (Streifen weg mit 10–16 Wochen) | Streifen, Haarlänge 12→70 mm | masse | 2.5 |
| feuchte | 0–1 | Trocknung, Mumifikation statt Verflüssigung | Boden, Klima | 0.8 |
| haarDichte | 60–300 /cm² | Deckung, Haarzahl | Art | 130 |
| kornBoden | 2–10 mm (Krümelgefüge) | Krümelgrößen | Humus | 5 |
| kronenHoehe | 3–40 m | Halbschatten der Sonnenflecken | Wald | 7 |
| tageszeit | 0–24 h | Licht, Fliegenflug | — | 19.2 |

Vorkommen auf der Erde:
- Tropen: über 25 °C sind 1 300 ADD schon nach etwa 7 Wochen erreicht, und die Maden räumen einen Frischling in unter 5 Tagen ab.
- Gemäßigter Wald, wie hier: 10–20 °C, die Stufen nehmen Tage bis Wochen.
- Unter 9 °C ruht die Eientwicklung, und die Gradtage wachsen kaum. Frost konserviert.
- Wüste mit Feuchte < 0.2: Mumifikation.

Auf anderen Planeten gibt es keine Fliegen und keine Mikroben, also kein Leben, das zersetzt. Was bleibt, ist nur physikalisch:
- Mars (−60 °C, 0.6 kPa): Gefriertrocknung durch Sublimation, UV-Photolyse der Oberfläche. ADD = 0, der Leib bleibt als Hülle über geologische Zeiten.
- Titan (94 K): verglast.
- Venus (460 °C): Pyrolyse in Stunden.
Der Kern bildet das über temperatur < 0 und feuchte → 0 ab. Ein eigenes Planeten-Gesetz gibt es nicht.

**4 · Szenen-Kosten** (gemessen mit `ZERFALL.messen()`)
- Gerät: AMD Radeon 890M (iGPU, RDNA 3), WebGPU, 1280×720 bei Pixelverhältnis 2 (2560×1440 intern).
- 10.14 M Dreiecke je Bild, einschließlich Schattenpass.
- 16 Zeichen-Aufrufe · 40–51 ms je Bild (Wandzeit) · Aufbau 2.4 s.
- Die Dreiecke folgen den Pixeln: der Leib hat bei naehe 1000 8× so viele Dreiecke wie bei 250.

Zweite Fassung (13.12.), GPU-Zeit aus der Zeitstempel-Abfrage, Pane-Größe, naehe 726, Radeon 890M. Die GPU teilt sich das Gerät mit einer laufenden Welt.

| Stunden | Dreiecke | Aufrufe | ms GPU | Aufbau |
|---|---|---|---|---|
| 34 | 6.0 M | 16 | 15.7 | 1.4 s |
| 130 | 10.1 M | 20 | 16.4 | 1.4 s |
| 350 | 9.1 M | 22 | 18.3 | 1.6 s |
| 2400 | 4.7 M | 16 | 16.6 | 1.9 s |
| 20000 | 3.8 M | 14 | 9.0 | 1.6 s |

Bei 1920×1080 sind es 8–27 M Dreiecke (Keiler frisch 26.8 M), siehe `reihe.jpg`. Die Szene bei 34 h ist byte-gleich bild.jpg: die neuen Schichten ziehen eigene Zufallsströme (saat ^ Konstante), der alte Strom bleibt unberührt.

**5 · Was im Bild noch falsch ist (zweite Fassung)**
- Madenmassen: sie lesen sich noch als Haufen einzelner Reiskörner, nicht als nasse, glänzende Masse. Es fehlen eine dunkle Saftschicht zwischen den Larven und die Durchscheinung des Fettkörpers (≈ 40 % falsch).
- Der Schädel ist eine verformte Kopf-Hülle. Augenhöhle, Jochbogen und Zahnreihe sind da, aber Nasenbein, Hinterhauptkamm und Unterkiefer-Ast lesen sich nicht. Später wirken Schädel und Unterkiefer wie Seifenformen (≈ 50 % falsch).
- Der Brustkorb vor dem Kollaps ist eine geschlossene Tonne aus Bögen. Zwischenräume, gebrochene Rippen und einzelne lose Rippen fehlen.
- Der Kopf bei 600–900 h ist eine glänzende orangebraune Form (Gewebe-Rest mit Fettglanz) statt Schädel mit Fetzen.
- Beim Keiler spät schwebt der Borstenkamm-Glanz ohne Haut darunter.
- Der Überläufer ist gestaltlich noch nah am Frischling.
- Das Ohr liegt als flache rote Platte (Durchscheinen ohne Rand).
- 350 h ist nicht stärker als 34 h. Die Mumie (10) und 2400 h (07) kommen am nächsten.

**5a · Was in der ersten Fassung falsch war und jetzt steht**
- Die Maden bilden keinen Stachelpelz mehr: Masse als Volumen, flach, parallel, Kopf ins Gewebe.
- Späte Stufen: Fraßlöcher, eingefallene Haut über den Rippen, Gerippe, Haarteppich, Insel, Käfer nach den Fliegen.
- Überläufer und Keiler haben Kopfstreckung, Gewaff, Schild, Borstenkamm und eigene Kleider.
- Die Bühne endet nicht mehr: Boden und Lichtkegel reichen bis zum Bildrand.

**5b · Altlast der ersten Fassung**
- Der Kopf ist ein abgestumpfter Kegel: Rüsselscheibe und Kiefer sind zu schwach, das Auge liegt unter den Gelegen (das ist richtig) und ist daher nicht lesbar.
- Die Läufe wirken glatt und zu lang, ohne sichtbares Fell und Gelenk-Relief. Die Klauen sind klein.
- Das Ohr ist ein flaches Dreieck ohne Rand und Falte.
- Die Eipakete lesen sich als weiße Polster, nicht als körnige Reiskörner-Haufen in Falten.
- Im Fell fehlen Unordnung, Verklebung und Schmutz vom Liegen. Die Streifen sind zu sauber und zu kontrastreich gegenüber dem Foto.
- Licht und Tiefenschärfe sind etwas theatralisch; es gibt kein Laub und keine Nadeln, wie sie das Foto zeigt.
- Die späten Stufen (Blähung, Maden, Insel) rechnen, sind aber nicht am Bild abgenommen.

**6 · Kern in einer Zeile**
- Aufruf in node: `const K = new Function(src.slice(src.indexOf('// KERN-ANFANG'), src.indexOf('// KERN-ENDE')) + ';return {derive,build,lehren,szene}')(); K.lehren(K.szene())`
- Ergebnis: lehren **20 von 20 wahr** (zweite Fassung; build(p, 700) 1.6 s).
- Neu sind die Proben Megyesi-Summe, Galloway-Reihenfolge, Mumie, Massenvolumen, Haarteppich, Haut auf den Rippen, Kopfanteil des Keilers, Gewaff und Ei → Imago.
