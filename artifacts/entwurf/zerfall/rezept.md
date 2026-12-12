# zerfall: Rezept (Frischling am Waldboden, 34 h nach dem Tod)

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

**3 · Formen und Typen**
| Parameter | Bereich (Quelle) | ändert | hängt an | Szene |
|---|---|---|---|---|
| stunden | 0–2 000 h (Payne 1965: frisch → trocken in ~2–8 Wochen) | Stufe, Gelege, Maden, Blähung, Insel | temperatur | 34 |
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

**5 · Was im Bild noch falsch ist**
- Der Kopf ist ein abgestumpfter Kegel: Rüsselscheibe und Kiefer sind zu schwach, das Auge liegt unter den Gelegen (das ist richtig) und ist daher nicht lesbar.
- Die Läufe wirken glatt und zu lang, ohne sichtbares Fell und Gelenk-Relief. Die Klauen sind klein.
- Das Ohr ist ein flaches Dreieck ohne Rand und Falte.
- Die Eipakete lesen sich als weiße Polster, nicht als körnige Reiskörner-Haufen in Falten.
- Im Fell fehlen Unordnung, Verklebung und Schmutz vom Liegen. Die Streifen sind zu sauber und zu kontrastreich gegenüber dem Foto.
- Licht und Tiefenschärfe sind etwas theatralisch; es gibt kein Laub und keine Nadeln, wie sie das Foto zeigt.
- Die späten Stufen (Blähung, Maden, Insel) rechnen, sind aber nicht am Bild abgenommen.

**6 · Kern in einer Zeile**
- Aufruf in node: `const K = new Function(src.slice(src.indexOf('// KERN-ANFANG'), src.indexOf('// KERN-ENDE')) + ';return {derive,build,lehren,szene}')(); K.lehren(K.szene())`
- Ergebnis: lehren **11 von 11 wahr** (build(p, 1050) 2.5 s, lehren 0.4 s).
